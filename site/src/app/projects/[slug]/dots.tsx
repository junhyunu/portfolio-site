import Image from "next/image";
import Link from "next/link";
import { InView } from "@/components/in-view";
import { KeyflowMobile, type KfCallout } from "@/components/keyflow-mobile";
import ProjectInfo from "@/components/project-info";

/*
 * dots 케이스. 주요 화면은 포트폴리오 PDF(16~20쪽) 장표 배치를 그대로 옮겼다(좌표는 1920×1080 장표 기준).
 * 화면은 dots 시연 모드(가상 데이터 ‘학과 축제 먹거리 부스 운영’)에서 장표와 같은 장면을 2배로 찍었다.
 * 과정·배운 점은 포트폴리오 ‘5. Process AI 활용 과정’, ‘6. Retrospective 회고’ 장표 문장 그대로.
 */

const SERVICE = "https://dots-phi-black.vercel.app";
const DEMO = "https://dots-phi-black.vercel.app/demo";

/* 화면 한 장. iw/ih는 이미지 실제 크기, clip은 장표에서 화면이 잘려 보이는 창(없으면 이미지 전체). */
type Shot = { src: string; alt: string; iw: number; ih: number; x: number; y: number; w: number; clip?: { x: number; y: number; w: number; h: number }; card?: boolean };
/* m: 휴대폰 번호 자리(선이 가리키는 화면 이미지의 픽셀). 가리키는 요소의 왼쪽 */
type Callout = { x: number; y: number; title: string; body: string[]; m?: [number, number]; line?: [number, number] };
type Wire = { pts: [number, number][]; end: "ring" | "arrow"; start?: boolean };
type Box = { x: number; y: number; w: number; h: number; r: number };
type Flow = {
  name: string;
  lead: [string, string];
  top: number;
  shots: Shot[];
  callouts: Callout[];
  wires: Wire[];
  boxes?: Box[];
  /* 장표 아래쪽 빈칸(장표 좌표) */
  tail?: number;
};

