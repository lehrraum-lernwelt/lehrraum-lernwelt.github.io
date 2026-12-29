# Neurobiologie-Labor 3D

Acht Modelle in einer Seite, reines JavaScript mit lokaler `three.min.js` (r128), kein Build-Schritt.

| Datei | Inhalt |
|---|---|
| `index.html` | Aufbau, Aussehen, Messleisten, Reihenfolge der Skripte |
| `kern.js` | Zeichnen, Kamera, Beschriftungen, Bausteine (Membran, Kanal, Ion, Pumpe, organische Körper) |
| `bau-synapse.js` | gemeinsame Synapse für `m-sy.js`, `m-mk.js` und `m-na.js` |
| `m-nz` `m-rp` `m-ap` `m-ew` `m-sy` `m-mk` `m-vr` `m-na` | je ein Modell: oben Texte (`L.texte`), darunter Szene und Rechnung |
| `textansicht.js` | Ersatz ohne WebGL: alle Texte bleiben lesbar |

- Direkt verlinken: `#sy-4` öffnet Synapse, Schritt 4.
- Feste Farben: Na⁺ violett, K⁺ grün, Cl⁻ blaugrau, Ca²⁺ blau, Acetylcholin orange/gelb, Gift rot, Gegenmittel türkisgrün,
  depolarisiert orange, hyperpolarisiert dunkelblau. Neue Teile daran anpassen.
- Ein Modell wird erst beim ersten Öffnen gebaut. `Labor.standbild('sy', 3, 2)` zeichnet ein festes Bild (für Prüfungen).
