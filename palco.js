// Palco 3D: o prato, as luzes e as receitas. Usa three.js r128 (three.min.js, licença MIT).
// criaPalco(caixa) devolve null se o aparelho não tiver WebGL; a página então mostra o prato desenhado.
function criaPalco(caixa, REC) {
  const T = window.THREE;
  if (!T) return null;
  const TAU = Math.PI * 2, R = 1.5;
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const sorteio = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  // ---- Formas dos alimentos ----
  // Junta geometrias numa só, com uma cor (multiplicador) para cada parte.
  function junta(partes) {
    const P = [], N = [], C = [];
    for (const [g0, c] of partes) {
      const g = g0.index ? g0.toNonIndexed() : g0, k = typeof c == 'number' ? new T.Color(c, c, c) : c;
      P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array);
      for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    return g;
  }
  const bola = (r, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, d = 10) => new T.SphereGeometry(r, d + 4, d).scale(sx, sy, sz).translate(x, y, z);
  const bloco = (w, h, d, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
  function macio(w, h, d, b) { // caixa de cantos arredondados
    const s = new T.Shape(), x = w / 2 - b, y = d / 2 - b, q = Math.min(x, y) * .5;
    s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y);
    s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y);
    return new T.ExtrudeGeometry(s, { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 5 }).rotateX(-Math.PI / 2).translate(0, b, 0);
  }
  function file(grelha) {
    const s = new T.Shape();
    s.moveTo(-.44, 0); s.bezierCurveTo(-.48, .28, -.15, .3, .1, .25); s.bezierCurveTo(.4, .24, .52, .08, .42, -.08);
    s.bezierCurveTo(.3, -.26, .05, -.2, -.12, -.26); s.bezierCurveTo(-.36, -.3, -.42, -.18, -.44, 0);
    const g = new T.ExtrudeGeometry(s, { depth: .1, bevelSize: .05, bevelThickness: .05, bevelSegments: 4, curveSegments: 12 }).rotateX(-Math.PI / 2).translate(0, .05, 0);
    return junta([[g, 1], ...(grelha ? [-.24, -.06, .12, .28].map(x => [bloco(.035, .02, .42).rotateY(.35).translate(x, .203, 0), .16]) : [])]);
  }
  function folha() {
    const g = new T.PlaneGeometry(.62, 1, 6, 8), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i) + .5, u = p.getX(i) / .31, w = Math.sin(Math.PI * Math.min(1, v * .93 + .06)) ** .7;
      p.setXYZ(i, u * .31 * w, .16 * Math.sin(v * 3) + .1 * u * u + .03 * Math.sin(v * 17 + u * 3), v - .5);
    }
    g.computeVertexNormals();
    return junta([[g, 1], [bloco(.022, .012, .8, 0, .15, 0), 1.7]]);
  }
  function ramo() {
    const r = sorteio(77), a = [[new T.CylinderGeometry(.09, .13, .4, 8).translate(0, .15, 0), new T.Color(1.9, 1.5, 1.6)]];
    for (let i = 0; i < 15; i++) { const t = i * 2.4, q = Math.sqrt(i / 15) * .32; a.push([new T.IcosahedronGeometry(.12 + r() * .05, 1).translate(Math.cos(t) * q, .47 - q * .55 + r() * .04, Math.sin(t) * q), .72 + r() * .5]); }
    return junta(a);
  }
  const rodela = () => junta([[new T.CylinderGeometry(.5, .5, .16, 26).translate(0, .08, 0), .8], [new T.CylinderGeometry(.42, .42, .02, 26).translate(0, .165, 0), 1.25],
    ...[0, 1, 2, 3, 4].map(i => [bola(.045, Math.cos(i * TAU / 5) * .2, .175, Math.sin(i * TAU / 5) * .2, 1.6, .3, .7, 5), .7])]);
  const ovo = () => junta([[bola(.5, 0, .04, 0, 1, .17, .86, 14), new T.Color(1, .97, .9)], [bola(.21, .05, .1, 0, 1, .72, 1, 14), new T.Color(1, .36, .015)]]);
  const FORMA = {}, forma = k => FORMA[k] ||= {
    grao: () => junta([[bola(.5, 0, 0, 0, 1, .62, .64, 6), 1]]), po: () => junta([[new T.IcosahedronGeometry(.5, 0), 1]]),
    cubo: () => junta([[macio(.9, .72, .8, .1), 1]]), rodela, folha, ramo, ovo, file: () => file(false), grelhado: () => file(true),
    fio: () => junta([[new T.TorusGeometry(.42, .06, 7, 22, 4.6).rotateX(Math.PI / 2), 1]]), gota: () => junta([[bola(.5, 0, 0, 0, 1, .4, 1, 9), 1]])
  }[k]();
  // forma, quantidade para o prato inteiro, tamanho, inclinação, brilho
  const TIPO = { g: ['grao', 420, .17, .5, .45], p: ['po', 620, .085, 3, .85], l: ['folha', 46, .62, .55, .5], c: ['cubo', 58, .32, .5, .4], r: ['rodela', 44, .42, .45, .3], q: ['gota', 16, .2, 0, .06], s: ['grelhado', 5, 1.1, .06, .42], o: ['ovo', 5, .95, 0, .22], x: ['ramo', 34, .52, .35, .7], m: ['fio', 95, .5, .5, .35], f: ['file', 5, 1.1, .06, .42] };
  const tipo = e => /br[óo]colis|couve-flor/i.test(e.n) ? 'x' : /macarr/i.test(e.n) ? 'm' : e.k == 's' && /cru\b/i.test(e.n) ? 'f' : TIPO[e.k] ? e.k : 'c';

  function setor(a, b, h, cor, brilho) {
    const s = new T.Shape(), v = Math.min(.02, (b - a) * .1), n = Math.max(3, Math.ceil((b - a) * 12));
    s.moveTo(0, 0); for (let i = 0; i <= n; i++) { const t = a + v + (b - a - 2 * v) * i / n; s.lineTo(R * Math.sin(t), R * Math.cos(t)); }
    const m = new T.Mesh(new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: lin(cor), roughness: brilho }));
    m.receiveShadow = true; return m;
  }
  // Monta a comida. Cada fatia ocupa o ângulo proporcional às calorias.
  function comida(L, novas) {
    const G = new T.Group(), total = L.reduce((s, e) => s + e.v[0] * e.q, 0), cai = [], rot = [], o = new T.Object3D(), c = new T.Color();
    let a = -.5, sem = 11;
    if (total > 0) for (const e of L) {
      const fr = e.v[0] * e.q / total; if (fr < .004) continue;
      const b = a + fr * TAU, med = (a + b) / 2, k = tipo(e), [f, dens, tam, inc, bri] = TIPO[k], r = sorteio(++sem * 7919), base = k == 'q' ? .16 : k == 'p' ? .13 : .06;
      const g = new T.Group(), grande = 'sof'.includes(k), n = Math.max(1, grande ? Math.round(fr * dens) : Math.ceil(fr * dens));
      g.add(setor(a, b, base, k == 'o' ? '#f3ead6' : e.c, k == 'q' ? .08 : .75));
      const mat = new T.MeshStandardMaterial({ color: k == 'o' ? lin('#ffffff') : lin(e.c), vertexColors: true, roughness: bri, side: k == 'l' ? T.DoubleSide : T.FrontSide });
      const im = new T.InstancedMesh(forma(f), mat, n), alvo = [];
      im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
      for (let i = 0; i < n; i++) {
        let an, q, t = tam * (.88 + r() * .24);
        if (grande) { an = a + (b - a) * (i + .5) / n; q = R * .6; const larg = 2 * q * Math.sin(Math.min(Math.PI / 2, (b - a) / n / 2)); t = Math.min(tam, larg / .56, R * 1.05); }
        else {
          q = R * Math.sqrt(.04 + r() * .9); q = Math.min(q, R - t * .42);
          t = Math.min(t, Math.max(.05, 1.9 * q * Math.sin(Math.min(Math.PI / 2, (b - a) / 2))));
          const mg = Math.min((b - a) / 2, t * .42 / Math.max(q, .1)); an = a + mg + r() * (b - a - 2 * mg);
        }
        const monte = grande || k == 'q' ? 0 : (k == 'p' ? .1 : .3) * (1 - (q / R) ** 2) * r();
        o.position.set(q * Math.sin(an), base + monte + (k == 'g' ? t * .25 : .01), -q * Math.cos(an));
        o.rotation.set((r() - .5) * inc, grande ? -an + Math.PI / 2 : r() * TAU, (r() - .5) * inc); o.scale.setScalar(t); o.updateMatrix();
        im.setMatrixAt(i, o.matrix); alvo.push([o.matrix.clone(), r() * .55]);
        const j = .86 + r() * .28; im.setColorAt(i, c.setRGB(j, j, j));
      }
      g.add(im); G.add(g);
      if (novas?.(e)) cai.push([im, alvo]);
      if (fr > .085) rot.push({ e, p: new T.Vector3(R * .8 * Math.sin(med), .5, -R * .8 * Math.cos(med)) });
      a = b;
    }
    return { G, cai, rot };
  }
  const limpa = G => G.traverse(m => { if (!m.isMesh) return; m.material.dispose(); if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); });

  // ---- Prato, luzes e reflexos ----
  function louca() {
    const p = [[0, 0], [.9, 0], [1.0, .03], [1.5, .06], [1.72, .2], [2.12, .34], [2.17, .37], [2.12, .4], [1.7, .27], [1.52, .12], [1.4, .08], [0, .08]].map(([x, y]) => new T.Vector2(x, y));
    const g = new T.Group(), m = new T.Mesh(new T.LatheGeometry(new T.SplineCurve(p).getPoints(60), 96), new T.MeshStandardMaterial({ color: lin('#bccbc9'), roughness: .2, metalness: .02, side: T.DoubleSide }));
    m.castShadow = m.receiveShadow = true; g.add(m);
    const fio = new T.Mesh(new T.TorusGeometry(2.15, .018, 8, 120).rotateX(Math.PI / 2).translate(0, .4, 0), new T.MeshBasicMaterial({ color: lin('#59f3df') })); g.add(fio);
    return g;
  }
  function luzes(cena, sombra) {
    cena.add(new T.HemisphereLight(0xcffcff, 0x10302c, .16));
    const sol = new T.SpotLight(0xffecd0, .66, 0, .5, .55, 0); sol.position.set(2.6, 6.5, 2.4);
    if (sombra) { sol.castShadow = true; sol.shadow.mapSize.set(sombra, sombra); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02; sol.shadow.radius = 5; sol.shadow.camera.near = 2; sol.shadow.camera.far = 13; }
    const ciano = new T.PointLight(0x35f0dc, .6, 11, 1.6), rubro = new T.PointLight(0xff5a36, .9, 11, 1.6);
    ciano.position.set(-3.4, 1.6, -2.4); rubro.position.set(3.3, 1, -2.2);
    cena.add(sol, sol.target, ciano, rubro); return { sol, ciano, rubro };
  }
  function reflexos(rend, cena) {
    const s = new T.Scene(), pm = new T.PMREMGenerator(rend);
    s.background = lin('#0a2a2c');
    const pl = (c, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    pl('#fff3e0', 1.9, 5, 3, 1, 7, 2); pl('#5ff5e2', 1.1, 2, 6, -7, 2, -2); pl('#ff7a55', 1.5, 2, 6, 7, 2, -3); pl('#ffffff', .8, 6, 1, 0, 2, 8);
    cena.environment = pm.fromScene(s, .03).texture; pm.dispose();
  }
  function motor(canvas) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: false });
    r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; return r;
  }
  // Brilho: um disco de luz que se soma ao fundo.
  function brilho(cor, tam, op) {
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.38)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const m = new T.Mesh(new T.PlaneGeometry(tam, tam).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: lin(cor), transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); return m;
  }

  // ---- Alimentos que flutuam em volta ----
  function flutuantes() {
    const mat = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, ...o }), L = [];
    const poe = (g, s, r, y, a, v) => { const m = new T.Mesh(g, mat()); m.scale.setScalar(s); m.castShadow = true; L.push({ m, r, y, a, v }); };
    const v = lin('#3f9a3d'), tom = [[bola(.5, 0, 0, 0, 1, .84, 1, 20), lin('#ef3524')]];
    for (let i = 0; i < 5; i++) tom.push([bola(.17, .17, .43, 0, 1.3, .16, .38, 6).rotateY(i * TAU / 5), v]);
    tom.push([new T.CylinderGeometry(.03, .04, .2, 6).translate(0, .52, 0), v]);
    poe(junta(tom), .62, 2.6, 1.3, .5, .9);
    const lar = [[new T.SphereGeometry(.5, 28, 14, 0, TAU, Math.PI / 2, Math.PI / 2), lin('#ff8a12')], [new T.CylinderGeometry(.5, .5, .012, 32), lin('#fff0c9')]];
    for (let i = 0; i < 9; i++) lar.push([new T.CylinderGeometry(.42, .42, .03, 6, 1, .07, TAU / 9 - .14).rotateY(i * TAU / 9).translate(0, .01, 0), lin('#ff9d1c')]);
    poe(junta(lar), .72, 2.6, 1.5, 2.6, -.7);
    const aba = (r, c, y, p) => [bola(r, 0, 0, 0, 1, 1, 1.28, 18).scale(1, p, 1).translate(0, y, 0), lin(c)];
    poe(junta([aba(.42, '#2f4a1d', -.03, .62), [new T.CylinderGeometry(.4, .4, .02, 32).scale(1, 1, 1.28).translate(0, .235, 0), lin('#e6ea8c')], [bola(.17, 0, .25, .1, 1, .8, 1, 12), lin('#7a4320')]]), .82, 2.75, 1.05, 4.2, .6);
    const br = ramo().clone(), cor = br.attributes.color, bv = lin('#4a9a3c'); for (let i = 0; i < cor.count; i++) cor.setXYZ(i, cor.getX(i) * bv.r, cor.getY(i) * bv.g, cor.getZ(i) * bv.b);
    poe(br, .8, 2.45, 1.35, 5.35, -.8);
    return L;
  }

  // ---- Palco principal ----
  let rend, mini;
  const tela = document.createElement('canvas'); tela.setAttribute('role', 'img');
  try { rend = motor(tela); } catch { return null; }
  const etq = document.createElement('div'); etq.className = 'etq'; etq.setAttribute('aria-hidden', 'true');
  caixa.replaceChildren(tela, etq); caixa.classList.add('vivo');
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60), giro = new T.Group(), lz = luzes(cena, 1024);
  reflexos(rend, cena); giro.add(louca()); cena.add(giro);
  const mesa = new T.Mesh(new T.CylinderGeometry(2.62, 2.75, .16, 96), new T.MeshStandardMaterial({ color: lin('#0d2b30'), roughness: .3, metalness: .75 })); mesa.position.y = -.1; mesa.receiveShadow = true; cena.add(mesa);
  const anel = (r, g, c, a = TAU) => new T.Mesh(new T.TorusGeometry(r, g, 8, 160, a).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: lin(c) }));
  const trilho = anel(2.46, .022, '#1d565a'); trilho.position.y = 0; const borda = anel(2.72, .014, '#59f3df'); borda.position.y = -.17; cena.add(trilho, borda);
  let arco = null; // anel que mostra quanto da meta já foi
  const chao = brilho('#1fd8c6', 9.5, .34), quente = brilho('#ff6a3d', 5, .3); chao.position.y = -.45; quente.position.set(1.6, -.44, -.8); cena.add(chao, quente);
  const voa = flutuantes(); voa.forEach(f => cena.add(f.m));

  let prato = null, chaves = new Set(), t0 = 0, ang = .35, vel = 0, mx = 0, my = 0, visivel = true, sujo = true;
  const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches; let parado = calmo;
  const tamanho = () => { const w = caixa.clientWidth, h = caixa.clientHeight; if (!w || !h) return; rend.setPixelRatio(Math.min(devicePixelRatio, w < 500 ? 1.75 : 2)); rend.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 6.1, 7.6).multiplyScalar(Math.max(1, 1.12 / cam.aspect)); cam.lookAt(0, .25, 0); cam.updateProjectionMatrix(); sujo = true; };
  const ro = new ResizeObserver(tamanho); ro.observe(caixa); tamanho();
  const vista = new IntersectionObserver(e => { visivel = e[0].isIntersecting; }); vista.observe(caixa);
  let ax = null;
  tela.addEventListener('pointerdown', e => { ax = e.clientX; tela.setPointerCapture(e.pointerId); });
  tela.addEventListener('pointermove', e => { if (ax === null) return; vel = (e.clientX - ax) * .008; ang += vel; ax = e.clientX; sujo = true; });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, () => ax = null);
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const m4 = new T.Matrix4(), v3 = new T.Vector3();
  function queda(t) { // cada pedaço cai no seu tempo e quica de leve
    let vivo = false;
    for (const [im, L] of prato.cai) {
      L.forEach(([alvo, at], i) => { const u = Math.min(1, Math.max(0, (t - at) / .75)); if (u < 1) vivo = true;
        const y = u < .7 ? 3.4 * (1 - (u / .7) ** 2) : .22 * Math.sin((u - .7) / .3 * Math.PI) * (1 - u) * 3; m4.copy(alvo); m4.elements[13] += y; if (!u) m4.scale(v3.set(0, 0, 0)); im.setMatrixAt(i, m4); });
      im.instanceMatrix.needsUpdate = true;
    }
    if (!vivo) prato.cai = [];
  }
  function mostra(L, meta, rotulo, fmt) {
    if (prato) { giro.remove(prato.G); limpa(prato.G); }
    const ks = new Set(L.map(e => e.key || e.n));
    prato = comida(L, e => !calmo && !chaves.has(e.key || e.n)); chaves = ks; prato.G.position.y = .1; giro.add(prato.G); t0 = performance.now();
    if (prato.cai.length) queda(0);
    if (arco) { cena.remove(arco); arco.geometry.dispose(); arco.material.dispose(); arco = null; }
    if (meta > 0) { arco = anel(2.46, .05, meta > 1 ? '#ff6a4d' : '#ffc94a', TAU * Math.min(1, meta)); arco.rotation.y = Math.PI / 2; cena.add(arco); }
    etq.replaceChildren(...prato.rot.map(r => { const d = document.createElement('span'), b = document.createElement('b'), w = r.e.n.replace(/ \(.*/, '').split(' '); b.textContent = w[0].length < 5 && w[1] ? w[0] + ' ' + w[1] : w[0]; d.append(b, ' ' + fmt(r.e.v[0] * r.e.q)); r.d = d; return d; }));
    tela.setAttribute('aria-label', rotulo); sujo = true;
  }

  // ---- Receitas: um segundo motor desenha o prato da receita aberta ----
  const cenas = {}, alvos = new Set(); let vez = 0;
  const olho = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? alvos.add(e.target) : alvos.delete(e.target)), { rootMargin: '60px' });
  const camM = new T.PerspectiveCamera(37, 1, .1, 40); camM.position.set(0, 5.3, 6.4); camM.lookAt(0, .1, 0);
  function desenha(cv, t) {
    if (!cv.isConnected) { alvos.delete(cv); olho.unobserve(cv); return; }
    const id = cv.dataset.rec;
    if (!mini) { mini = motor(document.createElement('canvas')); mini.setPixelRatio(1); mini.setSize(560, 560, false); mini.base = new T.Scene(); reflexos(mini, mini.base); }
    let c = cenas[id];
    if (!c) { const s = new T.Scene(), g = new T.Group(), f = comida(REC(id)); s.environment = mini.base.environment; f.G.position.y = .1; g.add(louca(), f.G); s.add(g); c = cenas[id] = { s, g, l: luzes(s, 512) }; }
    c.g.rotation.y = .4 + t * .35; c.l.sol.position.x = 2.6 + Math.sin(t * .8) * 1.6;
    mini.render(c.s, camM); const x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height); x.drawImage(mini.domElement, 0, 0, cv.width, cv.height); cv.feito = 1;
  }

  function etiquetas(w, h) { // projeta na tela e afasta as que se encostam
    const L = prato.rot;
    for (const r of L) { v3.copy(r.p).applyAxisAngle(T.Object3D.DefaultUp, ang).project(cam); r.l ||= r.d.offsetWidth; r.x = Math.min(w - r.l / 2 - 2, Math.max(r.l / 2 + 2, (v3.x + 1) / 2 * w)); r.y = (1 - v3.y) / 2 * h; }
    for (let n = 0; n < 6; n++) for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) {
      const a = L[i], b = L[j], dx = (a.l + b.l) / 2 + 4 - Math.abs(a.x - b.x), dy = 30 - Math.abs(a.y - b.y);
      if (dx > 0 && dy > 0) { const s = a.y >= b.y ? 1 : -1; a.y += s * dy / 2; b.y -= s * dy / 2; }
    }
    for (const r of L) { r.sy = r.sy === undefined ? r.y : r.sy + (r.y - r.sy) * .2; r.d.style.transform = `translate(${r.x.toFixed(1)}px,${r.sy.toFixed(1)}px) translate(-50%,-50%)`; }
  }
  let ant = 0, tempo = 0;
  function quadro(agora) {
    requestAnimationFrame(quadro);
    const dt = Math.min(.05, (agora - ant) / 1000); ant = agora; if (!parado) tempo += dt;
    const aberto = document.querySelector('dialog[open]');
    if (visivel && !aberto && prato && (!parado || sujo || prato.cai.length)) {
      sujo = false;
      if (prato.cai.length) queda((agora - t0) / 1000);
      if (ax === null && !parado) { vel *= .94; ang += vel + dt * .16; }
      giro.rotation.y = ang;
      lz.sol.position.x += (2.2 + mx * 3 - lz.sol.position.x) * .06; lz.sol.position.z += (2.4 + my * 2 - lz.sol.position.z) * .06;
      lz.ciano.position.set(Math.cos(tempo * .5 + 2.6) * 3.5, 1.7, Math.sin(tempo * .5 + 2.6) * 3.5); lz.rubro.position.set(Math.cos(tempo * .5 - .6) * 3.4, 1.2, Math.sin(tempo * .5 - .6) * 3.4);
      borda.material.color.copy(lin('#59f3df')).multiplyScalar(.75 + .25 * Math.sin(tempo * 1.6));
      for (const f of voa) { const a = f.a + tempo * .11; f.m.position.set(Math.cos(a) * f.r, f.y + Math.sin(tempo * .9 + f.a * 3) * .16, Math.sin(a) * f.r * .8 - .3); f.m.rotation.set(.35 + Math.sin(tempo * .5 + f.a) * .4, tempo * f.v, .3); }
      rend.render(cena, cam);
      etiquetas(caixa.clientWidth, caixa.clientHeight);
    }
    const L = [...alvos].filter(c => (!aberto || aberto.contains(c)) && (!parado || !c.feito));
    if (L.length && !document.hidden) desenha(L[vez++ % L.length], tempo);
  }
  requestAnimationFrame(quadro);
  return {
    mostra,
    receitas() { document.querySelectorAll('canvas[data-rec]').forEach(c => olho.observe(c)); },
    pausa(p) { if (p !== undefined) { parado = p; sujo = true; } return parado; }
  };
}
