/*
 * Ersatz ohne 3D: Kann der Browser kein WebGL, bleiben alle Schritte, Übersichten und Modellgrenzen lesbar.
 * Die Texte stehen in L.texte (von den Modellen m-*.js vor dem Bau der Szene abgelegt).
 */
(L => {
  if (!L.kaputt) return;
  const $ = id => document.getElementById(id), root = document.documentElement; let name = 'nz', n = 0;
  $('fehlschlag').textContent = L.kaputt; $('fehlschlag').style.display = 'flex'; $('ansicht').classList.remove('laedt'); document.body.classList.add('ohne3d');
  const gehe = i => {
    const M = L.texte[name], z = M.schritte.length; n = Math.max(0, Math.min(z - 1, i)); const s = M.schritte[n];
    $('phase').textContent = s.phase; $('zaehler').textContent = `Schritt ${n + 1} von ${z}`; $('schrittTitel').textContent = s.titel; $('schrittText').innerHTML = s.text; $('hinweis').textContent = s.hinweis || ''; $('hinweisBox').hidden = !s.hinweis; $('zurueck').disabled = !n; $('weiter').disabled = n === z - 1; $('s-text').scrollTop = 0;
    $('punkte').replaceChildren(...M.schritte.map((q, j) => { const b = document.createElement('button'); b.type = 'button'; b.title = q.titel; b.setAttribute('aria-label', `Schritt ${j + 1}: ${q.titel}`); b.className = j === n ? 'jetzt' : j < n ? 'war' : ''; if (j === n) b.setAttribute('aria-current', 'step'); b.addEventListener('click', () => gehe(j)); return b; }));
    try { history.replaceState(null, '', '#' + name + (n ? '-' + (n + 1) : '')); } catch (e) { /* lokal geöffnet */ }
  };
  const waehlen = (m, i) => {
    name = L.texte[m] ? m : 'nz'; const M = L.texte[name]; document.querySelectorAll('.module [data-mod]').forEach(b => b.setAttribute('aria-selected', b.dataset.mod === name ? 'true' : 'false'));
    $('extraReiter').textContent = M.extraTitel; $('s-extra').innerHTML = M.extraHTML(); $('s-extra').querySelectorAll('[data-schritt]').forEach(b => b.addEventListener('click', () => gehe(+b.dataset.schritt))); $('s-extra').querySelectorAll('[data-teil]').forEach(b => { b.disabled = true; }); $('grenzen').innerHTML = M.grenzen.map(g => `<li>${g}</li>`).join(''); gehe(i || 0);
  };
  document.querySelectorAll('.module [data-mod]').forEach(b => b.addEventListener('click', () => waehlen(b.dataset.mod))); $('weiter').addEventListener('click', () => gehe(n + 1)); $('zurueck').addEventListener('click', () => gehe(n - 1));
  document.querySelectorAll('.reiter [data-seite]').forEach(b => b.addEventListener('click', () => document.querySelectorAll('.reiter [data-seite]').forEach(o => { const an = o === b; o.setAttribute('aria-selected', an ? 'true' : 'false'); $(o.dataset.seite).classList.toggle('an', an); })));
  $('design').addEventListener('click', () => { const d = root.getAttribute('data-design') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dunkel' : 'hell'), neu = d === 'dunkel' ? 'hell' : 'dunkel'; root.setAttribute('data-design', neu); try { localStorage.setItem('lehrraum-design', neu); } catch (e) { /* ohne Speicher */ } });
  const h = /^#([a-z]{2})(?:-(\d+))?$/.exec(location.hash || ''); waehlen(h ? h[1] : 'nz', h && h[2] ? +h[2] - 1 : 0);
})(window.Labor);
