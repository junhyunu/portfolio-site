import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { Stars as Sky } from "@/components/stars";
import { KeyflowMobile } from "@/components/keyflow-mobile";
import ProjectInfo from "@/components/project-info";
import { ClipVideo } from "@/components/clip-video";

/*
 * spacelog 케이스. 글은 포트폴리오 Figma ‘최종’ 섹션 장표(23~31쪽)와 회고 장표 문장 그대로.
 * 주요 화면은 장표 배치를 그대로 옮겼다(좌표는 1920×1080 장표 기준). 이미지·별·연결선도 같은 장표에서 받았다.
 * 킵고잉·dots와 같은 틀(.kg-*)을 쓰고, 색만 장표처럼 어두운 우주 바탕(.sl)으로 바꾼다.
 */

const SERVICE = "https://spacelog-test.vercel.app/";
const IMG = "/images/spacelog";

const SLIDE_W = 1920;
const SLIDE_BOTTOM = 1080;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/* 장표 속 화면. w·h는 장표에서 차지하는 상자, iw·ih는 이미지 실제 크기 */
type Shot = { src: string; alt: string; iw: number; ih: number; x: number; y: number; w: number; h: number; r?: number; edge?: "soft" | "strong" | "none"; shadow?: string };
/* right: 오른쪽 정렬 콜아웃의 오른쪽 끝(장표 좌표). 웹에서 글이 커져도 화면 쪽이 아니라 빈 쪽(왼쪽)으로 늘어나게 오른쪽 끝을 기준으로 놓는다 */
/* to: 연결선이 화면을 가리키는 끝점(장표 좌표, f*_lines.svg의 고리 위치). 휴대폰 번호 자리로 쓴다 */
/* m: 휴대폰 번호 자리(그 화면 이미지의 픽셀, 가리키는 요소의 왼쪽). line: 작아서 가리키기 어려운 곳은 번호에서 이 점까지 연한 선 */
type Callout = { x: number; y: number; title: string; body: string[]; right?: number; to?: [number, number]; m?: [number, number]; line?: [number, number] };
type Tag = { x: number; y: number; text: string };
type Flow = {
  name: string;
  lead: [string, string];
  top: number;
  stars: { src: string; x: number; w: number };
  lines: string;
  shots: Shot[];
  tags: Tag[];
  callouts: Callout[];
  /* 콜아웃이 화면 속 글자 위에 놓이는 장표: 글 뒤에 검은 번짐을 깔아 화면 글자를 뒤로 물린다 */
  halo?: boolean;
  /* 웹에서는 장표 밖으로 나간 화면도 자르지 않는다: 화면이 차지하는 가로 범위(장표 좌표) */
  bleed?: [number, number];
};

