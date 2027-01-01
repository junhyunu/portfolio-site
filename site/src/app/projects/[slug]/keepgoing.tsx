import Image from "next/image";
import Link from "next/link";
import { ProtoEmbed } from "@/components/proto-embed";
import { PhoneVideo } from "@/components/phone-video";
import ProjectInfo from "@/components/project-info";

/*
 * 킵고잉 케이스. 포트폴리오 PDF(4~12쪽)의 짜임을 웹으로 옮겼다.
 * 한 장 = 작은 라벨 + 두 줄 헤드라인 + 가운데 화면 + 양옆 짧은 설명.
 * 순서는 3차 프로젝트 가이드(문제 → 결과 → 평가 결과 · 평가 인사이트 → 과정 → 배운 점 → 링크). 평가 두 섹션은 dots와 같은 계층.
 * 글은 PDF·회고 장표·이력서 문장을 고르기만 하고 고쳐 쓰지 않았다.
 */

const PROTOTYPE = "https://keepgoing-two.vercel.app/";

/*
 * 주요 화면은 포트폴리오 PDF 7~12쪽 장표를 그대로 옮겼다.
 * 좌표는 장표(1920×1080) 기준 숫자이고, 화면에서는 같은 비율로 줄어든다.
 * 화면 이미지는 PDF가 아니라 Figma 원본 프레임에서 2배로 받았다.
 */
/** cut: 이 높이(장표 기준)에서 화면을 잘라 보여 준다 */
/** m: 휴대폰에서 쓸 이미지(없으면 src). mCrop: 휴대폰 이미지가 원본에서 차지하는 범위 [위 비율, 높이 비율] */
type Shot = { src: string; alt: string; x: number; y: number; w: number; h?: number; cut?: number; m?: string; mCrop?: [number, number] };
/** a: l = 왼쪽 정렬(x가 글 시작), r = 오른쪽 정렬(x가 글 끝) */
/** w: 글이 넘으면 안 되는 너비(장표 기준). 작은 화면에서 글자가 최소 크기에 걸려 옆 화면을 덮을 때만 줄을 바꾼다 */
/** mPos: 휴대폰 번호 위치를 직접 정할 때 [가로 비율, 세로 비율](그 화면 이미지 기준) */
type Callout = { a: "l" | "r"; x: number; y: number; label?: string; title: string; big?: boolean; body: string[]; w?: number; mPos?: [number, number] };
/** pts: 글 쪽 점 → 화면 쪽 동그라미. arrow면 끝을 화살촉으로. */
type Wire = { pts: [number, number][]; end: "ring" | "arrow"; start?: boolean };
type Box = { x: number; y: number; w: number; h: number; r: number };
type Flow = {
  name: string;
  lead: [string, string];
  top: number;
  /** 장표를 자를 아래 끝. 없으면 slideBottom이 폰에 맞춰 정한다. 다른 장표처럼 제목과 함께 한 화면에 들어오게 줄어든다. */
  bottom?: number;
  shots: Shot[];
  callouts: Callout[];
  wires: Wire[];
  boxes?: Box[];
  bracket?: { x: number; y1: number; y2: number };
  /** 장표처럼 제목이 장표 왼쪽 위에 겹쳐 놓인다(오른쪽 화면이 제목 옆 위쪽까지 올라감). PC에서만 */
  over?: boolean;
  /** 작은 라벨 영문(기본 Key Flow) */
  kicker?: string;
  /** 제목 아래 회색 설명 */
  sub?: string[];
  /** 장표 안 작은 글(한계 등). x·y는 장표 좌표, 좁은 화면에서는 설명 아래 */
  note?: { x: number; y: number; lines: string[] };
  /** h2: 섹션 제목을 장표 머리로 쓴다(작은 라벨 없이 h2). 평가 인사이트처럼 장표 위에 겹쳐 놓을 때 */
  heading?: "h2";
  /** 화면 위 짧은 이름표(Before / After). blue면 파랑 */
  tags?: { x: number; y: number; text: string; blue?: boolean }[];
};

