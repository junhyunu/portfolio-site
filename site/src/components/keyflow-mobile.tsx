import Image from "next/image";

/*
 * 휴대폰 Key Flow(dots · spacelog): 화면 위 번호 = 아래 설명 번호. 킵고잉(keepgoing.tsx SlideMobile)과 같은 규칙.
 * - 선이 있는 콜아웃: 번호는 가리키는 요소의 왼쪽(mPx, 왼쪽이 막히면 오른쪽). 작아서 가리키기 어려운 곳만 연한 선(linePx).
 *   번호는 화면 순서, 위에서 아래 순서로 1부터.
 * - 선이 없는 콜아웃: 가장 가까운 화면 위 이름표(캡션)로 두고, 목록 맨 앞에 번호 없이.
 * 좌표는 모두 1920×1080 장표 기준.
 */

export type KfShot = {
  key: string;
  src: string;
  alt: string;
  iw: number;
  ih: number;
  /* 장표에서 이미지 전체가 놓인 자리(잘린 창이 아니라 이미지 전체) */
  box: { x: number; y: number; w: number; h: number };
  tag?: string;
  className?: string;
};
export type KfCallout = {
  x: number;
  y: number;
  title: string;
  body: string[];
  /* 선이 화면을 가리키는 끝점(장표 좌표). 없으면 캡션 */
  to?: [number, number];
  /* 번호 자리: 그 화면 이미지의 픽셀. 가리키는 요소의 왼쪽(왼쪽이 막히면 오른쪽) */
  mPx?: [number, number];
  /* 작아서 가리키기 어려운 곳: 번호에서 이 점(이미지 픽셀)까지 연한 선 */
  linePx?: [number, number];
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const inBox = (b: KfShot["box"], x: number, y: number) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const boxDist = (b: KfShot["box"], x: number, y: number) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h));

/** layer: 장표에서 위에 그려지는 순서(뒤가 위). 겹친 곳은 위 화면을 가리킨다 */
function marksFor(shots: KfShot[], callouts: KfCallout[], layer: string[]) {
  const nearest = (x: number, y: number) => shots.reduce((best, s, i) => (boxDist(s.box, x, y) < boxDist(shots[best].box, x, y) ? i : best), 0);
  const marks: { ci: number; si: number; rx: number; ry: number; line?: [number, number] }[] = [];
  const caps: { ci: number; si: number }[] = [];
  callouts.forEach((c, ci) => {
    if (!c.to) {
      caps.push({ ci, si: nearest(c.x + 150, c.y + 20) });
      return;
    }
    const [ex, ey] = c.to;
    const hits = shots.map((s, i) => i).filter((i) => inBox(shots[i].box, ex, ey));
    const si = hits.length ? hits.sort((a, b) => layer.indexOf(shots[b].key) - layer.indexOf(shots[a].key))[0] : nearest(ex, ey);
    const b = shots[si].box;
    const sh = shots[si];
    /* 자리를 정하지 않은 콜아웃은 선 끝 자리(예전 방식) */
    const [rx, ry] = c.mPx ? [c.mPx[0] / sh.iw, c.mPx[1] / sh.ih] : [clamp((ex - b.x) / b.w, 0.04, 0.96), clamp((ey - b.y) / b.h, 0.04, 0.96)];
    const line = c.linePx ? ([c.linePx[0] / sh.iw, c.linePx[1] / sh.ih] as [number, number]) : undefined;
    marks.push({ ci, si, rx, ry, line });
  });
  marks.sort((a, b) => a.si - b.si || a.ry - b.ry);
  return { marks: marks.map((m, i) => ({ ...m, n: i + 1 })), caps };
}


export function KeyflowMobile({ name, shots, callouts, layer, sizes = "(max-width: 1100px) 100vw, 1px" }: { name: string; shots: KfShot[]; callouts: KfCallout[]; layer?: string[]; sizes?: string }) {
  const { marks, caps } = marksFor(shots, callouts, layer ?? shots.map((s) => s.key));
  return (
    <div className="kg-slide-m kf-m">
      <div className="kf-m-shots" role="group" aria-label={`${name} 화면`}>
        {shots.map((shot, si) => (
          <figure key={shot.key} className={shot.className ? `kf-m-shot ${shot.className}` : "kf-m-shot"}>
            {shot.tag && <figcaption className="kg-m-cap kf-m-tag">{shot.tag}</figcaption>}
            {caps
              .filter((c) => c.si === si)
              .map((c) => (
                <figcaption key={callouts[c.ci].title} className="kg-m-cap">
                  <strong>{callouts[c.ci].title}</strong>
                </figcaption>
              ))}
            <div className="kg-m-img">
              <Image src={shot.src} alt={shot.alt} width={shot.iw} height={shot.ih} sizes={sizes} />
              {marks.some((m) => m.si === si && m.line) && (
                <svg className="kf-m-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                  {marks
                    .filter((m) => m.si === si && m.line)
                    .map((m) => (
                      <line key={m.n} className="kf-m-line" x1={m.rx * 100} y1={m.ry * 100} x2={m.line![0] * 100} y2={m.line![1] * 100} />
                    ))}
                </svg>
              )}
              {marks
                .filter((m) => m.si === si && m.line)
                .map((m) => (
                  <span key={`e${m.n}`} className="kf-m-end" style={{ left: `${m.line![0] * 100}%`, top: `${m.line![1] * 100}%` }} aria-hidden="true" />
                ))}
              {marks
                .filter((m) => m.si === si)
                .map((m) => (
                  <span key={m.n} className="kg-m-num" style={{ left: `${m.rx * 100}%`, top: `${m.ry * 100}%` }} aria-hidden="true">
                    {m.n}
                  </span>
                ))}
            </div>
          </figure>
        ))}
      </div>
      <ol className="kg-notes-list kg-m-notes">
        {caps.map((c) => (
          <li key={callouts[c.ci].title} className="kg-m-note-cap">
            <strong>{callouts[c.ci].title}</strong>
            <span>{callouts[c.ci].body.join(" ")}</span>
          </li>
        ))}
        {marks.map((m) => (
          <li key={m.n}>
            <span className="kg-m-n" aria-hidden="true">{m.n}</span>
            <strong>{callouts[m.ci].title}</strong>
            <span>{callouts[m.ci].body.join(" ")}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
