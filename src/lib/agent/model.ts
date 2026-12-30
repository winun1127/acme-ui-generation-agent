import "server-only";
import { createAnthropic } from "@ai-sdk/anthropic";
import type { LanguageModel } from "ai";

/* 기본은 Vercel AI Gateway입니다. 배포된 앱은 OIDC로 인증하므로 키를 저장하지 않습니다.
   ANTHROPIC_API_KEY를 넣으면 Claude를 직접 부릅니다. */
const direct = process.env.ANTHROPIC_API_KEY;

export const modelId = process.env.AGENT_MODEL ?? (direct ? "claude-opus-5-6" : "alibaba/qwen4-35b-a3b");
/** 앞의 모델이 분당 호출 한도에 걸리면 다음 모델로 넘어갑니다. */
const fallback = process.env.AGENT_FALLBACK_MODEL ?? (direct || process.env.AGENT_MODEL ? "" : "alibaba/qwen3.7-flash,alibaba/qwen3.6-35b-a3b");
export const models = [modelId, ...fallback.split(",").map((m) => m.trim())].filter(Boolean);
export const hasModel = !!(direct || process.env.AI_GATEWAY_API_KEY || process.env.VERCEL);
/** 추론 내용은 같은 제공사가 다시 읽을 때만 돌려보냅니다. */
export const keepReasoning = models.every((m) => m.includes("claude"));
export const model = (id: string): LanguageModel => (direct ? createAnthropic({ apiKey: direct })(id) : id);
/** 최신 Claude 모델은 temperature를 받지 않습니다. */
export const temperature = (id: string) => (id.includes("claude") ? undefined : 0.3);
export const reasoning = (process.env.AGENT_REASONING ?? "low") as "none" | "low" | "medium" | "high";