const flows: Flow[] = [
  {
    name: "홈",
    lead: ["검색어가 없어도 *탐색을 시작하고*,", "저장한 콘텐츠로 바로 이어지는 홈"],
    /* 장표 화면 구성 그대로(0~1080): 제목은 장표 왼쪽 위에 겹쳐 놓고, 오른쪽 화면은 제목 옆 장표 맨 위부터 이어진다 */
    over: true,
    top: 0,
    bottom: 1080,
    shots: [
      { src: "home-full-v3", alt: "킵고잉 홈 위쪽. 검색창, 추천 검색어 칩, 최근 추가한 킵 콘텐츠가 차례로 있다.", x: 125, y: 324, w: 500, h: 2957, m: "home-v3", mCrop: [0, 1704 / 4648] },
      { src: "home-full-v3", alt: "킵고잉 홈을 아래로 내린 모습. 교토 여행자들이 많이 저장한 콘텐츠, 모두가 찾는 교토 여행지, 디저트 맛집 추천이 이어진다.", x: 1295, y: -745, w: 500, h: 2957, m: "home-v3-lower", mCrop: [1171 / 4648, 1704 / 4648] },
    ],
    callouts: [
      { a: "l", x: 745, y: 494, title: "추천 검색어", body: ["검색어를 정하지 못해도 바로 탐색할 수 있게,", "검색창 하단에 원탭 검색 칩으로 제공"] },
      { a: "r", x: 1153, y: 705, title: "내 검색 기반 추천", mPos: [0.42, 0.034], body: ["놓치기 쉬운 콘텐츠를 발견할 수 있게,", "검색 기록 기반 맞춤 묶음 제공"] },
      { a: "l", x: 745, y: 916, title: "최근 추가한 킵 콘텐츠", mPos: [0.535, 0.342], body: ["저장한 콘텐츠에 바로 접근할 수 있게,", "추천 영역보다 상단에 배치"] },
    ],
    wires: [
      /* 콜아웃끼리 붙지 않게 위아래로 벌리고 선을 꺾어 이은 예전 배치(사용자 요청) */
      { pts: [[733, 509], [663, 509], [603, 569]], end: "ring", start: true },
      { pts: [[1164, 720], [1261, 720]], end: "ring", start: true },
      { pts: [[733, 931], [663, 931], [603, 871]], end: "ring", start: true },
    ],
    bracket: { x: 1261, y1: 30, y2: 1050 },
  },
  {
    name: "검색",
    lead: ["검색 의도에 따라,", "*장소는 지도로, 정보는 콘텐츠로* 우선 노출"],
    top: 280,
    shots: [
      { src: "search-place-v3", alt: "‘교토 단풍 명소’ 검색 결과. 위쪽 지도에 장소 핀이 있고, 아래 시트는 장소 탭이 먼저 열려 기요미즈데라, 아라시야마 치쿠린 등 장소 목록과 사진이 보인다.", x: 593, y: 305, w: 330 },
      { src: "search-context-v2", alt: "‘오사카에서 교토 가는 법’ 검색 결과. 지도 없이 맨 위에 AI 추천 핵심 내용이 접혀 있고, 그 아래 블로그 글 목록이 이어진다.", x: 997, y: 305, w: 330 },
    ],
    callouts: [
      { a: "r", x: 505, y: 306, label: "장소형 검색", title: "장소를 찾을 때, 지도 먼저", body: ["위치 정보가 중요한 장소 검색은,", "결과를 지도 위 핀과 함께 노출"] },
      { a: "r", x: 505, y: 531, title: "시트 높이로 보기 전환", body: ["시트를 내리면 지도 탐색,", "올리면 장소·콘텐츠 정보에 집중"] },
      { a: "l", x: 1415, y: 306, label: "정보형 검색", title: "방법·정보를 찾을 때, 콘텐츠 먼저", body: ["위치보다 내용이 중요한 정보 검색은,", "지도 없이 콘텐츠 리스트 우선 노출"] },
      { a: "l", x: 1415, y: 487, title: "AI 요약은 상단에, 접힘으로", mPos: [0.355, 0.101], body: ["콘텐츠를 열지 않아도 핵심을 파악할 수 있게,", "상단 배치 후 접힘 처리로 리스트 영역 확보"] },
    ],
    wires: [
      { pts: [[517, 546], [613, 546]], end: "ring", start: true },
      { pts: [[1403, 502], [1315, 502]], end: "ring", start: true },
    ],
  },
  {
    name: "저장",
    lead: ["원문 이탈 없이,", "*보던 자리에서 바로 저장·메모*"],
    top: 260,
    shots: [
      { src: "save-original", alt: "‘기요미즈데라 야간 특별관람 후기’ 블로그 원문을 앱 안에서 보는 화면. 맨 아래에 ‘이 글 킵하기’ 버튼이 있다.", x: 604, y: 285, w: 330 },
      { src: "save-category", alt: "카테고리 선택 시트. 맨 위 메모 칸 아래에 추천 카테고리 ‘명소’가 미리 선택되어 있다.", x: 986, y: 285, w: 330 },
    ],
    callouts: [
      { a: "r", x: 516, y: 868, title: "원문 아래 킵하기", body: ["콘텐츠를 보다가 바로 저장할 수 있게,", "원문 하단에 ‘이 글 킵하기’ 버튼 배치"] },
      { a: "l", x: 1404, y: 592, title: "저장 시 메모", mPos: [0.04, 0.45], body: ["저장 이유를 직접 남길 수 있게,", "저장 단계에 메모 입력 영역 배치"] },
      { a: "l", x: 1404, y: 731, title: "추천 카테고리 미리 선택", mPos: [0.04, 0.6471], body: ["카테고리 선택 부담을 줄이도록,", "추천 카테고리 기본 선택"] },
    ],
    wires: [
      { pts: [[528, 885], [558, 885], [634, 961]], end: "ring", start: true },
      { pts: [[1392, 607], [1292, 607]], end: "ring", start: true },
      { pts: [[1392, 748], [1292, 748]], end: "ring", start: true },
    ],
  },
  {
    name: "킵",
    lead: ["저장한 콘텐츠의 *빠른 재탐색*과,", "필요한 순간의 *즉시 활용*"],
    top: 250,
    shots: [
      { src: "keep-list-v2", alt: "킵 목록. 맨 위 검색창 아래 카드마다 제목과 함께 작성한 메모가 보인다.", x: 602, y: 274, w: 330 },
      { src: "keep-summary-v2", alt: "저장한 라멘 가게 글의 AI 요약 시트. 식당 정보, 웨이팅, 메뉴 및 맛이 항목별로 정리되어 있다.", x: 988, y: 274, w: 330 },
    ],
    callouts: [
      { a: "r", x: 514, y: 393, title: "킵 검색", body: ["저장 콘텐츠가 쌓여도 빠르게 찾을 수 있게,", "킵 목록 상단에 검색창 배치"] },
      { a: "r", x: 514, y: 625, title: "카드 안 메모", body: ["메모 모달을 열지 않아도,", "저장 이유를 확인할 수 있게 카드에 노출"] },
      { a: "l", x: 1406, y: 610, title: "AI 요약", mPos: [0.06, 0.44], body: ["여행 중 원문을 다시 읽지 않도록,", "저장한 글을 항목별로 요약 제공"] },
    ],
    wires: [
      { pts: [[526, 408], [614, 408]], end: "ring", start: true },
      { pts: [[526, 640], [614, 640]], end: "ring", start: true },
      { pts: [[1394, 625], [1288, 625]], end: "ring", start: true },
    ],
  },
  {
    name: "킵 지도",
    lead: ["장소로 찾아 저장한 콘텐츠를,", "*장소별로 묶어 한눈에*"],
    top: 250,
    shots: [
      { src: "keep-list-v2", alt: "킵 목록. 오른쪽 위에 ‘장소별 보기’ 버튼이 있다.", x: 108, y: 274, w: 400, h: 867 },
      { src: "map-bubble-v3", alt: "킵 지도. 지도 위에 ‘저장한 장소와 글·영상에 나온 장소를 모았어요’ 말풍선이 있고, 아래 ‘저장된 장소’ 시트에 장소마다 대표 사진 카드가 장소 이름, 저장 수와 함께 놓여 있다.", x: 816, y: 274, w: 330 },
      { src: "map-places-v3", alt: "킵 지도에서 ‘혼케 다이이치 아사히 혼텐’을 고른 화면. 장소 정보 아래에 그 라멘 가게와 관련된 저장 글이 모여 있다.", x: 1226, y: 274, w: 330 },
    ],
    callouts: [
      { a: "l", x: 540, y: 336, title: "장소별 보기", body: ["핵심 동선이 아닌 보조 기능이라,", "상단 버튼으로만 진입"] },
      { a: "l", x: 540, y: 453, label: "저장한 장소와 콘텐츠 속\n장소를 함께", title: "", body: ["직접 저장한 장소와 글\u2060·\u2060영상 속 장소를,", "장소별로 모아서 노출"], w: 262 }, // 줄이 바뀔 때 ‘글·영상’이 끊기지 않게 보이지 않는 이음표를 넣었다
      { a: "r", x: 723, y: 685, title: "사진 장소 카드", body: ["장소를 시각적으로", "확인할 수 있게,", "대표 사진과", "장소명·저장 수를 노출"] },
      { a: "l", x: 1644, y: 763, title: "장소별 관련 콘텐츠", body: ["한 장소의 글·영상을", "한 번에 볼 수 있게,", "장소 정보 하단에 모아서 노출"] },
    ],
    wires: [
      { pts: [[499, 302], [806, 302]], end: "arrow" },
      { pts: [[735, 700], [825, 700]], end: "ring", start: true },
      { pts: [[1160, 700], [1216, 700]], end: "arrow" },
      { pts: [[1632, 778], [1543, 778]], end: "ring", start: true },
    ],
    boxes: [
      { x: 385, y: 278, w: 114, h: 48, r: 24 },
      { x: 825, y: 622, w: 157, h: 156, r: 15 },
    ],
  },
  {
    name: "먼저 알려주기",
    lead: ["검색할 때도, 근처에 왔을 때도,", "저장한 콘텐츠 *우선 노출*"],
    top: 280,
    shots: [
      { src: "remind-search-v2", alt: "‘일본 교통카드 애플페이’ 검색 결과 맨 위에 ‘이미 저장한 콘텐츠 2개’ 묶음이 보이고, 가장 관련 높은 1개만 펼쳐져 있다.", x: 593, y: 305, w: 330 },
      { src: "remind-nearby", alt: "잠금화면에 ‘교토역과 관련된 저장 콘텐츠가 있어요’ 알림이 와 있다.", x: 997, y: 305, w: 330 },
    ],
    callouts: [
      { a: "r", x: 505, y: 306, label: "검색할 때", title: "이미 저장한 콘텐츠 먼저", big: true, body: ["저장한 콘텐츠의 중복 검색을 막도록,", "검색 결과 최상단에 우선 노출"] },
      { a: "r", x: 505, y: 479, title: "가장 관련 높은 1개만", body: ["AI 요약과 검색 결과가 밀리지 않도록,", "관련도가 가장 높은 1개만 노출"] },
      { a: "l", x: 1415, y: 306, label: "현장에 왔을 때", title: "근처에 오면 알림", big: true, body: ["저장만 하고 잊지 않도록,", "저장 장소 200m 반경 진입 시 푸시 알림"] },
      { a: "l", x: 1415, y: 651, title: "알림으로 킵 지도", mPos: [0.04, 0.5045], body: ["알림 탭 시,", "내 위치 기준 킵 지도로 바로 연결"] },
    ],
    wires: [
      { pts: [[517, 494], [560, 494], [606, 448]], end: "ring", start: true },
      { pts: [[1403, 666], [1314, 666]], end: "ring", start: true },
    ],
  },
];