const flows: Flow[] = [
  {
    name: "새 경험 정리하기",
    lead: ["막막한 경험 정리를,", "*입력 3개로 바로 시작*"],
    top: 300,
    /* 그림이 장표 아래 끝(1080)보다 99 위에서 끝난다. 남는 빈칸만큼 다음 단계를 당겨 단계 사이를 같게 */
    tail: 99,
    shots: [
      { src: "flow-new2", iw: 2856, ih: 1592, x: 224, y: 323, w: 1180, alt: "새 경험 정리하기 화면. 경험명 ‘학과 축제 먹거리 부스 운영’, 시기, 역할 세 칸과 질문 시작하기 버튼이 있다." },
    ],
    callouts: [
      { x: 1484, y: 389, m: [1004, 196], title: "경험 단위 입력", body: ["정리가 흩어지지 않도록,", "한 번에 경험 하나만 입력"] },
      { x: 1484, y: 577, m: [1004, 652], title: "최소 입력 필드", body: ["첫 진입 부담을 줄이도록,", "입력 필드 3개 중 경험명만 필수"] },
    ],
    wires: [
      { pts: [[1472, 404], [1121, 404]], end: "ring", start: true },
      { pts: [[1472, 592], [1158, 592]], end: "ring", start: true },
    ],
  },
  {
    name: "질문",
    lead: ["혼자 막히는 지점을,", "*단계별 질문으로 도출*"],
    top: 260,
    shots: [
      { src: "flow-interview2", iw: 2856, ih: 1936, x: 207, y: 280, w: 1180, alt: "질문 화면. 왼쪽 진행선의 상황 단계에서 답변 3개를 낸 뒤, 추가 질문 ‘옆 부스 항의를 받았을 때 어떻게 대응했나요?’와 그 의도가 한 줄로 보인다." },
    ],
    callouts: [
      { x: 1467, y: 600, m: [869, 440], title: "단계 진행선", body: ["전체 단계와 현재 위치를 알 수 있게,", "카드 좌측에 진행선 배치"] },
      { x: 1467, y: 760, m: [953, 1197], title: "빈 부분만 추가 질문", body: ["지어내지 않고 구체성을 채우도록,", "빈 부분만 단계당 최대 2회 추가 질문"] },
      { x: 1467, y: 920, m: [953, 1354], title: "질문 의도 노출", body: ["무엇을 떠올릴지 바로 알 수 있게,", "추가 질문마다 의도 한 줄 노출"] },
    ],
    wires: [
      { pts: [[1455, 615], [1333, 737], [610, 737]], end: "ring", start: true },
      { pts: [[1455, 775], [888, 775]], end: "ring", start: true },
      { pts: [[1455, 935], [1360, 840], [867, 840]], end: "ring", start: true },
    ],
  },
  {
    name: "원고",
    lead: ["떠오르는 대로 말한 답을,", "*상황·행동·결과 순으로 구조화*"],
    top: 230,
    shots: [
      { src: "flow-star", iw: 2856, ih: 2154, x: 246, y: 250, w: 1100, alt: "STAR 원고 화면. 상황, 목표, 행동, 결과 블록이 차례로 있고 블록마다 수정과 다시 생성 버튼이 있다. 결과 끝에 ‘(매출 금액은 확인 필요)’가 붙어 있다." },
    ],
    callouts: [
      { x: 1426, y: 325, m: [859, 329], line: [1180, 329], title: "STAR 구조화", body: ["상황에서 결과까지 한눈에 보이도록,", "답변을 STAR 순서로 재구성"] },
      { x: 1426, y: 584, m: [2100, 907], title: "블록별 수정", body: ["AI 문장을 자기 말로 다듬을 수 있게,", "블록마다 [수정]·[다시 생성] 제공"] },
      { x: 1426, y: 773, m: [900, 1396], title: "행동 단위 분리", body: ["내가 한 일이 하나씩 드러나도록,", "행동마다 소제목을 달아 분리"] },
      { x: 1426, y: 934, m: [900, 1922], title: "미확인 정보 표시", body: ["답변에 없는 수치를 지어내지 않도록,", "빈 곳은 ‘(확인 필요)’로 표시"] },
    ],
    wires: [
      { pts: [[1414, 341], [772, 341], [752, 361]], end: "ring", start: true },
      { pts: [[1414, 600], [1156, 600]], end: "ring", start: true },
      { pts: [[1414, 789], [1148, 789]], end: "ring", start: true },
      { pts: [[1414, 950], [1372, 991], [761, 991]], end: "ring", start: true },
    ],
  },
  {
    name: "역량 연결",
    lead: ["내 경험 속 역량을,", "*근거 장면과 함께 AI가 제안*"],
    top: 230,
    shots: [
      { src: "flow-match", iw: 2856, ih: 2154, x: 235, y: 250, w: 1100, alt: "역량 연결 화면. 문제 해결이 대표, 판단·의사결정과 갈등 조율이 보조로 골라져 있고 역량마다 원고 속 근거 문장이 붙어 있다." },
    ],
    callouts: [
      { x: 1415, y: 377, m: [881, 424], title: "AI 역량 제안", body: ["역량을 몰라 버리는 경험이 없도록,", "원고 속 행동을 근거로 AI가 먼저 제안"] },
      { x: 1415, y: 551, m: [1767, 646], title: "대표 1 · 보조 최대 2", body: ["억지 연결도, 놓치는 역량도 없도록,", "대표 1개·보조 최대 2개로 제한"] },
      { x: 1415, y: 725, m: [894, 761], title: "근거 장면 노출", body: ["내 답에서 나온 근거인지 확인할 수 있게,", "역량마다 원고 속 행동 장면 노출"] },
    ],
    wires: [
      { pts: [[1403, 392], [1023, 392], [1001, 414]], end: "ring", start: true },
      /* 콜아웃 사이를 넓히려고 아래 두 개를 40·80 내리고, 45° 꺾임을 그만큼 길게 했다 */
      { pts: [[1403, 566], [1295, 458], [894, 458]], end: "ring", start: true },
      { pts: [[1403, 740], [1207, 544], [1148, 544]], end: "ring", start: true },
    ],
  },
  {
    name: "스토리",
    lead: ["정리한 경험을,", "*문항별 자기소개서로 완성*"],
    top: 215,
    shots: [
      { src: "flow-done-card", iw: 1520, ih: 1080, x: 119, y: 260, w: 520, card: true, alt: "경험 완성 카드. ‘경험을 완성했어요’ 아래 스토리로 완성하기, 새 경험 정리하기, 홈에서 보기 버튼이 있다." },
      { src: "flow-story-v2", iw: 2856, ih: 2400, x: 312, y: 260, w: 1314, clip: { x: 720, y: 260, w: 738, h: 820 }, alt: "스토리 화면. 문항 탭 아래에 소제목 ‘사람을 늘리기 전에, 과정을 먼저 봤습니다’와 자기소개서 본문, 글자 수와 글 복사 버튼이 있다." },
    ],
    callouts: [
      { x: 119, y: 746, m: [8, 937], title: "확정 역량 기반 작성", body: ["확정한 역량이 글까지 이어지도록,", "경험 완성 후에만 스토리 진입"] },
      { x: 1539, y: 496, m: [858, 544], title: "문항별 다중 작성", body: ["한 경험을 여러 문항에 쓸 수 있게,", "문항마다 별도 글 생성"] },
      { x: 1539, y: 772, m: [899, 1145], title: "감정·의도 보충 질문", body: ["딱딱하지 않은 글이 되도록,", "생각·의도·감정이 부족할 때만 1회 질문"] },
    ],
    wires: [
      { pts: [[212, 601], [212, 720], [719, 720]], end: "arrow" },
      { pts: [[1527, 511], [1143, 511]], end: "ring", start: true },
      { pts: [[1527, 787], [1024, 787]], end: "ring", start: true },
    ],
    boxes: [{ x: 140, y: 560, w: 145, h: 41, r: 8 }],
  },
];

