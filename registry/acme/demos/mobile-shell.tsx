import { Button, Facts, IconButton, MobileShell, Panel } from "@/components/acme";

export default function Demo() {
  return (
    <MobileShell title="배송 3번째" note="다음 도착 14:20" tools={<IconButton icon="phone" label="전화 걸기" tone="brand" />} action={<Button tone="brand" size="lg" block>배송 완료</Button>}>
      <Panel title="강변 철물">
        <Facts items={[{ label: "주소", value: "한빛로 12" }, { label: "물품", value: "모루 2개" }]} />
      </Panel>
    </MobileShell>
  );
}
