import { Button, IconButton } from "@/components/acme";

export default function Demo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button tone="brand" icon="truck">출고 확정</Button>
      <Button tone="solid">저장</Button>
      <Button>취소</Button>
      <Button tone="quiet" iconEnd="arrow-right">더 보기</Button>
      <Button tone="stop" icon="trash">주문 삭제</Button>
      <Button busy>저장하는 중</Button>
      <IconButton icon="edit" label="수정" />
    </div>
  );
}