const beforeAfter = [
  ["정리할 때", "무엇을 써야 할지 몰라 디테일이 빠졌다", "단계별 질문에 답하면 이야기가 정리된다"],
  ["원고를 쓸 때", "AI가 쓴 글은 믿기 어렵고 AI 티가 났다", "말한 것만 쓰고 빈칸은 ‘확인 필요’로 남긴다"],
  ["역량을 찾을 때", "어떤 역량이 있는지 몰라 경험을 버렸다", "AI가 근거와 함께 역량을 제안하고 내가 고른다"],
];

const evaluation = [
  { label: "1시간 초과 · 미완료 비율", from: "40%", to: "20%", note: "평소 5명 중 2명 → dots 1명(62분)" },
  { label: "소요 시간", from: "30분~2시간", to: "31.4분", note: "평소: 5명 중 4명이 답한 구간 · dots: 5명 평균" },
];

/* 22쪽 막대: 오른 폭(5점 만점) */
const gains = [
  { label: ["보여 줄 역량", "찾기"], note: "", gain: 2.0, range: "2.0 → 4.0", low: false },
  { label: ["성과를", "숫자로 쓰기"], note: "5명 모두 가장 막힌 단계", gain: 0.4, range: "2.6 → 3.0", low: true },
];

/* 5. Process AI 활용 과정 장표 그대로 */
const process = [
  {
    step: "01 기준 문서",
    title: "규칙을 문서로 남겼다",
    problem: ["새 대화를 시작하면 AI는 앞선 결정을 모른다"],
    did: ["서비스 규칙·디자인·AI 지시문·작업 기록을 md로 나누고,", "작업 전에 읽게 했다"],
    num: "33건",
    numNote: "문서에 남긴 사용자 결정",
  },
  {
    step: "02 지시문 개선",
    title: "같은 질문을 되묻지 않게 했다",
    problem: ["모른다고 답해도, 서비스 속 AI가 범위·비교로", "바꿔 같은 수치를 다시 물었다"],
    did: ["프롬프트.md에 범위·비교로 바꾼 질문도 같은 질문으로 정했다"],
    num: "0건",
    numNote: "고친 뒤 수치를 다시 묻는 추가 질문 (전·후 1회 비교)",
  },
  {
    step: "03 검수 에이전트",
    title: "화면 검수를 자동화했다",
    problem: ["화면이 많아 접근성과 일관성을 일일이 확인하기 어려웠다"],
    did: ["ui-reviewer를 만들어 실제 화면을 검수하고,", "코드는 고치지 않고 보고만 하게 했다"],
    num: "92개",
    numNote: "9개 화면에서 찾은 문제, 사람이 골라서 수정",
  },
];

