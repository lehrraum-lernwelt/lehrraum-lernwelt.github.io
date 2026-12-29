/*
 * Neurobiologie-Labor 3D – Baustein „chemische Synapse“ (für die Modelle „Synapse“ und „Stoffe“).
 * Dieselbe aufgeschnittene Synapse wie im Lernangebot „Synapse“ (lernen/synapse/szene.js), hier wahlweise mit
 * Muskelfaser oder Nervenzelle als nachgeschalteter Zelle. Alle Zustände sind eine Funktion von p (0 bis 9):
 * 0–1 Aktionspotenzial, 1–2 Calcium, 2–3 Andocken, 3–4 Ausschüttung, 4–5 Diffusion, 5–6 Bindung und Kanalöffnung,
 * 6–7 postsynaptisches Potenzial, 7–8 Ablösen und Abbau, 8–9 Wiederaufnahme; p < 0 = ruhende Synapse.
 */
if (!Labor.kaputt) Labor.synapse = ({ muskel = false } = {}) => {
  const L = Labor, T = L.T, G = new T.Group();
  const F = {
    pre: 0x4fa6ae, preIn: 0x9fd0d2, tail: 0xf6e7b4, post: muskel ? 0xd9806c : 0x7fa3d8, postIn: 0xf0b3a3, plasma: muskel ? 0xf4cfc2 : 0xd3e0f3,
    ves: 0xf0cf7c, vesRand: 0xc99a35, chol: 0xf26a0a, acet: 0xffd02e, ca: '#1f66e0', caK: 0x7fa9ef, na: '#8d2fc0',
    naK: 0xb58ae0, rez: 0x9a78d6, ache: 0x1e8f5c, gift: 0xd0231c, gegen: 0x0b8f76, vSnare: 0xc8386b, tSnare: 0x6d8f1f,
    trans: 0xe29a4a, pumpe: 0x3b6fc4, mito: 0xc9744f, welle: 0xffb400
  };
  const TH = 0.36, HEAD = 0.15, YP = -2.6, ZP = 0.9, R = 0.75, DF = 2.8;   // Membrandicke, Köpfe, Muskelmembran, Schnittebene, Vesikel, Faltenabstand
  const VX = [-DF, 0, DF], CAX = [-4.05, -DF / 2, DF / 2, 4.05], RX = [-1.5 * DF, -DF / 2, DF / 2, 1.5 * DF], RZ = [ZP, -1.4, -3.7], EX = [-2 * DF, -DF, 0, DF, 2 * DF];

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lin = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
  const glatt = (x, a, b) => { const t = lin(x, a, b); return t * t * (3 - 2 * t); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const v3 = (x, y, z) => new T.Vector3(x, y, z);
  const zufall = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261);
  const zz = (a, b) => a + (b - a) * zufall();
  /* Wert aus Stützpunkten [p, wert], dazwischen weich */
  const spur = (p, k) => { if (p <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return lerp(k[i - 1][1], k[i][1], glatt(p, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
  /* Zittern wie bei Wärmebewegung, aber wiederholbar */
  const zit = (i, t, a) => [a * (Math.sin(t * 2.3 + i * 1.7) + .6 * Math.sin(t * 5.1 + i * 4.1)), a * (Math.sin(t * 2.9 + i * 2.9) + .6 * Math.sin(t * 4.3 + i * 1.3)), a * .7 * (Math.sin(t * 2.6 + i * 3.7) + .6 * Math.sin(t * 5.7 + i * 2.3))];

  const farbe_ = L.farbe, mat = (c, o) => L.mat(c, Object.assign({ roughness: .42 }, o));

  /* Membranen: Welle (Aktionspotenzial), örtliche Depolarisation und Löcher für die Exozytose im Shader */
  const uPre = { uW: { value: -9 }, uB: { value: 1.3 }, uA: { value: 0 }, uG: { value: 0 }, uGB: { value: 3 }, uL: { value: VX.map(x => v3(x, 0, 0)) }, uH: { value: 0 } };
  const uPost = { uW: { value: -9 }, uB: { value: 1.5 }, uA: { value: 0 }, uG: { value: 0 }, uGB: { value: 3 }, uL: { value: VX.map(() => v3(0, 0, 0)) }, uH: { value: 0 } };
  function membran(m, u) {
    m.customProgramCacheKey = () => 'synapsenmembran'; m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, { uDunkel: L.uAll.uDunkel }); 
      s.vertexShader = 'attribute float aS; varying float vS; varying vec3 vWo;\n' + s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vS=aS; vec4 wo=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\n wo=instanceMatrix*wo;\n#endif\n vWo=(modelMatrix*wo).xyz;');
      s.fragmentShader = 'uniform float uW,uB,uA,uG,uGB,uH,uDunkel; uniform vec3 uL[3]; varying float vS; varying vec3 vWo;\n' + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n for(int i=0;i<3;i++){ if(uL[i].y>0.0 && abs(vWo.y-0.18)<0.45 && length(vWo.xz-uL[i].xz)<uL[i].y) discard; }\n' +
          ' float dW=(vS-uW)/uB; float dG=vS/uGB; float gl=clamp(uA*exp(-dW*dW)+uG*exp(-dG*dG),0.0,1.0); gl=1.0-pow(1.0-gl,2.4);\n diffuseColor.rgb=mix(diffuseColor.rgb, vec3(1.0,0.33,0.0), gl*0.95); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.16,.62),clamp(uH*exp(-dG*dG),0.0,1.0)*.85);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(0.6,0.22,0.0)*gl*(.6+.4*uDunkel); float fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.6); totalEmissiveRadiance+=(diffuseColor.rgb*.75+.25)*fr*.28;');
    };
    return m;
  }

  /* ---------- Geometrie-Bausteine ---------- */
  function mitS(pfad, n) { // gleichmäßig verteilte Punkte mit Bogenlänge und Normale
    const pts = pfad.getSpacedPoints(n), o = []; let s = 0;
    pts.forEach((q, i) => { if (i) s += q.distanceTo(pts[i - 1]); const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; o.push({ x: q.x, y: q.y, s, nx: -dy / l, ny: dx / l }); });
    return o;
  }
  function geo(pos, idx, aS) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (aS) g.setAttribute('aS', new T.Float32BufferAttribute(aS, 1)); g.setIndex(idx); g.computeVertexNormals(); return g; }
  function gitter(reihen, sp, aS) { // reihen: Array von Punktreihen
    const pos = [], idx = [], S = [], m = reihen[0].length; reihen.forEach((r, i) => r.forEach((q, j) => { pos.push(q[0], q[1], q[2]); if (aS) S.push(aS(i, j)); }));
    for (let i = 0; i < reihen.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; idx.push(a, c, b, b, c, d); }
    return geo(pos, idx, aS ? S : null);
  }
  function kapselGeo(r, h, seg) { const p = [], n = 8; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; p.push(new T.Vector2(Math.max(1e-4, r * Math.cos(a)), -h / 2 + r * Math.sin(a) + r)); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push(new T.Vector2(Math.max(1e-4, r * Math.cos(a)), h / 2 - r + r * Math.sin(a))); } return new T.LatheGeometry(p, seg || 16); }
  const kugel = new T.SphereGeometry(1, 20, 14), kugelK = new T.SphereGeometry(1, 12, 8);
  const pick = []; // antippbare Teile
  const add = (m, info, par) => { (par || G).add(m); if (info) { m.userData.info = info; pick.push(m); } return m; };
  const frei_ = q => q[2] === 0 ? !(CAX.some(x => Math.abs(x - q[0]) < .4) && q[1] < .8) && !(q[1] > 9 && [15.4, 13.2, 11].some(y => Math.abs(y - q[1]) < .5)) : !(RX.some(x => Math.abs(x - q[0]) < .52) && q[1] > YP - 1) && !(muskel && [-10.2, -7.9, 7.9, 10.2].some(x => Math.abs(x - q[0]) < .4));
  function koepfe(liste, farbe, u) { liste = liste.filter(frei_); // Lipidköpfe entlang der Schnittkante
    const g = kugelK.clone(); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(liste.map(q => q[3])), 1));
    const m = new T.InstancedMesh(g, membran(mat(farbe, { roughness: .5 }), u), liste.length), M = new T.Matrix4();
    liste.forEach((q, i) => { M.makeScale(HEAD, HEAD, HEAD); M.setPosition(q[0], q[1], q[2]); m.setMatrixAt(i, M); }); m.frustumCulled = false; G.add(m); return m;
  }

  /* ---------- Endknöpfchen (vorn aufgeschnitten) ---------- */
  const RA = 1.55;
  const pf = new T.Path(); pf.moveTo(RA, 19); pf.lineTo(RA, 10.6); pf.bezierCurveTo(RA, 8.7, 2.5, 8.2, 3.8, 7.3); pf.bezierCurveTo(5.3, 6.2, 6, 4.7, 6, 3.1); pf.bezierCurveTo(6, 1, 5.4, 0, 4.3, 0); pf.lineTo(0, 0);
  const aussen = mitS(pf, 150); const LP = aussen[aussen.length - 1].s;
  aussen.forEach(q => { if (q.nx * (q.x - 0) + q.ny * (q.y - 4) > 0 || (q.y > 9 && q.nx > 0)) { q.nx *= -1; q.ny *= -1; } });
  const innen = aussen.map((q, i) => ({ x: i === aussen.length - 1 ? 0 : Math.max(0, q.x + q.nx * TH), y: q.y + q.ny * TH, s: q.s }));
  const dreh = pr => { const o = []; for (let i = 0; i <= 40; i++) { const a = Math.PI / 2 + i / 40 * Math.PI; o.push(pr.map(q => [q.x * Math.sin(a), q.y, q.x * Math.cos(a)])); } return o; };
  const KNOPF = 'Endknöpfchen|Verdicktes Ende des Axons (Präsynapse). Hier vorn aufgeschnitten, damit du hineinsehen kannst.';
  add(new T.Mesh(gitter(dreh(aussen), 0, (i, j) => aussen[j].s), membran(mat(F.pre, { side: T.DoubleSide }), uPre)), KNOPF);
  add(new T.Mesh(gitter(dreh(innen), 0, (i, j) => aussen[j].s), membran(mat(F.preIn, { side: T.DoubleSide, roughness: .7 }), uPre)), KNOPF);
  [1, -1].forEach(s => add(new T.Mesh(gitter([aussen.map(q => [s * q.x, q.y, 0]), innen.map(q => [s * q.x, q.y, 0])], 0, (i, j) => aussen[j].s), membran(mat(F.tail, { side: T.DoubleSide, roughness: .8 }), uPre)), 'Membran|Doppelschicht aus Lipiden: Köpfe außen, Schwänze innen. Ionen kommen nur durch Kanäle hindurch.'));
  { const l = []; [pf].forEach(() => { const n = Math.round(LP / .3); mitS(pf, n).forEach(q => { let nx = q.nx, ny = q.ny; if (nx * q.x + ny * (q.y - 4) > 0 || (q.y > 9 && nx > 0)) { nx *= -1; ny *= -1; } [1, -1].forEach(s => { if (q.x < .1 && s < 0) return; l.push([s * (q.x + nx * .06), q.y + ny * .06, 0, q.s], [s * Math.max(0, q.x + nx * (TH - .06)), q.y + ny * (TH - .06), 0, q.s]); }); }); }); koepfe(l, F.pre, uPre); }
  const preS = (x, y) => { let b = aussen[0], d = 1e9; aussen.forEach(q => { const e = Math.hypot(q.x - Math.abs(x), q.y - y); if (e < d) { d = e; b = q; } }); return b; };

  G.children.forEach(m => { m.userData.wirftNicht = true; });
  /* ---------- Muskelfaser mit Falten ---------- */
  const pp = new T.Path(); const XM = 14; if (muskel) pp.moveTo(-XM, YP); else { pp.moveTo(-XM, YP - 1.5); pp.bezierCurveTo(-11.6, YP - .5, -10, YP, -7.6, YP); }
  if (muskel) EX.forEach(x => { const w = .42, t = 2.5; pp.lineTo(x - w - .3, YP); pp.quadraticCurveTo(x - w, YP, x - w, YP - .35); pp.lineTo(x - w * .9, YP - t + .5); pp.bezierCurveTo(x - w * 1.25, YP - t - .12, x + w * 1.25, YP - t - .12, x + w * .9, YP - t + .5); pp.lineTo(x + w, YP - .35); pp.quadraticCurveTo(x + w, YP, x + w + .3, YP); });
  if (muskel) pp.lineTo(XM, YP); else { pp.lineTo(7.6, YP); pp.bezierCurveTo(10, YP, 11.6, YP - .5, XM, YP - 1.5); }
  const pa = mitS(pp, 520), PM = pa[pa.length - 1].s / 2; const pi = pa.map(q => ({ x: q.x + q.nx * -TH, y: q.y + q.ny * -TH }));
  const poS = j => Math.abs(pa[j].s - PM), ZB = -16;
  const MUSK = !muskel ? 'Postsynaptische Zelle|Nachgeschaltete Zelle, hier eine Nervenzelle. In ihrer Membran sitzen die Rezeptoren.' : 'Muskelfaser (Postsynapse)|Die postsynaptische Membran ist gefaltet. So ist Platz für sehr viele Rezeptoren und Natriumkanäle.';
  add(new T.Mesh(gitter([ZP, -1, -4, -8, ZB].map(z => pa.map(q => [q.x, q.y, z])), 0, (i, j) => poS(j)), membran(mat(F.post, { side: T.DoubleSide }), uPost)), MUSK);
  add(new T.Mesh(gitter([pa, pi].map(l => l.map(q => [q.x, q.y, ZP])), 0, (i, j) => poS(j)), membran(mat(F.tail, { side: T.DoubleSide, roughness: .8 }), uPost)), MUSK);
  { const l = [], n = Math.round(PM * 2 / .3); mitS(pp, n).forEach(q => { const s = Math.abs(q.s - PM); l.push([q.x - q.nx * .06, q.y - q.ny * .06, ZP, s], [q.x - q.nx * (TH - .06), q.y - q.ny * (TH - .06), ZP, s]); }); koepfe(l, F.post, uPost); }
  { const sh = new T.Shape(); sh.moveTo(-XM, -10.4); pi.forEach(q => sh.lineTo(q.x, q.y)); sh.lineTo(XM, -10.4); add(new T.Mesh(new T.ShapeGeometry(sh), mat(F.plasma, { roughness: .95, envMapIntensity: .25, side: T.DoubleSide })), MUSK).position.z = ZP - .04; }
  { const w = add(new T.Mesh(new T.PlaneGeometry(XM * 2, 4), mat(F.post, { side: T.DoubleSide }))); w.position.set(0, YP - 2.05, ZB); }
  /* Myofibrillen: verkürzen sich beim Muskel-Aktionspotenzial */
  const mf = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 16; const g = c.getContext('2d'); g.fillStyle = '#f3b6a4'; g.fillRect(0, 0, 128, 16); g.fillStyle = '#a63d34'; g.fillRect(30, 0, 68, 16); g.fillStyle = '#c4665a'; g.fillRect(54, 0, 20, 16); g.fillStyle = '#6d1f1c'; g.fillRect(0, 0, 4, 16); g.fillRect(124, 0, 4, 16); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; return t; })();
  const fib = !muskel ? [] : [-7.1, -8.35, -9.6].map((y, i) => { const g = new T.CylinderGeometry(.5, .5, XM * 2, 24, 1, true); const uv = g.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getY(j) - .5, uv.getX(j)); const m = add(new T.Mesh(g, mat(0xffffff, { map: mf, roughness: .6 })), 'Myofibrille|Fasern in der Muskelzelle, die sich verkürzen können. Ein Muskel-Aktionspotenzial löst über Calcium-Ionen die Kontraktion aus.'); m.rotation.z = -Math.PI / 2; m.position.set(0, y, ZP); return m; });
  mf.repeat.set(9, 1);

  if (!muskel) { // Inneres der nachgeschalteten Nervenzelle
    const r = L.zufall(11); [-6.9, -7.9, -8.9].forEach((y, i) => L.mesh(L.schlauch(L.kurve([v3(-14.5, y - .4, .1 - i * .5), v3(-5, y + .15 * r(), .15 - i * .4), v3(5, y - .1, .1 - i * .5), v3(14.5, y - .5, .1 - i * .4)]), .13, 60, 10), mat(0x8fb9e8), G, 'Zellskelett|Proteinfasern (Mikrotubuli), die der Zelle Form geben und als Transportschienen dienen.').position.z = ZP + .1);
    const m = L.mito(G, 1.25); m.position.set(-8.6, -5.4, ZP + .35); m.rotation.z = .15; const n = L.mito(G, 1.05); n.position.set(8.9, -5.6, ZP + .35); n.rotation.z = -.25;
  }
  /* ---------- Kanäle und Rezeptoren ---------- */
  const porGeo = new T.CylinderGeometry(1, 1, 1, 18), spalteGeo = kapselGeo(.2, 1.05), klarM = (c) => mat(c, { transparent: true, opacity: .28, depthWrite: false });
  function kanal(farbe, info, x, y, z, winkel) { // vier Säulen, die vordere durchscheinend
    const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = winkel || 0; const m = mat(farbe), k = klarM(farbe); const s = [];
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => { const c = add(new T.Mesh(spalteGeo, b > 0 ? k : m), info, g); c.userData.r = [a, b]; s.push(c); }); const po = new T.Mesh(porGeo, mat(farbe, { roughness: 1, envMapIntensity: .1 })); po.material.color.multiplyScalar(.16); g.add(po); G.add(g);
    g.userData.auf = o => { po.visible = o > .04; po.scale.set(.27 * o + .02, .98, .27 * o + .02); s.forEach(c => { const [a, b] = c.userData.r, r = lerp(.19, .37, o); c.position.set(a * r, 0, b * r); c.rotation.z = -a * .12 * o; c.rotation.x = b * .12 * o; }); }; g.userData.auf(0); return g;
  }
  const I_NA = 'Spannungsgesteuerter Na⁺-Kanal|Öffnet, wenn die Membran depolarisiert wird. Dann strömt Na⁺ in die Zelle.';
  const naAx = []; [15.4, 13.2, 11].forEach(y => [-1, 1].forEach(s => { const g = kanal(F.naK, I_NA, s * (RA - TH / 2), y, 0, Math.PI / 2 * -s); g.userData.s = preS(RA, y).s; g.userData.seite = s; naAx.push(g); }));
  const naPo = []; (muskel ? [-10.2, -7.9, 7.9, 10.2] : []).forEach(x => { const g = kanal(F.naK, I_NA, x, YP - TH / 2, ZP, 0); let b = 0; pa.forEach((q, j) => { if (Math.abs(q.x - x) < Math.abs(pa[b].x - x)) b = j; }); g.userData.s = poS(b); naPo.push(g); });
  const caK = CAX.map(x => kanal(F.caK, 'Spannungsgesteuerter Ca²⁺-Kanal|Öffnet, wenn das Aktionspotenzial ankommt. Ca²⁺ strömt aus dem Spalt in das Endknöpfchen.', x, TH / 2, 0, 0));

  const I_REZ = 'Acetylcholin-Rezeptor|Fünf Untereinheiten bilden einen Kanal. Binden zwei ACh-Moleküle, öffnet er sich und lässt Na⁺ hinein.';
  const rez = []; RZ.forEach((z, r) => RX.forEach((x, i) => rez.push({ x, z, r, i })));
  const ueGeo = kapselGeo(.235, 1.5), ue = add(new T.InstancedMesh(ueGeo, mat(F.rez), rez.length * 5), I_REZ), ueK = add(new T.InstancedMesh(ueGeo, mat(F.rez, { transparent: true, opacity: .3, depthWrite: false }), 4), I_REZ);
  const taschen = add(new T.InstancedMesh(new T.TorusGeometry(.15, .05, 8, 18), mat(0xffa64d), rez.length * 2), 'Bindungsstelle|Hier passt Acetylcholin wie ein Schlüssel ins Schloss.');
  const poren = add(new T.InstancedMesh(porGeo, mat(F.rez, { roughness: 1, envMapIntensity: .1 }), rez.length)); poren.material.color.multiplyScalar(.14);
  const rezFarbe = { Na: F.rez, Cl: L.F.clK, K: L.F.kK }; let rezIst = 'Na'; function ionArt(a) { if (a === rezIst) return; rezIst = a; [ue, ueK].forEach(m => m.material.color.copy(farbe_(rezFarbe[a]))); poren.material.color.copy(farbe_(rezFarbe[a])).multiplyScalar(.14); naR.forEach(q => { q.s.material = ionM[a]; }); }
  [ue, ueK, taschen, poren].forEach(m => m.frustumCulled = false);
  const YR = YP - TH / 2 + .32; // Mitte des Rezeptors
  const stelle = (q, sd) => v3(q.x + sd * .56, YR + .62, q.z + .16);
  const O = new T.Object3D();
  function rezeptoren(auf) { let n = 0; rez.forEach((q, qi) => { const o = auf(q), r = lerp(.27, .42, o); for (let j = 0; j < 5; j++) { const a = Math.PI / 2 + j * Math.PI * 2 / 5; O.position.set(q.x + r * Math.cos(a), YR, q.z + r * Math.sin(a)); O.rotation.set(Math.sin(a) * .13 * o, 0, -Math.cos(a) * .13 * o); O.scale.setScalar(1); if (j === 0 && q.r === 0) { O.updateMatrix(); ueK.setMatrixAt(q.i, O.matrix); O.scale.setScalar(0); } O.updateMatrix(); ue.setMatrixAt(n++, O.matrix); }
      O.position.set(q.x, YR, q.z - .04); O.rotation.set(0, 0, 0); O.scale.set(.34 * o, 1.3, .3 * o); if (o < .05) O.scale.setScalar(0); O.updateMatrix(); poren.setMatrixAt(qi, O.matrix);
      [-1, 1].forEach((sd, k) => { const s = stelle(q, sd); O.position.copy(s); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); taschen.setMatrixAt(qi * 2 + k, O.matrix); }); });
    ue.instanceMatrix.needsUpdate = ueK.instanceMatrix.needsUpdate = taschen.instanceMatrix.needsUpdate = poren.instanceMatrix.needsUpdate = true; }

  /* Enzym mit Spalte: grün = Acetylcholinesterase, rot = Botulinumtoxin */
  function enzym(farbe, r) { const g = new T.Group(), w = 1.25, m = mat(farbe, { side: T.DoubleSide }), k = new T.Mesh(new T.SphereGeometry(r, 28, 18, w / 2, Math.PI * 2 - w), m); k.rotation.x = Math.PI / 2; g.add(k);
    const im = mat(farbe, { side: T.DoubleSide, roughness: .8 }); im.color.multiplyScalar(.72);
    [w / 2, -w / 2].forEach(a => { const d = new T.Mesh(new T.CircleGeometry(r * .995, 20, 0, Math.PI), im); const h = new T.Group(); d.rotation.x = 0; d.rotation.set(Math.PI / 2, 0, 0); d.rotation.order = 'YXZ'; h.add(d); h.rotation.z = Math.PI + a; g.add(h); d.geometry = scheibe(r * .995); d.rotation.set(0, 0, 0); });
    return g; }
  function scheibe(r) { const pos = [0, 0, 0], idx = []; for (let i = 0; i <= 20; i++) { const a = -Math.PI / 2 + i / 20 * Math.PI; pos.push(r * Math.cos(a), 0, r * Math.sin(a)); if (i) idx.push(0, i, i + 1); } return geo(pos, idx); }
  const YE = YP + .82, ZE = .62;
  const ache = EX.map((x, i) => { const g = enzym(F.ache, .44); g.rotation.z = -Math.PI / 2; g.position.set(x, YE, ZE); g.children[0].userData.info = 'Acetylcholinesterase (AChE)|Enzym im Spalt. In seine Tasche passt genau ACh, das es in Acetat und Cholin spaltet.'; pick.push(g.children[0]); G.add(g); const st = new T.Mesh(new T.CylinderGeometry(.05, .05, .9, 8), mat(0x8bbd9f)); st.position.set(x, YE - .82, ZE); G.add(st); g.userData.stiel = st; return g; });

  /* Cholin-Transporter und Calcium-Pumpe an den Seiten */
  const seitlich = (s, y) => { const q = preS(6, y); const x = s * (q.x + q.nx * TH / 2), yy = q.y + q.ny * TH / 2, w = Math.atan2(q.ny, s * q.nx) - Math.PI / 2; return { x, y: yy, w, nx: s * q.nx, ny: q.ny }; };
  const trP = [seitlich(-1, 1.15), seitlich(1, 1.15)], puP = [seitlich(-1, 3.4), seitlich(1, 3.4)];
  const trK = trP.map(q => kanal(F.trans, 'Transporter für die Wiederaufnahme|Holt Cholin oder den Transmitter selbst aus dem Spalt zurück in das Endknöpfchen.', q.x, q.y, 0, q.w)); trK.forEach(g => g.userData.auf(.35));
  puP.forEach(q => kanal(F.pumpe, 'Ca²⁺-Pumpe|Befördert Ca²⁺ unter Energieverbrauch wieder aus dem Endknöpfchen hinaus.', q.x, q.y, 0, q.w).userData.auf(.2));

  /* ---------- Zellinneres ---------- */
  const mito = (() => { const g = new T.Group(); const h = new T.Mesh(new T.SphereGeometry(1, 30, 18, 0, Math.PI), mat(F.mito, { side: T.DoubleSide })); h.rotation.y = Math.PI; h.scale.set(1.35, .68, .62); g.add(h); const r = new T.Mesh(new T.TorusGeometry(1, .06, 8, 40), mat(0xe9a07c)); r.scale.set(1.35, .68, 1); g.add(r);
    for (let i = -3; i <= 3; i++) { const o = i % 2 ? 1 : -1, l = .52 * Math.sqrt(Math.max(.1, 1 - (i * .33 / 1.3) ** 2)); const c = new T.Mesh(kapselGeo(.07, l * 1.25, 8), mat(0xf3c3a4)); c.position.set(i * .33, o * l * .32, -.12); g.add(c); }
    h.userData.info = 'Mitochondrium|Liefert ATP und Acetyl-CoA. Acetyl-CoA wird für neues ACh gebraucht.'; pick.push(h); g.position.set(2.7, 4.5, -1.1); g.rotation.z = -.5; G.add(g); return g; })();
  [[-.75, -.5], [.05, -.9], [.8, -.5]].forEach(([x, z], i) => { const c = new T.CatmullRomCurve3([v3(x, 19, z), v3(x, 11, z), v3(x * 1.5, 8.2, z * 1.4), v3(x * 2.4 - .2, 6.1, z * 2.2)]); add(new T.Mesh(new T.TubeGeometry(c, 40, .09, 8), mat(0x7fc0b8)), 'Mikrotubulus|Schiene im Axon. Auf ihr werden Stoffe und Vesikel vom Zellkörper herantransportiert.'); });

  /* Vesikel */
  const I_VES = 'Vesikel|Kleines Bläschen aus Membran, gefüllt mit dem Transmitter Acetylcholin (ACh).';
  const freiV = [[-3.6, 3.7, -1], [-2, 4.9, -1.5], [-.2, 3.8, -1.3], [1.3, 3.15, -1.9], [-1.9, 2.95, -2], [3.9, 2.75, -1.4], [-4.3, 2.2, -1.8], [.3, 5.9, -1.6], [-.6, 2.7, -3.1]].map(q => v3(...q));
  const vesM = mat(F.ves, { transparent: true, opacity: .42, depthWrite: false, roughness: .2 }), vesR = mat(F.ves, { side: T.BackSide, transparent: true, opacity: .55, depthWrite: false });
  const freiG = freiV.map(q => { const g = new T.Group(); g.position.copy(q); const b = new T.Mesh(kugel, vesR), a = new T.Mesh(kugel, vesM); a.scale.setScalar(R); b.scale.setScalar(R); b.renderOrder = 1; a.renderOrder = 3; add(a, I_VES, g); g.add(b); G.add(g); return g; });
  /* angedockte Vesikel: Kugel, Omega-Form, flache Membran */
  const NV = 26, NA = 18;
  const andock = VX.map(() => { const n = (NV + 1) * (NA + 1), mk = (nn, ix) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(nn * 3), 3)); g.setIndex(ix); return g; }; const idx = [], rI = [];
    for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + 1, c = a + NV + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    for (let s = 0; s < 2; s++) for (let j = 0; j < NV; j++) { const a = s * 2 * (NV + 1) + j, c = a + NV + 1; rI.push(a, c, a + 1, a + 1, c, c + 1); }
    const h = add(new T.Mesh(mk(n, idx), mat(F.ves, { side: T.DoubleSide, roughness: .35 })), I_VES), r = add(new T.Mesh(mk(4 * (NV + 1), rI), mat(F.vesRand, { side: T.DoubleSide })), I_VES); h.frustumCulled = r.frustumCulled = false; return { h, r, c: v3(0, 0, 0), a: 0 }; });
  const cVes = farbe_(F.ves), cPre = farbe_(F.preIn), cRand = farbe_(F.vesRand), cPreD = farbe_(F.pre);
  function formeVesikel(k, x, spalt, u, hoch) { // spalt: Abstand zur Membran, u: Verschmelzung 0 bis 1, hoch: Anheben nach der Endozytose
    const V = andock[k], b0 = u > 0 ? TH * .5 : TH + spalt; const a = u > 0 ? Math.max(.02, 1.02 * Math.min(1, u / .75)) : 0; let h = Math.sqrt(4 * R * R - a * a) * (1 - glatt(u, .5, 1)); if (h < .02) h = .02;
    const rho = (a * a + h * h) / (2 * h), base = b0 + hoch, yc = base + h - rho, dick = Math.min(.12, h * .5); let p0 = Math.asin(clamp(a / rho, 0, 1)); if (h < rho) p0 = Math.PI - p0;
    const P = V.h.geometry.attributes.position, Q = V.r.geometry.attributes.position;
    for (let j = 0; j <= NV; j++) { const w = lerp(p0, Math.PI, j / NV), r = rho * Math.sin(w), y = yc - rho * Math.cos(w), ri = (rho - dick) * Math.sin(w), yi = yc - (rho - dick) * Math.cos(w);
      for (let i = 0; i <= NA; i++) { const q = Math.PI / 2 + i / NA * Math.PI; P.setXYZ(i * (NV + 1) + j, x + r * Math.sin(q), y, r * Math.cos(q)); }
      [1, -1].forEach((s, m) => { Q.setXYZ(m * 2 * (NV + 1) + j, x + s * r, y, .01); Q.setXYZ((m * 2 + 1) * (NV + 1) + j, x + s * ri, yi, .01); }); }
    P.needsUpdate = Q.needsUpdate = true; V.h.geometry.computeVertexNormals(); V.r.geometry.computeVertexNormals(); const fl = glatt(u, .6, 1); V.h.material.color.copy(cVes).lerp(cPre, fl); V.r.material.color.copy(cRand).lerp(cPreD, fl);
    V.c.set(x, u > 0 ? base + Math.max(h - R, h * .4) : base + R, 0); V.a = a; V.hh = h; uPre.uL.value[k].set(x, a > .03 && u > 0 ? a * (1 - glatt(u, .94, 1)) : 0, 0); V.h.visible = V.r.visible = u < .995; return V;
  }
  /* SNARE-Proteine: ein Strang am Vesikel, einer an der Membran */
  const snM = [mat(F.vSnare), mat(F.tSnare)];
  const snare = VX.map((x, k) => [-1, 1].map(s => [0, 1].map(a => { const m = add(new T.Mesh(new T.BufferGeometry(), snM[a]), 'SNARE-Proteine|Ein Strang sitzt am Vesikel, einer an der Membran. Sie verdrillen sich und ziehen beide zusammen.'); return m; })));
  function formeSnare(k, V, zu, da, kaputt) { [-1, 1].forEach((s, si) => { const x = VX[k], P0 = v3(x + s * 1.0, TH + .42, .34), P1 = v3(x + s * .3, TH + .15, .4), A = v3(x + s * .92, TH - .05, .22), B = v3(V.c.x + s * R * .82, V.c.y - R * .5, .2);
    [0, 1].forEach(a => { const m = snare[k][si][a]; m.visible = da > .02; if (!m.visible) return; const pts = [], n = 16, ende = kaputt && a === 0 ? .42 : 1;
      for (let i = 0; i <= n; i++) { const q = i / n * ende, off = Math.PI * a + q * 13 * (a ? 1 : -1), hx = .085 * Math.cos(off), hz = .085 * Math.sin(off); let l, z;
        if (a) { l = v3(A.x - s * .22 * Math.sin(q * 2.4), A.y + q * .85, .1 + .16 * q); z = v3(lerp(P0.x, P1.x, q), lerp(P0.y, P1.y, q) + hx, lerp(P0.z, P1.z, q) + hz); if (q < .15) z.lerp(A, 1 - q / .15); }
        else { l = v3(B.x + s * .5 * q, B.y - .28 * Math.sin(q * 2.6), .2 + .15 * q); z = v3(lerp(P1.x, P0.x, q), lerp(P1.y, P0.y, q) + hx, lerp(P1.z, P0.z, q) + hz); if (q < .15) z.lerp(B, 1 - q / .15); }
        pts.push(l.lerp(z, zu)); }
      m.geometry.dispose(); m.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 26, .055 * da, 7); }); }); }
  const sensor = VX.map(() => { const m = add(new T.Mesh(kapselGeo(.13, .42), mat(0x2f8fd0)), 'Synaptotagmin|Calcium-Sensor am Vesikel. Bindet Ca²⁺ und gibt den Start für die Verschmelzung.'); return m; });

  /* ---------- Teilchen ---------- */
  const NM = 12, NACH = NM * 3, FREI = freiV.length * 7, EXTRA = 12;
  const mCh = new T.InstancedMesh(kugelK, mat(F.chol, { roughness: .3 }), NACH + FREI + EXTRA), mAc = new T.InstancedMesh(kugelK, mat(F.acet, { roughness: .3 }), NACH * 2 + FREI + EXTRA);
  [mCh, mAc].forEach(m => { m.frustumCulled = false; m.userData.wirftNicht = true; add(m, 'Acetylcholin (ACh)|Transmitter aus zwei Teilen: Cholin (orange) und Acetat (gelb).'); });
  const setz = (m, i, x, y, z, s) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const RC = .135, RAc = .1, AB = .17;
  let ACHJA = 1; const paar = (i, j, x, y, z, w, s) => { setz(mCh, i, x, y, z, RC * s * (ACHJA ? 1 : 1.25)); setz(mAc, j, x + AB * s * Math.cos(w), y + AB * s * Math.sin(w), z + .04 * s, RAc * s * ACHJA); };
  const imVes = n => { const o = []; let g = 0; while (o.length < n && g++ < 4000) { const q = v3(zz(-.5, .5), zz(-.5, .5), zz(-.42, .1)); if (q.length() < .5 && o.every(r => r.distanceTo(q) > .27)) o.push(q); } while (o.length < n) o.push(v3(zz(-.35, .35), zz(-.35, .35), zz(-.4, 0))); return o; };
  const ach = []; VX.forEach((x, k) => imVes(NM).forEach((q, m) => ach.push({ k, m, l: q, w: zz(0, 6.3), i: k * NM + m })));
  /* Ziele: vordere und zweite Reihe Rezeptoren; das mittlere Vesikel versorgt die mittleren Rezeptoren */
  { const pl = { 0: [[0, 0], [0, 1]], 1: [[1, 0], [1, 1], [2, 0], [2, 1]], 2: [[3, 0], [3, 1]] }; ach.forEach(a => { const l = pl[a.k], n = l.length; if (a.m < n * 2) { const [i, sd] = l[a.m % n]; const r = a.m < n ? 0 : 1; a.rez = rez[r * 4 + i]; a.sd = sd ? 1 : -1; } });
    const z = [0, 0, 0, 0, 0]; ach.forEach(a => { a.p1 = v3(VX[a.k] + zz(-.95, .95), zz(-1.05, -.35), zz(-.35, .85)); a.p2 = a.rez ? stelle(a.rez, a.sd).add(v3(a.sd * zz(.1, .3), zz(.45, .8), .1)) : v3(VX[a.k] + zz(-1.7, 1.7), zz(-2.0, -.9), zz(.1, 1.25)); a.site = a.rez ? stelle(a.rez, a.sd).add(v3(a.sd * .05, .02, .06)) : null; });
    const reihe = ach.slice().sort((a, b) => (a.rez ? 1 : 0) - (b.rez ? 1 : 0)); reihe.forEach(a => { const xp = (a.site || a.p2).x; let b = 0, d = 1e9; EX.forEach((x, i) => { const e = Math.abs(x - xp) + z[i] * .55; if (e < d) { d = e; b = i; } }); a.e = b; a.tE = 7.2 + z[b] * .072 + (b % 2) * .03; z[b]++; a.seite = a.i % 2 ? 1 : -1; a.p4 = v3(a.seite * zz(3.2, 5.7), zz(-1.7, -.5), zz(.2, 1)); a.tT = 8.0 + (a.i % 18) / 18 * .3; a.p5 = v3(a.seite * zz(2.2, 4), zz(1.7, 2.6), zz(-.3, .5)); }); }
  const freiL = freiV.map(() => imVes(7));
  const extra = Array.from({ length: EXTRA }, (_, i) => ({ q: v3(-4.4 + i * .8, zz(-1.9, -.6), zz(.6, 1.3)), w: zz(0, 6) }));

  const mNa = L.ionBild('Na⁺', F.na), mCa = L.ionBild('Ca²⁺', F.ca), mMg = L.ionBild('Mg²⁺', '#b3201a'), mCaG = L.ionBild('Ca²⁺', F.ca, '#0b8f76');
  const mPl = L.ladung, ionM = { Na: mNa, Cl: L.ionBild('Cl⁻', L.F.cl), K: L.ionBild('K⁺', L.F.k) };
  const ION = .37;
  const ion = (m, info) => add(new T.Sprite(m), info); const I_CA = 'Calcium-Ion (Ca²⁺)|Außen ist die Konzentration viel höher als im Endknöpfchen. Deshalb strömt es bei offenem Kanal hinein.', I_N = 'Natrium-Ion (Na⁺)|Außen häufig, innen selten. Sein Einstrom depolarisiert die Membran.';
  const stelleIon = (s, x, y, z, g) => { s.visible = g > .03; s.position.set(x, y, z); s.scale.setScalar(ION * g); };
  /* Natrium am Axon: je Kanal drei */
  const naA = []; naAx.forEach((g, i) => { for (let j = 0; j < 3; j++) naA.push({ s: ion(mNa, I_N), g, j, y: g.position.y, i }); });
  /* Calcium: je Kanal vier, zwei davon wandern zum Sensor */
  const caI = []; CAX.forEach((x, i) => { for (let j = 0; j < 4; j++) { const v = j < 2 ? [[0, 0], [0, 1], [1, 2], [2, 2]][i][j] : -1; caI.push({ s: ion(mCa, I_CA), i, j, v, a: v3(x + zz(-.75, .75), zz(-1.25, -.55), zz(.1, .8)), b: v3(x + zz(-.6, .6), zz(1, 1.7), zz(.15, .55)) }); } });
  /* Natrium an den Rezeptoren: vorn je sechs */
  const naR = []; RX.forEach((x, i) => { for (let j = 0; j < 5; j++) naR.push({ s: ion(mNa, I_N), i, j, a: v3(x + zz(-1.05, 1.05), zz(-1.65, -.45), zz(1.0, 1.7)), b: v3(x + zz(-.75, .75), zz(-6.1, -4.9) + (j % 2) * .5, ZP + .35) }); });
  const naM = []; naPo.forEach((g, i) => { for (let j = 0; j < 4; j++) naM.push({ s: ion(mNa, I_N), g, i, a: v3(g.position.x + zz(-.8, .8), YP + zz(.6, 1.4), ZP + zz(.1, .5)), b: v3(g.position.x + zz(-.7, .7), YP - zz(1, 2), ZP + .35), j }); });
  /* Ladungen an den Membranen */
  const lad = []; { let l = 1.2; aussen.forEach(q => { if (q.s < l || q.y < .9) return; l += 1.25; if (naAx.some(g => Math.abs(g.position.y - q.y) < .62 && q.y > 9)) return; [1, -1].forEach(s => { [-.42, TH + .4].forEach((d, inn) => { const sp = new T.Sprite(mPl[inn]); sp.position.set(s * (q.x + q.nx * d), q.y + q.ny * d, .12); G.add(sp); lad.push({ sp, inn, s: q.s, pre: 1 }); }); }); });
    [-12.4, -11.3, -9.05, -6.9, 6.9, 9.05, 11.3, 12.4].forEach(x => { let b = 0; pa.forEach((q, j) => { if (Math.abs(q.x - x) < Math.abs(pa[b].x - x)) b = j; }); [.42, -TH - .4].forEach((d, inn) => { const sp = new T.Sprite(mPl[inn]); sp.position.set(x, YP + d, ZP + .12); G.add(sp); lad.push({ sp, inn, s: poS(b), pre: 0 }); }); }); }

  /* ---------- Gifte und Gegengifte ---------- */
  const gM = mat(F.gift), aM = mat(F.gegen); const zusatz = new T.Group(); G.add(zusatz); let zKey = '', zAnker = [], aAnker = [], boTox = [], naZu = [], caZu = [];
  const stopfen = (m) => { const g = new T.Group(); const k = new T.Mesh(kugel, m); k.scale.set(.34, .26, .34); k.position.y = -.2; const c = new T.Mesh(new T.CylinderGeometry(.2, .13, .5, 16), m); c.position.y = .08; g.add(k, c); return g; };
  const hin = (g, x, y, z, w) => { g.position.set(x, y, z); if (w) g.rotation.z = w; zusatz.add(g); return g; };
  const dreiFinger = () => { const g = new T.Group(); [-.17, 0, .17].forEach((x, i) => { const k = new T.Mesh(kapselGeo(.095, .62), gM); k.position.set(x, -.08 + (i === 1 ? -.07 : 0), 0); k.rotation.z = -x * 1.2; g.add(k); }); const b = new T.Mesh(kugel, gM); b.scale.set(.3, .17, .19); b.position.y = .24; g.add(b); return g; };
  const anti = () => { const g = new T.Group(); const z = (x, y, w, h) => { const k = new T.Mesh(kapselGeo(.07, h), aM); k.position.set(x, y, 0); k.rotation.z = w; g.add(k); }; z(0, -.22, 0, .55); z(-.17, .17, .65, .5); z(.17, .17, -.65, .5); const t = new T.Mesh(kugel, gM); t.scale.setScalar(.15); t.position.set(-.35, .42, 0); g.add(t); const u = t.clone(); u.position.x = .35; g.add(u); return g; };
  function giftBauen(o) { const A = o; const key = [o.gift, o.gegen, o.muster || '', o.st.join(), Math.round(o.E * 20)].join('|'); if (key === zKey) return; zKey = key; while (zusatz.children.length) zusatz.remove(zusatz.children[0]); zAnker = []; aAnker = []; boTox = []; naZu = []; caZu = []; const st = o.st, menge = (i, a) => st[i] === 'aus' ? a : st[i] === 'schwach' ? Math.ceil(a / 2) : 1;
    const G = o.gift;
    if (G === 'TTX') { const n = menge(0, 6); naAx.slice().sort((a, b) => b.userData.seite - a.userData.seite || a.position.y - b.position.y).slice(0, n).forEach(g => { naZu.push(g); const s = g.userData.seite, m = hin(stopfen(gM), g.position.x + s * .62, g.position.y, 0, s * Math.PI / 2); zAnker.push(m.position); }); naPo.slice(0, menge(0, 4)).forEach(g => hin(stopfen(gM), g.position.x, g.position.y + .62, ZP, Math.PI)); }
    if (G === 'CTX') { caZu = [2, 0, 3, 1].slice(0, st[1] === 'aus' ? 4 : st[1] === 'schwach' ? 3 : 1); caZu.forEach(i => zAnker.push(hin(stopfen(gM), CAX[i], TH / 2 - .62, 0).position)); }
    const plus = (l, n, f) => l.slice(0, n).forEach(f);
    if (A.gift === 'WA') trP.forEach(q => { const m = hin(stopfen(gM), q.x - q.nx * .66, q.y - q.ny * .66, 0, q.w); zAnker.push(m.position); });
    if (A.gift === 'WIT') VX.forEach((x, i) => { const g = new T.Group(); for (let a = 0; a < 6; a++) { const k = new T.Mesh(kapselGeo(.15, .95), gM), w = a / 6 * 6.283; k.position.set(.3 * Math.cos(w), 0, .3 * Math.sin(w)); k.rotation.set(.18 * Math.sin(w), 0, -.18 * Math.cos(w)); g.add(k); } hin(g, x + (i === 2 ? -1.45 : 1.45), TH / 2 - .32, .35); zAnker.push(g.position); });
    if (A.gift === 'AGO') rez.forEach(q => { if (!o.besetzt(q)) return; [-1, 1].forEach(sd => { const p = stelle(q, sd), g = new T.Group(), a = new T.Mesh(kapselGeo(.13, .4), gM), b = new T.Mesh(kugel, gM); a.rotation.z = sd * .9; b.scale.setScalar(.15); b.position.set(sd * .24, .12, 0); g.add(a, b); hin(g, p.x + sd * .06, p.y + .03, p.z + .1); if (q.r === 0) zAnker.push(g.position); }); });
    if (A.gift === 'MOD' || o.gegen === 'FLU') rez.forEach(q => { if (q.r > 1) return; const fl = o.gegen === 'FLU', g = new T.Mesh(fl ? kapselGeo(.13, .46) : new T.DodecahedronGeometry(.2), fl ? aM : gM); hin(g, q.x + .62, YR + .12, q.z + .14); g.rotation.z = .5; if (q.r === 0) (fl ? aAnker : zAnker).push(g.position); });
    if (o.gegen === 'NAL') rez.forEach(q => { if (![1, 3].includes(q.i)) return; [-1, 1].forEach(sd => { const p = stelle(q, sd), g = new T.Mesh(kapselGeo(.14, .46), aM); g.rotation.z = sd * .9; hin(g, p.x + sd * .06, p.y + .03, p.z + .1); g.rotation.z = sd * .9; if (q.r === 0) aAnker.push(g.position); }); });
    if (o.gegen === 'ATR') [-3.4, -1.6, .4, 2.2, 4.1].forEach((x, i) => { const g = new T.Mesh(kapselGeo(.13, .48), aM); hin(g, x, -1.15 + (i % 2) * .4, 1.15); g.rotation.z = i; aAnker.push(g.position); });
    if (G === 'MG') { const n = menge(1, 4) + 1; [1, 2, 0, 3].forEach((i, a) => { [[-.45, -.75], [.5, -.95], [0, -.42]].forEach(([dx, dy], b) => { if (b === 2 && a >= n) return; const s = new T.Sprite(mMg); s.scale.setScalar(ION * 1.05); s.position.set(CAX[i] + dx, dy, .45); zusatz.add(s); if (b === 0) zAnker.push(s.position); }); }); }
    if (G === 'BoNT') { const n = o.kaputt; [1, 0, 2].forEach((k, a) => { if (!n[k] && !(a === 0 && !n.some(x => x))) return; const e = enzym(F.gift, .3); hin(e, VX[k] + 1.2, 1.3, .55, .5); boTox.push(e); zAnker.push(e.position); }); }
    if (G === 'CUR' || G === 'BGT' || G === 'SUX') rez.forEach(q => { if (!o.besetzt(q)) return; [-1, 1].forEach(sd => { const p = stelle(q, sd); let g; if (G === 'CUR') { g = new T.Group(); const a = new T.Mesh(kugel, gM); a.scale.set(.24, .2, .2); const b = a.clone(); b.position.x = sd * .26; b.scale.set(.19, .19, .19); g.add(a, b); } else if (G === 'BGT') g = dreiFinger(); else { g = new T.Group(); [[0, F.gift, .15], [.2, F.acet, .1], [.36, F.acet, .1], [.55, F.gift, .15]].forEach(([d, c, r]) => { const k = new T.Mesh(kugel, c === F.gift ? gM : mAc.material); k.scale.setScalar(r); k.position.set(sd * d, d * .35, 0); g.add(k); }); } hin(g, p.x + sd * .05, p.y + (G === 'BGT' ? .12 : .02), p.z + .1); if (q.r === 0) zAnker.push(g.position); }); });
    const zu = Math.round(5 * (1 - o.E)), ord = [2, 1, 3, 0, 4]; if (G === 'OP') ord.forEach((i, a) => { const blockiert = a < Math.max(o.gegen === 'OXI' ? 0 : 1, zu); const m = new T.Mesh(new T.OctahedronGeometry(.23), gM); if (blockiert) { hin(m, EX[i], YE + .3, ZE + .12); zAnker.push(m.position); } else if (o.gegen === 'OXI') { hin(m, EX[i] + .5, YE + .95, ZE + .3); const k = new T.Mesh(kugel, aM); k.scale.setScalar(.2); hin(k, EX[i] + .24, YE + .8, ZE + .35); aAnker.push(k.position); } });
    if (o.gegen === 'NEO') ord.forEach((i, a) => { if (a < zu && !(G === 'OP')) { const m = new T.Mesh(kapselGeo(.14, .5), aM); m.rotation.z = Math.PI / 2; hin(m, EX[i], YE + .3, ZE + .12); m.rotation.z = Math.PI / 2; aAnker.push(m.position); } });
    if (o.gegen === 'AS') [-3, -.7, 1.7, 3.9].forEach((x, i) => { const m = hin(anti(), x, -1.05 + (i % 2) * .25, 1.2, .3 - i * .2); aAnker.push(m.position); });
    if (o.gegen === 'CAL') for (let i = 0; i < 9; i++) { const s = new T.Sprite(mCaG); s.scale.setScalar(ION); s.position.set(-4.4 + i * 1.1, -.75 - (i % 3) * .28, .75); zusatz.add(s); aAnker.push(s.position); }
  }

  /* ---------- Zustand der Szene ---------- */
  let Z = { p: 0, k: 0, o: null };
  function stelle_(p, o, t) {
    const uebersicht = p < 0; p = Math.max(p, 0); const k = uebersicht ? 0 : Math.min(9, Math.floor(p) + 1), f = p - k + 1, ACH = !o.art || o.art === 'ACh', ENZ = ACH || o.art === 'Opioid'; ionArt(o.ion || 'Na'); ache.forEach(g => { g.visible = g.userData.stiel.visible = ENZ; });
    const st = o.st, an = i => st[i] !== 'aus' && st[i] !== 'folge', uebers = k === 0; Z = { p, k, f, o };
    o.kaputt = o.gift === 'BoNT' ? (an(2) ? (st[2] === 'schwach' ? [true, false, true] : [false, false, false]) : [true, true, true]) : [false, false, false];
    const nBes = o.gift === 'SUX' ? 4 : o.gift === 'AGO' ? 2 : (o.gift === 'CUR' || o.gift === 'BGT') ? (st[5] === 'aus' || (st[5] === 'folge' && o.R < .3) ? 4 : st[5] === 'schwach' ? 2 : 1) : 0; const ordn = [1, 3, 0, 2]; o.besetzt = q => ordn.indexOf(q.i) < nBes; giftBauen(o);
    const frei = VX.map((x, i) => an(3) && !o.kaputt[i] && (st[3] !== 'schwach' || i === 1) && (!o.menge || [1, 0, 2].indexOf(i) < o.menge));
    /* 1 Aktionspotenzial am Axon */
    const w1 = lerp(-2, LP - 2.6, lin(p, 0, .95)), st1 = st[0]; let a1 = uebers ? 0 : (1 - glatt(p, 1.62, 2)); if (st1 === 'aus') a1 *= 1 - glatt(p, .22, .42); if (st1 === 'schwach') a1 *= lerp(1, .5, glatt(p, .3, .7));
    uPre.uW.value = w1; uPre.uB.value = lerp(1.3, 3.2, glatt(p, .72, 1)); uPre.uA.value = a1; const wPre = s => uebers ? 0 : a1 * Math.exp(-(((s - w1) / uPre.uB.value) ** 2));
    naAx.forEach(g => g.userData.auf(naZu.includes(g) ? 0 : clamp(wPre(g.userData.s) * 1.3, 0, 1)));
    const zeigA = uebers ? 1 : 1 - glatt(p, 1.3, 1.6) + glatt(p, 8.9, 9); naA.forEach((q, i) => { const s = q.g.userData.seite, kommt = lin(q.g.userData.s + 2, 0, LP - .6) * .95, z = zit(i, t, .035), ein = !naZu.includes(q.g) && (an(0) || kommt < .3) ? glatt(p, kommt - .03 + q.j * .03, kommt + .12 + q.j * .03) : 0; const x = lerp(RA + .85 + q.j * .1, RA - TH - .42 - q.j * .12, ein), y0 = [.0, .42, -.42][q.j]; stelleIon(q.s, s * x + z[0], q.y + y0 * (1 - Math.sin(ein * Math.PI)) + z[1], .3, zeigA); });
    const zeigL = (uebers ? 0 : 1 - glatt(p, 1.9, 2.1)), zeigLP = glatt(p, 6.0, 6.12) * (1 - glatt(p, 7.6, 7.9));
    /* 2 Calcium */
    const offCa = an(1) ? glatt(p, 1.08, 1.25) * (1 - glatt(p, 1.85, 2)) * (st[1] === 'schwach' ? .6 : 1) : (an(0) && o.gift ? glatt(p, 1.08, 1.25) * .25 * (1 - glatt(p, 1.85, 2)) : 0); caK.forEach((g, i) => g.userData.auf(caZu.includes(i) ? 0 : offCa));
    const zeigCa = uebers ? 1 : 1 - glatt(p, 3.05, 3.4) + glatt(p, 8.3, 8.5);
    caI.forEach((q, i) => { const x = CAX[q.i], z = zit(i + 40, t, .045), geht = an(1) && !caZu.includes(q.i) && !(st[1] === 'schwach' && !caZu.length && q.j % 2 && q.v !== 1), e = geht ? lin(p, 1.27 + q.j * .06, 1.62 + q.j * .06) : 0; let X, Y, ZZ;
      if (e < .45) { const u = glatt(e, 0, .45); X = lerp(q.a.x, x, u); Y = lerp(q.a.y, -.4, u); ZZ = lerp(q.a.z, .5, u); } else { const u = glatt(e, .45, 1); X = lerp(x, q.b.x, u * u); Y = lerp(-.4, q.b.y, u); ZZ = lerp(.5, q.b.z, u); }
      if (geht && q.v >= 0) { const u = glatt(p, 1.9 + q.j * .05, 2.18 + q.j * .04), c = andock[q.v].c, d = q.i < q.v + .6 ? -1 : 1; const zs = v3(c.x + d * .2, c.y - .28, .55); X = lerp(X, zs.x, u); Y = lerp(Y, zs.y, u); ZZ = lerp(ZZ, zs.z, u); }
      let g = zeigCa; if (p > 8.3 && k === 9) { const u = glatt(p, 8.68 + (i % 8) * .02, 8.92 + (i % 8) * .01), s = i % 2 ? 1 : -1, P = puP[s > 0 ? 1 : 0]; if (geht) { X = lerp(s * (3.3 + (i % 3) * .5), P.x - P.nx * 1.3, u) ; Y = lerp(2.6 + (i % 4) * .42, P.y - P.ny * 1.3, u); ZZ = .5; } }
      stelleIon(q.s, X + z[0], Y + z[1], ZZ, g); });
    /* 3, 4, 9 Vesikel */
    VX.forEach((x, i) => { const ca = an(2) || st[2] === 'aus', zu = frei[i] ? glatt(p, 2.28, 2.6) : 0, u = frei[i] ? spur(p, [[2.6, 0], [2.61, .02], [3, .34], [3.3, .72], [3.75, .75], [4.12, 1], [8.3, 1], [8.58, .02], [8.6, 0]]) : 0; const hoch = frei[i] ? glatt(p, 8.6, 8.75) * .75 : 0; const wackel = .03 * Math.sin(t * 1.7 + i * 2); const V = formeVesikel(i, x, lerp(.62 + wackel, .02, p > 8.5 ? 1 : zu), u, hoch);
      const da = p > 8.5 ? (frei[i] ? 0 : 1) : 1 - glatt(u, .02, .3); formeSnare(i, V, zu, da, o.kaputt[i]); const s = sensor[i]; s.visible = u < .3 && p < 8.5 || !frei[i]; s.position.set(V.c.x, V.c.y - .42, .42); s.rotation.set(.5, 0, Math.PI / 2); });
    boTox.forEach((e, i) => { e.position.y = 1.28 + .05 * Math.sin(t * 2 + i); });
    freiG.forEach((g, i) => { g.position.y = freiV[i].y + .05 * Math.sin(t * .9 + i * 1.3); });
    /* 5 bis 9 Acetylcholin */
    const abbau = st[7] === 'ok' ? 1 : st[7] === 'schwach' ? .4 : 0; let nr = 0; ACHJA = ACH ? 1 : 0;
    ach.forEach((a, i) => { const V = andock[a.k], z = zit(i, t, .055); let x, y, zz_, s = 1, w = a.w, sp = 0, acX = 0, acY = 0, acS = 1;
      const quet = V.a > .3 ? clamp(V.hh / (2 * R), .3, 1) : 1, l = v3(V.c.x + a.l.x + z[0] * .3, V.c.y + a.l.y * quet + z[1] * .3, a.l.z + .05);
      if (!frei[a.k]) { paar(i, i, l.x, l.y, l.z, w, 1); setz(mAc, NACH + i, 0, 0, 0, 0); return; }
      const raus = lin(p, 3.22 + a.m * .028, 3.62 + a.m * .032); x = l.x; y = l.y; zz_ = l.z;
      if (raus > 0) { const u1 = glatt(raus, 0, .5), u2 = glatt(raus, .5, 1), px = VX[a.k] + a.l.x * .9; x = lerp(lerp(l.x, px, u1), a.p1.x, u2); y = lerp(lerp(l.y, -.05, u1), a.p1.y, u2); zz_ = lerp(lerp(l.z, .12, u1), a.p1.z, u2); }
      const jit = glatt(p, 3.6, 4.1) * (1 - glatt(p, 8.4, 8.6)), d5 = glatt(p, 4.02 + (a.m % 6) * .05, 4.62 + (a.m % 6) * .06); if (d5 > 0) { const b = Math.sin(d5 * Math.PI); x = lerp(x, a.p2.x, d5) + b * .5 * Math.sin(a.i * 2.1 + d5 * 9); y = lerp(y, a.p2.y, d5) + b * .22 * Math.sin(a.i + d5 * 11); zz_ = lerp(zz_, a.p2.z, d5); }
      let fest = 0; if (a.site && !(nBes && o.besetzt(a.rez))) { fest = glatt(p, 5.05 + (a.m % 4) * .05, 5.3 + (a.m % 4) * .05); } if (fest) { x = lerp(x, a.site.x, fest); y = lerp(y, a.site.y, fest); zz_ = lerp(zz_, a.site.z, fest); w = lerp(w, a.sd > 0 ? Math.PI : 0, fest); }
      const weg = abbau && (i * 7 % 10) / 10 < abbau; let fr = 1 - fest;
      if (weg && !ENZ) { const u = glatt(p, 7.05 + (i % 9) * .05, 7.6 + (i % 9) * .05); x = lerp(x, a.p4.x, u); y = lerp(y, a.p4.y, u) + .3 * Math.sin(u * Math.PI); zz_ = lerp(zz_, a.p4.z, u); fr = u > 0 ? 1 : fr; } else if (weg) { const tE = a.tE, u = glatt(p, tE - .13, tE), E = ache[a.e].position; if (u > 0) { x = lerp(x, E.x, u); y = lerp(y, E.y + .28, u) + .5 * Math.sin(u * Math.PI); zz_ = lerp(zz_, E.z + .14, u); w = lerp(w, 0, u); fr = 1 - u; }
        const sl = lin(p, tE + .05, tE + .24); if (sl > 0) { sp = 1; const e = glatt(sl, 0, 1); acX = lerp(E.x + AB, E.x + .9 + (i % 5) * .2, e); acY = lerp(E.y + .28, -.9 - (i % 4) * .25, e); acS = 1 - glatt(p, tE + .3, tE + .5); x = lerp(E.x, a.p4.x, e); y = lerp(E.y + .28, a.p4.y, e) + .25 * Math.sin(e * Math.PI); zz_ = lerp(E.z + .14, a.p4.z, e); fr = e; } }
      else if (abbau === 0 && p > 7 && k === 8 || (!weg && p > 7)) { const g = Math.sin(p * 9 + i); x += .12 * g * (fest ? 0 : 1); }
      const hol = weg && o.art !== 'Opioid' ? lin(p, a.tT, a.tT + .16) : 0; if (hol > 0) { const P = trP[a.seite > 0 ? 1 : 0], u1 = glatt(hol, 0, .55), u2 = glatt(hol, .55, 1); x = lerp(lerp(x, P.x - P.nx * .5, u1), a.p5.x, u2); y = lerp(lerp(y, P.y - P.ny * .5, u1), a.p5.y, u2); zz_ = lerp(lerp(zz_, .4, u1), a.p5.z, u2); }
      if (weg && o.art === 'Opioid') s = 1 - glatt(p, 8, 8.2); let coa = 0; if (weg && p > 8.3 && s) { const tS = 8.42 + (i % 9) * .02; coa = glatt(p, tS, tS + .12); const q = mito.position; if (coa > 0) { sp = 1; acX = lerp(q.x + .3, x + AB, coa); acY = lerp(q.y - .5, y, coa); acS = Math.min(1, coa * 3); if (coa >= 1) sp = 0; w = 0; } const inn = glatt(p, 8.72 + (i % 9) * .012, 8.86 + (i % 9) * .012); if (inn > 0) { x = lerp(x, l.x, inn); y = lerp(y, l.y, inn); zz_ = lerp(zz_, l.z, inn); fr = 0; } }
      if (!weg && p > 8.3) s = 1; 
      x += z[0] * 2 * jit * fr; y += z[1] * 1.6 * jit * fr; zz_ += z[2] * jit * fr; if (raus > .5 && p < 7.9) y = Math.max(y, Math.abs(x) < 5.4 && zz_ < ZP + .2 ? YP + .2 : y);
      setz(mCh, i, x, y, zz_, RC * s * (ACH ? 1 : 1.25)); if (!sp) setz(mAc, i, x + AB * Math.cos(w), y + AB * Math.sin(w), zz_ + .04, RAc * ACHJA); else setz(mAc, i, acX, acY, zz_ + .06, RAc * acS * ACHJA); setz(mAc, NACH + i, 0, 0, 0, 0); });
    freiL.forEach((l, i) => l.forEach((q, j) => { const g = freiG[i].position, n = i * 7 + j; paar(NACH + n, NACH * 2 + n, g.x + q.x, g.y + q.y, g.z + q.z, n * 1.3, 1); }));
    extra.forEach((e, i) => { const z = zit(i + 90, t, .06), da = i < (o.stau || 0) ? 1 : 0; paar(NACH + FREI + i, NACH * 2 + FREI + i, e.q.x + z[0], e.q.y + z[1], e.q.z, e.w, da); });
    mCh.instanceMatrix.needsUpdate = mAc.instanceMatrix.needsUpdate = true;
    /* 6 Rezeptoren und Natrium */
    const bleibt = o.dauer || st[7] === 'aus'; const offen = q => { if (st[5] === 'folge' || st[5] === 'aus') return 0; if (o.gift === 'AGO' && o.besetzt(q)) return 1; const lig = o.gift === 'SUX' ? 1 : (nBes && o.besetzt(q)) ? 0 : (q.r === 2 ? (o.gift === 'SUX' ? 1 : 0) : (q.i === 0 ? frei[0] : q.i === 3 ? frei[2] : frei[1]) ? 1 : 0); if (!lig) return 0; const auf = glatt(p, 5.42, 5.56); return auf * (bleibt ? 1 : 1 - glatt(p, 7.6, 7.74)); };
    rezeptoren(offen); ueK.material.opacity = k >= 5 && k <= 8 ? .26 : .55;
    const zeigN = uebers ? 1 : glatt(p, 4.55, 4.9) * (1 - glatt(p, 8.0, 8.12));
    naR.forEach((q, i) => { const r = rez[q.i], o_ = offen(r) > .02 || (p > 7.6 && st[5] !== 'aus' && st[5] !== 'folge' && !(nBes && o.besetzt(r) && o.gift !== 'SUX') && (q.i === 0 ? frei[0] : q.i === 3 ? frei[2] : frei[1])), z = zit(i + 70, t, .04), ago = o.gift === 'AGO' && o.besetzt(r), e0 = ago ? (t * .22 + q.j * .2 + q.i * .13) % 1 : o_ ? lin(p, 5.52 + q.j * .075, 5.86 + q.j * .075) : 0, e = o.ion === 'K' ? 1 - e0 : e0; let X, Y, ZZ; const po = v3(r.x, YR + .95, ZP + .48), pu = v3(r.x, YR - 1.0, ZP + .55);
      if (e < .4) { const u = glatt(e, 0, .4); X = lerp(q.a.x, po.x, u); Y = lerp(q.a.y, po.y, u); ZZ = lerp(q.a.z, po.z, u); } else if (e < .7) { const u = lin(e, .4, .7); X = po.x; Y = lerp(po.y, pu.y, u); ZZ = lerp(po.z, pu.z, u); } else { const u = glatt(e, .7, 1); X = lerp(pu.x, q.b.x, u); Y = lerp(pu.y, q.b.y, u); ZZ = lerp(pu.z, q.b.z, u); }
      const drin = e > .4 && e < .7 ? 0 : 1; stelleIon(q.s, X + z[0] * drin, Y + z[1] * drin, ZZ, (ago ? Math.min(1, 8 * Math.min(e0, 1 - e0)) : zeigN) * (q.j >= (o.ionen || 4) ? 0 : 1) * (q.j > 3 && uebers ? 0 : 1)); });
    /* 7 Endplattenpotenzial und Muskel-Aktionspotenzial */
    uPost.uH.value = clamp(-o.pegel, 0, 1); const g = clamp((o.pegel - .04) * 1.5, 0, 1); uPost.uG.value = k === 0 ? 0 : g * (o.feuert && p > 6.42 ? 1 - glatt(p, 6.42, 6.6) : 1); uPost.uGB.value = lerp(6, 13, glatt(p, 6, 6.35));
    const apL = o.feuert || o.einmal, w7 = lerp(4, PM + 5, lin(p, 6.42, 6.86)); uPost.uW.value = w7; uPost.uB.value = 3; uPost.uA.value = apL && p > 6.38 && p < 6.95 ? glatt(p, 6.38, 6.45) : 0; const wPo = s => uPost.uA.value * Math.exp(-(((s - w7) / 3) ** 2));
    naPo.forEach(c => c.userData.auf(clamp(wPo(c.userData.s) * 1.3, 0, 1)));
    naM.forEach((q, i) => { const kommt = 6.42 + (q.g.userData.s - 4) / (PM + 1) * .44, e = apL ? glatt(p, kommt - .02 + q.j * .02, kommt + .12 + q.j * .03) : 0, z = zit(i + 120, t, .035), c = q.g.position; let X, Y; if (e < .5) { X = lerp(q.a.x, c.x, glatt(e, 0, .4)); Y = lerp(q.a.y, c.y, e * 2); } else { X = lerp(c.x, q.b.x, glatt(e, .55, 1)); Y = lerp(c.y, q.b.y, (e - .5) * 2); } stelleIon(q.s, X + z[0], Y + z[1], ZP + .35, uebers ? 0 : glatt(p, 5.9, 6.05) * (1 - glatt(p, 7.6, 7.8))); });
    const zieh = o.krampf ? .92 + .08 * Math.sin(t * 9) : apL ? glatt(p, 6.62, 6.86) * (1 - glatt(p, 7.5, 7.9)) : 0; mf.repeat.x = lerp(9, 11.4, zieh); fib.forEach(m => { m.scale.x = m.scale.z = 1 + .14 * zieh; });
    lad.forEach(q => { const w = q.pre ? wPre(q.s) : Math.max(wPo(q.s), 0), za = q.pre ? zeigL : zeigLP, um = w > .42; q.sp.material = mPl[um ? 1 - q.inn : q.inn]; q.sp.visible = za > .03; q.sp.scale.setScalar(.36 * za * (um ? 1.2 : 1)); });
  }


  return { g: G, zeige: stelle_, P: { RA, YP, ZP, TH, R, YR, YE, ZE, VX, CAX, RX, EX, PM, pa }, uPre, uPost, aussen, andock, freiG, sensor, rez, stelle, ache, trP, puP, naAx, naPo, mito, caI, ach, mCh, mAc, NM, trK, fib, anker: () => [zAnker, aAnker] };
};