const states = [
  { src: "state-loading", title: "불러오는 중", alt: "검색 결과를 불러오는 동안 지도와 목록 자리에 회색 틀이 보이는 화면." },
  { src: "state-error", title: "검색 실패", alt: "‘검색 결과를 불러오지 못했어요’ 문구와 다시 시도 버튼이 있는 화면." },
  { src: "state-empty", title: "킵이 비었을 때", alt: "‘아직 저장한 콘텐츠가 없어요’ 문구와 여행 정보 검색하기 버튼이 있는 킵 화면." },
];

/** 과정: dots와 같은 형식의 카드 3장. 제목·설명 두 줄은 사용자가 정한 문구, 숫자는 근거 문서 그대로 */
const procSteps: { step: string; title: string[]; desc: string[]; num?: string; note: string }[] = [
  {
    step: "01 프로토타입",
    title: ["디자인은 Figma에서,", "구현은 Claude Code로"],
    desc: ["실제 흐름을 써 보며 확인할 수 있게,", "Figma 디자인 기반 Claude Code로 제작"],
    note: "상황별 화면은 Claude 시안을 조정해 확정",
  },
  {
    step: "02 디자인 시스템",
    title: ["화면을 고칠 때마다", "디자인 시스템도 점검"],
    desc: ["화면 일관성을 위해,", "화면 수정 때마다 Claude Code로 점검·수정·추가"],
    /* 컴포넌트목록_배포앱기준_2026-12-11.md: 바뀜 10 + 새로 19 */
    num: "29개",
    note: "화면에 맞춰 고치거나 새로 만든 컴포넌트",
  },
  {
    step: "03 유저 테스트",
    title: ["참가자 행동을", "자동으로 기록하고 분석"],
    desc: ["결과를 바로 확인할 수 있게, Supabase로", "답변·이동 화면 자동 기록, Claude로 분석"],
    num: "11명",
    note: "비대면 사용성 테스트",
  },
];

