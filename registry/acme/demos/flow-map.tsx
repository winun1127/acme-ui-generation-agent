import { useState } from "react";
import { FlowMap } from "@/components/acme";

export default function Demo() {
  const [id, setId] = useState("pack-a");
  return (
    <FlowMap label="출고 공정" activeId={id} onSelect={setId}
      nodes={[
        { id: "pick", title: "집품", note: "42건", status: "ok", col: 0, row: 0.5 },
        { id: "pack-a", title: "포장 A", note: "18건", status: "ok", col: 1, row: 0 },
        { id: "pack-b", title: "포장 B", note: "테이프 교체", status: "stop", col: 1, row: 1 },
        { id: "load", title: "상차", note: "2대", status: "info", col: 2, row: 0.5 },
      ]}
      edges={[{ from: "pick", to: "pack-a" }, { from: "pick", to: "pack-b", blocked: true }, { from: "pack-a", to: "load" }, { from: "pack-b", to: "load" }]}
    />
  );
}
