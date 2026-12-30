export type Text = { ko: string; en: string };
export type Group = "base" | "input" | "frame" | "data" | "feedback";
export type Entry = {
  /** components/ 안의 파일 이름이자 demos/ 안의 예제 이름 */
  file: string;
  demo: string;
  exports: string[];
  group: Group;
  summary: Text;
  rules: Text[];
};

export const groups: Record<Group, Text> = {
  frame: { ko: "화면 틀", en: "Frame" },
  base: { ko: "기본", en: "Basics" },
  input: { ko: "입력", en: "Input" },
  data: { ko: "데이터", en: "Data" },
  feedback: { ko: "안내와 상태", en: "Feedback" },
};

export const catalog: Entry[] = [
  { file: "navigation", demo: "app-shell", exports: ["AppShell", "PageHeader"], group: "frame",
    summary: { ko: "왼쪽 레일 메뉴가 있는 업무 화면의 틀과 화면 제목", en: "Desktop frame with a rail menu, plus the page title" },
    rules: [{ ko: "업무 화면은 AppShell로 시작하고, 첫 자식으로 PageHeader를 하나만 둡니다.", en: "Start work screens with AppShell and exactly one PageHeader as the first child." }, { ko: "메뉴는 7개까지. 이름은 두세 단어로 씁니다.", en: "Up to 7 menu items, two or three words each." }] },
  { file: "navigation", demo: "mobile-shell", exports: ["MobileShell"], group: "frame",
    summary: { ko: "휴대폰 화면의 틀. 주요 동작을 아래에 고정", en: "Phone frame with the main action pinned to the bottom" },
    rules: [{ ko: "휴대폰용 화면은 AppShell 대신 MobileShell을 씁니다. action에는 버튼을 하나만 넣습니다.", en: "Use MobileShell instead of AppShell for phone screens. Put one button in action." }] },
  { file: "panel", demo: "panel", exports: ["Panel", "Grid", "Split"], group: "frame",
    summary: { ko: "내용을 담는 판과 칸 나누기", en: "Content panel and column layouts" },
    rules: [{ ko: "Panel 안에 Panel을 넣지 않습니다.", en: "Never nest a Panel inside a Panel." }, { ko: "표를 담을 때는 flush를 켭니다.", en: "Turn on flush when the panel holds a table." }] },
  { file: "navigation", demo: "tabs", exports: ["Tabs"], group: "frame",
    summary: { ko: "같은 대상을 다른 관점으로 나눠 볼 때", en: "Different views of the same thing" },
    rules: [{ ko: "순서가 있는 단계에는 Steps를 씁니다.", en: "For ordered stages use Steps." }] },
  { file: "button", demo: "button", exports: ["Button", "IconButton"], group: "base",
    summary: { ko: "동작을 실행하는 버튼", en: "Buttons that run an action" },
    rules: [{ ko: "tone=\"brand\"는 한 화면에 하나만 씁니다.", en: "Use tone=\"brand\" once per screen." }, { ko: "글 한 줄만 담습니다. 목록의 줄은 PickList나 DataTable로 만듭니다.", en: "One line of text only. For rows in a list use PickList or DataTable." }, { ko: "이름은 누르면 일어나는 일로 씁니다. 예: 출고 확정", en: "Name the button after what happens, e.g. Confirm shipment." }] },
  { file: "icon", demo: "icon", exports: ["Icon"], group: "base",
    summary: { ko: "20px 격자에 직선으로 그린 아이콘", en: "Straight-line icons on a 20px grid" },
    rules: [{ ko: "목록에 있는 이름만 씁니다. 이모지로 대신하지 않습니다.", en: "Use only listed names. Never substitute emoji." }] },
  { file: "tag", demo: "tag", exports: ["Tag", "Count"], group: "base",
    summary: { ko: "화물표 모양의 상태 표시와 개수", en: "Freight-tag status label and counter" },
    rules: [{ ko: "상태는 색만으로 전하지 않고 항상 글자를 함께 씁니다.", en: "Never rely on color alone; always include the word." }] },
  { file: "person", demo: "person", exports: ["Person"], group: "base",
    summary: { ko: "담당자 표시", en: "A person" },
    rules: [] },
  { file: "field", demo: "field", exports: ["TextField", "TextArea", "Select"], group: "input",
    summary: { ko: "글자, 긴 글, 선택 입력", en: "Text, long text and select inputs" },
    rules: [{ ko: "label은 반드시 넣습니다. 검색처럼 뜻이 분명하면 hideLabel로 숨깁니다.", en: "label is required. Hide it with hideLabel only when the purpose is obvious." }, { ko: "error에는 고치는 방법을 씁니다.", en: "Say how to fix it in error." }] },
  { file: "toggle", demo: "toggle", exports: ["Checkbox", "Switch", "Segmented"], group: "input",
    summary: { ko: "여러 개 고르기, 켜고 끄기, 하나만 고르기", en: "Pick many, turn on or off, pick one" },
    rules: [{ ko: "Segmented는 2개에서 5개까지. 더 많으면 Select를 씁니다.", en: "Segmented holds 2 to 5 options; use Select beyond that." }] },
  { file: "stat", demo: "stat", exports: ["Stat"], group: "data",
    summary: { ko: "핵심 수치 하나와 변화", en: "One key figure and its change" },
    rules: [{ ko: "한 줄에 4개까지. 늘어난 것이 나쁜 수치라면 good={false}를 줍니다.", en: "Up to 4 in a row. If an increase is bad, pass good={false}." }] },
  { file: "data-table", demo: "data-table", exports: ["DataTable", "Pager"], group: "data",
    summary: { ko: "정렬과 선택이 되는 표", en: "Table with sorting and selection" },
    rules: [{ ko: "숫자 열은 align=\"end\"로 맞춥니다.", en: "Align number columns with align=\"end\"." }, { ko: "한 건을 자세히 볼 때는 onRowClick으로 Drawer를 엽니다.", en: "Open a Drawer from onRowClick for details." }] },
  { file: "pick-list", demo: "pick-list", exports: ["PickList"], group: "data",
    summary: { ko: "하나를 고르면 옆에 내용이 나오는 목록", en: "List where picking one item shows its content beside it" },
    rules: [{ ko: "내용과 나란히 둘 때는 Split의 sideFirst를 켭니다.", en: "Beside its content, use Split with sideFirst so the list sits on the left." }] },
  { file: "charts", demo: "charts", exports: ["LineChart", "BarChart", "RankBars", "ShareBar"], group: "data",
    summary: { ko: "추이, 비교, 순위, 비율 차트", en: "Trend, comparison, ranking and share charts" },
    rules: [{ ko: "시간은 LineChart, 항목 비교는 BarChart, 긴 이름의 순위는 RankBars, 비율은 ShareBar를 씁니다.", en: "LineChart for time, BarChart for comparison, RankBars for long names, ShareBar for shares." }, { ko: "단위가 다른 값을 한 차트에 겹치지 않습니다.", en: "Never mix different units in one chart." }] },
  { file: "sparkline", demo: "sparkline", exports: ["Sparkline"], group: "data",
    summary: { ko: "표나 수치 옆에 붙이는 작은 추이", en: "Tiny trend beside a figure" }, rules: [] },
  { file: "flow-map", demo: "flow-map", exports: ["FlowMap"], group: "data",
    summary: { ko: "갈라지고 합쳐지는 공정이나 업무 흐름", en: "Branching process or workflow" },
    rules: [{ ko: "col과 row는 0부터 셉니다. 합쳐지는 단계는 row를 0.5로 두면 가운데에 놓입니다.", en: "col and row start at 0. Use row 0.5 to center a merge step." }] },
  { file: "board", demo: "board", exports: ["Board", "SlotGrid"], group: "data",
    summary: { ko: "단계별 카드 보드와 공간의 채움 정도", en: "Card board by stage, and how full a space is" },
    rules: [{ ko: "Board의 단계는 3개에서 5개로 나눕니다.", en: "Split a Board into 3 to 5 lanes." }] },
  { file: "sequence", demo: "sequence", exports: ["Timeline", "Steps", "Facts"], group: "data",
    summary: { ko: "이력, 진행 단계, 이름과 값 목록", en: "History, progress steps, and label-value pairs" }, rules: [] },
  { file: "overlay", demo: "overlay", exports: ["Dialog", "Drawer"], group: "feedback",
    summary: { ko: "결정을 받는 창과 상세를 보는 창", en: "Decision dialog and detail drawer" },
    rules: [{ ko: "되돌릴 수 없는 일은 Dialog로 한 번 확인합니다.", en: "Confirm irreversible actions with a Dialog." }] },
  { file: "feedback", demo: "feedback", exports: ["Notice", "Meter", "Empty", "Skeleton"], group: "feedback",
    summary: { ko: "알림, 달성 정도, 빈 상태, 불러오는 중", en: "Notice, progress, empty and loading states" },
    rules: [{ ko: "Notice는 화면 위쪽에 하나만 둡니다.", en: "One Notice at most, near the top." }] },
];
