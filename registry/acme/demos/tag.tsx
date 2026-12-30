import { Count, Tag } from "@/components/acme";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Tag status="ok">출고 완료</Tag>
      <Tag status="info">포장 중</Tag>
      <Tag status="warn">지연 위험</Tag>
      <Tag status="stop">재고 부족</Tag>
      <Tag>접수</Tag>
      <Count value={12} label="건" />
    </div>
  );
}
