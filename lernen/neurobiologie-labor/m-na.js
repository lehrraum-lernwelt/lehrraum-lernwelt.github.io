/* Modell „Stoffe“: Gifte, Drogen und Gegenmittel an den acht Wirkorten einer Synapse */
(L => {
  const text = L.texte = L.texte || {}, NA = {};
  var NA_STOFFE = [
    { id: "kein", name: "ohne Stoff", teil: "A", ort: 0, trans: "Acetylcholin", hemm: false, mod: {},
      wirkung: "Die Synapse arbeitet normal.", folge: "Die Zielzelle wird normal erregt.", gegen: [] },
    { id: "curare", name: "Curare", teil: "A", ort: 6, trans: "Acetylcholin", hemm: false,
      mod: { rezBlock: 6, kompetitiv: true },
      wirkung: "Curare blockiert die Rezeptoren für Acetylcholin der postsynaptischen Membran, ohne die Ionenkanäle zu öffnen. Es handelt sich um eine kompetitive Hemmung: Transmitter und Gift konkurrieren um dieselbe Bindungsstelle.",
      folge: "Schlaffe Lähmung der Skelettmuskulatur. Der Tod tritt durch Atemlähmung ein. Natürlich kommt Curare in Pflanzenextrakten vor, die von südamerikanischen Ureinwohnern als Pfeilgift verwendet wurden; giftig ist es nur bei Injektion.",
      gegen: [{ id: "neostigmin", name: "Neostigmin", mod: { esterase: 0.015 },
        wirkung: "hemmt die Acetylcholinesterase",
        folge: "Der Transmitter wird nicht mehr abgebaut und häuft sich im Spalt an. Weil die Hemmung kompetitiv ist, verdrängt er Curare von den Rezeptoren: Die Lähmung geht zurück." }] },
    { id: "botox", name: "Botulinumtoxin", teil: "A", ort: 5, trans: "Acetylcholin", hemm: false,
      mod: { freisetzung: 0 },
      wirkung: "Botulinumtoxin verhindert die Verschmelzung der Vesikel mit der präsynaptischen Membran, indem das Toxin ein Protein spaltet, das für die Verschmelzung nötig ist.",
      folge: "Schlaffe Lähmung. Es wird unter anaeroben Bedingungen vom Bakterium Clostridium botulinum gebildet, etwa in verdorbenen Konserven. In der Medizin wird es bei spastischen Lähmungen eingesetzt, in der Kosmetik zur Faltenglättung.",
      gegen: [{ id: "antitoxin", name: "Antitoxin", mod: { freisetzung: 0 },
        wirkung: "bindet Toxin, das noch frei im Blut ist",
        folge: "Nur noch nicht aufgenommenes Toxin wird unschädlich gemacht. Die bereits gespaltenen Proteine müssen von der Zelle neu gebildet werden. Die Lähmung bleibt deshalb wochenlang bestehen; bis dahin ist Beatmung nötig." }] },
    { id: "witwe", name: "Gift der Schwarzen Witwe", teil: "A", ort: 5, trans: "Acetylcholin", hemm: false,
      mod: { freisetzung: 6.0, erschoepfung: true },
      wirkung: "Das Gift bewirkt eine schlagartige Ausschüttung der Vesikel an den Synapsen zwischen Nerven- und Muskelzellen.",
      folge: "Zunächst Dauererregung mit heftigen Krämpfen und Schmerzen, später Erschöpfung der Vesikelvorräte. Die Symptome halten unbehandelt 12 bis 24 Stunden an.",
      gegen: [{ id: "antiserum", name: "Antiserum", mod: {},
        wirkung: "bindet das Gift",
        folge: "Die Ausschüttung normalisiert sich, die Vesikelvorräte füllen sich wieder auf." }] },
    { id: "e605", name: "Organophosphat (z. B. E 605)", teil: "A", ort: 7, trans: "Acetylcholin", hemm: false,
      mod: { esterase: 0.02 },
      wirkung: "Organophosphate hemmen die Acetylcholinesterase dauerhaft. Der Transmitter wird im Spalt nicht mehr abgebaut.",
      folge: "Dauererregung: zunächst Krämpfe, dann Lähmung, auch der Atemmuskulatur.",
      gegen: [{ id: "oxim", name: "Oxim", mod: { esterase: 0.95 },
        wirkung: "löst das Gift wieder vom Enzym ab",
        folge: "Das Enzym arbeitet wieder, der Transmitter wird abgebaut. Das gelingt aber nur bei früher Gabe: Später ist die Bindung gealtert und nicht mehr lösbar." },
      { id: "atropin", name: "Atropin", mod: { esterase: 0.02 },
        wirkung: "blockiert eine andere Art von Acetylcholinrezeptoren",
        folge: "An der motorischen Endplatte sitzen andere Rezeptoren. Dort wirkt Atropin nicht: Die Lähmung der Skelettmuskulatur bleibt bestehen. Atropin hilft nur gegen die Wirkung an anderen Organen." }] },
    { id: "ttx", name: "Tetrodotoxin (Kugelfisch)", teil: "A", ort: 1, trans: "Acetylcholin", hemm: false,
      mod: { ap: 0 },
      wirkung: "Tetrodotoxin blockiert die spannungsgesteuerten Na⁺-Kanäle. Ein Aktionspotenzial kann gar nicht erst entstehen.",
      folge: "Lähmung bei vollem Bewusstsein. Ein Gegengift gibt es nicht; es bleibt nur die Beatmung, bis das Gift abgebaut ist.",
      gegen: [] },
    { id: "cono", name: "Conotoxine (Kegelschnecke)", teil: "A", ort: 2, trans: "Acetylcholin", hemm: false,
      mod: { caBlock: 0.95 },
      wirkung: "Kegelschnecken injizieren mit einem harpunenähnlichen Zahn einen Giftcocktail aus bis zu 100 verschiedenen Giften. Ein Teil davon blockiert die Ca²⁺-Kanäle der präsynaptischen Membran, andere wirken an den Na⁺- und K⁺-Kanälen des Axons.",
      folge: "Die Beute wird bewegungsunfähig und wird gefressen. Einige Conotoxine werden als Schmerzmittel untersucht, da sie Morphium ersetzen könnten.",
      gegen: [] },
    { id: "nikotin", name: "Nikotin", teil: "B", ort: 6, trans: "Acetylcholin", hemm: false,
      mod: { agonist: 0.55 },
      wirkung: "Nikotin bindet wie der Transmitter selbst an den Acetylcholinrezeptor und öffnet dessen Ionenkanal. Anders als Acetylcholin wird es aber nicht von der Acetylcholinesterase abgebaut.",
      folge: "Anhaltende Erregung der betroffenen Zellen. Im Belohnungssystem des Gehirns führt das langfristig zur Abhängigkeit.",
      gegen: [] },
    { id: "kokain", name: "Kokain", teil: "B", ort: 8, trans: "Dopamin", hemm: false,
      mod: { wiederaufnahme: 0.06 },
      wirkung: "Kokain blockiert die Wiederaufnahme von Dopamin in die präsynaptische Zelle.",
      folge: "Dopamin bleibt im Spalt und aktiviert die Rezeptoren dauerhaft. Es entstehen starke Abhängigkeit und Schäden an Herz und Gehirn.",
      gegen: [] },
    { id: "amphetamin", name: "Amphetamin", teil: "B", ort: 5, trans: "Dopamin", hemm: false,
      mod: { freisetzung: 2.2, wiederaufnahme: 0.15 },
      wirkung: "Amphetamin setzt Dopamin zusätzlich frei und blockiert gleichzeitig seine Wiederaufnahme.",
      folge: "Sehr starke Daueraktivierung. Nach dem Abklingen sind die Vorräte erschöpft; es folgen Erschöpfung und depressive Verstimmung. Hohes Abhängigkeitspotenzial.",
      gegen: [] },
    { id: "opioid", name: "Opioide (z. B. Heroin)", teil: "B", ort: 6, trans: "Opioid-Transmitter", hemm: true,
      mod: { agonist: 0.65 },
      wirkung: "Opioide aktivieren Opioid-Rezeptoren. Diese wirken hemmend: Die nachgeschaltete Zelle wird schwerer erregbar.",
      folge: "Schmerzlinderung und starke Dämpfung. Bei Überdosierung versagt die Atemsteuerung im Hirnstamm. Sehr hohes Abhängigkeitspotenzial.",
      gegen: [{ id: "naloxon", name: "Naloxon", mod: {},
        wirkung: "verdrängt das Opioid vom Rezeptor",
        folge: "Die Atmung setzt binnen Minuten wieder ein. Naloxon wirkt aber kürzer als viele Opioide: Die Atemdepression kann zurückkehren, deshalb ist ärztliche Überwachung nötig." }] },
    { id: "alkohol", name: "Alkohol", teil: "B", ort: 6, trans: "GABA", hemm: true,
      mod: { verstaerker: 2.0 },
      wirkung: "Alkohol verstärkt die Wirkung des hemmenden Transmitters GABA und schwächt gleichzeitig die des erregenden Transmitters Glutamat.",
      folge: "Dämpfung von Wahrnehmung, Reaktion und Koordination. Bei hoher Menge versagt die Atemsteuerung. Langfristig Abhängigkeit und Organschäden.",
      gegen: [] },
    { id: "benzo", name: "Benzodiazepine", teil: "B", ort: 6, trans: "GABA", hemm: true,
      mod: { verstaerker: 2.1 },
      wirkung: "Benzodiazepine verstärken die Wirkung von GABA: Die Cl⁻-Kanäle öffnen häufiger, wenn GABA bindet.",
      folge: "Angstlösung und Dämpfung. Als Medikament wirksam, bei längerer Einnahme entsteht jedoch Abhängigkeit.",
      gegen: [{ id: "flumazenil", name: "Flumazenil", mod: {},
        wirkung: "verdrängt Benzodiazepine vom Bindungsort",
        folge: "Die Dämpfung lässt nach. Flumazenil wirkt aber kürzer, sodass die Dämpfung zurückkehren kann. Bei Gewöhnung an Benzodiazepine können Krampfanfälle ausgelöst werden." }] }
  ];
  NA.schritte = [
    { phase: "Überblick", titel: "Jeder Schritt kann beeinflusst werden", k: [0, 2.6, 0, 18, 18.5, -10, 6], stoff: "kein",
      lbl: "w1 w2 w3 w4 w5 w6 w7 w8",
      text: "<p>Stoffe, die an Nervenzellen wirken, heißen <b>neuroaktive Stoffe</b>. Dazu gehören Gifte, Medikamente und Drogen.</p><p><b>Jeder einzelne Schritt der Informationsübertragung an der Synapse kann durch solche Stoffe beeinflusst werden.</b> Die acht Wirkorte sind hier nummeriert. Tippe eine Nummer an: Die Kamera fährt hin und erklärt sie.</p><p>In den nächsten Schritten siehst du für jeden Stoff, wo er angreift, was mit der Übertragung geschieht und welche Folgen das hat.</p>",
      hinweis: "Gezeigt ist zuerst eine motorische Endplatte mit Acetylcholin. Bei Drogen und Medikamenten wechselt das Modell zu einer Synapse im Gehirn." },
    { phase: "Gifte", titel: "Wirkort Rezeptor: Curare", k: [0, 0, 0, 14, 10, 0, 6], stoff: "curare",
      lbl: "w6 post", steuer: 1,
      text: "<p><b>Curare</b> blockiert die Rezeptoren der postsynaptischen Membran, ohne die Ionenkanäle zu öffnen. Der Transmitter findet keine freie Bindungsstelle mehr.</p><p>Weil Transmitter und Gift um dieselbe Stelle konkurrieren, spricht man von einer <b>kompetitiven Hemmung</b>. Genau das macht sich das Gegenmittel zunutze: Wähle unten <b>Neostigmin</b> und beobachte, was mit der Transmittermenge im Spalt und mit dem Potenzial geschieht.</p>",
      hinweis: "Rot: Curare auf den Bindungsstellen. Türkisgrün: Neostigmin im Enzym. Wie viele Rezeptoren frei bleiben, hängt vom Verhältnis zwischen Gift und Transmitter ab." },
    { phase: "Gifte", titel: "Wirkort Freisetzung: zwei Gegensätze", k: [0, 0, 0, 14, 10, 0, 6], stoff: "botox",
      lbl: "w5 w4 post", steuer: 1,
      text: "<p>Am selben Wirkort können Stoffe <b>entgegengesetzt</b> wirken.</p><p><b>Botulinumtoxin</b> verhindert die Verschmelzung der Vesikel: Es wird gar kein Transmitter mehr freigesetzt, die Folge ist eine schlaffe Lähmung.</p><p>Das <b>Gift der Schwarzen Witwe</b> bewirkt das Gegenteil: eine schlagartige Ausschüttung sehr vieler Vesikel. Die Folge sind Krämpfe. Wähle beide Stoffe nacheinander aus und vergleiche.</p>",
      hinweis: "Achte auf die Haltefäden zwischen Vesikel und Membran: Botulinumtoxin zerschneidet sie. Es ist eines der stärksten bekannten Gifte. Als Botox wird es stark verdünnt in Muskeln gespritzt." },
    { phase: "Gifte", titel: "Wirkort Enzym: Dauererregung", k: [0, 0, 0, 14, 10, 0, 6], stoff: "e605",
      lbl: "w7 w6 post", steuer: 1,
      text: "<p><b>Organophosphate</b> wie E 605 hemmen die Acetylcholinesterase dauerhaft. Der Transmitter wird nicht mehr abgebaut und häuft sich im Spalt an.</p><p>Die Folge ist eine <b>Dauererregung</b>: erst Krämpfe, dann Lähmung. Vergleiche die beiden Gegenmittel: <b>Oxim</b> löst das Gift vom Enzym, <b>Atropin</b> dagegen wirkt an der motorischen Endplatte gar nicht.</p>",
      hinweis: "Dass ein Gegenmittel am falschen Ort wirkt, ist hier der entscheidende Punkt: Es muss an den Synapsen wirken, die gestört sind." },
    { phase: "Gifte", titel: "Wirkort Ionenkanäle: kein Signal", k: [0, 0, 0, 14, 10, 0, 6], stoff: "ttx",
      lbl: "w1 w2", steuer: 1,
      text: "<p>Manche Gifte greifen schon vor der Synapse an.</p><p><b>Tetrodotoxin</b> aus dem Kugelfisch blockiert die spannungsgesteuerten Na⁺-Kanäle: Es entsteht gar kein Aktionspotenzial mehr. Ein Gegengift gibt es nicht.</p><p>Die <b>Conotoxine</b> der Kegelschnecke blockieren unter anderem die Ca²⁺-Kanäle der präsynaptischen Membran, sodass trotz Aktionspotenzial kein Transmitter freigesetzt wird. Wähle beide aus und achte darauf, wo die Kette jeweils unterbrochen wird.</p>",
      hinweis: "Wird die Kette weit vorn unterbrochen, nützt kein Eingriff weiter hinten mehr. Deshalb gibt es für diese Gifte keine Gegenmittel." },
    { phase: "Drogen", titel: "Drogen und Medikamente im Gehirn", k: [0, 0, 0, 14, 10, 0, 6], stoff: "kokain",
      lbl: "w6 w8 w5 post", steuer: 1,
      text: "<p>Dieselben acht Wirkorte gibt es auch an Synapsen im Gehirn. Dort arbeiten andere Transmitter, zum Beispiel <b>Dopamin</b> oder <b>GABA</b>.</p><ol><li><b>Kokain</b> und <b>Amphetamin</b> greifen an der Wiederaufnahme und der Freisetzung von Dopamin an.</li><li><b>Nikotin</b> bindet selbst an den Acetylcholinrezeptor. Die Acetylcholinesterase baut es nicht ab.</li><li><b>Opioide</b>, <b>Alkohol</b> und <b>Benzodiazepine</b> verstärken die Hemmung: Die nachgeschaltete Zelle wird schwerer erregbar.</li></ol><p>Wähle die Stoffe nacheinander aus. Die Angabe unter dem Modell nennt jeweils den Transmitter und die Folgen.</p>",
      hinweis: "Alle diese Stoffe können abhängig machen. Das Modell zeigt nur den Wirkort an der Synapse; Dosis, Konsum und Suchtentstehung sind nicht Gegenstand des Modells." },
    { phase: "Experiment", titel: "Stoffe und Gegenmittel erproben", k: [0, 0, 0, 14, 10, 0, 6], stoff: "kein",
      lbl: "w5 w6 w7 post", steuer: 1,
      text: "<p>Jetzt kannst du alle Stoffe und ihre Gegenmittel frei kombinieren. Gehe dabei systematisch vor:</p><ol><li>Welcher der acht Wirkorte ist betroffen?</li><li>Wird die Übertragung geschwächt oder verstärkt?</li><li>Welche Folge hat das für die Zielzelle?</li><li>Setzt das Gegenmittel am selben Wirkort an? Wenn nicht: Warum hilft es trotzdem oder warum nicht?</li></ol><p>Entwirf für jeden Stoff eine begründete Hypothese, bevor du ihn auswählst.</p>",
      hinweis: "Alle Gegenmittel werden nur ärztlich gegeben. Das Modell macht keine Angaben zu Mengen oder Dosierungen." }
  ];
  NA.grenzen = [
    "<b>Ionen und Synapsentyp:</b> Die Ionenart richtet sich nach dem jeweiligen Transmittersystem: Alkohol und Benzodiazepine wirken an GABA-Rezeptoren (Cl⁻-Einstrom), Opioide über K⁺-Kanäle (K⁺-Ausstrom), die übrigen Stoffe an der cholinergen Synapse (Na⁺-Einstrom). In Wirklichkeit greifen diese Stoffe an verschiedenen Synapsen an, nicht an ein und derselben.",
    "<b>Zwei Synapsen für alle Stoffe:</b> Bei den Giften siehst du eine motorische Endplatte mit Acetylcholin, bei Drogen und Medikamenten eine Synapse im Gehirn. Dort sehen die Transmitter im Modell alle gleich aus. Die Wirkorte sind bei allen chemischen Synapsen dieselben; Rezeptoren und Transmitter unterscheiden sich.",
    "<b>Keine Mengenangaben:</b> Das Modell nennt bewusst keine Dosen, Mengen oder tödlichen Grenzwerte. Die Stärke der Wirkung ist als fester Modellwert hinterlegt, nicht aus einer Dosis berechnet.",
    "<b>Rechenmodell:</b> Transmittermenge, Rezeptorbelegung und Potenzial werden aus denselben einfachen Gleichungen berechnet wie im Modell „Synapse“. Jeder Stoff ändert darin einen oder zwei Faktoren.",
    "<b>Zeitlicher Verlauf:</b> Im Modell wirkt ein Stoff sofort und vollständig. In Wirklichkeit hängt die Wirkung davon ab, wie schnell er den Wirkort erreicht und wie lange er dort bleibt. Dass Naloxon und Flumazenil kürzer wirken als die Stoffe, die sie verdrängen, steht deshalb nur im Text und ist nicht gerechnet.",
    "<b>Hemmende Synapsen:</b> Bei Opioiden, Alkohol und Benzodiazepinen ist die dargestellte Synapse als hemmende zu lesen. Opioid- und Dopamin-Rezeptoren sind in Wirklichkeit keine Kanäle. Sie wirken über Zwischenschritte auf Ionenkanäle. Das Modell zeichnet beides als ein Bauteil.",
    "<b>Alkohol:</b> Alkohol wirkt an mehreren Stellen gleichzeitig, unter anderem an GABA- und an Glutamat-Rezeptoren. Das Modell zeigt nur die verstärkte Hemmung.",
    "<b>Conotoxine:</b> Es handelt sich um eine große Gruppe von Giften mit sehr unterschiedlichen Wirkorten. Das Modell zeigt nur die Wirkung an den Ca²⁺-Kanälen.",
    "<b>Was das Modell nicht zeigt:</b> Abhängigkeit, Entzug, Langzeitschäden und die Veränderung der Rezeptorzahl bei wiederholter Einnahme. Diese Vorgänge brauchen Tage bis Jahre und lassen sich an einer einzelnen Synapse nicht darstellen."
  ];
  NA.extraTitel = "Wirkorte";
  NA.extraHTML = function () {
    var w = ["Ionenkanäle des Aktionspotenzials", "Ca²⁺-Einstrom", "Synthese des Transmitters", "Bildung der Vesikel",
      "Freisetzung in den Spalt", "Anlagerung an die Rezeptoren", "Abbau durch Enzyme", "Wiederaufnahme"];
    var zeilen = NA_STOFFE.filter(function (s) { return s.id !== "kein"; }).map(function (s) {
      return "<tr><td>" + s.name + "</td><td class='z'>" + s.ort + "</td><td>" + (s.gegen.length ? s.gegen.map(function (g) { return g.name; }).join(", ") : "keines") + "</td></tr>";
    }).join("");
    return '<p class="kleintitel">Die acht Wirkorte</p><div class="liste">' +
      w.map(function (t, i) { return '<button type="button" data-teil="w' + (i + 1) + '"><i style="background:var(--tuerkis)"></i>' + (i + 1) + "  " + t + "</button>"; }).join("") + "</div>" +
      '<p class="kleintitel">Übersicht der Stoffe</p>' +
      '<table class="tabelle"><tr><th>Stoff</th><th class="z">Wirkort</th><th>Gegenmittel</th></tr>' + zeilen + "</table>" +
      '<p style="margin-top:.5rem;color:var(--text-2);font-size:.9375rem">Gegenmittel werden nur ärztlich gegeben. Das Modell macht keine Angaben zu Mengen.</p>';
  };
  text.na = { schritte: NA.schritte, grenzen: NA.grenzen, extraTitel: NA.extraTitel, extraHTML: NA.extraHTML };
  if (L.kaputt) return;

  L.fabrik.na = () => {
    const { T, V, $, F, clamp, lerp, rampe, beschriftung } = L, SM = L.synapse({ muskel: true }), SH = L.synapse(), P = SM.P;
    const M = Object.assign({ g: new T.Group(), nebel: [9, 26], lbl: {}, legende: [] }, text.na), g = M.g; g.add(SM.g, SH.g); L.schweb(g, 150, [-15, 15, -9, 17, -14, 5]);
    { const m = L.mat(0xe7b98d, { rau: .16, rauF: 2 }); [[V(-19, 13, -8), V(-13, 8, -7), V(-10.5, 3, -6), V(-10, -1.2, -7)], [V(19, 15, -10), V(14, 9, -8.5), V(11.5, 3.4, -7.5), V(11, -1.2, -8)]].forEach(k => L.mesh(L.schlauch(L.kurve(k), u => 1.5 - .9 * u + .35 * Math.sin(u * 9), 50, 20), m, SH.g, 'Astrozyt|Gliazelle. Ihre Fortsätze umhüllen die Synapse.')); }

    /* ---------- Bild je Stoff: Abschnitt des Ablaufs [von, bis, Sekunden], Kamera, Zustand der neun Teilschritte ---------- */
    const ok = 'ok', aus = 'aus', fo = 'folge', sw = 'schwach', J = [ok, ok, ok, ok, ok, ok, ok, ok, ok], REZ = [.3, -1.85, .6, 9.6, 5.9, -7, 9];
    const NORM = p => rampe(p, 5.6, 6.2) * (1 - rampe(p, 7.5, 7.9)), NULL = () => 0, BILD = {
      kein: { a: [0, 9, 18], k: [0, .4, 0, 16.5, 13, -10, 7], o: { st: J, feuert: true, pegel: NORM } },
      curare: { a: [3.2, 7.4, 10], k: REZ, o: { gift: 'CUR', st: [ok, ok, ok, ok, ok, aus, fo, ok, ok], R: .1, pegel: NULL }, neostigmin: { gegen: 'NEO', st: [ok, ok, ok, ok, ok, sw, ok, sw, ok], E: .3, R: .7, stau: 9, feuert: true, pegel: NORM } },
      botox: { a: [1, 4.4, 9], k: [.3, 1.0, 0, 9.6, 6, -5, 4], o: { gift: 'BoNT', st: [ok, ok, aus, fo, fo, fo, fo, fo, fo], pegel: NULL }, antitoxin: { gegen: 'AS' } },
      witwe: { a: [1.9, 6.9, 12], k: [0, -.3, 0, 13, 8.6, -6, 6], o: { gift: 'WIT', st: J, menge: 3, stau: 12, krampf: true, dauer: true, pegel: () => 1 }, antiserum: { gegen: 'AS', gift: null, stau: 0, menge: 0, krampf: false, dauer: false, feuert: true, pegel: NORM } },
      e605: { a: [5, 8.3, 10], k: [.3, -1.75, .6, 9, 5.6, 6, 10], o: { gift: 'OP', st: [ok, ok, ok, ok, ok, ok, ok, aus, fo], E: .02, stau: 11, krampf: true, dauer: true, pegel: () => 1 }, oxim: { gegen: 'OXI', st: J, E: .95, stau: 0, krampf: false, dauer: false, feuert: true, pegel: NORM }, atropin: { gegen: 'ATR' } },
      ttx: { a: [0, 1.5, 6.5], k: [0, 9.6, 0, 9.4, 8.6, -8, 4], o: { gift: 'TTX', st: [aus, fo, fo, fo, fo, fo, fo, fo, fo], pegel: NULL } },
      cono: { a: [.45, 2.6, 8], k: [0, .55, 0, 10.4, 6.2, -8, 4], o: { gift: 'CTX', st: [ok, aus, fo, fo, fo, fo, fo, fo, fo], pegel: NULL } },
      nikotin: { hirn: 1, a: [4, 7.4, 10], k: REZ, o: { gift: 'AGO', st: J, dauer: true, pegel: () => .75 } },
      kokain: { hirn: 1, a: [4.4, 8.6, 11], k: [2.4, -.1, .2, 11, 7, 8, 6], o: { gift: 'WA', art: 'Dopamin', st: [ok, ok, ok, ok, ok, ok, ok, aus, fo], stau: 10, dauer: true, pegel: () => .75 } },
      amphetamin: { hirn: 1, a: [2.4, 8.2, 14], k: [1.4, -.1, .2, 13, 8.4, 6, 6], o: { gift: 'WA', art: 'Dopamin', st: [ok, ok, ok, ok, ok, ok, ok, aus, fo], menge: 3, stau: 12, dauer: true, pegel: () => .95 } },
      opioid: { hirn: 1, a: [4, 7.4, 10], k: REZ, o: { gift: 'AGO', art: 'Opioid', ion: 'K', st: J, dauer: true, pegel: () => -.9 }, naloxon: { gegen: 'NAL', gift: null, dauer: false, ionen: 1, pegel: p => -.25 * NORM(p) } },
      alkohol: { hirn: 1, a: [4, 7.9, 11], k: REZ, o: { gift: 'MOD', art: 'GABA', ion: 'Cl', st: J, ionen: 4, pegel: p => -.95 * NORM(p) } },
      benzo: { hirn: 1, a: [4, 7.9, 11], k: REZ, o: { gift: 'MOD', art: 'GABA', ion: 'Cl', st: J, ionen: 4, pegel: p => -.95 * NORM(p) }, flumazenil: { gegen: 'FLU', gift: null, ionen: 2, pegel: p => -.4 * NORM(p) } }
    };
    const finde = id => NA_STOFFE.find(s => s.id === id) || NA_STOFFE[0]; let stoff = 'kein', gegen = '', u = 0, extra = '', S = SM, B = BILD.kein, Z = null, grund = null;
    const laden = () => { B = BILD[stoff]; Z = Object.assign({ E: 1, R: 1 }, B.o, gegen ? B[gegen] : null); S = B.hirn ? SH : SM; SM.g.visible = S === SM; SH.g.visible = S === SH; };

    /* ---------- Rechenmodell ---------- */
    const X = {}, KF = 25, mod = () => { const s = finde(stoff), m = Object.assign({}, s.mod), q = s.gegen.find(x => x.id === gegen); if (q) { Object.assign(m, q.mod); if (gegen === 'neostigmin') m.esterase = .2; if (gegen === 'antiserum') { m.freisetzung = 1; m.erschoepfung = false; } if (gegen === 'naloxon' || gegen === 'flumazenil') { m.agonist = 0; m.verstaerker = 1; } } return { s, m }; };
    const neu = () => Object.assign(X, { ca: 0, tr: 0, v: -70, p: 0, t: 0, naechst: 3, vorrat: 1, buf: [], nx: 0 });
    function rechne(d) {
      const { s, m } = mod(); X.t += d; if (X.t >= X.naechst) { X.naechst += 1000 / KF; if (m.ap !== 0) { X.ca = Math.min(1.6, X.ca + .45 * (1 - (m.caBlock || 0))); const c = X.ca ** 4, fk = m.freisetzung === undefined ? 1 : m.freisetzung; X.tr = Math.min(18, X.tr + 14 * c / (c + .13) * fk * X.vorrat); if (m.erschoepfung) X.vorrat = Math.max(.2, X.vorrat - .01); } }
      const e = m.esterase === undefined ? 1 : m.esterase, w = m.wiederaufnahme === undefined ? 1 : m.wiederaufnahme; X.ca *= Math.exp(-d / 14); X.tr *= Math.exp(-d * (s.trans === 'Dopamin' ? .006 * e + .032 * w + .002 : .03 * e + .008 * w + .002));
      const q = X.tr * X.tr; X.p = clamp(q / (q + 16 * (1 + (m.rezBlock || 0))) + (m.agonist || 0), 0, 1); const gS = .42 * X.p * (s.hemm ? m.verstaerker || 1 : 1); X.v = clamp(X.v + d * (gS * ((s.hemm ? -88 : 0) - X.v) + .5 * (-70 - X.v)) / 10, -92, 5); if (X.t >= X.nx) { X.buf.push({ t: X.t, v: X.v, tr: X.tr, p: X.p, g: gS }); X.nx = X.t + 1; } while (X.buf.length && X.buf[0].t < X.t - 230) X.buf.shift();
    }
    const mittel = () => { const n = X.buf.length || 1; return [X.buf.reduce((a, b) => a + b.p, 0) / n, X.buf.reduce((a, b) => a + b.g, 0) / n]; }, vorlauf = () => { neu(); for (let i = 0; i < 480; i++) rechne(1); };
    const zustand = () => { const [p, q] = mittel(), s = finde(stoff); if (s.hemm) return q > grund[1] * 1.9 ? 'stark gedämpft' : q > grund[1] * 1.15 ? 'gedämpft' : 'normal erregbar'; return p < grund[0] * .3 ? 'keine Übertragung: gelähmt' : p < grund[0] * .6 ? 'stark abgeschwächt' : p > grund[0] * 1.6 ? s.teil === 'A' ? 'Dauererregung: Krampf' : 'dauerhaft erregt' : 'normal erregt'; };

    /* ---------- Beschriftungen ---------- */
    const lb = (id, t, pos, info, d, o) => { M.lbl[id] = beschriftung('na' + id, t, pos, info, Object.assign({ d }, o)); }, T8 = P.trK ? 0 : SM.trP[1];
    lb('w1', '1 Ionenkanäle des Axons', V(-P.RA - .1, 9.6, 0), 'Spannungsgesteuerte Na⁺- und K⁺-Kanäle erzeugen das Aktionspotenzial. Wird einer von ihnen blockiert, entsteht gar kein Signal mehr.', [-90, -10], { fokus: BILD.ttx.k });
    lb('w2', '2 Ca²⁺-Einstrom', V(P.CAX[0] - .3, 0, .2), 'Der Ca²⁺-Einstrom hängt von der Frequenz der Aktionspotenziale ab. Ohne ihn wird kein Transmitter freigesetzt.', [-130, 26], { fokus: BILD.cono.k });
    lb('w3', '3 Synthese des Transmitters', () => S.mito.position, 'Enzyme bilden den Transmitter im Endknöpfchen. Mitochondrien liefern dafür Energie und Acetyl-CoA.', [120, -40], { fokus: [1, 4, 0, 9, 7, -6, 5] });
    lb('w4', '4 Bildung der Vesikel', () => S.freiG[2].position, 'Der Transmitter wird in Vesikel verpackt.', [-120, -40], { fokus: [-.6, 4, 0, 9, 7, 5, 5] });
    lb('w5', '5 Freisetzung', V(P.VX[2], .15, .5), 'Die Vesikel verschmelzen mit der präsynaptischen Membran und entleeren den Transmitter in den Spalt.', [130, -6], { fokus: BILD.botox.k });
    lb('w6', '6 Bindung an die Rezeptoren', V(P.RX[1], P.YR + .4, P.ZP), 'Der Transmitter bindet an die Rezeptoren der postsynaptischen Membran und öffnet dort Ionenkanäle. Welche Ionen fließen, zeigt die Legende. Sie wechselt mit dem gewählten Stoff.', [-120, 70], { fokus: REZ });
    lb('w7', '7 Abbau durch Enzyme', () => S.ache[3].position, 'Enzyme spalten den Transmitter im Spalt und beenden so die Erregung.', [110, 64], { fokus: BILD.e605.k });
    lb('w8', '8 Wiederaufnahme', V(T8.x, T8.y, .3), 'Die Bruchstücke oder der Transmitter selbst werden wieder in die präsynaptische Zelle aufgenommen.', [90, -46], { fokus: [4.4, 1, 0, 7, 5.4, 6, 5] });
    lb('pra', 'präsynaptische Zelle', V(-4.8, 5.4, 0), 'Endknöpfchen der vorgeschalteten Nervenzelle.', [-60, -50]); lb('post', 'Zielzelle', V(3.6, P.YP - 1.6, 1), 'Nachgeschaltete Zelle. Bei den Giften ist es eine Muskelfaser, bei Drogen und Medikamenten eine Nervenzelle im Gehirn.', [60, 50]);
    lb('gift', 'Stoff', () => (S.anker()[0][0] || V(0, 0, 0)), '', [100, -56], { zone: 1 }); lb('gegen', 'Gegenmittel', () => (S.anker()[1][0] || V(0, 0, 0)), '', [-110, -50]);

    /* ---------- Auswahl ---------- */
    const kurz = s => s.name.replace(/ \(.*\)/, '');
    function fuellen() {
      const a = $('naStoff'), s = finde(stoff), b = $('naGegen'), opt = (v, t) => { const o = document.createElement('option'); o.value = v; o.textContent = t; return o; };
      if (!a.options.length) { a.append(opt('kein', 'ohne Stoff')); [['A', 'Gifte'], ['B', 'Drogen und Medikamente']].forEach(([t, n]) => { const q = document.createElement('optgroup'); q.label = n; NA_STOFFE.filter(x => x.id !== 'kein' && x.teil === t).forEach(x => q.append(opt(x.id, x.name))); a.append(q); }); }
      a.value = stoff; b.replaceChildren(opt('', stoff === 'kein' ? 'Gegenmittel' : s.gegen.length ? 'ohne Gegenmittel' : 'kein Gegenmittel'), ...s.gegen.map(q => opt(q.id, q.name))); b.value = gegen; b.disabled = !s.gegen.length; laden(); anzeigen();
    }
    function anzeigen() {
      const s = finde(stoff), q = s.gegen.find(x => x.id === gegen), art = Z.ion || 'Na', box = $('naInfo'); box.replaceChildren(); const zeile = (f, t, br) => { if (br) for (let i = 0; i < br; i++) box.append(document.createElement('br')); const b = document.createElement('b'); b.textContent = f; box.append(b, t); };
      if (stoff === 'kein') { zeile('Ohne Stoff', ' · Die Synapse arbeitet normal. Wähle unter dem Modell einen Stoff aus.'); } else { zeile(s.name, ' · Wirkort ' + s.ort + ' · Transmitter: ' + s.trans); box.append(document.createElement('br'), s.wirkung); zeile('Folge: ', s.folge, 1); if (q) { zeile('Gegenmittel ' + q.name, ' · ' + q.wirkung, 2); zeile('Folge: ', q.folge, 1); } }
      const l = [[0xf26a0a, 'Transmitter: ' + s.trans.replace('Opioid-Transmitter', 'Endorphine')], [art === 'Na' ? F.na : art === 'Cl' ? F.cl : F.k, art === 'Na' ? 'Na⁺ strömt ein' : art === 'Cl' ? 'Cl⁻ strömt ein' : 'K⁺ strömt aus']]; if (Z.gift) l.push([F.gift, kurz(s)]); if (q) l.push([F.gegen, q.name]); L.legende(l); L.setzeText(M.lbl.gift, kurz(s)); M.lbl.gift.info = s.wirkung; if (q) { L.setzeText(M.lbl.gegen, q.name); M.lbl.gegen.info = 'Gegenmittel: ' + q.wirkung + '.'; } L.setzeText(M.lbl.post, S === SM ? 'Muskelfaser' : 'Nervenzelle im Gehirn');
    }
    M.teilWaehlen = id => { extra = id; const q = M.lbl[id]; if (q) { q.sichtbar = true; L.zeigeInfo(q); } };
    M.blick = i => i ? B.k : null;
    M.betreten = i => { stoff = M.schritte[i].stoff || 'kein'; gegen = ''; u = 0; extra = ''; if (!grund) { const m = stoff; stoff = 'kein'; vorlauf(); grund = mittel(); stoff = m; } fuellen(); vorlauf(); $('naInfo').hidden = false; $('naStoff').hidden = $('naGegen').hidden = i === 0; };

    M.tick = (dt, t) => {
      const [a, b, sek] = B.a; u += dt / sek; if (u > 1 + .8 / sek) u = 0; const p = lerp(a, b, clamp(u, 0, 1)), st = L.schritt, s = finde(stoff), al = S.anker(); S.zeige(p, Object.assign({}, Z, { pegel: Z.pegel(p) }), t);
      let dm = Math.min(dt * 1000 / 40, 4); while (dm > 0) { rechne(Math.min(1, dm)); dm--; }
      if (st) { for (let i = 1; i < 9; i++) M.lbl['w' + i].sichtbar = i === s.ort || extra === 'w' + i; M.lbl.pra.sichtbar = false; M.lbl.post.sichtbar = B.k === REZ || stoff === 'e605' || stoff === 'witwe' || stoff === 'kein'; } M.lbl.gift.sichtbar = !!Z.gift && !!al[0].length; M.lbl.gegen.sichtbar = !!gegen && !!al[1].length;
      $('naTransAnz').textContent = Math.round(Math.min(1, X.tr / 12) * 100) + ' %'; $('naRezAnz').textContent = Math.round(X.p * 100) + ' %'; $('naVAnz').textContent = L.mV(X.v); $('naFolgeAnz').textContent = zustand(); M.malen();
    };
    const fl = L.flaeche('naOszi');
    M.malen = () => {
      const f = fl.neu(); if (!f || X.buf.length < 2) return; const { x, w, h } = f, l = 30, re = 5, o = 7, un = 8, t1 = X.t, t0 = t1 - 226, XX = t => l + (t - t0) / 226 * (w - l - re), Y = v => o + (-32 - v) / 62 * (h - o - un); x.font = '600 10px ' + L.css('--schrift');
      x.fillStyle = 'rgba(242,106,10,.24)'; x.beginPath(); x.moveTo(Math.max(l, XX(X.buf[0].t)), h - un); X.buf.forEach(b => { if (b.t >= t0) x.lineTo(XX(b.t), h - un - clamp(b.tr / 18, 0, 1) * (h - o - un) * .5); }); x.lineTo(XX(t1), h - un); x.closePath(); x.fill();
      [[-50, '−50', '--schwelle'], [-70, '−70', '--linie-stark']].forEach(([v, n, c]) => { x.strokeStyle = L.css(c); x.lineWidth = 1; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(l, Y(v)); x.lineTo(w - re, Y(v)); x.stroke(); x.fillStyle = L.css(v === -50 ? '--schwelle' : '--text-2'); x.fillText(n, 4, Y(v) + 3.5); }); x.setLineDash([]); x.fillStyle = L.css('--text-2'); x.fillText('mV', 4, o + 5);
      x.strokeStyle = L.css('--signal-rot'); x.lineWidth = 2.2; x.beginPath(); let n = 0; X.buf.forEach(b => { if (b.t >= t0) x[n++ ? 'lineTo' : 'moveTo'](XX(b.t), Y(Math.min(-33, b.v))); }); x.stroke();
    };
    const wechsel = () => { u = 0; extra = ''; fuellen(); vorlauf(); }; $('naStoff').addEventListener('change', function () { stoff = this.value; gegen = ''; wechsel(); }); $('naGegen').addEventListener('change', function () { gegen = this.value; wechsel(); });
    M.pruefen = (a, b) => { stoff = a; gegen = b || ''; wechsel(); return [zustand(), Math.round(X.v), ...mittel().map(v => +v.toFixed(2))]; };
    neu(); laden(); return M;
  };
})(window.Labor);
