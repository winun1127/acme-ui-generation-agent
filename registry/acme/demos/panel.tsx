import { Button, Grid, Panel } from "@/components/acme";

export default function Demo() {
  return (
    <Grid columns={2}>
      <Panel title="오늘 할 일" note="오후 6시까지" actions={<Button size="sm">모두 보기</Button>}>검수 4건이 남았습니다.</Panel>
      <Panel title="메모" footer="김하늘, 10분 전">3번 통로는 오후에 청소합니다.</Panel>
    </Grid>
  );
}
