window.SoudhaCity = function (canvas, getC, S, reduced) {
  const city = { U: null };
  let C = getC();
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { canvas.style.display = 'none'; city.U = { uRise: { value: 1 } }; return city; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 400);

  const lp = [], lt = [], lh = [], lb = [], fp = [], ft = [], fh = [], fb = [], wp = [], wt = [], wh = [], wb = [], wf = [];
  const LV = (x, z, t, hh, bs) => { lp.push(x, 0, z); lt.push(t); lh.push(hh); lb.push(bs); };
  const FV = (x, z, t, hh, bs) => { fp.push(x, 0, z); ft.push(t); fh.push(hh); fb.push(bs); };
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  let WC = 0;

  function box(cx, cz, w, d, hh, bs = 0, win = true) {
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    const c = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    const fl = Math.max(1, Math.min(14, Math.round(hh / 1.2)));
    for (let i = 0; i < 4; i++) {
      const a = c[i], b = c[(i + 1) % 4];
      LV(a[0], a[1], 0, hh, bs); LV(b[0], b[1], 0, hh, bs);
      LV(a[0], a[1], 1, hh, bs); LV(b[0], b[1], 1, hh, bs);
      LV(a[0], a[1], 0, hh, bs); LV(a[0], a[1], 1, hh, bs);
      for (let k = 1; k < fl; k++) { LV(a[0], a[1], k / fl, hh, bs); LV(b[0], b[1], k / fl, hh, bs); }
      FV(a[0], a[1], 0, hh, bs); FV(b[0], b[1], 0, hh, bs); FV(b[0], b[1], 1, hh, bs);
      FV(a[0], a[1], 0, hh, bs); FV(b[0], b[1], 1, hh, bs); FV(a[0], a[1], 1, hh, bs);
      if (win && WC < 7000 && w > .5) for (let m = 0; m < Math.min(fl, 4); m++) {
        if (rnd() > .6) continue;
        const u = .15 + rnd() * .7, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u;
        const dx = x - cx, dz = z - cz, L = Math.hypot(dx, dz) || 1;
        wp.push(x + dx / L * .05, 0, z + dz / L * .05); wt.push((Math.floor(rnd() * fl) + .5) / fl); wh.push(hh); wb.push(bs); wf.push(rnd()); WC++;
      }
    }
    FV(c[0][0], c[0][1], 1, hh, bs); FV(c[1][0], c[1][1], 1, hh, bs); FV(c[2][0], c[2][1], 1, hh, bs);
    FV(c[0][0], c[0][1], 1, hh, bs); FV(c[2][0], c[2][1], 1, hh, bs); FV(c[3][0], c[3][1], 1, hh, bs);
  }

  const CR = [[-14, -9, 15], [17, -12, 19], [-20, 14, 13], [12, 19, 17]];
  const n = 24, sp = 3.4;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i - (n - 1) / 2) * sp, z = (j - (n - 1) / 2) * sp, dist = Math.hypot(x, z);
    if (dist < 9 || rnd() > .92 || CR.some(c => Math.hypot(x - c[0], z - c[1]) < 2.8)) continue;
    const H = (1.4 + Math.pow(rnd(), 2.2) * 9) * (.45 + 1.7 * Math.exp(-dist * dist / 420));
    const w = 1.4 + rnd(), d = 1.4 + rnd(), kind = rnd();
    if (H > 6 && kind < .42) {
      let b = 0;
      [[.5, 1], [.3, .72], [.2, .46]].forEach(t => { box(x, z, w * t[1], d * t[1], H * t[0], b); b += H * t[0]; });
      if (H > 9) box(x, z, .14, .14, H * .28, H, false);
    } else if (kind > .88) {
      box(x - w * .3, z, w * .5, d * .8, H); box(x + w * .3, z, w * .5, d * .8, H * .72);
    } else box(x, z, w, d, H);
  }
  [[7, 12, 0], [5.6, 10, 12], [4.2, 8, 22], [3, 6, 30], [1.7, 5, 36]].forEach(t => box(0, 0, t[0], t[0], t[1], t[2]));
  box(0, 0, .3, .3, 12, 41, false);

  const U = {
    uTime: { value: 0 }, uRise: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uMouse: { value: new THREE.Vector3(999, 0, 999) },
    uPulse: { value: new THREE.Vector3(999, 0, 999) }, uPulseT: { value: -99 },
    uColor: { value: new THREE.Color(C.accent) }, uColor2: { value: new THREE.Color(C.accent2) }
  };
  city.U = U;

  const COMMON = `
    uniform float uTime, uRise, uPulseT; uniform vec3 uMouse, uPulse;
    float riseOf(vec2 p){ float r = clamp(uRise * 2.2 - length(p) * 0.02, 0.0, 1.0); return r * r * (3.0 - 2.0 * r); }
    float breath(vec2 p){ return 1.0 + 0.035 * sin(length(p) * 0.25 - uTime * 1.5); }
    float nearOf(vec2 p){ return smoothstep(7.0, 0.0, distance(p, uMouse.xz)); }
    float ringOf(vec2 p){ float dt = uTime - uPulseT; float pd = distance(p, uPulse.xz); return (dt > 0.0 && dt < 4.0) ? exp(-pow(pd - dt * 16.0, 2.0) * 0.06) * (1.0 - dt / 4.0) : 0.0; }`;
  const vert = COMMON + `
    attribute float aTop, aH, aBase;
    varying float vTop, vRing, vFog, vWave, vNear, vScan;
    void main(){
      float near = nearOf(position.xz), ring = ringOf(position.xz);
      float s = riseOf(position.xz) * (1.0 + near * 0.7 + ring * 0.6) * breath(position.xz);
      vec4 mv = modelViewMatrix * vec4(position.x, (aBase + aTop * aH) * s, position.z, 1.0);
      vFog = exp(-length(mv.xyz) * 0.014);
      vTop = aTop; vRing = ring; vNear = near;
      float yy = (aBase + aTop * aH) * s;
      vScan = exp(-pow(yy - mod(uTime * 7.0, 58.0), 2.0) * 0.3) + exp(-pow(yy - mod(uTime * 7.0 + 29.0, 58.0), 2.0) * 0.3);
      vWave = 0.5 + 0.5 * sin(length(position.xz) * 0.32 - uTime * 1.8);
      gl_Position = projectionMatrix * mv;
    }`;
  const frag = `
    uniform vec3 uColor, uColor2; uniform float uAlpha;
    varying float vTop, vRing, vFog, vWave, vNear, vScan;
    void main(){
      vec3 col = mix(uColor, uColor2, clamp(vWave * 0.5 + vNear, 0.0, 1.0));
      col = mix(col, vec3(1.0), clamp(vScan, 0.0, 1.0) * 0.55);
      float a = (uAlpha * (0.35 + 0.65 * vTop) + vWave * uAlpha * 0.35 + vRing * 0.9 + vNear * 0.45 + vScan * 0.7) * vFog;
      gl_FragColor = vec4(col, clamp(a, 0.0, 1.0));
    }`;
  const wvert = COMMON + `
    uniform float uPx;
    attribute float aTop, aH, aBase, aPh;
    varying float vA, vFog;
    void main(){
      float ring = ringOf(position.xz);
      float s = riseOf(position.xz) * (1.0 + nearOf(position.xz) * 0.7 + ring * 0.6) * breath(position.xz);
      vec4 mv = modelViewMatrix * vec4(position.x, (aBase + aTop * aH) * s, position.z, 1.0);
      float lit = step(0.35, 0.5 + 0.5 * sin(uTime * (0.5 + aPh * 1.3) + aPh * 40.0));
      vA = lit * (0.5 + 0.5 * aPh) + ring * 0.8;
      vFog = exp(-length(mv.xyz) * 0.014);
      gl_PointSize = clamp(120.0 / -mv.z * uPx, 1.2 * uPx, 5.0 * uPx);
      gl_Position = projectionMatrix * mv;
    }`;
  const wfrag = `
    uniform vec3 uColor; varying float vA, vFog;
    void main(){ vec2 q = gl_PointCoord - 0.5; if (dot(q, q) > 0.25) discard; gl_FragColor = vec4(mix(uColor, vec3(1.0), 0.55), clamp(vA * vFog, 0.0, 1.0)); }`;
  const tvert = `
    uniform float uTime, uPx;
    attribute float aRoad, aAxis, aSpd, aOff, aTrail;
    varying float vA, vFog;
    void main(){
      float tt = mod(aOff + uTime * aSpd - aTrail * 0.9 * sign(aSpd), 84.0) - 42.0;
      vec3 p = aAxis < 0.5 ? vec3(tt, 0.12, aRoad) : vec3(aRoad, 0.12, tt);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vA = 1.0 - aTrail * 0.32;
      vFog = exp(-length(mv.xyz) * 0.014);
      gl_PointSize = clamp(150.0 / -mv.z * uPx * (1.0 - aTrail * 0.2), 1.0, 6.0 * uPx);
      gl_Position = projectionMatrix * mv;
    }`;
  const tfrag = `
    uniform vec3 uColor2; varying float vA, vFog;
    void main(){ vec2 q = gl_PointCoord - 0.5; if (dot(q, q) > 0.25) discard; gl_FragColor = vec4(mix(uColor2, vec3(1.0), 0.3), clamp(vA * vFog * 0.95, 0.0, 1.0)); }`;
  const mk = (vs, fs, a) => new THREE.ShaderMaterial({ uniforms: Object.assign({}, U, { uAlpha: { value: a } }), vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false });
  const lineMat = mk(vert, frag, .75), fillMat = mk(vert, frag, .09), winMat = mk(wvert, wfrag, 1), carMat = mk(tvert, tfrag, 1);
  const attr = (geo, name, arr, size = 1) => geo.setAttribute(name, new THREE.Float32BufferAttribute(arr, size));

  const lg = new THREE.BufferGeometry(); attr(lg, 'position', lp, 3); attr(lg, 'aTop', lt); attr(lg, 'aH', lh); attr(lg, 'aBase', lb);
  const lines = new THREE.LineSegments(lg, lineMat); lines.frustumCulled = false;
  const fg = new THREE.BufferGeometry(); attr(fg, 'position', fp, 3); attr(fg, 'aTop', ft); attr(fg, 'aH', fh); attr(fg, 'aBase', fb);
  const fills = new THREE.Mesh(fg, fillMat); fills.frustumCulled = false;
  const wg = new THREE.BufferGeometry(); attr(wg, 'position', wp, 3); attr(wg, 'aTop', wt); attr(wg, 'aH', wh); attr(wg, 'aBase', wb); attr(wg, 'aPh', wf);
  const wins = new THREE.Points(wg, winMat); wins.frustumCulled = false;

  const roads = [], CARS = 170;
  for (let i = 0; i < n - 1; i++) roads.push((i - (n - 1) / 2) * sp + sp / 2);
  const cz = [], cRoad = [], cAxis = [], cSpd = [], cOff = [], cTr = [];
  for (let i = 0; i < CARS; i++) {
    const road = roads[Math.floor(rnd() * roads.length)], ax = rnd() < .5 ? 0 : 1, spd = (3 + rnd() * 7) * (rnd() < .5 ? -1 : 1), off = rnd() * 84;
    for (let t = 0; t < 3; t++) { cz.push(0, 0, 0); cRoad.push(road); cAxis.push(ax); cSpd.push(spd); cOff.push(off); cTr.push(t); }
  }
  const cg = new THREE.BufferGeometry(); attr(cg, 'position', cz, 3); attr(cg, 'aRoad', cRoad); attr(cg, 'aAxis', cAxis); attr(cg, 'aSpd', cSpd); attr(cg, 'aOff', cOff); attr(cg, 'aTrail', cTr);
  const cars = new THREE.Points(cg, carMat); cars.frustumCulled = false;
  scene.add(fills, lines, wins, cars);

  const grid = new THREE.GridHelper(220, 110, C.accent, C.accent);
  grid.material.transparent = true; grid.material.opacity = .13; grid.material.depthWrite = false;
  scene.add(grid);

  const geo = arr => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); return g; };
  const CRANE = C.accent2;
  const craneMat = new THREE.LineBasicMaterial({ color: CRANE, transparent: true, opacity: .9 });
  const cranes = CR.map((c, k) => {
    const g = new THREE.Group(); g.position.set(c[0], 0, c[1]);
    const m = [], w = .45, seg = 1.2, cs = [[-w, -w], [w, -w], [w, w], [-w, w]];
    for (let y = 0; y < c[2]; y += seg) {
      const y2 = Math.min(c[2], y + seg);
      cs.forEach((p, i) => { const q = cs[(i + 1) % 4]; m.push(p[0], y, p[1], p[0], y2, p[1], p[0], y2, p[1], q[0], y2, q[1]); });
      m.push(cs[0][0], y, cs[0][1], cs[1][0], y2, cs[1][1], cs[2][0], y, cs[2][1], cs[3][0], y2, cs[3][1]);
    }
    g.add(new THREE.LineSegments(geo(m), craneMat));
    const jib = new THREE.Group(); jib.position.y = c[2]; g.add(jib);
    const j = [-3.5, 0, 0, 10, 0, 0, -3.5, .5, 0, 10, .5, 0, 0, 0, 0, 0, 2.4, 0, 0, 2.4, 0, 10, .5, 0, 0, 2.4, 0, -3.5, .5, 0, -3.5, .5, 0, -3.5, -.9, 0, -3.5, -.9, 0, -2.2, -.9, 0, -2.2, -.9, 0, -2.2, 0, 0];
    for (let x = 0; x < 10; x++) j.push(x, 0, 0, x + .5, .5, 0, x + .5, .5, 0, x + 1, 0, 0);
    jib.add(new THREE.LineSegments(geo(j), craneMat));
    const hook = new THREE.Group(); hook.position.set(7, 0, 0); jib.add(hook);
    hook.add(new THREE.LineSegments(geo([0, 0, 0, 0, -5, 0, -.35, -5, 0, .35, -5, 0, -.35, -5, 0, 0, -5.6, 0, .35, -5, 0, 0, -5.6, 0]), craneMat));
    scene.add(g);
    return { g, jib, hook, x: c[0], z: c[1], ph: k * 1.7 };
  });

  const beamMat = new THREE.LineBasicMaterial({ color: C.accent, transparent: true, opacity: .45, depthWrite: false });
  const beams = [0, 1].map(() => {
    const g = new THREE.Group(), m = [], L = 70, Y = 34, d = 5, c4 = [[d, d], [d, -d], [-d, -d], [-d, d]];
    c4.forEach((p, i) => { const q = c4[(i + 1) % 4]; m.push(0, 0, 0, L, Y + p[0], p[1], L, Y + p[0], p[1], L, Y + q[0], q[1]); });
    g.add(new THREE.LineSegments(geo(m), beamMat)); scene.add(g); return g;
  });
  const beacon = new THREE.Points(geo([0, 0, 0]), new THREE.PointsMaterial({ color: CRANE, size: .8, transparent: true, depthWrite: false }));
  const DN = 18, drones = new THREE.Points(geo(new Array(DN * 3).fill(0)), new THREE.PointsMaterial({ color: C.accent2, size: .26, transparent: true, depthWrite: false }));
  beacon.frustumCulled = false; drones.frustumCulled = false;
  scene.add(beacon, drones);

  const PN = 520, pPos = new Float32Array(PN * 3), pSpd = new Float32Array(PN);
  for (let i = 0; i < PN; i++) { pPos[i * 3] = (Math.random() - .5) * 120; pPos[i * 3 + 1] = Math.random() * 40; pPos[i * 3 + 2] = (Math.random() - .5) * 120; pSpd[i] = .01 + Math.random() * .03; }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: C.accent, size: .16, transparent: true, opacity: .75, depthWrite: false }));
  scene.add(pts);

  const camP = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 10, 44), new THREE.Vector3(30, 15, 30), new THREE.Vector3(38, 9, -4), new THREE.Vector3(14, 46, 10),
    new THREE.Vector3(-30, 14, -22), new THREE.Vector3(-10, 6, 22), new THREE.Vector3(0, 12, 50)
  ], false, 'catmullrom', .4);
  const tgtP = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 14, 0), new THREE.Vector3(0, 12, 0), new THREE.Vector3(0, 10, 0), new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 12, 0), new THREE.Vector3(0, 16, 0), new THREE.Vector3(0, 14, 0)
  ], false, 'catmullrom', .4);

  function applyColors() {
    C = getC();
    U.uColor.value.set(C.accent); U.uColor2.value.set(C.accent2);
    grid.material.color.set(C.accent); pts.material.color.set(C.accent);
    craneMat.color.set(C.accent2); beamMat.color.set(C.accent); beacon.material.color.set(C.accent2); drones.material.color.set(C.accent2);
    const light = new THREE.Color(C.bg).getHSL({}).l > .5;
    const bl = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    [lineMat, fillMat, winMat, carMat].forEach(m => { m.blending = bl; m.needsUpdate = true; });
    lineMat.uniforms.uAlpha.value = light ? 1 : .75;
    fillMat.uniforms.uAlpha.value = light ? .12 : .09;
  }
  document.addEventListener('themechange', applyColors);
  applyColors();

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), ndc = new THREE.Vector2(0, 0);
  let nx = 0, ny = 0, sx = 0, sy = 0, lastPulse = 5;
  addEventListener('pointermove', e => { ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); nx = ndc.x; ny = ndc.y; });
  addEventListener('pointerdown', e => {
    if (e.target.closest('a, button, input, select, textarea, canvas#stack, .panel, nav, summary')) return;
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) { U.uPulse.value.copy(hit); U.uPulseT.value = U.uTime.value; }
  });

  const clock = new THREE.Clock();
  let tp = 0;
  const riseAt = (x, z) => { const r = Math.min(1, Math.max(0, U.uRise.value * 2.2 - Math.hypot(x, z) * .02)); return Math.max(.001, r * r * (3 - 2 * r)); };
  (function loop() {
    requestAnimationFrame(loop);
    if (document.hidden || !S.bg) return;
    const t = clock.getElapsedTime();
    U.uTime.value = t;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    tp += (Math.min(1, scrollY / max) - tp) * .06;
    sx += (nx - sx) * .05; sy += (ny - sy) * .05;
    const p = camP.getPoint(tp), q = tgtP.getPoint(tp);
    camera.position.set(p.x + sx * 3, p.y + sy * 1.6, p.z);
    camera.lookAt(q);
    ray.setFromCamera(ndc, camera);
    if (ray.ray.intersectPlane(plane, hit)) U.uMouse.value.lerp(hit, .12);
    if (!reduced && U.uRise.value > .95 && t - lastPulse > 7) { lastPulse = t; U.uPulse.value.set(0, 0, 0); U.uPulseT.value = t; }
    cranes.forEach(c => {
      c.g.scale.y = riseAt(c.x, c.z);
      c.jib.rotation.y = c.ph + t * .16;
      c.hook.position.x = 6.5 + Math.sin(t * .5 + c.ph) * 2.6;
      c.hook.scale.y = .75 + .3 * Math.sin(t * .7 + c.ph * 2);
      c.hook.rotation.z = Math.sin(t * 1.3 + c.ph) * .07;
    });
    const rr = riseAt(0, 0);
    beams.forEach((b, k) => { b.position.y = 53 * rr; b.scale.setScalar(rr); b.rotation.y = t * .5 + k * Math.PI; b.rotation.z = Math.sin(t * .35 + k) * .1; });
    beamMat.opacity = .3 + .18 * Math.sin(t * 2.2);
    beacon.position.y = 54 * rr; beacon.material.size = .7 + .6 * Math.abs(Math.sin(t * 3));
    const dp = drones.geometry.attributes.position;
    for (let i = 0; i < DN; i++) {
      const r = 12 + (i % 6) * 5, sp2 = .25 + (i % 4) * .08, ph = i * 1.3;
      dp.array[i * 3] = Math.cos(t * sp2 + ph) * r;
      dp.array[i * 3 + 1] = (6 + (i % 5) * 4 + Math.sin(t * 2 + ph) * 1.2) * rr;
      dp.array[i * 3 + 2] = Math.sin(t * sp2 * 1.3 + ph) * r * .8;
    }
    dp.needsUpdate = true;
    grid.material.opacity = .11 + .05 * Math.sin(t * 1.2);
    camera.fov = 55 + Math.sin(t * .3) * 1.2; camera.updateProjectionMatrix();
    const a = pg.attributes.position;
    for (let i = 0; i < PN; i++) { let y = a.array[i * 3 + 1] + pSpd[i]; if (y > 42) y = 0; a.array[i * 3 + 1] = y; }
    a.needsUpdate = true;
    renderer.render(scene, camera);
  })();
  return city;
};
