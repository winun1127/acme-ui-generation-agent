/** 조건부 클래스 이름을 이어 붙입니다. */
export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