const docs = [
  ["CLAUDE.md", "서비스 규칙 · 결정 기록"],
  ["design.md", "디자인 기준"],
  ["프롬프트.md", "AI 지시문"],
  ["기록/작업일지.md", "작업 기록"],
  ["기록/AI활용기록.md", "AI 활용·실수 기록"],
];

/* 6. Retrospective 회고 장표 그대로 */
/** 배운 점: 제목은 Figma 회고 장표 그대로, 본문은 '깨달음'(사용자와 정한 문구). 카드 폭에 맞게 뜻이 끊기지 않는 곳에서 줄을 나눔 */
const lessons: { label: string; title: [string, string]; body: string[]; next?: boolean }[] = [
  {
    label: "배운 점 01",
    title: ["보이는 화면만큼,", "누구나 쓸 수 있는지가 중요했다"],
    body: ["공직에선 고령 농가의 특성부터 살폈지만,", "내 서비스에선 키보드나 화면 읽기로", "쓰는 사람의 접근성을 놓침"],
  },
  {
    label: "배운 점 02",
    title: ["일단 만들어 봐야", "진짜 막히는 곳이 보였다"],
    body: ["UT를 통해,", "역량은 찾아도 성과를 쓰는 데서", "막힌다는 걸 알 수 있었음"],
  },
  {
    label: "아쉬운 점과 다음",
    title: ["고친 결과 단계를", "다시 확인하지 못했다"],
    body: ["숫자 대신 반응·변화로", "성과를 말하도록 질문을 바꿨지만,", "바꾼 질문으로 성과를 채울 수 있는지", "다시 검증하지 못함"],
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
const SLIDE_BOTTOM = 1080;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

function Wires({ flow }: { flow: Flow }) {
  const h = SLIDE_BOTTOM - flow.top;
  return (
    <svg className="kg-wires" viewBox={`0 ${flow.top} ${SLIDE_W} ${h}`} aria-hidden="true" focusable="false">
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
            {w.start && <circle className="kg-wire-dot" cx={sx} cy={sy} r={3} />}
            {w.end === "ring" ? (
              <>
                <circle className="kg-wire-ring" cx={ex} cy={ey} r={7} />
                <circle className="kg-wire-dot" cx={ex} cy={ey} r={3} />
              </>
            ) : (
              <polygon className="kg-wire-dot" points={`${ex},${ey} ${tip(11, -6)} ${tip(11, 6)}`} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* 웹용 물감(Figma 생성). 2~6은 주요 화면 5장, 7은 평가 결과 */
const wpaint: Record<number, [number, number]> = { 2: [1441, 237], 3: [370, 1365], 4: [1358, 256], 5: [883, 627], 6: [1328, 397], 7: [860, 372] };

function Paint({ n }: { n: number }) {
  const [w, h] = wpaint[n];
  return <Image className={`dt-wp dt-wp-${n}`} src={`/images/dots/wpaint-${n}.webp`} alt="" width={w} height={h} sizes="50vw" />;
}

/** 휴대폰 번호: 콜아웃마다 가장 가까운 선의 화면 쪽 끝을 찾는다. 흐름 화살표는 누르는 버튼(상자) 쪽 */
function mobileCallouts(flow: Flow): KfCallout[] {
  const used = new Set<number>();
  return flow.callouts.map((c) => {
    let pick = -1;
    let best = 160;
    flow.wires.forEach((w, wi) => {
      if (used.has(wi)) return;
      const [sx, sy] = w.pts[0];
      const d = Math.hypot(sx - c.x, (sy - (c.y + 17)) * 1.5);
      if (d < best) {
        best = d;
        pick = wi;
      }
    });
    /* 흐름 화살표는 콜아웃이 아니라 버튼에서 시작한다(스토리: 콜아웃은 카드 아래, 화살표는 카드 속 버튼에서) */
    if (pick < 0)
      flow.wires.forEach((w, wi) => {
        if (used.has(wi) || w.end !== "arrow") return;
        const d = Math.hypot(w.pts[0][0] - c.x, w.pts[0][1] - c.y);
        if (d < 300 && pick < 0) pick = wi;
      });
    if (pick < 0) return { ...c, mPx: c.m, linePx: c.line };
    used.add(pick);
    const w = flow.wires[pick];
    if (w.end === "arrow") {
      const [sx, sy] = w.pts[0];
      const b = flow.boxes?.find((b) => sx >= b.x && sx <= b.x + b.w && sy >= b.y - 2 && sy <= b.y + b.h + 2);
      /* 버튼 글자를 가리지 않게 버튼 왼쪽 끝에 둔다 */
      return { ...c, to: b ? [b.x, b.y + b.h / 2] : [sx, sy], mPx: c.m, linePx: c.line };
    }
    return { ...c, to: w.pts[w.pts.length - 1], mPx: c.m, linePx: c.line };
  });
}

function Slide({ flow, n }: { flow: Flow; n: number }) {
  const h = SLIDE_BOTTOM - flow.top;
  return (
    <article className="kg-flow dt-flow" style={{ ["--ar" as string]: SLIDE_W / h }}>
      <Paint n={n} />
      <p className="kg-flow-name"><span>Key Flow</span>{flow.name}</p>
      <h3>
        <Lead lead={flow.lead} />
      </h3>

      {/* PC: 포트폴리오 장표 배치 그대로 */}
      <div className="kg-slide dt-slide" style={{ aspectRatio: `${SLIDE_W} / ${h}`, ["--ar" as string]: SLIDE_W / h, ["--tail" as string]: flow.tail ?? 0 }}>
        {flow.shots.map((shot) => {
          const sh = (shot.w * shot.ih) / shot.iw;
          const box = shot.clip ?? { x: shot.x, y: shot.y, w: shot.w, h: Math.min(sh, SLIDE_BOTTOM - shot.y + 2) };
          return (
            <div
              key={shot.src}
              className={shot.card ? "dt-frame dt-frame-card" : "dt-frame"}
              style={{ left: pct(box.x, SLIDE_W), top: pct(box.y - flow.top, h), width: pct(box.w, SLIDE_W), height: pct(box.h, h) }}
            >
              <Image
                src={`/images/dots/${shot.src}.webp`}
                alt={shot.alt}
                width={shot.iw}
                height={shot.ih}
                sizes="(max-width: 1100px) 1px, 1100px"
                style={shot.clip ? { position: "absolute", left: pct(shot.x - box.x, box.w), top: pct(shot.y - box.y, box.h), width: pct(shot.w, box.w), maxWidth: "none" } : undefined}
              />
            </div>
          );
        })}
        <Wires flow={flow} />
        {flow.callouts.map((c) => (
          <p key={c.title} className="kg-co kg-co-l" style={{ left: pct(c.x, SLIDE_W), top: pct(c.y - flow.top, h) }}>
            <strong className="kg-co-title">{c.title}</strong>
            <span className="kg-co-body">
              {c.body.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </span>
          </p>
        ))}
      </div>

      {/* 좁은 화면: 화면 한 장과 설명 목록 */}
      <KeyflowMobile
        name={flow.name}
        shots={flow.shots.map((s) => ({
          key: s.src,
          src: `/images/dots/${s.src}.webp`,
          alt: s.alt,
          iw: s.iw,
          ih: s.ih,
          box: { x: s.x, y: s.y, w: s.w, h: (s.w * s.ih) / s.iw },
          className: s.card ? "dt-kf-card" : undefined,
        }))}
        callouts={mobileCallouts(flow)}
      />
    </article>
  );
}

export function DotsCase() {
  return (
    <main id="main" className="kg dt">
      <section className="kg-hero dt-hero" aria-label="dots 소개">
        <Image className="dt-wp dt-wp-1" src="/images/dots/wpaint-1.webp" alt="" width={526} height={856} sizes="40vw" priority />
        <div className="kg-hero-inner">
          <div>
            <h1>
              <Image className="dt-logo" src="/images/dots-logo.webp" alt="dots" width={793} height={307} priority />
            </h1>
            <p className="kg-summary">
              <span className="phrase">AI가 묻고 내가 답하면,</span>{" "}
              <span className="phrase">흩어진 경험에서 보여 줄 역량을 찾아 주는 서비스, dots</span>
            </p>
            <a className="kg-cta" href={SERVICE} target="_blank" rel="noreferrer">
              서비스 열기<span className="sr-only"> (새 탭)</span>
            </a>
          </div>
          <figure className="dt-hero-screen">
            <Image
              src="/images/dots/home-full.webp"
              alt="dots 홈. ‘Connect the dots. Tell your story.’ 문구 아래 역량 7가지를 뜻하는 물감 방울이 있고, 그 아래 ‘학과 축제 먹거리 부스 운영’ 경험 카드가 펼쳐져 대표 역량과 근거가 보인다."
              width={2856}
              height={2644}
              sizes="(max-width: 768px) 100vw, 560px"
              priority
            />
          </figure>
        </div>
      </section>

      <section className="kg-section" aria-labelledby="dt-problem">
        <Label step="1" id="dt-problem">문제 정의</Label>
        <h2>
          <Lead lead={["시작을 못 하는 게 아니라,", "버릴지 말지 *판단을 못 한다*"]} />
        </h2>
        <div className="kg-cards dt-cards4">
          <div className="dt-card-why">
            <p className="kg-card-label">시작한 계기</p>
            <p className="kg-card-body">
              경험 정리가 어려워 특강을
              <br />
              찾아 다녔습니다.
              <br />
              그곳에서 나처럼 막힌 사람이
              <br />
              많다는 걸 봤고,
              <br />
              그래서 정말 어디서 막히는지
              <br />
              설문으로 확인했습니다.
            </p>
          </div>
          <div className="dt-hypo">
            <p className="kg-card-label">가설</p>
            <p className="kg-card-body">
              어떤 경험을 떠올리고 어떻게
              <br />
              정리할지 막막해서,
              <br />
              시작조차 어려울 것이다
            </p>
            <div className="dt-hypo-result">
              <p className="dt-hypo-key">설문 결과</p>
              <p>
                시작조차 못 한다고 답한 사람 <strong>1/23</strong>
              </p>
            </div>
          </div>
          <div className="dt-card-survey">
            <p className="kg-card-label">설문 · 고민하다 경험을 뺀 적 있다</p>
            <p className="kg-number">100%</p>
            <p className="kg-card-body">
              가장 막힌 단계 1위도
              <br />
              ‘쓸 만한지 판단하기’였다
            </p>
          </div>
          <div className="kg-define">
            <p className="kg-card-label">문제 정의</p>
            <p className="kg-define-text">
              쓸 만한지
              <br />
              판단하지 못해
              <br />
              경험을 버린다.
            </p>
            <p className="kg-card-body">
              <span className="kg-hmw">HMW</span>
              어떻게 하면 버리려던
              <br />
              경험에서도 보여 줄 역량을 찾아,
              <br />
              믿을 수 있는 이야기로
              <br />
              만들 수 있을까?
            </p>
          </div>
        </div>
      </section>


      <section className="kg-section" aria-labelledby="dt-result">
        <Label step="2" id="dt-result">해결 방향</Label>
        <h2>
          <Lead lead={["버려지던 경험을,", "*역량이 보이는 이야기로 꺼내 쓸 수 있도록*"]} />
        </h2>
        <table className="kg-compare">
          <caption className="sr-only">dots 전과 후 비교</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">Before</th>
              <td aria-hidden="true" />
              <th scope="col">After · dots</th>
            </tr>
          </thead>
          <tbody>
            {beforeAfter.map(([moment, before, after]) => (
              <tr key={moment}>
                <th scope="row">{moment}</th>
                <td>{before}</td>
                <td className="kg-arrow" aria-hidden="true">→</td>
                <td className="kg-after">{after}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="kg-flows">
          {flows.map((flow, i) => (
            <Slide key={flow.name} flow={flow} n={i + 2} />
          ))}
        </div>
      </section>

      {/* 21쪽 평가 결과 */}
      <section className="kg-section dt-eval-sec" aria-labelledby="dt-eval">
        <Paint n={7} />
        <Label step="3" id="dt-eval">평가 결과</Label>
        <h2>
          5명 모두 끝까지, <em className="kg-em">평균 31분</em>
        </h2>
        <div className="dt-eval">
          <p className="dt-eval-sub">혼자 정리할 때와 비교해, 미완료 0명 · 1시간 초과 1명</p>
          <div className="kg-cards dt-stats">
            {evaluation.map((item) => (
              <div key={item.label}>
                <p className="kg-card-label">{item.label}</p>
                <p className="dt-stat">
                  <span className="dt-from">{item.from}</span>
                  <span className="dt-to-arrow" aria-label="에서">→</span>
                  <span>{item.to}</span>
                </p>
                <p className="kg-card-body">{item.note}</p>
              </div>
            ))}
          </div>
          <p className="dt-eval-line">
            <span className="dt-eval-key">참가자별</span> 3명 단축 · 1명 비슷 · 1명 증가
          </p>
          <p className="dt-eval-quote">
            <span>
              가장 오래 걸린 참가자도 <strong>&quot;질문을 통해 깊이 고민할 수 있어서 좋았어요&quot;</strong>
            </span>
            <span className="dt-eval-sep">AI 호출 실패 0건</span>
          </p>
          <p className="kg-status">평소 = UT 사전 설문에서 기억으로 답한 구간, dots = UT 실측값. 참고용 비교</p>
        </div>
      </section>

      {/* 22쪽 평가 인사이트 */}
      <section className="kg-section dt-eval-sec" aria-labelledby="dt-insight">
        <Label step="4" id="dt-insight">평가 인사이트</Label>
        <h2>
          <Lead lead={["보여 줄 역량은 찾았지만,", "성과를 숫자로 쓰기는 여전히 어려웠습니다"]} />
        </h2>
        <div className="dt-eval">
          <p className="dt-gain-caption">
            <strong>dots를 쓴 뒤 오른 점수</strong> UT 5명 평균 · 5점 만점
          </p>
          <InView as="dl" className="dt-gains">
            {gains.map((g) => (
              <div key={g.range} className={g.low ? "dt-gain dt-gain-low" : "dt-gain"}>
                <dt>
                  <span>
                    {g.label[0]}
                    <br />
                    {g.label[1]}
                  </span>
                  {g.note && <small>{g.note}</small>}
                </dt>
                <dd>
                  <span className="dt-bar" style={{ width: `${(g.gain / 2) * 100}%` }} aria-hidden="true" />
                  <span className="dt-gain-num">
                    <strong>+{g.gain.toFixed(1)}</strong>
                    <span>{g.range}</span>
                  </span>
                </dd>
              </div>
            ))}
          </InView>
          <div className="dt-changed">
            <p className="dt-changed-key">
              그래서
              <br />
              바꾼 질문
            </p>
            <div className="dt-changed-q">
              <span className="dt-from">숫자부터 묻기</span>
              <span className="dt-changed-arrow" aria-label="에서">→</span>
              <span className="dt-to">달라진 점부터 묻기</span>
              <p className="kg-card-body">숫자가 없는 경험도 결과를 쓸 수 있게</p>
            </div>
          </div>
        </div>
      </section>

      <section className="kg-section" aria-labelledby="dt-process">
        <Label step="5" id="dt-process">과정</Label>
        <h2>
          <Lead lead={["AI에게 맡기는 대신,", "AI와 일하는 방식을 만들었습니다"]} />
        </h2>
        <div className="dt-proc">
          {process.map((item, i) => (
            <div key={item.step} className="dt-proc-card">
              <div className="dt-proc-visual" aria-hidden="true">
                {i === 0 && (
                  <div className="dt-mini">
                    <p className="dt-mini-path">Dots /</p>
                    <ul className="dt-mini-files">
                      {docs.map(([file, note], j) => (
                        <li key={file} className={j === 0 ? "is-on" : undefined}>
                          <span>{file}</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {i === 1 && (
                  <div className="dt-mini">
                    <p className="dt-mini-head">프롬프트.md · 추가 질문</p>
                    <p className="dt-mini-diff">
                      <span>전</span>
                      <span>숫자나 규모를 아직 묻지 않았으면 추가 질문</span>
                    </p>
                    <p className="dt-mini-diff is-new">
                      <span>후</span>
                      <span>
                        수치를 모른다고 했으면 다시 묻지 않는다. 대략·절반보다·이전과 비교도 같은 질문이다. 대신 달라진
                        장면·반응·이어진 일을 묻는다.
                      </span>
                    </p>
                  </div>
                )}
                {i === 2 && (
                  <div className="dt-mini">
                    <p className="dt-mini-head">ui-reviewer 검수 보고서 · 경험 입력 화면</p>
                    <p className="dt-mini-chips">
                      <span>높음 1</span>
                      <span>중간 6</span>
                      <span>낮음 5</span>
                    </p>
                    <ul className="dt-mini-rows">
                      <li>
                        <span>본문까지 Tab 60번</span>
                        <span>‘본문으로 건너뛰기’ 추가</span>
                      </li>
                      <li>
                        <span>시작 후 키보드 위치 사라짐</span>
                        <span>첫 답변 칸으로 이동</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>
              <div className="dt-proc-text">
                <p className="dt-proc-step">{item.step}</p>
                <h3>{item.title}</h3>
                <dl>
                  <div>
                    <dt>문제</dt>
                    <dd>{item.problem.join(" ")}</dd>
                  </div>
                  <div>
                    <dt>한 일</dt>
                    <dd>{item.did.join(" ")}</dd>
                  </div>
                </dl>
                <p className="dt-proc-num">
                  <strong>{item.num}</strong>
                  <span>{item.numNote}</span>
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="kg-section" aria-labelledby="dt-learn">
        <Label step="6" id="dt-learn">배운 점</Label>
        <h2>
          <Lead lead={["직접 만들고 시험하며,", "누구나 쓸 수 있는 화면을 배웠습니다"]} />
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

      <section className="kg-section" aria-labelledby="dt-links">
        <Label step="7" id="dt-links">링크</Label>
        <p className="dt-links">
          <a className="kg-link" href={SERVICE} target="_blank" rel="noreferrer">
            dots 서비스<span className="sr-only"> (새 탭)</span>
          </a>
          <a className="kg-link" href={DEMO} target="_blank" rel="noreferrer">
            시연 화면<span className="sr-only"> (새 탭)</span>
          </a>
        </p>
      </section>

      <ProjectInfo
        step="8"
        role={<><span>리서치(설문 · UT) · 문제 정의 · UX/UI 설계</span> <span>AI 코딩으로 직접 구현 <small>(Next.js · Claude API)</small></span></>}
        team={<><span>개인 프로젝트</span> <small>(AI 네이티브 커리어 캠프)</small></>}
        scope="홈 · 질문 · STAR 원고 · 역량 연결 · 스토리"
        period={<><span>2026.10.28 – 11.02 (6일)</span> <small>UT 후 개선 ~ 12월</small></>}
      >
        <Link className="kg-next" href="/projects/spacelog">
          <span>다음 프로젝트</span>
          <strong>spacelog</strong>
        </Link>
      </ProjectInfo>
    </main>
  );
}
