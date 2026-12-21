// 이력서(cv-전현우-범용-v7-2026-12-21.pdf)의 문장을 그대로 옮긴다. 전화번호는 넣지 않는다.
// **굵게**는 이력서에서 굵게 강조한 부분이다.

export const contact = {
  email: "jkj5593@gmail.com",
  github: "https://github.com/junhyunu",
};

export const summary = {
  lead: "리서치로 가설을 확인하고, 직접 만들어 검증하는 프로덕트 디자이너입니다.",
  body: [
    "사용자 인터뷰를 근거로 서비스 방향 전환을 제안했고, 혼자 기획부터 배포까지 마친 경험이 있습니다.",
    "디자인을 하기 전 공직 약 5년 동안에도, 고령 농가를 위해 대면 교육을 열며 현장에서 사용자의 불편을 풀었습니다.",
  ],
};

export type Entry = {
  name: string;
  period: string;
  meta: string[];
  headline?: string;
  points: string[];
  slug?: "keepgoing" | "dots" | "spacelog";
};

export const projectEntries: Entry[] = [
  {
    slug: "keepgoing",
    name: "킵고잉",
    period: "2026.08 - 2026.09",
    meta: [
      "일본 여행 정보를 탐색하고 저장해 다시 꺼내 쓰는 서비스",
      "PM 1, 디자이너 1",
      "리서치, 디자인 시스템, 앱/웹 UI",
    ],
    headline:
      "인터뷰로 팀 가설이 틀렸음을 확인하고, 저장 중심으로 방향 전환을 제안해 채택",
    points: [
      "인터뷰 6명 중 반복 검색 피로 **0명**, 저장 콘텐츠 재탐색 어려움 **5명**",
      "사용성 테스트 11명 중 다시 찾기 **10명** 성공. 저장 실패 5명 중 **4명**이 콘텐츠를 열지 않아 콘텐츠 탭을 앞에 배치",
      "색과 글자 규칙, 상태별 컴포넌트로 디자인 시스템 구축",
    ],
  },
  {
    slug: "dots",
    name: "dots",
    period: "2026.10 - 2026.11 (6일)",
    meta: [
      "경험을 AI 질문으로 구체화해 역량으로 연결하는 서비스",
      "개인",
      "문제 정의, 리서치, UX/UI, Claude Code 구현",
    ],
    headline:
      "6일 만에 혼자 기획부터 배포까지, 사용성 테스트 5명 모두 과업 완료",
    points: [
      "역량 인지 점수 **2.0점에서 4.0점**으로 상승 (5점 만점)",
      "경험을 정리해 본 설문 응답자 **22명 모두** 쓸지 판단하지 못해 경험을 뺀 적 있음",
      "단계별 질문 흐름 설계. 말하지 않은 수치는 만들지 않도록 AI 원칙 설정",
    ],
  },
  {
    slug: "spacelog",
    name: "spacelog",
    period: "2026.11 (6일)",
    meta: [
      "분류 없이 저장하고, 기억나는 말로 찾는 기록 서비스",
      "디자이너 2, 개발자 2",
      "UX 리서치, UI 설계, 브랜딩",
    ],
    headline: "27개 기능을 화면정의서로 정리해 개발자 재질문 감소",
    points: [
      "화면 폭 기준, 오류와 빈 화면, 상황별 표시를 정리해 개발의 우선 기준으로 사용",
      "설문 **36명 중 31명**이 저장한 자료를 못 찾거나 오래 걸림. 챗봇과 Claude 연결(MCP)로 찾는 구조 설계",
      "**39명** A/B 테스트의 공통 의견을 근거로 두 시안의 장점을 결합",
    ],
  },
];

export const workEntries: Entry[] = [
  {
    name: "국립농산물품질관리원",
    period: "2022.03 - 2025.03",
    meta: ["품질관리", "옥천군 친환경 인증 농가의 교육과 사후관리"],
    headline: "고령 농가를 위한 대면 교육을 기획해 약 80명 이수",
    points: [
      "온라인 의무교육이 어려운 문제를 현장에서 확인하고, 장소 확보부터 강의까지 진행",
      "상반기와 하반기 2회 진행. 이후 옥천군이 먼저 강의 협조를 요청",
    ],
  },
  {
    name: "구리시청",
    period: "2020.10 - 2022.03",
    meta: ["산업지원과 농업팀", "위원회 운영, 농업 보조사업 기획 및 집행"],
    headline: "3개 부서의 역할을 나눠, 지연된 업무의 추진 계획을 3일 만에 수립",
    points: [
      "주무 부서 이견으로 지연된 농촌 미세먼지 저감 업무 담당. 이후에도 같은 체계로 운영",
    ],
  },
  {
    name: "양평군청",
    period: "2019.10 - 2020.04",
    meta: ["농업기술센터", "농지법 행정집행, 보조사업 집행"],
    points: [],
  },
];

export const aiUse: [string, string][] = [
  [
    "기획, 리서치",
    "AI와 문제 정의를 다듬고, AI가 제안한 핵심 문제는 직접 검토해 결정",
  ],
  [
    "구현, 검증",
    "Claude Code로 구현하고, AI 검수로 찾은 문제 92개 중 고칠 것을 직접 선택",
  ],
  [
    "문서",
    "설문, PRD, 정책 문서, 화면정의서 초안을 AI로 쓰고 직접 검토해 확정",
  ],
];

export const education: { school: string; detail: string; period: string }[] = [
  {
    school: "원티드 AI 네이티브 커리어 캠프",
    detail: "",
    period: "2026.10 - 2027.01 수료 예정",
  },
  {
    school: "한국방송통신대학교",
    detail: "일본학과 졸업",
    period: "2024 - 2026",
  },
  {
    school: "중앙대학교",
    detail: "생명자원공학부 중퇴",
    period: "2013 - 2020",
  },
];

export const skills: [string, string][] = [
  ["디자인", "Figma, Photoshop, Illustrator"],
  ["AI", "Claude, Claude Code"],
  ["자격", "컴퓨터활용능력 1급, GTQ, GTQi, 컴퓨터그래픽기능사"],
  ["어학", "JLPT N1"],
];
