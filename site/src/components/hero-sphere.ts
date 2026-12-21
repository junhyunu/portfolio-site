/**
 * 홈 맨 위 소개: 빛의 구.
 * 빛점이 구 모양으로 모여 돌고(드래그로 돌려 보기), 스크롤하면 가장 옛날 이력부터 하나씩 다가간다.
 * 이력 사이는 구를 따라 휘는 빛의 궤적으로 이어지고, 마지막에 네 빛이 하나가 되어 소개 문장의 마침표가 된다.
 * 소개 화면이 보일 때만 그리고, 화면 밖이거나 탭이 숨겨지면 멈춘다.
 */
import * as THREE from "three";

export type Exp = { time: string; name: string; carry: string[] };

export function startSphere(opts: {
  canvas: HTMLCanvasElement;
  stage: HTMLElement;
  label: HTMLElement;
  lines: HTMLElement[];
  period: HTMLElement;
  hint: HTMLElement | null;
  exps: Exp[];
  progress: () => number;
  drag: boolean;
}) {
  const { canvas, stage, label, lines, period, hint, exps } = opts;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const ease = (t: number) => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
  let raf = 0;
  let running = true;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const world = new THREE.Group();
  scene.add(world);

  /* 빛 한 점: 가운데는 또렷하고, 바깥으로 부드럽게 번진다 */
  const glow = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
    premultipliedAlpha: true, /* 밝은 바탕: 색을 미리 곱해 내보내야 번짐이 탁해지지 않는다 */
    uniforms: { uTime: { value: 0 }, uPx: { value: 1 }, uFade: { value: 1 }, uWhite: { value: 0.55 } },
    vertexShader: `
      attribute float aSize; attribute vec3 aColor; attribute float aPhase; attribute float aLit;
      uniform float uTime; uniform float uPx;
      varying vec3 vColor; varying float vAlpha;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        float breathe = 0.85 + 0.15 * sin(uTime * 0.9 + aPhase);
        float depth = clamp((-mv.z - 1.5) / 14.0, 0.0, 1.0);
        gl_PointSize = aSize * (1.0 + aLit * 1.2) * breathe * uPx * 60.0 / -mv.z;
        vColor = aColor;
        vAlpha = mix(1.0, 0.45, depth) * min(1.0, 0.8 + 0.4 * aLit);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uFade; uniform float uWhite; varying vec3 vColor; varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        if (d > 1.0) discard;
        float core = exp(-d * d * 18.0);
        float halo = exp(-d * 2.6) * (1.0 - d);
        float a = clamp(core * 0.95 + halo * 0.55, 0.0, 1.0);
             vec3 c = mix(vColor, vec3(1.0), core * uWhite * 0.6);
             a *= 0.9;
             float fa = a * vAlpha * uFade;
             gl_FragColor = vec4(c * fa, fa);
      }`,
  });

  /* 구 위에 빛점을 고르게 흩뿌린다(정해진 씨앗값) */
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const N = 520, R = 3;
  const palette = [[0.32, 0.56, 1.0], [0.6, 0.44, 1.0], [0.25, 0.74, 0.98], [0.45, 0.66, 1.0]];
  const pos: number[] = [], col: number[] = [], size: number[] = [], phase: number[] = [], lit: number[] = [], base: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const rr = R * (0.82 + rnd() * 0.3);
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(rr);
    base.push(v.clone());
    pos.push(v.x, v.y, v.z);
    const c = palette[Math.floor(rnd() * palette.length)];
    col.push(...c);
    size.push(1.1 + Math.pow(rnd(), 3) * 7);
    phase.push(rnd() * 6.28);
    lit.push(0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aColor", new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  geo.setAttribute("aPhase", new THREE.Float32BufferAttribute(phase, 1));
  geo.setAttribute("aLit", new THREE.Float32BufferAttribute(lit, 1));
  const dust = new THREE.Points(geo, glow);
  world.add(dust);

  /* 경험 빛 네 개: 구 위 서로 다른 쪽에 */
  const expDir = [[-0.55, 0.45, 0.7], [0.75, 0.25, 0.6], [-0.2, -0.6, 0.78], [0.45, -0.35, -0.82]].map((d) => new THREE.Vector3(d[0], d[1], d[2]).normalize().multiplyScalar(R * 1.02));
  const expColor = [1.0, 0.62, 0.32];
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute("position", new THREE.Float32BufferAttribute(expDir.flatMap((v) => [v.x, v.y, v.z]), 3));
  eGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(expDir.flatMap(() => expColor), 3));
  eGeo.setAttribute("aSize", new THREE.Float32BufferAttribute([5, 5, 5, 5], 1));
  eGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute([0, 1.6, 3.2, 4.8], 1));
  eGeo.setAttribute("aLit", new THREE.Float32BufferAttribute([0, 0, 0, 0], 1));
  const eMat = glow.clone();
  eMat.uniforms = THREE.UniformsUtils.clone(glow.uniforms);
  const expPts = new THREE.Points(eGeo, eMat);
  world.add(expPts);

  /* 경험을 잇는 빛의 궤적: 직선 대신 구 표면을 따라 휘는 호. 작은 빛 알갱이를 촘촘히 놓아 부드러운 빛줄기처럼 보이게 한다 */
  const ARC = 90;
  const arcBase: THREE.Vector3[] = [];
  for (let s = 0; s < 3; s++) for (let j = 0; j < ARC; j++) {
    const u = j / (ARC - 1);
    const a0 = expDir[s].clone().normalize(), a1 = expDir[s + 1].clone().normalize();
    const ang = a0.angleTo(a1);
    const d = a0.clone().multiplyScalar(Math.sin((1 - u) * ang)).add(a1.clone().multiplyScalar(Math.sin(u * ang))).divideScalar(Math.sin(ang));
    arcBase.push(d.multiplyScalar(R * (1.02 + Math.sin(u * Math.PI) * 0.12)));   // 가운데가 살짝 떠오른 호
  }
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute("position", new THREE.Float32BufferAttribute(arcBase.flatMap((v) => [v.x, v.y, v.z]), 3));
  tGeo.setAttribute("aColor", new THREE.Float32BufferAttribute(arcBase.flatMap(() => [0.35, 0.55, 1.0]), 3));
  tGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(arcBase.map(() => 0), 1));
  tGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute(arcBase.map((_, i) => i * 0.35), 1));
  tGeo.setAttribute("aLit", new THREE.Float32BufferAttribute(arcBase.map(() => 0), 1));
  const tMat = glow.clone();
  tMat.uniforms = THREE.UniformsUtils.clone(glow.uniforms);
  const trail = new THREE.Points(tGeo, tMat);
  world.add(trail);

  /* 하나가 된 빛(마지막 마침표) */
  const oneGeo = new THREE.BufferGeometry();
  oneGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3));
  oneGeo.setAttribute("aColor", new THREE.Float32BufferAttribute([0.04, 0.34, 0.79], 3));
  oneGeo.setAttribute("aSize", new THREE.Float32BufferAttribute([4], 1));
  oneGeo.setAttribute("aPhase", new THREE.Float32BufferAttribute([0], 1));
  oneGeo.setAttribute("aLit", new THREE.Float32BufferAttribute([1], 1));
  const oneMat = glow.clone();
  oneMat.uniforms = THREE.UniformsUtils.clone(glow.uniforms);
  const one = new THREE.Points(oneGeo, oneMat);
  one.visible = false;
  oneMat.uniforms.uWhite.value = 0;
  scene.add(one);

  /* 드래그로 돌려 보기(관성). 터치는 페이지 스크롤과 부딪혀서 받지 않는다 */
  const userQ = new THREE.Quaternion();
  let vx = 0, vy = 0, dragging = false, lx = 0, ly = 0;
  /* 끄는 동안 글자가 선택되거나 브라우저 기본 끌어 놓기(금지 표시 커서)가 시작되지 않게 막는다 */
  const onDragStart = (e: Event) => e.preventDefault();
  stage.addEventListener("dragstart", onDragStart);
  const onDown = (e: PointerEvent) => { if (!opts.drag || e.pointerType === "touch" || e.button !== 0) return; e.preventDefault(); window.getSelection()?.removeAllRanges(); dragging = true; lx = e.clientX; ly = e.clientY; stage.classList.add("dragging"); stage.setPointerCapture(e.pointerId); };
  stage.addEventListener("pointerdown", onDown);
  const onMove = (e: PointerEvent) => { if (!dragging) return; vx = (e.clientX - lx) * 0.005; vy = (e.clientY - ly) * 0.005; lx = e.clientX; ly = e.clientY; };
  stage.addEventListener("pointermove", onMove);
  const end = () => { dragging = false; stage.classList.remove("dragging"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  const ax = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  function spin(dx: number, dy: number) {
    tmpQ.setFromAxisAngle(ax.set(0, 1, 0), dx); userQ.premultiply(tmpQ);
    tmpQ.setFromAxisAngle(ax.set(1, 0, 0), dy); userQ.premultiply(tmpQ);
  }

  /* 경험 i가 카메라 쪽(조금 왼쪽)을 보도록 돌리는 회전 */
  const faceDir = new THREE.Vector3(-0.32, 0.06, 1).normalize();
  const faceQ = expDir.map((v) => new THREE.Quaternion().setFromUnitVectors(v.clone().normalize(), faceDir));
  /* 휴대폰: 다가간 빛을 가운데(이름표 위)에 두고, 지나온 빛이 화면 위쪽에 오도록 돌린다.
     좁은 화면은 가로가 짧아 PC처럼 왼쪽에 두면 빛과 궤적이 화면 밖으로 나가서, 궤적이 위에서 내려와 빛에 닿게 한다 */
  const faceDirM = new THREE.Vector3(0, 0.06, 1).normalize();
  const faceQM = expDir.map((v, i) => {
    const q1 = new THREE.Quaternion().setFromUnitVectors(v.clone().normalize(), faceDirM);
    if (i === 0) return q1;
    const prev = expDir[i - 1].clone().normalize().applyQuaternion(q1);
    const roll = Math.atan2(prev.x, prev.y);   /* 지나온 빛이 화면 위(+y)로 가도록 시선 축으로 돌린다 */
    return new THREE.Quaternion().setFromAxisAngle(faceDirM, roll).multiply(q1);
  });
  const centroid = expDir.reduce((a, v) => a.add(v), new THREE.Vector3()).multiplyScalar(0.25);
  const allQ = new THREE.Quaternion().setFromUnitVectors(centroid.clone().normalize(), new THREE.Vector3(0, 0, 1));

  const narrow = () => W < 769;
  let W = 0, H = 0, periodWorld = new THREE.Vector3(), periodPx = 10;
  function layout() {
    W = stage.clientWidth; H = stage.clientHeight;
    renderer.setSize(W, H, false);
    cam.aspect = W / H; cam.updateProjectionMatrix();
    for (const m of [glow, eMat, oneMat, tMat]) m.uniforms.uPx.value = H / 900 * renderer.getPixelRatio();
    /* 마침표 자리를 최종 카메라 기준 3D 위치로 */
    const keep = lines[2].style.transform; lines[2].style.transform = "none";
    const pr = period.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    lines[2].style.transform = keep;
    const sx = pr.left + pr.width * 0.5 - sr.left, sy = pr.top + pr.height * 0.5 - sr.top;
    periodPx = pr.height;
    const c2 = new THREE.PerspectiveCamera(40, W / H, 0.1, 100); c2.position.set(0, 0, 10); c2.lookAt(0, 0, 0); c2.updateMatrixWorld();
    const v = new THREE.Vector3((sx / W) * 2 - 1, -(sy / H) * 2 + 1, 0.5).unproject(c2);
    periodWorld = c2.position.clone().addScaledVector(v.sub(c2.position).normalize(), 6);
  }

  const q = new THREE.Quaternion(), v = new THREE.Vector3();
  let shown = -1, ps = 0;
  const clock = new THREE.Clock();
  function frame() {
    const t = clock.getElapsedTime();
    /* 스크롤 위치를 그대로 쓰지 않고 부드럽게 따라가게 한다(휠 한 번에 툭 넘어가지 않게) */
    const target = opts.progress();
    ps += (target - ps) * 0.07;
    /* 연출은 85% 지점에서 끝내고, 남은 15%는 완성된 문장을 읽고 머무는 구간으로 둔다(다음 패널이 바로 올라오지 않게) */
    const p = Math.min(1, ps / 0.85);
    for (const m of [glow, eMat, oneMat]) m.uniforms.uTime.value = t;

    /* 첫 화면: 천천히 돌고, 드래그하면 관성으로 */
    if (!dragging) { vx *= 0.94; vy *= 0.94; }
    spin(vx + (1 - ease(p / 0.06)) * 0.0016, vy);

    /* 시간표: 이력마다 '다가가기(0.05) → 머물기(0.10)'. 머무는 동안 이름표를 읽을 수 있다 */
    const ARR = [0.13, 0.28, 0.43, 0.58];
    let idx = 0, k = 1;
    for (let i = 1; i < 4; i++) if (p >= ARR[i] - 0.05) { idx = i; k = ease((p - (ARR[i] - 0.05)) / 0.05); }
    const into = ease((p - 0.03) / 0.1);                 // 사용자 회전 → 정해진 회전으로
    const FQ = narrow() ? faceQM : faceQ;
    if (p < 0.68) {
      q.slerpQuaternions(idx === 0 ? FQ[0] : FQ[idx - 1], FQ[idx], idx === 0 ? 1 : k);
    } else {
      q.slerpQuaternions(FQ[3], allQ, ease((p - 0.68) / 0.07));
    }
    world.quaternion.slerpQuaternions(userQ, q, into);

    /* 카메라: 밖에서 → 경험 가까이 → 다시 물러나 넷을 함께 */
    const near = ease((p - 0.05) / 0.08);
    const back = ease((p - 0.68) / 0.07);
    /* 휴대폰: 조금 덜 다가가서 위에서 내려오는 궤적이 함께 보이게 */
    /* 휴대폰: 넷을 함께 보는 장면은 가로가 좁아 빛이 밖으로 나가므로 더 물러났다가, 하나로 모일 때(마침표 자리 계산 기준인 10으로) 돌아온다 */
    const backZ = narrow() ? lerp(15, 10, ease((p - 0.79) / 0.07)) : 10;
    cam.position.set(0, 0, lerp(lerp(11, narrow() ? 7.4 : 6.4, near), backZ, back));
    /* 휴대폰: 이력 빛은 2배, 궤적 알갱이도 키우고, 주변 먼지 빛은 연하게 해서 이력 빛과 궤적이 앞으로 */
    const big = narrow() ? 2 : 1;
    const eSz = eGeo.attributes.aSize;
    if (eSz.getX(0) !== 5 * big) { for (let i = 0; i < 4; i++) eSz.setX(i, 5 * big); eSz.needsUpdate = true; }
    cam.lookAt(0, 0, 0);

    /* 지나온 경험 빛은 켜진 채로 */
    const eLit = eGeo.attributes.aLit;
    for (let i = 0; i < 4; i++) eLit.setX(i, ease((p - (ARR[i] - 0.03)) / 0.03));
    eLit.needsUpdate = true;

    /* 연결 → 하나로 */
    /* 빛의 궤적: 다음 경험으로 이동하는 동안 그 사이 호가 앞에서부터 그려지고, 맨 앞 알갱이가 가장 밝다(혜성처럼) */
    const tSize = tGeo.attributes.aSize, tLit = tGeo.attributes.aLit;
    for (let s = 0; s < 3; s++) {
      const prog = clamp((p - (ARR[s + 1] - 0.05)) / 0.05);
      for (let j = 0; j < ARC; j++) {
        const u = j / (ARC - 1), i = s * ARC + j;
        const on = u <= prog ? 1 : 0;
        const head = prog < 1 ? Math.max(0, 1 - Math.abs(u - prog) * 12) : 0;
        tSize.setX(i, on * (0.9 + head * 2.2) * (big > 1 ? 1.7 : 1));
        tLit.setX(i, head);
      }
    }
    tSize.needsUpdate = true; tLit.needsUpdate = true;
    tMat.uniforms.uTime.value = t;
    tMat.uniforms.uFade.value = 1 - ease((p - 0.84) / 0.04);
    const merge = ease((p - 0.81) / 0.06);
    const ePos = eGeo.attributes.position;
    expDir.forEach((d, i) => { v.copy(d).lerp(centroid, merge); ePos.setXYZ(i, v.x, v.y, v.z); });
    ePos.needsUpdate = true;
    const tp = tGeo.attributes.position;
    arcBase.forEach((b, i) => { v.copy(b).lerp(centroid, merge); tp.setXYZ(i, v.x, v.y, v.z); });
    tp.needsUpdate = true;
    /* 작은 빛들은 바깥으로 퍼지며 사라진다 */
    const scatter = ease((p - 0.81) / 0.09);
    const dp = geo.attributes.position;
    for (let i = 0; i < N; i++) { const b = base[i]; dp.setXYZ(i, b.x * (1 + scatter * 1.6), b.y * (1 + scatter * 1.6), b.z * (1 + scatter * 1.6)); }
    dp.needsUpdate = true;
    const dim = narrow() ? lerp(1, 0.45, ease((p - 0.03) / 0.08)) : 1;
    glow.uniforms.uFade.value = (1 - scatter) * dim;

    /* 하나가 된 빛이 마침표 자리로 */
    const fly = ease((p - 0.87) / 0.07);
    world.updateMatrixWorld();
    const cWorld = centroid.clone().applyMatrix4(world.matrixWorld);
    one.visible = merge > 0.95;
    eMat.uniforms.uFade.value = one.visible ? 0 : 1;
    one.position.copy(cWorld).lerp(periodWorld, fly);
    const oneSize = one.geometry.attributes.aSize;
    const camDist = cam.position.distanceTo(one.position);
    /* 빛의 또렷한 가운데가 마침표 크기쯤 되도록 */
    /* 빛의 또렷한 가운데(점 크기의 약 1/3)가 마침표 점 크기가 되도록 */
    const targetPx = (3.6 * periodPx * camDist) / (2.2 * (H / 900) * 60);
    /* 합쳐지는 순간 한 번 크게 반짝였다가 마침표 크기로 */
    const flash = Math.sin(clamp((p - 0.84) / 0.06) * Math.PI);
    oneSize.setX(0, lerp(9 + flash * 10, targetPx, fly)); oneSize.needsUpdate = true;

    renderer.render(scene, cam);

    /* 이름표: 지금 다가간 경험 옆. 도착하면 나타나고, 다음으로 떠나기 전에 사라진다 */
    if (idx !== shown) {
      shown = idx;
      label.querySelector("time")!.textContent = exps[idx].time;
      label.querySelector("strong")!.textContent = exps[idx].name;
      label.querySelector("p")!.replaceChildren(...exps[idx].carry.map((s) => Object.assign(document.createElement("span"), { textContent: s })));
    }
    const a0 = ARR[idx];
    const la = ease((p - (a0 - 0.01)) / 0.025) * (1 - ease((p - (a0 + 0.085)) / 0.015));
    v.copy(expDir[idx]).applyMatrix4(world.matrixWorld).project(cam);
    const lx2 = (v.x * 0.5 + 0.5) * W, ly2 = (-v.y * 0.5 + 0.5) * H;
    label.style.transform = W < 769 ? `translate(0px, ${H * 0.62}px)` : `translate(${lx2 + 40}px, ${ly2 - 40}px)`;
    label.style.opacity = String(la);

    /* 문장 */
    lines.forEach((l, i) => { const a = ease((p - 0.9 - i * 0.02) / 0.05); l.style.opacity = String(a); l.style.transform = `translateY(${(1 - a) * 16}px)`; });
    if (hint) hint.style.opacity = String(1 - clamp(p / 0.04));
    if (running) raf = requestAnimationFrame(frame);
  }

  const ro = new ResizeObserver(() => layout());
  ro.observe(stage);
  const io = new IntersectionObserver(([e]) => {
    const on = e.isIntersecting && document.visibilityState === "visible";
    if (on && !running) { running = true; raf = requestAnimationFrame(frame); }
    if (!on) { running = false; cancelAnimationFrame(raf); }
  });
  io.observe(stage);
  document.fonts.ready.then(() => { layout(); raf = requestAnimationFrame(frame); });

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    stage.removeEventListener("pointerdown", onDown);
    stage.removeEventListener("dragstart", onDragStart);
    stage.removeEventListener("pointermove", onMove);
    stage.removeEventListener("pointerup", end);
    stage.removeEventListener("pointercancel", end);
    [geo, eGeo, tGeo, oneGeo].forEach((g) => g.dispose());
    [glow, eMat, tMat, oneMat].forEach((m) => m.dispose());
    renderer.dispose();
  };
}
