import { Facts, Steps, Timeline } from "@/components/acme";

export default function Demo() {
  return (
    <div className="flex flex-col gap-6">
      <Steps steps={["접수", "포장", "상차", "배송"]} current={2} />
      <Facts columns={2} items={[{ label: "받는 곳", value: "강변 철물" }, { label: "무게", value: "42kg" }]} />
      <Timeline items={[
        { time: "14:05", title: "상차 시작", status: "info" },
        { time: "13:20", title: "포장 완료", body: "상자 2개로 나눔", status: "ok" },
        { time: "11:48", title: "재고 확인 지연", status: "warn" },
      ]} />
    </div>
  );
}