/* 디자인 시스템 카드 그림: 컴포넌트목록_배포앱기준_2026-12-11.md에서 고른 예 */
const dsRows: [string, string][] = [
  ["버튼/기본", "바뀜"],
  ["탭/킵 카테고리", "바뀜"],
  ["칩/적용된 필터", "새로"],
  ["토글", "새로"],
];

/* 유저 테스트 카드 그림: 테스트 화면 흐름(미션 1 진행 → 저장하기 → 미션 1 질문) */
const utShots = ["ut-flow-1", "ut-flow-2", "ut-flow-3"];

const beforeAfter = [
  ["저장할 때", "여러 플랫폼과 카톡 ‘나에게 보내기’에 흩어 저장했다", "보던 원문에서 바로, 카테고리를 골라 한 곳에 저장한다"],
  ["찾을 때", "어디에 저장했는지 기억하지 못해 찾는 데 오래 걸렸다", "카테고리·검색·장소(지도)로 바로 다시 찾는다"],
  ["확인할 때", "다시 찾아도 핵심 내용을 다시 파악하기 어려웠다", "AI 요약과 내 메모로 필요한 정보만 확인한다"],
  ["잊었을 때", "저장해 놓고 깜빡하고 또 찾았다", "저장해 둔 콘텐츠를 잊지 않고 꺼내 쓸 수 있게 알려준다"],
];

/** 배운 점: 제목은 Figma 마무리 장표 문장, 본문은 두 줄 */
const lessons: { label: string; title: [string, string]; body: string[]; next?: boolean }[] = [
  {
    label: "배운 점 01",
    title: ["리서치로 진짜 문제를 찾는 게", "먼저였다"],
    body: ["반복 검색이 불편할 거라는 가설은 0/6,", "실제 불편은 저장한 정보를 다시 찾는 것(5/6)"],
  },
  {
    label: "배운 점 02",
    title: ["기능을 정하는 것과 화면으로 푸는 것은", "다른 문제였다"],
    body: ["같은 AI 요약도,", "검색은 상단에 접어서 · 킵은 바텀시트로 노출"],
  },
  {
    label: "아쉬운 점과 다음",
    title: ["고친 화면을", "다시 테스트하지 못했다"],
    body: ["고친 뒤 다시 테스트하지 않아,", "다음엔 ‘오사카에서 교토 가는 법’ 같은 검색어로도 저장 미션을 해 볼 것"],
    next: true,
  },
];

function Label({ step, sub, children, id }: { step: string; sub?: string; children: React.ReactNode; id?: string }) {
  return (
    <p className="kg-label" id={id}>
      <span>{step}</span>
      {sub && <span>{sub}</span>}
      {children}
    </p>
  );
}

/** *…*로 감싼 부분은 장표처럼 파란 강조 */
/** 유저 테스트 13쪽 평가 결과: 미션 카드 두 장 (장표 글 그대로) */
const missions = [
  { name: "미션 1 · 콘텐츠 저장", task: "‘교토 맛집’ 검색 후 콘텐츠 하나 저장", key: "5/11", result: "저장 실패", score: "2.3", note: "실패한 5명 모두 장소 상세 화면을 거쳤고, 그중 4명은 콘텐츠를 한 번도 열지 않았음" },
  { name: "미션 2 · 다시 찾기", task: "저장해 둔 콘텐츠에서 정보 찾기", key: "10/11", result: "정답", score: "4.0", note: "맞힌 사람 걸린 시간 중간값 36.5초" },
];

