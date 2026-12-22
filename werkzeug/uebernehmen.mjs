// Übernimmt Lernangebote aus dem Startseiten-Repo (Zweig main) auf die getrennte Lernseite.
//   node werkzeug/uebernehmen.mjs enzymaktivitaet spur-des-kohlenstoffs
//   node werkzeug/uebernehmen.mjs --spiele      (alle Spiele der Vertretung und der Spielraum; Übersicht bleibt auf der Startseite)
// Kopiert die Ordner und die gemeinsamen Dateien unverändert; nur der Rückweg zur Tafel bekommt die Adresse der
// Startseite davor. lernen/lehrkraft.js, lernen/index.html und 404.html gehören der Lernseite und werden nicht überschrieben.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const HIER = join(dirname(fileURLToPath(import.meta.url)), '..')
const QUELLE = join(HIER, '..', '..', 'Kt-gymbruvi.github.io')
const GEMEINSAM = [
  'favicon.svg', '.nojekyll', 'gemeinsam/tokens.css', 'gemeinsam/grundlage.css', 'gemeinsam/design.js', 'gemeinsam/symbole.js',
  'werkzeuge/werkzeug.css', 'werkzeuge/werkzeug.js', 'lernen/lernstil.css', 'lernen/lernen.css', 'lernen/schriften', 'lernen/welt/spieler.js', 'lernen/welt/welt.css',
]
const spiele = process.argv.includes('--spiele')
const ordner = process.argv.slice(2).filter((a) => a !== '--spiele')
if ((!ordner.length && !spiele) || ordner.some((o) => !/^[a-z0-9-]{1,60}$/.test(o))) {
  console.error('Aufruf: node werkzeug/uebernehmen.mjs <ordner> … oder --spiele')
  process.exit(1)
}
const git = (...a) => execFileSync('git', ['-C', QUELLE, ...a], { maxBuffer: 1e9 })
// Bilder, die symbole.js nachlädt (gemeinsam/<name>-logo.svg)
const LOGOS = git('ls-tree', '--name-only', 'main', 'gemeinsam/').toString().split('\n').filter((d) => d.endsWith('-logo.svg'))
const dateien = git('ls-tree', '-r', '-z', '--name-only', 'main', '--', ...GEMEINSAM, ...LOGOS, ...ordner.map((o) => 'lernen/' + o)).toString().split('\0').filter(Boolean)
for (const o of ordner) {
  if (!dateien.includes(`lernen/${o}/index.html`)) throw new Error(`lernen/${o}/index.html fehlt auf main`)
  // schon umgezogen: auf main liegt nur noch die Weiterleitung, sie würde das Angebot hier überschreiben
  if (git('show', `main:lernen/${o}/index.html`).includes('../weiterleitung.js')) throw new Error(`${o} ist schon umgezogen, bitte hier ändern`)
}

if (spiele) {
  // Übersicht der Vertretung bleibt auf der Startseite (vertretung/index.html und spielen/index.html hier leiten dorthin)
  const UEBERSICHT = ['vertretung/index.html', 'vertretung/vertretung.js', 'vertretung/vertretung.css', 'vertretung/angebote.js', 'spielen/index.html']
  const neu = git('ls-tree', '-r', '-z', '--name-only', 'main', '--', 'vertretung', 'spielen', 'js/qrcode.min.js').toString().split('\0').filter((d) => d && !UEBERSICHT.includes(d))
  if (git('show', 'main:spielen/lobby/index.html').includes('weiterleitung.js')) throw new Error('Die Spiele sind schon umgezogen, bitte hier ändern')
  dateien.push(...neu)
}

const ALT = "var z='/Lehrraum/#/tafel'"
const NEU = "var z=(window.LEHRRAUM_START||'')+'/Lehrraum/#/tafel'"
for (const d of dateien) {
  let inhalt = git('show', 'main:' + d)
  if (/^lernen\/[^/]+\/index\.html$/.test(d)) {
    const html = inhalt.toString('utf8')
    if (!html.includes(ALT)) console.warn(`Achtung: ${d} hat keinen Rückweg zur Tafel`)
    inhalt = html.replaceAll(ALT, () => NEU)
    // lehrkraft.js wird hier immer gebraucht: kennt die Adresse der Startseite und räumt die Zusätze aus der Adresse.
    // Direkt nach dem Titel, damit die Wahl hell/dunkel vor gemeinsam/design.js da ist.
    if (!html.includes('../lehrkraft.js')) inhalt = inhalt.replace(/<\/title>/i, (m) => m + '\n<script src="../lehrkraft.js"></script>')
    if (!inhalt.includes('../lehrkraft.js')) throw new Error(`${d}: lehrkraft.js ließ sich nicht einsetzen`)
  }
  if (/^(vertretung|spielen)\/.*index\.html$/.test(d)) {
    const hoch = '../'.repeat(d.split('/').length - 1)
    inhalt = inhalt.toString('utf8').replace(/<\/title>/i, (m) => m + `\n<script src="${hoch}lernen/lehrkraft.js"></script>`)
    if (!inhalt.includes('lernen/lehrkraft.js')) throw new Error(`${d}: lehrkraft.js ließ sich nicht einsetzen`)
  }
  const ziel = join(HIER, d)
  mkdirSync(dirname(ziel), { recursive: true })
  writeFileSync(ziel, inhalt)
}
console.log(`${ordner.length} Lernangebote${spiele ? ' und die Spiele' : ''}, ${dateien.length} Dateien übernommen.`)
