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
  /* 스크롤하면 카메라가 구 안으로 들어가 둘러본다. 사진이 구 속에 흩어져 있다 */
  inside?: boolean;
  /** null은 뺀 사진. 번호와 자리를 남겨 둬서 다른 사진이 움직이지 않는다 */
  photos?: (string | null)[];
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
        gl_PointSize = min(aSize * (1.0 + aLit * 1.2) * breathe * uPx * 60.0 / -mv.z, 260.0 * uPx);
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
  /* 히어로 사진 31장에서 뽑아 선명하게 다듬은 색: 해바라기 · 들판 · 잎 · 하늘 · 분홍 · 남색 */
  const palette = [[0.98, 0.7, 0.1], [0.58, 0.78, 0.2], [0.2, 0.7, 0.4], [0.2, 0.62, 0.97], [0.96, 0.44, 0.44], [0.3, 0.44, 0.86]];
  const pos: number[] = [], col: number[] = [], size: number[] = [], phase: number[] = [], lit: number[] = [], base: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    let v: THREE.Vector3;
    if (opts.inside) {
      /* 고른 간격의 나선은 안에서 보면 격자처럼 보인다. 방향을 무작위로 잡아 몰리고 비는 곳이 생기게 하고, 3분의 1은 구 속 여러 깊이에 둔다 */
      const uy = rnd() * 2 - 1, ua = rnd() * 6.2832, us = Math.sqrt(1 - uy * uy);
      v = new THREE.Vector3(Math.cos(ua) * us, uy, Math.sin(ua) * us).multiplyScalar(R * (rnd() < 0.33 ? 0.3 + rnd() * 0.5 : 0.82 + rnd() * 0.3));
    } else {
      const rr = R * (0.82 + rnd() * 0.3);
      v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(rr);
    }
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
  const expColor = [1.0, 0.38, 0.2];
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

  /* 사진과 큰 빛구슬. 구 속 전체에 깊이 · 크기를 섞어 흩어 놓는다(고르게 줄 세우지 않는다).
     점이 아니라 카메라를 보는 판(빌보드)으로 그려서, 가까이 오면 화면 밖으로 잘릴 만큼 커질 수 있다 */
  type Orb = { p: THREE.Vector3; size: number; photo: number; c1: number[]; c2: number[]; seed: number; push: THREE.Vector2; hide: number };
  const orbs: Orb[] = [];
  let orbMesh: THREE.Mesh | null = null;
  let oMat: THREE.ShaderMaterial | null = null;
  let oGeo: THREE.InstancedBufferGeometry | null = null;
  if (opts.inside && opts.photos) {
    const PN = opts.photos.length, GN = 0, cols = Math.ceil(Math.sqrt(PN));
    const atlas = document.createElement("canvas");
    atlas.width = atlas.height = cols * 256;
    const ctx = atlas.getContext("2d")!;
    const tex = new THREE.CanvasTexture(atlas);
    tex.colorSpace = THREE.SRGBColorSpace;
    opts.photos.forEach((src, i) => {
      if (!src) return;
      const im = new Image();
      im.onload = () => { ctx.drawImage(im, (i % cols) * 256, Math.floor(i / cols) * 256, 256, 256); tex.needsUpdate = true; };
      im.src = src;
    });
    /* 사진과 빛구슬을 섞은 순서 */
    const kinds: number[] = [...Array.from({ length: PN }, (_, i) => i), ...Array.from({ length: GN }, () => -1)];
    /* 처음 22장은 확인받은 자리 그대로 두고, 나중에 더한 사진은 그 뒤에 이어서 자리를 찾는다 */
    for (let i = Math.min(kinds.length, 22) - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j], kinds[i]]; }
    let guard = 0;
    while (orbs.length < kinds.length && guard++ < 6000) {
      const dir = new THREE.Vector3(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1);
      const l2 = dir.lengthSq();
      if (l2 > 1 || l2 < 0.01) continue;
      const pos = dir.normalize().multiplyScalar(R * (0.28 + 0.95 * Math.pow(rnd(), 0.75)));
      const u = rnd();
      const size = 0.3 + u * 0.08;   /* 번짐까지 포함한 크기(사진은 그 안쪽 2/3). 사진끼리 크기 차이를 작게 둔다 */
      if (orbs.some((o) => o.p.distanceTo(pos) < (o.size + size) * 0.5 + 0.16)) continue;   /* 서로 겹치지 않게만 */
      if (expDir.some((e) => e.distanceTo(pos) < 1.15)) continue;                             /* 이력 빛 둘레는 비운다 */
      const k = kinds[orbs.length];
      const tint = palette[Math.floor(rnd() * palette.length)];
      const col = [tint, tint];
      orbs.push({ p: pos, size, photo: k, c1: col[0], c2: col[1], seed: rnd() * 6.28, push: new THREE.Vector2(), hide: 0 });
    }
    if (orbs.length < kinds.length) console.warn(`히어로 사진 ${kinds.length}장 중 ${orbs.length}장만 배치됨`);
    /* 뺀 사진은 자리를 다 정한 뒤에 지운다(남은 사진의 자리가 그대로) */
    for (let i = orbs.length - 1; i >= 0; i--) if (orbs[i].photo >= 0 && !opts.photos[orbs[i].photo]) orbs.splice(i, 1);
    const n = orbs.length;
    oGeo = new THREE.InstancedBufferGeometry();
    oGeo.setAttribute("position", new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
    oGeo.setIndex([0, 1, 2, 0, 2, 3]);
    oGeo.instanceCount = n;
    const inst = (name: string, size: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); oGeo!.setAttribute(name, a); };
    inst("iPos", 3); inst("iSize", 1); inst("iTile", 2); inst("iKind", 1); inst("iC1", 3); inst("iC2", 3); inst("iPush", 2); inst("iAlpha", 1);
    oMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.NormalBlending, premultipliedAlpha: true,
      uniforms: { uAtlas: { value: tex }, uCols: { value: cols }, uFade: { value: 1 }, uFocus: { value: 8 }, uRead: { value: 0 } },
      vertexShader: `
        attribute vec3 iPos; attribute float iSize; attribute vec2 iTile; attribute float iKind;
        attribute vec3 iC1; attribute vec3 iC2; attribute vec2 iPush; attribute float iAlpha;
        uniform float uFocus; uniform float uRead;
        varying vec2 vUv; varying vec2 vTile; varying float vKind; varying vec3 vC1; varying vec3 vC2; varying float vBlur; varying float vA;
        void main() {
          vec4 mv = modelViewMatrix * vec4(iPos, 1.0);
          float dist = -mv.z;
          mv.xy += iPush + position.xy * iSize;
          vUv = position.xy + 0.5; vTile = iTile; vKind = iKind; vC1 = iC1; vC2 = iC2;
          /* 초점: 지금 보는 이력 빛 거리에서 또렷하고, 그보다 가깝거나 멀면 흐려진다 */
          vBlur = clamp(abs(dist - uFocus) / 3.0, 0.0, 1.0) * mix(0.3, 1.0, uRead);   /* 둘러볼 때는 거의 다 또렷하게 */
          /* 글을 읽는 동안(uRead): 사진은 모두 흐리게, 카메라 가까운 앞쪽 사진은 사라지고 뒤쪽만 옅게 남는다 */
          vBlur = max(vBlur, uRead * 0.9);
          /* 카메라 바로 앞을 스칠 때는 옅어지며 지나간다 */
          vA = iAlpha * smoothstep(0.4, 1.15, dist) * mix(1.0, 0.5 * smoothstep(1.6, 3.4, dist), uRead);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uAtlas; uniform float uCols; uniform float uFade; uniform float uRead;
        varying vec2 vUv; varying vec2 vTile; varying float vKind; varying vec3 vC1; varying vec3 vC2; varying float vBlur; varying float vA;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          if (d > 1.0) discard;
          vec3 c; float a;
          if (vKind < 0.5) {
            /* 사진은 빛 점 하나처럼: 안쪽 2/3에 사진, 바깥은 빛처럼 번진다. 색은 빛 색 한 가지로 물들여 차분하게 */
            float r = d / 0.66;
            vec2 t = clamp((vUv - 0.5) / 0.66 + 0.5, 0.05, 0.95);
            vec2 uv = vec2((vTile.x + t.x) / uCols, 1.0 - (vTile.y + 1.0 - t.y) / uCols);
            vec3 ph = texture2D(uAtlas, uv, vBlur * 4.6).rgb;
            c = mix(ph, vec3(0.97, 0.98, 1.0), vBlur * 0.5);   /* 사진 색은 그대로. 흐려질수록 흰 바탕 빛에 묻힌다 */
            float disc = smoothstep(1.0, 1.0 - mix(0.1, 0.65, vBlur), r);
            float halo = exp(-max(d - 0.45, 0.0) * 5.5) * (1.0 - d) * 0.5;
            c = mix(vec3(1.0), c, disc);   /* 가장자리 번짐도 색 없이 흰빛 */
            a = max(disc * mix(0.92, 0.55, vBlur), halo * (1.0 - disc));
          } else {
            /* 빛구슬: 흰 가운데 → 색 → 부드러운 가장자리 */
            c = mix(vC1, vC2, smoothstep(0.2, 0.9, d));
            c = mix(vec3(1.0), c, smoothstep(0.0, 0.42, d));
            a = smoothstep(1.0, 1.0 - mix(0.3, 0.7, vBlur), d) * mix(0.92, 0.6, vBlur);
          }
          a *= vA * uFade;
          gl_FragColor = vec4(c * a, a);
        }`,
    });
    orbMesh = new THREE.Mesh(oGeo, oMat);
    orbMesh.frustumCulled = false;
    orbMesh.renderOrder = 1;
    expPts.renderOrder = 2; trail.renderOrder = 2;
    world.add(orbMesh);
  }
  const ov = new THREE.Vector3();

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
  /* 구 안에서 직접 둘러보기. 마우스를 움직이면 시선이 살짝 따라가고, 드래그(휴대폰은 좌우로 쓸기)하면 더 크게 돈다. 놓으면 천천히 돌아온다 */
  let lookDragged = false, dLookX = 0, dLookY = 0, lookX = 0, lookY = 0, insideK = 0, lockK = 0, touching = false, tX = 0, tY = 0;
  const lim = (v: number, m: number) => Math.min(m, Math.max(-m, v));
  const onTouchStart = (e: TouchEvent) => { touching = true; tX = e.touches[0].clientX; tY = e.touches[0].clientY; };
  const onTouchMove = (e: TouchEvent) => { const x = e.touches[0].clientX, y = e.touches[0].clientY; if (insideK > 0.5 && Math.abs(x - tX) > Math.abs(y - tY)) { if (lockK > 0.5) dLookX = lim(dLookX - (x - tX) * 0.005, 0.7); else { vx = (x - tX) * 0.006; lookDragged = true; } } tX = x; tY = y; };
  const onTouchEnd = () => { touching = false; };
  if (opts.inside) {
    stage.addEventListener("touchstart", onTouchStart, { passive: true });
    stage.addEventListener("touchmove", onTouchMove, { passive: true });
    stage.addEventListener("touchend", onTouchEnd);
  }
  const onMove = (e: PointerEvent) => { if (!dragging) return; if (opts.inside && insideK > 0.5) lookDragged = true; if (opts.inside && lockK > 0.5) { dLookX = lim(dLookX - (e.clientX - lx) * 0.003, 0.7); dLookY = lim(dLookY - (e.clientY - ly) * 0.003, 0.4); } vx = (e.clientX - lx) * 0.005; vy = (e.clientY - ly) * 0.005; lx = e.clientX; ly = e.clientY; };
  stage.addEventListener("pointermove", onMove);
  const end = () => { dragging = false; stage.classList.remove("dragging"); };
  stage.addEventListener("pointerup", end); stage.addEventListener("pointercancel", end);
  const ax = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
  function spin(dx: number, dy: number) {
    tmpQ.setFromAxisAngle(ax.set(0, 1, 0), dx); userQ.premultiply(tmpQ);
    tmpQ.setFromAxisAngle(ax.set(1, 0, 0), dy); userQ.premultiply(tmpQ);
  }

  /* 경험 i가 카메라 쪽(조금 왼쪽)을 보도록 돌리는 회전 */
  const faceDir = new THREE.Vector3(-0.32, 0.06, opts.inside ? -1 : 1).normalize();
  const faceQ = expDir.map((v) => new THREE.Quaternion().setFromUnitVectors(v.clone().normalize(), faceDir));
  /* 휴대폰: 다가간 빛을 가운데(이름표 위)에 두고, 지나온 빛이 화면 위쪽에 오도록 돌린다.
     좁은 화면은 가로가 짧아 PC처럼 왼쪽에 두면 빛과 궤적이 화면 밖으로 나가서, 궤적이 위에서 내려와 빛에 닿게 한다 */
  const faceDirM = new THREE.Vector3(0, 0.06, opts.inside ? -1 : 1).normalize();
  const faceQM = expDir.map((v, i) => {
    const q1 = new THREE.Quaternion().setFromUnitVectors(v.clone().normalize(), faceDirM);
    if (i === 0) return q1;
    const prev = expDir[i - 1].clone().normalize().applyQuaternion(q1);
    const roll = Math.atan2(prev.x, prev.y) * (opts.inside ? -1 : 1);   /* 안에서는 시선 축이 반대(-z)라 도는 방향도 반대 */   /* 지나온 빛이 화면 위(+y)로 가도록 시선 축으로 돌린다 */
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
    /* 안에서는 손을 뗀 뒤 미끄러지는 시간을 짧게 */
    if (!dragging) { const dec = insideK > 0.5 ? 0.88 : 0.94; vx *= dec; vy *= dec; }
    /* 들어간 뒤 글 없는 둘러보기 구간까지는 구가 자유롭다. 천천히 저절로 돌고, 끌면 끄는 대로 돈다.
       안에서는 건너편 면을 보고 있으므로 끄는 방향으로 장면이 따라오게 회전을 뒤집는다 */
    const inK0 = opts.inside ? ease((p - 0.04) / 0.07) : 0;
    const auto = opts.inside ? (1 - ease((p - 0.19) / 0.03)) * (lookDragged ? lerp(0.0016, 0, inK0) : lerp(0.0016, 0.00015, inK0)) : (1 - ease(p / 0.06)) * 0.0016;
    const sgn = inK0 > 0.5 ? -1 : 1;
    const dk = inK0 > 0.5 ? 0.6 : 1;   /* 안에서는 같은 거리를 끌어도 덜 돈다 */
    spin(sgn * vx * dk + auto, sgn * vy * dk);

    /* 시간표: 이력마다 '다가가기(0.05) → 머물기(0.10)'. 머무는 동안 이름표를 읽을 수 있다 */
    /* 구 안으로 시간표: 들어가기(~0.11) → 글 없는 둘러보기(0.11~0.22) → 이력 네 곳(0.28 · 0.40 · 0.52 · 0.64, 글은 각 0.07 동안) → 빠져나오기(0.725~) */
    const ARR = opts.inside ? [0.28, 0.4, 0.52, 0.64] : [0.13, 0.28, 0.43, 0.58];
    const BK = opts.inside ? 0.725 : 0.68;
    let idx = 0, k = 1;
    /* 이력 사이를 길게 천천히 돌며 넘어간다(둘러보는 구간 0.09). 글은 도착해서 잠깐만 */
    const MV = 0.05;
    for (let i = 1; i < 4; i++) if (p >= ARR[i] - MV) { idx = i; k = ease((p - (ARR[i] - MV)) / MV); }
    const into = opts.inside ? ease((p - 0.22) / 0.05) : ease((p - 0.03) / 0.1);
    lockK = into;                 // 사용자 회전 → 정해진 회전으로
    const FQ = narrow() ? faceQM : faceQ;
    if (p < BK) {
      q.slerpQuaternions(idx === 0 ? FQ[0] : FQ[idx - 1], FQ[idx], idx === 0 ? 1 : k);
    } else {
      q.slerpQuaternions(FQ[3], allQ, ease((p - BK) / 0.07));
    }
    world.quaternion.slerpQuaternions(userQ, q, into);

    /* 카메라: 밖에서 → 경험 가까이 → 다시 물러나 넷을 함께 */
    const near = opts.inside ? ease((p - 0.04) / 0.07) : ease((p - 0.05) / 0.08);
    const back = ease((p - BK) / 0.07);
    /* 휴대폰: 조금 덜 다가가서 위에서 내려오는 궤적이 함께 보이게 */
    /* 휴대폰: 넷을 함께 보는 장면은 가로가 좁아 빛이 밖으로 나가므로 더 물러났다가, 하나로 모일 때(마침표 자리 계산 기준인 10으로) 돌아온다 */
    const backZ = narrow() ? lerp(15, 10, ease((p - 0.79) / 0.07)) : 10;
    /* 구 표면을 지나 안쪽까지 들어간다 */
    const inZ = opts.inside ? (narrow() ? 2.3 : 1.2) : narrow() ? 7.4 : 6.4;
    cam.position.set(0, 0, lerp(lerp(11, inZ, near), backZ, back));
    /* 안에 들어가면 시야를 넓혀 둘러싸인 느낌을 준다. 빠져나오면 원래 시야(마침표 자리 계산 기준 40°)로 */
    if (opts.inside) { cam.fov = lerp(40, narrow() ? 60 : 48, near * (1 - back)); cam.updateProjectionMatrix(); }
    /* 휴대폰: 이력 빛은 2배, 궤적 알갱이도 키우고, 주변 먼지 빛은 연하게 해서 이력 빛과 궤적이 앞으로 */
    const big = (narrow() ? 2 : 1) * (opts.inside ? 1.3 : 1);
    const eSz = eGeo.attributes.aSize;
    if (eSz.getX(0) !== 5 * big) { for (let i = 0; i < 4; i++) eSz.setX(i, 5 * big); eSz.needsUpdate = true; }
    cam.lookAt(0, 0, 0);
    if (opts.inside) {
      insideK = near * (1 - back);
      if (!dragging && !touching) { dLookX *= 0.95; dLookY *= 0.95; }
      lookX += (dLookX * insideK - lookX) * 0.08;
      lookY += (dLookY * insideK - lookY) * 0.08;
      cam.rotateY(-lookX); cam.rotateX(-lookY);
    }

    /* 지나온 경험 빛은 켜진 채로 */
    const eLit = eGeo.attributes.aLit;
    for (let i = 0; i < 4; i++) eLit.setX(i, ease((p - (ARR[i] - 0.03)) / 0.03));
    eLit.needsUpdate = true;

    /* 연결 → 하나로 */
    /* 빛의 궤적: 다음 경험으로 이동하는 동안 그 사이 호가 앞에서부터 그려지고, 맨 앞 알갱이가 가장 밝다(혜성처럼) */
    const tSize = tGeo.attributes.aSize, tLit = tGeo.attributes.aLit;
    for (let s = 0; s < 3; s++) {
      const prog = clamp((p - (ARR[s + 1] - MV)) / MV);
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
    /* 빛점을 45%로 연하게: 휴대폰은 들어가면서부터, PC는 둘러볼 때는 선명하고 첫 이력 글이 뜨기 직전부터 */
    const dim = lerp(1, 0.45, narrow() ? ease((p - 0.03) / 0.08) : ease((p - (ARR[0] - 0.05)) / 0.04));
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

    /* 구슬 */
    if (orbMesh && oMat && oGeo) {
      cam.updateMatrixWorld(true);
      const TAN = Math.tan((cam.fov * Math.PI) / 360);
      const a0o = ARR[idx];
      /* 글이 나오기 조금 전부터 그 자리를 비우고, 사라진 뒤에 돌아온다 */
      const clear = ease((p - (a0o - 0.03)) / 0.02) * (1 - ease((p - (a0o + 0.075)) / 0.02));
      ov.copy(expDir[idx]).applyMatrix4(world.matrixWorld);
      const focusIn = ov.distanceTo(cam.position);
      /* 초점: 글을 읽을 땐 이력 빛에, 이동 중엔 가까운 곳에 맞춰 지나가는 사진이 또렷하게 보인다 */
      const readOn = ease((p - (ARR[0] - 0.03)) / 0.02);   /* 첫 이력 글이 뜨기 직전부터 끝까지 1 */
      oMat.uniforms.uFocus.value = lerp(cam.position.z, lerp(2.3, focusIn, readOn), near * (1 - back));
      /* 처음 구(밖에서 볼 때)는 빛 점만. 안으로 들어가면서 사진이 나타난다 */
      oMat.uniforms.uFade.value = (1 - scatter) * ease((p - 0.05) / 0.05);
      oMat.uniforms.uRead.value = readOn;
      ov.project(cam);
      const ex = (ov.x * 0.5 + 0.5) * W, ey = (-ov.y * 0.5 + 0.5) * H;
      const lw = label.offsetWidth, lh = label.offsetHeight, pad = 26;
      const rx0 = (narrow() ? 0 : ex + 40) - pad, rx1 = (narrow() ? W : ex + 40 + lw) + pad;
      const ry0 = (narrow() ? H * 0.62 : ey - 40) - pad, ry1 = (narrow() ? H * 0.62 + lh : ey - 40 + lh) + pad;
      const lightR = narrow() ? 96 : 70;         /* 이력 빛 둘레도 가리지 않는다 */
      const sc = (narrow() ? 0.7 : 1) * lerp(1.7, 1, readOn);   /* 둘러볼 때는 크게, 이력이 나온 뒤로는 작게 */
      /* 화면에서 보이는 크기에 위아래 한계를 둔다: 가까이 와도 너무 커지지 않고, 둘러볼 때는 멀어도 너무 작아지지 않게 */
      const capPx = narrow() ? 150 : 220, floorPx = (narrow() ? 88 : 132) * (1 - readOn);
      /* 사진별 크기(사용자가 지정). 해외 활동 p02 회의 · p04 흰 가운 · p05 실험실 앞, p14 실용교육 발표, p16 organic 캐릭터는 1.4배.
         p19 볏짚 선별, p21 운동장 천막은 0.7배. 나머지는 1 */
      const FEAT: Record<number, number> = { 1: 1.4, 3: 1.4, 4: 1.4, 13: 1.4, 15: 1.4, 18: 0.7, 20: 0.7 };
      const rows: { o: Orb; x: number; y: number; z: number; dist: number; pxu: number; size: number }[] = [];
      for (const o of orbs) {
        ov.copy(o.p).multiplyScalar(1 + scatter * 1.6);   /* 사진은 제자리에 가만히(떠다니는 흔들림 없음) */
        const lx0 = ov.x, ly0 = ov.y, lz0 = ov.z;
        ov.applyMatrix4(world.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
        const dist = -ov.z;
        const pxu = H / (2 * TAN) / Math.max(0.2, dist);       /* 이 깊이에서 1단위가 몇 px인지 */
        const fk = FEAT[o.photo] ?? 1;
        const size = Math.min(capPx * fk, Math.max(floorPx * fk, o.size * sc * fk * pxu)) / pxu;
        const cx = W / 2 + ov.x * pxu, cy = H / 2 - ov.y * pxu, rad = size * 0.5 * pxu;
        let tx = 0, ty = 0, stuck = false;
        /* 둘러보기 안내 글 근처에서는 사진을 밀거나 옅게 하지 않는다(사용자 결정: 안내 글이 가려져도 사진이 그대로 보이는 쪽) */
        if (clear > 0 && dist > 0.2) {
          /* 이력 빛 둘레를 먼저 비키고, 그다음 글 상자 밖으로. 한쪽을 비키다 다른 쪽에 걸리지 않게 몇 번 되풀이한다 */
          for (let k = 0; k < 4; k++) {
            const dx = cx + tx - ex, dy = cy + ty - ey, dd = Math.hypot(dx, dy) || 1;
            if (dd < rad + lightR) { tx += (dx / dd) * (rad + lightR - dd); ty += (dy / dd) * (rad + lightR - dd); }
            const px = cx + tx, py = cy + ty;
            if (px > rx0 - rad && px < rx1 + rad && py > ry0 - rad && py < ry1 + rad) {
              const l = px - (rx0 - rad), r = rx1 + rad - px, u = py - (ry0 - rad), d = ry1 + rad - py;
              const m = Math.min(l, r, u, d);
              if (m === l) tx -= l; else if (m === r) tx += r; else if (m === u) ty -= u; else ty += d;
            }
          }
          /* 그래도 걸리면(둘 사이에 낀 큰 구슬) 그 구슬은 글이 있는 동안 숨긴다 */
          const qx = cx + tx, qy = cy + ty;
          stuck = (qx > rx0 - rad && qx < rx1 + rad && qy > ry0 - rad && qy < ry1 + rad) || Math.hypot(qx - ex, qy - ey) < rad + lightR - 1;
          tx *= clear; ty *= clear;
        }
        o.push.x += (tx - o.push.x) * 0.16; o.push.y += (ty - o.push.y) * 0.16;
        o.hide += ((stuck ? clear : 0) - o.hide) * 0.22;
        rows.push({ o, x: lx0, y: ly0, z: lz0, dist, pxu, size });
      }
      rows.sort((a, b) => b.dist - a.dist);          /* 먼 것부터 그려야 앞뒤가 맞는다 */
      const A = (n: string) => oGeo!.getAttribute(n) as THREE.InstancedBufferAttribute;
      const iPos = A("iPos"), iSize = A("iSize"), iTile = A("iTile"), iKind = A("iKind"), iC1 = A("iC1"), iC2 = A("iC2"), iPush = A("iPush"), iAlpha = A("iAlpha");
      const cols = oMat.uniforms.uCols.value as number;
      rows.forEach((r, i) => {
        iPos.setXYZ(i, r.x, r.y, r.z);
        iSize.setX(i, r.size);
        iTile.setXY(i, r.o.photo < 0 ? 0 : r.o.photo % cols, r.o.photo < 0 ? 0 : Math.floor(r.o.photo / cols));
        iKind.setX(i, r.o.photo < 0 ? 1 : 0);
        iC1.setXYZ(i, r.o.c1[0], r.o.c1[1], r.o.c1[2]);
        iC2.setXYZ(i, r.o.c2[0], r.o.c2[1], r.o.c2[2]);
        iPush.setXY(i, r.o.push.x / r.pxu, -r.o.push.y / r.pxu);
        iAlpha.setX(i, r.dist > 0.2 ? 1 - r.o.hide : 0);
      });
      for (const a of [iPos, iSize, iTile, iKind, iC1, iC2, iPush, iAlpha]) a.needsUpdate = true;
    }

    renderer.render(scene, cam);

    /* 이름표: 지금 다가간 경험 옆. 도착하면 나타나고, 다음으로 떠나기 전에 사라진다 */
    if (idx !== shown) {
      shown = idx;
      label.querySelector("time")!.textContent = exps[idx].time;
      label.querySelector("strong")!.textContent = exps[idx].name;
      label.querySelector("p")!.replaceChildren(...exps[idx].carry.map((s) => Object.assign(document.createElement("span"), { textContent: s })));
    }
    const a0 = ARR[idx];
    const la = ease((p - (a0 - 0.01)) / 0.025) * (1 - ease((p - (a0 + (opts.inside ? 0.07 : 0.085))) / 0.015));
    v.copy(expDir[idx]).applyMatrix4(world.matrixWorld).project(cam);
    const lx2 = (v.x * 0.5 + 0.5) * W, ly2 = (-v.y * 0.5 + 0.5) * H;
    label.style.transform = W < 769 ? `translate(0px, ${H * 0.62}px)` : `translate(${lx2 + 40}px, ${ly2 - 40}px)`;
    label.style.opacity = String(la);

    /* 문장 */
    lines.forEach((l, i) => { const a = ease((p - 0.9 - i * 0.02) / 0.05); l.style.opacity = String(a); l.style.transform = `translateY(${(1 - a) * 16}px)`; });
    if (hint && opts.inside) {
      /* 둘러보기 구간에는 둘러볼 수 있다는 안내를 다시 띄운다 */
      const want = p > 0.07 ? "look" : "start";
      if (hint.dataset.mode !== want) {
        hint.dataset.mode = want;
        hint.textContent = want === "look" ? (opts.drag ? "드래그해서 둘러보세요" : "좌우로 쓸어 둘러보세요") : opts.drag ? "드래그해서 돌려 보고, 스크롤하면 다가갑니다" : "스크롤하면 다가갑니다";
      }
      hint.style.opacity = String(Math.max(1 - clamp(p / 0.04), ease((p - 0.1) / 0.03) * (1 - ease((p - 0.2) / 0.03))));
    } else if (hint) hint.style.opacity = String(1 - clamp(p / 0.04));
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
    stage.removeEventListener("touchstart", onTouchStart);
    stage.removeEventListener("touchmove", onTouchMove);
    stage.removeEventListener("touchend", onTouchEnd);
    stage.removeEventListener("pointerup", end);
    stage.removeEventListener("pointercancel", end);
    [geo, eGeo, tGeo, oneGeo].forEach((g) => g.dispose());
    oGeo?.dispose(); oMat?.dispose();
    [glow, eMat, tMat, oneMat].forEach((m) => m.dispose());
    renderer.dispose();
  };
}
