import { useState } from "react";
import { Board, Panel, SlotGrid } from "@/components/acme";

export default function Demo() {
  const [at, setAt] = useState<Record<string, string>>({ "R-31": "new", "R-32": "check" });
  const cards = (lane: string) => Object.keys(at).filter((k) => at[k] === lane).map((id) => ({ id, content: <b>{id}</b> }));
  return (
    <div className="flex flex-col gap-4">
      <Board label="반품 처리" onMove={(card, lane) => setAt({ ...at, [card]: lane })} lanes={[
        { id: "new", title: "접수", cards: cards("new") },
        { id: "check", title: "검수", cards: cards("check") },
        { id: "done", title: "환불", cards: cards("done") },
      ]} />
      <Panel title="선반 채움">
        <SlotGrid label="선반 채움" columns={6} slots={[0.1, 0.35, 0.6, 0.8, 0.95, 0.2].map((fill, i) => ({ id: `A${i + 1}`, label: `A${i + 1}`, fill }))} />
      </Panel>
    </div>
  );
}
