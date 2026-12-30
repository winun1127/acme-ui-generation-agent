import { BarChart, Grid, LineChart, Panel, RankBars, ShareBar } from "@/components/acme";

const days = ["월", "화", "수", "목", "금", "토", "일"];

export default function Demo() {
  return (
    <Grid columns={2}>
      <Panel title="출고량 추이">
        <LineChart label="요일별 출고량" labels={days} unit="건" target={{ value: 120, label: "목표 120건" }} series={[{ name: "북쪽 창고", values: [96, 110, 124, 118, 142, 80, 64] }, { name: "남쪽 창고", values: [72, 84, 80, 95, 101, 60, 41] }]} />
      </Panel>
      <Panel title="창고별 처리량">
        <BarChart label="창고별 처리량" labels={["북쪽", "남쪽", "항구"]} unit="건" series={[{ name: "입고", values: [320, 210, 180] }, { name: "출고", values: [290, 260, 140] }]} />
      </Panel>
      <Panel title="많이 나간 물품">
        <RankBars label="많이 나간 물품" unit="개" items={[{ name: "주철 모루 20kg", value: 412 }, { name: "압축 스프링 세트", value: 367 }, { name: "말굽 자석", value: 205 }]} />
      </Panel>
      <Panel title="배송 방법">
        <ShareBar label="배송 방법 비율" unit="건" items={[{ name: "일반 배송", value: 640 }, { name: "당일 배송", value: 280 }, { name: "직접 수령", value: 90 }]} />
      </Panel>
    </Grid>
  );
}
