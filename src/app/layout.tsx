import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SettingsProvider } from "~/ui/settings";
import { Shell } from "~/ui/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "acme UI 생성 Agent",
  description: "필요한 화면을 말로 적으면 가상 기업 acme의 디자인 시스템을 지키는 화면을 만들어 주는 AI Agent 데모입니다.",
  openGraph: { title: "acme UI 생성 Agent", description: "말로 적으면 디자인 시스템을 지키는 화면을 만들어 줍니다.", type: "website", locale: "ko_KR" },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko" data-theme="light" suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <head><link rel="stylesheet" href="/fonts/fonts.css" /></head>
      <body><SettingsProvider><Shell>{children}</Shell></SettingsProvider></body>
    </html>
  );
}