const flows: Flow[] = [
  {
    name: "넣기",
    lead: ["저장은 수집앱에 던져 두고,", "정리는 다시 볼 때"],
    top: 250,
    stars: { src: "f1_stars", x: 20, w: 1841.73 },
    lines: "f1_lines",
    shots: [
      { src: "f1_screen_detail", iw: 2856, ih: 1460, x: 740, y: 380, w: 1085, h: 555, r: 14, edge: "none", alt: "기록 상세 화면. 왼쪽 ‘분류 안 된 기록’ 목록 위에 그룹 고르기 메뉴가 열려 있고, 오른쪽에 같은 그룹의 기록 목록이 있다." },
      { src: "f1_screen_collect", iw: 1360, ih: 765, x: 100, y: 300, w: 780, h: 439, r: 14, edge: "none", shadow: "0 16px 48px #000000b3", alt: "수집앱 화면. 웹 기초 용어 정리 페이지 위에 저장 메뉴가 열려 있고, 오른쪽 아래에 바탕화면 우주인이 떠 있다." },
    ],
    tags: [
      { x: 100, y: 264, text: "수집앱 · 넣을 때" },
      { x: 900, y: 344, text: "기록 상세 · 다시 볼 때" },
    ],
    callouts: [
      { x: 529, y: 775, right: 807, to: [804, 654], m: [1140, 610], title: "바탕화면 우주인", body: ["웹 페이지 진입 없이 빠르게 저장하도록,", "바탕화면 우주인에 드래그·클릭 저장 제공"] },
      { x: 666, y: 955, right: 914, to: [911, 834], m: [308, 1193], title: "그룹 고민 없이", body: ["카톡 ‘나에게 보내기’처럼,", "‘분류 안 된 기록’으로 우선 저장"] },
      { x: 1090, y: 955, to: [1093, 834], m: [1127, 1193], title: "AI 추천, 선택은 내가", body: ["분류 고민을 줄이도록,", "AI 그룹 추천 제공, 이동은 직접 선택"] },
    ],
  },
  {
    name: "보기",
    halo: true,
    bleed: [-40, 2020],
    lead: ["둘러보는 Space에,", "기록에 집중하는 List 추가"],
    top: 200,
    stars: { src: "f2_stars", x: 22, w: 1839.73 },
    lines: "f2_lines",
    shots: [
      { src: "f2_list", iw: 2856, ih: 2316, x: 1380, y: 250, w: 640, h: 519, r: 12, edge: "soft", alt: "List 화면. 같은 기록이 꾸밈 없는 목록으로 이어져 있다." },
      { src: "f2_space", iw: 2856, ih: 1460, x: -40, y: 330, w: 1342, h: 686, r: 12, edge: "soft", shadow: "0 -12px 48px #000000d9", alt: "Space 화면. 사이드바 위에 List·Space 전환 탭이 있고, 오른쪽 우주에 기록이 별처럼 떠 있으며 우주인이 그 사이를 떠다닌다." },
    ],
    tags: [
      { x: 1380, y: 214, text: "List · 기록에 집중할 때" },
      { x: 100, y: 294, text: "Space · 둘러볼 때" },
    ],
    callouts: [
      { x: 348, y: 457, to: [251, 474], m: [110, 306], title: "찾기와 둘러보기를 탭 하나로", body: ["상황에 맞는 보기를 직접 고르도록,", "사이드바 상단에 List·Space 전환 탭 배치"] },
      { x: 898, y: 717, to: [627, 734], m: [1215, 860], title: "둘러볼 땐, 기록이 별이 되는 우주로", body: ["탐험하듯 둘러보도록,", "기록을 별로 띄운 3D 우주와 방향키 이동 제공"] },
      { x: 1538, y: 852, to: [1541, 726], m: [592, 452], title: "기록에 집중하는 List", body: ["기록 보기에 집중할 수 있게,", "같은 기록을 꾸밈 없는 목록으로 추가 제공"] },
    ],
  },
  {
    name: "물어보기",
    lead: ["기억나는 대로 묻고,", "출처와 함께 받기"],
    top: 210,
    stars: { src: "f3_stars", x: 24, w: 1837.73 },
    lines: "f3_lines",
    shots: [
      { src: "f3_long", iw: 2880, ih: 1800, x: 470, y: 290, w: 960, h: 600, r: 12, edge: "soft", alt: "긴 답 화면. 챗봇 답이 길어 ‘새 창으로 보기’로 연 넓은 창에 전체 보고서가 보인다." },
      { src: "f3_short", iw: 872, ih: 1112, x: 100, y: 224, w: 512, h: 653, r: 12, edge: "soft", shadow: "0 16px 48px #000000cc", alt: "짧은 답 화면. ‘신규 사용자가 첫 기록 넣는 데 오래 걸린다던 메모 어디 있었지?’라는 질문에 답하고, 아래에 출처 카드 두 장이 있다." },
      { src: "f3_setting", iw: 1760, ih: 2240, x: 1498, y: 290, w: 322, h: 411, r: 12, edge: "soft", alt: "챗봇 설정 화면. 챗봇이 읽지 않을 그룹을 고르는 목록이 있다." },
    ],
    tags: [{ x: 640, y: 254, text: "답이 길 때" }],
    callouts: [
      { x: 137, y: 920, to: [140, 796], m: [32, 925], title: "기억나는 대로 묻기", body: ["제목 없이 내용만 기억나도 찾을 수 있게,", "자연어 질문으로 내 기록 검색 제공"] },
      { x: 549, y: 920, to: [492, 595], m: [35, 632], title: "출처와 함께 답하기", body: ["AI 답을 믿고 확인할 수 있게,", "답변 하단에 출처 카드 노출,", "카드 클릭 시 기록 상세 진입"] },
      { x: 855, y: 920, to: [858, 624], m: [946, 1002], title: "긴 답은 넓은 창으로", body: ["좁은 챗봇 창에서도 긴 답을 읽을 수 있게,", "‘새 창으로 보기’로 넓은 창 제공"] },
      { x: 1518, y: 737, to: [1521, 565], m: [55, 1543], title: "챗봇이 읽지 않을 그룹", body: ["AI에 맡기기 불안한 기록도 지킬 수 있게,", "챗봇 설정에 제외 그룹 선택 제공"] },
    ],
  },
  {
    name: "AI 연결",
    lead: ["찾아서 붙이는 일 없이,", "쓰던 AI 안에서 바로"],
    top: 216,
    stars: { src: "f4_stars", x: 20, w: 1841.73 },
    lines: "f4_lines",
    shots: [
      { src: "f4_s1", iw: 995, ih: 705, x: 100, y: 230, w: 380, h: 269, r: 14, edge: "soft", alt: "Claude 대화 화면. Claude가 spacelog 기록을 불러와 답하고 있다." },
      { src: "f4_s2", iw: 990, ih: 701, x: 300, y: 640, w: 380, h: 269, r: 14, edge: "soft", alt: "Claude 대화 화면. ‘저장해 줘’ 한마디에 spacelog에 기록을 저장했다고 답한다." },
      { src: "f2_list", iw: 2856, ih: 2316, x: 720, y: 230, w: 1428, h: 1158, edge: "none", alt: "spacelog List 화면. AI가 넣은 기록에 ‘AI로 저장’ 배지가 붙어 있다." },
    ],
    tags: [],
    callouts: [
      { x: 100, y: 519, title: "Claude 안에서 바로 찾기", body: ["Claude에서 물으면 spacelog 기록을 바로 불러오게 연결"] },
      { x: 300, y: 929, title: "Claude 안에서 바로 저장", body: ["작업 중 남길 내용을 잊지 않도록,", "Claude에서 ‘저장해 줘’ 한마디로 spacelog 저장 제공"] },
      { x: 1545, y: 604, to: [1300, 621], m: [1440, 778], line: [1132, 778], title: "‘AI로 저장’ 표시", body: ["직접 넣은 기록과 구분되도록,", "AI가 넣은 기록에 ‘AI로 저장’ 배지 노출"] },
    ],
  },
];

