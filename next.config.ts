import type { NextConfig } from "next";

/* 생성된 코드가 도는 문서. 우리 출처의 스크립트, 스타일, 글꼴만 읽고 밖으로는 아무것도 보내지 못합니다.
   sandbox를 응답 머리글에도 넣어, 주소를 직접 열어도 이 사이트의 쿠키와 저장소에 닿지 못합니다. */
const sealed = [
  { key: "content-security-policy", value: "default-src 'none'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; frame-ancestors 'self'; sandbox allow-scripts" },
];

const config: NextConfig = {
  poweredByHeader: false,
  async rewrites() { return [{ source: "/preview", destination: "/preview/index.html" }]; },
  async headers() {
    return [
      { source: "/preview", headers: sealed },
      { source: "/preview/:path*", headers: sealed },
      { source: "/fonts/:path*", headers: [{ key: "access-control-allow-origin", value: "*" }, { key: "cache-control", value: "public, max-age=604800" }] },
      { source: "/((?!preview).*)", headers: [{ key: "x-content-type-options", value: "nosniff" }, { key: "referrer-policy", value: "strict-origin-when-cross-origin" }, { key: "x-frame-options", value: "SAMEORIGIN" }] },
    ];
  },
};
export default config;
