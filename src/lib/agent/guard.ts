import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { Redis } from "@upstash/redis";

const secret = () => process.env.AGENT_SECRET ?? (process.env.NODE_ENV === "production" ? "" : "local-only");
const mac = (body: string) => createHmac("sha256", secret()).update(body).digest("base64url");
const digest = (history: unknown) => createHash("sha256").update(JSON.stringify(history)).digest("base64url");
const same = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export const configured = () => !!secret();

/** 대화 내용과 턴 수를 묶어 서명합니다. 이 주소를 아무 용도의 AI 호출 통로로 쓰지 못하게 막습니다. */
export function sign(history: unknown, step: number) {
  const body = `${step}.${Date.now() + 6 * 3600_000}.${digest(history)}`;
  return `${body}.${mac(body)}`;
}
export function verify(history: unknown[], token: string | null): { step: number } | null {
  if (!history.length) return { step: 0 };
  const [step, until, hash, sig] = (token ?? "").split(".");
  if (!sig || !same(sig, mac(`${step}.${until}.${hash}`)) || Number(until) < Date.now() || hash !== digest(history)) return null;
  return { step: Number(step) };
}

const today = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
const perVisitor = () => Number(process.env.RUNS_PER_VISITOR ?? 8);
const perDay = () => Number(process.env.RUNS_PER_DAY ?? 60);

const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
/* 저장소가 없으면 서버 인스턴스마다 따로 셉니다. 전체 금액은 AI Gateway의 하루 예산이 막습니다. */
const local = new Map<string, number>();

async function bump(key: string) {
  if (redis) {
    const n = await redis.incr(key);
    if (n === 1) await redis.expire(key, 2 * 86400);
    return n;
  }
  if (local.size > 5000) local.clear();
  const n = (local.get(key) ?? 0) + 1;
  local.set(key, n);
  return n;
}

const cookieName = "acme_runs";
function fromCookie(header: string | null) {
  const raw = header?.split(/;\s*/).find((c) => c.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1) ?? "";
  const [day, n, sig] = raw.split(".");
  return sig && day === today() && same(sig, mac(`run.${day}.${n}`)) ? Number(n) : 0;
}
const address = (req: Request) => createHash("sha256").update(secret() + (req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local")).digest("hex").slice(0, 20);

/** 새 요청을 하나 셉니다. IP 주소는 그대로 두지 않고 해시만 씁니다. */
export async function admit(req: Request): Promise<{ ok: false; code: "visitor" | "budget" } | { ok: true; left: number; cookie: string }> {
  const day = today();
  const before = fromCookie(req.headers.get("cookie"));
  if (before >= perVisitor()) return { ok: false, code: "visitor" };
  const used = Math.max(before + 1, await bump(`run:${day}:${address(req)}`));
  if (used > perVisitor()) return { ok: false, code: "visitor" };
  if ((await bump(`all:${day}`)) > perDay()) return { ok: false, code: "budget" };
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return { ok: true, left: perVisitor() - used, cookie: `${cookieName}=${day}.${used}.${mac(`run.${day}.${used}`)}; Path=/; Max-Age=86400; HttpOnly; SameSite=Strict${secure}` };
}
/** 서명된 대화를 되풀이해 보내는 방식으로 횟수 제한을 피하지 못하게, 모델 호출 수도 함께 셉니다. */
export const admitTurn = async (req: Request, steps: number) => (await bump(`turn:${today()}:${address(req)}`)) <= perVisitor() * steps;
export const remaining = (req: Request) => Math.max(0, perVisitor() - fromCookie(req.headers.get("cookie")));
