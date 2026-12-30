import { useState } from "react";
import { AppShell, Button, DataTable, Dialog, Drawer, Facts, PageHeader, Panel, Person, Segmented, Select, Steps, Tag, TextField, Timeline, type Column, type Status } from "@/components/acme";

type Stage = "접수" | "검수" | "환불" | "완료";
type Return = { id: string; shop: string; item: string; reason: string; amount: number; owner: string; stage: Stage };

const stages: Stage[] = ["접수", "검수", "환불", "완료"];
const look: Record<Stage, Status> = { 접수: "idle", 검수: "info", 환불: "warn", 완료: "ok" };
const start: Return[] = [
  { id: "R-301", shop: "강변 철물", item: "주철 모루 20kg", reason: "모서리 깨짐", amount: 184000, owner: "김하늘", stage: "접수" },
  { id: "R-302", shop: "솔밭 공방", item: "말굽 자석", reason: "수량 다름", amount: 36000, owner: "이도윤", stage: "검수" },
  { id: "R-303", shop: "언덕 목장", item: "삼베 로프 50m", reason: "단순 변심", amount: 52000, owner: "김하늘", stage: "검수" },
  { id: "R-304", shop: "북문 극장", item: "압축 스프링 세트", reason: "규격 다름", amount: 97000, owner: "박서진", stage: "환불" },
  { id: "R-305", shop: "협곡 관측소", item: "도르래 4인치", reason: "모서리 깨짐", amount: 68000, owner: "이도윤", stage: "완료" },
  { id: "R-306", shop: "새벽 시장", item: "접이식 사다리", reason: "늦게 도착", amount: 129000, owner: "박서진", stage: "접수" },
];
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export default function App() {
  const [rows, setRows] = useState(start);
  const [stage, setStage] = useState<"전체" | Stage>("전체");
  const [owner, setOwner] = useState("모든 담당자");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);

  const shown = rows.filter((r) => (stage === "전체" || r.stage === stage) && (owner === "모든 담당자" || r.owner === owner) && `${r.id}${r.shop}${r.item}`.includes(query.trim()));
  const open = rows.find((r) => r.id === openId);
  const next = open && stages[stages.indexOf(open.stage) + 1];
  const advance = () => {
    if (open && next) setRows(rows.map((r) => (r.id === open.id ? { ...r, stage: next } : r)));
    setAsking(false);
  };

  const columns: Column<Return>[] = [
    { key: "id", title: "반품 번호", sortable: true },
    { key: "shop", title: "거래처", sortable: true },
    { key: "item", title: "물품" },
    { key: "reason", title: "사유", sortable: true },
    { key: "amount", title: "금액", align: "end", sortable: true, render: (r) => won(r.amount) },
    { key: "owner", title: "담당", render: (r) => <Person size="sm" name={r.owner} /> },
    { key: "stage", title: "단계", render: (r) => <Tag status={look[r.stage]}>{r.stage}</Tag> },
  ];

  return (
    <AppShell
      product="acme 물류"
      current="returns"
      nav={[
        { id: "today", label: "출고 현황", icon: "truck" },
        { id: "orders", label: "주문", icon: "receipt", count: 42 },
        { id: "returns", label: "반품", icon: "refresh" },
        { id: "report", label: "보고서", icon: "chart" },
      ]}
    >
      <PageHeader title="반품" note={`처리할 반품 ${rows.filter((r) => r.stage !== "완료").length}건`} actions={<Button tone="brand" icon="plus">반품 등록</Button>} />
      <div className="flex flex-wrap items-end gap-3">
        <TextField label="반품 검색" hideLabel icon="search" placeholder="번호, 거래처, 물품" value={query} onChange={(e) => setQuery(e.target.value)} className="w-full sm:w-72" />
        <Select label="담당자" hideLabel options={["모든 담당자", "김하늘", "이도윤", "박서진"]} value={owner} onChange={(e) => setOwner(e.target.value)} className="w-40" />
        <Segmented label="단계" value={stage} onChange={setStage} options={(["전체", ...stages] as const).map((s) => ({ value: s, label: s }))} />
      </div>
      <Panel title="반품 목록" note={`${shown.length}건`} flush>
        <DataTable caption="반품 목록" columns={columns} rows={shown} rowKey={(r) => r.id} onRowClick={(r) => setOpenId(r.id)} activeKey={openId ?? undefined} />
      </Panel>

      <Drawer open={!!open} onClose={() => setOpenId(null)} title={open?.id ?? ""} note={open?.shop} actions={next ? <Button tone="solid" iconEnd="arrow-right" onClick={() => (next === "환불" ? setAsking(true) : advance())}>{next} 단계로</Button> : undefined}>
        {open && (
          <div className="flex flex-col gap-6">
            <Steps steps={stages} current={stages.indexOf(open.stage)} />
            <Facts items={[{ label: "물품", value: open.item }, { label: "사유", value: open.reason }, { label: "환불 금액", value: won(open.amount) }, { label: "담당", value: open.owner }]} />
            <Timeline items={[{ time: "오늘 10:12", title: `${open.stage} 단계`, status: look[open.stage] }, { time: "어제 16:40", title: "거래처가 반품 신청", status: "idle" }]} />
          </div>
        )}
      </Drawer>
      <Dialog open={asking} onClose={() => setAsking(false)} title="환불을 진행할까요?" actions={<><Button onClick={() => setAsking(false)}>돌아가기</Button><Button tone="solid" onClick={advance}>환불하기</Button></>}>
        {open && <p>{open.shop}에 {won(open.amount)}을 환불합니다. 환불한 뒤에는 되돌릴 수 없습니다.</p>}
      </Dialog>
    </AppShell>
  );
}
