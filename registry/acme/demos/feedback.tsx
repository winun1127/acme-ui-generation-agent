import { Button, Empty, Meter, Notice, Skeleton } from "@/components/acme";

export default function Demo() {
  return (
    <div className="flex flex-col gap-5">
      <Notice status="warn" title="북쪽 창고 포장이 30분 늦어지고 있습니다" action={<Button size="sm">원인 보기</Button>}>영향받는 주문은 17건입니다.</Notice>
      <Meter label="오늘 출고 목표" value={1284} max={1500} text="1,284 / 1,500건" status="ok" />
      <Skeleton lines={2} />
      <Empty icon="receipt" title="아직 주문이 없습니다" action={<Button icon="plus">주문 등록</Button>}>첫 주문을 등록하면 여기에 보입니다.</Empty>
    </div>
  );
}
