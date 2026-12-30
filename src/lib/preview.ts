import { full, type Files } from "./project";

/** 부품 속 문구의 언어를 만든 화면에 맞춥니다. */
const langOf = (own: Files) => (/[가-힣]/.test(Object.values(own).join("")) ? "ko" : "en");

export type RenderResult = { width: number; errors: string[]; overflow: string[] };

/** 미리보기 iframe 하나를 다룹니다. 출처가 없는 문서라 postMessage로만 대화합니다. */
export function connect(frame: HTMLIFrameElement, onCrash?: (message: string) => void) {
  let ready = false;
  let seq = 0;
  let queued: (() => void) | null = null;
  const waiting = new Map<number, (r: RenderResult) => void>();
  const post = (m: object) => frame.contentWindow?.postMessage(m, "*");
  const hear = (e: MessageEvent) => {
    if (e.source !== frame.contentWindow || e.data?.source !== "acme-preview") return;
    if (e.data.type === "ready") { ready = true; queued?.(); queued = null; }
    if (e.data.type === "result") { waiting.get(e.data.id)?.(e.data); waiting.delete(e.data.id); }
    if (e.data.type === "crash") onCrash?.(String(e.data.message));
  };
  addEventListener("message", hear);
  return {
    render(own: Files, theme: string) {
      return new Promise<RenderResult>((resolve) => {
        const id = ++seq;
        const timer = setTimeout(() => { waiting.delete(id); resolve({ width: 0, errors: ["The preview did not respond within 10 seconds. Look for an infinite loop."], overflow: [] }); }, 10_000);
        waiting.set(id, (r) => { clearTimeout(timer); resolve(r); });
        const go = () => post({ type: "render", id, files: full(own), theme, lang: langOf(own) });
        if (ready) go(); else queued = go;
      });
    },
    theme: (theme: string) => post({ type: "theme", theme }),
    close: () => removeEventListener("message", hear),
  };
}

/** 보이지 않는 곳에 컴퓨터와 휴대폰 너비로 한 번씩 그려 오류와 가로 넘침을 확인합니다. */
export async function inspect(own: Files): Promise<RenderResult[]> {
  return Promise.all([1280, 390].map(async (width) => {
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    frame.style.cssText = `position:fixed;left:-9999px;top:0;width:${width}px;height:800px;border:0;pointer-events:none`;
    const link = connect(frame);
    frame.src = "/preview";
    document.body.append(frame);
    const result = await link.render(own, "light");
    link.close();
    frame.remove();
    return { ...result, width };
  }));
}
