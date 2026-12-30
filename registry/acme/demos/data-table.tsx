import { useState } from "react";
import { DataTable, Pager, Panel, Tag, type Column, type Status } from "@/components/acme";

type Order = { id: string; to: string; qty: number; state: string; status: Status };
const rows: Order[] = [
  { id: "A-1042", to: "강변 철물", qty: 12, state: "출고 완료", status: "ok" },
  { id: "A-1043", to: "솔밭 공방", qty: 3, state: "재고 부족", status: "stop" },
  { id: "A-1044", to: "언덕 목장", qty: 40, state: "포장 중", status: "info" },
];
const columns: Column<Order>[] = [
  { key: "id", title: "주문 번호", sortable: true },
  { key: "to", title: "받는 곳", sortable: true },
  { key: "qty", title: "수량", align: "end", sortable: true },
  { key: "state", title: "상태", render: (r) => <Tag status={r.status}>{r.state}</Tag> },
];

export default function Demo() {
  const [picked, setPicked] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  return (
    <Panel title="주문 목록" note={picked.length ? `${picked.length}건 선택` : undefined} flush footer={<Pager page={page} pages={8} onChange={setPage} />}>
      <DataTable caption="주문 목록" columns={columns} rows={rows} rowKey={(r) => r.id} selected={picked} onSelect={setPicked} />
    </Panel>
  );
}
