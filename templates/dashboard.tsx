import { useState } from "react";
import { AppShell, Button, DataTable, Drawer, Facts, FlowMap, Grid, LineChart, Meter, Notice, PageHeader, Panel, Segmented, Split, Stat, Tag, Timeline, type Column, type Status } from "@/components/acme";

type Order = { id: string; to: string; item: string; qty: number; due: string; state: string; status: Status };

const orders: Order[] = [
  { id: "A-1042", to: "강변 철물", item: "주철 모루 20kg", qty: 12, due: "14:30", state: "포장 중", status: "info" },
  { id: "A-1043", to: "솔밭 공방", item: "말굽 자석", qty: 30, due: "14:40", state: "재고 부족", status: "stop" },
  { id: "A-1047", to: "언덕 목장", item: "삼베 로프 50m", qty: 8, due: "15:00", state: "지연 위험", status: "warn" },
  { id: "A-1051", to: "북문 극장", item: "압축 스프링 세트", qty: 24, due: "15:20", state: "포장 중", status: "info" },
  { id: "A-1056", to: "협곡 관측소", item: "도르래 4인치", qty: 6, due: "16:00", state: "상차 완료", status: "ok" },
];

const columns: Column<Order>[] = [
  { key: "id", title: "주문 번호", sortable: true },
  { key: "to", title: "받는 곳", sortable: true },
  { key: "item", title: "물품" },
  { key: "qty", title: "수량", align: "end", sortable: true },
  { key: "due", title: "마감", align: "end", sortable: true },
  { key: "state", title: "상태", render: (r) => <Tag status={r.status}>{r.state}</Tag> },
];

const shipped = {
  day: { labels: ["9시", "10시", "11시", "12시", "13시", "14시"], now: [120, 186, 214, 98, 232, 251], before: [110, 160, 205, 104, 220, 214] },
  week: { labels: ["월", "화", "수", "목", "금", "토"], now: [1180, 1242, 1310, 1205, 1420, 760], before: [1090, 1200, 1254, 1230, 1302, 801] },
};

const steps = {
  pick: "18명이 집품하고 있습니다. 한 사람이 시간당 26건을 처리합니다.",
  check: "검수대 3대가 모두 돌고 있습니다. 오늘 불일치는 4건입니다.",
  "pack-a": "분당 4건을 포장합니다. 포장 B의 물량 일부를 넘겨받았습니다.",
  "pack-b": "13시 58분에 용지가 걸려 멈췄습니다. 정비 담당이 확인하고 있습니다.",
  sort: "포장 B가 멈춰 9건이 기다리고 있습니다.",
  load: "트럭 2대에 싣고 있습니다. 다음 출발은 15시입니다.",
};

