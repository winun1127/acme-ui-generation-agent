# acme UI 생성 Agent

필요한 화면을 말로 적으면, 가상 기업 acme의 디자인 시스템 **Anvil**을 지키는 React 화면을 만들어 주는 Agent입니다. 만드는 동안 코드가 써지는 모습이 보이고, 완성된 화면은 바로 눌러 볼 수 있습니다.

**[데모 열기](https://acme-ui-generation-agent.vercel.app)** (가입 없이 쓸 수 있습니다)

![왼쪽에서 대화하고 오른쪽에서 결과를 보는 작업 화면](docs/app.png)

> acme와 Anvil, 화면 속 데이터는 모두 이 데모를 위해 새로 만든 가상의 것입니다.

## 할 수 있는 일

- 말이나 화면 이미지로 요청하면 화면을 만들고, 이어서 고쳐 달라고 할 수 있습니다.
- 왼쪽 채팅에서 Agent가 일하는 과정을 보고, 오른쪽 Artifact에서 미리보기와 코드를 오갑니다. 대화는 브라우저에 저장되어 다시 열 수 있습니다.
- 컴퓨터와 휴대폰 너비로 미리 보고, 코드를 Vite 프로젝트로 내려받을 수 있습니다.
- 미리 만들어 둔 화면에서 시작하거나, 저장된 실행 기록으로 Agent가 일하는 과정을 볼 수 있습니다.
- 디자인 시스템 문서에서 토큰, 아이콘, 컴포넌트를 볼 수 있습니다. Agent도 같은 원본을 읽습니다.

## 동작 방식

```mermaid
flowchart LR
  U[요청] --> A[모델이 도구 선택]
  A --> D[컴포넌트 문서 읽기]
  A --> W[파일 작성과 수정]
  A --> C[미리보기 검사]
  D --> A
  W --> A
  C -->|오류와 규칙 위반을 돌려줌| A
  A --> R[완성된 화면]
```

**스스로 확인하고 고칩니다.** 파일을 쓸 때마다 화면을 1280px와 390px 너비로 실제로 그려 실행 오류와 가로 넘침을 찾고, 디자인 규칙 10개를 검사합니다. 결과는 모델에게 돌아가고, 모델은 문제가 없어질 때까지 고칩니다.

**디자인 시스템 밖으로 나가기 어렵습니다.** Tailwind의 기본 색, 글자 크기, 모서리, 그림자를 지우고 Anvil 토큰만 남겼습니다. 컴포넌트 파일은 읽기 전용입니다.

**도구는 방문자의 브라우저에서 실행됩니다.** 서버는 모델을 한 번 부르고 끝나므로, 서버에 샌드박스를 띄우지 않습니다. 생성된 코드는 출처가 분리된 iframe에서 돌고, CSP가 외부 통신을 막습니다.

**공개해도 비용이 새지 않습니다.** 서버가 대화에 서명해서 이 주소를 다른 용도의 AI 호출에 쓸 수 없습니다. 방문자별 횟수, 하루 전체 횟수, 한 요청의 단계 수(16)를 제한하고, 금액은 AI Gateway의 하루 예산으로 막습니다. 모델의 분당 호출 한도에 걸리면 보조 모델로 넘기거나 잠시 기다렸다가 이어서 합니다.

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
cp .env.example .env.local   # AGENT_SECRET과 AI 키 하나를 채웁니다
npm run dev
```

환경 변수 설명은 [`.env.example`](.env.example)에 있습니다. Vercel에 배포할 때는 `AGENT_SECRET`만 넣으면 됩니다.

사용 횟수는 기본으로 서명된 쿠키와 서버 메모리로 셉니다. 서버가 여러 대로 늘면 정확하지 않을 수 있으니, 정확히 세려면 Upstash Redis를 연결하세요.

## 검사

```bash
npm run typecheck
npm test                                  # 디자인 규칙 검사기
npm run build
AGENT_SECRET=testsecret AI_GATEWAY_API_KEY=none npm start   # 다른 터미널에서
npm run test:api                          # 서명, 횟수 제한, 잘못된 입력
npm run test:e2e                          # 화면 동작과 iframe 격리 (Playwright 필요)
```

## 구조

| 위치 | 내용 |
|---|---|
| `registry/acme` | 디자인 시스템 원본: 토큰, 컴포넌트, 예시, 사용 규칙 |
| `templates` | 만들어 둔 화면 |
| `preview` | iframe 안에서 코드를 컴파일하고 그리는 부분 |
| `src/lib/agent` | 프롬프트, 도구, 모델, 사용량 제한 |
| `src/lib` | 도구 실행, 디자인 규칙, 대화 상태 |
| `src/ui`, `src/app` | 작업 화면과 문서 화면 |
| `src/components` | 작업 화면에 쓰는 shadcn/ui와 AI Elements |

## 오픈 소스

작업 화면은 [shadcn/ui](https://ui.shadcn.com)(MIT)와 [Vercel AI Elements](https://github.com/vercel/ai-elements)(Apache 2.0)로 만들었습니다. 바꾼 부분은 [`NOTICE`](src/components/ai-elements/NOTICE)에 적었습니다. Agent가 만드는 화면은 이와 별개로 Anvil만 씁니다.

## 글꼴

Wanted Sans와 JetBrains Mono를 씁니다. 둘 다 SIL Open Font License 1.1입니다.
