import { useState } from "react";
import { Checkbox, Segmented, Switch } from "@/components/acme";

export default function Demo() {
  const [range, setRange] = useState("day");
  const [on, setOn] = useState(true);
  return (
    <div className="flex flex-col items-start gap-5">
      <Segmented label="기간" value={range} onChange={setRange} options={[{ value: "day", label: "오늘" }, { value: "week", label: "이번 주" }, { value: "month", label: "이번 달" }]} />
      <Checkbox label="지연된 주문만 보기" defaultChecked />
      <div className="w-full max-w-sm"><Switch label="지연 알림" note="30분 넘게 늦어지면 알려 줍니다" checked={on} onChange={setOn} /></div>
    </div>
  );
}
