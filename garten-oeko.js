// ==================== 🐝 ÖKOLOGISCHER WERT (v521) ====================
// Zeigt je Pflanze einen Öko-Wert (1–5 🐝) mit Aufschlüsselung (heimisch, Bienen, Falter/Raupen, Vögel),
// Schalter für gefüllte/ungefüllte Blüten, „Wer profitiert?“, Giftig-Hinweis, Kartenebene und fließt in den Garten-Check.
// Daten: OEKO_WERT / OEKO_ALIAS in pflanzendaten.js. Pflanze: p.bluetenform = 'ungefuellt' | 'gefuellt' (optional).
'use strict';

const OEKO_STUFEN = ['', 'sehr gering', 'gering', 'mittel', 'hoch', 'sehr hoch'];
const OEKO_FARBEN = ['', '#b8574a', '#d39a3a', '#b9b23e', '#6aa04a', '#2f8a46'];
const OEKO_HEIMISCH = { ja: ['🌿', 'heimisch'], teils: ['🌱', 'Wildform heimisch'], nein: ['🌍', 'nicht heimisch'] };

// Giftig-Liste der Karte um den Faulbaum ergänzen
if (typeof GIFTIG_KINDER !== 'undefined' && !GIFTIG_KINDER.some(([re]) => re.test('faulbaum'))) {
  GIFTIG_KINDER.push([/faulbaum|frangula/, 1, 'Beeren, Rinde und Blätter giftig (stark abführend)']);
  if (typeof giftCache !== 'undefined') giftCache.clear();
}

function oekoEintrag(name) {
  const n = String(name || '').trim();
  if (!n) return null;
  if (OEKO_WERT[n]) return { key: n, e: OEKO_WERT[n] };
  const k = typeof pflanzenSchluesselFinden === 'function' ? pflanzenSchluesselFinden(n, OEKO_WERT) : null;
  if (k) return { key: k, e: OEKO_WERT[k] };
  const kat = typeof lexKatalogName === 'function' ? lexKatalogName(n) : n;
  if (OEKO_WERT[kat]) return { key: kat, e: OEKO_WERT[kat] };
  const ali = PFLANZEN_BEDINGUNGEN_ALIAS[n.toLowerCase()];
  if (ali && OEKO_WERT[ali]) return { key: ali, e: OEKO_WERT[ali] };
  const l = n.toLowerCase();
  const t = OEKO_ALIAS.find(([re]) => re.test(l));
  return t && OEKO_WERT[t[1]] ? { key: t[1], e: OEKO_WERT[t[1]] } : null;
}
const oekoTierCache = new Map();
function oekoTiere(name) {
  const n = String(name || '').trim();
  if (!n || typeof tiereFuerPflanze !== 'function') return [];
  if (!oekoTierCache.has(n)) oekoTierCache.set(n, tiereFuerPflanze(n));
  return oekoTierCache.get(n);
}

