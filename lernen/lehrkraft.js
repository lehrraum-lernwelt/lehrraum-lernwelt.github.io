/* Lernseite (eigene Adresse, getrennt von Startseite, Tafel und Notenbuch): Fassung von lernen/lehrkraft.js ohne Zugriff
   auf die Anmeldung – die liegt auf der Startseite und ist hier nicht lesbar.
   Die Weiterleitung der Startseite gibt nur zwei Dinge in der Adresse mit: lehrkraft=1 (Hinweise zeigen) und
   design=hell|dunkel. Beides wird hier übernommen und sofort aus der Adresse entfernt, damit es nicht weitergegeben wird.
   lehrkraft=1 ist wie bisher nur ein Sichtschutz: Die Hinweise stehen im Quelltext der öffentlichen Seite.
   Außerdem: window.LEHRRAUM_START = Adresse der Startseite (für die Rückwege). */
;(function () {
  'use strict'
  const lokal = location.hostname === '127.0.0.1' || location.hostname === 'localhost'
  window.LEHRRAUM_START = lokal ? 'http://localhost:5181' : 'https://kt-gymbruvi.github.io'

  const MERK = 'lehrkraft-hinweise' // sessionStorage: nur bis der Tab geschlossen wird
  const adresse = new URL(location.href)
  const p = adresse.searchParams
  let an = p.get('lehrkraft') === '1'
  try {
    if (an) sessionStorage.setItem(MERK, '1')
    else an = sessionStorage.getItem(MERK) === '1'
  } catch {
    /* Speicher gesperrt: gilt nur für diesen Aufruf */
  }
  const design = p.get('design')
  if (design === 'hell' || design === 'dunkel') {
    try {
      localStorage.setItem('lehrraum-design', design)
    } catch {
      /* gilt nur für diesen Aufruf */
    }
    if (window.LehrraumDesign) document.documentElement.dataset.design = design
  }
  if (p.has('lehrkraft') || p.has('design')) {
    p.delete('lehrkraft')
    p.delete('design')
    // „?blatt=“ wieder als „?blatt“ schreiben
    history.replaceState(history.state, '', adresse.pathname + adresse.search.replace(/=(?=&|$)/g, '') + adresse.hash)
  }

  window.LehrkraftAngemeldet = an
  if (an) document.documentElement.classList.add('lehrkraft-an')
  else {
    const stil = document.createElement('style')
    stil.textContent = '.teacher,[data-lehrkraft]{display:none!important}'
    document.head.appendChild(stil)
  }
})()