/** 유저 테스트 14쪽 평가 인사이트: 장소 상세 Before / After (장표 좌표 그대로) */
const insight: Flow = {
  name: "평가 인사이트",
  kicker: "Evaluation",
  lead: ["장소 화면에서 콘텐츠로 넘어가지 못하면,", "*저장하지 못했다*"],
  sub: ["장소 상세 화면을 연 10명 중 콘텐츠를 연 6명은 5명이 저장,", "콘텐츠를 열지 않은 4명은 모두 실패"],
  note: { x: 100, y: 976, lines: ["한계: 완료 11명 · 장소형 검색어로 진행", "고친 뒤 다시 테스트하지 않음"] },
  heading: "h2",
  over: true,
  /* 제목(장표 y120)부터 보여 준다. 제목·설명은 장표 왼쪽 위에 겹쳐 놓인다 */
  top: 100,
  /* 장표 아래 끝(1080)에서 자른다: 제목이 장표 안에 있어 높이를 아껴야 폰이 다른 장표와 같은 크기가 된다 */
  bottom: 1080,
  tags: [
    { x: 601, y: 276, text: "Before" },
    { x: 1005, y: 276, text: "After", blue: true },
  ],
  shots: [
    { src: "ut-before", alt: "Before: 기요미즈데라 장소 상세. ‘상세 정보’ 탭이 먼저 열려 평점, 영업시간, 주소, 사진만 보이고 콘텐츠는 옆 탭에 있다.", x: 593, y: 320, w: 330 },
    { src: "ut-after-v2", alt: "After: 기요미즈데라 장소 상세. ‘콘텐츠’ 탭이 먼저 열려 AI 추천 핵심 내용과 블로그 글 목록이 보이고, 장소 이름 옆에 장소 저장 버튼이 생겼다.", x: 997, y: 320, w: 330 },
  ],
  callouts: [
    { a: "r", x: 505, y: 485, title: "‘상세 정보’ 탭 먼저", body: ["장소 정보만 보이고,", "콘텐츠와 저장 버튼은 탭을 전환해야 노출"] },
    { a: "l", x: 1415, y: 417, title: "장소 저장 추가", mPos: [0.745, 0.179], body: ["‘장소도 저장하고 싶다’는", "참가자 의견을 반영해 추가"] },
    { a: "l", x: 1415, y: 623, title: "‘콘텐츠’ 탭 먼저", body: ["장소 진입 시 해당 장소의 콘텐츠와", "저장 버튼을 먼저 노출"] },
  ],
  wires: [
    { pts: [[517, 502], [643, 502]], end: "ring", start: true },
    { pts: [[1403, 434], [1270, 434]], end: "ring", start: true },
    { pts: [[1403, 640], [1371, 640], [1153, 502], [1123, 502]], end: "ring", start: true },
  ],
};

function Emph({ text }: { text: string }) {
  return (
    <>
      {text.split("*").map((part, i) => (i % 2 ? <em key={i} className="kg-em">{part}</em> : part))}
    </>
  );
}

function Lead({ lead }: { lead: [string, string] }) {
  return (
    <>
      <span className="phrase"><Emph text={lead[0]} /></span> <span className="phrase"><Emph text={lead[1]} /></span>
    </>
  );
}

const SLIDE_W = 1920;
const SLIDE_H = 1080;
/* 폰 테두리(8)와 그림자(20 아래로 + 48 번짐)가 잘리지 않게 폰 아래로 남기는 여백 */
const SHADOW = 72;
const shotH = (shot: Shot) => shot.h ?? (shot.w * 852) / 393;
/*
 * 장표를 자를 아래 끝. 폰이 장표 안에서 끝나면 폰 끝 + 그림자까지 다 보이게,
 * 장표 밖(1080)으로 넘어가는 폰이 있으면 장표처럼 1080에서 자른다.
 */
function slideBottom(flow: Flow) {
  if (flow.bottom) return flow.bottom;
  const end = Math.max(...flow.shots.map((shot) => shot.y + shotH(shot)));
  return end > SLIDE_H ? SLIDE_H : end + SHADOW;
}