/* 27쪽 컨셉 */
const CONCEPT_TOP = 80;
const conceptWhy = [
  { key: "시작", lines: ["쌓인 기록물과 파일에서 느낀,", "광활한 우주를 헤매는 감각"] },
  { key: "그래서", lines: ["그 감각을 살려,", "기록이 쌓이는 공간을 우주로 시각화"] },
];
/* lineY: 콜아웃 점선 끝 높이(c_lines.webp, 점선은 x 1570에서 끝남). 휴대폰은 이 끝에 번호를 단다 */
const LINE_END_X = 1570;
/* 휴대폰 그림 창(1200 폭)의 왼쪽 끝. 고리 행성 궤도 왼쪽(770)부터 번호(약 1600)까지가 가운데 오게 */
const M_OX = 585;
const conceptNotes = [
  { y: 163, lineY: 180, title: "그룹 = 행성", body: "기록을 묶는 단위" },
  { y: 423, lineY: 440, title: "기록 = 별", body: "저장한 기록 하나하나" },
  { y: 723, lineY: 740, title: "분류 안 된 기록 = 성운", body: "그룹을 정하기 전 기록이 모이는 곳" },
];

/* 25쪽 원인 1 막대 (폭은 장표 그대로) */
const causes = [
  { label: "저장한 게 너무 많아서", count: "16명", w: 51.64, top: true },
  { label: "어디에 저장했는지 몰라서", count: "12명", w: 38.63 },
  { label: "제목·키워드가 기억 안 나서", count: "3명", w: 9.72 },
];
const quotes = [
  { key: "내용", text: ["“제목이나 키워드가 생각나지 않아,", "기억하던 문장을 그대로 적어서 찾았다”"] },
  { key: "시기", text: ["“검색이 되지 않아서, 저장한 날짜 부근을", "하나씩 눌러 찾았다”"] },
  { key: "장면", text: ["“이미지는 텍스트로 검색이 어렵고,", "촬영 시간도 잘 기억나지 않는다”"] },
];

/* 회고 장표 그대로 */
type Lesson = { label: string; title: [string, string]; /* 배열이면 뜻이 끊기는 곳에서 줄을 나눈다 */
  body: string | string[]; next: { text: string; notes?: { text: string; num: string }[] }[]; last?: boolean };
const lessons: Lesson[] = [
  {
    label: "배운 점 1 · 협업",
    title: ["화면만이 아니라,", "경우의 수까지 넘긴다"],
    body: "경우의 수별 화면 · 예외 · 수치를 문서로 넘기자, 개발자가 되묻는 일이 줄었다",
    next: [{ text: "설계 단계부터 상태 · 예외까지 함께 정리한다" }],
  },
  {
    label: "배운 점 2 · 디자인 판단",
    title: ["시안을 고르는 게 아니라,", "근거로 섞는다"],
    body: ["39명 A/B 테스트에서", "내 시안은 선호도는 낮았지만,", "사람들이 헤매지 않은 정돈된 배치와", "눈에 띄는 버튼은 최종 화면에 살렸다"],
    next: [{ text: "시안을 비교할 때 ‘무엇이 좋았나’를 따로 묻는다" }],
  },
  {
    label: "아쉬운 점과 다음",
    title: ["더 빨리 찾는지는", "확인하지 못했다"],
    body: "배포는 했지만, 기억나는 대로 찾는 게 더 빠른지는 사용자 테스트를 못 해 아직 모른다",
    next: [
      { text: "찾는 시간 · 성공률을 재는 사용자 테스트" },
      {
        text: "설문 결과를 근거로 기능 추가",
        notes: [
          { text: "리마인드 · 저장한 걸 잊고 다시 찾거나 저장한 사람", num: "26 / 36명" },
          { text: "기록 연결 · 여러 자료를 모아 함께 본 적 있는 사람", num: "16 / 36명" },
        ],
      },
    ],
    last: true,
  },
];

function Label({ step, children, id }: { step: string; children: React.ReactNode; id: string }) {
  return (
    <p className="kg-label" id={id}>
      <span>{step}</span>
      {children}
    </p>
  );
}

/** 장표 제목: 두 덩어리 + 파란 마침표 */
function Lead({ lead, dot = true }: { lead: [string, string]; dot?: boolean }) {
  return (
    <>
      <span className="phrase">{lead[0]}</span>{" "}
      <span className="phrase">
        {lead[1]}
        {dot && <span className="sl-dot">.</span>}
      </span>
    </>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line) => (
        <span key={line}>{line}</span>
      ))}
    </>
  );
}

/** 장표 속 별: 장표 전체(1920×1080) 기준 위치를 잘린 장표 높이에 맞춘다 */
function Stars({ src, x, w, top }: { src: string; x: number; w: number; top: number }) {
  const h = SLIDE_BOTTOM - top;
  return (
    <img
      className="sl-layer sl-starfield"
      src={`${IMG}/${src}.svg`}
      alt=""
      style={{ left: pct(x, SLIDE_W), top: pct(13.55 - top, h), width: pct(w, SLIDE_W), height: pct(1058.55, h) }}
    />
  );
}