export default function App() {
  const [range, setRange] = useState<"day" | "week">("day");
  const [step, setStep] = useState<keyof typeof steps>("pack-b");
  const [open, setOpen] = useState<Order | null>(null);
  const data = shipped[range];

  return (
    <AppShell
      product="acme 물류"
      current="today"
      nav={[
        { id: "today", label: "출고 현황", icon: "truck" },
        { id: "orders", label: "주문", icon: "receipt", count: 42 },
        { id: "stock", label: "재고", icon: "crate", count: 3 },
        { id: "returns", label: "반품", icon: "refresh" },
        { id: "report", label: "보고서", icon: "chart" },
      ]}
    >
      <PageHeader title="오늘 출고 현황" note="북쪽 창고, 오후 2시 10분 기준" actions={<><Button icon="download">내려받기</Button><Button tone="brand" icon="truck">상차 시작</Button></>} />
      <Notice status="stop" title="포장 B 라인이 12분째 멈춰 있습니다" action={<Button size="sm" onClick={() => setStep("pack-b")}>라인 보기</Button>}>마감이 가까운 주문 3건이 이 라인에서 기다리고 있습니다.</Notice>

      <Grid columns={4}>
        <Stat label="출고 완료" value={1101} unit="건" change={{ text: "8%", direction: "up", good: true }} note="어제 같은 시각보다" trend={data.now} />
        <Stat label="포장 대기" value={42} unit="건" change={{ text: "14건", direction: "up", good: false }} note="1시간 전보다" />
        <Stat label="정시 출고율" value="96.4" unit="%" change={{ text: "0.6%p", direction: "down", good: false }} note="지난주보다" />
        <Stat label="건당 포장 시간" value="3분 40초" change={{ text: "12초", direction: "down", good: true }} note="지난주보다" />
      </Grid>

      <Panel title="출고 공정" note="단계를 누르면 지금 상황이 나옵니다">
        <FlowMap label="출고 공정" activeId={step} onSelect={(id) => setStep(id as keyof typeof steps)}
          nodes={[
            { id: "pick", title: "집품", note: "18명", status: "ok", col: 0, row: 0.5 },
            { id: "check", title: "검수", note: "3대", status: "ok", col: 1, row: 0.5 },
            { id: "pack-a", title: "포장 A", note: "분당 4건", status: "ok", col: 2, row: 0 },
            { id: "pack-b", title: "포장 B", note: "용지 걸림", status: "stop", col: 2, row: 1 },
            { id: "sort", title: "분류", note: "대기 9건", status: "warn", col: 3, row: 0.5 },
            { id: "load", title: "상차", note: "2대", status: "info", col: 4, row: 0.5 },
          ]}
          edges={[{ from: "pick", to: "check" }, { from: "check", to: "pack-a" }, { from: "check", to: "pack-b", blocked: true }, { from: "pack-a", to: "sort" }, { from: "pack-b", to: "sort", blocked: true }, { from: "sort", to: "load" }]}
        />
        <p className="mt-3 text-body" aria-live="polite">{steps[step]}</p>
      </Panel>

      <Split
        main={
          <>
            <Panel title="출고량" actions={<Segmented size="sm" label="기간" value={range} onChange={setRange} options={[{ value: "day", label: "오늘" }, { value: "week", label: "이번 주" }]} />}>
              <LineChart label="출고량 추이" labels={data.labels} unit="건" series={[{ name: range === "day" ? "오늘" : "이번 주", values: data.now }, { name: range === "day" ? "어제" : "지난주", values: data.before }]} />
            </Panel>
            <Panel title="마감이 가까운 주문" flush>
              <DataTable caption="마감이 가까운 주문" columns={columns} rows={orders} rowKey={(r) => r.id} onRowClick={setOpen} activeKey={open?.id} />
            </Panel>
          </>
        }
        side={
          <>
            <Panel title="오늘 목표">
              <div className="flex flex-col gap-4">
                <Meter label="일반 배송" value={842} max={1000} text="842 / 1,000건" />
                <Meter label="당일 배송" value={231} max={240} text="231 / 240건" status="ok" />
                <Meter label="대형 화물" value={28} max={60} text="28 / 60건" status="warn" />
              </div>
            </Panel>
            <Panel title="최근 일">
              <Timeline items={[
                { time: "13:58", title: "포장 B 멈춤", body: "용지 걸림, 정비 요청함", status: "stop" },
                { time: "13:40", title: "2번 트럭 출발", status: "ok" },
                { time: "13:12", title: "말굽 자석 재고 부족", body: "입고 예정 내일 오전", status: "warn" },
                { time: "12:30", title: "오후 조 교대", status: "idle" },
              ]} />
            </Panel>
          </>
        }
      />

      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.id ?? ""} note={open?.to} actions={<><Button onClick={() => setOpen(null)}>닫기</Button><Button tone="solid">마감 늦추기</Button></>}>
        {open && <Facts items={[{ label: "상태", value: <Tag status={open.status}>{open.state}</Tag> }, { label: "물품", value: open.item }, { label: "수량", value: `${open.qty}개` }, { label: "마감", value: open.due }]} />}
      </Drawer>
    </AppShell>
  );
}
