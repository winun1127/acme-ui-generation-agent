import { useState } from "react";
import { Button, Dialog, Drawer, Facts } from "@/components/acme";

export default function Demo() {
  const [open, setOpen] = useState<"dialog" | "drawer" | null>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex gap-3">
      <Button onClick={() => setOpen("drawer")}>주문 자세히 보기</Button>
      <Button tone="stop" onClick={() => setOpen("dialog")}>주문 취소</Button>
      <Drawer open={open === "drawer"} onClose={close} title="A-1042" note="강변 철물">
        <Facts items={[{ label: "수량", value: "12개" }]} />
      </Drawer>
      <Dialog open={open === "dialog"} onClose={close} title="주문을 취소할까요?" actions={<><Button onClick={close}>돌아가기</Button><Button tone="stop" onClick={close}>주문 취소</Button></>}>
        취소하면 되돌릴 수 없습니다.
      </Dialog>
    </div>
  );
}
