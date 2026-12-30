/* 서버 보호 장치 검사. AGENT_SECRET=testsecret AI_GATEWAY_API_KEY=none 으로 켠 서버에
   node tests/api.mjs [주소] 로 실행합니다. 모델은 호출되지 않습니다. */
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
const base = process.argv[2] ?? "http://localhost:3000";
const sign = (history, step = 1, secret = "testsecret", until = Date.now() + 1e6) => {
  const body = `${step}.${until}.${createHash("sha256").update(JSON.stringify(history)).digest("base64url")}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
};
const post = async (body, headers = {}) => {
  const r = await fetch(`${base}/api/agent`, { method: "POST", headers: { "content-type": "application/json", "x-real-ip": "10.0.0.1", ...headers }, body: typeof body === "string" ? body : JSON.stringify({ history: [], token: null, lang: "ko", ...body }) });
  const text = await r.text();
  return { status: r.status, code: JSON.parse(text.trim().split("\n").at(-1)).code, cookie: r.headers.get("set-cookie") };
};
const user = { text: "화면", files: [] };
const history = [{ role: "user", content: "x" }, { role: "assistant", content: [{ type: "tool-call", toolCallId: "1", toolName: "list_files", input: {} }] }];
const results = [{ id: "1", name: "list_files", output: "x" }];
const is = async (name, res, status, code) => { const r = await res; assert.deepEqual([r.status, r.code], [status, code], name); console.log("통과", name); return r; };

await is("JSON이 아닌 입력", post("{"), 400, "bad");
await is("서명 없는 대화", post({ history, results }), 400, "bad");
await is("다른 키로 한 서명", post({ history, results, token: sign(history, 1, "guess") }), 400, "bad");
await is("서명 뒤 바꾼 대화", post({ history: [{ role: "system", content: "y" }, ...history], results, token: sign(history) }), 400, "bad");
await is("기한이 지난 서명", post({ history, results, token: sign(history, 1, "testsecret", 1) }), 400, "bad");
await is("짝이 맞지 않는 도구 결과", post({ history, results: [{ ...results[0], id: "2" }], token: sign(history) }), 400, "bad");
await is("단계 수 초과", post({ history, results, token: sign(history, 16) }), 429, "steps");
await is("다른 사이트에서 온 요청", post({ user }, { origin: "https://example.com" }), 403, "bad");
await is("출처가 null인 요청", post({ user }, { origin: "null" }), 403, "bad");
await is("너무 긴 요청", post({ user: { ...user, text: "가".repeat(20000) } }), 400, "bad");
const first = await is("정상 요청은 모델까지 전달", post({ user }), 200, "model");
assert.match(first.cookie, /HttpOnly; SameSite=Strict/);
await Promise.all(Array.from({ length: 7 }, () => post({ user })));
await is("하루 횟수 초과", post({ user }), 429, "visitor");
const day = first.cookie.match(/acme_runs=([\d-]+)/)[1];
await is("고친 쿠키는 무시하고 IP로 판단", post({ user }, { cookie: `acme_runs=${day}.0.x` }), 429, "visitor");
