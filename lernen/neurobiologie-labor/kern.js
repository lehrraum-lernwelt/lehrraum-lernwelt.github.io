/*
 * Neurobiologie-Labor 3D – gemeinsamer Kern.
 * Bühne (Licht, Kamera, Schatten), Werkstoffe, Baukasten für Zellen, Membranen, Kanäle und Teilchen,
 * Beschriftungen mit Hinweislinien und die Schrittsteuerung. Die acht Modelle liegen in m-*.js und werden
 * erst gebaut, wenn sie zum ersten Mal geöffnet werden.
 * Farbregel (wie im Lernangebot „Synapse“): Kanal und Teilchen haben dieselbe Farbfamilie.
 */
window.Labor = (() => {
  'use strict';
  const T = window.THREE, $ = id => document.getElementById(id), root = document.documentElement;
  const L = { T, $, root, fabrik: {}, ruhig: !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) };
  if (!T) { L.kaputt = 'Die 3D-Bibliothek konnte nicht geladen werden. Bitte lade die Seite neu.'; return L; }

  /* ---------- Farben ---------- */
  const F = L.F = {
    na: '#8d2fc0', k: '#1b9457', cl: '#5b7486', a: '#b0574c', ca: '#1f66e0', chol: 0xf26a0a, acet: 0xffd02e,
    naK: 0xb58ae0, kK: 0x6cc795, clK: 0xa9bac6, caK: 0x7fa9ef, pumpe: 0x2f9c95, atp: 0xffc21a,
    neuron: 0x57aab2, neuronIn: 0xbfe3e2, kern: 0x7a6fd0, mito: 0xd07a4e, golgi: 0xe3a857, er: 0x8fb7e6,
    myelin: 0xf3dfae, myelinSchnitt: 0xd9b56a, vor: 0x8bb56b, muskel: 0xd9806c, muskelIn: 0xf0b3a3,
    astro: 0xe39a5f, mikro: 0x9a86d8, oligo: 0xe8c878, tail: 0xf6e7b4, kopf: 0x9ec9c6,
    ves: 0xf0cf7c, vesRand: 0xc99a35, rez: 0x9a78d6, ache: 0x1e8f5c, gift: 0xd0231c, gegen: 0x0b8f76, trans: 0xe29a4a,
    aktin: 0x4f8fd6, myosin: 0xc6453b, troponin: 0xf2b632, tropo: 0x2c4f86, titin: 0x8a6bbf, glut: 0xff8a14
  };

  /* ---------- Rechnen ---------- */
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
  const glatt = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, lin = (x, a, b) => clamp((x - a) / (b - a), 0, 1), rampe = (x, a, b) => glatt((x - a) / (b - a));
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const zufall = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pfad = pts => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + pts[i].distanceTo(pts[i - 1])); return { pts, L: l, ges: l[l.length - 1] }; };
  const entlang = (p, u, out) => { if (p.ges <= 0) return out.copy(p.pts[p.pts.length - 1]); const s = clamp(u, 0, 1) * p.ges; let i = 1; while (i < p.L.length - 1 && p.L[i] < s) i++; const a = p.L[i - 1], b = p.L[i]; return out.copy(p.pts[i - 1]).lerp(p.pts[i], b > a ? (s - a) / (b - a) : 0); };
  const spur = (p, k) => { if (p <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return lerp(k[i - 1][1], k[i][1], rampe(p, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };
  /* Zittern wie bei der Wärmebewegung, aber wiederholbar */
  const zit = (i, t, a) => L.ruhig ? [0, 0, 0] : [a * (Math.sin(t * 2.3 + i * 1.7) + .6 * Math.sin(t * 5.1 + i * 4.1)), a * (Math.sin(t * 2.9 + i * 2.9) + .6 * Math.sin(t * 4.3 + i * 1.3)), a * .7 * (Math.sin(t * 2.6 + i * 3.7) + .6 * Math.sin(t * 5.7 + i * 2.3))];
  const kurve = pts => new T.CatmullRomCurve3(pts, false, 'centripetal');
  const mV = u => { const r = Math.round(u); return (r < 0 ? '−' + Math.abs(r) : r > 0 ? '+' + r : '0') + ' mV'; };
  Object.assign(L, { clamp, lerp, glatt, lin, rampe, V, zufall, pfad, entlang, spur, zit, kurve, mV });

  /* ---------- Bühne ---------- */
  const ansicht = $('ansicht'), canvas = $('gl');
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { L.kaputt = 'Dieser Browser kann die 3D-Ansicht nicht darstellen (WebGL fehlt). Texte, Werte und Modellgrenzen kannst du trotzdem nutzen.'; return L; }
  let aufl = Math.min(window.devicePixelRatio || 1, 2); renderer.setPixelRatio(aufl);
  renderer.outputEncoding = T.sRGBEncoding; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 260); scene.fog = new T.Fog(0xe9f2ee, 40, 90);
  const himmel = new T.HemisphereLight(0xffffff, 0xcdbfb4, .4), sonne = new T.DirectionalLight(0xffffff, .7), seite = new T.DirectionalLight(0xffe0c0, .22), rueck = new T.DirectionalLight(0xbfe6ff, .25);
  sonne.castShadow = true; sonne.shadow.mapSize.set(2048, 2048); sonne.shadow.bias = -.0006; sonne.shadow.normalBias = .04; sonne.shadow.radius = 4;
  scene.add(himmel, sonne, sonne.target, seite, seite.target, rueck, rueck.target);
  try {
    const st = new T.Scene(); st.background = new T.Color(0x8a9a96);
    const pl = (x, y, z, w, h, c) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); st.add(m); };
    pl(0, 8, 2, 12, 8, 0xffffff); pl(-8, 2, 5, 5, 8, 0xffffff); pl(8, 0, 4, 4, 6, 0xffeedd);
    const gen = new T.PMREMGenerator(renderer); scene.environment = gen.fromScene(st, .035).texture; gen.dispose();
  } catch (e) { /* ohne Spiegelungen geht es auch */ }
  const farbe = c => new T.Color(c).convertSRGBToLinear();
  const uAll = { uGrund: { value: farbe(0xe9f2ee) }, uZeit: { value: 0 }, uDunkel: { value: 0 } };
  Object.assign(L, { renderer, scene, cam, farbe, uAll });

  /* ---------- Werkstoffe ----------
     rand  heller Saum wie im Rasterelektronenmikroskop
     rau   feine organische Unebenheit (Rauschen im Shader), rauF ihre Feinheit
     glas  in der Mitte durchsichtig, am Rand dichter
     welle { uW, uB, uA }  laufende Erregung entlang des Attributs aS
     profil { uP[41], uLen } Spannung an 41 Stellen entlang aS (0 = Ruhe, 1 = voll depolarisiert, −1 = hyperpolarisiert)
     innen Farbe der Schnittfläche (Attribut aC) */
  const RAUSCH = 'float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float rausch(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}\n';
  const mat = (c, o = {}) => {
    const { rand = .3, rau = 0, rauF = 3, glas = 0, welle, profil, innen, ...r } = o;
    const m = new T.MeshStandardMaterial(Object.assign({ color: farbe(c), roughness: .46, metalness: 0, envMapIntensity: .45 }, r));
    if (glas) { m.transparent = true; m.depthWrite = false; }
    const u = { uRand: { value: rand }, uAb: { value: 0 }, uRau: { value: rau }, uRauF: { value: rauF } }; if (innen !== undefined) u.uInnen = { value: farbe(innen) };
    m.userData.u = u; const art = [glas ? 'g' : '', rau ? 'r' : '', welle ? 'w' : '', profil ? 'p' : '', innen !== undefined ? 'i' : ''].join('');
    m.customProgramCacheKey = () => 'labor' + art;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u, uAll, welle || {}, profil || {});
      s.vertexShader = (welle || profil ? 'attribute float aS;varying float vS;' : '') + (profil ? 'uniform float uP[41];uniform float uLen;' : '') + (innen !== undefined ? 'attribute float aC;varying float vC;' : '') + 'varying vec3 vOb;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;' + (welle ? 'vS=aS;' : '') + (profil ? 'float qp=clamp(aS/uLen,0.,.9999)*40.;int ip=int(qp);vS=mix(uP[ip],uP[ip+1],fract(qp));' : '') + (innen !== undefined ? 'vC=aC;' : ''));
      s.fragmentShader = 'uniform float uRand,uAb,uDunkel;uniform vec3 uGrund;varying vec3 vOb;' + (welle || profil ? 'varying float vS;' : '') + (welle ? 'uniform float uW,uB,uA;' : '') + (innen !== undefined ? 'uniform vec3 uInnen;varying float vC;' : '') + (rau ? 'uniform float uRau,uRauF;uniform mat3 normalMatrix;' + RAUSCH : '') + '\n' +
        s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + (innen !== undefined ? 'diffuseColor.rgb=mix(diffuseColor.rgb,uInnen,smoothstep(.4,.6,vC));' : '') + (rau ? 'diffuseColor.rgb*=.86+.28*rausch(vOb*uRauF*.6+7.);' : '') +
          (welle ? 'float dw=(vS-uW)/uB;float gl=clamp(uA*exp(-dw*dw),0.,1.);' : profil ? 'float gl=clamp(vS,0.,1.);float kl=clamp(-vS,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.16,.62),kl*.9);' : 'float gl=0.;') + 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.36,.01),gl*.92);diffuseColor.rgb=mix(diffuseColor.rgb,uGrund,uAb*.72);')
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (rau ? 'vec3 pr=vOb*uRauF;float n0=rausch(pr);vec3 gr=vec3(rausch(pr+vec3(.12,0,0))-n0,rausch(pr+vec3(0,.12,0))-n0,rausch(pr+vec3(0,0,.12))-n0)/.12;vec3 gv=normalMatrix*gr;gv-=normal*dot(gv,normal);normal=normalize(normal-gv*uRau);' : ''))
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fr=pow(1.-clamp(abs(dot(normalize(vViewPosition),normal)),0.,1.),2.6);totalEmissiveRadiance+=(diffuseColor.rgb*.75+.25)*fr*uRand*(1.-uAb*.6);totalEmissiveRadiance+=vec3(.75,.3,.02)*gl*(.55+.45*uDunkel);' + (glas ? 'diffuseColor.a=clamp(mix(diffuseColor.a,1.,fr*.85)+gl*.4,0.,1.)*(1.-uAb*.5);' : ''));
    };
    return m;
  };
  const wellenU = () => ({ uW: { value: -99 }, uB: { value: 1.6 }, uA: { value: 0 } });
  const profilU = len => ({ uP: { value: new Float32Array(41) }, uLen: { value: len } });
  Object.assign(L, { mat, wellenU, profilU });

  /* ---------- Hervorheben: betonte Teile bleiben kräftig, der Rest tritt zurück ---------- */
  const TEILE = L.TEILE = {};
  const TM = L.TM = (name, c, o) => { const m = mat(c, o); (TEILE[name] || (TEILE[name] = { mats: [], v: 0, ziel: 0 })).mats.push(m); return m; };

  /* ---------- Grundformen ---------- */
  const KUGEL = new T.SphereGeometry(1, 28, 20), KUGELK = new T.SphereGeometry(1, 12, 8), KUGELW = new T.SphereGeometry(1, 9, 6);
  const O = new T.Object3D();
  const mesh = (geo, m, par, info) => { const q = new T.Mesh(geo, m); if (par) par.add(q); if (info) q.userData.info = info; return q; };
  const kugel = (r, m, pos, par, info) => { const k = mesh(KUGEL, m, par, info); k.scale.setScalar(r); if (pos) k.position.copy(pos); return k; };
  const geoAus = (pos, idx, extra) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); for (const k in extra || {}) if (extra[k]) g.setAttribute(k, new T.Float32BufferAttribute(extra[k], 1)); g.setIndex(idx); g.computeVertexNormals(); return g; };
  const gitter = (reihen, aS, zu) => { const pos = [], idx = [], S = [], m = reihen[0].length; reihen.forEach((r, i) => r.forEach((q, j) => { pos.push(q[0], q[1], q[2]); if (aS) S.push(aS(i, j)); })); for (let i = 0; i < reihen.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + 1, c = a + m, d = c + 1; idx.push(a, c, b, b, c, d); } const g = geoAus(pos, idx, { aS: aS ? S : null }); if (zu) naht(g, reihen.length, m); return g; };
  function naht(g, n, m) { const N = g.attributes.normal; for (let i = 0; i < n; i++) { const a = i * m, b = a + m - 1, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  const kapsel = (r, h, seg = 14) => { const p = [], n = 7; for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI / 2; p.push(new T.Vector2(Math.max(1e-4, r * Math.cos(a)), -h / 2 + r * Math.sin(a) + r)); } for (let i = 0; i <= n; i++) { const a = i / n * Math.PI / 2; p.push(new T.Vector2(Math.max(1e-4, r * Math.cos(a)), h / 2 - r + r * Math.sin(a))); } return new T.LatheGeometry(p, seg); };
  /* Schlauch mit veränderlicher Dicke; r(u); sA, sB = Werte von aS an Anfang und Ende */
  const rahmen = (k, n) => { const f = k.computeFrenetFrames(n, false), p = k.getSpacedPoints(n); return { p, N: f.normals, B: f.binormals, T: f.tangents }; };
  const schlauch = (k, r, n = 60, m = 14, sA, sB) => { const f = rahmen(k, n), rr = typeof r === 'function' ? r : () => r, R = []; for (let i = 0; i <= n; i++) { const q = f.p[i], a = [], w = rr(i / n); for (let j = 0; j <= m; j++) { const v = j / m * Math.PI * 2, c = Math.cos(v) * w, s = Math.sin(v) * w; a.push([q.x + f.N[i].x * c + f.B[i].x * s, q.y + f.N[i].y * c + f.B[i].y * s, q.z + f.N[i].z * c + f.B[i].z * s]); } R.push(a); } return gitter(R, sA === undefined ? null : i => lerp(sA, sB, i / n), true); };
  const viele = (geo, m, n, par, info) => { const q = new T.InstancedMesh(geo, m, n); q.frustumCulled = false; if (par) par.add(q); if (info) q.userData.info = info; return q; };
  const setz = (m, i, x, y, z, s) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  Object.assign(L, { KUGEL, KUGELK, KUGELW, O, mesh, kugel, geoAus, gitter, kapsel, rahmen, schlauch, viele, setz });

  /* ---------- Organische Körper ----------
     Aus Strecken mit Dicke (Anfang, Ende, Radien, Signalweg) wird eine weich verschmolzene Oberfläche
     (Abstandsfunktion + „Surface Nets“). So wachsen Dendriten ohne Kanten aus dem Zellkörper.
     teil: [ax,ay,az, bx,by,bz, ra, rb, sa, sb]; schnitt(x,y,z) > 0 wird weggeschnitten. */
  function netz(teile, z, o = {}) {
    const K = o.k || .5, KS = o.ks || z * 1.6, schnitt = o.schnitt, N = 8, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    teile.forEach(q => { for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q[i] - q[6], q[i + 3] - q[7]); hi[i] = Math.max(hi[i], q[i] + q[6], q[i + 3] + q[7]); } });
    for (let i = 0; i < 3; i++) { lo[i] -= z * 3; hi[i] += z * 3; }
    const nb = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / (z * N))), halb = z * N * .87, GX = nb[0] * N + 2, GY = nb[1] * N + 2;
    const abst = (q, x, y, zz) => { const bx = q[3] - q[0], by = q[4] - q[1], bz = q[5] - q[2], l = bx * bx + by * by + bz * bz, px = x - q[0], py = y - q[1], pz = zz - q[2], t = l > 0 ? clamp((px * bx + py * by + pz * bz) / l, 0, 1) : 0, dx = px - bx * t, dy = py - by * t, dz = pz - bz * t; abst.t = t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (q[6] + (q[7] - q[6]) * t); };
    const form = (l, x, y, zz) => { let d = 1e9; for (let i = 0; i < l.length; i++) { const e = abst(l[i], x, y, zz), h = Math.max(K - Math.abs(d - e), 0) / K; d = Math.min(d, e) - h * h * K * .25; } return d; };
    const feld = (l, x, y, zz) => { const d = form(l, x, y, zz); if (!schnitt) return d; const c = schnitt(x, y, zz), h = Math.max(KS - Math.abs(d - c), 0) / KS; return Math.max(d, c) + h * h * KS * .25; };
    const pos = [], nor = [], S = [], C = [], idx = [], zelle = new Map(), kanten = [], st = N + 1, w = new Float32Array(st * st * st);
    for (let bz = 0; bz < nb[2]; bz++) for (let by = 0; by < nb[1]; by++) for (let bx = 0; bx < nb[0]; bx++) {
      const x0 = lo[0] + bx * N * z, y0 = lo[1] + by * N * z, z0 = lo[2] + bz * N * z, cx = x0 + N * z / 2, cy = y0 + N * z / 2, cz = z0 + N * z / 2, l = []; let mi = 1e9;
      for (const q of teile) { const d = abst(q, cx, cy, cz); if (d < halb + K + z) l.push(q); if (d < mi) mi = d; }
      if (mi > halb + K * .5 || !l.length) continue; if (mi < -halb && (!schnitt || schnitt(cx, cy, cz) < -halb)) continue;
      for (let k = 0, n = 0; k < st; k++) for (let j = 0; j < st; j++) for (let i = 0; i < st; i++) w[n++] = feld(l, x0 + i * z, y0 + j * z, z0 + k * z);
      for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const e = [0, 1, 2, 3, 4, 5, 6, 7].map(c => w[(k + (c >> 2)) * st * st + (j + (c >> 1 & 1)) * st + i + (c & 1)]); let neg = 0; for (const d of e) if (d < 0) neg++; if (!neg || neg === 8) continue;
        let sx = 0, sy = 0, sz = 0, n = 0; for (const [a, b] of KANTEN) if (e[a] < 0 !== e[b] < 0) { const t = e[a] / (e[a] - e[b]); sx += lerp(a & 1, b & 1, t); sy += lerp(a >> 1 & 1, b >> 1 & 1, t); sz += lerp(a >> 2, b >> 2, t); n++; }
        const x = x0 + (i + sx / n) * z, y = y0 + (j + sy / n) * z, zz = z0 + (k + sz / n) * z, id = ((bz * N + k) * GY + by * N + j) * GX + bx * N + i, h = z * .6;
        zelle.set(id, pos.length / 3); pos.push(x, y, zz);
        let nx = feld(l, x + h, y, zz) - feld(l, x - h, y, zz), ny = feld(l, x, y + h, zz) - feld(l, x, y - h, zz), nz = feld(l, x, y, zz + h) - feld(l, x, y, zz - h); const q = Math.hypot(nx, ny, nz) || 1; nor.push(nx / q, ny / q, nz / q);
        let sw = 0, ss = 0; for (const p of l) { const d = abst(p, x, y, zz), g = Math.exp(-Math.max(d, 0) * 9); sw += g; ss += g * lerp(p[8] || 0, p[9] || 0, abst.t); } S.push(sw > 1e-9 ? ss / sw : 0);
        C.push(schnitt ? clamp(.5 + (schnitt(x, y, zz) - form(l, x, y, zz)) / (z * 1.5), 0, 1) : 0);
        for (let a = 0; a < 3; a++) if (e[0] < 0 !== e[1 << a] < 0) kanten.push(id, a, e[0] < 0 ? 1 : 0);
      }
    }
    const D = [1, GX, GX * GY]; for (let i = 0; i < kanten.length; i += 3) { const id = kanten[i], a = kanten[i + 1], u = D[(a + 1) % 3], v = D[(a + 2) % 3], p = zelle.get(id), q = zelle.get(id - u), r = zelle.get(id - u - v), s = zelle.get(id - v); if (p === undefined || q === undefined || r === undefined || s === undefined) continue; if (kanten[i + 2]) idx.push(p, q, r, p, r, s); else idx.push(p, r, q, p, s, r); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(S, 1)); g.setAttribute('aC', new T.Float32BufferAttribute(C, 1)); g.setIndex(idx); return g;
  }
  const KANTEN = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) KANTEN.push([a, a | b]);
  /* Kurve als Kette von Strecken für netz() */
  const kette = (k, n, r, sA = 0, sB = 0) => { const p = k.getSpacedPoints(n), o = [], rr = typeof r === 'function' ? r : () => r; for (let i = 0; i < n; i++) o.push([p[i].x, p[i].y, p[i].z, p[i + 1].x, p[i + 1].y, p[i + 1].z, rr(i / n), rr((i + 1) / n), lerp(sA, sB, i / n), lerp(sA, sB, (i + 1) / n)]); return o; };
  Object.assign(L, { netz, kette });

  /* ---------- Aufgeschnittener Kanal ----------
     Rundkörper aus Untereinheiten (lappen), vorn um 2·offen aufgeschnitten: Pore und Tore sind sichtbar.
     Maße für eine Membran von −1,1 bis 1,1. */
  function schnittKoerper(aussen, innen, lappen, tiefe, offen, m, ms, par, info) {
    const P = aussen.concat(innen.slice().reverse()), na = aussen.length, n = 44, R = [], welle = (i, f) => i < na ? 1 + tiefe * (Math.abs(Math.sin(lappen * f / 2)) - .6) : 1;
    for (let k = 0; k <= n; k++) { const f = offen + (2 * Math.PI - 2 * offen) * k / n; R.push(P.concat([P[0]]).map(([r, y], i) => { const q = r * welle(i % P.length, f); return [q * Math.sin(f), y, q * Math.cos(f)]; })); }
    const g = new T.Group(), k1 = mesh(gitter(R), m, g, info); k1.material.side = T.DoubleSide;
    const s = T.ShapeUtils.triangulateShape(P.map(q => new T.Vector2(q[0], q[1])), []);
    [offen, 2 * Math.PI - offen].forEach(f => { const pos = []; P.forEach(([r, y], i) => { const q = r * welle(i, f); pos.push(q * Math.sin(f), y, q * Math.cos(f)); }); mesh(geoAus(pos, s.reduce((a, b) => a.concat(b), [])), ms, g, info); });
    if (par) par.add(g); return g;
  }
  const hell = (c, t) => new T.Color(c).lerp(new T.Color(0xffffff), t).getHex();
  /* o: farbe, name (für das Hervorheben), info, r Porenweite, tor 'unten'|'mitte', kugel (Inaktivierungstor), lappen, masse */
  function kanal(par, x, y, z, o) {
    const g = new T.Group(); g.position.set(x, y, z); par.add(g); const f = o.farbe, n = o.name, m = n ? TM(n, f, { rau: .1, rauF: 4 }) : mat(f, { rau: .1, rauF: 4 }), c2 = hell(f, .42), ms = n ? TM(n, c2, { side: T.DoubleSide, roughness: .7, rand: .1 }) : mat(c2, { side: T.DoubleSide, roughness: .7, rand: .1 });
    const p = o.r || .3, a = [[.62, -1.42], [.86, -1.32], [.98, -1.05], [.9, -.6], [.88, 0], [.92, .6], [1.02, 1.05], [.9, 1.36], [.66, 1.48]], i = [[.54, -1.36], [.46, -1.05], [p + .04, -.72], [p, -.3], [p, .25], [p + .08, .65], [.5, 1.0], [.56, 1.4]];
    g.userData.k = schnittKoerper(a, i, o.lappen || 4, .2, o.offen || .92, m, ms, g, o.info);
    if (o.tor) { const mt = n ? TM(o.nTor || n, new T.Color(f).multiplyScalar(.62).getHex(), {}) : mat(new T.Color(f).multiplyScalar(.62).getHex()); const yT = o.tor === 'mitte' ? 0 : -.8; g.userData.fl = [-1, 1].map(s => { const h = new T.Group(); h.position.set(s * (p + .16), yT, 0); const b = mesh(kapsel(.15, p + .34, 12), mt, h, o.info); b.rotation.z = Math.PI / 2; b.position.x = -s * (p + .16) / 2; b.scale.z = 2.1; g.add(h); return h; }); g.userData.auf = w => g.userData.fl.forEach((h, j) => { h.rotation.z = (j ? 1 : -1) * w * 1.32; }); g.userData.auf(0); }
    if (o.kugel) { const mk = n ? TM(o.nKugel || n, new T.Color(f).multiplyScalar(.5).getHex(), {}) : mat(new T.Color(f).multiplyScalar(.5).getHex()); const b = mesh(KUGEL, mk, g, 'Inaktivierungstor|Wie ein Stöpsel an einer Kette. Kurz nach dem Öffnen verschließt es den Kanal von innen, auch wenn das Aktivierungstor noch offen ist.'); b.scale.setScalar(.3); const N = 7, kl = Array.from({ length: N }, () => { const q = mesh(KUGELK, mk, g); q.scale.setScalar(.085); return q; }), A = V(.8, -1.35, .15), E = V(1.35, -2.25, .35), Z = V(0, -1.12, .12); g.userData.stoepsel = (w, t = 0) => { b.position.copy(E).lerp(Z, w); if (w < .95) { b.position.x += .07 * Math.sin(t * 1.7 + x) * (1 - w); b.position.y += .07 * Math.sin(t * 2.3 + x) * (1 - w); } kl.forEach((q, j) => { const u = (j + 1) / (N + 1); q.position.copy(A).lerp(b.position, u); q.position.y -= Math.sin(u * Math.PI) * .32 * (.5 + .5 * w); }); }; g.userData.stoepsel(0); }
    return g;
  }
  Object.assign(L, { schnittKoerper, kanal, hell });

  /* ---------- Membran: zwei Schichten Lipide mit sichtbaren Schwänzen an der Schnittkante ---------- */
  const lipidKopf = new T.SphereGeometry(1, 10, 7);
  function membran(par, o) {
    const { x0, x1, z0, z1, h = () => 0, loch = () => false, farbe: f = F.kopf, farbeIn = f, d = .46, welle, profil, dicke = .92, info = 'Zellmembran|Doppelschicht aus Lipiden: Die Köpfe zeigen nach außen und innen, die Schwänze liegen dazwischen. Ionen kommen nur durch Kanäle und Pumpen hindurch.' } = o, r = zufall(o.seed || 5), listen = [[], []], schw = [];
    let zeile = 0; for (let z = z1; z >= z0; z -= d * .87, zeile++) for (let x = x0 + (zeile % 2) * d / 2; x <= x1; x += d) { if (loch(x, z)) continue; [1, -1].forEach((s, i) => { const jx = zeile ? (r() - .5) * .07 : 0, jy = (r() - .5) * .09; listen[i].push([x + jx, h(x, z) + s * dicke + jy, z]); if (zeile < 2) [-1, 1].forEach(q => schw.push([x + jx + q * .085, h(x, z), z + (zeile ? 0 : .02), s, q, r()])); }); }
    const g = new T.Group(); par.add(g); const ge = lipidKopf.clone(), kopf = [];
    listen.forEach((l, i) => { const G = ge.clone(); if (welle || profil) G.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(l.map(q => o.s ? o.s(q[0], q[2]) : 0)), 1)); const m = viele(G, mat(0xffffff, { welle, profil, roughness: .4, rand: .22 }), l.length, g, info), c = new T.Color(), b = farbe(i ? farbeIn : f); l.forEach((q, j) => { setz(m, j, q[0], q[1], q[2], .245); c.copy(b).multiplyScalar(.93 + .14 * r()); m.setColorAt(j, c); }); kopf.push(m); });
    const sg = new T.TubeGeometry(kurve([V(0, 0, 0), V(.05, -.3, 0), V(-.03, -.56, .02), V(.03, -.84, 0)]), 10, .052, 6), sm = viele(sg, mat(F.tail, { roughness: .55, rand: .15 }), schw.length, g, info); schw.forEach((q, i) => { O.position.set(q[0], q[1] + q[3] * (dicke - .1), q[2]); O.rotation.set(0, q[5] * 6.3, q[3] > 0 ? 0 : Math.PI); O.scale.setScalar(1); O.updateMatrix(); sm.setMatrixAt(i, O.matrix); });
    const n = 60, zi = z1 - d * .5, reihe = (y, z) => Array.from({ length: n + 1 }, (_, i) => { const x = lerp(x0, x1, i / n); return [x, h(x, z) + y, z]; }); mesh(gitter([reihe(-dicke, zi), reihe(dicke, zi)]), mat(new T.Color(F.tail).multiplyScalar(.72).getHex(), { side: T.DoubleSide, roughness: .9, rand: 0 }), g, info);
    g.userData.kopf = kopf; return g;
  }
  L.membran = membran;

  /* ---------- Teilchen ---------- */
  const bilder = {};
  function ionBild(txt, f, rand) { const s = txt + f + (rand || ''); if (bilder[s]) return bilder[s]; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createRadialGradient(44, 36, 4, 64, 64, 62), hx = new T.Color(f), dk = '#' + hx.clone().multiplyScalar(.72).getHexString(); v.addColorStop(0, '#ffffff'); v.addColorStop(.2, '#' + hx.clone().lerp(new T.Color(0xffffff), .35).getHexString()); v.addColorStop(.62, f); v.addColorStop(1, dk); g.fillStyle = v; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.lineWidth = rand ? 9 : 4; g.strokeStyle = rand || 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.stroke(); if (txt) { g.fillStyle = '#fff'; g.font = '800 ' + (txt.length > 3 ? 44 : txt.length > 2 ? 50 : 60) + 'px system-ui,-apple-system,Segoe UI,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 5; g.fillText(txt, 64, 67); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return bilder[s] = new T.SpriteMaterial({ map: t, transparent: true, alphaTest: .35 }); }
  const IONEN = { K: ['K⁺', F.k, .78], Na: ['Na⁺', F.na, .72], Cl: ['Cl⁻', F.cl, .82], A: ['A⁻', F.a, 1.18], Ca: ['Ca²⁺', F.ca, .8] };
  const IONINFO = { K: 'Kalium-Ion (K⁺)|Innen häufig, außen selten.', Na: 'Natrium-Ion (Na⁺)|Außen häufig, innen selten.', Cl: 'Chlorid-Ion (Cl⁻)|Außen häufig, innen selten.', A: 'Organisches Anion (A⁻)|Vor allem Proteine. Zu groß für die Kanäle, bleibt deshalb immer im Zellinneren.', Ca: 'Calcium-Ion (Ca²⁺)|Außen und im Speicher häufig, im Zellplasma sehr selten.' };
  const ion = (typ, par, gr = 1) => { const [t, f, g] = IONEN[typ], s = new T.Sprite(ionBild(t, f)); s.userData.gr = g * gr; s.scale.setScalar(g * gr); s.userData.info = IONINFO[typ]; if (par) par.add(s); return s; };
  const zeigIon = (s, w) => { s.visible = w > .03; s.scale.setScalar(s.userData.gr * w); };
  const ladung = (() => { const z = (plus, f) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.lineCap = 'round'; const s = (w, col) => { g.lineWidth = w; g.strokeStyle = col; g.beginPath(); g.moveTo(14, 32); g.lineTo(50, 32); if (plus) { g.moveTo(32, 14); g.lineTo(32, 50); } g.stroke(); }; s(20, '#fff'); s(11, f); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return new T.SpriteMaterial({ map: t, transparent: true }); }; return [z(1, '#c4291f'), z(0, '#1f5fbf')]; })();
  /* Leuchtfleck */
  const scheinBild = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), v = g.createRadialGradient(64, 64, 0, 64, 64, 64); v.addColorStop(0, 'rgba(255,255,255,1)'); v.addColorStop(.25, 'rgba(255,255,255,.55)'); v.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const schein = (f, gr, par, op = .8) => { const s = new T.Sprite(new T.SpriteMaterial({ map: scheinBild, color: farbe(f), transparent: true, opacity: op, depthWrite: false })); s.scale.setScalar(gr); if (par) par.add(s); return s; };
  /* Schwebteilchen in der Umgebung: geben der Szene Tiefe */
  const schweb = (par, n, box, f = 0x9fc9bd, seed = 3) => { const r = zufall(seed), p = []; for (let i = 0; i < n; i++) p.push(lerp(box[0], box[1], r()), lerp(box[2], box[3], r()), lerp(box[4], box[5], r())); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const q = new T.Points(g, new T.PointsMaterial({ map: scheinBild, size: 1.1, transparent: true, opacity: .32, depthWrite: false, color: farbe(f) })); par.add(q); return q; };
  Object.assign(L, { ionBild, ion, zeigIon, ladung, schein, schweb, IONEN });

  /* ATP: Adenosin mit drei Phosphaten; das dritte lässt sich abtrennen */
  L.atp = (par, gr = 1) => { const g = new T.Group(); par.add(g); const a = mat(0x5a86c9), p = mat(F.atp, { roughness: .35 }), info = 'ATP|Energieträger der Zelle. Beim Abspalten des letzten Phosphats entsteht ADP und Energie wird frei.'; const k = mesh(kapsel(.2, .62), a, g, info); k.rotation.z = Math.PI / 2; k.position.x = -.45; const q = [0, .33, .66].map(x => kugel(.18, p, V(x, 0, 0), g, info)); g.scale.setScalar(gr); g.userData.spalten = w => { q[2].position.set(.66 + w * .8, w * .35, 0); }; return g; };

  /* ---------- Natrium-Kalium-Pumpe: zwei Hälften, die abwechselnd nach innen und nach außen offen sind ----------
     zeige(u): ein Umlauf 0 bis 1; ort(typ, i, u, von, nach): Weg der drei Na⁺ und zwei K⁺ dazu */
  L.pumpe = (par, x, y, z, name) => {
    const g = new T.Group(), info = 'Natrium-Kalium-Pumpe|Befördert je Umlauf unter ATP-Verbrauch 3 Na⁺ nach außen und 2 K⁺ nach innen.'; g.position.set(x, y, z); par.add(g); const halb = [-1, 1].map(s => { const h = new T.Group(); g.add(h); const t = [[s * 1.0, -1.1, -.1, s * .98, 1.2, -.1, .62, .6, 0, 0], [s * .75, 1.35, -.2, s * .95, 1.5, 0, .45, .5, 0, 0], [s * 1.15, -1.9, -.1, s * 1.0, -1.7, .1, .78, .7, 0, 0], [s * .8, 0, -.75, s * .3, .1, -.95, .55, .5, 0, 0], [s * .7, -1.2, -.8, s * .4, -1.3, -.95, .55, .5, 0, 0]]; mesh(netz(t, .1, { k: .4, schnitt: (a, b, c) => Math.max(c - .35, s > 0 ? -a - .03 : a - .03) }), TM(name || 'pumpe', F.pumpe, { rau: .16, rauF: 3, innen: hell(F.pumpe, .5), side: T.DoubleSide }), h, info); return h; });
    const at = L.atp(g, .8), site = { Na: [V(-.12, .42, .1), V(.12, -.06, .2), V(-.08, -.52, .1)], K: [V(-.02, .3, .15), V(.02, -.35, .15)] }, q = V(0, 0, 0);
    /* offen: +1 nach außen, −1 nach innen */
    const o = { g, site, offen: u => u < .4 ? -1 : u < .5 ? lerp(-1, 1, glatt((u - .4) / .1)) : u < .78 ? 1 : u < .88 ? lerp(1, -1, glatt((u - .78) / .1)) : -1,
      zeige(u, aktiv = 1) { const w = aktiv ? o.offen(u) : -1; halb.forEach((h, i) => { const s = i ? 1 : -1; h.rotation.z = -s * w * .17; h.position.x = s * .13; }); at.visible = aktiv > 0; const n = rampe(u, .2, .32); at.position.set(lerp(3.2, 1.75, n), lerp(-4.2, -2.75, n), .6); at.rotation.z = lerp(-.8, .35, n); at.userData.spalten(rampe(u, .36, .48)); at.scale.setScalar(.8 * rampe(u, .06, .18) * (1 - rampe(u, .62, .76))); },
      ort(typ, i, u, von, nach, out = q) { const s = site[typ][i], raus = typ === 'Na', a = raus ? .02 + i * .05 : .55 + i * .05, b = raus ? .53 + i * .03 : .87 + i * .025, m = raus ? -1 : 1; const ein = V(x, y + m * 1.9, z + .25), aus = V(x, y - m * 1.9, z + .25), S = V(x + s.x, y + s.y, z + s.z); const e = lin(u, a, a + .17), f = lin(u, b, b + .12); if (f > 0) return f < .5 ? out.copy(S).lerp(aus, glatt(f * 2)) : out.copy(aus).lerp(nach, glatt(f * 2 - 1)); return e < .55 ? out.copy(von).lerp(ein, glatt(e / .55)) : out.copy(ein).lerp(S, glatt((e - .55) / .45)); } };
    o.zeige(0, 0); return o;
  };
  /* Pfeil (Länge einstellbar), Spitze zeigt nach +y */
  L.pfeil = (par, f) => { const g = new T.Group(), m = mat(f, { roughness: .35 }); par.add(g); const s = mesh(new T.CylinderGeometry(.17, .17, 1, 18), m, g), k = mesh(new T.ConeGeometry(.42, .8, 24), m, g); g.userData.setL = l => { const q = Math.max(l - .8, .01); s.scale.y = q; s.position.y = q / 2; k.position.y = q + .4; g.visible = l > .3; }; g.userData.setL(.001); return g; };
  /* Zuckerketten auf der Außenseite der Membran */
  L.zucker = (par, plaetze, f = 0xa9cf86) => { const r = zufall(8), l = []; plaetze.forEach(([x, y, z]) => { let q = V(x, y, z); const n = 4 + Math.floor(r() * 4); for (let i = 0; i < n; i++) { l.push(q.clone()); q = q.clone().add(V((r() - .5) * .2, .19, (r() - .5) * .2)); if (i === 2) { const e = q.clone().add(V(.2, .05, 0)); l.push(e, e.clone().add(V(.12, .16, 0))); } } }); const m = viele(KUGELK, mat(f), l.length, par, 'Zuckerketten|Sie sitzen außen auf der Membran und dienen zum Beispiel der Zellerkennung.'); l.forEach((q, i) => setz(m, i, q.x, q.y, q.z, .11)); };
  /* Fasern des Zellskeletts im Hintergrund */
  L.skelett = (par, n, b, seed = 4) => { const r = zufall(seed), m = mat(0x9fcfc6, { rau: .2, rauF: 6 }); for (let i = 0; i < n; i++) { const y = lerp(b[2], b[3], (i + r()) / n), z = lerp(b[4], b[5], r()), d = (r() - .5) * 2.4; mesh(schlauch(kurve([V(b[0], y - d, z), V(lerp(b[0], b[1], .35), y + (r() - .5), z + (r() - .5)), V(lerp(b[0], b[1], .7), y + (r() - .5), z), V(b[1], y + d, z)]), .1 + r() * .09, 50, 8), m, par, 'Zellskelett|Proteinfasern, die der Zelle Form geben.'); } };

  /* Mitochondrium, der Länge nach aufgeschnitten */
  L.mito = (par, gr = 1) => { const g = new T.Group(), info = 'Mitochondrium|Stellt durch Zellatmung ATP bereit. Nervenzellen haben einen hohen Energiebedarf, unter anderem für die Natrium-Kalium-Ionenpumpe.'; const h = mesh(new T.SphereGeometry(1, 32, 18, 0, Math.PI), TM('mito', F.mito, { side: T.DoubleSide, rau: .12 }), g, info); h.rotation.y = Math.PI; h.scale.set(1.35, .68, .62); const r = mesh(new T.TorusGeometry(1, .07, 8, 44), TM('mito', 0xf0ab86), g, info); r.scale.set(1.35, .68, 1); const c = TM('mito', 0xf6cdb2); for (let i = -3; i <= 3; i++) { const o = i % 2 ? 1 : -1, l = .52 * Math.sqrt(Math.max(.1, 1 - (i * .33 / 1.3) ** 2)), q = mesh(kapsel(.075, l * 1.3, 8), c, g, info); q.position.set(i * .33, o * l * .32, -.1); q.scale.z = 2.2; } g.scale.setScalar(gr); if (par) par.add(g); return g; };

  /* ---------- Beschriftungen ---------- */
  const ebene = $('beschriftungen'), NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'linien'); svg.setAttribute('aria-hidden', 'true'); ebene.appendChild(svg);
  const LABELS = L.LABELS = []; let aktivInfo = null; const P = V(0, 0, 0);
  /* o: zone (hervorgehobener Bereich), d: [dx, dy] Lage relativ zum Ankerpunkt in Pixeln */
  L.beschriftung = (id, text, pos, info, o = {}) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lbl' + (o.zone ? ' zone' : ''); b.textContent = text; b.hidden = true; ebene.appendChild(b);
    const l = document.createElementNS(NS, 'line'), c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 3.5); svg.append(l, c);
    const q = { id, text, pos, info, b, l, c, d: o.d, sichtbar: false, teil: o.teil || null, fokus: o.fokus || null, x: null }; b.addEventListener('click', () => zeigeInfo(q)); LABELS.push(q); return q;
  };
  L.setzeText = (q, t) => { if (q.text !== t) { q.text = t; q.b.textContent = t; q.w = 0; } };
  function infoZeigen(titel, text) { $('infotitel').textContent = titel; $('infotext').textContent = text; $('infokarte').hidden = false; }
  function zeigeInfo(q) { if (!q.info) return; infoZeigen(q.text, q.info); LABELS.forEach(o => o.b.classList.toggle('an', o === q)); aktivInfo = q; for (const k in TEILE) TEILE[k].manuell = false; if (q.teil) q.teil.split(' ').forEach(t => { if (TEILE[t]) TEILE[t].manuell = true; }); if (q.fokus) fokus = q.fokus; }
  function infoSchliessen() { $('infokarte').hidden = true; aktivInfo = null; LABELS.forEach(o => o.b.classList.remove('an')); for (const k in TEILE) TEILE[k].manuell = false; }
  $('infozu').addEventListener('click', () => { infoSchliessen(); fokus = null; });
  L.zeigeInfo = zeigeInfo;
  let labelAn = true;
  /* Flächen der Bedienelemente, auf denen keine Beschriftung liegen darf (neu gemessen zweimal je Sekunde) */
  let spZ = null, spT = 0, engT = 0;
  function sperren() {
    const t = performance.now(); if (spZ && t - spT < 500) return spZ; spT = t; spZ = [];
    const nimm = (e, r) => { if (e.hidden || !e.offsetWidth) return; const unten = e.offsetTop > H / 2; spZ.push([e.offsetLeft < 20 ? 0 : e.offsetLeft - r, unten ? e.offsetTop - r : 0, e.offsetWidth + r * 2 + 8, unten ? H - e.offsetTop + r : e.offsetTop + e.offsetHeight + r]); };
    nimm(ansicht.querySelector('.unten'), 6); nimm(ansicht.querySelector('.oben'), 6); nimm($('geste'), 4); nimm($('legende'), 5); return spZ;
  }
  function beschriften(dt, sofort) {
    const w = W, h = H, l = [], sk = clamp(w / 860, .62, 1.35), m = [w / 2, h / 2]; svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    LABELS.forEach(q => { let an = q.sichtbar && labelAn; if (an) { P.copy(typeof q.pos === 'function' ? q.pos() : q.pos).project(cam); q.ax = (P.x + 1) / 2 * w; q.ay = (1 - P.y) / 2 * h; an = P.z < 1 && q.ax > -20 && q.ax < w + 20 && q.ay > -20 && q.ay < h + 20; } if (q.b.hidden === an) { q.b.hidden = !an; q.l.style.display = q.c.style.display = an ? '' : 'none'; if (!an) q.x = null; } if (!an) return; if (!q.w || q.W !== w) { q.w = q.b.offsetWidth; q.h = q.b.offsetHeight; q.W = w; }
      let dx, dy; if (q.d) { dx = q.d[0] * sk; dy = q.d[1] * sk; } else { dx = q.ax - m[0]; dy = q.ay - m[1]; const e = Math.hypot(dx, dy) || 1; dx = dx / e * 74 * sk; dy = (dy < 0 ? -1 : 1) * Math.max(34, Math.abs(dy / e * 62)) * sk; } q.zx = q.ax + dx; q.zy = q.ay + dy; l.push(q); });
    const sp = sperren();
    for (let r = 0; r < 10; r++) { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], ox = (a.w + b.w) / 2 + 8 - Math.abs(a.zx - b.zx), oy = (a.h + b.h) / 2 + 6 - Math.abs(a.zy - b.zy); if (ox > 0 && oy > 0) { const s = a.zy <= b.zy ? 1 : -1; a.zy -= s * oy / 2; b.zy += s * oy / 2; } }
      l.forEach(a => { a.zx = clamp(a.zx, a.w / 2 + 6, Math.max(a.w / 2 + 6, w - a.w / 2 - 6)); a.zy = clamp(a.zy, a.h / 2 + 6, h - a.h / 2 - 6); sp.forEach(([x, y, b, c]) => { const ox = Math.min(a.zx + a.w / 2 - x, x + b - a.zx + a.w / 2), oy = Math.min(a.zy + a.h / 2 - y, y + c - a.zy + a.h / 2); if (ox > 0 && oy > 0) { if (y === 0) a.zy = y + c + a.h / 2; else a.zy = y - a.h / 2; } }); }); }
    /* Zu wenig Platz (Handy): Was sich noch überdeckt, wird nur als Punkt gezeigt */
    const jetzt = performance.now(); if (sofort || jetzt - engT > 700) { engT = jetzt; const da = []; l.forEach(a => { a.eng = da.some(b => (a.w + b.w) / 2 - Math.abs(a.zx - b.zx) > 5 && (a.h + b.h) / 2 - Math.abs(a.zy - b.zy) > 5); if (!a.eng) da.push(a); }); }
    l.forEach(q => { const z = q.eng && !q.b.classList.contains('an') ? 'hidden' : ''; if (q.b.style.visibility !== z) { q.b.style.visibility = z; q.l.style.visibility = z; } });
    const u = sofort || L.ruhig ? 1 : 1 - Math.exp(-dt * 9);
    l.forEach(q => { if (q.x === null) { q.x = q.zx; q.y = q.zy; } else { q.x = lerp(q.x, q.zx, u); q.y = lerp(q.y, q.zy, u); } q.b.style.transform = `translate(${(q.x - q.w / 2).toFixed(1)}px,${(q.y - q.h / 2).toFixed(1)}px)`; const x1 = clamp(q.ax, q.x - q.w / 2 + 8, q.x + q.w / 2 - 8), y1 = clamp(q.ay, q.y - q.h / 2 + 2, q.y + q.h / 2 - 2); q.l.setAttribute('x1', x1); q.l.setAttribute('y1', y1); q.l.setAttribute('x2', q.ax); q.l.setAttribute('y2', q.ay); q.c.setAttribute('cx', q.ax); q.c.setAttribute('cy', q.ay); });
  }

  /* ---------- Legende und Hell/Dunkel ---------- */
  L.legende = l => { const e = $('legende'); spZ = null; e.scrollLeft = 0; e.hidden = !l; if (l) e.innerHTML = l.map(d => `<span class="chip"><i style="background:${typeof d[0] === 'number' ? '#' + new T.Color(d[0]).getHexString() : d[0]}"></i>${d[1]}</span>`).join(''); };
  const css = n => getComputedStyle(root).getPropertyValue(n).trim(); L.css = css;
  const istDunkel = () => { const d = root.getAttribute('data-design'); return d ? d === 'dunkel' : !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }; L.istDunkel = istDunkel;
  function design() { const d = istDunkel(), g = d ? 0x0b2f26 : 0xe9f2ee; scene.fog.color.copy(farbe(g)); uAll.uGrund.value.copy(farbe(d ? 0x1b473b : 0xdfe9e5)); uAll.uDunkel.value = d ? 1 : 0; himmel.intensity = d ? .3 : .42; himmel.groundColor.set(d ? 0x27463f : 0xcdbfb4); sonne.intensity = d ? .66 : .7; rueck.intensity = d ? .6 : .25; if (modul && modul.legende) L.legende(modul.schrittLegende === false ? null : modul.legende); if (modul && modul.malen) modul.malen(); }
  L.design = design;

  /* ---------- Diagrammfläche: scharf auf jedem Bildschirm ---------- */
  L.flaeche = id => { const c = $(id), x = c.getContext('2d'); let w = 0, h = 0; return { c, x, neu() { const d = Math.min(window.devicePixelRatio || 1, 2), nw = c.clientWidth, nh = c.clientHeight; if (!nw || !nh) return null; if (nw !== w || nh !== h || c.width !== Math.round(nw * d)) { w = nw; h = nh; c.width = Math.round(w * d); c.height = Math.round(h * d); } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h }; } }; };

  /* ---------- Schritte und Kamera ----------
     schritt.k = [x, y, z, Breite, Höhe, Drehung°, Neigung°]: dieser Ausschnitt passt immer ganz ins Bild */
  let modul = null, name = '', W = 1, H = 1, fokus = null, ist = null, tempo = L.ruhig ? .5 : 1, laeuft = true, zeit = 0, frisch = true;
  const nutz = { az: 0, el: 0, zo: 1, zAz: 0, zEl: 0, zZo: 1 };
  L.schritt = 0; L.uebergang = 1; L.dauer = 2;
  function kamera(dt, sofort) {
    const s = modul.schritte[L.schritt], z = fokus || (modul.blick && modul.blick(L.schritt)) || s.k; if (!ist || sofort || L.ruhig) ist = z.slice(); else { const u = 1 - Math.exp(-dt * 2.8); ist = ist.map((v, i) => lerp(v, z[i] === undefined ? v : z[i], u)); }
    const n = sofort ? 1 : 1 - Math.exp(-dt * 10); nutz.az = lerp(nutz.az, nutz.zAz, n); nutz.el = lerp(nutz.el, nutz.zEl, n); nutz.zo = lerp(nutz.zo, nutz.zZo, n);
    const [x, y, zz, w, h, az, el] = ist, tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max(h / 2 / tan, w / 2 / tan / (W / H)) / nutz.zo, treib = L.ruhig ? 0 : 1.6 * Math.sin(zeitEcht * .22), a = (az + nutz.az + treib) * Math.PI / 180, e = clamp(el + nutz.el, -85, 85) * Math.PI / 180;
    cam.position.set(x + d * Math.sin(a) * Math.cos(e), y + d * Math.sin(e), zz + d * Math.cos(a) * Math.cos(e)); cam.lookAt(x, y, zz); cam.near = Math.max(.3, d * .05); cam.far = d + 160; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); scene.fog.near = d + (modul.nebel || [10, 34])[0]; scene.fog.far = d + (modul.nebel || [10, 34])[1];
    const r = Math.max(w, h) * .75 + 3; [sonne, seite, rueck].forEach(q => q.target.position.set(x, y, zz)); sonne.position.set(x - 6 * r / 8, y + 12 * r / 8, zz + 12 * r / 8); seite.position.set(x + 12, y - 4, zz + 8); rueck.position.set(x + 4, y + 5, zz - 14); const c = sonne.shadow.camera; if (Math.abs(c.right - r) > r * .04) { c.left = c.bottom = -r; c.right = c.top = r; c.near = .5; c.far = r * 5; c.updateProjectionMatrix(); }
  }
  function gehe(i) {
    i = clamp(i, 0, modul.schritte.length - 1); const alt = L.schritt; L.schritt = i; L.uebergang = 0; L.dauer = modul.schritte[i].dauer || 2; infoSchliessen(); fokus = null; const s = modul.schritte[i];
    for (const k in modul.lbl || {}) modul.lbl[k].sichtbar = false; (s.lbl || '').split(' ').forEach(k => { if (k && modul.lbl[k]) modul.lbl[k].sichtbar = true; });
    for (const k in TEILE) TEILE[k].ziel = 0; (s.hl || '').split(' ').forEach(k => { if (TEILE[k]) TEILE[k].ziel = 1; });
    modul.betreten(i, alt); texte(); try { history.replaceState(null, '', '#' + name + (i ? '-' + (i + 1) : '')); } catch (e) { /* lokal geöffnet */ }
  }
  L.gehe = gehe;
  /* Bildwechsel ohne Kamerafahrt, wenn ein Modell zwischen zwei Größenordnungen springt */
  L.springe = () => { ist = null; };
  function texte() {
    const s = modul.schritte[L.schritt], n = modul.schritte.length; $('phase').textContent = s.phase; $('zaehler').textContent = `Schritt ${L.schritt + 1} von ${n}`; $('schrittTitel').textContent = s.titel; $('schrittText').innerHTML = s.text; $('hinweis').textContent = s.hinweis || ''; $('hinweisBox').hidden = !s.hinweis; $('zurueck').disabled = !L.schritt; $('weiter').disabled = L.schritt === n - 1; $('s-text').scrollTop = 0;
    const p = $('punkte'); if (p.children.length !== n || p.dataset.m !== name) { p.dataset.m = name; p.innerHTML = ''; modul.schritte.forEach((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Schritt ${i + 1}: ${q.titel}`); b.title = q.titel; b.addEventListener('click', () => gehe(i)); p.appendChild(b); }); }
    [...p.children].forEach((b, i) => { b.className = i === L.schritt ? 'jetzt' : i < L.schritt ? 'war' : ''; if (i === L.schritt) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
  }
  function extra() { $('extraReiter').textContent = modul.extraTitel; $('s-extra').innerHTML = modul.extraHTML(); $('s-extra').querySelectorAll('[data-teil]').forEach(b => b.addEventListener('click', () => modul.teilWaehlen(b.dataset.teil))); $('s-extra').querySelectorAll('[data-schritt]').forEach(b => b.addEventListener('click', () => gehe(+b.dataset.schritt))); $('grenzen').innerHTML = modul.grenzen.map(g => `<li>${g}</li>`).join(''); }
  const LEISTEN = { rp: 'rpleiste', ap: 'apleiste', ew: 'ewleiste', sy: 'syleiste', mk: 'mkleiste', vr: 'vrleiste', na: 'naleiste' };
  function waehlen(n, i = 0) {
    if (!L.fabrik[n]) n = 'nz'; name = n; document.querySelectorAll('.module [data-mod]').forEach(b => { const an = b.dataset.mod === n; b.setAttribute('aria-selected', an ? 'true' : 'false'); if (an && b.scrollIntoView) { const r = b.parentNode.parentNode; r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; } });
    for (const k in LEISTEN) $(LEISTEN[k]).hidden = k !== n; $('naInfo').hidden = n !== 'na'; $('apLive').hidden = true; L.legende(null); LABELS.forEach(q => { q.sichtbar = false; });
    const da = L.module[n], fertig = () => {
      const m = L.module[n] || (L.module[n] = bauen(n)); if (name !== n) return; for (const k in L.module) L.module[k].g.visible = L.module[k] === m; modul = m; L.modul = m; extra(); nutz.zAz = nutz.zEl = nutz.az = nutz.el = 0; nutz.zZo = nutz.zo = 1; L.schritt = 0; design(); gehe(i); L.uebergang = 1; ist = null; frisch = true; ansicht.classList.remove('laedt');
    };
    if (da) fertig(); else { ansicht.classList.add('laedt'); setTimeout(fertig, 40); }
  }
  function bauen(n) { const m = L.fabrik[n](); scene.add(m.g); m.g.traverse(q => { if (!q.isMesh) return; const ma = q.material; if (!ma.transparent && !q.userData.ohneSchatten) { q.castShadow = !q.userData.wirftNicht; q.receiveShadow = true; } }); return m; }
  L.module = {};

  /* ---------- Bedienung ---------- */
  document.querySelectorAll('.module [data-mod]').forEach(b => b.addEventListener('click', () => { if (b.dataset.mod !== name) waehlen(b.dataset.mod); }));
  $('weiter').addEventListener('click', () => gehe(L.schritt + 1)); $('zurueck').addEventListener('click', () => gehe(L.schritt - 1));
  const zentrieren = () => { nutz.zAz = nutz.zEl = 0; nutz.zZo = 1; fokus = null; };
  $('neu').addEventListener('click', () => { zentrieren(); gehe(L.schritt); }); $('zentrieren').addEventListener('click', zentrieren);
  const setzeTempo = v => { tempo = v; $('tempo').value = v; $('tempoAus').textContent = String(Math.round(v * 100) / 100).replace('.', ',') + '×'; };
  $('tempo').addEventListener('input', function () { setzeTempo(+this.value); }); $('tempoAus').addEventListener('click', () => setzeTempo(tempo > .5 ? .5 : tempo > .25 ? .2 : 1)); setzeTempo(tempo);
  $('pause').addEventListener('click', () => { laeuft = !laeuft; $('pause').classList.toggle('steht', !laeuft); $('pause').setAttribute('aria-label', laeuft ? 'Anhalten' : 'Weiterlaufen lassen'); });
  $('namen').addEventListener('click', () => { labelAn = !labelAn; $('namen').setAttribute('aria-pressed', labelAn ? 'true' : 'false'); });
  document.addEventListener('keydown', e => { const t = e.target; if (t && /^(INPUT|SELECT|CANVAS)$/.test(t.tagName)) return; if (e.key === 'ArrowRight') gehe(L.schritt + 1); else if (e.key === 'ArrowLeft') gehe(L.schritt - 1); });
  document.querySelectorAll('.reiter [data-seite]').forEach(b => b.addEventListener('click', () => document.querySelectorAll('.reiter [data-seite]').forEach(o => { const an = o === b; o.setAttribute('aria-selected', an ? 'true' : 'false'); $(o.dataset.seite).classList.toggle('an', an); })));
  $('design').addEventListener('click', () => { root.setAttribute('data-design', istDunkel() ? 'hell' : 'dunkel'); try { localStorage.setItem('lehrraum-design', root.getAttribute('data-design')); } catch (e) { /* ohne Speicher */ } design(); });
  if (window.matchMedia) { const q = matchMedia('(prefers-color-scheme: dark)'); if (q.addEventListener) q.addEventListener('change', design); }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); L.stopp = true; const f = $('fehlschlag'); f.textContent = 'Die 3D-Ansicht wurde vom Gerät beendet, meist aus Speichermangel. Bitte lade die Seite neu.'; f.style.display = 'flex'; });
  const zeiger = new Map(); let weg = 0, abst = 0; const schmal = () => window.innerWidth < 821 || window.innerHeight > window.innerWidth;
  canvas.addEventListener('pointerdown', e => { $('geste').hidden = true; zeiger.set(e.pointerId, [e.clientX, e.clientY]); weg = 0; abst = 0; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } });
  canvas.addEventListener('pointermove', e => { const a = zeiger.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; zeiger.set(e.pointerId, [e.clientX, e.clientY]); weg += Math.abs(dx) + Math.abs(dy); if (zeiger.size === 1) { nutz.zAz -= dx * .32; nutz.zEl = clamp(nutz.zEl + dy * .28, -80, 80); } else { const [p, q] = [...zeiger.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (abst) nutz.zZo = clamp(nutz.zZo * d / abst, .5, 5); abst = d; weg += 20; } });
  const los = e => { if (!zeiger.delete(e.pointerId)) return; abst = 0; if (e.type === 'pointerup' && weg < 7) tippen(e); }; canvas.addEventListener('pointerup', los); canvas.addEventListener('pointercancel', los);
  canvas.addEventListener('wheel', e => { e.preventDefault(); nutz.zZo = clamp(nutz.zZo * Math.exp(-e.deltaY * .0014), .5, 5); }, { passive: false });
  const strahl = new T.Raycaster(); function tippen(e) { const b = canvas.getBoundingClientRect(); strahl.setFromCamera({ x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2 }, cam); const t = strahl.intersectObject(modul.g, true).find(q => { for (let o = q.object; o; o = o.parent) if (!o.visible) return false; return q.object.userData.info; }); if (t) { const [a, c] = t.object.userData.info.split('|'); infoSchliessen(); infoZeigen(a, c); } else infoSchliessen(); }
  if (schmal()) $('geste').hidden = true; else setTimeout(() => { $('geste').hidden = true; }, 9000);

  /* ---------- Bildschleife ---------- */
  let zeitEcht = 0, vorher = 0, langsam = 0, bilderZahl = 0;
  function groesse() { const w = ansicht.clientWidth, h = ansicht.clientHeight; if (!w || !h) return false; if (w !== W || h !== H || frisch) { W = w; H = h; renderer.setSize(w, h, false); cam.aspect = w / h; frisch = false; if (modul.malen) modul.malen(); return true; } return null; }
  L.bild = (dtE, zwang) => {
    if (!modul) return; const g = groesse(); if (g === false) return; const sofort = !!g || zwang; if (!laeuft) { kamera(dtE, sofort); beschriften(dtE, sofort); renderer.render(scene, cam); return; }
    const dt = dtE * tempo; zeitEcht += dtE; zeit += dt; uAll.uZeit.value = zeit; if (L.uebergang < 1) L.uebergang = Math.min(1, L.uebergang + dt / L.dauer);
    let betont = 0; for (const k in TEILE) { const t = TEILE[k], z = Math.max(t.ziel, t.manuell ? 1 : 0); t.v += (z - t.v) * Math.min(1, dtE * 5); betont = Math.max(betont, t.v); }
    L.betont = betont; for (const k in TEILE) { const t = TEILE[k], u = t.fest ? 0 : betont * (1 - t.v); t.mats.forEach(m => { m.userData.u.uAb.value = u * (modul.zurueck === undefined ? .55 : modul.zurueck); }); }
    modul.tick(dt, zeit); kamera(dtE, sofort); beschriften(dtE, sofort); renderer.render(scene, cam);
  };
  L.standbild = (n, i, sek = 0) => { L.stopp = true; if (name !== n || !modul) { waehlen(n, i); } else gehe(i); return new Promise(r => setTimeout(() => { L.bild(.016, true); const s = 1 / 30; for (let t = 0; t < sek; t += s) { const z = renderer.render; renderer.render = () => { }; L.bild(s); renderer.render = z; } for (let j = 0; j < 40; j++) { kamera(.1); beschriften(.1); } L.bild(.016); r(); }, 60)); };
  const schleife = t => { requestAnimationFrame(schleife); if (L.stopp) return; const d = Math.min((t - vorher) / 1000 || 0, .05), roh = t - vorher; vorher = t; L.bild(d); /* langsame Geräte: erst Schatten aus, dann gröber zeichnen */ if (modul && ++bilderZahl > 40 && roh < 400) { langsam = langsam * .95 + roh * .05; if (langsam > 42 && bilderZahl > 90) { if (sonne.castShadow) sonne.castShadow = false; else if (aufl > 1) { aufl = Math.max(1, aufl - .5); renderer.setPixelRatio(aufl); frisch = true; } bilderZahl = 0; } } };
  L.start = () => { design(); const m = /^#([a-z]{2})(?:-(\d+))?$/.exec(location.hash || ''); waehlen(m ? m[1] : 'nz', m && m[2] ? +m[2] - 1 : 0); requestAnimationFrame(schleife); };
  return L;
})();
