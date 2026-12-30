import { useState } from "react";
import { Panel, PickList, Split, Tag } from "@/components/acme";

const asks = [
  { id: "q1", title: "모루가 아직 오지 않았어요", note: "강변 철물, 오늘 09:12", body: "화요일에 주문한 모루가 아직 도착하지 않았습니다.", fresh: true },
  { id: "q2", title: "수량이 다르게 왔습니다", note: "솔밭 공방, 오늘 08:40", body: "자석 30개를 주문했는데 28개만 들어 있습니다.", fresh: true },
  { id: "q3", title: "영수증을 다시 받고 싶어요", note: "북문 극장, 어제 14:22", body: "지난달 영수증을 메일로 보내 주세요.", fresh: false },
];

export default function Demo() {
  const [id, setId] = useState("q1");
  const ask = asks.find((a) => a.id === id)!;
  return (
    <Split sideFirst
      side={<Panel title="문의" flush><PickList label="문의" activeId={id} onSelect={setId} items={asks.map((a) => ({ id: a.id, title: a.title, note: a.note, unread: a.fresh, end: a.fresh && <Tag status="warn">새 글</Tag> }))} /></Panel>}
      main={<Panel title={ask.title} note={ask.note}>{ask.body}</Panel>} />
  );
}
