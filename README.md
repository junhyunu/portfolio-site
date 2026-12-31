# 전현우 포트폴리오 사이트

> 리서치로 가설을 확인하고, 직접 만들어 검증하는 프로덕트 디자이너 전현우입니다.

- **사이트:** https://portfolio-site-one-nu-70.vercel.app
- **케이스:** [킵고잉](https://portfolio-site-one-nu-70.vercel.app/projects/keepgoing) · [dots](https://portfolio-site-one-nu-70.vercel.app/projects/dots) · [spacelog](https://portfolio-site-one-nu-70.vercel.app/projects/spacelog)
- 원티드 AI 네이티브 커리어 캠프 3차 프로젝트 — 나를 소개하는 사이트 1개를 만들고, 지금까지 한 프로젝트를 케이스로 다시 정리했습니다.

## 사이트 구성

| 화면 | 내용 |
| --- | --- |
| 홈 · 소개 | '빛의 구'. 빛점이 모인 구를 마우스로 돌려 보고, 스크롤하면 가장 옛날 이력(2019 양평군청)부터 하나씩 다가갑니다. 이력은 빛의 궤적으로 이어지고, 마지막에 하나가 된 빛이 소개 문장의 마침표가 됩니다. 흩어진 경험이 모여 지금의 내가 됐다는 이야기입니다. |
| 홈 · 프로젝트 | spacelog → dots → 킵고잉 순서로 한 화면씩. 큰 로고로 도착해 스크롤하면 요약(역량 단어 · 한 일 · 숫자)과 제품 화면이 나옵니다. 앞 화면은 멈춰 있고 다음 화면이 위를 덮습니다. 누르면 케이스 상세로 갑니다. |
| 케이스 상세 3개 | 문제 → 해결 방향(주요 흐름 장표) → 유저 테스트·평가 → 과정(AI가 한 것 / 내가 결정한 것) → 배운 점 → 링크. 글과 화면은 포트폴리오 장표 그대로 옮겼습니다. 킵고잉은 링크 자리에서 실제 프로토타입을 바로 써 볼 수 있습니다. |
| About me | 이력서 문장을 그대로 옮긴 페이지 |

## 만든 방법

- **Next.js**로 만들고 **Vercel**에 배포했습니다(= 인터넷 주소로 누구나 열 수 있게 올렸습니다).
- 디자인 규칙은 [`DESIGN.md`](DESIGN.md)(색 3개 · Pretendard · 글자 크기 · 여백 · 하지 말 것), 문구 원칙은 [`brand.md`](brand.md)를 따릅니다.
- 화면 이미지는 포트폴리오 Figma 원본에서 받았고, PDF에서 잘라내지 않았습니다(화질).
- 홈 소개의 3D는 **Three.js**(웹에서 3D를 그리는 라이브러리)로, 빛 번짐을 직접 그려 만들었습니다.
- 킵고잉 사용 영상은 배포된 프로토타입을 자동으로 조작하며 녹화해 만들었습니다.
- 매 작업 뒤 **Playwright 스크린샷**(= 프로그램으로 여러 화면 크기를 찍어 보는 도구)으로 PC 1101~1920px · 휴대폰 390px를 확인하고 고쳤습니다.
- 바뀐 과정은 날짜별로 [`작업기록.md`](작업기록.md)에 남겼습니다.

## AI 사용 지도

| 부분 | 만든 도구 | 쓴 프롬프트 · 스킬 | 사람이 결정한 것 |
| --- | --- | --- | --- |
| 한 줄 소개 · 소개 글 | Claude Code | 소개 문장 안 비교(A안 · B안) | 최종 한 줄 소개, 이력서 문장을 고쳐 쓰지 않기 |
| 디자인 규칙 | Claude Code | `DESIGN.md` · frontend-design, design-elevation, unslop | 규칙은 AI 제안(색 3개는 과제 가이드의 "3개 이내" 조건). 홈 히어로 색은 시안 3개 중 직접 선택 |
| 홈 소개 '빛의 구' | Claude Code + Three.js (+ 바탕 '빛의 번짐': Claude in Chrome으로 mymind.com 히어로 분석 → 시안) | frontend-design · 레퍼런스 조사 → 시안 여러 개(조각이 모이는 문장, 경험 카드, 빛 프리즘, 점이 한 줄로) | 콘셉트("흩어진 경험이 모여 하나"), 밝은 바탕, 이력 4개, 문구('Connecting the dots')는 쓰지 않기, 속도와 머무는 시간 |
| 케이스 페이지 | Claude Code + Figma MCP | figma-design-to-code · 포트폴리오 Figma 최종 섹션 장표 | 장표 글 그대로, 없는 숫자 · 섹션 만들지 않기, 섹션 순서('내 역할·판단' 삭제, '과정'을 배운 점 앞으로) |
| 케이스 글 다듬기 | Claude Code | ux-writing | 고른 문장, "안 먼저 보여 주기" 뒤 반영 |
| 킵고잉 사용 영상 | Claude Code + Playwright | 프로토타입 자동 조작 녹화 | 잠금화면에서 알림을 확인하는 장면 추가 |
| 접근성 · 대비 | Claude Code | contrast-check, design-critique | 고칠 항목 |
| 배포 | Claude Code | vercel:deploy | 배포 시점 |
| 문서 자동 갱신 | Claude Code | `CLAUDE.md`(무엇이 바뀌면 어느 문서를 고칠지 표) · Stop 훅 `.claude/hooks/check-docs.js`(바뀐 파일 종류별로 고칠 문서를 짚고, 사용자가 바로잡은 말이 있으면 위임 로그를 상기, 대화 요약문은 제외) · update-config | 바뀐 내용에 맞는 문서를 빠짐없이 고치게 할 것(세부 규칙은 AI가 만듦) |

**AI 실수를 잡아 고친 사례**는 [`docs/위임로그/전현우.md`](docs/위임로그/전현우.md)에 6칸 양식(목표 · 프롬프트 · 결과 · 검증 · 수정 · 배운 점)으로 정리했습니다. 예: Figma에 맞추며 말하지 않은 콜아웃까지 덮어쓴 일, 바뀐 이미지가 캐시 때문에 안 보인 일.

## 폴더

```txt
.
├─ site/                  Next.js 사이트
│  ├─ src/app/            페이지(홈 · 케이스 · About me)
│  ├─ src/components/     빛의 구, 프로젝트 패널, 영상, 프로토타입 임베드 등
│  ├─ src/lib/resume.ts   이력서 문장(사이트 글의 원본)
│  └─ public/             화면 이미지, 영상
├─ .claude/               개발 서버 설정, 문서 점검 훅
├─ docs/                  역량 매트릭스, 위임 로그, 최종 프로젝트 기획
├─ 시안/                  홈 소개 시안(빛의 구 HTML)
├─ CLAUDE.md              AI 작업 규칙(바뀌면 같이 고칠 문서)
├─ brand.md · DESIGN.md   브랜드 · 디자인 규칙
├─ 작업기록.md            날짜별 변경 기록
└─ 제출서.md
```

## 내 컴퓨터에서 열기

```bash
cd site
npm install
npm run dev   # http://localhost:3000
```

## 연락

- 이메일: jkj5593@gmail.com
- GitHub: https://github.com/junhyunu
