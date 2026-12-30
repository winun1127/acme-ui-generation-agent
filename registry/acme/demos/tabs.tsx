import { Tabs } from "@/components/acme";

export default function Demo() {
  return (
    <Tabs label="주문 상세" items={[
      { id: "items", label: "물품", count: 4, content: "모루, 스프링, 로프, 자석" },
      { id: "history", label: "이력", content: "오전 9시에 접수했습니다." },
    ]} />
  );
}