// Liefert { w, wUngefuellt, wGefuellt, offen, teile:{b,f,v}, h, tx, alt, geschaetzt, key } oder null
function oekoWert(name, plant) {
  const n = String(name || '').trim();
  if (!n) return null;
  const tr = oekoEintrag(n);
  if (tr) {
    const e = tr.e, hatForm = typeof e.g === 'number';
    const form = plant && plant.bluetenform;
    let w = e.w, offen = false;
    if (hatForm && form === 'gefuellt') w = e.g;
    else if (hatForm && form !== 'ungefuellt') { w = Math.round((e.w + e.g) / 2); offen = true; }
    return { w, wUngefuellt: e.w, wGefuellt: hatForm ? e.g : null, offen, teile: { b: e.b, f: e.f, v: e.v }, h: e.h, tx: e.tx, alt: e.alt || '', geschaetzt: false, key: tr.key };
  }
  // Schätzung aus vorhandenen Daten
  const kat = typeof lexKatalogName === 'function' ? lexKatalogName(n) : n;
  const si = (typeof STAUDEN_INFO !== 'undefined' && (STAUDEN_INFO[n] || STAUDEN_INFO[kat])) || null;
  const def = PLANTS.find(p => p.name === kat || p.name === n);
  if (!si && !def && !oekoTiere(n).length) return null; // ganz unbekannte eigene Pflanze: lieber nichts behaupten
  const bluete = typeof BLUETEZEIT !== 'undefined' && (BLUETEZEIT[n] || BLUETEZEIT[kat]);
  const tiere = oekoTiere(n);
  const heim = !!(si && si.heimisch);
  const falter = tiere.filter(t => t.kat === 'falter').length, voegel = tiere.filter(t => t.kat === 'voegel').length;
  const bienen = tiere.filter(t => t.kat === 'bienen' || t.kat === 'insekten').length;
  let w = 1 + (heim ? 2 : 0) + (bluete ? 1 : 0) + (tiere.length >= 2 ? 1 : 0) - (si && si.gras ? 1 : 0);
  w = Math.max(1, Math.min(5, w));
  const teile = { b: bluete ? Math.min(3, (heim ? 2 : 1) + (bienen ? 1 : 0)) : 0, f: Math.min(3, falter), v: Math.min(3, voegel) };
  return { w, wUngefuellt: w, wGefuellt: null, offen: false, teile, h: heim ? 'ja' : 'nein', tx: '', alt: '', geschaetzt: true, key: kat };
}