function CalloutText({ c }: { c: Callout }) {
  return (
    <>
      {c.label && <span className="kg-co-label">{c.label}</span>}
      {c.title && <strong className={c.big ? "kg-co-title kg-co-big" : "kg-co-title"}>{c.title}</strong>}
      <span className="kg-co-body">
        {c.body.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </span>
    </>
  );
}

function Wires({ flow }: { flow: Flow }) {
  const h = slideBottom(flow) - flow.top;
  return (
    <svg className="kg-wires" viewBox={`0 ${flow.top} ${SLIDE_W} ${h}`} aria-hidden="true" focusable="false">
      {flow.bracket && (
        <path
          className="kg-wire"
          d={`M${flow.bracket.x + 15} ${flow.bracket.y1}H${flow.bracket.x}V${flow.bracket.y2}H${flow.bracket.x + 15}`}
        />
      )}
      {flow.boxes?.map((b) => (
        <rect key={`${b.x}-${b.y}`} className="kg-wire-box" x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r} />
      ))}
      {flow.wires.map((w) => {
        const [sx, sy] = w.pts[0];
        const [ex, ey] = w.pts[w.pts.length - 1];
        const [px, py] = w.pts[w.pts.length - 2];
        const ang = Math.atan2(ey - py, ex - px);
        const tip = (d: number, t: number) => `${ex - Math.cos(ang) * d - Math.sin(ang) * t},${ey - Math.sin(ang) * d + Math.cos(ang) * t}`;
        return (
          <g key={`${sx}-${sy}`}>
            <polyline className="kg-wire" points={w.pts.map((p) => p.join(",")).join(" ")} />
            {w.start && <circle className="kg-wire-dot" cx={sx} cy={sy} r={3.5} />}
            {w.end === "ring" ? (
              <>
                <circle className="kg-wire-ring" cx={ex} cy={ey} r={8} />
                <circle className="kg-wire-dot" cx={ex} cy={ey} r={3.5} />
              </>
            ) : (
              <polygon className="kg-wire-dot" points={`${ex},${ey} ${tip(10, -6)} ${tip(10, 6)}`} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/*
 * 휴대폰 번호: PC 장표에서 콜아웃 → 선 → 화면을 잇던 자리를 휴대폰 화면 위 번호로 바꾼다.
 * 콜아웃마다 시작점이 가장 가까운 선을 찾고, 선 끝이 닿는 화면 안 위치(비율)에 번호를 놓는다.
 * 선이 없는 콜아웃(화면 제목)은 그 화면 위 이름표로 쓴다.
 */
type Mark = { n: number; ci: number; si: number; rx: number; ry: number };
function mobileMarks(flow: Flow) {
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const used = new Set<number>();
  const marks: Omit<Mark, "n">[] = [];
  const caps: { ci: number; si: number }[] = [];
  const nearestShot = (x: number) =>
    flow.shots.reduce((best, sh, i) => {
      const d = Math.abs(x - (sh.x + sh.w / 2));
      return d < best.d ? { i, d } : best;
    }, { i: 0, d: Infinity }).i;
  flow.callouts.forEach((c, ci) => {
    const ay = c.y + (c.label ? 40 : 17);
    let pick = -1;
    let best = 160;
    flow.wires.forEach((w, wi) => {
      if (used.has(wi)) return;
      const [sx, sy] = w.pts[0];
      const d = Math.hypot(sx - c.x, (sy - ay) * 1.5);
      if (d < best) {
        best = d;
        pick = wi;
      }
    });
    if (pick < 0) {
      /* 글 가운데로 가까운 화면을 고른다(왼쪽 정렬은 x에서 오른쪽으로, 오른쪽 정렬은 왼쪽으로 글이 이어짐) */
      caps.push({ ci, si: nearestShot(c.a === "l" ? c.x + 150 : c.x - 150) });
      return;
    }
    used.add(pick);
    /* 화살표(흐름)는 누르는 곳에서 시작하니 시작점에, 선(콜아웃)은 화면 쪽 끝점에 번호를 둔다 */
    const wp = flow.wires[pick].pts;
    const [ex, ey] = flow.wires[pick].end === "arrow" ? wp[0] : wp[wp.length - 1];
    let si = flow.shots.findIndex((sh) => ex >= sh.x && ex <= sh.x + sh.w && ey >= sh.y && ey <= sh.y + shotH(sh));
    if (si < 0) si = nearestShot(ex);
    const sh = flow.shots[si];
    let ry = (ey - sh.y) / shotH(sh);
    if (sh.mCrop) ry = (ry - sh.mCrop[0]) / sh.mCrop[1];
    /* 화면 전체를 묶는 괄호처럼 선 끝이 한 곳을 가리키지 않으면 mPos로 자리를 정한다(예: 홈 '내 검색 기반 추천' → 화면 맨 위 제목 옆) */
    const [rx0, ry0] = c.mPos ?? [(ex - sh.x) / sh.w, ry];
    marks.push(c.mPos ? { ci, si, rx: rx0, ry: ry0 } : { ci, si, rx: clamp(rx0, 0.06, 0.94), ry: clamp(ry0, 0.04, 0.96) });
  });
  marks.sort((a, b) => a.si - b.si || a.ry - b.ry);
  return { marks: marks.map((m, i) => ({ ...m, n: i + 1 })) as Mark[], caps };
}

function Slide({ flow }: { flow: Flow }) {
  const h = slideBottom(flow) - flow.top;

  return (
    <article className={flow.over ? "kg-flow kg-flow-over" : "kg-flow"} data-flow={flow.name} style={flow.over ? { ["--ar" as string]: SLIDE_W / h } : undefined}>
      <div className="kg-flow-head">
        {flow.heading === "h2" ? (
          <h2>
            <Lead lead={flow.lead} />
          </h2>
        ) : (
          <>
            <p className="kg-flow-name"><span>{flow.kicker ?? "Key Flow"}</span>{flow.name}</p>
            <h3>
              <Lead lead={flow.lead} />
            </h3>
          </>
        )}
        {flow.sub && (
          <p className="kg-flow-sub">
            {flow.sub.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
      </div>

      {/* PC: 포트폴리오 장표 배치 그대로 */}
      <div className="kg-slide" style={{ aspectRatio: `${SLIDE_W} / ${h}`, ["--ar" as string]: SLIDE_W / h }}>
        {flow.shots.map((shot, i) => {
          const sh = shotH(shot);
          return (
            <div
              key={`${shot.src}-${i}`}
              className="kg-device"
              style={{ left: pct(shot.x, SLIDE_W), top: pct(shot.y - flow.top, h), width: pct(shot.w, SLIDE_W), height: pct(sh, h), ["--r" as string]: shot.w >= 500 ? 60 : 30, ...(shot.cut ? { clipPath: `inset(-40px -40px ${(((shot.y + sh - shot.cut) / sh) * 100).toFixed(3)}% -40px)` } : {}) }}
            >
              <Image
                src={`/images/keepgoing/${shot.src}.webp`}
                alt={shot.alt}
                width={786}
                height={shot.src === "home-full-v3" ? 4648 : 1704}
                sizes="(max-width: 1100px) 1px, 360px"
              />
            </div>
          );
        })}
        {flow.tags?.map((t) => (
          <p key={t.text} className={t.blue ? "kg-tag kg-tag-blue" : "kg-tag"} style={{ left: pct(t.x, SLIDE_W), top: pct(t.y - flow.top, h) }} aria-hidden="true">
            {t.text}
          </p>
        ))}
        <Wires flow={flow} />
        {flow.note && !flow.over && (
          <p className="kg-slide-note" style={{ left: pct(flow.note.x, SLIDE_W), top: pct(flow.note.y - flow.top, h) }}>
            {flow.note.lines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </p>
        )}
        {flow.callouts.map((c) => (
          <p
            key={c.title || c.label}
            className={`kg-co kg-co-${c.a}`}
            style={{
              ...(c.a === "l" ? { left: pct(c.x, SLIDE_W) } : { right: pct(SLIDE_W - c.x, SLIDE_W) }),
              top: pct(c.y - flow.top, h),
              ...(c.w ? { maxWidth: `calc(${c.w} * var(--u))`, whiteSpace: "normal" } : {}),
            }}
          >
            <CalloutText c={c} />
          </p>
        ))}
      </div>

      {flow.note && flow.over && (
        <p className="kg-over-note" style={{ ["--nb" as string]: SLIDE_H - flow.note.y - 45 }}>
          {flow.note.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      )}

      {/* 좁은 화면: 화면은 옆으로 넘기고, 설명은 아래에 차례로 */}
      <SlideMobile flow={flow} />
    </article>
  );
}

/** 휴대폰 장표: 화면마다 이름표 · 번호, 아래 설명도 같은 번호 순서 */
function SlideMobile({ flow }: { flow: Flow }) {
  const { marks, caps } = mobileMarks(flow);
  const shots = flow.shots.map((shot, si) => ({ shot, si })).filter(({ shot }, i, all) => all.findIndex((o) => (o.shot.m ?? o.shot.src) === (shot.m ?? shot.src)) === i);
  return (
    <div className="kg-slide-m">
      <div className="kg-phones" role="group" aria-label={`${flow.name} 화면`} tabIndex={0}>
        {shots.map(({ shot, si }) => {
          const tag = flow.tags?.[si];
          const cap = caps.filter((c) => c.si === si).map((c) => flow.callouts[c.ci]);
          return (
            <figure key={shot.m ?? shot.src} className="kg-m-shot">
              {tag && <figcaption className={tag.blue ? "kg-m-cap kg-tag-blue" : "kg-m-cap"}>{tag.text}</figcaption>}
              {cap.map((c) => (
                <figcaption key={c.title || c.label} className="kg-m-cap">
                  {c.label && <em>{c.label}</em>}
                  {c.title && <strong>{c.title}</strong>}
                </figcaption>
              ))}
              <div className="kg-m-img">
                <Image src={`/images/keepgoing/${shot.m ?? shot.src}.webp`} alt={shot.alt} width={786} height={1704} sizes="(max-width: 1100px) 56vw, 1px" />
                {marks.filter((m) => m.si === si).map((m) => (
                  <span key={m.n} className="kg-m-num" style={{ left: `${m.rx * 100}%`, top: `${m.ry * 100}%` }} aria-hidden="true">
                    {m.n}
                  </span>
                ))}
              </div>
            </figure>
          );
        })}
      </div>
      <ol className="kg-notes-list kg-m-notes">
        {caps.map((c) => {
          const co = flow.callouts[c.ci];
          return (
            <li key={co.title || co.label} className="kg-m-note-cap">
              {co.label && <em>{co.label}</em>}
              {co.title && <strong>{co.title}</strong>}
              <span>{co.body.join(" ")}</span>
            </li>
          );
        })}
        {marks.map((m) => {
          const co = flow.callouts[m.ci];
          return (
            <li key={m.n}>
              <span className="kg-m-n" aria-hidden="true">{m.n}</span>
              {co.label && <em>{co.label}</em>}
              {co.title && <strong>{co.title}</strong>}
              <span>{co.body.join(" ")}</span>
            </li>
          );
        })}
      </ol>
      {flow.note && (
        <p className="kg-flow-note">
          {flow.note.lines.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
      )}
    </div>
  );
}

export function KeepgoingCase() {
  return (
    <main id="main" className="kg kg-keep">
      <section className="kg-hero" aria-label="킵고잉 소개">
        <div className="kg-hero-inner">
          <div>
            <h1>
              <Image src="/images/keepgoing-logo.svg" alt="킵고잉" width={320} height={64} priority />
            </h1>
            <p className="kg-summary">
              <span className="kg-ln"><span className="phrase">여러 플랫폼에 흩어 저장하던</span> <span className="phrase">일본 여행 정보를</span></span>{" "}
              <span className="kg-ln">한 곳에서 탐색하고 저장해서</span>{" "}
              <span className="kg-ln">필요할 때 바로 확인하는 서비스</span>
            </p>
            <a className="kg-cta" href={PROTOTYPE} target="_blank" rel="noreferrer">
              프로토타입 열기<span className="sr-only"> (새 탭)</span>
            </a>
          </div>
          <div className="kg-hero-phone">
            <PhoneVideo
              src="/videos/keepgoing-demo-v4"
              poster="/images/keepgoing-demo-v4-poster.webp"
              label="킵고잉에서 교토 맛집을 검색해 지도와 장소 목록을 본 뒤 콘텐츠 탭에서 글을 저장하고, 교토역 근처에서 받은 잠금화면 알림을 눌러 저장한 글을 다시 꺼내 보는 영상"
            />
          </div>
        </div>
      </section>

      <section className="kg-section" aria-labelledby="kg-problem">
        <Label step="1" id="kg-problem">문제 정의</Label>
        <h2>
          <Lead lead={["*불편은* 검색할 때가 아니라,", "저장한 정보를 *다시 꺼낼 때 생김*"]} />
        </h2>
        <div className="kg-cards">
          <div className="kg-card-dim">
            <p className="kg-card-label">가설 · 반복 검색을 불편으로 꼽은 사람</p>
            <p className="kg-number">0/6</p>
            <p className="kg-card-body">같은 키워드를 여러 플랫폼에서 반복 검색하느라 지칠 것이다</p>
          </div>
          <div className="kg-card-strong">
            <p className="kg-card-label">인터뷰 · 저장한 콘텐츠를 다시 찾기 어려웠다</p>
            <p className="kg-number">5/6</p>
            <p className="kg-card-body">여러 플랫폼에 흩어 저장해 찾는 데 오래 걸리는 모습을 관찰했다</p>
          </div>
          <div className="kg-define">
            <p className="kg-card-label">문제 정의</p>
            <p className="kg-define-text">
              <span>여행 정보를 여러</span> <span>플랫폼에 흩어 저장해,</span> <span>필요한 순간에</span> <span>다시 찾기 어렵다.</span>
            </p>
            <p className="kg-card-body">
              <span className="kg-hmw">HMW</span>
              어떻게 하면 저장해 둔 여행 정보를 필요한 순간에 바로 다시 꺼내 쓸 수 있을까?
            </p>
          </div>
        </div>
      </section>


      <section className="kg-section" aria-labelledby="kg-result">
        <Label step="2" id="kg-result">해결 방향</Label>
        <h2>
          <Lead lead={["흩어 저장하던 여행 정보를,", "*한 곳에서 저장하고 꺼내 쓸 수 있도록*"]} />
        </h2>
        <table className="kg-compare">
          <caption className="sr-only">킵고잉 전과 후 비교</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">Before</th>
              <td aria-hidden="true" />
              <th scope="col">After · 킵고잉</th>
            </tr>
          </thead>
          <tbody>
            {beforeAfter.map(([moment, before, after]) => (
              <tr key={moment}>
                <th scope="row">{moment}</th>
                <td>{before}</td>
                <td className="kg-arrow" aria-hidden="true">
                  <svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
                </td>
                <td className="kg-after">{after}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="kg-flows">
          {flows.map((flow) => (
            <Slide key={flow.name} flow={flow} />
          ))}
        </div>
      </section>

      {/* 13쪽 평가 결과(4. Evaluation). dots와 같은 계층: 라벨 + h2. 글은 장표 그대로 */}
      <section className="kg-section" aria-labelledby="kg-eval">
        <Label step="3" id="kg-eval">평가 결과</Label>
        <h2>
          <Lead lead={["다시 찾기는 10명이 성공,", "*저장은 5명이 실패했다*"]} />
        </h2>
        <p className="kg-flow-sub">프로토타입으로 진행한 비대면 사용성 테스트 · 완료 11명</p>
        <ul className="kg-missions">
          {missions.map((m) => (
            <li key={m.name}>
              <p className="kg-mission-name">
                <strong>{m.name}</strong>
                <span>{m.task}</span>
              </p>
              <p className="kg-mission-key">
                <strong>{m.key}</strong>
                <span>{m.result}</span>
              </p>
              <p className="kg-mission-note">
                <span>쉬움 점수 <b>{m.score}</b> / 5</span>
                <span>{m.note}</span>
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* 14쪽 평가 인사이트 */}
      <section className="kg-section" aria-labelledby="kg-insight">
        <Label step="4" id="kg-insight">평가 인사이트</Label>
        <div className="kg-flows kg-insight">
          <Slide flow={insight} />
        </div>
      </section>

      {/* 과정: dots와 같은 형식(그림 + 단계 · 제목 · 설명 두 줄 · 숫자) */}
      <section className="kg-section" aria-labelledby="kg-process">
        <Label step="5" id="kg-process">과정</Label>
        <h2>
          <Lead lead={["결정은 직접 하고,", "*제작·검증은 AI로*"]} />
        </h2>
        <div className="dt-proc kg-proc">
          {procSteps.map((item, i) => (
            <div key={item.step} className="dt-proc-card">
              <div className="dt-proc-visual" aria-hidden="true">
                {i === 1 ? (
                  <div className="dt-mini">
                    <p className="dt-mini-head">컴포넌트 점검</p>
                    <ul className="dt-mini-rows">
                      {dsRows.map(([name, state]) => (
                        <li key={name}>
                          <span>{name}</span>
                          <span className={state === "새로" ? "kg-proc-new" : undefined}>{state}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <div className="kg-proc-shots">
                    {(i === 0 ? states.map((st) => st.src) : utShots).map((src) => (
                      <Image key={src} src={`/images/keepgoing/${src}.webp`} alt="" width={i === 0 ? 786 : 420} height={i === 0 ? 1704 : 909} sizes="80px" />
                    ))}
                  </div>
                )}
              </div>
              <div className="dt-proc-text">
                <p className="dt-proc-step">{item.step}</p>
                <h3>
                  {item.title.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </h3>
                <p className="kg-proc-desc">
                  {item.desc.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
                <p className="dt-proc-num">
                  {item.num && <strong>{item.num}</strong>}
                  <span>{item.note}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="kg-section" aria-labelledby="kg-learn">
        <Label step="6" id="kg-learn">배운 점</Label>
        <h2>
          <Lead lead={["리서치로 문제를 찾고,", "디자인으로 푸는 법을 배움"]} />
        </h2>
        <div className="dt-lessons kg-lessons">
          {lessons.map((item) => (
            <div key={item.label} className={item.next ? "dt-lesson dt-lesson-next" : "dt-lesson"}>
              <p className="dt-lesson-label">{item.label}</p>
              <h3>
                {item.title.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </h3>
              <p className="dt-lesson-body">
                {item.body.map((line) => (
                  <span key={line}>{line}</span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="kg-section" aria-labelledby="kg-links">
        <Label step="7" id="kg-links">링크</Label>
        <p className="kg-proto-title">킵고잉 프로토타입</p>
        <ProtoEmbed src={PROTOTYPE} poster="/images/keepgoing/proto-poster-v2.webp" title="킵고잉 프로토타입" />
      </section>

      <ProjectInfo
        step="8"
        role={<><b>리서치 &amp; 인사이트 도출,</b> <b>UX 설계,</b> <b>UI 디자인,</b> <b>디자인 시스템</b></>}
        team="PM 1, 디자이너 1"
        scope="홈, 검색, 저장(킵)"
        period="2026.08 – 09"
      >
        <Link className="kg-next" href="/projects/spacelog">
          <span>다음 프로젝트</span>
          <strong>spacelog</strong>
        </Link>
      </ProjectInfo>
    </main>
  );
}
