import "server-only";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";

/* 기본은 Vercel AI Gateway입니다. 배포된 앱은 OIDC로 인증하므로 키를 저장하지 않습니다.
   ANTHROPIC_API_KEY를 넣으면 Claude를 직접 부릅니다. */
const direct = process.env.ANTHROPIC_API_KEY;

export const modelId = process.env.AGENT_MODEL ?? (direct ? "claude-opus-5-6" : "alibaba/qwen3.7-flash");
export const hasModel = !!(direct || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL);
/** 추론 내용은 같은 제공사가 다시 읽을 때만 돌려보냅니다. */
export const keepReasoning = modelId.includes("claude");
export const model = (): LanguageModel => (direct ? createAnthropic({ apiKey: direct })(modelId) : modelId);
export const reasoning = (process.env.AGENT_REASONING ?? "low") as "none" | "low" | "medium" | "high";
