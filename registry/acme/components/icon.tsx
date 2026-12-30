import type { SVGProps } from "react";

/* 20px 격자, 1.6px 선, 각진 끝과 각진 모서리. 상자를 못질해 짜듯 직선 위주로 그립니다. */
const paths = {
  home: "M3 9l7-6 7 6v8h-5v-5H8v5H3z",
  box: "M3 6l7-3 7 3v8l-7 3-7-3zM3 6l7 3 7-3M10 9v8",
  crate: "M3 4h14v12H3zM3 8h14M3 12h14M7 4v12M13 4v12",
  truck: "M2 5h10v9H2zM12 8h3l3 3v3h-6zM5 14v2h2v-2M13 14v2h2v-2",
  warehouse: "M2 8l8-5 8 5v9H2zM6 17v-6h8v6M6 14h8",
  pin: "M10 18l-5-7V4h10v7zM8 7h4v3H8z",
  route: "M3 3h4v4H3zM13 13h4v4h-4zM7 5h7v4H5v6h8",
  clipboard: "M4 4h12v13H4zM7 2h6v4H7zM7 10h6M7 13h4",
  receipt: "M4 2h12v16l-3-2-3 2-3-2-3 2zM7 6h6M7 10h6",
  tag: "M3 7l5-4h9v14H8l-5-4zM7 9h2v2H7z",
  chart: "M3 3v14h14M7 13V9M11 13V5M15 13v-3",
  trend: "M3 14l5-5 3 3 6-7M12 5h5v5",
  gauge: "M3 15V9l3-5h8l3 5v6zM10 13l3-5",
  users: "M5 3h5v5H5zM2 17v-6h11v6M12 3h4v5h-3M15 11h3v6",
  user: "M7 3h6v6H7zM3 17v-5h14v5",
  gear: "M8 2h4v3l3 2 3-1v5l-3 1-1 3v3H8v-3l-3-2-3 1V8l3-1 3-2zM8 8h4v4H8z",
  wrench: "M12 3l-3 3v3l-6 6 2 2 6-6h3l3-3h-4V4z",
  bell: "M5 14V8l2-4h6l2 4v6M3 14h14M8 17h4",
  search: "M3 3h9v9H3zM12 12l5 5",
  filter: "M2 4h16l-6 7v6l-4-2v-4z",
  calendar: "M3 4h14v13H3zM3 8h14M7 2v4M13 2v4",
  clock: "M6 2h8l4 4v8l-4 4H6l-4-4V6zM10 6v4l3 2",
  plus: "M10 4v12M4 10h12",
  minus: "M4 10h12",
  close: "M5 5l10 10M15 5L5 15",
  check: "M4 10l4 4 8-9",
  "arrow-right": "M3 10h13M11 5l5 5-5 5",
  "arrow-left": "M17 10H4M9 5l-5 5 5 5",
  "arrow-up": "M10 17V4M5 9l5-5 5 5",
  "arrow-down": "M10 3v13M5 11l5 5 5-5",
  "chevron-right": "M7 4l6 6-6 6",
  "chevron-left": "M13 4l-6 6 6 6",
  "chevron-down": "M4 7l6 6 6-6",
  "chevron-up": "M4 13l6-6 6 6",
  menu: "M3 5h14M3 10h14M3 15h9",
  more: "M4 9h2v2H4zM9 9h2v2H9zM14 9h2v2h-2z",
  edit: "M3 17v-4L13 3l4 4L7 17zM11 5l4 4",
  trash: "M3 5h14M7 5V3h6v2M5 5l1 12h8l1-12M9 9v5M11 9v5",
  download: "M10 3v9M6 8l4 4 4-4M3 13v4h14v-4",
  upload: "M10 13V4M6 8l4-4 4 4M3 13v4h14v-4",
  file: "M4 2h8l4 4v12H4zM12 2v4h4",
  image: "M3 3h14v14H3zM3 14l4-4 3 3 3-4 4 4M7 6h1v1H7z",
  link: "M9 6V3h8v8h-3M11 14v3H3V9h3M7 13l6-6",
  phone: "M6 2h8v16H6zM9 15h2",
  mail: "M2 4h16v12H2zM2 5l8 6 8-6",
  chat: "M3 3h14v11H9l-4 4v-4H3zM7 7h6M7 10h4",
  warning: "M10 2l8 15H2zM10 8v4M10 14v1",
  info: "M3 3h14v14H3zM10 9v5M10 6v1",
  lock: "M4 9h12v8H4zM7 9V4h6v5M10 12v2",
  power: "M10 2v8M6 5L3 9v5l3 3h8l3-3V9l-3-4",
  refresh: "M16 8V3M16 7l-3-3H7L3 8v4l4 4h6l3-3",
  scan: "M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4M3 10h14",
  star: "M10 2l2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z",
  sun: "M7 7h6v6H7zM10 2v2M10 16v2M2 10h2M16 10h2M4 4l2 2M14 14l2 2M16 4l-2 2M6 14l-2 2",
  moon: "M8 3L4 7v6l4 4h5l3-3h-4l-3-4V6z",
  code: "M7 5l-5 5 5 5M13 5l5 5-5 5",
  play: "M5 3l12 7-12 7z",
  anvil: "M2 5h16v3h-4l-2 3v2h3v3H5v-3h3v-2H6L2 8z",
} as const;

export type IconName = keyof typeof paths;
export const iconNames = Object.keys(paths) as IconName[];

export type IconProps = Omit<SVGProps<SVGSVGElement>, "name"> & {
  name: IconName;
  size?: number;
  /** 아이콘만으로 뜻을 전할 때 넣습니다. 없으면 장식으로 처리합니다. */
  label?: string;
};

export function Icon({ name, size = 20, label, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="square"
      strokeLinejoin="miter"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ flexShrink: 0 }}
      {...rest}
    >
      <path d={paths[name] ?? paths.box} />
    </svg>
  );
}