function FullLayer({ src, top, x = 0, y = 0, blend }: { src: string; top: number; x?: number; y?: number; blend?: boolean }) {
  const h = SLIDE_BOTTOM - top;
  return (
    <img
      className={blend ? "sl-layer sl-blend" : "sl-layer"}
      src={src}
      alt=""
      style={{ left: pct(x, SLIDE_W), top: pct(y - top, h), width: "100%", height: pct(SLIDE_BOTTOM, h) }}
    />
  );
}

/** 화면이 장표 밖으로 나가는 장표: 나간 화면까지 창 안에 들어오도록 폭을 줄이고, 화면 전체가 가운데 오게 옮긴다 */
function bleedStyle([from, to]: [number, number]) {
  const span = to - from;
  const shift = (from + to) / 2 - SLIDE_W / 2;
  return {
    ["--sw" as string]: `min(calc(100vw - 2 * var(--edge) - 16px), 1600px, calc((100svh - 240px) * var(--ar)), calc((100vw - 2 * var(--edge) - 16px) * ${SLIDE_W} / ${span}))`,
    marginLeft: `calc((100% - var(--sw)) / 2 - var(--sw) * ${shift} / ${SLIDE_W})`,
  };
}

function Slide({ flow }: { flow: Flow }) {
  const h = SLIDE_BOTTOM - flow.top;
  return (
    <article className={flow.halo ? "kg-flow sl-flow sl-halo" : "kg-flow sl-flow"} style={{ ["--ar" as string]: SLIDE_W / h }}>
      <p className="kg-flow-name">
        <span>Key Flow</span>
        {flow.name}
      </p>
      <h3>
        <Lead lead={flow.lead} />
      </h3>

      {/* PC: 포트폴리오 장표 배치 그대로 */}
      <div className={flow.bleed ? "kg-slide sl-slide sl-bleed" : "kg-slide sl-slide"} style={{ aspectRatio: `${SLIDE_W} / ${h}`, ...(flow.bleed ? bleedStyle(flow.bleed) : {}) }}>
        <Stars {...flow.stars} top={flow.top} />
        {flow.shots.map((shot) => (
          <div
            key={`${shot.src}-${shot.x}`}
            className={`sl-frame sl-frame-${shot.edge ?? "soft"}`}
            style={{
              left: pct(shot.x, SLIDE_W),
              top: pct(shot.y - flow.top, h),
              width: pct(shot.w, SLIDE_W),
              height: pct(shot.h, h),
              ["--r" as string]: shot.r ?? 0,
              boxShadow: shot.shadow,
            }}
          >
            <Image src={`${IMG}/${shot.src}.webp`} alt={shot.alt} width={shot.iw} height={shot.ih} sizes="(max-width: 1100px) 1px, 1200px" />
          </div>
        ))}
        {flow.tags.map((t) => (
          <p key={t.text} className="sl-tag" style={{ left: pct(t.x, SLIDE_W), top: pct(t.y - flow.top, h) }}>
            {t.text}
          </p>
        ))}
        <FullLayer src={`${IMG}/${flow.lines}.svg`} top={flow.top} />
        {flow.callouts.map((c) => (
          <p
            key={c.title}
            className={c.right ? "kg-co kg-co-r" : "kg-co"}
            style={c.right ? { right: pct(SLIDE_W - c.right, SLIDE_W), top: pct(c.y - flow.top, h) } : { left: pct(c.x, SLIDE_W), top: pct(c.y - flow.top, h) }}
          >
            <strong className="kg-co-title">{c.title}</strong>
            <span className="kg-co-body">
              <Lines lines={c.body} />
            </span>
          </p>
        ))}
      </div>

      {/* 좁은 화면: 화면을 차례로 놓고 설명은 목록으로 */}
      <KeyflowMobile
        name={flow.name}
        shots={[...flow.shots]
          .sort((a, b) => a.x - b.x)
          .map((s) => ({
            key: `${s.src}-${s.x}`,
            src: `${IMG}/${s.src}.webp`,
            alt: s.alt,
            iw: s.iw,
            ih: s.ih,
            box: { x: s.x, y: s.y, w: s.w, h: s.h },
            tag: flow.tags.find((t) => Math.abs(t.x - s.x) < 200 && Math.abs(t.y - s.y) < 80)?.text,
          }))}
        layer={flow.shots.map((s) => `${s.src}-${s.x}`)}
        callouts={flow.callouts.map((c) => ({ ...c, x: c.right ? c.right - 300 : c.x, mPx: c.m, linePx: c.line }))}
      />
    </article>
  );
}

/* 27쪽 우주 비주얼: Figma에서 조각(행성·궤도·별)을 하나씩 받아 장표 좌표 그대로 놓는다.
 * 통이미지로 내보내면 장표 밖으로 나간 지구·행성이 잘려서, 원이 다 보이도록 조각으로 둔다.
 * 좌표는 장표(1920×1080) 기준, 비주얼 묶음이 장표에서 (-60, -20)만큼 옮겨져 있다. */
