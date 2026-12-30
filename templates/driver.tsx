import { useState } from "react";
import { Button, Checkbox, Facts, Icon, IconButton, Meter, MobileShell, Notice, Panel, Tag } from "@/components/acme";

const stops = [
  { id: 1, shop: "강변 철물", address: "한빛구 물가로 12", eta: "14:20", items: ["주철 모루 20kg 2개", "말굽 자석 10개"], memo: "뒷문 하역장으로 들어가 주세요" },
  { id: 2, shop: "솔밭 공방", address: "한빛구 솔숲길 4", eta: "14:55", items: ["압축 스프링 세트 6개"], memo: "도착 10분 전에 전화 주세요" },
  { id: 3, shop: "언덕 목장", address: "너른면 언덕길 88", eta: "15:40", items: ["삼베 로프 50m 4개", "도르래 4인치 2개"], memo: "길이 좁으니 천천히 와 주세요" },
];

export default function App() {
  const [at, setAt] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const stop = stops[at];
  const ready = !!stop && stop.items.every((i) => checked.includes(i));

  if (!stop) {
    return (
      <MobileShell title="오늘 배송" note="모두 마쳤습니다" action={<Button size="lg" block onClick={() => { setAt(0); setChecked([]); }}>처음부터 다시 보기</Button>}>
        <Notice status="ok" title="배송 3건을 모두 마쳤습니다">차고지로 돌아가 주세요.</Notice>
      </MobileShell>
    );
  }
  return (
    <MobileShell
      title={stop.shop}
      note={`${at + 1}번째 배송, ${stop.eta} 도착 예정`}
      tools={<IconButton icon="phone" label="거래처에 전화 걸기" tone="brand" />}
      action={<Button tone="brand" size="lg" block icon="check" disabled={!ready} onClick={() => { setAt(at + 1); setChecked([]); }}>{ready ? "배송 완료" : "물품을 모두 확인해 주세요"}</Button>}
    >
      <Panel><Meter label="오늘 배송" value={at} max={stops.length} text={`${stops.length}곳 중 ${at}곳 완료`} status="ok" /></Panel>
      <Panel title="가는 곳" actions={<Button size="sm" icon="route">길 안내</Button>}>
        <p className="text-title font-bold">{stop.address}</p>
        <p className="mt-2 flex items-start gap-2 text-label text-ink-soft"><Icon name="chat" size={16} className="mt-0.5" />{stop.memo}</p>
      </Panel>
      <Panel title="내릴 물품" note={`${checked.length} / ${stop.items.length} 확인`}>
        <div className="flex flex-col gap-1">
          {stop.items.map((i) => <Checkbox key={i} className="min-h-11" label={i} checked={checked.includes(i)} onChange={() => setChecked(checked.includes(i) ? checked.filter((c) => c !== i) : [...checked, i])} />)}
        </div>
      </Panel>
      {stops[at + 1] && <Panel title="다음 배송" actions={<Tag>{stops[at + 1].eta}</Tag>}><Facts items={[{ label: "거래처", value: stops[at + 1].shop }, { label: "주소", value: stops[at + 1].address }]} /></Panel>}
    </MobileShell>
  );
}
