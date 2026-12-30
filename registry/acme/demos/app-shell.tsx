import { AppShell, Button, PageHeader, Panel } from "@/components/acme";

export default function Demo() {
  return (
    <AppShell
      product="acme 물류"
      current="orders"
      nav={[
        { id: "home", label: "오늘", icon: "home" },
        { id: "orders", label: "주문", icon: "receipt", count: 12 },
        { id: "stock", label: "재고", icon: "crate", count: 3 },
      ]}
    >
      <PageHeader trail={["물류", "주문"]} title="주문" note="오늘 들어온 주문 128건" actions={<Button tone="brand" icon="plus">주문 등록</Button>} />
      <Panel title="출고 대기">내용</Panel>
    </AppShell>
  );
}
