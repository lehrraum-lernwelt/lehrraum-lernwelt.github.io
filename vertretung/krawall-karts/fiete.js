/*
 * Krawall-Karts: Strecke „Fiete-Bahn“ (Schlüssel „fiete“) nach einer Kinderzeichnung.
 * Die Runde schreibt die Buchstaben F – I – e – T – e; der Rückweg läuft wie auf dem Blatt in großem Bogen darunter.
 * Wo ein Strich in der Luft endet (Querstrich vom F, Stamm vom T), schießt eine Kanone die Karts zum nächsten Strich.
 * Zu jedem Buchstaben gehört ein Tier oder Ding: Feuerwehr, Igel, Elefant, Tiger, Ente.
 * Wird vor dem Spielskript geladen; Strecke und Flüge stehen fest (online auf allen Geräten gleich).
 */
'use strict'
const FIETE = (() => {
  const FARBE = { F: '#e8413c', I: '#f59a1b', e: '#2fa84f', T: '#2f7de0', E: '#8a4fd8' }
  const HELL = { F: 0xff7a6e, I: 0xffc04d, e: 0x6fdc7f, T: 0x74b4ff, E: 0xbf92ff }
  const SPRUCH = { F: 'F wie Feuerwehr!', I: 'I wie Igel!', e: 'E wie Elefant!', T: 'T wie Tiger!', E: 'E wie Ente!' }
  const FOLGE = ['F', 'I', 'e', 'T', 'E']
  const MITTE = -22 // Verschiebung, damit die Welt um die Mitte liegt

  // ---------- Verlauf: wie mit dem Stift gezeichnet ----------
  const PLATZ = {}
  const PUNKTE = (() => {
    const P = []
    let x = -70
    let z = 95
    let a = Math.PI
    let y = 0
    const breite = (zo) => (zo === 'regen' ? 9 : zo === 'weg' ? 6.2 : 6.8)
    const setze = (zo, h) => P.push([x + MITTE, z, h, breite(zo), zo])
    /** Strich der Länge l bzw. Bogen (r, grad; rechts herum positiv), Höhe am Ende y1, Flug mit Scheitel. */
    const zug = (zo, l, r, grad, y1, flug) => {
      const n = Math.max(1, Math.round(l / 6))
      const w = r ? ((grad * Math.PI) / 180) / n : 0
      const y0 = y
      if (y1 === undefined) y1 = y
      for (let i = 0; i < n; i++) {
        const t = i / n
        const s = t * t * (3 - 2 * t)
        setze(zo, flug ? flug(t) : y0 + (y1 - y0) * s)
        if (r) {
          const s1 = Math.sign(w) * r
          x += s1 * (Math.sin(a + w) - Math.sin(a))
          z -= s1 * (Math.cos(a + w) - Math.cos(a))
          a += w
        } else {
          x += (Math.cos(a) * l) / n
          z += (Math.sin(a) * l) / n
        }
      }
      y = y1
    }
    const g = (zo, l, y1) => zug(zo, l, 0, 0, y1)
    const k = (zo, r, grad, y1) => zug(zo, (Math.abs(grad) * Math.PI * r) / 180, r, grad, y1)
    const bisX = (zo, x1, y1) => g(zo, Math.abs(x1 - x), y1)
    const bisZ = (zo, z1, y1) => g(zo, Math.abs(z1 - z), y1)
    /** Flugbahn aus mehreren Zügen [r, grad] oder [länge] mit gemeinsamer Wurfparabel. */
    const flug = (zo, hoch, teile) => {
      const L = teile.map(([r, gr]) => (gr ? (Math.abs(gr) * Math.PI * r) / 180 : r))
      const ges = L.reduce((p, q) => p + q, 0)
      const y0 = y
      let s = 0
      teile.forEach(([r, gr], i) => {
        const s0 = s
        zug(zo, L[i], gr ? r : 0, gr || 0, 0, (t) => {
          const u = (s0 + t * L[i]) / ges
          return y0 * (1 - u) + 4 * hoch * u * (1 - u)
        })
        s += L[i]
      })
      y = 0
    }
    const eBogen = (zo) => {
      PLATZ[zo] = { x: x + MITTE + 32, z: -10 }
      g(zo, 46)
      k(zo, 18, -180, 3.5)
      g(zo, 12, 4.5)
      k(zo, 24, -90, 7.4)
      g(zo, 18, 7.4)
      k(zo, 24, -90, 2.5)
      g(zo, 18, 0)
    }
    // Rückweg links hoch und auf die Brücke
    bisX('regen', -175)
    k('regen', 25, 90)
    bisZ('regen', 13, 5)
    k('regen', 25, 90, 7.4)
    bisX('regen', -168)
    // F: Querstrich (Brücke) – Kanone – Stamm – oberer Strich
    bisX('F', -106)
    flug('flugF', 17, [[22, 90], [38], [33, 180]])
    bisZ('F', -44)
    k('F', 18, 90)
    PLATZ.F = { x: -117 + MITTE, z: -37 }
    bisX('F', -92)
    k('weg', 14, -60)
    k('weg', 20, 150)
    // I
    PLATZ.I = { x: x + MITTE - 23, z: 12 }
    bisZ('I', 45)
    k('weg', 14, -180)
    bisZ('weg', 22)
    k('weg', 14, 90)
    eBogen('e')
    // T: Stamm – Kanone – Querstrich
    g('weg', 16)
    k('weg', 18, -90)
    PLATZ.T = { x: x + MITTE, z: 10 }
    bisZ('T', -36)
    bisZ('T', -52, 3)
    flug('flugT', 20, [[38], [28, -270]])
    g('T', 60)
    k('weg', 20, 90)
    bisZ('weg', -10)
    k('weg', 18, -90)
    eBogen('E')
    g('regen', 10)
    k('regen', 28.5, 180)
    bisX('regen', -70)
    // Hüpfwellen auf dem Regenbogen
    for (const p of P) if (p[4] === 'regen' && Math.abs(p[1] - 95) < 0.5 && p[0] > -30 && p[0] < 140) p[2] = 1.25 * (1 - Math.cos(((140 - p[0]) / 34) * Math.PI * 2))
    return P
  })()
  const strecke = (t) => {
    const [x, z, y, w] = crPt(PUNKTE, t / (Math.PI * 2))
    return [x, Math.max(0, y), z, w]
  }
  const { box, rund, ding, tex, matt, boden, koernung, ball, tube, at } = HAUS.bau

  // ---------- Boden, Bereiche ----------
  function grundriss() {
    GH = () => 0
    // Bereich je Streckenpunkt: über die Bogenlänge, weil sich Striche kreuzen
    const M = 6000
    const lang = [0]
    let v = strecke(0)
    for (let i = 1; i <= M; i++) {
      const q = strecke((i / M) * Math.PI * 2)
      lang.push(lang[i - 1] + Math.hypot(q[0] - v[0], q[2] - v[2]))
      v = q
    }
    T.zone = []
    for (let i = 0, m = 0; i < T.N; i++) {
      while (m < M && lang[m + 1] < i * T.ds) m++
      T.zone.push(PUNKTE[Math.min(PUNKTE.length - 1, Math.floor((m / M) * PUNKTE.length))][4])
    }
    T.flug = Uint8Array.from(T.zone, (z) => (z.startsWith('flug') ? 1 : 0))
    boden(-520, -520, 520, 520, -0.03, tex(256, 256, (g) => {
      g.fillStyle = '#86cf55'
      g.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 1300; i++) {
        g.strokeStyle = ['#9ade68', '#74bf48', '#aee67c'][i % 3]
        g.lineWidth = 2
        const x = Math.random() * 256
        const y = Math.random() * 256
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(x + (i % 5) - 2, y - 8)
        g.stroke()
      }
    }, 65, 65))
  }

  // ---------- Fahrbahn: jeder Buchstabe in seiner Farbe ----------
  const malen = {
    buchstabe: (farbe) => (g) => {
      g.fillStyle = farbe
      g.fillRect(0, 0, 256, 256)
      koernung(g, 256, 256, 16)
      g.fillStyle = '#ffffff'
      g.fillRect(8, 0, 12, 256)
      g.fillRect(236, 0, 12, 256)
      for (const y of [30, 158]) g.fillRect(122, y, 12, 66)
    },
    weg: (g) => {
      g.fillStyle = '#e9dcc0'
      g.fillRect(0, 0, 256, 256)
      koernung(g, 256, 256, 22)
      g.fillStyle = '#cdbb94'
      for (let i = 0; i < 40; i++) {
        g.beginPath()
        g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, 7)
        g.fill()
      }
    },
    regen: (g) => {
      ;['#ff5d5d', '#ff9f3f', '#ffe04a', '#5fd36a', '#4aa8ff', '#a06bf0'].forEach((f, i) => {
        g.fillStyle = f
        g.fillRect(i * 42.7, 0, 43, 256)
      })
      koernung(g, 256, 256, 10)
    },
  }
  function fahrbahn(P, B) {
    const v = Math.round(T.L / 16)
    const gel = (zo) => (i) => T.zone[i] === zo
    const strich = (map, on) => ribbon((i) => [[...P(i, B(i), 0.05), 0], [...P(i, -B(i), 0.05), 1]], matt(map), v, false, on)
    for (const b of FOLGE) strich(tex(256, 256, malen.buchstabe(FARBE[b])), gel(b))
    strich(tex(256, 256, malen.weg), gel('weg'))
    strich(tex(256, 256, malen.regen), gel('regen'))
    // Banden: Buchstaben weiß mit ihrer Farbe, Regenbogen bunt, Feldweg aus Holz
    const profil = (sd) => (i) => RAILP.map(([a, h], q) => [...P(i, sd * (B(i) + a), h + 0.02), q / 7])
    const bande = (m, on) => { for (const sd of [-1, 1]) ribbon(profil(sd), m, Math.round(T.L / 7), true, on) }
    for (const b of FOLGE) bande(railMat(FARBE[b], '#ffffff', THREE.DoubleSide), gel(b))
    bande(railMat('#ff5fa2', '#ffe04a', THREE.DoubleSide), gel('regen'))
    bande(railMat('#b98a55', '#d9ae78', THREE.DoubleSide), gel('weg'))
    // Unterseite und bunte Stützen der Brücken
    const hoch = (i) => T.py[i] > 0.25 && !T.flug[i]
    const deck = new THREE.MeshLambertMaterial({ color: 0xfff1d6, side: THREE.DoubleSide })
    ribbon((i) => { const b = B(i) + 0.95; return [[...P(i, -b, 0), 0], [...P(i, -b, -0.8), 0], [...P(i, b, -0.8), 0], [...P(i, b, 0), 0]] }, deck, 1, true, hoch)
    const S = []
    for (let i = 0; i < T.N; i += 12) for (const sd of [-0.7, 0.7]) {
      const h = T.py[i] - 0.8
      if (!hoch(i) || h < 0.8) continue
      const x = T.px[i] + T.nx[i] * T.hwA[i] * sd
      const z = T.pz[i] + T.nz[i] * T.hwA[i] * sd
      let frei = true
      for (let j = 0; j < T.N && frei; j += 2) if (T.py[j] < T.py[i] - 2.5 && Math.hypot(T.px[j] - x, T.pz[j] - z) < T.hwA[j] + 1.6) frei = false
      if (frei) S.push([rund(0.7, 0.7, h, x, h / 2, z, 12), [0xff5fa2, 0xffd23f, 0x4aa8ff, 0x5fd36a][(i / 12) % 4 | 0]], [ball(x, h * 0.55, z, 1), 0xffffff])
    }
    if (S.length) ding(S, 0, 0, 0)
    kanonen()
  }

  // ---------- Kanonen, Ringe, Landekissen ----------
  function kanonen() {
    const ring = new THREE.TorusGeometry(7.6, 0.55, 8, 30)
    const RF = [0xff5fa2, 0xffd23f, 0x4aa8ff, 0x5fd36a, 0xff8a2a]
    const drehen = []
    for (let i = 0; i < T.N; i++) {
      if (!T.flug[i] || T.flug[i - 1]) continue
      let e = i
      while (T.flug[e + 1]) e++
      const rohr = new THREE.Group()
      rohr.position.set(T.px[i], T.py[i] + 1.8, T.pz[i])
      rohr.rotation.order = 'YXZ'
      rohr.rotation.set(-0.16, Math.atan2(T.tx[i], T.tz[i]), 0)
      scene.add(rohr)
      const quer = (g) => (g.rotateX(Math.PI / 2), g)
      addMesh(quer(new THREE.CylinderGeometry(8.6, 7.9, 11, 30, 1, true)), new THREE.MeshPhongMaterial({ color: 0x3a3f63, shininess: 80, side: THREE.DoubleSide }), 0, 0, -3, rohr)
      for (const [z, r, f] of [[-8.4, 8.1, 0xffd23f], [-3, 8.5, 0xff4d4d], [2.4, 8.9, 0xffd23f]]) addMesh(new THREE.TorusGeometry(r, 0.7, 8, 32), new THREE.MeshPhongMaterial({ color: f, shininess: 90 }), 0, 0, z, rohr)
      // Räder der Kanone
      for (const sd of [-1, 1]) {
        const rad = addMesh(new THREE.TorusGeometry(3, 0.6, 8, 22), lam(0xff4d4d), sd * 9.8, -1.4, -4, rohr)
        rad.rotation.y = Math.PI / 2
        for (const w of [0, 1.05, 2.1]) addMesh(new THREE.BoxGeometry(0.4, 5.6, 0.5), lam(0xffd23f), sd * 9.8, -1.4, -4, rohr).rotation.x = w
      }
      for (let q = i + 26, n = 0; q < e - 14; q += 30, n++) {
        const m = addMesh(ring, new THREE.MeshPhongMaterial({ color: RF[n % 5], emissive: RF[n % 5], emissiveIntensity: 0.25, shininess: 90 }), T.px[q], T.py[q] + 1.4, T.pz[q])
        m.rotation.y = Math.atan2(T.tx[q], T.tz[q])
        drehen.push(m)
      }
      // Zielscheibe zum Landen
      ;[[6, 0xff4d4d], [4.2, 0xffffff], [2.4, 0xff4d4d]].forEach(([r, f], n) => {
        const j = (e + 9) % T.N
        const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: f }))
        m.rotation.x = -Math.PI / 2
        m.position.set(T.px[j], T.py[j] + 0.08 + n * 0.02, T.pz[j])
        scene.add(m)
      })
    }
    anims.push(() => drehen.forEach((m, i) => m.scale.setScalar(1 + 0.06 * Math.sin(gt * 4 + i))))
  }
  /** Im Flug trägt die unsichtbare Bahn das Kart; true = fertig behandelt. */
  function flug(k) {
    if (!T.flug[k.si]) {
      if (k.imFlug) {
        k.imFlug = false
        k.squash = 0.35
        k.ay = k.y
        k.yv = 0
        puff(k.x, k.y, k.z, [0xff5fa2, 0xffd23f, 0x4aa8ff, 0x5fd36a, 0xffffff], 16, 0.8)
        sfx('land', k.x, k.z)
        if (k.human) rumble(k, 0.6, 180)
      }
      return false
    }
    if (!k.imFlug) {
      k.imFlug = true
      puff(k.x, k.y + 1, k.z, [0xffffff, 0xd8d8e0, 0xffd23f, 0xff5fa2], 22, 1)
      sfx('boom', k.x, k.z)
      if (k.human) {
        showMsg('Wuuusch!', 1.1, k)
        rumble(k, 0.8, 250)
      }
    }
    const j = k.si
    k.v = Math.max(k.v, 20)
    k.vl = k.kx = k.kz = k.drift = 0
    const vor = Math.max(0, 40 - k.v) * DT
    const seit = k.lat * (1 - Math.exp(-2.5 * DT))
    k.x += T.tx[j] * vor - T.nx[j] * seit
    k.z += T.tz[j] * vor - T.nz[j] * seit
    k.a += angWrap(Math.atan2(T.tx[j], T.tz[j]) - k.a) * Math.min(1, 9 * DT)
    locate(k)
    k.ay = k.y
    k.yv = 0
    k.air = false
    k.lastRamp = null
    return true
  }
  /** Buchstaben-Ansage, wenn ein neuer Buchstabe beginnt. */
  function fahren(k) {
    const z = T.zone[k.si]
    if (z === k.buchstabe) return
    const vorher = k.buchstabe
    k.buchstabe = z
    if (!k.human || state !== 'play') return
    const b = z.startsWith('flug') ? null : z
    if (SPRUCH[b] && k.letzter !== b) {
      k.letzter = b
      showMsg(SPRUCH[b], 1.5, k)
      if (T.hopser) T.hopser[b] = gt
    } else if (b === 'regen' && vorher === 'E') {
      k.letzter = null
      showMsg('F-I-E-T-E: Fiete!', 1.8, k)
      if (T.hopser) FOLGE.forEach((q, i) => (T.hopser[q] = gt + i * 0.18))
    }
  }

  // ---------- Figuren ----------
  const auge = (x, y, z, r) => [[ball(x, y, z, r), 0xffffff], [ball(x, y, z + r * 0.62, r * 0.55), 0x1b1b22], [ball(x + r * 0.2, y + r * 0.25, z + r * 1.05, r * 0.16), 0xffffff]]
  function einrichten() {
    ballonBuchstaben()
    feuerwehr()
    igel()
    elefant()
    tiger()
    ente()
    schafe()
    landschaft()
  }
  /** Fünf riesige Ballon-Buchstaben mit Gesicht; sie hüpfen, wenn man ihren Buchstaben fährt. */
  function ballonBuchstaben() {
    T.hopser = {}
    const r = 4.6
    const stab = (P) => [tube(P, r, 24), ...[P[0], P[P.length - 1]].map((p) => ball(...p, r))]
    const E = [...stab([[-9, 5, 0], [-9, 37, 0]]), ...stab([[-9, 37, 0], [10, 37, 0]]), ...stab([[-9, 21, 0], [7, 21, 0]]), ...stab([[-9, 5, 0], [10, 5, 0]])]
    const FORM = {
      F: [...stab([[-9, 5, 0], [-9, 37, 0]]), ...stab([[-9, 37, 0], [11, 37, 0]]), ...stab([[-9, 21, 0], [7, 21, 0]])],
      I: stab([[0, 5, 0], [0, 37, 0]]),
      e: E,
      T: [...stab([[0, 5, 0], [0, 37, 0]]), ...stab([[-14, 37, 0], [14, 37, 0]])],
      E: E.map((g) => g.clone()),
    }
    const GES = { F: [-9, 30], I: [0, 31], e: [-9, 30], T: [0, 31], E: [-9, 30] }
    const figuren = FOLGE.map((b, i) => {
      const [gx, gy] = GES[b]
      const mund = at(new THREE.TorusGeometry(1.5, 0.35, 6, 14, Math.PI), gx, gy - 2.2, r + 0.1, 0, 0, Math.PI)
      const m = ding([...FORM[b].map((g) => [g, FARBE[b], HELL[b]].map((q, n) => (n === 1 ? parseInt(q.slice(1), 16) : q))), ...auge(gx - 1.8, gy + 1.4, r - 0.5, 1.5), ...auge(gx + 1.8, gy + 1.4, r - 0.5, 1.5), [mund, 0x5a1020]], (i - 2) * 44 + (b === 'I' ? 3 : 0), 0, -165)
      m.userData.b = b
      return m
    })
    anims.push(() => {
      figuren.forEach((m, i) => {
        const t = gt - (T.hopser[m.userData.b] === undefined ? -9 : T.hopser[m.userData.b])
        const h = t > 0 && t < 2.4 ? Math.abs(Math.sin(t * 3.93)) * 13 * (1 - t / 2.6) : 0
        m.position.y = h + Math.max(0, Math.sin(gt * 1.6 + i * 0.9)) * 1.2
        m.rotation.z = Math.sin(gt * 1.3 + i) * 0.05
        m.scale.y = 1 + (h ? 0.05 * Math.sin(t * 7.9) : 0)
      })
    })
  }
  /** Wasserstrahl aus hüpfenden Tropfen. */
  function strahl(von, nach, hoch, n) {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.55, 7, 5), new THREE.MeshPhongMaterial({ color: 0x7fd4ff, shininess: 120, transparent: true, opacity: 0.85 }), n)
    m.frustumCulled = false
    scene.add(m)
    const o = new THREE.Object3D()
    anims.push(() => {
      for (let i = 0; i < n; i++) {
        const t = (i / n + gt * 0.55) % 1
        const w = t * 1.4
        o.position.set(von[0] + (nach[0] - von[0]) * t + Math.sin(i * 7.1) * w, von[1] + (nach[1] - von[1]) * t + 4 * hoch * t * (1 - t) + Math.sin(i * 3.7) * w * 0.5, von[2] + (nach[2] - von[2]) * t + Math.cos(i * 5.3) * w)
        o.scale.setScalar(0.7 + t * 0.9)
        o.updateMatrix()
        m.setMatrixAt(i, o.matrix)
      }
      m.instanceMatrix.needsUpdate = true
    })
  }
  function feuerwehr() {
    const { x, z } = PLATZ.F
    const rad = (u, w) => [[at(new THREE.CylinderGeometry(2.1, 2.1, 1.4, 18), u, 2.1, w, Math.PI / 2), 0x23262f], [at(new THREE.CylinderGeometry(1, 1, 1.6, 12), u, 2.1, w, Math.PI / 2), 0xe9eef5]]
    ding([
      [box(20, 6, 8.4, -2, 5.6, 0), 0xe0322c, 0xff6a5a], [box(6.4, 8.4, 8.4, 9.4, 6.8, 0), 0xe0322c, 0xff6a5a], [box(20.2, 1, 8.7, -2, 5, 0), 0xffffff],
      [box(0.4, 3.6, 6.8, 12.6, 8.4, 0), 0x9fdcff, 0xe6f8ff], [box(4, 3.4, 8.7, 9.6, 8.5, 0), 0x9fdcff, 0xe6f8ff],
      ...[-8, 0, 8.5].flatMap((u) => [...rad(u, 4), ...rad(u, -4)]),
      [ball(9.4, 11.8, 2, 1.1), 0x3a7bff, 0x9fd0ff], [ball(9.4, 11.8, -2, 1.1), 0x3a7bff, 0x9fd0ff],
      ...[-1.2, 1.2].map((w) => [box(24, 0.6, 0.6, -2, 14.6, w, 0, 0, -0.38), 0xdfe5ee, 0xffffff]),
      ...Array.from({ length: 9 }, (_, i) => [box(0.5, 0.5, 2.6, -2 + (i - 4) * 2.5, 14.6 - (i - 4) * 0.98, 0), 0xdfe5ee, 0xffffff]),
      ...auge(12.3, 4.6, 2.4, 0.01), [ball(12.8, 4, 2.6, 0.9), 0xfff2a0], [ball(12.8, 4, -2.6, 0.9), 0xfff2a0],
    ], x, 0, z, 0.12)
    strahl([x - 13, 19, z + 1.5], [x - 35, 0, z - 38], 9, 34)
  }
  function igel() {
    const { x, z } = PLATZ.I
    const T0 = [[ball(0, 5.6, 0, 6.6, 1, 0.86, 1.1), 0x6b4a34, 0x8f6748], [ball(0, 4.8, 5.4, 4, 1, 0.95, 1), 0xf0cda0, 0xffe6c4], [at(new THREE.ConeGeometry(1.7, 3.6, 14), 0, 4.4, 9.9, Math.PI / 2), 0xf0cda0, 0xffe6c4], [ball(0, 4.5, 11.9, 0.8), 0x1b1b22], ...auge(-1.7, 6.6, 8.2, 0.95), ...auge(1.7, 6.6, 8.2, 0.95), ...[[-3, 4], [3, 4], [-3, -4], [3, -4]].map(([u, w]) => [ball(u, 0.8, w, 1.5, 1, 0.6, 1.4), 0xf0cda0])]
    for (let i = 0; i < 95; i++) {
      const h = i / 95
      const w = i * 2.4
      const s = Math.sqrt(1 - h * h)
      const [u, v, q] = [Math.cos(w) * s, h, Math.sin(w) * s]
      if (q > 0.62 && v < 0.75) continue
      const k = new THREE.ConeGeometry(0.62, 3.6, 5)
      k.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(u, v + 0.25, q - 0.25).normalize())))
      k.translate(u * 7, 5.4 + v * 6, q * 7.4)
      T0.push([k, i % 3 ? 0x4a3222 : 0x7a583e, 0xd9b48c])
    }
    const m = ding(T0, x, 0, z, 0.5)
    anims.push(() => { m.scale.y = 1 + 0.03 * Math.sin(gt * 3); m.rotation.y = 0.5 + 0.35 * Math.sin(gt * 0.8) })
  }
  function elefant() {
    const { x, z } = PLATZ.e
    const G = 0x8d9db8
    const H = 0xc3cfe2
    ding([
      [ball(-3, 8, 0, 6, 1.15, 0.95, 1), G, H], ...[[-7, 3], [-7, -3], [1.5, 3], [1.5, -3]].map(([u, w]) => [rund(1.7, 1.9, 5.6, u, 2.8, w, 14), G, H]),
      [ball(6.4, 12.4, 0, 4.1), G, H], ...[-1, 1].map((s) => [ball(4.6, 12.6, s * 5, 3.8, 0.35, 1.05, 0.95), 0xa9b8d2, 0xf2bccb]),
      [tube([[9.8, 11.4, 0], [13, 10, 0], [14.6, 13, 0], [14, 17.5, 0]], 1.1, 22), G, H], ...[-1, 1].flatMap((s) => [[ball(9.4, 13.8, s * 1.9, 0.95), 0xffffff], [ball(10.1, 13.9, s * 2, 0.5), 0x1b1b22], [at(new THREE.ConeGeometry(0.55, 3, 8), 10.8, 9.2, s * 1.8, 0, 0, -2.1), 0xffffff]]),
      [tube([[-9.6, 9, 0], [-12, 7, 0], [-12.4, 5, 0]], 0.4, 8), G], [ball(-3, 13.4, 0, 3.2, 1.3, 0.3, 1.4), 0xff5fa2, 0xffd23f],
    ], x, 0, z + 1, 0.15)
    strahl([x + 13.8, 18, z - 1], [x - 12, 7, z - 34], 11, 30)
  }
  function tiger() {
    const { x, z } = PLATZ.T
    const O = 0xf58a1f
    const H = 0xffb65c
    const S = 0x2a1c14
    const teile = [[ball(0, 17.6, 0, 6.6, 2.35, 0.92, 0.95), O, H], [ball(0, 15, 0.6, 5, 2.3, 0.75, 0.95), 0xfff2dc]]
    for (const u of [-10.6, 10.6]) for (const w of [-2.8, 2.8]) teile.push([rund(1.6, 1.7, 13, u, 6.5, w, 12), O, H], [ball(u, 0.9, w + 0.5, 2, 1, 0.55, 1.2), 0xfff2dc])
    for (const u of [-11.5, -8.6, -5.8, 5.8, 8.6, 11.5]) {
      const q = Math.sqrt(1 - (u / 15.6) ** 2)
      teile.push([at(new THREE.TorusGeometry(6.2 * q, 0.5, 6, 20, Math.PI), u, 17.6, 0, 0, Math.PI / 2, 0), S])
    }
    // Kopf schaut nach vorn (zur Fahrtrichtung der ankommenden Karts)
    teile.push([ball(0, 22, 7, 5.4, 1.08, 0.95, 0.9), O, H], [ball(-1.7, 20.3, 11.3, 2, 1, 0.8, 0.8), 0xfff2dc], [ball(1.7, 20.3, 11.3, 2, 1, 0.8, 0.8), 0xfff2dc], [ball(0, 21.6, 12.6, 0.9, 1.2, 0.8, 0.8), 0xff7aa0], ...auge(-2.2, 23.6, 10.8, 1.2), ...auge(2.2, 23.6, 10.8, 1.2))
    for (const s of [-1, 1]) {
      teile.push([ball(s * 4, 26.4, 6, 1.8, 1, 1, 0.5), O, H], [ball(s * 4, 26.3, 6.7, 1, 1, 1, 0.4), 0xffc0cf])
      for (const h of [0, 1.4]) teile.push([box(2.6, 0.5, 0.5, s * 4.8, 21.8 + h, 9.8, s * 0.7), S])
      teile.push([box(0.6, 1.8, 0.5, s * 0.9, 26.2, 9.9, 0, -0.5), S])
    }
    teile.push([tube([[-16, 18, 0], [-20, 21, 0], [-20, 27, 0], [-17, 29, 0]], 0.9, 18), O, H], [ball(-17, 29, 0, 1.4), S])
    const m = ding(teile, x, 0, z)
    anims.push(() => { m.scale.y = 1 + 0.015 * Math.sin(gt * 2.4) })
  }
  function ente() {
    const { x, z } = PLATZ.E
    const teich = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshPhongMaterial({ color: 0x4bbdf0, shininess: 140, specular: 0xaaaaaa }))
    teich.rotation.x = -Math.PI / 2
    teich.scale.set(16, 10, 1)
    teich.position.set(x, 0.05, z)
    scene.add(teich)
    const G = 0xffcf1f
    const H = 0xfff08a
    const baue = (s, u, w, a) => ding([[ball(0, 3, 0, 5, 1.2, 0.8, 0.95), G, H], [ball(-5.4, 5, 0, 2, 1, 0.9, 0.7), G, H], [ball(3, 8.6, 0, 3.4), G, H], [ball(6.6, 8.1, 0, 1.7, 1.2, 0.45, 1), 0xff7a1a, 0xffa550], ...[-1, 1].flatMap((q) => [[ball(4.6, 9.8, q * 2.1, 0.9), 0xffffff], [ball(5, 9.9, q * 2.5, 0.5), 0x1b1b22], [ball(-1, 4.2, q * 4.2, 2.6, 1.2, 0.6, 0.4), 0xf5b800, H]])], x + u, 0, z + w, a, s)
    const E = [baue(1, 0, 0, -0.4), baue(0.34, -9.5, 3.5, -0.2), baue(0.34, -11.5, -0.5, 0.1), baue(0.34, 9.5, 4, -0.9)]
    anims.push(() => E.forEach((m, i) => { m.position.y = -0.4 + 0.35 * Math.sin(gt * 2 + i * 1.7); m.rotation.z = 0.06 * Math.sin(gt * 1.6 + i) }))
  }
  /** Schafe am Regenbogen machen La Ola. */
  function schafe() {
    const S = []
    for (let i = 0; i < 12; i++) {
      const hinten = i % 2
      const m = ding([...[[0, 0, 0, 2.6], [1.6, 0.5, 0.8, 1.7], [-1.6, 0.4, 0.8, 1.8], [0.4, 1.4, -0.6, 1.8], [-1.2, 1, -1.1, 1.7], [1.5, 0.2, -1.2, 1.7]].map(([u, v, w, r]) => [ball(u, 3.6 + v, w, r), 0xe9e9f2, 0xffffff]), [ball(0, 4.6, 3, 1.4, 0.9, 1.1, 1), 0x3a3440], ...auge(-0.6, 5.1, 4.1, 0.45), ...auge(0.6, 5.1, 4.1, 0.45), ...[[-1.2, 1], [1.2, 1], [-1.2, -1.2], [1.2, -1.2]].map(([u, w]) => [rund(0.35, 0.35, 2, u, 1, w, 8), 0x3a3440])], 128 - i * 15, 0, hinten ? 112 : 78, hinten ? Math.PI : 0, 1.15)
      S.push(m)
    }
    anims.push(() => S.forEach((m, i) => { const t = Math.sin(gt * 3.2 - i * 0.65); m.position.y = Math.max(0, t) * 4; m.rotation.z = t > 0 ? 0.12 * Math.sin(gt * 9 + i) : 0 }))
  }
  function landschaft() {
    const Q = { tree: [], pine: [], bush: [], flower: [], tuft: [] }
    const legen = (n, art, x0, x1, z0, z1, rand, s0, s1, toene) => {
      for (let k = 0, m = 0; k < n * 8 && m < n; k++) {
        const x = rnd(x0, x1)
        const z = rnd(z0, z1)
        if (trackEdge(x, z) < rand || FOLGE.some((b) => Math.hypot(x - PLATZ[b].x, z - PLATZ[b].z) < (art === 'flower' ? 12 : 18)) || (z < -145 && z > -190 && Math.abs(x) < 125)) continue
        Q[art].push([x, -0.05, z, rnd(s0, s1), rnd(0, 6), toene[m++ % toene.length]])
      }
    }
    const GR = [0xffffff, 0xf1ffe0, 0xfff3d0]
    legen(26, 'bush', -240, 240, -70, 118, 4, 1.4, 2.4, GR)
    legen(260, 'flower', -240, 240, -125, 125, 2, 1.6, 3, [0xffffff, 0xff7eb6, 0xffe14d, 0xff6a55, 0xb79bff])
    if (settings.gfx !== 'schnell') legen(800, 'tuft', -240, 240, -130, 130, 1.4, 1.3, 2.4, GR)
    for (let k = 0; k < 150; k++) {
      const a = rnd(0, 6.283)
      const r = rnd(1, 1.45)
      Q[k % 3 ? 'tree' : 'pine'].push([Math.cos(a) * 275 * r, -0.2, Math.sin(a) * 205 * r, rnd(3, 5.4), rnd(0, 6), GR[k % 3]])
    }
    for (const n in Q) scatter(toy(n), Q[n], n === 'bush', n === 'tuft' ? new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }) : undefined)
    // Regenbogen über dem Rückweg
    ;[0xff5d5d, 0xff9f3f, 0xffe04a, 0x5fd36a, 0x4aa8ff, 0xa06bf0].forEach((f, i) => {
      const m = addMesh(new THREE.TorusGeometry(26 - i * 1.5, 0.8, 8, 40, Math.PI), new THREE.MeshLambertMaterial({ color: f, emissive: f, emissiveIntensity: 0.25 }), 150, -1, 95)
      m.rotation.y = Math.PI / 2
      m.castShadow = false
    })
  }

  /** Minikarte: der Name in Farbe, Flüge gepunktet. */
  function karte(g, s) {
    g.lineCap = g.lineJoin = 'round'
    const zug = (art, farbe, w, strich) => {
      g.strokeStyle = farbe
      g.lineWidth = w
      g.setLineDash(strich || [])
      let an = false
      g.beginPath()
      for (let i = 0; i <= T.N; i += 2) {
        const j = i % T.N
        if (!art(T.zone[j])) { an = false; continue }
        an ? g.lineTo(T.px[j] * s, T.pz[j] * s) : g.moveTo(T.px[j] * s, T.pz[j] * s)
        an = true
      }
      g.stroke()
      g.setLineDash([])
    }
    zug((z) => z === 'regen' || z === 'weg', 'rgba(255,255,255,.75)', 6)
    zug((z) => z.startsWith('flug'), 'rgba(255,255,255,.8)', 2, [2, 6])
    zug((z) => FOLGE.includes(z), '#fff', 13)
    for (const b of FOLGE) zug((z) => z === b, FARBE[b], 9)
  }
  return { strecke, grundriss, fahrbahn, einrichten, flug, fahren, karte }
})()
