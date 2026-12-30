import { Grid, Stat } from "@/components/acme";

export default function Demo() {
  return (
    <Grid columns={3}>
      <Stat label="오늘 출고" value={1284} unit="건" change={{ text: "8%", direction: "up", good: true }} note="어제보다" trend={[8, 9, 7, 11, 12, 13]} />
      <Stat label="지연" value={17} unit="건" change={{ text: "5건", direction: "up", good: false }} note="어제보다" />
      <Stat label="포장 시간" value="3분 40초" change={{ text: "변화 없음", direction: "flat" }} />
    </Grid>
  );
}
