import { Workbench } from "~/ui/workbench";

/* 대화는 브라우저에 저장되므로 서버는 어떤 id든 같은 화면을 줍니다. */
export const dynamic = "force-static";
export const generateStaticParams = () => [];
export default function Page() {
  return <Workbench />;
}
