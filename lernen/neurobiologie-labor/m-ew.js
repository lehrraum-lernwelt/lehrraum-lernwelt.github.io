/* Modell „Erregungsleitung“: zwei aufgeschnittene Axone, ohne und mit Hüllzellen; Spannung je Abschnitt berechnet */
(L => {
  const HH = L.HH, clamp = (x, a, b) => x < a ? a : x > b ? b : x, EW = {};
  var EW_N = 41, EW_DX = 100;          // 41 Abschnitte zu je 100 µm = 4 mm
  var EW_DT = 0.001;
  var EW_K = 6;                        // jeder 6. Abschnitt ist ein Schnürring
  var EW_MESS = [2, 14, 26, 38];

  (function () {
    var P = HH.par;
    function knotenListe() { var a = []; for (var i = 1; i < EW_N; i += EW_K) a.push(i); return a; }
    EW.knoten = knotenListe();

    EW.axonNeu = function (gc, myelin, gnaK) {
      var A = { gc: gc, myelin: myelin, gnaK: gnaK, N: EW_N,
        v: new Float64Array(EW_N), m: new Float64Array(EW_N), h: new Float64Array(EW_N), n: new Float64Array(EW_N),
        aktiv: [], t: 0, ank: new Array(EW_N), dvdt: new Float64Array(EW_N) };
      EW.axonReset(A);
      return A;
    };
    EW.axonReset = function (A) {
      for (var i = 0; i < EW_N; i++) {
        A.v[i] = P.V0; A.m[i] = P.m0; A.h[i] = P.h0; A.n[i] = P.n0; A.ank[i] = null; A.dvdt[i] = 0;
        A.aktiv[i] = A.myelin ? (EW.knoten.indexOf(i) >= 0) : true;
      }
      A.t = 0;
    };
    EW.axonSchritt = function (A, dt, inj) {
      var N = EW_N, gc = A.gc, cmI = 0.01, gLI = 0.005, i, vl, vr, neu = EW._tmp;
      for (i = 0; i < N; i++) {
        vl = i > 0 ? A.v[i - 1] : A.v[i]; vr = i < N - 1 ? A.v[i + 1] : A.v[i];
        var I0 = i === 0 ? inj : 0;
        if (A.aktiv[i]) {
          var gna = P.gNa * (A.myelin ? A.gnaK : 1);
          var ion = P.gL * (A.v[i] - P.EL) + gna * A.m[i] * A.m[i] * A.m[i] * A.h[i] * (A.v[i] - P.ENa)
                  + P.gK * A.n[i] * A.n[i] * A.n[i] * A.n[i] * (A.v[i] - P.EK);
          var dv = (gc * (vl - 2 * A.v[i] + vr) + I0 - ion);
          A.dvdt[i] = dv;
          var x = A.v[i] + dt * dv;
          neu[i] = x < -150 ? -150 : x > 90 ? 90 : x;
        } else {
          var G = 2 * gc + gLI, vinf = (gc * (vl + vr) + gLI * P.EL + I0) / G;
          neu[i] = vinf + (A.v[i] - vinf) * Math.exp(-dt * G / cmI);
          A.dvdt[i] = (neu[i] - A.v[i]) / dt;
        }
      }
      for (i = 0; i < N; i++) {
        A.v[i] = neu[i];
        if (A.aktiv[i]) {
          var v = A.v[i];
          A.m[i] = clamp(A.m[i] + dt * P.PHI * (P.am(v) * (1 - A.m[i]) - P.bm(v) * A.m[i]), 0, 1);
          A.h[i] = clamp(A.h[i] + dt * P.PHI * (P.ah(v) * (1 - A.h[i]) - P.bh(v) * A.h[i]), 0, 1);
          A.n[i] = clamp(A.n[i] + dt * P.PHI * (P.an(v) * (1 - A.n[i]) - P.bn(v) * A.n[i]), 0, 1);
        }
        if (A.ank[i] === null && A.v[i] + P.OFF > 0) A.ank[i] = A.t;
      }
      A.t += dt;
    };
    EW._tmp = new Float64Array(EW_N);
  })();

  EW.A = EW.axonNeu(10, false, 1);      // oben: dünn, ohne Hüllzellen
  EW.B = EW.axonNeu(100, true, 5);      // unten: dick, mit Hüllzellen
  EW.huelleAb = false; EW.gcA = 10;
  EW.staerke = 220; EW.dauer = 0.4; EW.stims = []; EW.laeuft = false;
  const schritte = [
    { phase: "Vorab", titel: "Passive Ausbreitung: das Dekrement", k: [-.5, 3, 0, 21.5, 9, -30, 14], lbl: "oben mess1 mess4",
      nurA: 1, reiz: { st: 40, dauer: 6, halten: 1 }, zeitlupe: 300,
      text: "<p>Am Zellkörper und an den Dendriten kann kein Aktionspotenzial entstehen, weil dort die spannungsgesteuerten Na⁺-Kanäle fehlen. Eine Depolarisation breitet sich dort nur <b>passiv</b> aus.</p><p>Hier wird links eine schwache, unterschwellige Depolarisation angelegt. Beobachte im Diagramm, wie sie mit zunehmendem Abstand von der Reizstelle immer kleiner wird. Diese Abnahme heißt <b>Dekrement</b>.</p>",
      hinweis: "Gezeigt ist nur das Axon. Die passive Ausbreitung wird hier an seinem Anfang nachgestellt, weil Soma und Dendriten im Modell nicht enthalten sind." },
    { phase: "Vorab", titel: "Am Axonhügel entsteht das Aktionspotenzial", k: [-.5, 3, 0, 21.5, 9, -30, 14], lbl: "oben mess1 mess4",
      nurA: 1, reiz: { st: 220, dauer: 0.4 }, zeitlupe: 300,
      text: "<p>Ist die Depolarisation am Axonhügel noch stark genug, erreicht sie dort den Schwellenwert von etwa −50 mV. Dann öffnen sich die spannungsgesteuerten Na⁺-Kanäle, und ein Aktionspotenzial wird ausgelöst.</p><p>Von da an wandert es ohne Verluste weiter: Jedes Aktionspotenzial hat überall dieselbe Höhe. Im Gegensatz zur passiven Ausbreitung gibt es hier <b>kein Dekrement</b>.</p>",
      hinweis: "Die Farbe zeigt das Membranpotenzial: türkis für das Ruhepotenzial, orange für die Depolarisation, dunkelblau für die Hyperpolarisation nach dem Aktionspotenzial. Das Axon ist vorn aufgeschnitten." },
    { phase: "Kontinuierlich", titel: "Kontinuierliche Erregungsleitung", k: [-.2, 3.1, 0, 10.8, 7.4, -22, 14], lbl: "oben strom mess1 mess4",
      nurA: 1, reiz: { st: 220, dauer: 0.4 }, zeitlupe: 750, pfeile: 1,
      text: "<p>An der erregten Stelle sind Na⁺-Ionen eingeströmt. Sie und die negativen Ionen im Axon ziehen sich gegenseitig an. Es entstehen Ströme im Inneren des Axons, die <b>Na⁺-Ausgleichsströme</b>.</p><p>Sie senken das Potenzial unmittelbar neben der erregten Stelle. Dort wird der Schwellenwert überschritten, und ein <b>neues</b> Aktionspotenzial entsteht, während das alte abklingt. So wandert die Erregung Stelle für Stelle weiter: die <b>kontinuierliche Erregungsleitung</b>.</p>",
      hinweis: "Die violetten Kugeln zeigen den Weg der Na⁺-Ionen: von außen durch die Membran in das Axon, dort ein Stück weiter, und an der nächsten Stelle wieder nach außen. Blasse Kugeln laufen rückwärts. Die Pfeile fassen die Richtung des Stroms zusammen." },
    { phase: "Kontinuierlich", titel: "Warum die Erregung nicht zurückläuft", k: [-.2, 3.1, 0, 10.8, 7.4, -22, 14], lbl: "strom refr",
      nurA: 1, reiz: { st: 220, dauer: 0.4 }, zeitlupe: 750, pfeile: 1,
      text: "<p>Die Ausgleichsströme fließen in beide Richtungen, nach vorn und nach hinten. Trotzdem läuft die Erregung nur in eine Richtung.</p><p>Der Grund ist die <b>Refraktärzeit</b>: An der Stelle, an der das Aktionspotenzial gerade abklingt, sind die Na⁺-Kanäle noch inaktiviert. Dort kann kein neues Aktionspotenzial entstehen. Ein Zurücklaufen ist deshalb nicht möglich.</p><p>Im Modell siehst du den refraktären Bereich dunkelblau hinter der Erregung herlaufen. Die blass gezeichneten Ionen laufen nach hinten: Dort kommt die Erregung nicht weiter.</p>",
      hinweis: "Die dunkelblaue Färbung fasst Hyperpolarisation und Refraktärzeit zusammen. Beide fallen zeitlich weitgehend zusammen, sind aber nicht dasselbe." },
    { phase: "Saltatorisch", titel: "Saltatorische Erregungsleitung", k: [-.2, -2.8, 0, 13.2, 8.6, -20, 15], lbl: "ring huelle strom",
      nurB: 1, reiz: { st: 900, dauer: 0.5 }, zeitlupe: 5000, pfeile: 1,
      text: "<p>Myelinhaltige Hüllzellen umgeben das Axon wie Isolatoren. Nur an den <b>Ranvierschen Schnürringen</b> hat die Membran Kontakt zum Außenmedium; nur dort liegen Ionenkanäle und Ionenpumpen, und nur dort kann ein Aktionspotenzial entstehen.</p><p>Die Ausgleichsströme fließen im Inneren des Axons über die ganze Strecke einer Hüllzelle von Schnürring zu Schnürring. Verfolge die violetten Na⁺-Ionen: Sie treten an einem Schnürring ein und erst am nächsten wieder aus. Weil der Strom im Inneren sehr schnell wirkt, springt das Aktionspotenzial gewissermaßen von Schnürring zu Schnürring. Das ist die <b>saltatorische Erregungsleitung</b> (lat. <i>saltatio</i>: Tanz).</p><p>Vergleiche das mit dem Axon ohne Hüllzellen: Dort legt derselbe Strom nur eine kurze Strecke zurück, und an jeder Stelle muss ein neues Aktionspotenzial entstehen.</p>",
      hinweis: "Zwischen den Schnürringen ändert sich das Potenzial im Modell ebenfalls, aber ohne dass dort Kanäle öffnen. Dort ist die Farbe deshalb blasser: Sie zeigt eine rein passive Spannungsänderung. Das helle Aufleuchten zeigt, wo sich gerade Na⁺-Kanäle öffnen." },
    { phase: "Vergleich", titel: "Beide im Vergleich", k: [0, .2, 0, 22.5, 15.5, -30, 15], lbl: "oben unten strom mess1 mess4",
      reiz: { st: 220, stB: 900, dauer: 0.4, beide: 1 }, zeitlupe: 500, zeiten: 1, pfeile: 1,
      text: "<p>Jetzt werden beide Axone gleichzeitig gereizt. Oben läuft die Erregung kontinuierlich, unten saltatorisch.</p><p>Unter dem Modell wird gemessen, wie lange die Erregung jeweils von Messstelle 1 bis Messstelle 4 braucht. Vergleiche die beiden Zeiten.</p><p>Beachte: Das untere Axon ist nicht nur myelinisiert, sondern auch dicker. Beides zusammen macht es schneller. Im nächsten Schritt kannst du beide Einflüsse getrennt untersuchen.</p>",
      hinweis: "Die Zeiten sind Modellwerte. Sie zeigen die richtige Richtung, erreichen aber nicht die Geschwindigkeiten echter Nervenzellen." },
    { phase: "Experiment", titel: "Was macht ein Axon schnell?", k: [0, .2, 0, 22.5, 15.5, -30, 15], lbl: "oben unten ring",
      reiz: { st: 220, stB: 900, dauer: 0.4, beide: 1 }, zeitlupe: 500, zeiten: 1,
      steuer: ["huelle", "dicke"],
      text: "<p>Untersuche die beiden Einflüsse getrennt:</p><ol><li><b>Durchmesser:</b> Mach das obere Axon dicker. Wie ändert sich seine Zeit? Vergleiche mit der Tabelle im Reiter „Werte“.</li><li><b>Hüllscheide:</b> Entferne die Hüllzellen des unteren Axons. Sein Durchmesser bleibt dabei gleich. Wie viel langsamer wird es?</li></ol><p>Begründe anschließend, weshalb die saltatorische Erregungsleitung schneller abläuft als die kontinuierliche.</p>",
      hinweis: "Ohne Hüllscheide bekommt das untere Axon wieder die normale Kanaldichte der gesamten Membran. Das entspricht einem dicken, aber nicht myelinisierten Axon." },
    { phase: "Folgen", titel: "Energie und Frequenzcodierung", k: [0, .2, 0, 22.5, 15.5, -30, 15], lbl: "oben unten ring",
      reiz: { st: 220, stB: 900, dauer: 0.4, beide: 1 }, zeitlupe: 500, zeiten: 1,
      text: "<p>Die saltatorische Erregungsleitung ist auch <b>energetisch günstiger</b>: Ein Aktionspotenzial entsteht nur an den Schnürringen, nicht auf der ganzen Länge. Entsprechend weniger Ionen müssen die Natrium-Kalium-Ionenpumpen anschließend zurückbefördern, und die arbeiten unter ATP-Verbrauch.</p><p>Weil ein Aktionspotenzial dem Alles-oder-Nichts-Gesetz folgt und immer dieselbe Form hat, kann seine Höhe keine Information tragen. Die Information steckt in der <b>Frequenz</b> der Aktionspotenziale. Man spricht deshalb von <b>Frequenzcodierung</b>.</p>",
      hinweis: "Zähle im Modell die Schnürringe: Über dieselbe Strecke entstehen unten nur wenige Aktionspotenziale, oben an jeder Stelle eines." }
  ];
  const grenzen = [
    "<b>Rechenmodell:</b> Das Axon ist in 41 Abschnitte zu je 100 µm geteilt, zusammen 4 mm. Für jeden Abschnitt wird dasselbe Modell wie beim Thema Aktionspotenzial gerechnet, dazu der Stromfluss zwischen benachbarten Abschnitten.",
    "<b>Geschwindigkeit:</b> Das Modell zeigt die richtige Richtung: mit Hüllscheide und mit größerem Durchmesser wird die Leitung schneller. Die Werte bleiben aber weit unter den gemessenen Geschwindigkeiten echter Axone, weil ein Modell mit so wenigen Abschnitten die sehr kurzen Verzögerungen an echten Schnürringen nicht wiedergibt. Vergleiche die Tabelle im Reiter „Werte“ und nimm die Modellzahlen nur als Vergleich untereinander.",
    "<b>Durchmesser:</b> Ein größerer Durchmesser ist im Modell als besserer Stromfluss in Längsrichtung dargestellt. Das ist der entscheidende Zusammenhang, aber andere Folgen eines größeren Durchmessers fehlen.",
    "<b>Hüllzellen:</b> Dargestellt sind sechs Hüllzellen und sieben Schnürringe. Ein echtes myelinisiertes Axon hat sehr viel längere Internodien im Verhältnis zu seinem Durchmesser. Auch die besonders hohe Kanaldichte an echten Schnürringen ist nur angenähert.",
    "<b>Farbe:</b> Die Färbung der Abschnitte zeigt das berechnete Membranpotenzial. Zwischen den Schnürringen entsteht kein Aktionspotenzial; die Farbe zeigt dort nur die passive Spannungsänderung.",
    "<b>Weg der Ionen:</b> Die wandernden Kugeln zeigen die Richtung des Ausgleichsstroms, nicht die tatsächliche Zahl der Ionen. Im Modell nimmt jedes Ion einen klaren Weg: hinein, ein Stück weiter, hinaus. In Wirklichkeit fließt der Strom in einem ausgedehnten Bereich und in geschlossenen Bahnen durch Axoninneres und Außenmedium, und es sind andere Ionen, die wieder austreten.",
    "<b>Temperatur:</b> Alle Rechnungen gelten für eine feste Temperatur. Die Tabelle im Reiter „Werte“ zeigt, dass die Geschwindigkeit auch von der Temperatur abhängt; das enthält das Modell nicht.",
    "<b>Nicht dargestellt:</b> Verzweigungen des Axons, die Synapsen am Ende und der Rückweg der Ströme durch das Außenmedium."
  ];
  const extraHTML = () => {
    const z = [['Frosch', '18 µm', 'ja', '42 m/s', '20 °C'], ['Frosch', '2 µm', 'ja', '4 m/s', '20 °C'], ['Frosch', '2,5 µm', 'nein', '0,3 m/s', '20 °C'], ['Katze', '22 µm', 'ja', '120 m/s', '37 °C'], ['Katze', '3 µm', 'ja', '15 m/s', '37 °C'], ['Katze', '1 µm', 'nein', '2 m/s', '37 °C']], p = t => `<p style="margin-top:.5rem;color:var(--text-2);font-size:.9375rem">${t}</p>`;
    return '<p class="kleintitel">Vom Modell gemessen</p><div id="ewTab"></div>' + p('Zeit von Messstelle 1 bis Messstelle 4 (3,6 mm). Löse im Modell einen Reiz aus, damit die Werte erscheinen.') + '<p class="kleintitel">Richtwerte echter Axone</p><div style="overflow-x:auto"><table class="tabelle"><tr><th>Tierart</th><th class="z">Durchmesser</th><th>Hüllzellen</th><th class="z">Geschwindigkeit</th><th class="z">Temperatur</th></tr>' + z.map(q => `<tr><td>${q[0]}</td><td class="z">${q[1]}</td><td>${q[2]}</td><td class="z">${q[3]}</td><td class="z">${q[4]}</td></tr>`).join('') + '</table></div>' + p('Das Modell erreicht diese Geschwindigkeiten nicht; es zeigt nur, in welche Richtung Durchmesser und Hüllzellen wirken.');
  };
  (L.texte = L.texte || {}).ew = { schritte, grenzen, extraTitel: 'Werte', extraHTML };
  if (L.kaputt) return;

  L.fabrik.ew = () => {
    const { T, V, F, $, TM, mat, mesh, kugel, gitter, viele, O, ion, zeigIon, ladung, schein, pfad, entlang, glatt, rampe, lerp, beschriftung, zufall, zit, schlauch, kurve } = L;
    const M = Object.assign({ g: new T.Group(), nebel: [6, 34], lbl: {}, legende: [[F.na, 'Na⁺'], [F.glut, 'depolarisiert'], [0x0d2a9e, 'hyperpolarisiert, refraktär']] }, L.texte.ew), g = M.g, r = zufall(21), LG = 26, YA = 3, YB = -3, R = 1.15, EX = i => -LG / 2 + LG * i / (EW_N - 1), OF = .82, KIPP = .2;
    /* Rohr entlang x, vorn um 2·of offen (Schnittflächen heller) */
    const rohr = (ra, ri, x0, x1, of, n = 90, form = () => 1) => { const R_ = [], C = [], q = 34, prof = []; for (let k = 0; k <= q; k++) prof.push([ra, lerp(of, 2 * Math.PI - of, k / q), 0]); for (let k = 0; k <= 3; k++) prof.push([lerp(ra, ri, k / 3), 2 * Math.PI - of, 1]); for (let k = 0; k <= q; k++) prof.push([ri, lerp(2 * Math.PI - of, of, k / q), .75]); for (let k = 0; k <= 3; k++) prof.push([lerp(ri, ra, k / 3), of, 1]); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), f = form(i / n); R_.push(prof.map(([w, a]) => [x, w * f * Math.sin(a + KIPP), w * f * Math.cos(a + KIPP)])); prof.forEach(p => C.push(p[2])); } const ge = gitter(R_, i => (lerp(x0, x1, i / n) + LG / 2)); ge.setAttribute('aC', new T.Float32BufferAttribute(C, 1)); return ge; };
    const pA = L.profilU(LG), pB = L.profilU(LG), geR = rohr(R, R - .17, -LG / 2 - 6, LG / 2 + 6, OF, 120);
    const A = new T.Group(), B = new T.Group(); A.position.y = YA; B.position.y = YB; g.add(A, B); M.gr = [A, B]; const I_A = 'Axon|Vorn aufgeschnitten. Die Farbe zeigt das berechnete Membranpotenzial.';
    mesh(geR, TM('ewAxon', F.neuron, { profil: pA, rau: .12, innen: 0xe6d9a8, side: T.DoubleSide }), A, I_A); mesh(geR, TM('ewAxon', F.neuron, { profil: pB, rau: .12, innen: 0xe6d9a8, side: T.DoubleSide }), B, I_A);
    /* Fasern im Inneren */
    [A, B].forEach((G, q) => { const m = mat(0xbcdcd6, { rau: .1 }); for (let i = 0; i < 7; i++) { const a = r() * 6.3, d = .25 + r() * .5; mesh(schlauch(kurve([-19, -8, 2, 11, 19].map(x => V(x, d * Math.sin(a) + (r() - .5) * .3 - .12, d * Math.cos(a) - .38 + (r() - .5) * .2))), .035, 60, 6), m, G, 'Zellskelett|Proteinfasern im Axon.'); } });
    /* Ionenkanäle: kleine Ringe in der Membran */
    const kanalRing = new T.TorusGeometry(.105, .058, 8, 14); const ringe = (G, xs, ra, p, n, name) => { const l = []; xs.forEach((x, i) => { for (let k = 0; k < n; k++) { const a = lerp(OF + .28, 2 * Math.PI - OF - .28, (k + (i % 2) * .5) / (n - .5)) + KIPP; l.push([x, a, (i + k) % 3 === 0]); } }); const na = l.filter(q => !q[2]), ka = l.filter(q => q[2]), o = new T.Group(); G.add(o); [[na, F.naK, 'Spannungsgesteuerte Na⁺-Kanäle|Öffnen sich, wenn die Spannung den Schwellenwert erreicht.'], [ka, F.kK, 'Spannungsgesteuerte K⁺-Kanäle|Öffnen sich langsamer und sorgen für die Repolarisation.']].forEach(([w, f, info]) => { const ge = kanalRing.clone(); ge.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(w.map(q => q[0] + LG / 2)), 1)); const m = viele(ge, TM(name, f, { profil: p }), w.length, o, info); w.forEach(([x, a], i) => { O.position.set(x, ra * Math.sin(a), ra * Math.cos(a)); O.rotation.set(-a, 0, 0); O.scale.setScalar(1.15); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); }); return o; };
    const alleX = Array.from({ length: 58 }, (_, i) => -LG / 2 - 2 + i * .53); ringe(A, alleX, R + .02, pA, 8, 'ewKanal'); const knX = EW.knoten.map(EX); ringe(B, knX.flatMap(x => [x - .26, x, x + .26]), R + .02, pB, 11, 'ewRing'); const kB = ringe(B, alleX.filter(x => !knX.some(k => Math.abs(x - k) < .4)), R + .02, pB, 8, 'ewKanal');
    /* Hüllzellen: viele Lagen, stufig aufgeschnitten */
    const huellen = new T.Group(); B.add(huellen); const mh = [TM('ewMyelin', F.myelin, { side: T.DoubleSide, rau: .1, rauF: 1.6 }), TM('ewMyelin', F.myelinSchnitt, { side: T.DoubleSide, rau: .1 })], IH = 'Hüllzelle (Myelinscheide)|Ihre Membran ist viele Male um das Axon gewickelt und isoliert es elektrisch.', lagen = 8, bau = []; const la = EX(EW.knoten[1]) - EX(EW.knoten[0]) - .92;
    for (let j = 0; j < lagen; j++) { const e = j * .045, w = la / 2 - e; bau.push([rohr(R + .125 + j * .092, R + .035 + j * .092, -w, w, OF + .02 + j * .018, 30, u => 1 - .13 * Math.pow(Math.abs(2 * u - 1), 7)), mh[j % 2]]); }
    const mk = TM('ewMyelin', 0xd8a04c, {}); const huelle = (x, i) => { bau.forEach(([ge, m]) => { mesh(ge, m, huellen, IH).position.x = x; }); const k = kugel(1, mk, V(x + .3 * (i % 2 ? 1 : -1), R + .8, .1), huellen, 'Kern der Hüllzelle|Jede Hülle ist Teil einer lebenden Zelle.'); k.scale.set(.62, .24, .36); }; for (let j = -1; j < EW.knoten.length; j++) huelle((knX[0] + EX(EW_K + 1)) / 2 + j * (knX[1] - knX[0]), j + 1);
    /* Ladungen innen und außen, A⁻ im Axon */
    const lad = []; const setzeLad = (G, ai, is, rx) => is.forEach(i => [1, -1].forEach(s => { const q = new T.Sprite(ladung[0]); const w = OF - (s > 0 ? .12 : -.18) + KIPP; q.position.set(EX(i), (R + (s > 0 ? .34 : -.42)) * Math.sin(Math.PI / 2 - .2), (R + (s > 0 ? .34 : -.42)) * Math.cos(Math.PI / 2 - .2)); G.add(q); lad.push({ q, ai, i, s }); })); setzeLad(A, 0, Array.from({ length: 20 }, (_, i) => i * 2 + 1)); setzeLad(B, 1, EW.knoten);
    const anion = []; [A, B].forEach((G, ai) => { for (let i = 0; i < 12; i++) { const s = ion('A', G, .36), p = V(-12 + i * 2.15 + r() * .8, -.45 + r() * .35, .25 + r() * .3); anion.push({ s, p, ai, n: anion.length }); } });
    /* Messelektroden und Reizelektrode */
    const gl = TM('ewMess', 0xbfe0ea, { glas: 1, opacity: .32, rand: .8, side: T.DoubleSide, roughness: .1 }), dr = TM('ewMess', 0x6f7f86, { metalness: .6, roughness: .3 }), mess = []; [A, B].forEach((G, ai) => EW_MESS.forEach((i, k) => { const e = new T.Group(); e.position.set(EX(i), R - .1, -.35); e.rotation.x = -.18; mesh(new T.CylinderGeometry(.24, .03, 3, 18, 1, true), gl, e, `Messstelle ${k + 1}|Hier wird das Membranpotenzial gemessen.`).position.y = 1.5; mesh(new T.CylinderGeometry(.035, .015, 2.9, 8), dr, e).position.y = 1.6; G.add(e); mess.push({ e, ai }); }));
    const reizer = [A, B].map(G => { const e = new T.Group(); e.position.set(EX(0) - .3, R, 0); e.rotation.z = .5; mesh(new T.CylinderGeometry(.24, .24, 2.6, 18), TM('ewMess', 0x2f6f61, { roughness: .35 }), e, 'Reizelektrode|Löst die Erregung aus.').position.y = 2.6; mesh(new T.CylinderGeometry(.14, .03, 1.3, 16), TM('ewMess', 0xc9d2d4, { metalness: .7, roughness: .25 }), e).position.y = .65; G.add(e); const s = schein(F.glut, 3.4, G, .9); s.position.set(EX(0) - .3, R, .2); return s; });
    /* Aufleuchten, wo sich gerade Na⁺-Kanäle öffnen */
    const blitze = EW.knoten.map(i => { const q = schein(0xffb02e, 4.4, g, 0); q.position.set(EX(i), YB + .2, 1.25); q.renderOrder = 8; return { q, i }; });
    /* Umgebung */
    [[-4, 9, -24, .9, .1, 1], [3, 0, -27, 1, -.05, 1], [-2, -10, -25, 1, .07, 1]].forEach(([x, y, z, q, w, my]) => { const n = new T.Group(); n.position.set(x, y, z); n.rotation.set(0, w * 1.4, w); n.scale.set(1.5, q, q); g.add(n); const a = mesh(geR, mat(0x8fc4c6, { innen: 0x8fc4c6, side: T.DoubleSide }), n); a.rotation.x = Math.PI; a.userData.ohneSchatten = 1; if (my) for (let j = -3; j < 4; j++) { const m = mesh(bau[4][0], mat(0xe9e6cf, { side: T.DoubleSide }), n); m.position.x = j * (la + .92); m.rotation.x = Math.PI; m.userData.ohneSchatten = 1; } }); L.schweb(g, 220, [-22, 22, -14, 14, -20, 8]);
    /* Wandernde Ionen, Pfeile */
    const ionen = []; [0, 1].forEach(ax => { for (let i = 0; i < 16; i++) ionen.push({ s: ion('Na', g, .7), ax, an: 0, u: 0, rueck: i % 4 === 3 }); }); const pfeile = [0, 1].flatMap(ax => [0, 1].map(k => { const p = L.pfeil(g, k ? 0xe7a765 : 0xff7a00); p.rotation.z = k ? Math.PI / 2 : -Math.PI / 2; p.userData.setL(1.9); p.scale.setScalar(k ? .8 : 1.05); p.visible = false; return { p, ax, k }; }));

    const LB = (id, t, p, info, o) => { M.lbl[id] = beschriftung(id, t, p, info, o); }, sB = 'Isoliert das Axon elektrisch. Dadurch fließen die Ausgleichsströme im Inneren über die ganze Strecke bis zum nächsten Schnürring.'; let front = V(0, 0, 0), hinten = V(0, 0, 0);
    LB('oben', 'ohne Hüllzellen', V(-8.2, YA + .9, .6), 'Die gesamte Membran trägt spannungsgesteuerte Ionenkanäle. Das Aktionspotenzial entsteht an jeder Stelle neu.', { d: [40, -90] });
    LB('unten', 'mit Hüllzellen', V(-7.6, YB - 1.6, .8), 'Myelinhaltige Hüllzellen umgeben das Axon wie Isolatoren. Nur an den Ranvierschen Schnürringen hat die Membran Kontakt zum Außenmedium.', { d: [30, 80] });
    LB('ring', 'Ranvierscher Schnürring', V(knX[3], YB - R, .3), 'Lücke zwischen zwei Hüllzellen. Nur hier liegen Ionenkanäle und Ionenpumpen, nur hier kann ein Aktionspotenzial entstehen.', { teil: 'ewRing', d: [70, 100], fokus: [knX[3], YB, .3, 5.4, 4.2, -18, 14] });
    LB('huelle', 'Hüllzelle', V(EX(EW.knoten[2] + 3), YB - 1.6, .8), sB, { teil: 'ewMyelin', d: [-60, 90], fokus: [EX(EW.knoten[2] + 3), YB, .3, 5.4, 4.2, -18, 14] });
    LB('strom', 'Weg der Na⁺-Ionen', () => front, 'Die eingeströmten Na⁺-Ionen und die negativen Ionen im Axon ziehen sich gegenseitig an. Die entstehenden Ströme depolarisieren die Membran in der Umgebung der geöffneten Kanäle.', { zone: 1, d: [70, -120] });
    LB('refr', 'refraktär', () => hinten, 'Hier sind die Na⁺-Kanäle noch inaktiviert. Ein neues Aktionspotenzial kann nicht entstehen.', { zone: 1, d: [-60, 120] });
    LB('mess1', 'Messstelle 1', V(EX(EW_MESS[0]), YA + 3.4, -1), 'Nahe der Reizstelle.', { d: [20, -40] }); LB('mess4', 'Messstelle 4', V(EX(EW_MESS[3]), YA + 3.4, -1), 'Am Ende des gezeigten Abschnitts, 3,6 mm von Messstelle 1 entfernt.', { d: [0, -50] });

    /* ---------- Ablauf ---------- */
    EW.zeiten = { a: null, b: null }; const radA = () => .68 + .32 * (Math.sqrt(EW.gcA / 100) - .22) / .78, km = (x, n, e) => x.toFixed(n).replace('.', ',') + e;
    const tabelle = () => { const z = x => x === null ? '–' : km(x, 2, ' ms'), v = x => x === null ? '–' : km(3.6 / x, 2, ' m/s'), q = EW.zeiten, f = q.a && q.b ? km(q.a / q.b, 1, '') : '–', e = $('ewTab'); $('ewZeitenAnz').textContent = z(q.a) + ' / ' + z(q.b) + (f !== '–' ? '  (×' + f + ')' : ''); if (e) e.innerHTML = `<table class="tabelle"><tr><th>Axon</th><th class="z">Zeit</th><th class="z">Modellwert</th></tr><tr><td>oben, ohne Hüllzellen</td><td class="z">${z(q.a)}</td><td class="z">${v(q.a)}</td></tr><tr><td>unten, ${EW.huelleAb ? 'Hüllscheide entfernt' : 'mit Hüllzellen'}</td><td class="z">${z(q.b)}</td><td class="z">${v(q.b)}</td></tr><tr><td>unten ist schneller um den Faktor</td><td class="z">${f}</td><td class="z"></td></tr></table>`; };
    const start = behalten => { const s = M.schritte[L.schritt], q = s.reiz; EW.A.gc = EW.gcA; EW.B.myelin = !EW.huelleAb; EW.B.gnaK = EW.huelleAb ? 1 : 5; huellen.visible = !EW.huelleAb; kB.visible = EW.huelleAb; EW.axonReset(EW.A); EW.axonReset(EW.B); if (!behalten) EW.zeiten = { a: null, b: null }; Object.assign(EW, { tLive: 0, ende: null, wartet: 0, laeuft: true, reizA: EW.nurB ? 0 : q.st * Math.max(1, EW.gcA / 10), reizB: EW.nurA ? 0 : q.stB || q.st, reizDauer: q.dauer, halten: !!q.halten }); tabelle(); };
    const regler = () => { $('ewHuelle').setAttribute('aria-pressed', EW.huelleAb ? 'true' : 'false'); $('ewHuelle').textContent = EW.huelleAb ? 'Hüllscheide fehlt' : 'Hüllscheide entfernen'; $('ewDicke').value = EW.gcA; $('ewDickeAus').textContent = EW.gcA <= 12 ? 'dünn' : EW.gcA <= 40 ? 'mittel' : 'dick'; };
    M.betreten = i => { const s = M.schritte[i], an = s.steuer || []; EW.nurA = !!s.nurA; EW.nurB = !!s.nurB; A.visible = !EW.nurB; B.visible = !EW.nurA; const me = (s.lbl || '').includes('mess'); mess.forEach(m => { m.e.visible = me; }); $('ewHuelle').hidden = !an.includes('huelle'); $('ewDickeBox').hidden = !an.includes('dicke'); $('ewZeiten').hidden = !s.zeiten; if (!an.includes('huelle')) EW.huelleAb = false; if (!an.includes('dicke')) EW.gcA = 10; ionen.forEach(q => { q.an = 0; }); L.legende(M.legende); regler(); start(); };
    const nachbar = (i, rueck) => { const l = EW.knoten.filter(k => rueck ? k < i : k > i); return l.length ? rueck ? l[l.length - 1] : l[0] : null; }, sp = (X, i) => X.v[i] + HH.par.OFF, spitze = (X, min, aktiv) => { let b = -1, w = min; for (let i = 0; i < EW_N; i++) if ((!aktiv || X.aktiv[i]) && sp(X, i) > w) { w = sp(X, i); b = i; } return [b, w]; };

    const fl = L.flaeche('ewOszi'); M.malen = () => { const q = fl.neu(); if (!q) return; const { x: c, w, h } = q, css = L.css, X = i => 30 + i / (EW_N - 1) * (w - 34), Y = v => 5 + (45 - v) / 135 * (h - 18); c.font = '600 10px ' + css('--schrift'); [[0, '0'], [-50, '−50'], [-70, '−70']].forEach(([v, t]) => { const sw = v === -50; c.strokeStyle = css(sw ? '--schwelle' : '--linie-stark'); c.lineWidth = 1; c.setLineDash(v ? [3, 3] : []); c.beginPath(); c.moveTo(30, Y(v)); c.lineTo(w - 4, Y(v)); c.stroke(); c.fillStyle = css(sw ? '--schwelle' : '--text-2'); c.fillText(t, 2, Y(v) + 3.5); }); c.setLineDash([]); c.fillStyle = css('--text-2'); c.fillText('mV', 2, Y(45) + 8); EW_MESS.forEach((i, k) => { c.strokeStyle = css('--haarlinie'); c.beginPath(); c.moveTo(X(i), 5); c.lineTo(X(i), h - 13); c.stroke(); c.fillText(String(k + 1), X(i) - 2, 14); }); c.fillText('Ort entlang des Axons (4 mm)', 40, h - 3);
      [[EW.A, '--signal-rot', !EW.nurB], [EW.B, '--verweis', !EW.nurA]].forEach(([Q, f, an]) => { if (!an) return; c.strokeStyle = css(f); c.lineWidth = 2.4; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < EW_N; i++) i ? c.lineTo(X(i), Y(sp(Q, i))) : c.moveTo(X(i), Y(sp(Q, i))); c.stroke(); }); };

    const wege = ax => ({ r: ax ? R : R * radA(), y: ax ? YB : YA });
    M.tick = (dt, t) => {
      const s = M.schritte[L.schritt]; let an = false;
      if (EW.laeuft) {
        const n = Math.min(500, Math.round(dt * 1000 / s.zeitlupe / EW_DT)); for (let k = 0; k < n; k++) { an = EW.tLive >= .4 && (EW.halten || EW.tLive < .4 + EW.reizDauer); if (!EW.nurB) EW.axonSchritt(EW.A, EW_DT, an ? EW.reizA : 0); if (!EW.nurA) EW.axonSchritt(EW.B, EW_DT, an ? EW.reizB : 0); EW.tLive += EW_DT; }
        [['a', EW.A], ['b', EW.B]].forEach(([k, X]) => { const a = X.ank[EW_MESS[0]], b = X.ank[EW_MESS[3]]; if (a !== null && b !== null && (EW.zeiten[k] === null || Math.abs(EW.zeiten[k] - b + a) > 1e-9)) { EW.zeiten[k] = b - a; tabelle(); } });
        if (!EW.halten && EW.ende === null && (EW.nurB || EW.A.ank[EW_N - 1] !== null) && (EW.nurA || EW.B.ank[EW_N - 1] !== null)) EW.ende = EW.tLive + 1.2; if (EW.tLive > (EW.halten ? 9 : EW.ende !== null ? EW.ende : 16)) EW.laeuft = false;
      } else if (EW.tLive > 1) { EW.wartet += dt; if (EW.wartet > (EW.halten ? 4 : 1.2)) start(true); }
      const rs = radA(); A.scale.set(1, rs, rs); reizer.forEach(q => { q.visible = an; q.scale.setScalar(3.2 + .4 * Math.sin(t * 13)); });
      [[EW.A, pA], [EW.B, pB]].forEach(([X, p]) => { for (let i = 0; i < EW_N; i++) { const v = sp(X, i); const pas = X === EW.B && X.myelin && !X.aktiv[i] ? .5 : 1; p.uP.value[i] = v < -71 ? -clamp((-71 - v) / 6, 0, 1) * .85 : pas * Math.pow(clamp((v + 69) / (EW.halten ? 26 : 95), 0, 1), .8); } });
      blitze.forEach(({ q, i }) => { const X = EW.B, o = X.myelin && B.visible ? clamp(X.m[i] ** 3 * X.h[i] / .22, 0, 1) : 0; q.visible = o > .04; q.material.opacity = o * .95; q.scale.setScalar(2.6 + 2.4 * o); });
      lad.forEach(l => { const v = sp(l.ai ? EW.B : EW.A, l.i); l.q.material = ladung[(l.s > 0) !== v > 0 ? 0 : 1]; const w = .42 * clamp(Math.abs(v) / 55, .3, 1.1); l.q.scale.set(w, l.ai ? w : w / rs, 1); }); anion.forEach(q => { const z = zit(q.n, t, .03); q.s.position.set(q.p.x + z[0], q.p.y + z[1], q.p.z + z[2]); q.s.scale.set(.42, q.ai ? .42 : .42 / rs, 1); });
      const aus = ax => !s.pfeile || (ax ? EW.nurA : EW.nurB); pfeile.forEach(({ p, ax, k }) => { const [b, w] = spitze(ax ? EW.B : EW.A, -30); if (aus(ax) || b < 0) { p.visible = false; return; } const q = wege(ax); p.visible = true; p.position.set(EX(b) + (k ? -.5 : .5), q.y - q.r - (ax && !EW.huelleAb ? 1.15 : .5), .9); p.scale.setScalar((k ? .7 : 1) * rampe(w, -30, 10)); });
      const [fb] = spitze(EW.nurB ? EW.B : EW.A, -30, true), fq = wege(EW.nurB ? 1 : 0), da = fb >= 0; if (da) { front.set(EX(fb) + .4, fq.y, fq.r * .6); if (fb > 9) hinten.set(EX(fb - 8), fq.y - fq.r * .6, fq.r * .7); } M.lbl.strom.sichtbar = da && !!s.pfeile && (s.lbl || '').includes('strom'); M.lbl.refr.sichtbar = da && fb > 9 && (s.lbl || '').includes('refr');
      ionen.forEach(I => { const X = I.ax ? EW.B : EW.A; if (!I.an) { zeigIon(I.s, 0); if (aus(I.ax)) return; const [q] = spitze(X, -30, true); if (q < 0) return; const z = X.myelin ? nachbar(q, I.rueck) : I.rueck ? q - 4 : q + 4; if (z === null || z < 0 || z >= EW_N || Math.random() > (I.rueck ? 1.4 : 4.6) * dt) return; const w = wege(I.ax), e = r() - .5, zi = w.r * .32 + e * .3, h = w.r + (I.ax && !EW.huelleAb ? 1.3 : .9), yi = w.y + e * w.r * .5 + .1; I.pfad = pfad([V(EX(q) + e * .3, w.y + h + .3, .2), V(EX(q) + e * .2, w.y + w.r, .15), V(EX(q) + (I.rueck ? -.25 : .25), yi, zi), V(EX(z) + (I.rueck ? .25 : -.25), yi, zi), V(EX(z), w.y + w.r, .15), V(EX(z), w.y + h, .2)]); I.an = 1; I.u = 0; return; } I.u += dt * (X.myelin ? .85 : 1.05); entlang(I.pfad, glatt(clamp(I.u, 0, 1)), I.s.position); zeigIon(I.s, (I.rueck ? .7 : 1) * rampe(I.u, 0, .08) * (1 - rampe(I.u, .84, 1))); I.s.material = I.rueck ? blass : I.voll || (I.voll = I.s.material); if (I.u >= 1 || aus(I.ax)) I.an = 0; });
      M.malen(); $('ewZeitAnz').textContent = km(EW.tLive, 1, ' ms');
    };
    const blass = ion('Na', null).material.clone(); blass.opacity = .5; blass.alphaTest = .1;
    $('ewHuelle').addEventListener('click', () => { EW.huelleAb = !EW.huelleAb; regler(); start(); }); $('ewDicke').addEventListener('input', function () { EW.gcA = +this.value; regler(); start(); }); $('ewNeu').addEventListener('click', () => start());
    M.EW = EW; return M;
  };
})(window.Labor);
