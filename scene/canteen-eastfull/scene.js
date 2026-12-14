/* 东苑学生餐厅一层 —— 写实三维场景
   物理光照 / PBR 材质 / 环境贴图 / 程序化纹理 */
(function () {
  const P = window.PLAN;
  const Q = new URLSearchParams(location.search);
  const CUT = 2.85;
  const W = P.meta.envelope.w, D = P.meta.envelope.d;

  /* ================= 渲染器 ================= */
  const canvas = document.getElementById('c');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.74;
  renderer.physicallyCorrectLights = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe2e5e6);
  scene.fog = new THREE.Fog(0xe2e5e6, 240, 520);

  const camera = new THREE.PerspectiveCamera(36, 1, 0.08, 900);
  const CENTER = new THREE.Vector3(W / 2, 1.1, -D / 2);

  /* ================= 程序化纹理 ================= */
  function newCanvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function mkTex(cv, rx, ry, srgb) {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb !== false) t.encoding = THREE.sRGBEncoding;
    return t;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* 大块地砖（餐区） */
  function tileCanvas(base, grout, n, jitter) {
    const S = 1024, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.fillStyle = grout; g.fillRect(0, 0, S, S);
    const cell = S / n, pad = Math.max(1.5, cell * 0.012);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const c = new THREE.Color(base);
      const k = 1 + rnd(-jitter, jitter);
      c.multiplyScalar(k);
      g.fillStyle = '#' + c.getHexString();
      g.fillRect(i * cell + pad, j * cell + pad, cell - pad * 2, cell - pad * 2);
      // 石粒
      for (let s = 0; s < 90; s++) {
        const px = i * cell + pad + Math.random() * (cell - pad * 2);
        const py = j * cell + pad + Math.random() * (cell - pad * 2);
        const r = rnd(0.4, 1.5);
        g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.32)' : 'rgba(96,92,84,.18)';
        g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
      }
    }
    return cv;
  }
  /* 木纹（桌面） */
  function woodCanvas() {
    const S = 512, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.fillStyle = '#b98b58'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 260; i++) {
      const y = Math.random() * S;
      g.strokeStyle = `rgba(${90 + Math.random() * 60 | 0},${60 + Math.random() * 40 | 0},${34 + Math.random() * 26 | 0},${rnd(.06, .22)})`;
      g.lineWidth = rnd(0.6, 3.4);
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= S; x += 16) g.lineTo(x, y + Math.sin(x * 0.011 + i) * rnd(1, 5));
      g.stroke();
    }
    for (let i = 0; i < 5; i++) {
      const y = rnd(40, S - 40);
      g.strokeStyle = 'rgba(70,44,22,.30)'; g.lineWidth = rnd(2, 5);
      g.beginPath();
      for (let x = 0; x <= S; x += 8) g.lineTo(x, y + Math.sin(x * 0.006 + i * 2) * 7);
      g.stroke();
    }
    return cv;
  }
  /* 涂料墙 */
  function plasterCanvas(tint) {
    const S = 512, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.fillStyle = tint; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 24000; i++) {
      g.fillStyle = Math.random() < .5 ? 'rgba(255,255,255,.055)' : 'rgba(120,116,108,.05)';
      g.fillRect(Math.random() * S, Math.random() * S, rnd(1, 2.4), rnd(1, 2.4));
    }
    return cv;
  }
  /* 拉丝不锈钢 */
  function steelCanvas() {
    const S = 512, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.fillStyle = '#c8cbcd'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) {
      const y = Math.random() * S;
      g.strokeStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '130,136,140'},${rnd(.04, .16)})`;
      g.lineWidth = rnd(0.5, 1.6);
      g.beginPath(); g.moveTo(0, y); g.lineTo(S, y + rnd(-1, 1)); g.stroke();
    }
    return cv;
  }
  /* 室外铺装 */
  function pavingCanvas() {
    const S = 512, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.fillStyle = '#9a968d'; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = Math.random() < .5 ? 'rgba(200,197,190,.28)' : 'rgba(110,106,99,.22)';
      g.beginPath(); g.arc(Math.random() * S, Math.random() * S, rnd(.6, 2.6), 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(90,86,80,.35)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) {
      g.beginPath(); g.moveTo(i * S / 4, 0); g.lineTo(i * S / 4, S); g.stroke();
      g.beginPath(); g.moveTo(0, i * S / 4); g.lineTo(S, i * S / 4); g.stroke();
    }
    return cv;
  }

  /* ================= 环境贴图（天光） ================= */
  (function buildEnv() {
    const w = 1024, h = 512, cv = newCanvas(w, h), g = cv.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0.00, '#8fb4d8');
    grd.addColorStop(0.34, '#cfe0ef');
    grd.addColorStop(0.50, '#f6efe2');
    grd.addColorStop(0.58, '#d6cdbb');
    grd.addColorStop(1.00, '#8d8578');
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
    // 太阳
    const sx = w * 0.72, sy = h * 0.23;
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, 160);
    sg.addColorStop(0, 'rgba(255,251,238,1)');
    sg.addColorStop(0.25, 'rgba(255,246,226,.72)');
    sg.addColorStop(1, 'rgba(255,246,226,0)');
    g.fillStyle = sg; g.beginPath(); g.arc(sx, sy, 160, 0, 7); g.fill();
    // 云带
    for (let i = 0; i < 26; i++) {
      g.fillStyle = `rgba(255,255,255,${rnd(.04, .13)})`;
      g.beginPath();
      g.ellipse(Math.random() * w, rnd(h * .10, h * .40), rnd(60, 220), rnd(10, 34), 0, 0, 7);
      g.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.mapping = THREE.EquirectangularReflectionMapping;
    t.encoding = THREE.sRGBEncoding;
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    const rt = pmrem.fromEquirectangular(t);
    scene.environment = rt.texture;
    t.dispose(); pmrem.dispose();
  })();

  /* ================= 材质 ================= */
  const T = {
    floorDine: mkTex(tileCanvas('#b8ab92', '#7d7466', 3, 0.11), 76, 46),
    floorKit: mkTex(tileCanvas('#b6b8b7', '#8c8e8d', 5, 0.06), 110, 68),
    floorRooms: mkTex(tileCanvas('#c9c6be', '#9a978f', 4, 0.05), 58, 36),
    wood: mkTex(woodCanvas(), 1, 1),
    wall: mkTex(plasterCanvas('#efece5'), 5, 3),
    wallIn: mkTex(plasterCanvas('#e7e3da'), 5, 3),
    steel: mkTex(steelCanvas(), 3, 3),
    paving: mkTex(pavingCanvas(), 120, 120),
  };
  T.wood.rotation = Math.PI / 2;

  const M = {
    floor: new THREE.MeshStandardMaterial({ map: T.floorDine, roughness: 0.32, metalness: 0.0, envMapIntensity: 0.75 }),
    floorK: new THREE.MeshStandardMaterial({ map: T.floorKit, roughness: 0.42, metalness: 0.0, envMapIntensity: 0.7 }),
    floorR: new THREE.MeshStandardMaterial({ map: T.floorRooms, roughness: 0.5, metalness: 0 }),
    paving: new THREE.MeshStandardMaterial({ map: T.paving, color: 0xb5ae9f, roughness: 0.9, metalness: 0 }),
    wall: new THREE.MeshStandardMaterial({ map: T.wall, color: 0xcdc5b3, roughness: 0.9, metalness: 0 }),
    wallIn: new THREE.MeshStandardMaterial({ map: T.wallIn, color: 0xc8c0ae, roughness: 0.93, metalness: 0 }),
    cut: new THREE.MeshStandardMaterial({ color: 0x8d8574, roughness: 0.88 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdce8ec, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.085,
      envMapIntensity: 0.5, clearcoat: 0.5, clearcoatRoughness: 0.06, side: THREE.DoubleSide
    }),
    steel: new THREE.MeshStandardMaterial({ map: T.steel, color: 0xd9dcde, roughness: 0.26, metalness: 0.92, envMapIntensity: 1.1 }),
    steelDark: new THREE.MeshStandardMaterial({ color: 0x5a5f63, roughness: 0.35, metalness: 0.85 }),
    body: new THREE.MeshStandardMaterial({ color: 0xded7c8, roughness: 0.55, metalness: 0.03 }),
    bodyAlt: new THREE.MeshStandardMaterial({ color: 0xdcd5c6, roughness: 0.6, metalness: 0.02 }),
    wood: new THREE.MeshStandardMaterial({ map: T.wood, color: 0xcaa87e, roughness: 0.44, metalness: 0.02, envMapIntensity: 0.6 }),
    chair: new THREE.MeshStandardMaterial({ color: 0xcfc8b7, roughness: 0.62, metalness: 0.02 }),
    chairMetal: new THREE.MeshStandardMaterial({ color: 0x9aa0a4, roughness: 0.3, metalness: 0.9 }),
    column: new THREE.MeshStandardMaterial({ color: 0xded8cc, roughness: 0.85 }),
    stair: new THREE.MeshStandardMaterial({ color: 0xc2bcae, roughness: 0.72 }),
    ledBoard: new THREE.MeshStandardMaterial({ color: 0xfdfcfa, emissive: 0xfff4e0, emissiveIntensity: 0.6, roughness: 0.5 }),
    lightPanel: new THREE.MeshStandardMaterial({ color: 0xf7f5ef, emissive: 0xfff8ea, emissiveIntensity: 0.9, roughness: 0.7 }),
  };
  const fasciaMats = [];

  /* ================= 几何工具 ================= */
  function mergeGeos(list) {
    const geos = list.map(g => (g.index ? g.toNonIndexed() : g));
    const out = new THREE.BufferGeometry();
    ['position', 'normal', 'uv'].forEach(name => {
      const arrs = geos.map(g => g.attributes[name]).filter(Boolean);
      if (!arrs.length) return;
      const total = arrs.reduce((s, x) => s + x.array.length, 0);
      const buf = new Float32Array(total);
      let off = 0;
      arrs.forEach(x => { buf.set(x.array, off); off += x.array.length; });
      out.setAttribute(name, new THREE.BufferAttribute(buf, arrs[0].itemSize));
    });
    return out;
  }
  const PZ = y => -y;
  const root = new THREE.Group();
  scene.add(root);

  function mesh(geo, mat, x, y, z) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m); return m;
  }
  function box(w, h, d, mat, x, y, z) { return mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z); }
  function rectBox(x0, y0, x1, y1, z0, z1, mat) {
    return box(Math.abs(x1 - x0), Math.abs(z1 - z0), Math.abs(y1 - y0), mat,
      (x0 + x1) / 2, (z0 + z1) / 2, PZ((y0 + y1) / 2));
  }
  // 墙体（顶面用剖切色）
  const wallMatsCache = new Map();
  function wallBox(w, h, d, mat, x, y, z) {
    let set = wallMatsCache.get(mat);
    if (!set) { set = [mat, mat, M.cut, mat, mat, mat]; wallMatsCache.set(mat, set); }
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), set);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    root.add(m); return m;
  }

  /* ================= 地坪与场地 ================= */
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x8b9673, roughness: 0.97, metalness: 0 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(620, 620), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(W / 2, -0.34, -D / 2);
  ground.receiveShadow = true;
  scene.add(ground);
  rectBox(-0.9, -0.9, W + 0.9, D + 0.9, -0.33, -0.30, new THREE.MeshStandardMaterial({ color: 0xbdb6a8, roughness: 0.9 }));
  rectBox(0, 0, W, D, -0.30, 0, M.floor);
  // 后厨 / 辅助用房地面
  rectBox(0, 32.4, 48.1, D, 0, 0.011, M.floorK);
  rectBox(48.1, 28.6, 61.59, D, 0, 0.011, M.floorK);
  rectBox(0, 0, 9.6, 9.2, 0, 0.011, M.floorK);
  // 入口平台 + 台阶
  rectBox(25.5, -2.6, 39.6, 0, -0.32, -0.06, M.paving);
  for (let i = 0; i < 3; i++) rectBox(25.5, -3.5 + i * 0.32, 39.6, -2.6 + i * 0.32, -0.33, -0.06 - i * 0.09, M.stair);

  /* ================= 场地环境 ================= */
  (function site() {
    // 草坪
    // 入口广场 + 南侧步道
    const pv = T.paving.clone(); pv.needsUpdate = true; pv.repeat.set(7, 7);
    const plaza = new THREE.MeshStandardMaterial({ map: pv, color: 0xd9d3c7, roughness: 0.88 });
    rectBox(20.5, -9.5, 44.5, 0, -0.327, -0.315, plaza);
    // 路缘石
    rectBox(20.2, -9.8, 44.8, -9.5, -0.327, -0.30, new THREE.MeshStandardMaterial({ color: 0xb9b3a6, roughness: 0.85 }));

    // 行道树（两个 InstancedMesh：树干 + 树冠）
    const spots = [];
    [9, 17, 25, 49, 56].forEach(x => spots.push([x, -12.5]));
    [12, 20, 28, 36, 44, 52].forEach(y => spots.push([-9.5, y]));
    [68.5, 71].forEach((x, i) => spots.push([x, 8 + i * 18]));
    [10, 22, 34].forEach(y => spots.push([10, y + 42]));

    const trunkGeo = new THREE.CylinderGeometry(0.11, 0.16, 2.4, 8).translate(0, 1.2, 0);
    const crownGeo = new THREE.IcosahedronGeometry(1.0, 1);
    crownGeo.scale(1, 0.92, 1);
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x5d4a36, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x4e6b3f, roughness: 0.9, flatShading: true });
    const tM = new THREE.InstancedMesh(trunkGeo, barkMat, spots.length);
    const cM = new THREE.InstancedMesh(crownGeo, leafMat, spots.length * 2);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
    spots.forEach(([x, y], i) => {
      const h = 1.0 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 0.5;
      v.set(x, 0, PZ(y)); s3.set(1, h, 1);
      m4.compose(v, q, s3); tM.setMatrixAt(i, m4);
      const ch = 2.5 + ((Math.sin(i * 7.13) * 43758.5453) % 1 + 1) % 1 * 0.8;
      v.set(x, ch + 0.9, PZ(y)); s3.set(1.85, 1.55, 1.85);
      m4.compose(v, q, s3); cM.setMatrixAt(i * 2, m4);
      v.set(x + 0.6, ch + 2.0, PZ(y - 0.5)); s3.set(1.3, 1.1, 1.3);
      m4.compose(v, q, s3); cM.setMatrixAt(i * 2 + 1, m4);
    });
    tM.castShadow = cM.castShadow = true;
    tM.receiveShadow = cM.receiveShadow = true;
    tM.frustumCulled = cM.frustumCulled = false;
    scene.add(tM, cM);
  })();

  /* ================= 外墙（带形窗） ================= */
  function wallRun(axis, fixed, a, b, thickness) {
    const L = Math.abs(b - a), s = Math.min(a, b);
    const H1 = 0.92, H2 = 2.52;
    const put = (u0, u1, z0, z1, mat, isGlass) => {
      const hh = z1 - z0, zc = (z0 + z1) / 2;
      if (isGlass) {
        if (axis === 'x') box(u1 - u0, hh, 0.045, mat, (u0 + u1) / 2, zc, PZ(fixed));
        else box(0.045, hh, u1 - u0, mat, fixed, zc, PZ((u0 + u1) / 2));
        // 窗框
        if (axis === 'x') {
          box(u1 - u0, 0.06, 0.10, M.steelDark, (u0 + u1) / 2, H1 + 0.02, PZ(fixed));
          box(u1 - u0, 0.06, 0.10, M.steelDark, (u0 + u1) / 2, H2 - 0.02, PZ(fixed));
        } else {
          box(0.10, 0.06, u1 - u0, M.steelDark, fixed, H1 + 0.02, PZ((u0 + u1) / 2));
          box(0.10, 0.06, u1 - u0, M.steelDark, fixed, H2 - 0.02, PZ((u0 + u1) / 2));
        }
        return;
      }
      if (axis === 'x') wallBox(u1 - u0, hh, thickness, mat, (u0 + u1) / 2, zc, PZ(fixed));
      else wallBox(thickness, hh, u1 - u0, mat, fixed, zc, PZ((u0 + u1) / 2));
    };
    put(s, s + L, 0, H1, M.wall, false);
    put(s, s + L, H1, H2, M.glass, true);
    put(s, s + L, H2, CUT, M.wall, false);
    // 竖向窗棂
    const n = Math.max(1, Math.round(L / 1.8));
    for (let i = 1; i < n; i++) {
      const u = s + L * i / n;
      if (axis === 'x') box(0.055, H2 - H1, 0.085, M.steelDark, u, (H1 + H2) / 2, PZ(fixed));
      else box(0.085, H2 - H1, 0.055, M.steelDark, fixed, (H1 + H2) / 2, PZ(u));
    }
  }
  const GT = 0.30;
  [[0, 25.5], [39.6, W]].forEach(([a, b]) => wallRun('x', 0, a, b, GT));
  wallRun('x', D, 0, W, GT);
  [[0, 15.6], [19.6, D]].forEach(([a, b]) => wallRun('y', 0, a, b, GT));
  [[0, 16.4], [19.4, D]].forEach(([a, b]) => wallRun('y', W, a, b, GT));

  /* ================= 内墙 ================= */
  P.walls.forEach(w => {
    if (w.t > 0.25) return;
    const h = Math.min(w.h, CUT);
    if (Math.abs(w.x0 - w.x1) < 1e-6) {
      wallBox(w.t, h, Math.abs(w.y1 - w.y0), M.wallIn, w.x0, h / 2, PZ((w.y0 + w.y1) / 2));
    } else {
      wallBox(Math.abs(w.x1 - w.x0), h, w.t, M.wallIn, (w.x0 + w.x1) / 2, h / 2, PZ(w.y0));
    }
  });

  /* ================= 结构柱 ================= */
  (function columns() {
    const xs = [7.9, 15.8, 23.7, 31.6, 39.5, 47.4];
    const ys = [7.9, 15.8, 23.7, 31.6];
    const boxes = P.shops.concat([P.kiosk]);
    const inside = (x, y) => boxes.some(b => x > b.x0 - .6 && x < b.x1 + .6 && y > b.y0 - .6 && y < b.y1 + .6);
    xs.forEach(x => ys.forEach(y => {
      if (inside(x, y)) return;
      box(0.55, CUT, 0.55, M.column, x, CUT / 2, PZ(y));
    }));
  })();

  /* ================= 招牌贴图 ================= */
  function signTexture(name, code) {
    const w = 1024, h = 256, cv = newCanvas(w, h), g = cv.getContext('2d');
    g.fillStyle = '#8f2b21'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, 'rgba(255,255,255,.16)');
    gr.addColorStop(.55, 'rgba(255,255,255,0)');
    gr.addColorStop(1, 'rgba(0,0,0,.18)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    let fs = 100;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    do { g.font = '700 ' + fs + 'px "PingFang SC","Microsoft YaHei",sans-serif'; fs -= 3; }
    while (g.measureText(name).width > w - 110 && fs > 40);
    fs += 3;
    g.font = '700 ' + fs + 'px "PingFang SC","Microsoft YaHei",sans-serif';
    g.fillStyle = '#fffdf6';
    g.shadowColor = 'rgba(255,240,220,.55)'; g.shadowBlur = 18;
    g.fillText(name, w / 2, h * 0.44);
    g.shadowBlur = 0;
    g.font = '400 26px ui-monospace,Consolas,monospace';
    g.fillStyle = 'rgba(255,251,244,.6)';
    g.fillText(code, w / 2, h * 0.80);
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  /* ================= 菜单灯箱贴图 ================= */
  function menuTexture(s, items) {
    const w = 900, h = 270, cv = newCanvas(w, h), g = cv.getContext('2d');
    g.fillStyle = '#22262c'; g.fillRect(0, 0, w, h);
    const gl = g.createLinearGradient(0, 0, 0, h);
    gl.addColorStop(0, 'rgba(255,255,255,.07)');
    gl.addColorStop(1, 'rgba(0,0,0,.22)');
    g.fillStyle = gl; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8f2b21'; g.fillRect(0, 0, w, 7);
    g.textBaseline = 'middle';
    const rows = items.slice(0, 4), n = Math.max(1, rows.length);
    const top = 52, bot = h - 24;
    rows.forEach((it, i) => {
      const y = top + (bot - top) * (i + 0.5) / n;
      let fs = 33;
      g.font = '500 ' + fs + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      while (g.measureText(it[0]).width > w * 0.60 && fs > 15) {
        fs -= 1;
        g.font = '500 ' + fs + 'px "PingFang SC","Microsoft YaHei",sans-serif';
      }
      g.textAlign = 'left'; g.fillStyle = '#f3efe6';
      g.fillText(it[0], 34, y);
      const tw = g.measureText(it[0]).width;
      g.strokeStyle = 'rgba(243,239,230,.26)'; g.lineWidth = 1;
      g.setLineDash([2, 4]);
      g.beginPath(); g.moveTo(34 + tw + 14, y + 2); g.lineTo(w - 118, y + 2); g.stroke();
      g.setLineDash([]);
      g.textAlign = 'right'; g.fillStyle = '#f0c98a';
      g.font = '400 27px ui-monospace,Consolas,monospace';
      g.fillText('¥' + it[1], w - 32, y);
      g.textAlign = 'left';
    });
    // 角标
    g.font = '400 17px ui-monospace,Consolas,monospace';
    g.fillStyle = 'rgba(243,239,230,.45)';
    g.textAlign = 'right';
    g.fillText(s.code, w - 30, 30);
    const t = new THREE.CanvasTexture(cv);
    t.encoding = THREE.sRGBEncoding;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  /* ================= 档口 ================= */
  const shopMeshes = [];
  function buildShop(s, idx) {
    const x0 = s.x0, y0 = s.y0, x1 = s.x1, y1 = s.y1, f = s.face;
    const g = new THREE.Group(); root.add(g);
    const CH = 0.94, CT = 0.70;
    const FZ0 = 2.14, FZ1 = 2.90;
    let cx0, cy0, cx1, cy1, fx0, fy0, fx1, fy1;
    if (f === 'S') {
      cx0 = x0 + .05; cx1 = x1 - .05; cy0 = y0; cy1 = y0 + CT;
      fx0 = x0 + .06; fx1 = x1 - .06; fy0 = y0 - .13; fy1 = y0 + .05;
    } else if (f === 'N') {
      cx0 = x0 + .05; cx1 = x1 - .05; cy0 = y1 - CT; cy1 = y1;
      fx0 = x0 + .06; fx1 = x1 - .06; fy0 = y1 - .05; fy1 = y1 + .13;
    } else if (f === 'W') {
      cx0 = x0; cx1 = x0 + CT; cy0 = y0 + .05; cy1 = y1 - .05;
      fx0 = x0 - .13; fx1 = x0 + .05; fy0 = y0 + .06; fy1 = y1 - .06;
    } else {
      cx0 = x1 - CT; cx1 = x1; cy0 = y0 + .05; cy1 = y1 - .05;
      fx0 = x1 - .05; fx1 = x1 + .13; fy0 = y0 + .06; fy1 = y1 - .06;
    }
    const mk = (a, b, c, d, z0, z1, mat) => {
      const m = wallBox(Math.abs(c - a), Math.abs(z1 - z0), Math.abs(d - b), mat,
        (a + c) / 2, (z0 + z1) / 2, PZ((b + d) / 2));
      g.add(m); return m;
    };
    // 柜体 + 不锈钢台面 + 前挡板
    mk(cx0, cy0, cx1, cy1, 0, CH - 0.05, M.body);
    // 立面细节：踢脚 + 台面下阴影缝（给近景一点构造感）
    const TH2 = 0.012, along0 = (f === 'S' || f === 'N');
    if (along0) {
      const fy = (f === 'S') ? cy0 - TH2 / 2 : cy1 + TH2 / 2;
      box(cx1 - cx0, 0.10, TH2, M.steelDark, (cx0 + cx1) / 2, 0.05, PZ(fy));
      box(cx1 - cx0, 0.035, TH2, M.steelDark, (cx0 + cx1) / 2, CH - 0.11, PZ(fy));
    } else {
      const fx = (f === 'W') ? cx0 - TH2 / 2 : cx1 + TH2 / 2;
      box(TH2, 0.10, cy1 - cy0, M.steelDark, fx, 0.05, PZ((cy0 + cy1) / 2));
      box(TH2, 0.035, cy1 - cy0, M.steelDark, fx, CH - 0.11, PZ((cy0 + cy1) / 2));
    }
    mk(cx0 - .02, cy0 - .02, cx1 + .02, cy1 + .02, CH - 0.05, CH, M.steel);
    mk(cx0 + .04, cy0 + .02, cx1 - .04, cy1 - .02, CH, CH + 0.14, M.steel);   // 挡水/前板

    // 保温餐盆（不锈钢浅盘）
    const along = (f === 'S' || f === 'N');
    const n = Math.max(2, Math.min(4, Math.round((along ? (cx1 - cx0) : (cy1 - cy0)) / 1.15)));
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n;
      if (along) {
        const a = cx0 + (cx1 - cx0) * t0 + .07, b = cx0 + (cx1 - cx0) * t1 - .07;
        const d0 = (f === 'S') ? cy1 - .44 : cy0 + .08;
        rectBox(a, d0, b, d0 + .36, CH + 0.145, CH + 0.155, M.steel);
      } else {
        const a = cy0 + (cy1 - cy0) * t0 + .07, b = cy0 + (cy1 - cy0) * t1 - .07;
        const d0 = (f === 'W') ? cx1 - .44 : cx0 + .08;
        rectBox(d0, a, d0 + .36, b, CH + 0.145, CH + 0.155, M.steel);
      }
    }

    // 防溅玻璃（售卖面上方）
    const GH0 = CH + 0.18, GH1 = CH + 0.62;
    let guard;
    if (along) {
      const a = (f === 'S') ? cy0 + CT - .06 : cy0 + .06;
      guard = new THREE.Mesh(new THREE.BoxGeometry(cx1 - cx0 - .10, GH1 - GH0, 0.012), M.glass);
      guard.position.set((cx0 + cx1) / 2, (GH0 + GH1) / 2, PZ(a));
    } else {
      const a = (f === 'W') ? cx0 + CT - .06 : cx0 + .06;
      guard = new THREE.Mesh(new THREE.BoxGeometry(0.012, GH1 - GH0, cy1 - cy0 - .10), M.glass);
      guard.position.set(a, (GH0 + GH1) / 2, PZ((cy0 + cy1) / 2));
    }
    guard.castShadow = false; guard.receiveShadow = false;
    g.add(guard);

    // 招牌灯箱：外壳 + 发光面
    const fasciaMat = new THREE.MeshStandardMaterial({ color: 0x8f2b21, roughness: 0.6, metalness: 0.05 });
    fasciaMats.push(fasciaMat);
    mk(fx0, fy0, fx1, fy1, FZ0, FZ1, fasciaMat);
    const tex = signTexture(s.name, s.code);
    const signMat = new THREE.MeshStandardMaterial({
      map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.42,
      roughness: 0.64, metalness: 0
    });
    const YH = (FZ0 + FZ1) / 2;
    let plane, ry;
    if (along) {
      const w = (fx1 - fx0) - .10;
      plane = new THREE.Mesh(new THREE.PlaneGeometry(w, (FZ1 - FZ0) * 0.82), signMat);
      // +z 为南。S 面朝南（+z，位于 PZ(fy0) 一侧）；N 面朝北（-z，位于 PZ(fy1) 一侧）
      plane.position.set((fx0 + fx1) / 2, YH, f === 'S' ? PZ(fy0) + .010 : PZ(fy1) - .010);
      ry = f === 'S' ? 0 : Math.PI;
    } else {
      const w = (fy1 - fy0) - .10;
      plane = new THREE.Mesh(new THREE.PlaneGeometry(w, (FZ1 - FZ0) * 0.82), signMat);
      plane.position.set(f === 'W' ? fx0 - .008 : fx1 + .008, YH, PZ((fy0 + fy1) / 2));
      ry = f === 'W' ? -Math.PI / 2 : Math.PI / 2;
    }
    plane.rotation.y = ry;
    plane.userData.shop = idx;
    g.add(plane);

    // 侧隔板（到顶，剖切）
    const TH = 0.08;
    if (along) {
      mk(x0, y0, x0 + TH, y1, 0, CUT, M.wallIn);
      mk(x1 - TH, y0, x1, y1, 0, CUT, M.wallIn);
    } else {
      mk(x0, y0, x1, y0 + TH, 0, CUT, M.wallIn);
      mk(x0, y1 - TH, x1, y1, 0, CUT, M.wallIn);
    }
    // 后墙灯带
    const bz = (f === 'S') ? y1 - .12 : (f === 'N') ? y0 + .12 : (f === 'W') ? x1 - .12 : x0 + .12;
    if (along) box(Math.max(0.4, (x1 - x0) - .5), 0.05, 0.07, M.lightPanel, (x0 + x1) / 2, 2.02, PZ(bz));
    else box(0.07, 0.05, Math.max(0.4, (y1 - y0) - .5), M.lightPanel, bz, 2.02, PZ((y0 + y1) / 2));

    // —— 档口内部：后场操作台 / 菜单灯箱 / 收银屏 ——
    const backMax = (f === 'S' || f === 'W');   // 后墙在坐标较大一侧
    if (along) {
      const ya = backMax ? y1 - 0.66 : y0 + 0.14;
      const yb = backMax ? y1 - 0.14 : y0 + 0.66;
      rectBox(x0 + 0.35, ya, x1 - 0.35, yb, 0, 0.84, M.steel);
      rectBox(x0 + 0.35, ya, x1 - 0.35, yb, 0.84, 0.87, M.steelDark);
      // 台面上的储物筐 / 盆
      rectBox(x0 + 0.45, (ya + yb) / 2 - 0.16, x0 + 0.95, (ya + yb) / 2 + 0.16, 0.87, 1.02, M.bodyAlt);
    } else {
      const xa = backMax ? x1 - 0.66 : x0 + 0.14;
      const xb = backMax ? x1 - 0.14 : x0 + 0.66;
      rectBox(xa, y0 + 0.35, xb, y1 - 0.35, 0, 0.84, M.steel);
      rectBox(xa, y0 + 0.35, xb, y1 - 0.35, 0.84, 0.87, M.steelDark);
      rectBox(xa + 0.16, y0 + 0.45, xb - 0.16, y0 + 0.95, 0.87, 1.02, M.bodyAlt);
    }

    // 菜单灯箱（数据来自 menu.json）
    const items = (window.MENU || {})[s.code] || [];
    const long = along ? (x1 - x0) : (y1 - y0);
    const BW = Math.min(2.15, long - 0.55), BH = BW * 0.30;
    if (BW > 0.5 && items.length) {
      const mTex = menuTexture(s, items);
      const mMat = new THREE.MeshStandardMaterial({
        map: mTex, emissiveMap: mTex, emissive: 0xffffff, emissiveIntensity: 0.55,
        roughness: 0.42, metalness: 0
      });
      const bd = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), mMat);
      if (along) {
        bd.position.set((x0 + x1) / 2, 1.70, backMax ? PZ(y1 - 0.14) : PZ(y0 + 0.14));
        bd.rotation.y = backMax ? 0 : Math.PI;
      } else {
        bd.position.set(backMax ? x1 - 0.14 : x0 + 0.14, 1.70, PZ((y0 + y1) / 2));
        bd.rotation.y = backMax ? -Math.PI / 2 : Math.PI / 2;
      }
      g.add(bd);
      // 收银屏
      if (along) {
        rectBox(x1 - 0.72, (backMax ? cy1 - 0.34 : cy0 + 0.04), x1 - 0.52, (backMax ? cy1 - 0.14 : cy0 + 0.24), CH + 0.15, CH + 0.42, M.steelDark);
      } else {
        rectBox(x0 + 0.14, y1 - 0.62, x0 + 0.44, y1 - 0.42, CH + 0.15, CH + 0.42, M.steelDark);
      }
    }

    shopMeshes.push({ idx, obj: plane, grp: g, fascia: null, fasciaMat });
  }
  P.shops.concat([P.kiosk]).forEach(buildShop);

  /* ================= 后厨设备 ================= */
  const EQ = [
    [1.4, 33.0, 6.4, 34.2, 1.0], [1.4, 35.4, 9.0, 36.4, 1.1],
    [11.8, 35.6, 16.2, 36.8, 0.95], [21.2, 33.0, 26.6, 34.0, 0.95],
    [28.2, 33.0, 31.6, 34.0, 0.95], [44.2, 35.6, 47.6, 36.6, 0.95],
    [51.2, 29.4, 53.2, 31.2, 1.7], [51.2, 35.0, 55.2, 36.4, 1.9],
    [56.8, 9.0, 58.6, 11.0, 1.2],
  ];
  EQ.forEach(([a, b, c, d, h]) => {
    rectBox(a, b, c, d, 0, Math.min(h, CUT), M.steel);
    rectBox(a + .02, b + .02, c - .02, d - .02, Math.min(h, CUT), Math.min(h + .03, CUT), M.steelDark);
  });

  /* ================= 楼梯 ================= */
  P.stairs.forEach(st => {
    const n = 12, dy = (st.y1 - st.y0) / n;
    for (let i = 0; i < n; i++) {
      const h = Math.min(0.163 * (i + 1), CUT);
      rectBox(st.x0 + .12, st.y0 + i * dy, st.x1 - .12, st.y0 + (i + 1) * dy, 0, h, M.stair);
    }
  });

  /* ================= 接触阴影（接地感） ================= */
  let contactMesh = null;
  function buildContact(list) {
    const S = 256, cv = newCanvas(S, S), g = cv.getContext('2d');
    // 正片叠底贴花：白=不变，暗=压暗地面。这样不依赖 alpha 通道
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0.00, '#2f291f');
    gr.addColorStop(0.38, '#6d6555');
    gr.addColorStop(0.70, '#c3bcae');
    gr.addColorStop(1.00, '#ffffff');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(cv);
    const mat = new THREE.MeshBasicMaterial({
      map: t, transparent: true, opacity: 1,
      depthWrite: false, blending: THREE.MultiplyBlending
    });
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    const im = new THREE.InstancedMesh(geo, mat, list.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
      v = new THREE.Vector3(), sc = new THREE.Vector3();
    list.forEach(([x, y, sx, sz], i) => {
      v.set(x, 0.03, PZ(y)); sc.set(sx, 1, sz);
      m4.compose(v, q, sc); im.setMatrixAt(i, m4);
    });
    im.renderOrder = 2;
    im.frustumCulled = false;    // 实例散布范围远大于单个几何体，关闭视锥剔除
    im.userData.noBake = true;   // 接触阴影不参与 .glb 导出
    root.add(im);
    contactMesh = im;
  }

  /* ================= 桌椅 ================= */
  (function furniture() {
    // 椅子：座面 + 靠背 + 四腿
    const parts = [];
    parts.push(new THREE.BoxGeometry(0.44, 0.034, 0.44).translate(0, 0.445, 0));
    const bk = new THREE.BoxGeometry(0.44, 0.26, 0.028);
    bk.rotateX(-0.13);
    bk.translate(0, 0.585, -0.205);
    parts.push(bk);
    [[-0.185, -0.185], [0.185, -0.185], [-0.185, 0.185], [0.185, 0.185]].forEach(([lx, lz]) => {
      parts.push(new THREE.CylinderGeometry(0.019, 0.016, 0.43, 10).translate(lx, 0.215, lz));
    });
    const chairGeo = mergeGeos(parts);

    // 桌子：木面 + 边框 + 四腿
    const tp = [];
    tp.push(new THREE.BoxGeometry(1.18, 0.042, 0.74).translate(0, 0.745, 0));
    tp.push(new THREE.BoxGeometry(1.06, 0.035, 0.62).translate(0, 0.712, 0));
    [[-0.50, -0.29], [0.50, -0.29], [-0.50, 0.29], [0.50, 0.29]].forEach(([lx, lz]) => {
      tp.push(new THREE.BoxGeometry(0.045, 0.71, 0.045).translate(lx, 0.356, lz));
    });
    const tableGeo = mergeGeos(tp);

    const tables = [], chairs = [], props = [];
    // 稳定伪随机（同一次加载结果一致，但打破完美阵列）
    const h1 = (a, b) => {
      const t = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
      return t - Math.floor(t);
    };
    P.seats.forEach((z, zi) => {
      const nx = Math.max(2, Math.round((z.x1 - z.x0) / 1.95));
      const ny = Math.max(2, Math.round((z.y1 - z.y0) / 2.05));
      const dx = (z.x1 - z.x0) / nx, dy = (z.y1 - z.y0) / ny;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const cx = z.x0 + dx * (i + .5), cy = z.y0 + dy * (j + .5);
        // 轻微偏摆 ±4.5°，并让整排有 1~2cm 的错位：真实餐厅不会是完美网格
        const rot = ((i * 3 + j) % 4) * (Math.PI / 2)
          + (h1(i + zi * 7, j) - .5) * 0.16;
        const jx = (h1(i * 3.1, j + zi) - .5) * 0.05;
        const jy = (h1(i + zi, j * 2.7) - .5) * 0.05;
        tables.push([cx + jx, cy + jy, rot]);
        const halfW = 0.59, halfD = 0.37;
        [[0, -halfD - 0.26, 0], [0, halfD + 0.26, Math.PI],
         [-halfW - 0.26, 0, Math.PI / 2], [halfW + 0.26, 0, -Math.PI / 2]].forEach(([ox, oy, ry], k) => {
          // 椅子：部分拉出、部分推进，加一点斜放
          const out = 0.34 + (h1(i * 5 + k, j * 3 + zi) - .5) * 0.20;
          const skew = (h1(i * 2.2 + k, j * 4.4 + zi) - .5) * 0.42;
          const ux = ox === 0 ? 0 : Math.sign(ox), uy = oy === 0 ? 0 : Math.sign(oy);
          chairs.push([
            cx + jx + ux * (out + halfW),
            cy + jy + uy * (out + halfD),
            ry + rot + skew
          ]);
        });
        // 桌面餐盘 / 托盘
        if (h1(i * 7.7 + zi, j * 1.9) > 0.34) {
          props.push([cx + jx + (h1(i, j) - .5) * 0.34, cy + jy + (h1(j, i) - .5) * 0.26, rot + (h1(i, j * 3) - .5) * 1.2]);
        }
      }
    });

    buildContact(tables.map(([x, y]) => [x, y, 1.52, 1.12]));
    const tMesh = new THREE.InstancedMesh(tableGeo, M.wood, tables.length);
    const cMesh = new THREE.InstancedMesh(chairGeo, M.chair, chairs.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(),
      v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), e = new THREE.Euler();
    tables.forEach(([x, y, rot], i) => {
      e.set(0, rot, 0); q.setFromEuler(e);
      v.set(x, 0, PZ(y));
      m4.compose(v, q, sc); tMesh.setMatrixAt(i, m4);
    });
    chairs.forEach(([x, y, rot], i) => {
      e.set(0, rot, 0); q.setFromEuler(e);
      v.set(x, 0, PZ(y));
      m4.compose(v, q, sc); cMesh.setMatrixAt(i, m4);
    });
    tMesh.castShadow = tMesh.receiveShadow = true;
    cMesh.castShadow = cMesh.receiveShadow = true;
    tMesh.frustumCulled = false; cMesh.frustumCulled = false;
    root.add(tMesh, cMesh);

    // 桌面餐具（托盘 + 碗），给场景一个真实的尺度参照
    const pp = [];
    pp.push(new THREE.CylinderGeometry(0.118, 0.100, 0.024, 20).translate(0, 0.012, 0));
    pp.push(new THREE.CylinderGeometry(0.055, 0.044, 0.048, 18).translate(0.015, 0.042, 0.022));
    const propGeo = mergeGeos(pp);
    const propMat = new THREE.MeshStandardMaterial({ color: 0xf4f2ec, roughness: 0.32, metalness: 0.05 });
    const pMesh = new THREE.InstancedMesh(propGeo, propMat, props.length);
    props.forEach(([x, y, rot], i) => {
      e.set(0, rot, 0); q.setFromEuler(e);
      v.set(x, 0.766, PZ(y));
      m4.compose(v, q, sc); pMesh.setMatrixAt(i, m4);
    });
    pMesh.castShadow = true; pMesh.receiveShadow = true;
    pMesh.frustumCulled = false;
    root.add(pMesh);

    // 档口柜体 / 柱子接地的暗角
    const soft = P.shops.concat([P.kiosk]).map(s => [
      (s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2,
      Math.abs(s.x1 - s.x0) + 0.35, Math.abs(s.y1 - s.y0) + 0.35
    ]);
    buildContact(soft);
    window.__tables = tables.length; window.__chairs = chairs.length;
  })();

  /* ================= 天花（室内视角启用） ================= */
  const ceilingGroup = new THREE.Group();
  ceilingGroup.visible = false;
  root.add(ceilingGroup);
  (function ceiling() {
    const cvC = newCanvas(512, 512), gc = cvC.getContext('2d');
    gc.fillStyle = '#efece6'; gc.fillRect(0, 0, 512, 512);
    gc.strokeStyle = 'rgba(120,116,108,.55)'; gc.lineWidth = 3;
    gc.strokeRect(1, 1, 510, 510);
    gc.strokeStyle = 'rgba(120,116,108,.16)'; gc.lineWidth = 1.5;
    gc.beginPath(); gc.moveTo(256, 0); gc.lineTo(256, 512); gc.moveTo(0, 256); gc.lineTo(512, 256); gc.stroke();
    const tC = mkTex(cvC, W / 0.6 / 2, D / 0.6 / 2);
    const mC = new THREE.MeshStandardMaterial({ map: tC, color: 0xd6d2c8, roughness: 0.98, metalness: 0, side: THREE.DoubleSide });
    const slope = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mC);
    slope.rotation.x = Math.PI / 2;
    slope.position.set(W / 2, CUT + 0.05, -D / 2);
    slope.receiveShadow = true;
    ceilingGroup.add(slope);
    // 吊顶收边
    const edge = new THREE.Mesh(new THREE.BoxGeometry(W, 0.10, 0.10), M.wallIn);
    edge.position.set(W / 2, CUT, -0.05); ceilingGroup.add(edge);
  })();

  /* ================= 灯具 ================= */
  (function luminaires() {
    const y = 2.72;
    // 就餐区：成排灯带
    const xs = [];
    for (let x = 7.2; x < 46.5; x += 6.2) xs.push(x);
    for (let z = 3.4; z < 29.0; z += 6.4) xs.forEach(x => {
      const m = box(2.4, 0.055, 0.14, M.lightPanel, x, y, PZ(z + 3.0));
      m.castShadow = false;
      const h = box(2.46, 0.05, 0.20, M.steelDark, x, y + 0.052, PZ(z + 3.0));
      h.castShadow = false;
    });
    // 档口吊灯
    P.shops.forEach(s => {
      const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2;
      box(0.9, 0.04, 0.10, M.lightPanel, cx, 2.55, PZ(cy)).castShadow = false;
    });
  })();

  /* ================= 编号标注 ================= */
  const labelGroup = new THREE.Group(); root.add(labelGroup);
  function numSprite(txt) {
    const S = 160, cv = newCanvas(S, S), g = cv.getContext('2d');
    g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 8, 0, 7);
    g.fillStyle = 'rgba(252,250,245,.95)'; g.fill();
    g.lineWidth = 9; g.strokeStyle = '#a9372b'; g.stroke();
    g.fillStyle = '#a9372b'; g.font = '600 96px Georgia,serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, S / 2, S / 2 + 4);
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }));
    sp.scale.set(1.15, 1.15, 1);
    return sp;
  }
  P.shops.concat([P.kiosk]).forEach((s, i) => {
    const sp = numSprite(String(i + 1));
    sp.position.set((s.x0 + s.x1) / 2, 2.86, PZ((s.y0 + s.y1) / 2));
    labelGroup.add(sp);
  });
  // 编号标注默认关闭（写实表现里会破坏画面），交互页可开启
  let labelOn = Q.get('labels') === '1';
  labelGroup.visible = labelOn;

  /* ================= 材质调校 ================= */
  (function tuneMaterials() {
    scene.traverse(o => {
      if (!(o.isMesh || o.isInstancedMesh)) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (!m || !m.isMeshStandardMaterial) return;
        if (m === M.glass) { m.envMapIntensity = 0.5; return; }
        m.envMapIntensity = (m.metalness > 0.5) ? 1.0 : 0.12;
        m.needsUpdate = true;
      });
    });
  })();

  /* ================= 灯光 ================= */
  scene.add(new THREE.HemisphereLight(0xbdd4ee, 0x4a443a, 0.03));


  const sun = new THREE.DirectionalLight(0xffe7c0, 9.0);
  sun.position.set(62, 34, 62);
  sun.target.position.set(W / 2 - 6, 0, -D / 2 + 4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -52; sun.shadow.camera.right = 52;
  sun.shadow.camera.top = 52; sun.shadow.camera.bottom = -52;
  sun.shadow.camera.near = 1; sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.2;
  scene.add(sun, sun.target);

  const sky = new THREE.DirectionalLight(0xb9d2ec, 0.16);
  sky.position.set(60, 40, -50); scene.add(sky);

  // 室内暖光
  const warm = 0xffd7a6;
  [[12, 20], [12, 8], [26, 22], [26, 10], [38, 22], [40, 8], [50, 20], [50, 6], [30, 36]].forEach(([x, y]) => {
    const p = new THREE.PointLight(warm, 4.2, 16, 2);
    p.position.set(x, 2.6, PZ(y));
    scene.add(p);
  });
  // 档口灯箱外溢光
  P.shops.forEach(s => {
    const cx = (s.x0 + s.x1) / 2, cy = (s.y0 + s.y1) / 2;
    const p = new THREE.PointLight(0xfff2dd, 2.2, 6.0, 2);
    p.position.set(cx, 2.5, PZ(cy));
    scene.add(p);
  });

  // 天花补光（朝上的面需要额外照明）
  const ceilFill = new THREE.HemisphereLight(0x8d8880, 0xf0ece2, 0.26);
  scene.add(ceilFill);

  /* 室内视角：从南侧玻璃入射的阳光（产生真实光斑与长阴影） */
  const sunIn = new THREE.DirectionalLight(0xffe0b0, 2.6);
  sunIn.position.set(16, 24, 12);
  sunIn.target.position.set(40, 0, -26);
  sunIn.castShadow = true;
  sunIn.shadow.mapSize.set(2048, 2048);
  sunIn.shadow.camera.left = -46; sunIn.shadow.camera.right = 46;
  sunIn.shadow.camera.top = 40; sunIn.shadow.camera.bottom = -40;
  sunIn.shadow.camera.near = 1; sunIn.shadow.camera.far = 120;
  sunIn.shadow.bias = -0.0009; sunIn.shadow.normalBias = 0.05; sunIn.shadow.radius = 3.0;
  sunIn.visible = false;
  scene.add(sunIn, sunIn.target);

  /* 顶光：模拟天花灯具阵列，给家具投下垂直方向的接地阴影 */
  const downLight = new THREE.DirectionalLight(0xfff4e4, 3.0);
  downLight.position.set(41, 22, -9);
  downLight.target.position.set(30, 0, -20);
  downLight.castShadow = true;
  downLight.shadow.mapSize.set(2048, 2048);
  downLight.shadow.camera.left = -36; downLight.shadow.camera.right = 36;
  downLight.shadow.camera.top = 26; downLight.shadow.camera.bottom = -26;
  downLight.shadow.camera.near = 1; downLight.shadow.camera.far = 70;
  downLight.shadow.bias = -0.0006; downLight.shadow.normalBias = 0.04; downLight.shadow.radius = 4.0;
  downLight.visible = false;
  scene.add(downLight, downLight.target);

  /* ================= 相机 ================= */
  const controls = new THREE.OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.075;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.minDistance = 6;
  controls.maxDistance = 190;
  controls.target.copy(CENTER);

  const VIEWS = {
    axo:    { dir: [-0.48, 0.68, 0.55], fov: 33, margin: 0.70, target: [W / 2 * 0.97, 0.7, -D / 2 * 0.98] },
    dining: { pos: [25.5, 1.60, -18.4], look: [29.5, 1.30, -33.0], fov: 55 },
    stalls: { pos: [41.4, 1.58, -16.6], look: [47.6, 1.50, -17.6], fov: 56 },
    top:    { dir: [0.02, 1, 0.30], fov: 30, margin: 0.96, target: [W / 2, 0, -D / 2] },
  };
  const bbox = new THREE.Box3();
  function autoFrame(v) {
    bbox.setFromObject(root);
    const c = new THREE.Vector3(); bbox.getCenter(c);
    const s3 = new THREE.Vector3(); bbox.getSize(s3);
    const tgt = new THREE.Vector3(v.target[0], v.target[1], v.target[2]);
    const radius = 0.5 * Math.sqrt(s3.x * s3.x + s3.y * s3.y + s3.z * s3.z);
    const d = v.dir.slice();
    const dir = new THREE.Vector3(d[0], d[1], d[2]).normalize();
    const fovR = v.fov * Math.PI / 180;
    const dist = radius / Math.sin(fovR / 2) * (v.margin || 1.1);
    camera.position.copy(tgt).addScaledVector(dir, dist);
    controls.target.copy(tgt);
    camera.near = Math.max(0.1, dist * 0.01);
    camera.far = dist * 12;
  }
  function setView(name) {
    const v = VIEWS[name] || VIEWS.axo;
    ceilingGroup.visible = (name === 'dining' || name === 'stalls');
    sunIn.visible = downLight.visible = (name === 'dining' || name === 'stalls');
    labelGroup.visible = labelOn && (name === 'axo' || name === 'top');
    camera.fov = v.fov;
    if (v.dir) {
      autoFrame(v);
    } else {
      camera.position.set(v.pos[0], v.pos[1], v.pos[2]);
      controls.target.set(v.look[0], v.look[1], v.look[2]);
      camera.near = 0.08; camera.far = 600;
    }
    camera.updateProjectionMatrix();
    controls.update();
  }
  setView(Q.get('view') || 'axo');

  /* ================= 尺寸 ================= */
  function resize() {
    const w = canvas.clientWidth || 1, h = canvas.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  /* ================= 交互 ================= */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hovered = -1, selected = -1;
  const targets = shopMeshes.map(s => s.obj);
  function hit(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(targets, false);
    return hits.length ? hits[0].object.userData.shop : -1;
  }
  function glow(idx, on) {
    const m = fasciaMats[idx];
    if (m) m.emissive.setHex(on ? 0x5a1a12 : 0x000000);
  }
  canvas.addEventListener('pointermove', ev => {
    if (ev.buttons) return;
    const i = hit(ev);
    if (i === hovered) return;
    if (hovered >= 0) glow(hovered, false);
    hovered = i;
    if (i >= 0) glow(i, true);
    canvas.style.cursor = i >= 0 ? 'pointer' : 'grab';
  });
  let downXY = null;
  canvas.addEventListener('pointerdown', ev => { downXY = [ev.clientX, ev.clientY]; });
  canvas.addEventListener('pointerup', ev => {
    if (!downXY) return;
    const moved = Math.hypot(ev.clientX - downXY[0], ev.clientY - downXY[1]);
    downXY = null;
    if (moved > 6) return;
    const i = hit(ev); selected = i;
    if (i >= 0) {
      const s = P.shops.concat([P.kiosk])[i];
      const g = new THREE.Vector3((s.x0 + s.x1) / 2, 1.2, PZ((s.y0 + s.y1) / 2));
      controls.target.lerp(g, 0.55);
    }
    if (window.onSelectShop) window.onSelectShop(i);
  });

  /* ================= 对外接口 ================= */
  // 导出前把 InstancedMesh 烘焙成普通 Mesh（GLTFExporter r134 不支持实例）
  function bakeInstances() {
    const list = [];
    root.traverse(o => { if (o.isInstancedMesh && !o.userData.noBake) list.push(o); });
    const m4 = new THREE.Matrix4();
    list.forEach(im => {
      const geos = [];
      for (let i = 0; i < im.count; i++) {
        im.getMatrixAt(i, m4);
        geos.push(im.geometry.clone().applyMatrix4(m4));
      }
      const merged = mergeGeos(geos);
      const bm = new THREE.Mesh(merged, im.material);
      bm.name = im.name || 'baked';
      bm.castShadow = bm.receiveShadow = true;
      root.add(bm);
      im.visible = false;
    });
    return list;
  }

  window.APP = {
    setView, camera, scene, renderer, controls, root, M,
    get meshes() { return shopMeshes; },
    labelsVisible(v) { labelOn = v; labelGroup.visible = v; },
    get labelsOn() { return labelOn; },
    viewPreset: 'axo',
    exportGLB() {
      return new Promise((resolve, reject) => {
        try {
          const hidden = [];
          root.traverse(o => {
            if (o.userData && o.userData.noBake) { hidden.push([o, o.visible]); o.visible = false; }
          });
          const lab = labelGroup.visible;
          labelGroup.visible = false;
          bakeInstances();
          const ex = new THREE.GLTFExporter();
          // 注意：该版本为 parse(input, onDone, options)，没有 onError 形参
          ex.parse(root, buf => {
            const b = (buf instanceof ArrayBuffer) ? new Uint8Array(buf) : new Uint8Array(buf.buffer || []);
            let s = '';
            const CH = 0x8000;
            for (let i = 0; i < b.length; i += CH) s += String.fromCharCode.apply(null, b.subarray(i, i + CH));
            window.__GLB = btoa(s);
            window.__GLB_BYTES = b.length;
            labelGroup.visible = lab;
            hidden.forEach(([o, v]) => { o.visible = v; });
            resolve(window.__GLB_BYTES);
          }, { binary: true });
        } catch (e) { reject(e); }
      });
    }
  };

  /* ================= 循环 ================= */
  resize();
  let n = 0;
  function loop() {
    requestAnimationFrame(loop);
    controls.update();
    renderer.render(scene, camera);
    if (++n === 5) window.__READY = true;
  }
  loop();
})();
