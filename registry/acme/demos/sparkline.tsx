import { Sparkline } from "@/components/acme";

export default function Demo() {
  return <Sparkline label="최근 7일 주문" values={[12, 15, 11, 18, 21, 19, 26]} />;
}
