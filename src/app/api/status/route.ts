import { configured, remaining } from "~/lib/agent/guard";
import { hasModel, modelId } from "~/lib/agent/model";

export const dynamic = "force-dynamic";
export function GET(req: Request) {
  return Response.json({ live: hasModel && configured(), model: modelId.split("/").pop(), left: remaining(req) }, { headers: { "cache-control": "no-store" } });
}
