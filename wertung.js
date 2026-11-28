// ============================================================================
// ⭐ Wertung – persönliche Bewertungen pro Familienmitglied + Ranglisten (v516)
// Gemeinsam genutzt von Medien, Gaming (und später Kochen, Ausflüge, Garten, Vorrat).
// Datenmodell je Eintrag:  wertungen: { personId: 1..5 }
// Familienwert = Durchschnitt aller persönlichen Wertungen; gibt es noch keine,
// gilt die bisherige gemeinsame Bewertung (z. B. e.bewertung) weiter.
// Kinder (laut Geburtstag in Termine höchstens 8 Jahre) bewerten mit Smileys.
// ============================================================================
window.Wertung = (function () {
  'use strict';
  const SMILEYS = ['', '🙁', '😐', '🙂', '😊', '😍'];
  const SMILEY_TEXT = ['', 'mag ich nicht', 'geht so', 'ganz gut', 'toll', 'Lieblings!'];

  function laden(k, f) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch (e) { return f; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function personen() {
    const l = (window.PLANER_PERSONEN && window.PLANER_PERSONEN.length) ? window.PLANER_PERSONEN : laden('planer_personenListe', []);
    return l.filter(p => p && p.id && p.id !== 'familie' && p.id !== 'alle');
  }
  function person(id) { return personen().find(p => p.id === id) || { id, label: id, farbe: '#9a8a70' }; }
  function geraetPerson() { try { return localStorage.getItem('planer_geraetIdentitaet') || ''; } catch (e) { return ''; } }
  let alterCache = null;
  function alterVon(p) {
    if (!alterCache) {
      alterCache = {};
      const evs = laden('termine_events_v1', []);
      personen().forEach(x => {
        const n = String(x.label || '').toLowerCase();
        const ev = n && (evs || []).find(e => e && e.geburtsjahr && /geburtstag|🎂/i.test(e.title || '') && (e.wer === x.id || String(e.title || '').toLowerCase().includes(n)));
        alterCache[x.id] = ev ? new Date().getFullYear() - Number(ev.geburtsjahr) : null;
      });
    }
    return alterCache[p.id] ?? null;
  }
  function istKind(p) { const a = alterVon(p); return a !== null && a <= 8; }
  function gueltig(v) { return v >= 1 && v <= 5; }
  function liste(obj) { return Object.entries((obj && obj.wertungen) || {}).filter(([, v]) => gueltig(v)); }
  function anzahl(obj) { return liste(obj).length; }
  function familie(obj, alt) {
    const w = liste(obj).map(([, v]) => v);
    if (w.length) return Math.round(w.reduce((a, b) => a + b, 0) / w.length * 10) / 10;
    const f = alt !== undefined ? alt : (obj && obj.bewertung);
    return gueltig(f) || (f > 0 && f <= 5) ? f : 0;
  }
  function von(obj, pid) { const v = ((obj && obj.wertungen) || {})[pid]; return gueltig(v) ? v : 0; }
  function zahlText(v) { return v.toLocaleString('de-DE', { minimumFractionDigits: v % 1 ? 1 : 0, maximumFractionDigits: 1 }); }

  // Kleine Farbpunkte: wer hat wie bewertet
  function punkteHtml(obj) {
    const l = liste(obj);
    if (!l.length) return '';
    return '<span class="wt-punkte">' + l.map(([id, v]) => { const p = person(id); return '<span class="wt-punkt" style="--pf:' + esc(p.farbe || '#9a8a70') + '" title="' + esc(p.label + ': ' + v) + '">' + (istKind(p) ? SMILEYS[v] : v) + '</span>'; }).join('') + '</span>';
  }

  // Eingabe im Bearbeiten-Fenster: eine Zeile pro Person (Geräte-Person zuerst)
  function editor(box, wertungen, onChange) {
    const ich = geraetPerson();
    const ps = personen().slice().sort((a, b) => (a.id === ich ? -1 : b.id === ich ? 1 : 0));
    const zeichnen = () => {
      box.innerHTML = ps.length ? '' : '<div class="wt-hinweis">Lege unter 👪 Personen verwalten eure Familienmitglieder an.</div>';
      ps.forEach(p => {
        const kind = istKind(p), wert = von({ wertungen }, p.id);
        const z = document.createElement('div');
        z.className = 'wt-zeile' + (p.id === ich ? ' ich' : '');
        z.innerHTML = '<span class="wt-name"><i style="background:' + esc(p.farbe || '#9a8a70') + '"></i>' + esc(p.label) + (p.id === ich ? ' <small>(du)</small>' : '') + '</span><span class="wt-knoepfe' + (kind ? ' smileys' : '') + '"></span>';
        const kn = z.querySelector('.wt-knoepfe');
        for (let i = 1; i <= 5; i++) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'wt-knopf' + (kind ? (wert === i ? ' an' : '') : (i <= wert ? ' an' : ''));
          b.textContent = kind ? SMILEYS[i] : '★';
          b.title = kind ? SMILEY_TEXT[i] : i + (i === 1 ? ' Stern' : ' Sterne');
          b.setAttribute('aria-label', p.label + ': ' + b.title);
          b.addEventListener('click', () => {
            if (wert === i) delete wertungen[p.id]; else wertungen[p.id] = i;
            zeichnen(); if (onChange) onChange(wertungen);
          });
          kn.appendChild(b);
        }
        box.appendChild(z);
      });
      const n = liste({ wertungen }).length;
      if (n) {
        const f = document.createElement('div');
        f.className = 'wt-hinweis';
        f.textContent = '👪 Familie: Ø ' + zahlText(familie({ wertungen }, 0)) + ' aus ' + n + (n === 1 ? ' Bewertung' : ' Bewertungen');
        box.appendChild(f);
      }
    };
    zeichnen();
  }

  // ---------- 🏆 Rangliste ----------
  let stilDa = false;
  function stil() {
    if (stilDa) return; stilDa = true;
    const s = document.createElement('style');
    s.textContent = `
.wt-zeile { display: flex; align-items: center; gap: 8px; padding: 4px 0; }
.wt-zeile.ich .wt-name { font-weight: 800; }
.wt-name { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; font-size: 0.84rem; color: var(--soil); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wt-name i { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.wt-name small { color: var(--bark); font-weight: 600; }
.wt-knoepfe { display: flex; flex-shrink: 0; }
.wt-knopf { border: none; background: none; font-size: 1.35rem; line-height: 1; padding: 3px 2px; cursor: pointer; color: var(--parchment); font-family: inherit; }
.wt-knopf.an { color: var(--gold, #c99a3a); }
.wt-knoepfe.smileys .wt-knopf { filter: grayscale(1); opacity: 0.4; font-size: 1.25rem; }
.wt-knoepfe.smileys .wt-knopf.an { filter: none; opacity: 1; transform: scale(1.15); }
.wt-hinweis { font-size: 0.72rem; color: var(--bark); margin-top: 4px; }
.wt-punkte { display: inline-flex; gap: 3px; flex-wrap: wrap; vertical-align: middle; }
.wt-punkt { display: inline-flex; align-items: center; justify-content: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 999px; font-size: 0.62rem; font-weight: 800; color: #fff; background: var(--pf); line-height: 1; }
.rl-bg { position: fixed; inset: 0; z-index: 5000; background: var(--cream); overflow-y: auto; -webkit-overflow-scrolling: touch; }
.rl-wrap { max-width: 720px; margin: 0 auto; padding: 12px 14px 40px; }
.rl-kopf { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.rl-kopf h2 { flex: 1; margin: 0; font-family: 'Playfair Display', serif; font-size: 1.3rem; color: var(--soil); }
.rl-zu { border: 1px solid var(--parchment); background: var(--white); color: var(--soil); width: 38px; height: 38px; border-radius: 50%; font-size: 1rem; cursor: pointer; }
.rl-chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; padding-bottom: 6px; margin-bottom: 4px; }
.rl-chips::-webkit-scrollbar { display: none; }
.rl-chip { flex: 0 0 auto; border: 1px solid var(--parchment); background: var(--white); color: var(--soil); border-radius: 999px; padding: 7px 13px; font-size: 0.8rem; font-weight: 700; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; gap: 6px; }
.rl-chip i { width: 9px; height: 9px; border-radius: 50%; }
.rl-chip.an { background: var(--moss); border-color: var(--moss); color: var(--on-moss, #fff); }
.rl-chips.klein .rl-chip { padding: 5px 10px; font-size: 0.72rem; }
.rl-podest { display: grid; grid-template-columns: 1fr 1.15fr 1fr; gap: 8px; align-items: end; margin: 14px 0 10px; }
.rl-p { background: var(--white); border-radius: 14px; box-shadow: var(--shadow-soft, 0 2px 8px rgba(0,0,0,.12)); padding: 10px 8px; text-align: center; cursor: pointer; min-width: 0; }
.rl-p.p1 { padding-top: 14px; border: 2px solid #d9a93a; }
.rl-p .med { font-size: 1.6rem; line-height: 1; }
.rl-p .bild { width: 100%; aspect-ratio: 2 / 3; border-radius: 8px; background: var(--parchment) center / cover no-repeat; margin: 6px 0; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; }
.rl-p .bild.quer { aspect-ratio: 4 / 3; }
.rl-p .t { font-weight: 700; font-size: 0.78rem; color: var(--soil); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.rl-p .w { font-size: 0.78rem; font-weight: 800; color: #b8860b; margin-top: 3px; }
.rl-zeile { display: flex; align-items: center; gap: 10px; background: var(--white); border-radius: 12px; padding: 8px 10px; margin-bottom: 6px; box-shadow: var(--shadow-soft, 0 1px 4px rgba(0,0,0,.08)); cursor: pointer; }
.rl-rang { width: 26px; text-align: center; font-weight: 800; color: var(--bark); flex-shrink: 0; }
.rl-mini { width: 36px; height: 48px; border-radius: 6px; background: var(--parchment) center / cover no-repeat; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; }
.rl-mini.quer { height: 36px; }
.rl-text { flex: 1; min-width: 0; }
.rl-text b { display: block; font-size: 0.86rem; color: var(--soil); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rl-text small { display: block; font-size: 0.7rem; color: var(--bark); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; }
.rl-wert { font-weight: 800; color: #b8860b; font-size: 0.95rem; flex-shrink: 0; text-align: right; }
.rl-wert small { display: block; font-size: 0.62rem; color: var(--bark); font-weight: 600; }
.rl-titel { font-weight: 800; font-size: 0.92rem; color: var(--soil); margin: 18px 0 8px; }
.rl-uneinig { background: var(--white); border-radius: 12px; padding: 9px 12px; margin-bottom: 6px; cursor: pointer; box-shadow: var(--shadow-soft, 0 1px 4px rgba(0,0,0,.08)); }
.rl-uneinig b { font-size: 0.86rem; color: var(--soil); }
.rl-uneinig div { margin-top: 4px; font-size: 0.74rem; color: var(--bark); display: flex; flex-wrap: wrap; gap: 4px 10px; }
.rl-leer { text-align: center; color: var(--bark); font-size: 0.86rem; padding: 30px 10px; }
.rl-leer span { display: block; font-size: 2.4rem; margin-bottom: 8px; }
`;
    document.head.appendChild(s);
  }

  // cfg: { titel, eintraege:[{id,titel,unter,bild,icon,obj,gruppe}], gruppen:[{id,label}], quer, oeffnen(id), alt(obj) }
  function ranglisteOeffnen(cfg) {
    stil();
    let wer = 'familie', gruppe = 'alle';
    const bg = document.createElement('div');
    bg.className = 'rl-bg';
    bg.setAttribute('role', 'dialog');
    document.body.appendChild(bg);
    const zu = () => { bg.remove(); document.removeEventListener('keydown', taste); };
    const taste = e => { if (e.key === 'Escape') zu(); };
    document.addEventListener('keydown', taste);
    const wertVon = (e) => wer === 'familie' ? familie(e.obj, cfg.alt ? cfg.alt(e.obj) : undefined) : von(e.obj, wer);
    const bildStil = (e) => e.bild ? ' style="background-image:url(\'' + esc(e.bild).replace(/'/g, '%27') + '\')"' : '';
    const sterne = (v) => '★ ' + zahlText(v);
    function zeichnen() {
      const p = wer === 'familie' ? null : person(wer);
      const kind = p && istKind(p);
      const l = cfg.eintraege.filter(e => gruppe === 'alle' || e.gruppe === gruppe)
        .map(e => Object.assign({}, e, { w: wertVon(e), n: anzahl(e.obj) }))
        .filter(e => e.w > 0)
        .sort((a, b) => b.w - a.w || b.n - a.n || String(a.titel).localeCompare(String(b.titel)));
      const zeige = (v) => kind ? SMILEYS[Math.round(v)] : sterne(v);
      let h = '<div class="rl-wrap"><div class="rl-kopf"><h2>🏆 ' + esc(cfg.titel) + '</h2><button type="button" class="rl-zu" data-zu aria-label="Schließen">✕</button></div>';
      h += '<div class="rl-chips"><button type="button" class="rl-chip' + (wer === 'familie' ? ' an' : '') + '" data-wer="familie">👪 Familie</button>' +
        personen().map(x => '<button type="button" class="rl-chip' + (wer === x.id ? ' an' : '') + '" data-wer="' + esc(x.id) + '"><i style="background:' + esc(x.farbe || '#9a8a70') + '"></i>' + esc(x.label) + '</button>').join('') + '</div>';
      if (cfg.gruppen && cfg.gruppen.length > 1) h += '<div class="rl-chips klein"><button type="button" class="rl-chip' + (gruppe === 'alle' ? ' an' : '') + '" data-gr="alle">Alle</button>' +
        cfg.gruppen.map(g => '<button type="button" class="rl-chip' + (gruppe === g.id ? ' an' : '') + '" data-gr="' + esc(g.id) + '">' + esc(g.label) + '</button>').join('') + '</div>';
      if (!l.length) {
        h += '<div class="rl-leer"><span>🏆</span>' + (wer === 'familie' ? 'Noch nichts bewertet.' : esc(p.label) + ' hat hier noch nichts bewertet.') + '<br>Öffne einen Eintrag und vergib Sterne' + (kind ? ' bzw. Smileys' : '') + ' – jede Person in ihrer eigenen Zeile.</div>';
      } else {
        const med = ['🥇', '🥈', '🥉'];
        const top = l.slice(0, 3);
        if (top.length >= 2) {
          const reihenfolge = top.length === 3 ? [1, 0, 2] : [1, 0];
          h += '<div class="rl-podest"' + (top.length === 2 ? ' style="grid-template-columns:1fr 1.15fr"' : '') + '>' + reihenfolge.map(i => { const e = top[i]; return '<div class="rl-p p' + (i + 1) + '" data-id="' + esc(e.id) + '"><div class="med">' + med[i] + '</div><div class="bild' + (cfg.quer ? ' quer' : '') + '"' + bildStil(e) + '>' + (e.bild ? '' : esc(e.icon || '⭐')) + '</div><div class="t">' + esc(e.titel) + '</div><div class="w">' + zeige(e.w) + '</div></div>'; }).join('') + '</div>';
        }
        l.slice(top.length >= 2 ? 3 : 0).forEach((e, i) => {
          const rang = (top.length >= 2 ? 4 : 1) + i;
          h += '<div class="rl-zeile" data-id="' + esc(e.id) + '"><span class="rl-rang">' + (rang <= 3 ? med[rang - 1] : rang) + '</span><span class="rl-mini' + (cfg.quer ? ' quer' : '') + '"' + bildStil(e) + '>' + (e.bild ? '' : esc(e.icon || '⭐')) + '</span>' +
            '<span class="rl-text"><b>' + esc(e.titel) + '</b>' + (e.unter ? '<small>' + esc(e.unter) + '</small>' : '') + (wer === 'familie' ? punkteHtml(e.obj) : '') + '</span>' +
            '<span class="rl-wert">' + zeige(e.w) + (wer === 'familie' && e.n ? '<small>' + e.n + '× bewertet</small>' : '') + '</span></div>';
        });
      }
      // 🤔 Geschmäcker verschieden
      if (wer === 'familie') {
        const uneinig = cfg.eintraege.filter(e => gruppe === 'alle' || e.gruppe === gruppe).map(e => {
          const w = liste(e.obj); if (w.length < 2) return null;
          const vs = w.map(([, v]) => v); return { e, w, spanne: Math.max(...vs) - Math.min(...vs) };
        }).filter(x => x && x.spanne >= 2).sort((a, b) => b.spanne - a.spanne).slice(0, 5);
        if (uneinig.length) {
          h += '<div class="rl-titel">🤔 Geschmäcker verschieden</div>' + uneinig.map(x => '<div class="rl-uneinig" data-id="' + esc(x.e.id) + '"><b>' + esc(x.e.titel) + '</b><div>' +
            x.w.sort((a, b) => b[1] - a[1]).map(([id, v]) => { const pp = person(id); return '<span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:' + esc(pp.farbe || '#9a8a70') + ';margin-right:4px"></i>' + esc(pp.label) + ' ' + (istKind(pp) ? SMILEYS[v] : '★'.repeat(v)) + '</span>'; }).join('') + '</div></div>').join('');
        }
      }
      h += '</div>';
      bg.innerHTML = h;
      bg.querySelector('[data-zu]').addEventListener('click', zu);
      bg.querySelectorAll('[data-wer]').forEach(b => b.addEventListener('click', () => { wer = b.dataset.wer; zeichnen(); }));
      bg.querySelectorAll('[data-gr]').forEach(b => b.addEventListener('click', () => { gruppe = b.dataset.gr; zeichnen(); }));
      bg.querySelectorAll('[data-id]').forEach(k => k.addEventListener('click', () => { const id = k.dataset.id; zu(); if (cfg.oeffnen) cfg.oeffnen(id); }));
    }
    zeichnen();
  }

  // Hilfen für Module mit einem einzelnen Altfeld (z. B. r.bewertung, item.sterne):
  // ich() = Person dieses Geräts (falls bekannt), abgleichen() schreibt den Familienwert ins Altfeld,
  // damit bestehende Anzeigen/Sortierungen weiter funktionieren.
  function ich() { const id = geraetPerson(); return id && personen().some(p => p.id === id) ? id : ''; }
  function abgleichen(obj, feld) { if (anzahl(obj)) obj[feld] = familie(obj, 0); return obj; }
  function ichWert(obj, feld) { const i = ich(); if (!i) return Number(obj[feld]) || 0; return von(obj, i) || (anzahl(obj) ? 0 : Math.round(Number(obj[feld]) || 0)); }
  function ichSetzen(obj, wert, feld) {
    const i = ich();
    if (!i) { obj[feld] = wert || 0; return obj; }
    obj.wertungen = Object.assign({}, obj.wertungen || {});
    if (wert >= 1 && wert <= 5) obj.wertungen[i] = wert; else delete obj.wertungen[i];
    return abgleichen(obj, feld);
  }
  // Von der Startseite („Unsere Favoriten“) aus direkt die Rangliste öffnen
  function ankunftPruefen() {
    let a = null;
    try { a = JSON.parse(localStorage.getItem('planer_ranglisteOeffnen') || 'null'); } catch (e) {}
    if (!a || !a.seite || Date.now() - (a.zeit || 0) > 20000) return;
    if (!location.pathname.endsWith('/' + a.seite) && !location.pathname.endsWith(a.seite)) return;
    try { localStorage.removeItem('planer_ranglisteOeffnen'); } catch (e) {}
    setTimeout(() => {
      if (String(a.knopf).startsWith('fn:')) { const f = window[a.knopf.slice(3)]; if (typeof f === 'function') f(); }
      else { const b = document.querySelector(a.knopf); if (b) b.click(); }
    }, 700);
  }
  if (document.readyState === 'complete') ankunftPruefen(); else window.addEventListener('load', ankunftPruefen);
  stil();
  return { personen, person, istKind, familie, von, anzahl, liste, punkteHtml, editor, ranglisteOeffnen, zahlText, SMILEYS, ich, abgleichen, ichWert, ichSetzen };
})();
