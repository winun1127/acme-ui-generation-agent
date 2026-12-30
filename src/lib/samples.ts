import type { Text } from "#registry/catalog.ts";

export const templates: { id: string; title: Text; note: Text; phone?: boolean }[] = [
  { id: "dashboard", title: { ko: "오늘 출고 현황", en: "Today's shipments" }, note: { ko: "공정 흐름, 추이, 마감 임박 주문", en: "Process flow, trend, urgent orders" } },
  { id: "returns", title: { ko: "반품 처리", en: "Returns desk" }, note: { ko: "검색, 단계별 필터, 상세와 환불 확인", en: "Search, stage filters, detail and refund" } },
  { id: "driver", title: { ko: "배송 기사용 화면", en: "Driver's phone screen" }, note: { ko: "휴대폰에서 물품 확인하고 배송 완료", en: "Check items and complete a delivery" }, phone: true },
];

/** public/recordings/<id>.json에 저장한 실제 실행 기록 */
export const recordings: { id: string; title: Text; prompt: Text; phone?: boolean; seconds: number }[] = [];