type Piece = { src: string; x: number; y: number; w: number; h: number; rotate?: string };
const GX = -60;
const GY = -20;
/* 비주얼 전체(행성·우주인·지구·콜아웃)를 장표보다 위로 올려 위아래 무게를 맞춘다. 왼쪽 글은 그대로 */
const ART_DY = -180;
const conceptArt: Piece[] = [
  { src: "c_glow.svg", x: 730, y: 110, w: 900, h: 700 },
  { src: "c_orbit1.svg", x: 830, y: 360, w: 700, h: 200 },
  { src: "c_orbit2.svg", x: 1230, y: 155, w: 300, h: 90 },
  { src: "c_orbit3.svg", x: 1240, y: 712, w: 320, h: 96 },
  { src: "c_blue.webp", x: 1290, y: 110, w: 180, h: 180 },
  { src: "c_nebula.webp", x: 1300, y: 660, w: 200, h: 200 },
  { src: "c_dot12.svg", x: 1508, y: 438, w: 44, h: 44 },
  { src: "c_dot10.svg", x: 856, y: 489, w: 42, h: 42 },
  { src: "c_dot10.svg", x: 830, y: 405, w: 42, h: 42 },
  { src: "c_dot10.svg", x: 1039, y: 345, w: 42, h: 42 },
  { src: "c_dot10.svg", x: 1334, y: 352, w: 42, h: 42 },
  { src: "c_dot8.svg", x: 1501, y: 195, w: 40, h: 40 },
  { src: "c_dot8.svg", x: 1219, y: 165, w: 40, h: 40 },
  { src: "c_dot8.svg", x: 1519, y: 716, w: 40, h: 40 },
  { src: "c_ring.webp", x: 902.35, y: 294.97, w: 535.106, h: 356.737, rotate: "rotate(170.68deg) scaleY(-1)" },
  { src: "c_orbit4.svg", x: 1298, y: 236.41, w: 164.732, h: 8.6 },
  { src: "c_orbit5.svg", x: 1065.25, y: 553.45, w: 202.81, h: 5.9, rotate: "rotate(0.31deg)" },
];

/** ox·oy: 보여 줄 영역의 왼쪽 위(장표 좌표). 크기는 부모가 정한 --u(장표 1px)를 따른다. */
function ConceptArt({ ox, oy }: { ox: number; oy: number }) {
  const at = (v: number) => `calc(${v} * var(--u))`;
  return (
    <>
      {conceptArt.map((p, i) => (
        <img
          key={i}
          className="sl-layer"
          src={`${IMG}/${p.src}`}
          alt=""
          style={{ left: at(p.x + GX - ox), top: at(p.y + GY + ART_DY - oy), width: at(p.w), height: at(p.h), transform: p.rotate, objectFit: "contain" }}
        />
      ))}
      {/* 콜아웃 선과 우주인: Figma가 검은 바탕째 내보낸 한 장이라 검정이 비치게(screen) 둔다 */}
      <img className="sl-layer sl-blend" src={`${IMG}/c_lines.webp`} alt="" style={{ left: at(-ox), top: at(ART_DY - oy), width: at(SLIDE_W), height: at(SLIDE_BOTTOM) }} />
    </>
  );
}

