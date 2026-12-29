/* Modell „Aktionspotenzial“: Axonmembran mit spannungsgesteuerten Na⁺- und K⁺-Kanälen, berechnet nach Hodgkin und Huxley */
(L => {
  /* ---------- Rechenmodell, abgestimmt auf übliche Richtwerte (Ruhe −70, Schwelle −50, Spitze +30 mV) ---------- */
  var HH = (function () {
    var SH = 6.5, ENa = 44, EK = -77, gNa = 120, gK = 36, gL = 0.3, PHI = 3, OFF = -5;
    function ex(x) { return Math.exp(x < -60 ? -60 : x > 60 ? 60 : x); }
    function am(v) { v -= SH; var x = v + 40; return Math.abs(x) > 1e-6 ? 0.1 * x / (1 - ex(-x / 10)) : 1; }
    function bm(v) { v -= SH; return 4 * ex(-(v + 65) / 18); }
    function ah(v) { v -= SH; return 0.07 * ex(-(v + 65) / 20); }
    function bh(v) { v -= SH; return 1 / (1 + ex(-(v + 35) / 10)); }
    function an(v) { v -= SH; var x = v + 55; return Math.abs(x) > 1e-6 ? 0.01 * x / (1 - ex(-x / 10)) : 0.1; }
    function bn(v) { v -= SH; return 0.125 * ex(-(v + 65) / 80); }
    var V0 = -65;
    var m0 = am(V0) / (am(V0) + bm(V0)), h0 = ah(V0) / (ah(V0) + bh(V0)), n0 = an(V0) / (an(V0) + bn(V0));
    var EL = V0 + (gNa * m0 * m0 * m0 * h0 * (V0 - ENa) + gK * Math.pow(n0, 4) * (V0 - EK)) / gL;
    function g01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    return {
      dt: 0.0025, off: OFF, V0: V0,
      neu: function () { return { v: V0, m: m0, h: h0, n: n0, iNa: 0, iK: 0 }; },
      schritt: function (s, I, dt) {
        var m3h = s.m * s.m * s.m * s.h, n4 = s.n * s.n * s.n * s.n;
        s.iNa = gNa * m3h * (s.v - ENa);
        s.iK = gK * n4 * (s.v - EK);
        var v = s.v + dt * (I - s.iNa - s.iK - gL * (s.v - EL));
        s.v = v < -140 ? -140 : v > 90 ? 90 : v;
        s.m = g01(s.m + dt * PHI * (am(s.v) * (1 - s.m) - bm(s.v) * s.m));
        s.h = g01(s.h + dt * PHI * (ah(s.v) * (1 - s.h) - bh(s.v) * s.h));
        s.n = g01(s.n + dt * PHI * (an(s.v) * (1 - s.n) - bn(s.v) * s.n));
        return s;
      },
      par: { V0: V0, m0: m0, h0: h0, n0: n0, EL: EL, ENa: ENa, EK: EK, gNa: gNa, gK: gK, gL: gL, PHI: PHI, OFF: OFF,
             am: am, bm: bm, ah: ah, bh: bh, an: an, bn: bn },
      vd: function (s) { return s.v + OFF; },
      offen: function (s) { return { na: s.m * s.m * s.m * s.h, k: s.n * s.n * s.n * s.n }; }
    };
  })();
  L.HH = HH;
  const AP = {};
  function apLauf(stims, T, cb) {
    var s = HH.neu(), t = 0, dt = HH.dt;
    while (t < T) {
      var I = 0;
      for (var i = 0; i < stims.length; i++) if (t >= stims[i][0] && t < stims[i][0] + stims[i][1]) I += stims[i][2];
      HH.schritt(s, I, dt); t += dt;
      if (cb) cb(t, s);
    }
    return s;
  }
  function apFeuert(I, dauer) {
    var max = -999;
    apLauf([[0.6, dauer, I]], 10, function (t, s) { var v = HH.vd(s); if (v > max) max = v; });
    return max > 0;
  }
  // Schwellenstromstärke für einen Reiz von 0,5 ms
  AP.Ischwelle = (function () {
    var lo = 0, hi = 300;
    for (var i = 0; i < 26; i++) { var mid = (lo + hi) / 2; if (apFeuert(mid, 0.5)) hi = mid; else lo = mid; }
    return hi;
  })();
  AP.TRACE = (function () {
    var out = [], nx = 0;
    apLauf([[0.6, 0.5, AP.Ischwelle * 1.6]], 9, function (t, s) {
      if (t >= nx) {
        var o = HH.offen(s);
        out.push({ t: t, v: HH.vd(s), na: o.na, k: o.k, iNa: s.iNa, iK: s.iK, m: s.m, h: s.h, n: s.n });
        nx += 0.01;
      }
    });
    return out;
  })();
  AP.ruheM = AP.TRACE[40].m; AP.ruheH = AP.TRACE[40].h; AP.ruheN = AP.TRACE[40].n;
  AP.spur = function (t) {
    var i = Math.round(t / 0.01); if (i < 0) i = 0; if (i >= AP.TRACE.length) i = AP.TRACE.length - 1;
    return AP.TRACE[i];
  };
  AP.maxNa = 0; AP.maxK = 0; AP.maxOffenNa = 0; AP.maxOffenK = 0;
  AP.TRACE.forEach(function (p) {
    if (Math.abs(p.iNa) > AP.maxNa) AP.maxNa = Math.abs(p.iNa);
    if (Math.abs(p.iK) > AP.maxK) AP.maxK = Math.abs(p.iK);
    if (p.na > AP.maxOffenNa) AP.maxOffenNa = p.na;
    if (p.k > AP.maxOffenK) AP.maxOffenK = p.k;
  });
  // Kennzeiten der fünf Phasen
  AP.zeit = (function () {
    var T = AP.TRACE, iPeak = 0, i;
    for (i = 0; i < T.length; i++) if (T[i].v > T[iPeak].v) iPeak = i;
    function erst(von, pred) { for (var j = von; j < T.length; j++) if (pred(T[j])) return T[j].t; return T[T.length - 1].t; }
    var iMin = iPeak;
    for (i = iPeak; i < T.length; i++) if (T[i].v < T[iMin].v) iMin = i;
    return {
      ruhe: 0.5,
      frueh: erst(0, function (p) { return p.v > -60; }),
      schwelle: erst(0, function (p) { return p.v > -50; }),
      peak: T[iPeak].t,
      repol: erst(iPeak, function (p) { return p.v < -20; }),
      hyper: T[iMin].t,
      rueck: erst(iMin, function (p) { return p.v > -74; }),
      unter70: erst(iPeak, function (p) { return p.v < -70; }),
      ende: T[T.length - 1].t,
      spitze: T[iPeak].v, tief: T[iMin].v
    };
  })();
  AP.thrV = (function () {
    var T = AP.TRACE;
    for (var i = 1; i < T.length; i++) if (T[i].t > 1.1 && (T[i].v - T[i - 1].v) / 0.01 > 10) return T[i].v;
    return -50;
  })();
  AP.breite = (function () {
    var a = null, b = null;
    AP.TRACE.forEach(function (p) { if (p.v > -50) { if (a === null) a = p.t; b = p.t; } });
    return a === null ? 0 : b - a;
  })();
  L.AP = AP;
  const schritte = [
    { phase: "Ablauf 1", titel: "Ruhepotenzial: Kanäle geschlossen", t: "ruhe", k: [1.1, -.1, 0, 26, 12.6, -7, 10], lbl: "aussen innen na k lad pumpe",
      text: "<p>Im unerregten Zustand sind die <b>spannungsgesteuerten</b> Na⁺- und K⁺-Ionenkanäle geschlossen. Es liegt das Ruhepotenzial von etwa −70 mV vor: innen negativ, außen positiv.</p><p>Diese Kanäle sind andere als beim Thema Ruhepotenzial. Sie öffnen und schließen abhängig von der Spannung an der Membran.</p><p><b>Zieh im Diagramm:</b> Der orange Abspielkopf lässt sich über den ganzen Verlauf schieben. Das Modell zeigt dann genau den Zustand zu diesem Zeitpunkt: Spannung, Tore der Kanäle, Ionenströme und Ladungsverteilung. Mit den Pfeiltasten geht es in kleinen Schritten.</p>",
      hinweis: "Dargestellt ist nur ein winziger Ausschnitt der Axonmembran mit vier Kanälen und einer Natrium-Kalium-Pumpe. Die Kanäle des Ruhepotenzials sind hier weggelassen." },
    { phase: "Ablauf 2", titel: "Reiz: einige Na⁺-Kanäle öffnen", t: "frueh", k: [-4.4, -.1, .8, 13, 10, -6, 8], lbl: "na tora reiz", hl: "kna tornA",
      text: "<p>Ein Reiz verringert die Spannung an der Axonmembran. Dadurch öffnen sich einige spannungsgesteuerte Na⁺-Ionenkanäle: Das <b>Aktivierungstor</b> gibt die Pore frei.</p><p>Na⁺-Ionen strömen wegen ihres hohen Konzentrationsgradienten schnell in das Axoninnere. Die Spannung zwischen Außenmedium und Innenmedium sinkt weiter: Es erfolgt eine <b>Depolarisation</b>.</p>",
      hinweis: "Jeder Kanal steht hier für sehr viele gleichartige Kanäle. Die Prozentangabe nennt den berechneten Anteil offener Kanäle." },
    { phase: "Ablauf 3", titel: "Schwellenwert: Ladungsumkehr", t: "peak", k: [-2.6, 0, .6, 16.5, 11, -7, 9], lbl: "na tora lad aussen innen", hl: "kna tornA",
      text: "<p>Wird der <b>Schwellenwert</b> von etwa −50 mV erreicht, öffnen sich spontan viele weitere Na⁺-Kanäle. Der Einstrom verstärkt sich dadurch selbst: Je mehr Na⁺ einströmt, desto stärker die Depolarisation, desto mehr Kanäle öffnen.</p><p>Die Spannung steigt bis auf etwa +30 mV. Es kommt zur <b>Ladungsumkehr</b>: Im Axon überwiegen nun die positiven Ladungen, außerhalb die negativen.</p>",
      hinweis: "Die Höhe der Spitze berechnet das Modell selbst. Sie hängt davon ab, wie weit sich das Potenzial dem Gleichgewichtspotenzial für Na⁺ annähert." },
    { phase: "Ablauf 4", titel: "Repolarisation: K⁺-Kanäle öffnen", t: "repol", k: [3.6, -.2, .6, 21.5, 11, -4, 8], lbl: "tori k lad pumpe", hl: "torinA kk torK apPumpe",
      text: "<p>Nach etwa einer Millisekunde schließen sich die Na⁺-Kanäle: Das <b>Inaktivierungstor</b> verschließt die Pore von innen. Gleichzeitig öffnen sich die langsameren K⁺-Kanäle.</p><p>K⁺-Ionen strömen ihrem Konzentrationsgradienten folgend nach außen. Die Spannung kehrt sich dadurch wieder um: die <b>Repolarisation</b>.</p><p>Beobachte dabei auch die <b>Natrium-Kalium-Pumpe</b> am rechten Rand: Verändert sie ihr Tempo, während die Spannung fällt?</p>",
      hinweis: "Dass der K⁺-Kanal langsamer öffnet als der Na⁺-Kanal, ist der entscheidende Grund für den zeitlichen Verlauf. Im Modell ergibt sich das aus den Gleichungen." },
    { phase: "Ablauf 5", titel: "Hyperpolarisation und Rückkehr", t: "hyper", weiter: 1, k: [7, -.1, .5, 15, 11.4, 4, 8], lbl: "k lad pumpe atp", hl: "kk torK apPumpe",
      text: "<p>Meist strömen mehr K⁺-Ionen aus, als zuvor Na⁺-Ionen eingeströmt sind. Die Spannung wird dadurch kurzzeitig negativer als das Ruhepotenzial: die <b>Hyperpolarisation</b>.</p><p>Dann schließen sich auch die K⁺-Kanäle, und das Ruhepotenzial stellt sich wieder ein. Die ursprüngliche <b>Ionenverteilung</b> ist damit noch nicht erreicht: Es ist etwas mehr Na⁺ im Axon und etwas mehr K⁺ außerhalb als vorher.</p><p>Das gleicht die <b>Natrium-Kalium-Pumpe</b> aus. Unter ATP-Verbrauch befördert sie je Umlauf drei Na⁺ nach außen und zwei K⁺ nach innen. Sie arbeitet vor, während und nach dem Aktionspotenzial. Die Repolarisation bewirkt sie nicht, das tun die K⁺-Kanäle.</p><p>Gemessen an der Gesamtzahl der Ionen ist die Zahl der ein- und ausströmenden Ionen während eines Aktionspotenzials allerdings gering.</p>",
      hinweis: "Nach einer kurzen Pause läuft die Zeit im Diagramm bis zum Ruhepotenzial weiter. Achte darauf, dass die Pumpe auch dann noch arbeitet, wenn die Spannung schon zurückgekehrt ist." },
    { phase: "Experiment", titel: "Alles-oder-Nichts", k: [1.1, -.1, 0, 26, 12.6, -7, 10], lbl: "na k lad pumpe", live: 1, zeitlupe: 400, fenster: 12,
      steuer: ["staerke", "ausloesen"], maxS: 250,
      text: "<p>Stelle verschiedene Reizstärken ein und löse jeweils einen Reiz von 0,5 ms aus. Achte darauf, ab wann ein Aktionspotenzial entsteht und wie hoch es ausfällt.</p><p>Es gilt das <b>Alles-oder-Nichts-Gesetz</b>: Entweder wird ein vollständiges Aktionspotenzial ausgelöst, oder es entsteht gar keines. Ein stärkerer Reiz erzeugt kein höheres Aktionspotenzial.</p><p>Die Reizstärke ist in Prozent der Schwelle angegeben: 100 % entspricht genau dem Reiz, der gerade ausreicht.</p>",
      hinweis: "Unterschwellige Reize erzeugen eine kleine, örtlich begrenzte Spannungsänderung. Sie klingt ab, ohne ein Aktionspotenzial auszulösen." },
    { phase: "Experiment", titel: "Refraktärzeit", k: [-4.4, -.4, .8, 13, 10, -6, 6], lbl: "na tori", hl: "torinA", live: 1, zeitlupe: 400, fenster: 16,
      steuer: ["staerke", "abstand", "doppel"], maxS: 400,
      text: "<p>Löse zwei Reize kurz nacheinander aus und verändere ihren Abstand. Prüfe, ab welchem Abstand der zweite Reiz ein zweites Aktionspotenzial auslöst.</p><p>Nach einem Aktionspotenzial sind alle spannungsgesteuerten Na⁺-Kanäle für kurze Zeit nicht erregbar, weil ihr Inaktivierungstor noch geschlossen ist. Diese Zeit heißt <b>absolute Refraktärzeit</b>; sie dauert bei Nerven- und Skelettmuskelzellen ein bis zwei Millisekunden.</p><p>Danach folgt die relative Refraktärzeit: Ein zweites Aktionspotenzial ist möglich, aber nur mit einem stärkeren Reiz. Probiere das aus, indem du den zweiten Reiz stärker machst.</p>",
      hinweis: "Durch die Refraktärzeit ist die Entladungsfrequenz begrenzt. Ein Neuron kann deshalb nicht mehr als etwa 500 Aktionspotenziale pro Sekunde erzeugen." },
    { phase: "Experiment", titel: "Frequenz statt Höhe", k: [1.1, -.1, 0, 26, 12.6, -7, 10], lbl: "na k", live: 1, zeitlupe: 90, fenster: 60,
      steuer: ["staerke", "dauerreiz"], maxS: 150,
      text: "<p>Schalte einen Dauerreiz ein und verändere seine Stärke. Beobachte die Abstände zwischen den Aktionspotenzialen.</p><p>Weil jedes Aktionspotenzial immer dieselbe Form und Höhe hat, kann es selbst kein Maß für die Stärke eines Reizes sein. Die Information steckt in der <b>Frequenz</b> der Aktionspotenziale: Je stärker der Reiz, desto dichter folgen sie aufeinander. Man spricht von <b>Frequenzcodierung</b>.</p>",
      hinweis: "Die Zeitlupe ist hier geringer, damit mehrere Aktionspotenziale nebeneinander sichtbar werden." },
    { phase: "Experiment", titel: "Fünf Aussagen prüfen", k: [1.1, -.1, 0, 26, 12.6, -7, 10], lbl: "na k lad pumpe", live: 1, zeitlupe: 400, fenster: 20,
      steuer: ["staerke", "dauer", "polung", "ausloesen", "dauerreiz", "atp"], maxS: 200,
      text: "<p>Jetzt kannst du Stärke, Dauer und Polung des Reizes frei einstellen. Prüfe damit diese fünf Aussagen und begründe deine Antwort:</p><ol><li>Die Auslösung eines Aktionspotenzials ist unabhängig von der Polung der angelegten Spannung.</li><li>Die Dauer der angelegten Spannung ist maßgebend für die Auslösung.</li><li>Nur die Höhe der angelegten Spannung ist für die Auslösung wichtig.</li><li>Eine hohe Dauerspannung erzeugt ein langanhaltendes Aktionspotenzial.</li><li>Die Natrium-Kalium-Pumpe bewirkt die Repolarisation.</li></ol><p>Für die fünfte Aussage kannst du die Pumpe mit „ATP fehlt“ anhalten und dann einen Reiz auslösen.</p><p>Im Diagramm siehst du oben den angelegten Reiz und darunter die Reaktion der Membran.</p>",
      hinweis: "Das Modell rechnet an einer einzigen Stelle der Membran. Reizstelle und Messstelle fallen hier also zusammen; die Weiterleitung zeigt das Thema Erregungsleitung." }
  ];
  const grenzen = [
    "<b>Berechnung:</b> Der Spannungsverlauf wird nicht abgespielt, sondern mit dem Modell von Hodgkin und Huxley berechnet. Dieses Modell beschreibt das Riesenaxon des Tintenfischs; die Parameter sind hier so angepasst, dass Schwelle, Höhe und Dauer zu den üblichen Richtwerten passen. Die Gleichungen selbst sind nicht prüfungsrelevant.",
    "<b>Ein Ort statt eines Axons:</b> Gerechnet wird für eine einzige Stelle der Membran. Reizstelle und Messstelle fallen deshalb zusammen, und die Weiterleitung entlang des Axons fehlt. Sie folgt beim Thema Erregungsleitung.",
    "<b>Zeitlupe:</b> Ein Aktionspotenzial dauert nur wenige Millisekunden. Das Modell läuft daher stark verlangsamt; die Zeitangaben im Diagramm sind die echten Millisekunden.",
    "<b>Abspielkopf:</b> In den Schritten 1 bis 5 lässt sich der Verlauf frei durchfahren. Die 3D-Ansicht zeigt dann den berechneten Zustand genau zu diesem Zeitpunkt, nicht eine Zwischenanimation. Zwischen zwei gespeicherten Werten liegen 0,01 ms.",
    "<b>Anzahl der Kanäle:</b> Dargestellt sind vier Kanäle. Jeder steht für sehr viele gleichartige Kanäle. Die Prozentangabe nennt den berechneten Anteil offener Kanäle; die Tore im Modell sind zur besseren Sichtbarkeit weiter geöffnet gezeichnet, als dieser Anteil es wäre.",
    "<b>Tore und leitende Kanäle:</b> Gezeichnet ist die Stellung der einzelnen Tore. Ein Kanal leitet aber erst, wenn alle seine Tore zugleich offen sind. Deshalb stehen die Tore schon merklich offen, während der Anteil leitender Kanäle noch bei null liegt. Beide Werte stehen als eigene Anzeige unter dem Modell.",
    "<b>Tore:</b> Aktivierungs- und Inaktivierungstor sind als Klappen und als Kugel an einer Kette gezeichnet. In Wirklichkeit handelt es sich um bewegliche Abschnitte des Kanalproteins. Dass auch im Ruhezustand ein kleiner Teil der Kanäle inaktiviert ist, zeigt das Modell nicht.",
    "<b>Ionen:</b> Die wandernden Kugeln zeigen die Richtung des Stroms, nicht die tatsächliche Zahl der Ionen. In der Zelle verschieben sich bei einem Aktionspotenzial nur sehr wenige Ionen.",
    "<b>Weggelassen:</b> Die Kanäle des Ruhepotenzials und die Cl⁻-Ionen sind hier nicht dargestellt, obwohl sie weiter wirken.",
    "<b>Natrium-Kalium-Pumpe:</b> Eine gezeichnete Pumpe steht für sehr viele. Sie läuft im Modell immer gleich schnell; in Wirklichkeit arbeiten die Pumpen etwas schneller, wenn mehr Na⁺ im Axon ist. Weil sie 3 Na⁺ gegen 2 K⁺ tauschen, tragen sie auch selbst ein wenig zur Spannung bei. Das ist nicht berechnet.",
    "<b>„ATP fehlt“:</b> Das Modell rechnet mit gleichbleibenden Ionenkonzentrationen. In Wirklichkeit gleichen sie sich ohne Pumpe mit der Zeit und nach vielen Aktionspotenzialen aus. Dann ist die Zelle nicht mehr erregbar.",
    "<b>Alles-oder-Nichts:</b> Ob ein Aktionspotenzial entsteht, hängt im Modell eindeutig von der Schwelle ab. Seine Höhe schwankt bei starken Reizen allerdings noch um einige Millivolt, weil ein starker Reiz die Na⁺-Kanäle früher öffnet. Vereinfacht sagt man: Das Aktionspotenzial ist in seiner Höhe unabhängig von der Reizstärke.",
    "<b>Dauerreiz:</b> Bei sehr starkem Dauerreiz bleibt die Membran dauerhaft depolarisiert und es entstehen keine weiteren Aktionspotenziale mehr. Dieser Effekt ist echt, der Regler ist aber so begrenzt, dass er beim Erkunden der Frequenzcodierung nicht stört.",
    "<b>Reizstärke:</b> Angegeben wird sie in Prozent der Schwelle. Eine echte Reizelektrode liefert eine Spannung; die Umrechnung hängt vom Versuchsaufbau ab."
  ];
  const mVt = L.mV, extraHTML = () => {
    const z = AP.zeit, zeile = (i, n, t) => `<button type="button" data-schritt="${i}"><i style="background:var(--tuerkis)"></i>${n} <span style="margin-left:.5rem;color:var(--text-2);font-variant-numeric:tabular-nums">${mVt(AP.spur(t).v)}</span></button>`, reihe = (n, a, b) => `<tr><td>${n}</td><td class="z">${a}</td><td class="z">${b}</td></tr>`;
    return '<p class="kleintitel">Die fünf Phasen</p><div class="liste">' + zeile(0, '1 Ruhepotenzial', z.ruhe) + zeile(1, '2 Erste Na⁺-Kanäle öffnen', z.frueh) + zeile(2, '3 Ladungsumkehr', z.peak) + zeile(3, '4 Repolarisation', z.repol) + zeile(4, '5 Hyperpolarisation', z.hyper) + '</div><p class="kleintitel">Vom Modell berechnete Werte</p><table class="tabelle"><tr><th>Größe</th><th class="z">Modell</th><th class="z">Richtwert</th></tr>' + reihe('Ruhepotenzial', mVt(AP.spur(.5).v), '−70 mV') + reihe('Schwellenwert', mVt(AP.thrV), 'ca. −50 mV') + reihe('Höchster Wert', mVt(z.spitze), 'ca. +30 mV') + reihe('Dauer über −50 mV', AP.breite.toFixed(1).replace('.', ',') + ' ms', 'ca. 1 ms') + reihe('Tiefster Wert', mVt(z.tief), 'unter −70 mV') + '</table><p style="margin-top:.5rem;color:var(--text-2);font-size:.9375rem">Die Werte in der Spalte „Modell“ berechnet die Seite beim Laden aus den Gleichungen.</p>';
  };
  (L.texte = L.texte || {}).ap = { schritte, grenzen, extraTitel: 'Phasen', extraHTML };
  if (L.kaputt) return;

  L.fabrik.ap = () => {
    const { T, V, F, $, TM, mat, mesh, kanal, membran, ion, zeigIon, ladung, schein, zufall, lerp, clamp, glatt, rampe, zit, pfad, entlang, beschriftung, schlauch, kurve } = L;
    const M = Object.assign({ g: new T.Group(), nebel: [8, 34], lbl: {}, legende: [[F.na, 'Na⁺'], [F.k, 'K⁺'], [F.glut, 'depolarisiert'], [0x0d2a9e, 'hyperpolarisiert']] }, L.texte.ap), g = M.g, r = zufall(77), ZV = 1.5;
    const KA = [['Na', -6.6], ['Na', -2.4], ['K', 2.4], ['K', 6.6]].map(([typ, x]) => ({ typ, x })), PX = 10.6, h = (x, z) => -.017 * (z - ZV) * (z - ZV) + .05 * Math.sin(x * .7 + z * .6), pr = L.profilU(1);
    membran(g, { x0: -15, x1: 15, z0: -10, z1: ZV, h, farbe: 0xa5cdc9, farbeIn: 0x8fc0bd, profil: pr, s: () => .5, loch: (x, z) => KA.some(k => Math.hypot(x - k.x, z - ZV) < 1.12) || Math.hypot(x - PX, z - ZV) < 1.75 });
    const pu = L.pumpe(g, PX, 0, ZV, 'apPumpe');
    KA.forEach(k => { const na = k.typ === 'Na'; k.g = kanal(g, k.x, 0, ZV, na ? { farbe: F.naK, name: 'kna', nTor: 'tornA', nKugel: 'torinA', r: .34, tor: 'unten', kugel: 1, info: 'Spannungsgesteuerter Na⁺-Kanal|Öffnet schnell, wenn die Membran depolarisiert wird. Er hat zwei Tore: Aktivierungstor und Inaktivierungstor.' } : { farbe: F.kK, name: 'kk', nTor: 'torK', r: .38, tor: 'mitte', info: 'Spannungsgesteuerter K⁺-Kanal|Öffnet bei Depolarisation langsamer als der Na⁺-Kanal.' }); k.licht = schein(na ? 0xb14dff : 0x1fd07a, 5, g, 0); k.licht.position.set(k.x, 0, ZV + .2); k.licht.renderOrder = 2; });
    { const z = []; for (let i = 0; i < 24; i++) { const x = -13 + r() * 26, q = -8 + r() * 7.5; z.push([x, h(x, q) + 1.05, q]); } L.zucker(g, z); L.skelett(g, 7, [-17, 17, -7.4, -3.4, -8, -3], 9); L.schweb(g, 160, [-18, 18, -9, 9, -16, 6]); }
    /* Reizelektrode */
    const el = new T.Group(); el.position.set(-9.6, 1.5, .2); g.add(el); el.rotation.z = .22; { const I = 'Reizelektrode|Verschiebt die Spannung an der Membran für kurze Zeit.'; mesh(new T.CylinderGeometry(.34, .34, 6, 24), TM('reiz', 0x2f6f61, { roughness: .35 }), el, I).position.y = 4.6; mesh(new T.CylinderGeometry(.2, .05, 1.7, 20), TM('reiz', 0xc9d2d4, { metalness: .7, roughness: .25 }), el, I).position.y = .85; } const blitz = schein(F.glut, 5, g, .9); blitz.position.set(-9.6, 1.3, .4);
    /* Ladungen */
    const lad = []; [-12.6, -11.2, -8.6, -4.5, -.7, .7, 4.5, 8.3, 13, 14.2].forEach(x => [1, -1].forEach(s => { const q = new T.Sprite(ladung[0]); q.position.set(x, h(x, ZV) + s * 1.54, ZV + .25); g.add(q); lad.push({ q, s }); }));
    /* Ionen: Vorrat auf jeder Seite, dazu wandernde Ionen durch die Kanäle */
    const vorrat = []; const setze = (typ, n, oben) => { const l = []; let d = 1.5, v = 0; while (l.length < n && v < 20000) { v++; if (v % 3000 === 0) d *= .9; const p = V(-10.6 + r() * 24.4, (2.4 + r() * 3.4) * (oben ? 1 : -1) - (oben ? 0 : .5), -3 + r() * 4.8); if (oben && Math.abs(p.x + 9.8) < 1.3 || Math.abs(p.x - PX) < 2.3 && Math.abs(p.y) < 5 || l.some(q => q.distanceTo(p) < d) || vorrat.some(q => q.p.distanceTo(p) < d)) continue; l.push(p); } l.forEach(p => vorrat.push({ s: ion(typ, g), p, n: vorrat.length })); };
    setze('Na', 16, 1); setze('K', 3, 1); setze('K', 15, 0); setze('Na', 2, 0);
    const strom = []; ['Na', 'K'].forEach(typ => { for (let i = 0; i < 26; i++) strom.push({ s: ion(typ, g), typ, an: 0, u: 0 }); });
    /* Ionen der Pumpe: je Umlauf drei Na⁺ nach außen, zwei K⁺ nach innen */
    const pio = [0, 1, 2, 3, 4].map(i => { const na = i < 3, j = na ? i : i - 3; return { s: ion(na ? 'Na' : 'K', g), typ: na ? 'Na' : 'K', i: j, von: na ? V(PX - 1.3 + j * 1.1, -4.1 - (j % 2) * .5, ZV + .7) : V(PX - 1 + j * 2, 3.9, ZV + .7), nach: na ? V(PX - 1.6 + j * 1.6, 4 + (j % 2) * .5, ZV + .5) : V(PX - 1.1 + j * 1.7, -4.2, ZV + .7) }; }); let lauf = 0;
    const pumpen = dt => { L.setzeText(M.lbl.pumpe, AP.ohneAtp ? 'Pumpe steht: kein ATP' : 'Natrium-Kalium-Pumpe'); if (AP.ohneAtp && lauf === 0) { pu.zeige(0, 0); pio.forEach(q => zeigIon(q.s, 0)); return; } lauf += dt / (AP.ohneAtp ? 1.6 : 5.6); if (lauf > 1.06) lauf = 0; const u = Math.min(lauf, 1); pu.zeige(u); pio.forEach(q => { pu.ort(q.typ, q.i, u, q.von, q.nach, q.s.position); zeigIon(q.s, q.typ === 'Na' ? rampe(lauf, 0, .03) * (1 - rampe(lauf, .72, .8)) : rampe(lauf, .45, .5) * (1 - rampe(lauf, 1, 1.05))); }); };

    const B = (id, t, p, info, o) => { M.lbl[id] = beschriftung(id, t, p, info, o); };
    B('aussen', 'Außenmedium', V(0, 4.8, -3), 'Außerhalb des Axons. Hier ist die Na⁺-Konzentration hoch.', { d: [0, -50] });
    B('innen', 'Axoninneres', V(0, -4.4, 1), 'Im Axon. Hier ist die K⁺-Konzentration hoch.', { d: [0, 60] });
    B('na', 'spannungsgesteuerter Na⁺-Kanal', V(-6, 1.2, ZV + .5), 'Öffnet, wenn die Membran ausreichend depolarisiert wird. Er hat zwei Tore: ein schnelles Aktivierungstor und ein langsameres Inaktivierungstor.', { teil: 'kna tornA torinA', d: [30, -120], fokus: [-6.6, -.4, ZV, 6, 5.4, -4, 6] });
    B('tora', 'Aktivierungstor', V(-6.85, -.8, ZV + .35), 'Öffnet schnell bei Depolarisation und lässt Na⁺-Ionen einströmen.', { teil: 'tornA', d: [-90, 80], fokus: [-6.6, -.6, ZV, 4.2, 3.8, -4, 4] });
    B('tori', 'Inaktivierungstor', () => KA[1].kugel(), 'Verschließt den Kanal kurz nach dem Öffnen von innen. Solange es den Kanal verschließt, ist er nicht erregbar: die Refraktärzeit.', { teil: 'torinA', d: [60, 90], fokus: [-2.2, -.8, ZV, 4.6, 4, -4, 4] });
    B('k', 'spannungsgesteuerter K⁺-Kanal', V(6.1, 1.2, ZV + .5), 'Öffnet ebenfalls bei Depolarisation, aber deutlich langsamer als der Na⁺-Kanal. Dadurch folgt die Repolarisation der Depolarisation.', { teil: 'kk torK', d: [-30, -120], fokus: [6.6, 0, ZV, 6, 5.2, 4, 6] });
    B('lad', 'Ladungsverteilung', V(8.3, -1.54, ZV + .25), 'Die Vorzeichen zeigen, welche Seite der Membran gerade positiver geladen ist.', { d: [20, 100] });
    B('pumpe', 'Natrium-Kalium-Pumpe', V(PX + 1, 1.3, ZV), 'Befördert unter ATP-Verbrauch je Umlauf drei Na⁺ nach außen und zwei K⁺ nach innen. Sie hält die Ionenverteilung aufrecht und arbeitet unabhängig vom einzelnen Aktionspotenzial.', { teil: 'apPumpe', d: [20, -130], fokus: [PX, -.3, ZV, 9, 9.4, 4, 6] });
    B('atp', 'ATP → ADP + P', V(PX + 2.1, -2.7, ZV + .6), 'Die Pumpe gewinnt die Energie für den Transport aus der Spaltung von ATP.', { d: [40, 80] });
    B('reiz', 'Reiz wirkt', V(-9.6, 1.7, .4), 'Während dieser Zeit wird die Membran von außen depolarisiert. Im Modell dauert der Reiz 0,5 ms.', { zone: 1, d: [110, -60] });
    const kw = V(0, 0, 0); KA.forEach(k => { k.kugel = () => { const b = k.g.children.find(q => q.userData.info && q.userData.info.startsWith('Inaktivierungstor')); return b.getWorldPosition(kw); }; });

    /* ---------- Zustand und Steuerung ---------- */
    Object.assign(AP, { s: HH.neu(), tLive: 0, stims: [], buf: [], nx: 0, spitzen: [], vAlt: -70, staerke: 150, dauerMs: .5, polung: 1, abstand: 3, dauerreiz: false, zeitlupe: 400, fenster: 12, tAnzeige: AP.zeit.ruhe, tVon: AP.zeit.ruhe, abspielen: false, ziehen: false });
    const reizI = () => AP.Ischwelle * AP.staerke / 100 * AP.polung, reiz = (v = 0) => AP.stims.push({ a: AP.tLive + v, e: AP.tLive + v + AP.dauerMs, i: reizI() });
    const leeren = () => Object.assign(AP, { s: HH.neu(), tLive: 0, stims: [], buf: [], nx: 0, spitzen: [], vAlt: -70 });
    const zahl = v => String(v).replace('.', ','), regler = () => { $('apStaerke').value = AP.staerke; $('apStaerkeAus').textContent = AP.staerke + ' %'; $('apDauer').value = AP.dauerMs; $('apDauerAus').textContent = zahl(AP.dauerMs) + ' ms'; $('apAbstand').value = AP.abstand; $('apAbstandAus').textContent = zahl(AP.abstand) + ' ms'; $('apPolung').textContent = AP.polung > 0 ? 'Polung: depolarisierend' : 'Polung: hyperpolarisierend'; $('apDauerreiz').setAttribute('aria-pressed', AP.dauerreiz ? 'true' : 'false'); $('apPlay').setAttribute('aria-pressed', AP.abspielen ? 'true' : 'false'); $('apAtp').setAttribute('aria-pressed', AP.ohneAtp ? 'true' : 'false'); };
    M.betreten = (i, alt) => {
      const s = M.schritte[i], an = s.steuer || [], z = { staerke: 'apStaerkeBox', dauer: 'apDauerBox', abstand: 'apAbstandBox', polung: 'apPolung', ausloesen: 'apAusloesen', doppel: 'apDoppel', dauerreiz: 'apDauerreiz', atp: 'apAtp' }; AP.halt = 0; AP.ohneAtp = false; for (const k in z) $(z[k]).hidden = !an.includes(k); $('apFreq').hidden = !an.includes('dauerreiz'); $('apPlay').hidden = !!s.live; L.legende(M.legende); AP.abspielen = false;
      if (s.live) { AP.zeitlupe = s.zeitlupe; AP.fenster = s.fenster; leeren(); AP.dauerreiz = false; AP.polung = 1; AP.dauerMs = .5; AP.staerke = i === 7 ? 80 : 150; AP.tVon = null; } else { const v = M.schritte[alt]; AP.tVon = v && !v.live && v.t ? AP.zeit[v.t] : AP.zeit[s.t]; AP.tAnzeige = AP.zeit[s.t]; }
      if (s.maxS) { $('apStaerke').max = s.maxS; AP.staerke = Math.min(AP.staerke, s.maxS); } regler();
    };

    /* Mitlaufende Erklärung */
    const Z = AP.zeit, abschnitte = [
      [.6, 'Ruhepotenzial', 'Beide spannungsgesteuerten Kanäle sind geschlossen. Das Aktivierungstor versperrt die Na⁺-Pore, das Inaktivierungstor hängt frei daneben. Es fließt kein nennenswerter Strom.'],
      [Z.schwelle, 'Der Reiz depolarisiert die Membran', 'Der Reiz verschiebt die Spannung in Richtung Schwelle. Die Aktivierungstore öffnen sich schon merklich, aber ein Kanal leitet erst, wenn alle seine Tore offen sind. Deshalb strömen bisher nur einzelne Na⁺-Ionen ein. Ohne weiteren Reiz würde die Spannung wieder zurückfallen.'],
      [Z.peak + .12, 'Schwelle überschritten: Ladungsumkehr', 'Ab etwa −50 mV verstärkt sich der Einstrom selbst: Je mehr Na⁺ einströmt, desto stärker die Depolarisation, desto mehr Tore öffnen sich. Die Spannung steigt bis zur Ladungsumkehr.'],
      [Z.repol, 'Na⁺-Kanäle werden inaktiviert', 'Das langsamere Inaktivierungstor schwingt in die Pore und verschließt sie von innen. Gleichzeitig sind die K⁺-Tore inzwischen weit offen: K⁺ strömt aus, die Spannung fällt.'],
      [Z.unter70, 'Repolarisation', 'Der K⁺-Ausstrom überwiegt jetzt deutlich. Die Ladungsverteilung kippt zurück: außen wieder positiv, innen negativ.'],
      [Z.rueck, 'Hyperpolarisation und Rückkehr', 'Weil die K⁺-Kanäle nur langsam schließen, strömt zu viel K⁺ aus: Die Spannung wird kurz negativer als das Ruhepotenzial. Solange die Inaktivierungstore noch geschlossen sind, ist die Membran nicht erregbar. Das ist die Refraktärzeit.'],
      [99, 'Ruhepotenzial wieder erreicht', 'Die spannungsgesteuerten Kanäle sind geschlossen, die Membran ist wieder erregbar. Die Natrium-Kalium-Pumpe arbeitet weiter und hält die Ionenverteilung aufrecht.']]; let liveAlt = '';
    const liveText = (t, live) => { const b = $('apLive'); if (live) { b.hidden = true; return; } const a = abschnitte.find(q => t < q[0]); $('apLiveTitel').textContent = t.toFixed(2).replace('.', ',') + ' ms · ' + a[1]; if (liveAlt !== a[1]) { liveAlt = a[1]; $('apLiveText').textContent = a[2]; } b.hidden = false; };
    const phase = p => p.v > -45 ? p.na > p.k ? 'Depolarisation' : 'Repolarisation' : p.v < -73 ? 'Hyperpolarisation' : p.h < .25 ? 'Refraktärzeit' : p.v > -66 ? 'Depolarisation' : 'Ruhepotenzial';

    /* ---------- Szene nach dem berechneten Zustand ---------- */
    const szene = (p, dt, t, reizAn) => {
      const A = clamp((p.m - AP.ruheM) / (.95 - AP.ruheM), 0, 1), I = clamp((AP.ruheH - p.h) / (AP.ruheH - .085), 0, 1), K = clamp((p.n - AP.ruheN) / (.75 - AP.ruheN), 0, 1), gl = p.v > -70 ? clamp((p.v + 70) / 100, 0, 1) : -clamp((-70 - p.v) / 8, 0, 1); pr.uP.value.fill(gl > 0 ? Math.pow(gl, .8) : gl * .75);
      let jNa = Math.pow(clamp(Math.abs(p.iNa) / AP.maxNa, 0, 1), .45), jK = Math.pow(clamp(Math.abs(p.iK) / AP.maxK, 0, 1), .45); jNa *= 1 - .85 * glatt(I);
      KA.forEach(k => { const na = k.typ === 'Na', j = na ? jNa : jK; k.g.userData.auf(na ? A : K); if (na) k.g.userData.stoepsel(glatt(I), t); k.licht.material.opacity = Math.max(0, j - .12) * .5; k.licht.visible = j > .13; });
      const w = clamp(Math.abs(p.v) / 60, .25, 1.1), plusInnen = p.v > 0; lad.forEach(l => { l.q.material = ladung[(l.s > 0) !== plusInnen ? 0 : 1]; l.q.scale.setScalar(.56 * w); });
      blitz.visible = !!reizAn; blitz.scale.setScalar(5 + Math.sin(t * 14) * .7); M.lbl.reiz.sichtbar = !!reizAn;
      vorrat.forEach(q => { const z = zit(q.n, t, .08); q.s.position.set(q.p.x + z[0], q.p.y + z[1], q.p.z + z[2]); });
      ['Na', 'K'].forEach(typ => { const j = typ === 'Na' ? jNa : jK; if (j < .1) return; if (Math.random() < j * j * 10 * dt + (j > .15 ? j * 2.4 * dt : 0)) { const q = strom.find(o => o.typ === typ && !o.an); if (!q) return; const ka = KA.filter(o => o.typ === typ), k = ka[Math.random() < .5 ? 0 : 1], ein = typ === 'Na' ? p.iNa < 0 : p.iK < 0, s = ein ? 1 : -1, a = Math.random() * 2 - 1, b = Math.random() * 2 - 1; q.pfad = pfad([V(k.x + a * 1.8, s * (3.1 + Math.random()), ZV + .9 - Math.random()), V(k.x + a * .3, s * 1.6, ZV + .2), V(k.x, s * .5, ZV + .15), V(k.x, -s * 1.3, ZV + .15), V(k.x + b * 2, -s * (3.2 + Math.random() * 1.6), ZV + .6 + b * .5)]); q.an = 1; q.u = 0; } });
      strom.forEach(q => { if (!q.an) { zeigIon(q.s, 0); return; } q.u += dt * .95; entlang(q.pfad, q.u, q.s.position); zeigIon(q.s, rampe(q.u, 0, .1) * (1 - rampe(q.u, .82, 1))); if (q.u >= 1) q.an = 0; });
    };

    /* ---------- Diagramm ---------- */
    const fl = L.flaeche('apOszi'); let geo = null, letzter = null; M.malen = () => {
      const q = fl.neu(); if (!q) return; const { x: c, w, h: H } = q, s = M.schritte[L.schritt], css = L.css, spur = !!(s.steuer && s.steuer.includes('polung')), x0 = 34, x1 = w - 4, y0 = 6 + (spur ? 18 : 0), y1 = H - 14, orange = '#ff8a14'; c.font = '600 10px ' + css('--schrift'); const tMax = s.live ? Math.max(AP.fenster, AP.tLive) : Z.ende, tMin = s.live ? tMax - AP.fenster : 0; geo = { x0, x1, tMin, tMax, live: !!s.live }; fl.c.classList.toggle('zieh', !s.live);
      const X = t => x0 + (t - tMin) / (tMax - tMin) * (x1 - x0), Y = v => y0 + (50 - v) / 140 * (y1 - y0), linie = (l, tv) => { c.beginPath(); l.forEach((p, i) => i ? c.lineTo(X(p.t), Y(p.v)) : c.moveTo(X(p.t), Y(p.v))); c.stroke(); };
      [[0, '0'], [-50, '−50'], [-70, '−70']].forEach(([v, t]) => { const sw = v === -50; c.strokeStyle = css(sw ? '--schwelle' : '--linie-stark'); c.lineWidth = 1; c.setLineDash(v ? [3, 3] : []); c.beginPath(); c.moveTo(x0, Y(v)); c.lineTo(x1, Y(v)); c.stroke(); c.fillStyle = css(sw ? '--schwelle' : '--text-2'); c.fillText(t, 2, Y(v) + 3.5); }); c.setLineDash([]); c.fillStyle = css('--text-2'); c.fillText('mV', 2, Y(50) + 8); c.fillText('ms', x1 - 14, H - 3);
      const st = tMax - tMin > 30 ? 10 : tMax - tMin > 14 ? 4 : 2; for (let t = Math.ceil(tMin / st) * st; t <= tMax; t += st) if (X(t) < x1 - 20) c.fillText(String(Math.round(t)), X(t) - 3, H - 3);
      if (spur) { c.strokeStyle = orange; c.lineWidth = 1.8; c.beginPath(); AP.buf.forEach((b, i) => { const y = 20 - clamp(b.i / (AP.Ischwelle * 2), -1, 1) * 11; i ? c.lineTo(X(b.t), y) : c.moveTo(X(b.t), y); }); c.stroke(); c.fillStyle = css('--text-2'); c.fillText('Reiz', 2, 14); }
      if (!s.live) { c.fillStyle = css('--akzent-hell'); c.fillRect(X(.6), y0, Math.max(2, X(1.1) - X(.6)), y1 - y0); c.fillStyle = css('--text-2'); c.fillText('Reiz', X(.6) + 1, y0 + 9); c.strokeStyle = css('--linie-stark'); c.lineWidth = 1.5; c.globalAlpha = .55; linie(AP.TRACE.filter((_, i) => i % 3 === 0)); c.globalAlpha = 1; c.strokeStyle = css('--schwelle'); c.beginPath(); c.arc(X(Z.schwelle), Y(AP.spur(Z.schwelle).v), 4, 0, 6.3); c.stroke(); }
      c.strokeStyle = css('--signal-rot'); c.lineWidth = 2.4; c.lineJoin = 'round'; linie(s.live ? AP.buf : AP.TRACE.filter((p, i) => i % 2 === 0 && p.t <= AP.tAnzeige));
      if (!s.live && letzter) { ['ruhe', 'frueh', 'peak', 'repol', 'hyper'].forEach((k, i) => { c.fillStyle = i === L.schritt ? orange : css('--linie-stark'); c.beginPath(); c.arc(X(Z[k]), Y(AP.spur(Z[k]).v), i === L.schritt ? 4.5 : 2.5, 0, 6.3); c.fill(); }); const xk = X(AP.tAnzeige); c.strokeStyle = c.fillStyle = orange; c.lineWidth = AP.ziehen ? 2.8 : 2; c.beginPath(); c.moveTo(xk, y0); c.lineTo(xk, y1); c.stroke(); c.beginPath(); c.arc(xk, y0 + 5, AP.ziehen ? 7 : 6, 0, 6.3); c.fill(); c.fillStyle = css('--signal-rot'); c.beginPath(); c.arc(xk, Y(letzter.v), 3.8, 0, 6.3); c.fill(); }
    };

    M.tick = (dt, t) => {
      const s = M.schritte[L.schritt]; let p, an = false;
      if (s.live) {
        const hh = HH.dt, n = Math.min(600, Math.round(dt * 1000 / AP.zeitlupe / hh)); for (let i = 0; i < n; i++) { let I = 0; for (const j of AP.stims) if (AP.tLive >= j.a && AP.tLive < j.e) I += j.i; if (AP.dauerreiz) I += reizI(); HH.schritt(AP.s, I, hh); AP.tLive += hh; const v = HH.vd(AP.s); if (AP.vAlt <= 0 && v > 0) AP.spitzen.push(AP.tLive); AP.vAlt = v; an = I !== 0; if (AP.tLive >= AP.nx) { AP.buf.push({ t: AP.tLive, v, i: I }); AP.nx = AP.tLive + Math.max(.02, AP.fenster / 600); } }
        const ab = AP.tLive - AP.fenster; while (AP.buf.length && AP.buf[0].t < ab) AP.buf.shift(); while (AP.stims.length && AP.stims[0].e < AP.tLive - 1) AP.stims.shift(); while (AP.spitzen.length && AP.spitzen[0] < ab) AP.spitzen.shift(); const o = HH.offen(AP.s); p = { v: HH.vd(AP.s), na: o.na, k: o.k, iNa: AP.s.iNa, iK: AP.s.iK, m: AP.s.m, h: AP.s.h, n: AP.s.n }; const l = AP.spitzen; $('apFreqAnz').textContent = l.length > 1 ? Math.round(1000 / (l[l.length - 1] - l[l.length - 2])) + ' /s' : '–';
      } else { if (AP.abspielen) { AP.tAnzeige += dt * 2; if (AP.tAnzeige > Z.ende) AP.tAnzeige = 0; AP.tVon = null; } else if (AP.tVon !== null) { AP.tAnzeige = lerp(AP.tVon, Z[s.t], glatt(L.uebergang)); if (s.weiter && L.uebergang >= 1) { AP.halt += dt; AP.tAnzeige = Math.min(Z.ende, Z[s.t] + Math.max(0, AP.halt - 3) * 1.1); } } p = AP.spur(AP.tAnzeige); an = AP.tAnzeige >= .6 && AP.tAnzeige < 1.12; }
      letzter = p; szene(p, dt, t, an); pumpen(dt); M.lbl.atp.sichtbar = L.schritt === 4 && lauf > .08 && lauf < .74; const pz = u => Math.round(u * 100) + ' %'; $('apV').textContent = mVt(p.v); $('apTorAnz').textContent = pz(p.m); $('apNaAnz').textContent = pz(p.na); $('apKAnz').textContent = pz(p.k); $('apPhase').textContent = phase(p); $('apZeitAnz').textContent = (s.live ? AP.tLive : AP.tAnzeige).toFixed(2).replace('.', ',') + ' ms'; liveText(AP.tAnzeige, !!s.live); M.malen();
    };

    /* ---------- Bedienung ---------- */
    { const c = $('apOszi'), setzen = e => { if (!geo || geo.live) return false; const b = c.getBoundingClientRect(); AP.abspielen = false; AP.tVon = null; AP.tAnzeige = clamp((e.clientX - b.left - geo.x0) / Math.max(1, geo.x1 - geo.x0) * geo.tMax, 0, Z.ende); regler(); return true; }; c.addEventListener('pointerdown', e => { if (!setzen(e)) return; AP.ziehen = true; try { c.setPointerCapture(e.pointerId); } catch (x) { /* egal */ } e.preventDefault(); }); c.addEventListener('pointermove', e => { if (AP.ziehen) setzen(e); }); ['pointerup', 'pointercancel'].forEach(n => c.addEventListener(n, () => { AP.ziehen = false; })); c.addEventListener('keydown', e => { if (!geo || geo.live || !/^Arrow(Left|Right)$/.test(e.key)) return; AP.tVon = null; AP.abspielen = false; AP.tAnzeige = clamp(AP.tAnzeige + (e.shiftKey ? .2 : .05) * (e.key === 'ArrowRight' ? 1 : -1), 0, Z.ende); e.preventDefault(); e.stopPropagation(); }); }
    $('apStaerke').addEventListener('input', function () { AP.staerke = +this.value; regler(); }); $('apDauer').addEventListener('input', function () { AP.dauerMs = +this.value; regler(); }); $('apAbstand').addEventListener('input', function () { AP.abstand = +this.value; regler(); }); $('apPolung').addEventListener('click', () => { AP.polung = -AP.polung; regler(); }); $('apAusloesen').addEventListener('click', () => reiz()); $('apDoppel').addEventListener('click', () => { reiz(); reiz(AP.abstand); }); $('apDauerreiz').addEventListener('click', () => { AP.dauerreiz = !AP.dauerreiz; regler(); }); $('apAtp').addEventListener('click', () => { AP.ohneAtp = !AP.ohneAtp; regler(); }); $('apPlay').addEventListener('click', () => { AP.abspielen = !AP.abspielen; AP.tVon = null; AP.tAnzeige = AP.abspielen ? 0 : Z[M.schritte[L.schritt].t]; regler(); });
    return M;
  };
})(window.Labor);
