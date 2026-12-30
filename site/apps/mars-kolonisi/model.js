/* Görev: Mars Kolonisi — 3B model (three.js r128, UMD). Birim: cm. */
window.Koloni3D = function (host, onPick) {
  const T = window.THREE;
  const B = MK.BOARD;
  const W = () => host.clientWidth || 600, H = () => host.clientHeight || 400;

  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new T.Scene();
  scene.background = new T.Color(0xe8b27a);
  scene.fog = new T.Fog(0xe8b27a, 90, 170);

  const cam = new T.PerspectiveCamera(42, W() / H(), 0.5, 400);
  const HOME = new T.Vector3(0, 40, 48);
  cam.position.copy(HOME);
  const ctl = new T.OrbitControls(cam, renderer.domElement);
  ctl.target.set(0, 0, 0);
  ctl.enableDamping = true;
  ctl.maxPolarAngle = Math.PI * 0.47;
  ctl.minDistance = 14; ctl.maxDistance = 110;
  ctl.enablePan = true;

  scene.add(new T.HemisphereLight(0xfff1e0, 0x7a3a1c, 0.75));
  const sun = new T.DirectionalLight(0xffffff, 0.85);
  sun.position.set(-25, 45, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  const sc = sun.shadow.camera; sc.left = -32; sc.right = 32; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120;
  scene.add(sun);

  const toon = c => new T.MeshToonMaterial({ color: c });
  const M = {
    ground: toon(0xc5562a), side: toon(0x7c2e14), rock: toon(0x8f3a1a), crater: toon(0xa8461f),
    lead: toon(0x6d727c), leadDark: toon(0x4a4f58), white: toon(0xf2ece4), metal: toon(0xb9c3cc),
    pipe: toon(0x9fb1bd), ring: toon(0x5d6a75), panel: toon(0x1d3f8f), leg: toon(0x444444),
    green: toon(0x3fa34d), water: toon(0x2c8fd6), yellow: toon(0xf2c230), red: toon(0xd8382a),
    wood: toon(0xd9b26f), dark: toon(0x2b2b33), suit: toon(0xffffff), visor: toon(0x1fb5c9),
    glass: new T.MeshPhongMaterial({ color: 0xbfeee6, transparent: true, opacity: 0.45, shininess: 80, depthWrite: false })
  };
  const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; };

  /* Taban ve zemin */
  const base = mesh(new T.BoxGeometry(B.w, 1.2, B.d), [M.side, M.side, M.ground, M.side, M.side, M.side], 0, -0.6, 0);
  base.castShadow = false;
  scene.add(base);
  const outside = new T.Mesh(new T.CircleGeometry(160, 48), toon(0xd9824e));
  outside.rotation.x = -Math.PI / 2; outside.position.y = -1.25; outside.receiveShadow = true;
  scene.add(outside);
  // kraterler ve taşlar (sabit tohum)
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  [[-2, -12, 1.6], [9, 13, 1.2], [-20, -13, 1], [21, -13, 1.3], [-4, 13.5, 0.9]].forEach(([x, z, r]) => {
    const c = mesh(new T.TorusGeometry(r, r * 0.28, 6, 18), M.crater, x, 0.05, z); c.rotation.x = Math.PI / 2; c.scale.z = 0.6; scene.add(c);
  });
  for (let i = 0; i < 16; i++) {
    const x = (rnd() - 0.5) * (B.w - 3), z = (rnd() - 0.5) * (B.d - 3), r = 0.25 + rnd() * 0.45;
    const s = mesh(new T.DodecahedronGeometry(r, 0), M.rock, x, r * 0.5, z); s.rotation.set(rnd() * 3, rnd() * 3, 0); s.userData.rock = 1; scene.add(s);
  }

  /* Ölçü çizgileri */
  const dimMat = new T.LineBasicMaterial({ color: 0x2b140c });
  const line = pts => new T.Line(new T.BufferGeometry().setFromPoints(pts.map(p => new T.Vector3(...p))), dimMat);
  scene.add(line([[-B.w / 2, 0.02, B.d / 2 + 1.6], [B.w / 2, 0.02, B.d / 2 + 1.6]]));
  scene.add(line([[B.w / 2 + 1.6, 0.02, -B.d / 2], [B.w / 2 + 1.6, 0.02, B.d / 2]]));

  /* Yapı kurucuları. d: ölçüler, o: seçenekler */
  const dome = (r, m) => mesh(new T.SphereGeometry(r, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), m);
  const grid = (r, color) => {
    const g = new T.WireframeGeometry(new T.SphereGeometry(r * 1.004, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2));
    return new T.LineSegments(g, new T.LineBasicMaterial({ color, transparent: true, opacity: 0.75 }));
  };
  const panelTex = (() => {
    const c = document.createElement('canvas'); c.width = 128; c.height = 96; const x = c.getContext('2d');
    x.fillStyle = '#1d3f8f'; x.fillRect(0, 0, 128, 96); x.strokeStyle = '#d7e3ff'; x.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 96); x.stroke(); }
    for (let j = 0; j <= 3; j++) { x.beginPath(); x.moveTo(0, j * 32); x.lineTo(128, j * 32); x.stroke(); }
    return new T.CanvasTexture(c);
  })();

  const BUILD = {
    santral(d, o) {
      const g = new T.Group(), ph = 3;
      g.add(mesh(new T.BoxGeometry(d.w, ph, d.d), M.lead, 0, ph / 2, 0));
      const r = d.dome / 2;
      { const c = dome(r, M.leadDark); c.position.y = ph; g.add(c); }
      const rim = mesh(new T.TorusGeometry(r, 0.35, 8, 32), M.metal, 0, ph, 0); rim.rotation.x = Math.PI / 2; g.add(rim);
      // çark (çizimdeki daire ve çizgiler)
      const wheel = new T.Group(); wheel.position.set(0, ph + r * 0.42, r * 0.86);
      const wr = r * 0.42;
      const wt = mesh(new T.TorusGeometry(wr, 0.28, 8, 28), M.yellow); wheel.add(wt);
      for (let i = 0; i < 6; i++) { const sp = mesh(new T.CylinderGeometry(0.16, 0.16, wr * 2, 6), M.yellow); sp.rotation.z = i * Math.PI / 6; wheel.add(sp); }
      wheel.userData.spin = 1; g.add(wheel);
      // merdiven
      const lad = new T.Group(); lad.position.set(-d.w / 2 + 2.5, 0, d.d / 2 + 0.4);
      [-0.9, 0.9].forEach(x => lad.add(mesh(new T.BoxGeometry(0.25, ph + 0.6, 0.25), M.wood, x, (ph + 0.6) / 2, 0)));
      for (let y = 0.6; y < ph; y += 0.7) lad.add(mesh(new T.BoxGeometry(1.8, 0.18, 0.2), M.wood, 0, y, 0));
      g.add(lad);
      g.userData.top = ph + r + 1;
      return g;
    },
    boru(d) {
      const g = new T.Group(), r = d.d / 2;
      const p = mesh(new T.CylinderGeometry(r, r, d.w, 24), M.pipe, 0, r, 0); p.rotation.z = Math.PI / 2; g.add(p);
      const n = Math.max(2, Math.round(d.w / 4.5));
      for (let i = 1; i < n; i++) { const t = mesh(new T.TorusGeometry(r + 0.12, 0.22, 8, 24), M.ring, -d.w / 2 + (d.w / n) * i, r, 0); t.rotation.y = Math.PI / 2; g.add(t); }
      g.userData.top = r * 2 + 1.5;
      return g;
    },
    gizem(d, o) {
      const g = new T.Group(), r = d.cap / 2;
      g.add(mesh(new T.CylinderGeometry(r, r, d.h, 28), M.white, 0, d.h / 2, 0));
      { const c = dome(r, M.metal); c.position.y = d.h; c.scale.y = 0.45; g.add(c); }
      [0.3, 0.7].forEach(f => { const t = mesh(new T.TorusGeometry(r + 0.05, 0.2, 6, 28), M.red, 0, d.h * f, 0); t.rotation.x = Math.PI / 2; g.add(t); });
      g.add(mesh(new T.BoxGeometry(1.8, 2.6, 0.3), M.dark, -r * 0.2, 1.3, r - 0.05));
      g.userData.top = d.h + r * 0.45 + 1.2;
      return g;
    },
    yasam(d) {
      const g = new T.Group(), r = d.cap / 2;
      g.add(dome(r, M.white));
      g.add(grid(r, 0x3d4652));
      const band = mesh(new T.TorusGeometry(r, 0.45, 8, 40), M.leadDark, 0, 0.2, 0); band.rotation.x = Math.PI / 2; g.add(band); // kurşun güçlendirme
      const door = new T.Group(); door.position.set(r - 0.4, 0, 0); door.rotation.y = Math.PI / 2;
      door.add(mesh(new T.BoxGeometry(2.6, 2.8, 2), M.metal, 0, 1.4, 0.6));
      door.add(mesh(new T.BoxGeometry(1.4, 2, 0.2), M.dark, 0, 1.1, 1.65));
      g.add(door);
      g.userData.top = r + 1.2;
      return g;
    },
    kutu(d) {
      const g = new T.Group();
      g.add(mesh(new T.BoxGeometry(d.w, 1.2, d.d), M.wood, 0, 0.6, 0));
      const nx = 4, nz = 2;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++)
        g.add(mesh(new T.CylinderGeometry(0.32, 0.32, 0.3, 12), M.green, -d.w / 2 + (i + 0.5) * d.w / nx, 1.3, -d.d / 2 + (j + 0.5) * d.d / nz));
      g.userData.top = 2.6;
      return g;
    },
    panel(d) {
      const g = new T.Group(), hgt = 3.2;
      [-d.w / 2 + 1, d.w / 2 - 1].forEach(x => g.add(mesh(new T.CylinderGeometry(0.2, 0.2, hgt, 8), M.leg, x, hgt / 2, 0)));
      const pm = new T.MeshToonMaterial({ map: panelTex });
      const p = mesh(new T.BoxGeometry(d.w, 0.3, d.d), [M.leg, M.leg, pm, M.leg, M.leg, M.leg], 0, hgt + 0.4, 0);
      p.rotation.x = -0.55; g.add(p);
      // çizimdeki ok
      const arrow = new T.Group(); arrow.position.set(0, 0.1, d.d / 2 + 1.2);
      const sh = mesh(new T.BoxGeometry(0.5, 0.15, 3), M.red, 0, 0, 0); arrow.add(sh);
      const hd = mesh(new T.ConeGeometry(0.9, 1.4, 3), M.red, 0, 0, 2); hd.rotation.x = Math.PI / 2; arrow.add(hd);
      g.add(arrow);
      g.userData.top = hgt + d.d / 2 + 1.2;
      return g;
    },
    sera(d) {
      const g = new T.Group(), r = d.cap / 2;
      for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = r * 0.55 * (i % 2 ? 1 : 0.5); g.add(mesh(new T.ConeGeometry(0.6, 1.8, 7), M.green, Math.cos(a) * rr, 0.9, Math.sin(a) * rr)); }
      const gl = dome(r, M.glass); gl.castShadow = false; g.add(gl);
      g.add(grid(r, 0x2f7d3a));
      g.userData.top = r + 1;
      return g;
    },
    su(d) {
      const g = new T.Group(), r = d.cap / 2;
      g.add(mesh(new T.CylinderGeometry(r, r, 3.5, 24), M.water, 0, 1.75, 0));
      { const c = dome(r, M.metal); c.position.y = 3.5; c.scale.y = 0.35; g.add(c); }
      const p = mesh(new T.CylinderGeometry(0.3, 0.3, 4, 8), M.metal, r + 1.5, 0.6, 0); p.rotation.z = Math.PI / 2; g.add(p);
      g.userData.top = 5.5;
      return g;
    },
    atik(d) {
      const g = new T.Group();
      g.add(mesh(new T.BoxGeometry(d.w, 2.4, d.d), M.white, 0, 1.2, 0));
      [M.green, M.yellow, M.water].forEach((m, i) => g.add(mesh(new T.BoxGeometry(d.w + 0.05, 0.35, d.d + 0.05), m, 0, 0.6 + i * 0.6, 0)));
      g.userData.top = 3.6;
      return g;
    },
    anten(d) {
      const g = new T.Group(), r = d.cap / 2;
      g.add(mesh(new T.CylinderGeometry(0.25, 0.4, 5, 8), M.metal, 0, 2.5, 0));
      const dish = mesh(new T.SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 3.2), M.white, 0, 5.4, 0);
      dish.rotation.x = Math.PI + 0.6; dish.scale.y = 0.6; g.add(dish);
      g.add(mesh(new T.SphereGeometry(0.35, 8, 6), M.red, 0, 5.2, -0.9));
      g.userData.top = 7.5;
      return g;
    },
    veri(d) {
      const g = new T.Group();
      g.add(mesh(new T.BoxGeometry(d.w, 2.6, d.d), M.dark, 0, 1.3, 0));
      for (let i = 0; i < 4; i++) { const b = mesh(new T.SphereGeometry(0.22, 6, 4), i % 2 ? M.visor : M.green, -d.w / 2 + 1 + i * (d.w - 2) / 3, 2, d.d / 2 + 0.05); b.userData.blink = i; g.add(b); }
      g.userData.top = 3.8;
      return g;
    },
    role() {
      const g = new T.Group(); g.position.y = 22;
      const body = new T.Group(); body.userData.orbit = 1;
      const sat = new T.Group(); sat.position.set(18, 0, 0);
      sat.add(mesh(new T.BoxGeometry(1.6, 1.6, 1.6), M.yellow));
      [-1, 1].forEach(s => sat.add(mesh(new T.BoxGeometry(0.1, 1.2, 3.2), M.panel, 0, 0, s * 2.5)));
      body.add(sat); g.add(body);
      g.userData.top = 2; g.userData.labelObj = sat;
      return g;
    },
    astro() {
      const g = new T.Group();
      g.add(mesh(new T.CylinderGeometry(0.32, 0.32, 1.1, 10), M.suit, 0, 0.75, 0));
      g.add(mesh(new T.SphereGeometry(0.36, 14, 10), M.suit, 0, 1.5, 0));
      g.add(mesh(new T.SphereGeometry(0.24, 12, 8), M.visor, 0, 1.52, 0.2));
      g.add(mesh(new T.BoxGeometry(0.5, 0.6, 0.25), M.metal, 0, 0.95, -0.35));
      g.userData.top = 2.4;
      return g;
    }
  };

  /* Etiketler */
  const labels = document.createElement('div');
  labels.className = 'lbls';
  host.appendChild(labels);
  const L = {};
  function label(id, text) {
    let e = L[id];
    if (!e) { e = L[id] = document.createElement('button'); e.type = 'button'; e.className = 'lbl'; e.onclick = () => onPick && onPick(id); labels.appendChild(e); }
    e.textContent = text;
    return e;
  }
  const dimA = document.createElement('div'); dimA.className = 'lbl dim'; dimA.textContent = '45 cm'; labels.appendChild(dimA);
  const dimB = document.createElement('div'); dimB.className = 'lbl dim'; dimB.textContent = '30 cm'; labels.appendChild(dimB);

  const groups = {};
  let cur = { show: {}, dims: {}, names: {}, focus: null, astro: true, labels: true };

  function apply(st) {
    const refocus = st.focus !== cur.focus;
    cur = st;
    Object.keys(groups).forEach(k => { const g = groups[k]; scene.remove(g); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); delete groups[k]; });
    for (const s of MK.STRUCTS.concat([{ id: 'astro', pos: [-5, 9.6] }])) {
      const vis = s.id === 'astro' ? st.astro : st.show[s.id];
      if (!vis) { if (L[s.id]) L[s.id].style.display = 'none'; continue; }
      const d = {}; (s.dims || []).forEach(x => d[x.k] = (st.dims[s.id] && st.dims[s.id][x.k]) || x.v);
      const g = BUILD[s.id](d, st);
      g.position.x = s.pos[0]; g.position.z = s.pos[1];
      g.userData.id = s.id;
      g.traverse(o => { o.userData.pick = s.id; });
      if (st.focus && st.focus !== s.id && s.id !== 'astro') g.traverse(o => { if (o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = Math.min(o.material.opacity, 0.28); } });
      scene.add(g); groups[s.id] = g;
      if (s.id !== 'astro') { const e = label(s.id, st.names[s.id] || s.name || 'Adı ne?'); e.style.display = st.labels ? '' : 'none'; e.classList.toggle('on', st.focus === s.id); e.classList.toggle('ask', !(st.names[s.id] || s.name)); }
    }
    if (refocus && st.focus && groups[st.focus]) flyTo(groups[st.focus]);
  }

  /* Kamera yumuşak geçiş */
  let fly = null;
  function flyTo(g) {
    const p = new T.Vector3(); g.getWorldPosition(p);
    if (g.userData.labelObj) g.userData.labelObj.getWorldPosition(p);
    const tgt = new T.Vector3(p.x, Math.min(p.y, 6), p.z);
    const off = new T.Vector3(0, 24, 30);
    fly = { t0: performance.now(), from: cam.position.clone(), to: tgt.clone().add(off), ft: ctl.target.clone(), tt: tgt };
  }
  function home() { fly = { t0: performance.now(), from: cam.position.clone(), to: HOME.clone(), ft: ctl.target.clone(), tt: new T.Vector3() }; }

  /* Dokunma ile seçim */
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    v2.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(v2, cam);
    const hit = ray.intersectObjects(Object.values(groups), true).find(h => h.object.userData.pick && h.object.userData.pick !== 'astro');
    if (hit && onPick) onPick(hit.object.userData.pick);
  });

  /* Döngü */
  const tmp = new T.Vector3();
  let running = true, last = performance.now();
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function place(el, v) {
    tmp.copy(v).project(cam);
    const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.1 && Math.abs(tmp.y) < 1.1;
    el.style.visibility = vis ? '' : 'hidden';
    el.style.transform = `translate(-50%,-100%) translate(${(tmp.x * 0.5 + 0.5) * W()}px,${(-tmp.y * 0.5 + 0.5) * H()}px)`;
  }
  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (fly) {
      const k = Math.min(1, (now - fly.t0) / 900), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      cam.position.lerpVectors(fly.from, fly.to, e); ctl.target.lerpVectors(fly.ft, fly.tt, e);
      if (k >= 1) fly = null;
    }
    ctl.update();
    if (!reduce) scene.traverse(o => {
      if (o.userData.spin) o.rotation.z += dt * 0.8;
      if (o.userData.orbit) o.rotation.y += dt * 0.25;
      if (o.userData.blink !== undefined) o.visible = Math.floor(now / 500 + o.userData.blink) % 2 === 0;
    });
    for (const id in groups) {
      const e = L[id]; if (!e || e.style.display === 'none') continue;
      const g = groups[id], p = new T.Vector3();
      (g.userData.labelObj || g).getWorldPosition(p);
      p.y += g.userData.labelObj ? 2 : g.userData.top;
      place(e, p);
    }
    place(dimA, new T.Vector3(0, 0.5, B.d / 2 + 3.2));
    place(dimB, new T.Vector3(B.w / 2 + 3.4, 0.5, 0));
    renderer.render(scene, cam);
  }
  requestAnimationFrame(tick);

  function resize() { cam.aspect = W() / H(); cam.updateProjectionMatrix(); renderer.setSize(W(), H()); }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) { const ro = new ResizeObserver(resize); ro.observe(host); }
  document.addEventListener('visibilitychange', () => { const was = running; running = !document.hidden; if (running && !was) { last = performance.now(); requestAnimationFrame(tick); } });

  return { apply, home, focus: id => groups[id] && flyTo(groups[id]), resize, scene, groups };
};