function Concept() {
  const h = SLIDE_BOTTOM - CONCEPT_TOP;
  return (
    <>
      {/* PC: 27쪽 장표 배치 그대로 */}
      {/* 설명 글은 포트폴리오처럼 제목과 같은 왼쪽 줄에 둔다(장표는 가운데 정렬이라 장표 안에 두면 창 폭마다 어긋난다) */}
      <div className="sl-concept-wrap" style={{ ["--ar" as string]: SLIDE_W / h }}>
      <div className="kg-slide sl-slide sl-concept" style={{ aspectRatio: `${SLIDE_W} / ${h}` }}>
        <Stars src="c_stars" x={36.71} w={1825.02} top={CONCEPT_TOP} />
        <ConceptArt ox={0} oy={CONCEPT_TOP} />
        {conceptNotes.map((c) => (
          <p key={c.title} className="kg-co" style={{ left: pct(1583, SLIDE_W), top: pct(c.y + ART_DY - CONCEPT_TOP, h) }}>
            <strong className="kg-co-title">{c.title}</strong>
            <span className="kg-co-body">
              <span>{c.body}</span>
            </span>
          </p>
        ))}
        <span className="sr-only">고리 행성, 파란 행성, 회색 성운이 궤도와 함께 떠 있고, 아래에 지구와 우주인이 있다.</span>
      </div>
      {/* 포트폴리오: 제목 끝(224)에서 설명(314)까지 90. 장표는 제목 아래 16px에서 시작하므로 그만큼 뺀다 */}
      <dl className="sl-why" style={{ top: `calc(var(--sw) * 90 / ${SLIDE_W} - 16px)` }}>
        {conceptWhy.map((item) => (
          <div key={item.key}>
            <dt>{item.key}</dt>
            <dd>
              <Lines lines={item.lines} />
            </dd>
          </div>
        ))}
      </dl>
      </div>

      {/* 좁은 화면 */}
      <div className="kg-slide-m">
        <dl className="sl-why sl-why-m">
          {conceptWhy.map((item) => (
            <div key={item.key}>
              <dt>{item.key}</dt>
              <dd>
                <Lines lines={item.lines} />
              </dd>
            </div>
          ))}
        </dl>
        <div className="sl-concept-m" aria-hidden="true">
          <ConceptArt ox={M_OX} oy={80 + ART_DY} />
          {/* 점선 끝에 번호, 아래 목록과 같은 번호 */}
          {conceptNotes.map((c, i) => (
            <span key={c.title} className="kg-m-num sl-concept-num" style={{ left: `calc(${LINE_END_X - M_OX + 14} * var(--u))`, top: `calc(${c.lineY + ART_DY - (80 + ART_DY)} * var(--u))` }}>
              {i + 1}
            </span>
          ))}
        </div>
        <ol className="kg-notes-list kg-m-notes">
          {conceptNotes.map((c, i) => (
            <li key={c.title}>
              <span className="kg-m-n" aria-hidden="true">{i + 1}</span>
              <strong>{c.title}</strong>
              <span>{c.body}</span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

export function SpacelogCase() {
  return (
    <main id="main" className="kg sl">
      {/* 페이지 전체: 메인 화면 spacelog 패널과 같은 작은 별. 화면에 고정되어 글만 지나간다 */}
      <div className="sl-sky">
        <Sky />
      </div>
      <section className="kg-hero sl-hero" aria-label="spacelog 소개">
        <img className="sl-hero-stars" src={`${IMG}/cover_stars.svg`} alt="" />
        <Image className="sl-hero-planet" src={`${IMG}/cover_planet.webp`} alt="" width={922} height={614} sizes="50vw" priority />
        <div className="kg-hero-inner">
          <div>
            <h1>
              <Image className="sl-logo" src={`${IMG}/logo.svg`} alt="spacelog" width={560} height={164} unoptimized priority />
            </h1>
            <p className="kg-summary">
              <span className="phrase">분류 없이 저장하고,</span> <span className="phrase">기억나는 말로 찾는 기록 서비스</span>
            </p>
            <a className="kg-cta" href={SERVICE} target="_blank" rel="noreferrer">
              서비스 열기<span className="sr-only"> (새 탭)</span>
            </a>
          </div>
          <figure className="sl-hero-screen">
            <Image
              src={`${IMG}/cover_screen.webp`}
              alt="spacelog Space 화면. 왼쪽 사이드바에 그룹 목록이 있고, 오른쪽 우주에 그룹 행성과 기록 별이 떠 있다."
              width={2856}
              height={1460}
              sizes="(max-width: 768px) 100vw, 640px"
              priority
            />
            <Image className="sl-hero-astronaut" src={`${IMG}/cover_astronaut.webp`} alt="" width={512} height={560} sizes="120px" />
          </figure>
        </div>
      </section>

      {/* 24쪽 문제 발견 */}
      <section className="kg-section sl-find-sec" aria-labelledby="sl-find">
        <Label step="1" id="sl-find">문제 발견</Label>
        <h2>
          <Lead lead={["저장은 이미 잘한다.", "막히는 건, 꺼내는 순간이다"]} />
        </h2>
        <div className="sl-find">
          <div className="sl-card">
            <p className="kg-card-label">01 · 저장</p>
            <h3>저장은 잘한다</h3>
            <p className="sl-num">
              <strong>0</strong>
              <span>/ 36명</span>
            </p>
            <p className="sl-card-body">최근 일주일 동안 아무것도 저장하지 않은 사람</p>
          </div>
          <span className="sl-find-arrow" aria-hidden="true">→</span>
          <div className="sl-card sl-card-key">
            <p className="kg-card-label">02 · 찾기</p>
            <h3>그런데 못 찾는다</h3>
            <p className="sl-num">
              <strong>31</strong>
              <span>/ 36명</span>
            </p>
            <p className="sl-card-body">최근 한 달, 저장한 자료를 못 찾거나 오래 걸렸다</p>
            <p className="sl-card-note">그중 7명은 결국 인터넷에서 다시 찾거나 포기했다</p>
          </div>
        </div>
      </section>

      {/* 25쪽 문제 정의 */}
      <section className="kg-section" aria-labelledby="sl-problem">
        <Label step="2" id="sl-problem">문제 정의</Label>
        <h2>
          <Lead lead={["쌓이는 만큼,", "기억은 대략으로만 남는다"]} />
        </h2>
        <div className="sl-cause">
          <div className="sl-card">
            <p className="kg-card-label">원인 1</p>
            <h3>너무 많이 쌓여서</h3>
            <ul className="sl-bars">
              {causes.map((c) => (
                <li key={c.label} className={c.top ? "is-top" : undefined}>
                  <span>{c.label}</span>
                  <span>{c.count}</span>
                  <span className="sl-bar" aria-hidden="true">
                    <span style={{ width: `${c.w}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="sl-card">
            <p className="kg-card-label">원인 2</p>
            <h3>기억이 대략으로만 남아서</h3>
            <dl className="sl-quotes">
              {quotes.map((q) => (
                <div key={q.key}>
                  <dt>{q.key}</dt>
                  <dd>
                    <Lines lines={q.text} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="sl-card sl-card-key sl-define">
            <p className="kg-card-label">문제 정의</p>
            <p className="sl-define-text">
              <Lines lines={["정보는 계속 쌓이는데,", "내 기억은 대략적이어서", "찾기 어렵다"]} />
            </p>
            <p className="sl-card-body sl-hmw">
              <Lines lines={["어떻게 하면 쌓인 기록을,", "기억나는 대로 꺼내 쓰게 할 수 있을까?"]} />
            </p>
          </div>
        </div>
      </section>


      {/* 26쪽 해결 방향 */}
      <section className="kg-section" aria-labelledby="sl-result">
        <Label step="3" id="sl-result">해결 방향</Label>
        <h2>
          <Lead lead={["쌓인 기록을,", "기억나는 대로 꺼내 쓸 수 있도록"]} />
        </h2>
        <table className="kg-compare sl-compare">
          <caption className="sr-only">spacelog 전과 후 비교</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">Before</th>
              <td aria-hidden="true" />
              <th scope="col">After · spacelog</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">원인 1 · 많이 쌓임</th>
              <td>너무 많아서 못 찾는다 (16 / 31명)</td>
              <td className="kg-arrow sl-arrow-pc" aria-hidden="true">→</td>
              <td className="kg-after sl-after-pc" rowSpan={2}>물어보기(챗봇) · 기억나는 대로 물으면 찾아 준다</td>
            </tr>
            <tr>
              <th scope="row">원인 2 · 대략적인 기억</th>
              <td>단어가 정확하지 않으면 검색이 안 된다</td>
              <td className="kg-arrow" aria-hidden="true">→</td>
              <td className="kg-after sl-after-m">물어보기(챗봇) · 기억나는 대로 물으면 찾아 준다</td>
            </tr>
            <tr>
              <th scope="row">AI로 일할 때</th>
              <td>찾은 자료를 AI에 직접 붙여 넣는다 (21 / 36명)</td>
              <td className="kg-arrow" aria-hidden="true">→</td>
              <td className="kg-after">Claude 연결 · 쓰던 Claude 안에서 꺼낸다</td>
            </tr>
          </tbody>
        </table>

        {/* 27쪽 컨셉, 28~31쪽 주요 화면. 컨셉도 Key Flow와 같은 단계로 둔다 */}
        <div className="kg-flows">
          <article className="kg-flow sl-concept-flow">
            <p className="kg-flow-name">컨셉</p>
            <h3>
              <Lead lead={["쌓인 기록을 헤매는 느낌을,", "나만의 우주로"]} />
            </h3>
            <Concept />
          </article>
          {flows.map((flow) => (
            <Slide key={flow.name} flow={flow} />
          ))}
        </div>
      </section>

      {/* 회고 */}
      <section className="kg-section" aria-labelledby="sl-learn">
        <Label step="4" id="sl-learn">배운 점</Label>
        <h2>
          <Lead lead={["배운 것,", "그리고 아직 꺼내지 못한 것"]} />
        </h2>
        <div className="sl-lessons">
          {lessons.map((item) => (
            <div key={item.label} className={item.last ? "sl-lesson sl-lesson-next" : "sl-lesson"}>
              <p className="sl-lesson-label">{item.label}</p>
              <h3>
                <Lead lead={item.title} dot={false} />
              </h3>
              <p className="sl-lesson-body">{typeof item.body === "string" ? item.body : item.body.map((t, i) => <Fragment key={t}>{i > 0 && " "}<span className="phrase">{t}</span></Fragment>)}</p>
              <div className="sl-lesson-then">
                <p className="sl-then-key">다음엔</p>
                <ul>
                  {item.next.map((n) => (
                    <li key={n.text}>
                      <span>{n.text}</span>
                      {n.notes?.map((m) => (
                        <span key={m.text} className="sl-then-note">
                          {m.text} <strong>{m.num}</strong>
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="kg-section" aria-labelledby="sl-links">
        <Label step="5" id="sl-links">링크</Label>
        <p>
          <a className="kg-link" href={SERVICE} target="_blank" rel="noreferrer">
            spacelog 서비스<span className="sr-only"> (새 탭)</span>
          </a>
        </p>
      </section>

      <ProjectInfo
        step="6"
        role={<><span>UX 리서치(설문 · A/B 테스트) · UI 설계</span> <span>화면정의서 · 로고</span></>}
        team={<><span>디자이너 2 · 개발자 2</span> <small>(AI 네이티브 커리어 캠프)</small></>}
        scope={<><span>Space · 물어보기 · AI 연결</span> <span>기록 상세 · 랜딩 표지</span></>}
        period="2026.11.25 - 11.30 (6일)"
      />

      {/* 부록: 본문(1~6)이 끝난 뒤 구분선 아래. 번호 없이 ‘부록’ 제목만 두고, 장표마다 Key Flow처럼 이름표 + 제목으로 쌓는다 */}
      <section className="kg-section kg-end sl-appendix" aria-labelledby="sl-appendix">
        <hr className="sl-rule" />
        <h2 className="kg-label" id="sl-appendix">부록</h2>
        {/* Figma 부록 1 장표(1920×1080 중 y 262~1036) */}
        <article className="kg-flow">
          <p className="kg-flow-name">A/B 테스트</p>
          <h3>
            <Lead lead={["A로 정하고,", "B의 직관성을 더했다"]} />
          </h3>
          <p className="sl-ab-sub">디자이너 둘이 만든 시안을 39명에게 과제로 물었다</p>
          <div className="sl-ab">
            <figure className="sl-ab-opt sl-ab-a">
              <Image src={`${IMG}/ab_a.webp`} alt="시안 A 화면. 검은 바탕에 회색 사이드바와 기록 목록이 있고, 아래 가운데의 기록 넣기 버튼은 색이 없다." width={1920} height={1080} sizes="(max-width: 1100px) 100vw, 380px" />
              <figcaption>
                <strong>시안 A</strong> <span>깔끔함 · 가독성</span>
              </figcaption>
            </figure>
            <figure className="sl-ab-opt sl-ab-b">
              <Image src={`${IMG}/ab_b.webp`} alt="시안 B 화면. 보라색 우주 바탕에 흰 기록 목록과 흰 검색창이 있고, 오른쪽 위에 노란 기록하기 버튼이 있다." width={1920} height={1080} sizes="(max-width: 1100px) 100vw, 380px" />
              <figcaption>
                <strong>시안 B</strong> <span>직관성</span>
              </figcaption>
            </figure>
            <div className="sl-ab-score">
              <p className="sl-ab-q">더 편한 디자인 (39명)</p>
              <p className="sl-ab-num">
                <span className="sr-only">시안 A 22명, 시안 B 17명</span>
                <span aria-hidden="true">A</span>
                <strong aria-hidden="true">22</strong>
                <span aria-hidden="true">:</span>
                <strong aria-hidden="true">17</strong>
                <span aria-hidden="true">B</span>
              </p>
              <p className="sl-ab-note">거의 동률, 좋아한 이유가 갈렸다</p>
            </div>
            <span className="sl-ab-arrow" aria-hidden="true" />
            <Image className="sl-ab-final" src={`${IMG}/ab_final.webp`} alt="최종 화면. 시안 A의 검은 화면에, 위쪽에 넓은 검색창과 아래 가운데에 파란 기록 넣기 버튼이 있다." width={1920} height={1080} sizes="(max-width: 1100px) 100vw, 640px" />
            <div className="sl-ab-decision">
              <p>결정</p>
              <p>
                <Lines lines={["A의 차분한 화면에,", "사람들이 헤매지 않은 B의", "정돈된 배치와 눈에 띄는", "검색창 · 기록 넣기 버튼을 더했다."]} />
              </p>
            </div>
          </div>
        </article>
        {/* Figma 부록 2 장표. 랜딩은 장표의 그림 두 장 대신 표지 → 기능 카드 영상 */}
        <article className="kg-flow">
          <p className="kg-flow-name">그 밖에 만든 것</p>
          <h3>
            화면정의서 · 로고 · 랜딩<span className="sl-dot">.</span>
          </h3>
          <div className="sl-made">
            <figure>
              <div className="sl-made-pic">
                <Image src={`${IMG}/def_search.webp`} alt="화면정의서의 F-04 검색. 제목 옆에 ‘미정 1’, ‘확인 필요 1’ 표시가 있고, 화면 캡처의 노란 번호 1~3이 옆 설명과 짝을 이룬다. 아래에는 번호가 붙은 정책이 이어진다." width={1152} height={720} sizes="(max-width: 900px) 100vw, 380px" />
              </div>
              <figcaption>
                <strong>화면정의서 · 단독</strong>
                <Lines lines={["27개 기능마다 보이는 것과 움직이는 규칙,", "아직 정하지 않은 것까지 한 장에 정리"]} />
              </figcaption>
            </figure>
            <figure>
              <div className="sl-made-pic sl-made-logo">
                <Image src={`${IMG}/logo.svg`} alt="spacelog 로고. 굵은 세리프 소문자 끝에 파란 점이 있다." width={560} height={164} unoptimized />
              </div>
              <figcaption>
                <strong>로고 · 단독</strong>
                <Lines lines={["파란 점은 기록을 뜻하는 별.", "굵은 세리프 소문자, 팀 회의에서 시안을 비교해 확정"]} />
              </figcaption>
            </figure>
            <figure>
              <div className="sl-made-pic">
                <ClipVideo src="/videos/spacelog-landing.mp4" poster={`${IMG}/landing_poster.webp`} label="랜딩페이지. 로고와 우주인이 있는 표지가 잠시 보인 뒤, 쉽게 저장 · 쉽게 찾기 · 물어보기 기능 카드가 차례로 밝아진다." width={1088} height={680} />
              </div>
              <figcaption>
                <strong>랜딩페이지 · 공동</strong>
                <Lines lines={["처음부터 우주 컨셉이 전해지도록 표지를 만들고,", "기능 카드는 동료 디자이너의 초안을 다듬어 완성"]} />
              </figcaption>
            </figure>
          </div>
        </article>
        <hr className="sl-rule sl-rule-next" />
        <Link className="kg-next" href="/projects/dots">
          <span>다음 프로젝트</span>
          <strong>dots</strong>
        </Link>
      </section>
    </main>
  );
}
