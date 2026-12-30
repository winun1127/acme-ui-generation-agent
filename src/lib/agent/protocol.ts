import type { ModelMessage } from "ai";

/** 브라우저가 한 번에 한 턴씩 요청합니다. 도구는 브라우저에서 실행되고 결과만 서버로 돌아옵니다. */
export type AgentRequest = {
  history: ModelMessage[];
  /** 서버가 직전 턴에 준 서명. 대화 내용을 바꾸면 맞지 않습니다. */
  token: string | null;
  lang: "ko" | "en";
  user?: { text: string; image?: { mediaType: string; data: string }; files: string[] };
  results?: { id: string; name: string; output: string; failed?: boolean }[];
};

export type AgentEvent =
  | { t: "think" }
  /** 모델 호출 한도에 걸려 이만큼 기다린 뒤 이어서 합니다. */
  | { t: "wait"; s: number }
  | { t: "text"; d: string }
  | { t: "tool"; id: string; name: string }
  | { t: "args"; id: string; d: string }
  | { t: "call"; id: string; name: string; input: unknown }
  | { t: "end"; append: ModelMessage[]; token: string; finish: string; left: number | null; tokens: { input: number; output: number } }
  | { t: "error"; code: ErrorCode };

export type ErrorCode = "off" | "visitor" | "budget" | "busy" | "long" | "steps" | "bad" | "model";

export const limits = {
  /** 요청 하나에 Agent가 생각하고 도구를 쓰는 최대 횟수 */
  steps: 16,
  outputTokens: 12000,
  promptChars: 2000,
  imageBytes: 1_500_000,
  historyBytes: 3_000_000,
  resultChars: 60_000,
};