function oekoBienen(w, klein) {
  return `<span class="oeko-bienen${klein ? ' klein' : ''}" aria-label="Öko-Wert ${w} von 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= w ? 'an' : ''}">🐝</i>`).join('')}</span>`;
}
function oekoPunkte(n) { return '●●●'.slice(0, n) + '<span class="aus">' + '●●●'.slice(0, 3 - n) + '</span>'; }

// HTML-Block für Pflanzenpanel / Lexikon. ctx = { panel: 'beet'|'frei' } für den Blütenform-Schalter
function oekoBoxHtml(name, plant, ctx) {
  const o = oekoWert(name, plant);
  if (!o) return '';
  const hz = OEKO_HEIMISCH[o.h] || OEKO_HEIMISCH.nein;
  const wText = o.offen ? `${o.wGefuellt}–${o.wUngefuellt}` : o.w;
  let h = `<div class="oeko-box" style="border-left-color:${OEKO_FARBEN[o.w]}">
    <div class="oeko-kopf"><span class="oeko-titel">🐝 Ökologischer Wert</span>${oekoBienen(o.w)}</div>
    <div class="oeko-stufe" style="color:${OEKO_FARBEN[o.w]}">${wText} von 5 · ${o.offen ? 'je nach Blütenform' : OEKO_STUFEN[o.w]}${o.geschaetzt ? ' <span class="oeko-geschaetzt">(geschätzt)</span>' : ''}</div>
    <div class="oeko-teile">
      <span class="oeko-teil">${hz[0]} ${hz[1]}</span>
      <span class="oeko-teil" title="Nektar & Pollen">🐝 Bienen <b>${oekoPunkte(o.teile.b)}</b></span>
      <span class="oeko-teil" title="Nektar für Falter und Raupenfutter">🦋 Falter/Raupen <b>${oekoPunkte(o.teile.f)}</b></span>
      <span class="oeko-teil" title="Früchte, Samen, Nistplatz">🐦 Vögel <b>${oekoPunkte(o.teile.v)}</b></span>
    </div>`;
  if (o.tx) h += `<div class="oeko-text">${escapeHtml(o.tx)}</div>`;
  if (o.wGefuellt !== null && ctx && ctx.panel && plant) {
    const f = plant.bluetenform || '';
    h += `<div class="oeko-form"><span>Blüte:</span>
      <button type="button" class="saat-chip${f === 'ungefuellt' ? ' an' : ''}" onclick="oekoFormSetzen('${ctx.panel}','ungefuellt')">ungefüllt (${o.wUngefuellt} 🐝)</button>
      <button type="button" class="saat-chip${f === 'gefuellt' ? ' an' : ''}" onclick="oekoFormSetzen('${ctx.panel}','gefuellt')">gefüllt (${o.wGefuellt} 🐝)</button></div>`;
  } else if (o.wGefuellt !== null) {
    h += `<div class="oeko-text">💡 Ungefüllt ${o.wUngefuellt} 🐝 · gefüllt nur ${o.wGefuellt} 🐝 – beim Kauf auf offene Blüten mit sichtbarer Mitte achten.</div>`;
  }
  if (o.alt && (o.w <= 2 || (o.offen || (plant && plant.bluetenform === 'gefuellt')))) {
    const altKat = PLANTS.some(p => p.name === o.alt);
    h += `<div class="oeko-alt">🔁 Ökologisch besser: ${altKat ? `<button type="button" class="lex-link oeko-altlink" onclick="${ctx && ctx.lex ? 'lexPflanzeOeffnen' : 'lexikonOeffnen'}(${jsAttrStr(o.alt).replace(/"/g, '&quot;')})">${escapeHtml(o.alt)} ›</button>` : `<b>${escapeHtml(o.alt)}</b>`}</div>`;
  }
  const tiere = ctx && ctx.lex ? [] : oekoTiere(name);
  if (tiere.length) h += `<div class="oeko-wer"><b>Wer profitiert?</b><div class="lex-pchips">${tiere.slice(0, 8).map(t => `<button type="button" class="lex-pchip" onclick="lexAusfuehren(()=>tierDetailOeffnen('${t.id}'))">${t.icon} ${escapeHtml(t.name)}</button>`).join('')}</div></div>`;
  if (o.geschaetzt) h += `<div class="oeko-hinweis">Geschätzt aus Blütezeit, Herkunft und Tierlexikon.</div>`;
  return h + '</div>';
}

function oekoPanelPflanze(panel) {
  if (panel === 'frei') return typeof activeFreiPflanzeId !== 'undefined' && activeFreiPflanzeId ? getCurrentFreiPflanzen().find(f => f.id === activeFreiPflanzeId) : null;
  return typeof aktivePflanzeUndBeet === 'function' ? aktivePflanzeUndBeet().plant : null;
}
function oekoFormSetzen(panel, form) {
  const p = oekoPanelPflanze(panel);
  if (!p) return;
  if (p.bluetenform === form) delete p.bluetenform; else p.bluetenform = form;
  saveData();
  renderBedingungenHint(p.name || '', panel === 'frei' ? 'fpBedingungenHint' : 'bedingungenHint');
  if (typeof draw === 'function') draw();
}

// Pflanzenpanels: Öko-Box unter „Bevorzugt“
(function () {
  const orig = window.renderBedingungenHint;
  if (typeof orig !== 'function') return;
  window.renderBedingungenHint = function (plantName, targetId) {
    orig.apply(this, arguments);
    const box = document.getElementById(targetId);
    if (!box || !(plantName || '').trim()) return;
    const panel = targetId === 'fpBedingungenHint' ? 'frei' : 'beet';
    const html = oekoBoxHtml(plantName, oekoPanelPflanze(panel), { panel });
    if (!html) return;
    const link = box.querySelector('.lex-panel-link');
    if (link) link.insertAdjacentHTML('beforebegin', html); else box.insertAdjacentHTML('beforeend', html);
    box.style.display = 'block';
  };
})();

// Lexikon: Pflanzenseite mit Öko-Box + Giftig-Hinweis, Liste mit 🐝-Wert und Filter
(function () {
  const origSeite = window.lexPflanzeHtml;
  if (typeof origSeite === 'function') window.lexPflanzeHtml = function (name) {
    const h = origSeite.apply(this, arguments);
    const zusatz = (typeof giftHinweisHtml === 'function' ? giftHinweisHtml(name) : '') + oekoBoxHtml(name, null, { lex: true });
    if (!zusatz) return h;
    const i = h.indexOf('<div class="lex-karte lex-garten"');
    return i < 0 ? h + zusatz : h.slice(0, i) + `<div class="lex-oeko">${zusatz}</div>` + h.slice(i);
  };
  if (typeof LEX_KATS !== 'undefined' && !LEX_KATS.some(k => k[0] === 'oeko')) LEX_KATS.push(['oeko', '🐝 Hoher Öko-Wert']);
  const origListe = window.lexListeHtml;
  if (typeof origListe === 'function') window.lexListeHtml = function () {
    const filter = lexKat === 'oeko';
    if (filter) lexKat = 'alle';
    let h;
    try { h = origListe.apply(this, arguments); } finally { if (filter) lexKat = 'oeko'; }
    const box = document.createElement('div');
    box.innerHTML = h;
    if (filter) box.querySelectorAll('.lex-chips .saat-chip').forEach(b => b.classList.toggle('an', /lexKatSetzen\('oeko'\)/.test(b.getAttribute('onclick') || '')));
    box.querySelectorAll('.lex-zeile').forEach(z => {
      const nEl = z.querySelector('.lex-zeile-name');
      const o = nEl && oekoWert(nEl.textContent);
      if (filter && (!o || o.wUngefuellt < 4)) { z.remove(); return; }
      if (o) nEl.insertAdjacentHTML('afterend', `<span class="lex-oeko-wert" style="color:${OEKO_FARBEN[o.w]}" title="Öko-Wert ${o.w} von 5">🐝${o.offen ? o.wGefuellt + '–' + o.wUngefuellt : o.w}</span>`);
    });
    if (filter) {
      box.querySelectorAll('.lex-buchstabe').forEach(b => { const n = b.nextElementSibling; if (!n || !n.classList.contains('lex-zeile')) b.remove(); });
      const liste = box.querySelector('.lex-liste');
      if (liste) liste.insertAdjacentHTML('beforebegin', '<div class="lex-hinweis" style="margin:0 0 8px">Pflanzen mit 4–5 🐝: besonders wertvoll für Bienen, Falter und Vögel in Südwestdeutschland.</div>');
    }
    return box.innerHTML;
  };
})();

// Kartenebene „🐝 Öko-Wert“
if (typeof EBENEN !== 'undefined' && !EBENEN.some(e => e[0] === 'oeko')) {
  EBENEN.push(['oeko', '🐝', 'Öko-Wert der Pflanzen einfärben']);
  EBENEN_STANDARD_AUS.push('oeko');
}
function zeichneOekoMarker() {
  if (typeof ebene !== 'function' || !ebene('oeko')) return;
  const z = zoomFaktor();
  ctx.save();
  pflanzenPositionen().forEach(e => {
    const o = oekoWert(e.p.name, e.p);
    if (!o) return;
    const farbe = OEKO_FARBEN[o.w];
    const r = Math.min(e.r, 80) + 5 / z;
    ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, Math.PI * 2);
    ctx.globalAlpha = 0.18; ctx.fillStyle = farbe; ctx.fill(); ctx.globalAlpha = 1;
    ctx.lineWidth = 3 / z; ctx.strokeStyle = farbe; ctx.stroke();
    const bx = e.x - r * 0.72, by = e.y - r * 0.72, br = 8 / z;
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fillStyle = farbe; ctx.fill();
    ctx.lineWidth = 1.2 / z; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.font = 'bold ' + (10 / z) + 'px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff';
    ctx.fillText(String(o.w), bx, by + 0.5 / z);
  });
  ctx.restore();
}
(function () {
  const orig = window.zeichneGiftMarker;
  if (typeof orig === 'function') window.zeichneGiftMarker = function () { orig.apply(this, arguments); zeichneOekoMarker(); };
})();

// Garten-Check: Öko-Wert ersetzt den reinen „heimisch“-Zähler und fließt in den Naturgarten-Wert
function oekoGartenPflanzen() {
  const g = gardens[currentGardenId] || {};
  const alle = [];
  (g.beds || []).filter(b => b.kind !== 'struktur').forEach(b => (b.plants || []).forEach(p => p.name && alle.push(p)));
  (g.freiPflanzen || []).forEach(p => p.name && alle.push(p));
  const jeName = new Map();
  alle.forEach(p => { const n = p.name.trim(); const o = oekoWert(n, p); if (o && (!jeName.has(n) || o.w < jeName.get(n).o.w)) jeName.set(n, { n, p, o }); });
  return [...jeName.values()];
}
(function () {
  const orig = window.naturCheck;
  if (typeof orig !== 'function') return;
  window.naturCheck = function () {
    const r = orig.apply(this, arguments);
    const liste = oekoGartenPflanzen();
    const heimisch = liste.filter(x => x.o.h === 'ja').length;
    const schnitt = liste.length ? liste.reduce((s, x) => s + x.o.w, 0) / liste.length : 0;
    const teile = r.teile.filter(t => t.id !== 'heimisch').map(t => {
      if (t.id === 'bluehen') return Object.assign({}, t, { punkte: Math.round(t.punkte * 30 / 35), max: 30 });
      if (t.id === 'futter') return Object.assign({}, t, { punkte: Math.min(20, Math.round(t.punkte * 20 / 25)), max: 20 });
      return t;
    });
    const oekoPunkte = liste.length ? Math.round(Math.max(0, (schnitt - 1) / 4) * 15 + Math.min(5, heimisch)) : 0;
    teile.splice(2, 0, { id: 'oeko', icon: '🐝', name: 'Öko-Wert der Pflanzen', punkte: Math.min(20, oekoPunkte), max: 20,
      info: liste.length ? `Ø ${schnitt.toLocaleString('de-DE', { maximumFractionDigits: 1 })} von 5 🐝 · ${heimisch} heimische Art${heimisch === 1 ? '' : 'en'}` : 'noch keine Pflanzen' });
    r.teile = teile;
    r.note = gcRund(teile.reduce((s, t) => s + t.punkte, 0));
    r.oeko = { schnitt, liste };
    // Tipps: schwächste Pflanzen mit besserer Alternative
    liste.filter(x => x.o.alt && (x.o.w <= 2 || x.o.offen)).sort((a, b) => a.o.w - b.o.w).slice(0, 2).forEach(x => {
      r.tipps.push({ text: x.o.offen
        ? `${gcSym(x.o.key)} ${x.n}: Blütenform angeben – ungefüllt ${x.o.wUngefuellt} 🐝, gefüllt ${x.o.wGefuellt} 🐝 (ökologisch besser: ${x.o.alt})`
        : `${gcSym(x.o.key)} ${x.n} hat nur ${x.o.w} 🐝 – ökologisch besser: ${x.o.alt}`, plus: 3 });
    });
    if (heimisch < 5) {
      const ideen = ['Faulbaum', 'Hundsrose', 'Schafgarbe', 'Kartäuser-Nelke', 'Oregano', 'Weißdorn'].filter(n => !liste.some(x => x.n === n)).slice(0, 2);
      if (ideen.length) r.tipps.push({ text: `🌿 Mehr heimische Arten mit 5 🐝 – z. B. ${ideen.join(' oder ')}`, plus: 5 - heimisch });
    }
    r.tipps.sort((a, b) => b.plus - a.plus);
    return r;
  };
  const origHelfer = window.gcIstHelfer;
  if (typeof origHelfer === 'function') window.gcIstHelfer = function (name) {
    if (origHelfer.apply(this, arguments)) return true;
    const o = oekoWert(name);
    return !!(o && !o.geschaetzt && o.w >= 4);
  };
})();
