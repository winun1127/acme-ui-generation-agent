import type { Metadata } from "next";
import { SystemPage } from "~/ui/system";

export const metadata: Metadata = { title: "Anvil 디자인 시스템, acme UI 생성 Agent" };
export default function Page() {
  return <SystemPage />;
}
