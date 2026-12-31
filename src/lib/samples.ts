import type { Text } from "#registry/catalog.ts";

export const templates: { id: string; title: Text; note: Text; phone?: boolean }[] = [
  { id: "dashboard", title: { ko: "오늘 출고 현황", en: "Today's shipments" }, note: { ko: "공정 흐름, 추이, 마감 임박 주문", en: "Process flow, trend, urgent orders" } },
  { id: "returns", title: { ko: "반품 처리", en: "Returns desk" }, note: { ko: "검색, 단계별 필터, 상세와 환불 확인", en: "Search, stage filters, detail and refund" } },
  { id: "driver", title: { ko: "배송 기사용 화면", en: "Driver's phone screen" }, note: { ko: "휴대폰에서 물품 확인하고 배송 완료", en: "Check items and complete a delivery" }, phone: true },
];

/** public/recordings/<id>.json에 저장한 실제 실행 기록. 배포된 데모에서 실행한 그대로이고, 호출 한도로 기다린 표시만 뺐습니다. */
export const recordings: { id: string; title: Text; prompt: Text; phone?: boolean }[] = [
  { id: "machines", title: { ko: "멈춘 설비 찾기", en: "Find the stopped machine" }, prompt: { ko: "공정 흐름에서 멈춘 설비를 누르면 원인과 정비 기록이 나오는 화면", en: "A process map where a stopped machine opens its cause and repair log (in Korean)" } },
  { id: "stock", title: { ko: "창고 재고 비교와 주문", en: "Compare stock and reorder" }, prompt: { ko: "창고 세 곳의 재고를 비교하고 부족한 물품을 바로 주문하는 화면", en: "Compare stock across three warehouses and reorder what is low (in Korean)" } },
  { id: "check", title: { ko: "출발 전 차량 점검", en: "Pre-departure truck check" }, prompt: { ko: "기사가 휴대폰으로 차량을 점검하고 문제를 적는 화면", en: "A phone screen where drivers inspect the truck and note problems (in Korean)" }, phone: true },
];

/** 빈 대화와 템플릿에서 바로 눌러 넣을 수 있는 요청. 골라도 바로 보내지는 않습니다. */
export const suggestions: { fresh: Text[]; edit: Record<string, Text[]> } = {
  fresh: [
    { ko: "이번 주 근무표를 보고 두 사람을 바꾸는 화면", en: "A shift planner where I can swap two people this week" },
    { ko: "거래처별 납품 일정을 확인하는 화면", en: "A screen that shows delivery dates by customer" },
    { ko: "불량품을 사진과 함께 접수하는 휴대폰 화면", en: "A phone screen for reporting a defect with a photo" },
  ],
  edit: {
    dashboard: [{ ko: "마감 임박 주문만 보는 스위치를 추가해 줘", en: "Add a switch that shows only urgent orders" }, { ko: "어제와 비교한 수치를 넣어 줘", en: "Add a comparison with yesterday" }],
    returns: [{ ko: "환불 금액이 10만 원이 넘는 반품만 보는 스위치를 추가해 줘", en: "Add a switch for refunds over 100,000 won" }, { ko: "반품 사유별 건수를 차트로 보여 줘", en: "Chart the returns by reason" }],
    driver: [{ ko: "다음 배송지까지 남은 거리를 보여 줘", en: "Show the distance to the next stop" }, { ko: "부재중일 때 메모를 남기는 기능을 추가해 줘", en: "Let me leave a note when nobody is home" }],
  },
};
