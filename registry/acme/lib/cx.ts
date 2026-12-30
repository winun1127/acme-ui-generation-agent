/** 조건부 클래스 이름을 이어 붙입니다. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

/** 부품이 스스로 쓰는 짧은 문구. 문서의 언어(<html lang>)를 따릅니다. */
export const say = (ko: string, en: string) => (typeof document !== "undefined" && document.documentElement.lang === "en" ? en : ko);
