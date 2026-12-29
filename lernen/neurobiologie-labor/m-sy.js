/* Modell „Synapse“: Übertragung an einer erregenden chemischen Synapse, Schritt für Schritt */
(L => {
  const text = L.texte = L.texte || {}, SY = {};
  SY.schritte = [
    { phase: "Überblick", titel: "Bau einer chemischen Synapse", k: [0, 0, 0, 16, 16, 0, 5], zl: 600,
      lbl: "pra spalt post ves rez",
      text: "<p><b>Synapsen</b> sind die Verbindungsstellen zwischen Nervenzellen oder zwischen einer Nervenzelle und einer anderen Zelle. Die Nervenzelle mit dem Endknöpfchen heißt <b>präsynaptische Zelle</b>, die nachgeschaltete Zelle <b>postsynaptische Zelle</b>.</p><p>Die Signalübertragung erfolgt bei den meisten Synapsen über Überträgersubstanzen, die <b>Neurotransmitter</b>. Hier ist es <b>Acetylcholin</b>, das im zentralen und im peripheren Nervensystem vorkommt.</p>",
      hinweis: "Der synaptische Spalt ist stark vergrößert dargestellt. In Wirklichkeit ist er nur etwa 20 bis 30 Nanometer breit." },
    { phase: "Schritt 1 von 9", titel: "Aktionspotenziale erreichen das Endknöpfchen", k: [0, 0, 0, 16, 16, 0, 5], zl: 600,
      lbl: "pra ves", hl: "syPra",
      text: "<p>Über das Axon laufen Aktionspotenziale bis zum synaptischen Endknöpfchen. Dort endet die elektrische Weiterleitung.</p><p>Alles Weitere geschieht chemisch: Das elektrische Signal wird in ein chemisches umgewandelt und auf die postsynaptische Zelle übertragen.</p>",
      hinweis: "Orange leuchtet die Stelle, an der die Membran gerade depolarisiert ist. Wie ein Aktionspotenzial entsteht und weitergeleitet wird, zeigen die Modelle „Aktionspotenzial“ und „Erregungsleitung“." },
    { phase: "Schritt 2 von 9", titel: "Ca²⁺-Kanäle öffnen sich", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "cak praM spalt", hl: "syCaK syCaTor", werte: "ca",
      text: "<p>Die vom Aktionspotenzial ausgelöste Spannungsänderung bewirkt die Öffnung von <b>spannungsgesteuerten Ca²⁺-Ionenkanälen</b> in der präsynaptischen Membran. Calcium-Ionen strömen aus dem synaptischen Spalt in das Endknöpfchen ein.</p><p>Entscheidend ist dabei die Menge: <b>Je höher die Frequenz der Aktionspotenziale, desto mehr Ca²⁺-Ionen strömen in das Endknöpfchen.</b> Im letzten Schritt kannst du das selbst ausprobieren.</p>",
      hinweis: "Die Ca²⁺-Konzentration ist als Anteil des im Modell höchsten Werts angegeben, nicht in mmol/l." },
    { phase: "Schritt 3 von 9", titel: "Vesikel wandern zur Membran", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "ves praM cak", hl: "interaktion", werte: "ca",
      text: "<p>Die Ca²⁺-Ionen lösen die Wanderung der <b>Vesikel</b> zur präsynaptischen Membran aus. Vesikel sind Bläschen, die die Moleküle des Transmitters Acetylcholin enthalten.</p><p>Ca²⁺ bindet an ein Sensorprotein am Vesikel. Haltefäden aus Proteinen verdrillen sich dann und ziehen das Vesikel fest an die Membran.</p><p>Ohne den Ca²⁺-Einstrom bleiben die Vesikel liegen. Der Calcium-Einstrom ist also das Bindeglied zwischen dem elektrischen Signal und der Freisetzung des Transmitters.</p>",
      hinweis: "Im Modell sind zwölf Vesikel dargestellt. Drei davon liegen schon dicht an der Membran. Ein echtes Endknöpfchen enthält Hunderte bis Tausende." },
    { phase: "Schritt 4 von 9", titel: "Verschmelzung und Ausschüttung", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "ves praM spalt", hl: "interaktion", werte: "ach",
      text: "<p>Die Vesikel <b>verschmelzen</b> mit der präsynaptischen Membran und entleeren die Acetylcholinmoleküle in den synaptischen Spalt.</p><p>Auch hier gilt eine Mengenbeziehung: <b>Je mehr Ca²⁺-Ionen vorhanden sind, desto mehr Acetylcholinmoleküle werden ausgeschüttet.</b> Im letzten Schritt kannst du das selbst untersuchen.</p>",
      hinweis: "Die Vesikelmembran wird in Wirklichkeit anschließend wieder in das Endknöpfchen zurückgeholt und neu befüllt. Das zeigt der letzte der neun Schritte." },
    { phase: "Schritt 5 von 9", titel: "Diffusion und Bindung an Rezeptoren", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "spalt rez postM", hl: "syRez", werte: "ach",
      text: "<p>Die Acetylcholinmoleküle <b>diffundieren</b> durch den synaptischen Spalt und lagern sich an passende <b>Rezeptoren</b> der postsynaptischen Membran an.</p><p>Der Rezeptor passt nur zu diesem einen Transmitter. Das ist der Grund, weshalb die Übertragung an der Synapse nur in eine Richtung funktioniert: Rezeptoren gibt es nur auf der postsynaptischen Seite.</p>",
      hinweis: "Die Wege der Moleküle sind im Modell vorgegeben, damit man sie verfolgen kann. Tatsächlich bewegen sie sich völlig ungerichtet." },
    { phase: "Schritt 6 von 9", titel: "Na⁺-Kanäle öffnen sich", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "rez postM post", hl: "syRezTor", werte: "offen",
      text: "<p>Nach der Bindung der Acetylcholinmoleküle an die Rezeptoren werden <b>Na⁺-Ionenkanäle</b> geöffnet. Na⁺-Ionen strömen in die postsynaptische Zelle ein.</p><p>Diese Kanäle sind <b>ligandengesteuert</b>: Sie öffnen nicht durch eine Spannungsänderung wie am Axon, sondern durch die Bindung eines passenden Moleküls.</p>",
      hinweis: "Rezeptor und Ionenkanal sind hier als ein Bauteil dargestellt. Beim Acetylcholinrezeptor der Muskelzelle trifft das zu; es gibt aber auch Rezeptoren, die den Kanal nur über Zwischenschritte öffnen." },
    { phase: "Schritt 7 von 9", titel: "Das EPSP entsteht", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "post postM epsp", hl: "syPost", werte: "epsp",
      text: "<p>Durch den Na⁺-Einstrom entsteht an der postsynaptischen Membran eine Depolarisation: das <b>erregende postsynaptische Potenzial</b>, kurz <b>EPSP</b>.</p><p><b>Je größer die Acetylcholin-Konzentration im Spalt ist, desto mehr Na⁺-Ionen strömen ein und desto stärker ist das EPSP.</b></p><p>Das EPSP breitet sich auf der postsynaptischen Membran aus und wandert unter Abschwächung bis zum Axonhügel. Wird dort der Schwellenwert erreicht, entsteht ein Aktionspotenzial.</p>",
      hinweis: "Ein EPSP ist kein Aktionspotenzial: Es folgt nicht dem Alles-oder-Nichts-Gesetz, sondern ist abgestuft, und es nimmt mit der Entfernung ab." },
    { phase: "Schritt 8 von 9", titel: "Ablösen und Abbau", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "rez est spalt", hl: "syEst", werte: "ach", steuer: ["ester"],
      text: "<p>Die Acetylcholinmoleküle lösen sich wieder von den Rezeptoren, und die Na⁺-Kanäle schließen sich. Ein Molekül kann sich nacheinander an weitere Rezeptoren binden und weitere Kanäle öffnen.</p><p>Gelangt ein Acetylcholinmolekül an das Enzym <b>Acetylcholinesterase</b>, wird es in ein Acetat-Ion und ein Cholin-Molekül gespalten. <b>So wird eine Dauererregung vermieden.</b></p><p>Schalte das Enzym unten ab und beobachte, was mit dem EPSP geschieht.</p>",
      hinweis: "Ohne das Enzym bleibt der Transmitter im Spalt und die postsynaptische Zelle dauerhaft depolarisiert. Genau hier greifen einige Nervengifte an; das zeigt das Modell „Stoffe“." },
    { phase: "Schritt 9 von 9", titel: "Wiederaufnahme und Neubildung", k: [0, 0, 0, 16, 16, 0, 5], zl: 900,
      lbl: "est spalt pra mito", hl: "syMito", werte: "ach",
      text: "<p>Die Spaltprodukte, Acetat-Ionen und Cholin-Moleküle, werden wieder in die präsynaptische Zelle aufgenommen. Dort werden daraus erneut Acetylcholinmoleküle gebildet und in Vesikel verpackt.</p><p>Der Kreislauf ist damit geschlossen: Die Synapse ist wieder bereit für das nächste Aktionspotenzial. Die dafür nötige Energie liefern die Mitochondrien im Endknöpfchen.</p>",
      hinweis: "Die Rückkehr der Spaltprodukte ist im Modell als ein Weg dargestellt. In Wirklichkeit wird vor allem Cholin aufgenommen und mit Acetyl-CoA wieder zu Acetylcholin verknüpft." },
    { phase: "Experiment", titel: "Frequenz und Dauererregung", k: [0, 0, 0, 16, 16, 0, 5], zl: 12,
      lbl: "spalt rez post", werte: "alle", steuer: ["frequenz", "serie", "ester", "einzel"], echt: 1,
      text: "<p>Untersuche jetzt selbst die beiden wichtigsten Zusammenhänge:</p><ol><li><b>Frequenz:</b> Schalte die Reizserie ein und verändere die Frequenz. Verfolge die Kette von der Ca²⁺-Konzentration über die Acetylcholin-Menge bis zur Höhe des EPSP.</li><li><b>Enzym:</b> Schalte die Acetylcholinesterase ab. Was geschieht mit der Acetylcholin-Menge im Spalt und mit dem EPSP? Begründe, warum eine Dauererregung für die Zelle ein Problem ist.</li></ol><p>Mit „Einzelreiz“ stoppst du die Serie, löst ein einziges Aktionspotenzial aus und kannst die ganze Kette einmal in Ruhe verfolgen.</p>",
      hinweis: "Die Werte sind Modellwerte ohne Einheit und als Anteil des jeweils höchsten Werts angegeben. Nur das EPSP ist in Millivolt angegeben. Der Ablauf in 3D läuft in Zeitlupe und zeigt einen einzelnen Reiz; wie viele Vesikel verschmelzen, richtet sich nach der Frequenz." }
  ];
  SY.grenzen = [
    "<b>Größenverhältnisse:</b> Der synaptische Spalt ist nur etwa 20 bis 30 nm breit und damit im Verhältnis viel schmaler als hier gezeigt. Transmittermoleküle, Ionen und Proteine sind stark vergrößert und als einfache Körper dargestellt.",
    "<b>Mengen:</b> Zwölf Vesikel, zwölf Rezeptoren und fünf Enzymmoleküle stehen für sehr viel größere Zahlen. Ein einzelnes Vesikel enthält mehrere tausend Transmittermoleküle, nicht zwölf.",
    "<b>Rechenmodell:</b> Ca²⁺-Konzentration, Transmittermenge im Spalt, Anteil offener Kanäle und EPSP werden aus einfachen Gleichungen berechnet. Sie geben die Zusammenhänge richtig wieder, sind aber keine Nachbildung der echten Reaktionsgeschwindigkeiten.",
    "<b>Werte:</b> Ca²⁺, Acetylcholin und der Anteil offener Kanäle sind ohne Einheit als Anteil des höchsten Modellwerts angegeben. Nur das EPSP ist in Millivolt angegeben; seine Größe ist ein Richtwert.",
    "<b>Diffusion:</b> Die Wege der Transmittermoleküle zu Rezeptor und Enzym sind im Modell vorgegeben. In Wirklichkeit ist Diffusion eine ungerichtete Bewegung.",
    "<b>Rezeptor:</b> Rezeptor und Ionenkanal sind als ein Bauteil gezeichnet. Das trifft auf den Acetylcholinrezeptor der Muskelzelle zu, aber nicht auf alle Rezeptortypen.",
    "<b>Vereinfacht weggelassen:</b> Das Ruhepotenzial der postsynaptischen Zelle wird von den Kanälen und Pumpen aus dem Modell „Ruhepotenzial“ aufrechterhalten; diese sind hier nicht gezeichnet. Auch der K⁺-Ausstrom durch den geöffneten Rezeptorkanal fehlt.",
    "<b>Nur eine Synapse:</b> Gezeigt ist eine einzelne erregende Synapse. Hemmende Synapsen und das Zusammenwirken vieler Synapsen zeigt das Modell „Verrechnung“."
  ];
  SY.extraTitel = "Ablauf";
  SY.extraHTML = function () {
    var n = ["Aktionspotenziale erreichen das Endknöpfchen", "Ca²⁺-Kanäle öffnen sich", "Vesikel wandern zur Membran",
      "Verschmelzung und Ausschüttung", "Diffusion und Bindung an Rezeptoren", "Na⁺-Kanäle öffnen sich",
      "Das EPSP entsteht", "Ablösen und Abbau", "Wiederaufnahme und Neubildung"];
    return '<p class="kleintitel">Die neun Schritte</p><div class="liste">' +
      n.map(function (t, i) { return '<button type="button" data-schritt="' + (i + 1) + '"><i style="background:var(--tuerkis)"></i>' + (i + 1) + "  " + t + "</button>"; }).join("") +
      '</div><p class="kleintitel">Die drei Mengenbeziehungen</p>' +
      '<table class="tabelle"><tr><th>Mehr …</th><th>führt zu mehr …</th></tr>' +
      "<tr><td>Frequenz der Aktionspotenziale</td><td>Ca²⁺ im Endknöpfchen</td></tr>" +
      "<tr><td>Ca²⁺ im Endknöpfchen</td><td>ausgeschüttetem Acetylcholin</td></tr>" +
      "<tr><td>Acetylcholin im Spalt</td><td>Na⁺-Einstrom und damit EPSP</td></tr></table>" +
      '<p style="margin-top:.5rem;color:var(--text-2);font-size:.9375rem">Im Schritt „Frequenz und Dauererregung“ kannst du diese Kette selbst durchspielen.</p>';
  };
  text.sy = { schritte: SY.schritte, grenzen: SY.grenzen, extraTitel: SY.extraTitel, extraHTML: SY.extraHTML };
  if (L.kaputt) return;

  /* ---------- Rechenmodell (auch für „Stoffe“ die Grundlage) ----------
     Ein Aktionspotenzial erhöht Ca²⁺, davon hängt die Zahl verschmelzender Vesikel ab, davon die Transmittermenge … */
  const besetzt = a => a * a / (a * a + 16), einzel = ester => { /* Verlauf nach einem Reiz, in 0,5-ms-Schritten */
    const l = []; let ca = 0, ach = 0, v = -70; for (let i = 0; i <= 160; i++) { const t = i * .5; if (t === 4) ca = 1.05; if (t === 6) ach = 6; ca *= Math.exp(-.5 / 14); ach *= Math.exp(-.5 * ((ester ? .11 : 0) + .006)); const p = besetzt(ach); v += .5 * (.42 * p * (0 - v) + .5 * (-70 - v)) / 10; l.push({ t, ca, ach, p, v }); } return l; };

  L.fabrik.sy = () => {
    const { T, V, $, F, clamp, lerp, glatt, rampe, lin, spur, beschriftung } = L, S = L.synapse(), P = S.P;
    const M = Object.assign({ g: S.g, nebel: [9, 26], lbl: {}, legende: [[0xf26a0a, 'Acetylcholin (Cholin + Acetat)'], [F.ca, 'Ca²⁺'], [F.na, 'Na⁺'], [0xff8a14, 'depolarisiert']] }, text.sy), g = M.g;
    L.schweb(g, 150, [-15, 15, -9, 17, -14, 5]);
    /* Astrozytenfortsatz und Nachbaraxon geben der Synapse eine Umgebung */
    { const m = L.mat(0xe7b98d, { rau: .16, rauF: 2 }); [[V(-19, 13, -8), V(-13, 8, -7), V(-10.5, 3, -6), V(-10, -1.2, -7)], [V(19, 15, -10), V(14, 9, -8.5), V(11.5, 3.4, -7.5), V(11, -1.2, -8)]].forEach(k => L.mesh(L.schlauch(L.kurve(k), u => 1.5 - .9 * u + .35 * Math.sin(u * 9), 50, 20), m, g, 'Astrozyt|Gliazelle. Ihre Fortsätze umhüllen die Synapse und halten die Umgebung konstant.')); }

    /* Ablauf je Schritt: Abschnitt [von, bis] auf der Zeitachse p, Dauer in Sekunden, Kamera (Anfang … Ende) */
    const ABL = [null, [0, 1, 6], [1, 2, 6.5], [2, 2.78, 6.5], [2.55, 4, 7.5], [4, 5.42, 7.5], [5, 6, 7], [5.9, 6.9, 6.5], [6.95, 8, 9], [8, 9, 9], [0, 9, 26]];
    const KAM = [
      [[0, 1.6, 0, 16.5, 17, -16, 8]], [[0, 12.4, 0, 6.4, 7.4, -12, 4], [0, 8.6, 0, 9, 10, -4, 4], [0, 3.4, 0, 14, 9.8, 4, 6]],
      [[0, .6, 0, 9.4, 4.8, -10, 4], [0, .4, 0, 7.6, 3.7, 0, 3], [0, .9, 0, 7.2, 3.8, 7, 3]], [[0, 1.6, 0, 9, 5.2, 9, 5], [0, 1.0, 0, 5.4, 2.9, 4, 4], [0, .95, 0, 3.9, 2.6, 0, 4]],
      [[0, .9, 0, 4.6, 2.8, 2, 3], [0, .4, 0, 5.4, 3.2, -8, 0], [0, -.3, .2, 7, 3.9, 4, 2]], [[0, -.8, .3, 8, 4.1, 9, 5], [0, -1.5, .5, 8, 3.9, -6, 9], [1, -1.8, .9, 5.4, 3, -8, 11]],
      [[1.1, -1.9, .9, 5.4, 3, -9, 11], [1.4, -2.25, .9, 4.3, 3, 4, 9], [.7, -3, .9, 8.4, 5.2, 9, 9]], [[0, -3, .5, 10, 5.6, 8, 11], [0, -3.6, .5, 17, 8.4, 0, 11], [0, -4, .5, 23, 10, -10, 13]],
      [[0, -1.7, .6, 6.6, 3.6, -7, 10], [0, -1.75, .6, 4.8, 2.9, 5, 9], [0, -1.7, .6, 8.2, 4.4, 9, 8]], [[-1.2, .3, 0, 13, 6.6, 9, 6], [0, 1.5, 0, 14, 7.4, 0, 5], [0, 2.4, 0, 14, 7.8, -9, 6]],
      [[0, .4, 0, 16.5, 12.4, -10, 7]]
    ];
    let u = 0, p = -1, ester = true, freq = 20, serie = true, kurveE = einzel(true), stark = 3; const X = { ca: 0, ach: 0, v: -70, t: 0, naechst: 2, buf: [], nx: 0, warte: -1 };
    M.blick = i => { const b = KAM[i], n = b.length - 1; if (!n) return b[0]; const x = clamp(u / .92, 0, 1) * n, j = Math.min(n - 1, Math.floor(x)), w = glatt(x - j); return b[j].map((v, k) => lerp(v, b[j + 1][k], w)); };

    /* Beschriftungen: Schritte und Zeitfenster (p), in denen sie gebraucht werden */
    const mt = new T.Matrix4(), aus = (m, i) => { m.getMatrixAt(i, mt); return V(0, 0, 0).setFromMatrixPosition(mt); }, erste = S.ach.filter(a => a.e === 2).sort((a, b) => a.tE - b.tE)[0].i, LB = [];
    const lb = (id, t, pos, info, d, wann, an) => { const q = M.lbl['b' + LB.length] = beschriftung(id, t, pos, info, { d, zone: an }); LB.push({ q, wann }); return q; };
    const I = { ach: 'Transmitter dieser Synapse. Das Molekül besteht aus Cholin (orange) und einem Acetat-Rest (gelb).', rez: 'Bindet Acetylcholin. Dadurch öffnet sich der Na⁺-Ionenkanal: ein ligandengesteuerter Kanal aus fünf Untereinheiten.', est: 'Enzym im synaptischen Spalt. Es spaltet Acetylcholin in ein Acetat-Ion und ein Cholin-Molekül und verhindert so eine Dauererregung.', ca: 'Öffnet, wenn das Aktionspotenzial das Endknöpfchen erreicht, und lässt Ca²⁺-Ionen einströmen.', ves: 'Bläschen aus Membran, gefüllt mit dem Transmitter Acetylcholin.' };
    lb('syPra', 'präsynaptische Zelle (Endknöpfchen)', () => V(-5.5, 4.4, 0), 'Verdicktes Ende des Axons der vorgeschalteten Nervenzelle. Hier wird der Transmitter gespeichert und freigesetzt.', [-40, -70], { 0: 1, 1: [.7, 1], 10: 1 });
    lb('syAxon', 'Axon', () => V(-P.RA, 10.5, 0), 'Leitet Aktionspotenziale vom Axonhügel bis zum Endknöpfchen.', [-80, -10], { 0: 1 });
    lb('sySpalt', 'synaptischer Spalt', () => V(5, -1.25, .4), 'Schmaler Zwischenraum zwischen beiden Zellen. Der Transmitter diffundiert hindurch.', [96, 0], { 0: 1, 4: [3.3, 4], 10: 1 });
    lb('syPost', 'postsynaptische Zelle', () => V(3.4, -5.4, 1), 'Nachgeschaltete Zelle. Das kann eine Nervenzelle, eine Muskelzelle oder eine Drüsenzelle sein. Hier ist es eine Nervenzelle.', [30, 44], { 0: 1, 7: [6, 6.3], 10: 1 });
    lb('syVes', 'Vesikel mit Transmitter', () => S.freiG[5].position, I.ves, [96, -40], { 0: 1, 3: [2, 2.3] });
    lb('syMito', 'Mitochondrium', () => S.mito.position, 'Liefert ATP und Acetyl-CoA. Beides wird für neuen Transmitter gebraucht.', [92, -30], { 0: 1, 9: [8.4, 8.7] });
    lb('syAP', 'Aktionspotenzial', () => { const w = S.uPre.uW.value, q = S.aussen.find(q => q.s >= w) || S.aussen[S.aussen.length - 1]; return V(q.x, q.y, 0); }, 'Kurze Umladung der Membran. Es wandert bis in das Endknöpfchen.', [90, -34], { 1: [.02, .8] }, 1);
    lb('syNaK', 'Na⁺-Kanal öffnet', () => S.naAx[2].position, 'Spannungsgesteuerter Kanal des Axons. Er öffnet, sobald die Depolarisation ihn erreicht.', [-92, 22], { 1: [.02, .5] });
    lb('syCaK', 'spannungsgesteuerter Ca²⁺-Kanal', () => V(P.CAX[2] + .3, 0, .2), I.ca, [70, 56], { 2: [1, 1.6] });
    lb('syCa', 'Ca²⁺ strömt ein', () => S.caI[6].s.position, 'Calcium-Ionen sind außen viel häufiger als innen und strömen deshalb durch den offenen Kanal in das Endknöpfchen.', [-92, -34], { 2: [1.28, 1.74] }, 1);
    lb('syVes2', 'Vesikel', () => S.andock[1].c, I.ves, [0, -84], { 2: [1.5, 2], 3: [2.3, 2.78] });
    lb('sySen', 'Ca²⁺-Sensor', () => S.sensor[1].position, 'Protein am Vesikel. Bindet es Ca²⁺, gibt es den Start für das Andocken und Verschmelzen.', [100, 14], { 3: [2.02, 2.34] });
    lb('sySna', 'Haltefäden (SNARE-Proteine)', () => V(.85, P.TH + .35, .3), 'Ein Strang sitzt am Vesikel, einer an der Membran. Sie verdrillen sich und ziehen beide zusammen.', [100, -46], { 3: [2.3, 2.78], 4: [2.55, 2.66] }, 1);
    lb('syPraM', 'präsynaptische Membran', () => V(-1.6, .05, 0), 'Membran des Endknöpfchens, die dem synaptischen Spalt zugewandt ist.', [-50, 52], { 3: [2.1, 2.78] });
    lb('syOeff', 'Öffnung entsteht', () => V(.1, .1, 0), 'Vesikelmembran und Zellmembran verschmelzen. Der Transmitter kann austreten.', [84, 60], { 4: [2.7, 3.15] }, 1);
    lb('syAch', 'Acetylcholin', () => aus(S.mCh, S.NM + 3), I.ach, [96, 26], { 4: [3.05, 4], 5: [4.02, 4.8] }, 1);
    lb('syTeil', 'Vesikel wird Teil der Membran', () => V(-P.VX[2] + .7, .6, 0), 'Die Vesikelmembran geht in die Zellmembran über. Später wird sie wieder eingestülpt und neu befüllt.', [-20, -70], { 4: [3.3, 4] });
    lb('syRez', 'Rezeptor mit Na⁺-Ionenkanal', () => V(P.RX[1], P.YR + .4, P.ZP), I.rez, [-90, 56], { 0: 1, 5: [4.3, 5.42], 10: 1 });
    lb('syPostM', 'postsynaptische Membran', () => V(3, P.YP, P.ZP), 'Membran der nachgeschalteten Zelle mit den Rezeptoren.', [80, 60], { 5: [4.1, 4.9], 7: [6.05, 6.9] });
    lb('syBind', 'Acetylcholin gebunden', () => S.stelle(S.rez[2], 1), 'Zwei Moleküle müssen binden, damit der Kanal öffnet.', [92, -34], { 5: [5.2, 5.42], 6: [5.24, 5.75] }, 1);
    lb('syNa', 'Na⁺ strömt ein', () => V(P.RX[2], P.YR - .75, P.ZP + .3), 'Außen gibt es viel mehr Na⁺ als innen, und das Innere ist negativ geladen. Beides treibt Na⁺ in die Zelle.', [-96, 34], { 6: [5.5, 6] }, 1);
    lb('syKan', 'ligandengesteuerter Kanal', () => V(P.RX[2] - .4, P.YR + .1, P.ZP), I.rez, [-100, -52], { 6: [5, 5.5] });
    lb('syEpsp', 'EPSP', () => V(0, P.YP - .5, P.ZP), 'Erregendes postsynaptisches Potenzial: Die Membran ist hier depolarisiert (orange). Mit der Entfernung wird die Depolarisation schwächer.', [0, 76], { 7: [6.05, 6.9] }, 1);
    lb('syWeg', 'wird schwächer', () => V(8.5, P.YP - .2, P.ZP), 'Die Depolarisation breitet sich passiv aus und nimmt dabei ab.', [20, -60], { 7: [6.4, 6.9] });
    lb('syEst', 'Acetylcholinesterase', () => V(0, P.YE - .2, P.ZE + .4), I.est, [30, 76], { 0: 1, 8: [6.95, 7.7] });
    lb('syChol', 'Cholin', () => aus(S.mCh, erste), 'Spaltprodukt. Es wird in das Endknöpfchen zurückgeholt.', [-84, -52], { 8: [7.3, 7.56] }, 1);
    lb('syAcet', 'Acetat', () => aus(S.mAc, erste), 'Spaltprodukt. Der kleinere, gelbe Teil des Acetylcholins.', [86, -52], { 8: [7.3, 7.52] }, 1);
    lb('syZu', 'Kanal schließt', () => V(P.RX[2], P.YR + .3, P.ZP), 'Löst sich Acetylcholin ab, schließt der Na⁺-Kanal.', [92, -44], { 8: [7.66, 8] });
    lb('syTr', 'Cholin-Transporter', () => V(S.trP[0].x, S.trP[0].y, .2), 'Holt Cholin aus dem Spalt zurück in das Endknöpfchen.', [-50, 62], { 9: [8, 8.42] }, 1);
    lb('syNeu', 'neues Acetylcholin', () => V(-3, 2.1, .3), 'Aus Cholin und Acetyl-CoA entsteht wieder Acetylcholin.', [-74, -54], { 9: [8.5, 8.74] }, 1);
    lb('syVoll', 'Vesikel wird gefüllt', () => S.andock[1].c, I.ves, [20, -92], { 9: [8.72, 9] }, 1);
    lb('syPu', 'Ca²⁺-Pumpe', () => V(S.puP[1].x, S.puP[1].y, .2), 'Befördert Ca²⁺ unter ATP-Verbrauch wieder hinaus.', [64, -44], { 9: [8.68, 9] });

    const nullen = () => { Object.assign(X, { ca: 0, ach: 0, v: -70, t: 0, naechst: 2, buf: [], nx: 0, warte: -1, off: 0 }); };
    const reiz = () => { X.ca = Math.min(1.6, X.ca + .45); const c = X.ca ** 4; X.warte = 2; X.n = clamp(Math.round(6 * c / (c + .1296)), 1, 6); };
    const anzeigen = () => { $('syFreq').value = freq; $('syFreqAus').textContent = freq + ' /s'; $('sySerie').setAttribute('aria-pressed', serie ? 'true' : 'false'); $('syEster').setAttribute('aria-pressed', ester ? 'true' : 'false'); $('syEster').textContent = ester ? 'Acetylcholinesterase an' : 'Acetylcholinesterase aus'; };
    M.betreten = i => {
      const s = M.schritte[i], an = s.steuer || [], w = s.werte || ''; u = 0; ester = true; freq = 20; serie = true; kurveE = einzel(true); nullen(); L.legende(M.legende);
      $('syFreqBox').hidden = !an.includes('frequenz'); $('sySerie').hidden = !an.includes('serie'); $('syEster').hidden = !an.includes('ester'); $('syEinzel').hidden = !an.includes('einzel');
      ['syCaW', 'syAchW', 'syOffenW', 'syEpspW'].forEach((id, j) => { $(id).hidden = !(w === 'alle' || (w === 'ca' && j === 0) || (w === 'ach' && j <= 1) || (w === 'offen' && j === 2) || (w === 'epsp' && j >= 2)); });
      anzeigen();
    };
    const zeitVon = p => spur(p, [[0, 0], [1, 3.6], [1.6, 4.2], [3, 5.4], [3.5, 6.1], [5.4, 6.8], [6, 8.5], [6.9, 13], [7.6, 26], [8, 38], [9, 78]]);
    M.tick = (dt, t) => {
      const i = L.schritt, s = M.schritte[i], a = ABL[i]; let w;
      if (!a) { p = -1; w = { ca: 0, ach: 0, p: 0, v: -70, t: 0 }; }
      else {
        u += dt / a[2]; if (u > 1 + 1.3 / a[2]) u = 0; p = lerp(a[0], a[1], clamp(u, 0, 1)); if (p >= 9) p = 8.9999;
        if (s.echt) { /* fortlaufende Reizung */
          let dm = Math.min(dt * 1000 / 12, 4); while (dm > 0) { const d = Math.min(dm, .5); dm -= d; X.t += d; if (serie && X.t >= X.naechst) { reiz(); X.naechst += 1000 / freq; if (X.naechst < X.t) X.naechst = X.t + 1000 / freq; } if (X.warte > 0) { X.warte -= d; if (X.warte <= 0) X.ach = Math.min(16, X.ach + 2 * X.n); } X.ca *= Math.exp(-d / 14); X.ach *= Math.exp(-d * ((ester ? .11 : 0) + .006)); X.p = besetzt(X.ach); X.v = clamp(X.v + d * (.42 * X.p * (0 - X.v) + .5 * (-70 - X.v)) / 10, -75, 5); if (X.t >= X.nx) { X.buf.push({ t: X.t, v: X.v, ach: X.ach }); X.nx = X.t + .5; } } while (X.buf.length && X.buf[0].t < X.t - 220) X.buf.shift(); w = X;
          stark = lerp(stark, clamp(.6 + X.ca / .45, 1, 3), .02);
        } else { const z = zeitVon(p); w = kurveE[Math.min(kurveE.length - 1, Math.round(z * 2))]; stark = 3; }
      }
      const pegel = clamp((w.v + 70) / 26, 0, 1), dauer = !ester;
      S.zeige(p, { st: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', ester ? 'ok' : 'aus', 'ok'], E: ester ? 1 : 0, R: 1, pegel, dauer, feuert: false, menge: s.echt ? Math.round(stark) : 3, stau: s.echt && !ester ? 12 : 0, ionen: 4 }, t);
      LB.forEach(({ q, wann }) => { const z = wann[i]; q.sichtbar = !!z && (z === 1 || (p >= z[0] && p <= z[1])); });
      $('syCaAnz').textContent = Math.round(clamp(w.ca / 1.6, 0, 1) * 100) + ' %'; $('syAchAnz').textContent = Math.round(Math.min(1, w.ach / 10) * 100) + ' %'; $('syOffenAnz').textContent = Math.round((w.p || 0) * 100) + ' %'; $('syEpspAnz').textContent = '+' + Math.max(0, w.v + 70).toFixed(1).replace('.', ',') + ' mV'; $('syVAnz').textContent = L.mV(w.v);
      M.w = w; M.malen();
    };
    const fl = L.flaeche('syOszi');
    M.malen = () => {
      const f = fl.neu(); if (!f || !M.w) return; const { x, w, h } = f, s = M.schritte[L.schritt], l = 32, r = 4, o = 5, b = 14, echt = s.echt, breit = echt ? 220 : 80, t1 = echt ? Math.max(breit, X.t) : breit, t0 = t1 - breit, XX = t => l + (t - t0) / breit * (w - l - r), oben = echt ? 0 : -42, Y = v => o + (oben - v) / (echt ? 80 : 34) * (h - o - b), d = echt ? X.buf : kurveE;
      x.font = '600 10px ' + L.css('--schrift'); [[-50, '−50', '--schwelle'], [-70, '−70', '--linie-stark']].forEach(([v, n, c]) => { x.strokeStyle = L.css(c); x.lineWidth = 1; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(l, Y(v)); x.lineTo(w - r, Y(v)); x.stroke(); x.fillStyle = L.css(v === -50 ? c : '--text-2'); x.fillText(n, 2, Y(v) + 3.5); }); x.setLineDash([]); x.fillStyle = L.css('--text-2'); x.fillText('mV', 2, o + 8); x.fillText('ms', w - r - 14, h - 3);
      const st = echt ? 50 : 20; for (let t = Math.ceil(t0 / st) * st; t <= t1; t += st) if (XX(t) < w - r - 20) x.fillText(String(Math.round(t)), XX(t) - (t ? 6 : 0), h - 3);
      if (d.length < 2) return; const bis = echt ? d.length : (M.w.t * 2 | 0) + 1, linie = (n, von = 0) => { x.beginPath(); for (let i = von; i < n; i++) x[i > von ? 'lineTo' : 'moveTo'](XX(d[i].t), Y(d[i].v)); x.stroke(); };
      x.fillStyle = L.css('--akzent-hell'); x.beginPath(); x.moveTo(XX(d[0].t), h - b); d.forEach(q => x.lineTo(XX(q.t), h - b - clamp(q.ach / 10, 0, 1) * (h - o - b) * .5)); x.lineTo(XX(d[d.length - 1].t), h - b); x.closePath(); x.fill();
      x.strokeStyle = L.css('--signal-rot'); if (!echt) { x.lineWidth = 1.2; x.globalAlpha = .35; linie(d.length); x.globalAlpha = 1; } x.lineWidth = 2.2; linie(bis); if (!echt) { x.fillStyle = L.css('--signal-rot'); x.beginPath(); x.arc(XX(M.w.t), Y(M.w.v), 3.4, 0, 7); x.fill(); }
    };
    $('syFreq').addEventListener('input', function () { freq = +this.value; anzeigen(); });
    $('sySerie').addEventListener('click', () => { serie = !serie; X.naechst = X.t + 2; anzeigen(); });
    $('syEster').addEventListener('click', () => { ester = !ester; kurveE = einzel(ester); anzeigen(); });
    $('syEinzel').addEventListener('click', () => { serie = false; reiz(); u = 0; anzeigen(); });
    return M;
  };
})(window.Labor);
