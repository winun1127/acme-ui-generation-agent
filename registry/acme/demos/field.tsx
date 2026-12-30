import { useState } from "react";
import { Grid, Select, TextArea, TextField } from "@/components/acme";

export default function Demo() {
  const [count, setCount] = useState("0");
  return (
    <Grid columns={2}>
      <TextField label="주문 검색" hideLabel icon="search" placeholder="주문 번호나 받는 곳" />
      <Select label="창고" options={["북쪽 창고", "남쪽 창고"]} />
      <TextField label="수량" type="number" unit="개" required value={count} onChange={(e) => setCount(e.target.value)} error={Number(count) < 1 ? "1개 이상 입력해 주세요" : undefined} />
      <TextArea label="전달 사항" hint="기사님 화면에 그대로 보입니다" rows={2} />
    </Grid>
  );
}
