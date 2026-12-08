// ==================== 🧮 ANBAURECHNER (v520) ====================
// Wie viel von welchem Gemüse für unseren Haushalt? Richtwerte aus Gartenratgebern
// (Ertrag je Pflanze/Reihenmeter/m², Verbrauch je erwachsener Person und Saison).
// Echte Ernten schwanken je nach Sorte, Boden und Sommer um etwa ±30 %.
// Daten je Garten: gardens[id].anbauPlan = { jahr, erw, kinder, nasch, items: { Name: 'naschen'|'saison'|'vorrat' } }

// e: Einheit ('pfl' Pflanzen, 'reihe' Reihenmeter, 'm2' Quadratmeter, 'fix' feste Stückzahl pro Haushalt)
// y: Ertrag in kg je Einheit · b: Verbrauch kg je Erwachsenem bei „Saison“ · f: Fläche m² je Einheit
// v: Vorrats-Faktor (0 = nicht lagerfähig) · s: Folgesaaten [Anzahl Sätze, Abstand Wochen]
// m: Ernte [von, bis] Monat · l: Schwierigkeit 1–3 · k: kinderfreundlich (Naschbeet) · j: Jungpflanze kaufen statt säen
const ANBAU_DATEN = {
  'Tomate':        { g: 'frucht', e: 'pfl', y: 3, b: 6, f: 0.36, v: 2.5, m: [7, 10], l: 2, k: 1, j: 1, tipp: 'Cocktailtomaten tragen am längsten und sind der Kinder-Hit.' },
  'Gurke':         { g: 'frucht', e: 'pfl', y: 3, b: 4, f: 0.5, v: 1.5, m: [7, 9], l: 2, k: 1, j: 1 },
  'Zucchini':      { g: 'frucht', e: 'pfl', y: 6, b: 4, f: 1, v: 1.3, m: [6, 9], l: 1, j: 1, tipp: 'Eine Pflanze reicht für die meisten Familien – mehr wird schnell zu viel.' },
  'Paprika':       { g: 'frucht', e: 'pfl', y: 1, b: 2, f: 0.2, v: 1.5, m: [8, 10], l: 2, j: 1 },
  'Chili':         { g: 'frucht', e: 'pfl', y: 0.3, b: 0.15, f: 0.15, v: 2, m: [8, 10], l: 2, j: 1 },
  'Aubergine':     { g: 'frucht', e: 'pfl', y: 1.5, b: 1, f: 0.3, v: 0, m: [8, 9], l: 3, j: 1 },
  'Kürbis':        { g: 'frucht', e: 'pfl', y: 8, b: 3, f: 2, v: 2, m: [9, 10], l: 1, k: 1, tipp: 'Braucht viel Platz – gut am Kompost oder Beetrand.' },
  'Mais':          { g: 'frucht', e: 'pfl', y: 0.3, b: 1, f: 0.12, v: 1.5, m: [8, 9], l: 1, k: 1, tipp: 'In Blöcken statt Reihen pflanzen – das hilft der Bestäubung.' },
  'Erbsen':        { g: 'huelse', e: 'reihe', y: 0.5, b: 1.5, f: 0.4, v: 2, m: [6, 7], l: 1, k: 1, s: [2, 3] },
  'Bohnen':        { g: 'huelse', e: 'reihe', y: 1, b: 3, f: 0.4, v: 2, m: [7, 9], l: 1, s: [3, 3] },
  'Kartoffel':     { g: 'wurzel', e: 'pfl', y: 1, b: 15, f: 0.2, v: 3, m: [7, 9], l: 1, k: 1, j: 1, tipp: 'Platzfresser: Für Vorrat lieber auf einem eigenen Acker- oder Kübel-Stück.' },
  'Süßkartoffel':  { g: 'wurzel', e: 'pfl', y: 1, b: 2, f: 0.5, v: 1.5, m: [9, 10], l: 2, j: 1 },
  'Karotte':       { g: 'wurzel', e: 'reihe', y: 1.5, b: 5, f: 0.3, v: 2, m: [6, 10], l: 2, k: 1, s: [2, 6] },
  'Rote Bete':     { g: 'wurzel', e: 'reihe', y: 2, b: 1.5, f: 0.3, v: 2, m: [7, 10], l: 1, s: [2, 6] },
  'Radieschen':    { g: 'wurzel', e: 'reihe', y: 0.5, b: 1.5, f: 0.2, v: 0, m: [4, 9], l: 1, k: 1, s: [8, 2], tipp: 'Wächst in 4 Wochen – ideal für ungeduldige Kinder.' },
  'Rettich':       { g: 'wurzel', e: 'pfl', y: 0.3, b: 1, f: 0.06, v: 0, m: [5, 10], l: 1, s: [3, 4] },
  'Sellerie':      { g: 'wurzel', e: 'pfl', y: 0.6, b: 1, f: 0.16, v: 1.5, m: [9, 10], l: 3, j: 1 },
  'Zwiebel':       { g: 'lauch', e: 'reihe', y: 1.5, b: 5, f: 0.3, v: 2, m: [7, 8], l: 1 },
  'Knoblauch':     { g: 'lauch', e: 'pfl', y: 0.05, b: 0.5, f: 0.02, v: 1.5, m: [7, 7], l: 1 },
  'Lauch (Porree)': { g: 'lauch', e: 'pfl', y: 0.3, b: 2, f: 0.06, v: 1.5, m: [9, 12], l: 2, j: 1 },
  'Salat':         { g: 'blatt', e: 'pfl', y: 0.4, b: 6, f: 0.09, v: 0, m: [5, 10], l: 1, s: [6, 3] },
  'Feldsalat':     { g: 'blatt', e: 'm2', y: 1, b: 1, f: 1, v: 0, m: [10, 3], l: 1 },
  'Rucola':        { g: 'blatt', e: 'm2', y: 1, b: 0.5, f: 1, v: 0, m: [5, 10], l: 1, s: [4, 4] },
  'Spinat':        { g: 'blatt', e: 'm2', y: 1.5, b: 2, f: 1, v: 1.5, m: [4, 11], l: 1, s: [2, 20] },
  'Mangold':       { g: 'blatt', e: 'pfl', y: 1.5, b: 1.5, f: 0.12, v: 0, m: [6, 11], l: 1 },
  'Kohlrabi':      { g: 'kohl', e: 'pfl', y: 0.3, b: 2, f: 0.09, v: 0, m: [5, 10], l: 1, k: 1, s: [3, 4], j: 1 },
  'Brokkoli':      { g: 'kohl', e: 'pfl', y: 0.5, b: 2, f: 0.2, v: 1.5, m: [7, 10], l: 2, j: 1 },
  'Blumenkohl':    { g: 'kohl', e: 'pfl', y: 0.8, b: 2, f: 0.25, v: 1.5, m: [7, 10], l: 3, j: 1 },
  'Weißkohl':      { g: 'kohl', e: 'pfl', y: 2, b: 2, f: 0.25, v: 2, m: [8, 11], l: 2, j: 1 },
  'Rotkohl':       { g: 'kohl', e: 'pfl', y: 1.5, b: 1.5, f: 0.25, v: 2, m: [9, 11], l: 2, j: 1 },
  'Spitzkohl':     { g: 'kohl', e: 'pfl', y: 1, b: 1.5, f: 0.2, v: 0, m: [6, 9], l: 2, j: 1 },
  'Fenchel':       { g: 'kohl', e: 'pfl', y: 0.3, b: 1, f: 0.09, v: 0, m: [7, 10], l: 2 },
  'Basilikum':     { g: 'kraut', e: 'pfl', y: 0.2, b: 0.3, f: 0.06, v: 1.5, m: [6, 9], l: 2, j: 1 },
  'Petersilie':    { g: 'kraut', e: 'pfl', y: 0.3, b: 0.4, f: 0.06, v: 1.5, m: [6, 11], l: 1 },
  'Schnittlauch':  { g: 'kraut', e: 'fix', n: 2, y: 0.3, f: 0.06, v: 0, m: [4, 10], l: 1, k: 1 },
  'Dill':          { g: 'kraut', e: 'fix', n: 3, y: 0.1, f: 0.06, v: 0, m: [6, 9], l: 1 },
  'Thymian':       { g: 'kraut', e: 'fix', n: 1, y: 0.1, f: 0.09, v: 0, m: [5, 10], l: 1 },
  'Minze':         { g: 'kraut', e: 'fix', n: 1, y: 0.3, f: 0.25, v: 0, m: [5, 10], l: 1, k: 1, tipp: 'Wuchert – am besten in einen Kübel oder eine Wurzelsperre.' },
  'Erdbeere':      { g: 'beere', e: 'pfl', y: 0.3, b: 3, f: 0.12, v: 1.5, m: [6, 7], l: 1, k: 1, j: 1, tipp: 'Mehrjährig: einmal pflanzen, 3–4 Jahre ernten.' },
  'Himbeere':      { g: 'beere', e: 'pfl', y: 1, b: 2, f: 0.5, v: 1.5, m: [7, 9], l: 1, k: 1, j: 1 },
  'Johannisbeere': { g: 'beere', e: 'pfl', y: 3, b: 1.5, f: 1.5, v: 1.5, m: [6, 7], l: 1, k: 1, j: 1 },
  'Heidelbeere':   { g: 'beere', e: 'pfl', y: 1.5, b: 1, f: 1, v: 1.5, m: [7, 8], l: 2, k: 1, j: 1, tipp: 'Braucht saure Moorbeet-Erde – im Kübel am einfachsten.' },
};
const ANBAU_GRUPPEN = { frucht: '🍅 Fruchtgemüse', huelse: '🫛 Hülsenfrüchte', wurzel: '🥕 Wurzeln & Knollen', lauch: '🧅 Zwiebeln & Lauch', blatt: '🥬 Salat & Blatt', kohl: '🥦 Kohl & Co.', kraut: '🌿 Kräuter', beere: '🍓 Beeren' };
const ANBAU_ZIELE = { naschen: { icon: '🥗', label: 'Naschen', f: 0.35 }, saison: { icon: '🍅', label: 'Saison', f: 1 }, vorrat: { icon: '🫙', label: 'Vorrat', f: null } };
const ANBAU_NASCH = ['Tomate', 'Erdbeere', 'Erbsen', 'Radieschen', 'Gurke', 'Karotte', 'Kohlrabi', 'Himbeere'];
const ANBAU_MON = ['', 'Jan', 'Feb', 'März', 'Apr', 'Mai', 'Juni', 'Juli', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

function anbauPlan() {
  const g = gardens[currentGardenId] || {};
  if (!g.anbauPlan) g.anbauPlan = { jahr: jahresplanZieljahr(), erw: 2, kinder: 0, nasch: false, items: {} };
  g.anbauPlan.items = g.anbauPlan.items || {};
  return g.anbauPlan;
}
function anbauNamen() { const g = gardens[currentGardenId] || {}; return new Set(Object.keys((g.anbauPlan && g.anbauPlan.items) || {})); }
function anbauSym(name) { return (PLANTS.find(p => p.name === name) || {}).sym || '🌱'; }
function anbauZahl(x, st) { return x.toLocaleString('de-DE', { maximumFractionDigits: st == null ? 1 : st }); }
function anbauVorschlagStart() {
  // Erstbefüllung: eure Lieblinge (oft angebaut) und was im Jahresplan steht
  const p = anbauPlan();
  if (Object.keys(p.items).length) return;
  const lieb = typeof jahresplanLieblinge === 'function' ? jahresplanLieblinge() : {};
  Object.keys(lieb).filter(n => ANBAU_DATEN[n] && lieb[n] >= 2).slice(0, 8).forEach(n => { p.items[n] = 'saison'; });
  getCurrentBeds().forEach(b => (b.jahresplan && b.jahresplan.pflanzen || []).forEach(n => { if (ANBAU_DATEN[n] && !p.items[n]) p.items[n] = 'saison'; }));
  let liste = window.PLANER_PERSONEN; if (!liste) { try { liste = JSON.parse(localStorage.getItem('planer_personenListe') || '[]'); } catch (e) { liste = []; } }
  const pers = (liste || []).filter(x => x && x.id && x.id !== 'familie');
  // Kinder laut Kinderecke, sonst: die ersten zwei sind Erwachsene
  let kinderIds = []; try { kinderIds = (JSON.parse(localStorage.getItem('kinder_einstellungen') || '{}') || {}).kinder || []; } catch (e) {}
  if (pers.length) {
    const k = pers.filter(x => kinderIds.includes(x.id)).length;
    if (kinderIds.length) { p.kinder = k; p.erw = Math.max(1, pers.length - k); }
    else { p.erw = Math.max(1, Math.min(pers.length, 2)); p.kinder = Math.max(0, pers.length - p.erw); }
  }
}
function anbauBerechnen(name, ziel, plan) {
  const d = ANBAU_DATEN[name]; if (!d) return null;
  const pers = (plan.erw || 0) + (plan.kinder || 0) * 0.5;
  let einheiten, kg;
  if (d.e === 'fix') { einheiten = d.n * (ziel === 'naschen' ? 1 : pers > 4 ? 2 : 1); kg = einheiten * d.y; }
  else {
    const fz = ziel === 'vorrat' ? (d.v || 1) : ANBAU_ZIELE[ziel].f;
    const bedarf = d.b * pers * fz;
    einheiten = bedarf / d.y;
    if (d.e === 'pfl') einheiten = Math.max(1, Math.ceil(einheiten));
    else if (d.e === 'reihe') einheiten = Math.max(1, Math.ceil(einheiten * 2) / 2);
    else einheiten = Math.max(0.5, Math.ceil(einheiten * 4) / 4);
    kg = einheiten * d.y;
  }
  const flaeche = einheiten * d.f;
  const einheitText = d.e === 'reihe' ? anbauZahl(einheiten) + ' m Reihe' : d.e === 'm2' ? anbauZahl(einheiten) + ' m²' : einheiten + (einheiten === 1 ? ' Pflanze' : ' Pflanzen');
  // Folgesaaten: gleichmäßig auf die Sätze verteilen
  let folge = null;
  if (d.s && d.s[0] > 1 && ziel !== 'naschen' || d.s && ziel === 'naschen' && d.s[0] > 3) {
    const saetze = ziel === 'naschen' ? Math.ceil(d.s[0] / 2) : d.s[0], abstand = ziel === 'naschen' ? d.s[1] * 2 : d.s[1];
    const je = d.e === 'pfl' ? Math.max(1, Math.round(einheiten / saetze)) : Math.round(einheiten / saetze * 4) / 4;
    folge = { saetze, abstand, je, text: (d.e === 'pfl' ? je + (je === 1 ? ' Pflanze' : ' Pflanzen') : anbauZahl(je) + (d.e === 'reihe' ? ' m' : ' m²')) + (abstand >= 8 ? ' im Frühjahr und im Spätsommer' : ' alle ' + abstand + ' Wochen'), daten: anbauSaatTermine(name, saetze, abstand) };
  }
  return { name, d, ziel, einheiten, kg, flaeche, einheitText, folge };
}
function anbauSaatTermine(name, saetze, abstand) {
  const so = typeof SOWING !== 'undefined' && SOWING[name];
  const r = so && (so.direktsaat || so.vorziehen);
  if (!r) return [];
  const jahr = anbauPlan().jahr || jahresplanZieljahr();
  const start = new Date(jahr, r[0] - 1, 15), ende = new Date(jahr, (r[1] || r[0]) - 1, 28);
  const out = [];
  if (abstand >= 8) { out.push(start); const herbst = new Date(jahr, 7, 15); if (herbst > start) out.push(herbst); return out.slice(0, saetze); }
  for (let i = 0; i < saetze; i++) { const d = new Date(start); d.setDate(d.getDate() + i * abstand * 7); if (d > ende && i > 0) break; out.push(d); }
  return out;
}
function anbauBeetFlaeche() {
  const beete = getCurrentBeds().filter(b => b.kind !== 'struktur').filter(b => {
    const namen = [...(b.plants || []), ...(b.history || [])].map(p => p.name).filter(Boolean);
    if (!namen.length) return true; // leere Beete zählen mit
    return namen.some(n => { const p = PLANTS.find(x => x.name === lexKatalogName(n)); return p && /Gemüse|Kräuter|Beeren/.test(p.cat); });
  });
  return { m2: beete.reduce((s, b) => s + bedAreaPx2(b) / 10000, 0), anzahl: beete.length };
}

// ---------- Darstellung ----------
let anbauOffen = false;
function anbauRender() {
  const box = document.getElementById('anbauWrap'); if (!box) return;
  anbauVorschlagStart();
  const p = anbauPlan();
  const gewaehlt = Object.keys(p.items).filter(n => ANBAU_DATEN[n]);
  const erg = gewaehlt.map(n => anbauBerechnen(n, p.items[n], p)).filter(Boolean)
    .sort((a, b) => Object.keys(ANBAU_GRUPPEN).indexOf(a.d.g) - Object.keys(ANBAU_GRUPPEN).indexOf(b.d.g) || a.name.localeCompare(b.name, 'de'));
  const summe = erg.reduce((s, e) => s + e.flaeche, 0), kg = erg.reduce((s, e) => s + e.kg, 0);
  const beet = anbauBeetFlaeche();
  const pers = p.erw + p.kinder;
  let h = `<button type="button" class="gc-zurueck" onclick="showView('planen')">← Planen &amp; Ernten</button>
    <div class="hub-kopf"><h2>🧮 Anbaurechner ${p.jahr}</h2><p>Wie viel von welchem Gemüse? Richtwerte für euren Haushalt – die echte Ernte schwankt je nach Sorte, Boden und Sommer um etwa ±30 %.</p></div>
    <div class="gc-karte"><div class="gc-titel">👪 Haushalt</div>
      <div class="ab-haushalt">
        <div class="ab-stepper"><span>Erwachsene</span><button type="button" onclick="anbauSetze('erw',-1)">−</button><b>${p.erw}</b><button type="button" onclick="anbauSetze('erw',1)">＋</button></div>
        <div class="ab-stepper"><span>Kinder <small>(zählen halb)</small></span><button type="button" onclick="anbauSetze('kinder',-1)">−</button><b>${p.kinder}</b><button type="button" onclick="anbauSetze('kinder',1)">＋</button></div>
      </div>
      <label class="gc-haken"><input type="checkbox" ${p.nasch ? 'checked' : ''} onchange="anbauNasch(this.checked)"> 🧒 Kinder-Naschbeet (Cocktailtomaten, Erdbeeren, Zuckererbsen, Radieschen …)</label>
      <div class="ab-ziele">${Object.entries(ANBAU_ZIELE).map(([id, z]) => `<span><b>${z.icon} ${z.label}</b> ${id === 'naschen' ? 'ab und zu frisch aus dem Garten' : id === 'saison' ? 'im Sommer kaum kaufen' : 'zusätzlich einkochen, einfrieren, einlagern'}</span>`).join('')}</div>
    </div>`;
  // Ergebnis
  h += `<div class="gc-karte"><div class="gc-titel-zeile"><span class="gc-titel">🧺 Euer Anbau für ${pers} ${pers === 1 ? 'Person' : 'Personen'}</span><button type="button" class="gc-knopf" style="margin:0" onclick="anbauOffen=!anbauOffen;anbauRender()">${anbauOffen ? '✓ Fertig' : '＋ Gemüse wählen'}</button></div>`;
  if (anbauOffen || !erg.length) {
    h += Object.entries(ANBAU_GRUPPEN).map(([g, lab]) => `<div class="gc-unter">${lab}</div><div class="ab-chips">${Object.keys(ANBAU_DATEN).filter(n => ANBAU_DATEN[n].g === g).map(n => `<button type="button" class="ab-chip${p.items[n] ? ' an' : ''}" onclick="anbauUmschalten(${jsAttrStr(n).replace(/"/g, '&quot;')})">${anbauSym(n)} ${escapeHtml(n)}${ANBAU_DATEN[n].k ? ' 🧒' : ''}</button>`).join('')}</div>`).join('');
    h += '<div class="gc-fuss" style="padding:8px 0 0">🧒 = beliebt bei Kindern</div>';
  }
  if (erg.length) {
    h += erg.map(e => {
      const z = (id) => `<button type="button" class="ab-z${e.ziel === id ? ' an' : ''}" ${id === 'vorrat' && !e.d.v ? 'disabled title="nicht lagerfähig"' : ''} onclick="anbauZiel(${jsAttrStr(e.name).replace(/"/g, '&quot;')},'${id}')">${ANBAU_ZIELE[id].icon}</button>`;
      const sterne = '●'.repeat(e.d.l) + '○'.repeat(3 - e.d.l);
      return `<div class="ab-zeile"><div class="ab-kopf"><span class="ab-sym">${anbauSym(e.name)}</span><span class="ab-name"><b>${escapeHtml(e.name)}</b><small>${e.d.j ? '🪴 Jungpflanzen' : '🌰 Saatgut'} · Anspruch <span title="1 leicht – 3 anspruchsvoll">${sterne}</span></small></span><span class="ab-ziele-wahl">${z('naschen')}${z('saison')}${z('vorrat')}</span></div>
        <div class="ab-wert"><b>${e.einheitText}</b><span>${anbauZahl(e.flaeche)} m²</span><span>≈ ${anbauZahl(e.kg, e.kg < 2 ? 1 : 0)} kg</span><span>${ANBAU_MON[e.d.m[0]]}–${ANBAU_MON[e.d.m[1]]}</span></div>
        ${e.folge ? `<div class="ab-folge">🔁 ${e.folge.saetze} Sätze: ${escapeHtml(e.folge.text)}${e.folge.daten.length ? ' (ab ' + e.folge.daten[0].getDate() + '.' + (e.folge.daten[0].getMonth() + 1) + '.)' : ''}</div>` : ''}
        ${e.d.tipp ? `<div class="ab-tipp">💡 ${escapeHtml(e.d.tipp)}</div>` : ''}</div>`;
    }).join('');
  }
  h += '</div>';
  if (erg.length) {
    // Summe & Abgleich mit den Beeten
    const passt = beet.m2 >= summe;
    const gross = erg.slice().sort((a, b) => b.flaeche - a.flaeche).slice(0, 3);
    const kuebel = erg.filter(e => /Tomate|Paprika|Chili|Erdbeere|Heidelbeere|Basilikum|Minze|Kartoffel/.test(e.name));
    h += `<div class="gc-karte"><div class="gc-titel">📏 Platz</div>
      <div class="ab-summe"><div><b>${anbauZahl(summe)} m²</b><span>braucht ihr</span></div><div><b>${anbauZahl(beet.m2)} m²</b><span>${beet.anzahl} Gemüsebeet${beet.anzahl === 1 ? '' : 'e'}</span></div><div><b>≈ ${anbauZahl(kg, 0)} kg</b><span>Ernte</span></div></div>
      <div class="gc-b-spur" style="height:12px;margin:10px 0 4px"><span style="width:${Math.min(100, beet.m2 ? summe / beet.m2 * 100 : 100)}%;background:${passt ? '#5e9a4a' : '#c0392b'}"></span></div>
      <div class="gc-tipp">${!beet.anzahl ? '🗺️ Zeichnet eure Beete unter „Mein Garten“ ein, dann vergleicht der Rechner mit eurer Fläche.' : passt ? '✅ Passt in eure Beete' + (beet.m2 - summe > 1 ? ' – es bleiben ca. ' + anbauZahl(beet.m2 - summe) + ' m² für Blumen, Gründüngung oder mehr.' : '.') : '⚠️ Es fehlen ca. ' + anbauZahl(summe - beet.m2) + ' m². Am meisten Platz brauchen: ' + gross.map(e => e.name + ' (' + anbauZahl(e.flaeche) + ' m²)').join(', ') + '.'}</div>
      ${!passt && kuebel.length ? '<div class="gc-tipp">🪴 In Kübel oder auf den Balkon passen: ' + kuebel.map(e => escapeHtml(e.name)).join(', ') + '.</div>' : ''}
      ${!passt ? '<div class="gc-tipp">💡 Ein Ziel kleiner wählen (🫙 → 🍅 → 🥗) spart oft am meisten Fläche.</div>' : ''}
    </div>
    <div class="gc-karte"><div class="gc-titel">✅ Übernehmen</div>
      <button type="button" class="ab-aktion" onclick="anbauInPlan()">🗺️ In den Plan für ${p.jahr} übernehmen<small>markiert die Auswahl bei den Beet-Vorschlägen mit 🧮</small></button>
      <button type="button" class="ab-aktion" onclick="anbauEinkauf()">🛒 Saatgut &amp; Jungpflanzen auf die Einkaufsliste<small>nur was ihr noch nicht im Saatgut-Vorrat habt</small></button>
      <button type="button" class="ab-aktion" onclick="anbauFolgesaatenTermine()">📅 Folgesaaten als Erinnerung in den Kalender<small>${erg.filter(e => e.folge && e.folge.daten.length).reduce((s, e) => s + e.folge.daten.length, 0)} Termine, z. B. „🌱 Salat säen (Satz 2/6)“</small></button>
    </div>`;
  }
  h += '<div class="gc-fuss">Richtwerte: Ertrag je Pflanze bzw. Reihenmeter und Verbrauch je erwachsener Person und Saison, gemittelt aus gängigen Gartenratgebern. Kräuter rechnen mit festen Stückzahlen pro Haushalt. Folgesaaten verteilen die Menge, damit nicht alles auf einmal reif wird.</div>';
  box.innerHTML = h;
}
function anbauSetze(feld, d) { const p = anbauPlan(); p[feld] = Math.max(feld === 'erw' ? 1 : 0, Math.min(12, (p[feld] || 0) + d)); saveData(); anbauRender(); }
function anbauUmschalten(name) { const p = anbauPlan(); if (p.items[name]) delete p.items[name]; else p.items[name] = 'saison'; saveData(); anbauRender(); }
function anbauZiel(name, ziel) { const p = anbauPlan(); p.items[name] = ziel; saveData(); anbauRender(); }
function anbauNasch(an) {
  const p = anbauPlan(); p.nasch = an;
  ANBAU_NASCH.forEach(n => { if (an && !p.items[n]) p.items[n] = 'naschen'; if (!an && p.items[n] === 'naschen') delete p.items[n]; });
  saveData(); anbauRender();
}
function anbauInPlan() {
  const p = anbauPlan(); p.jahr = jahresplanZieljahr(); p.uebernommen = new Date().toISOString(); saveData();
  showTempStatus('🗺️ Übernommen – im „Plan für ' + p.jahr + '“ sind die Gemüse mit 🧮 markiert.', 5);
  if (typeof jahresplanOeffnen === 'function') jahresplanOeffnen();
}
function anbauEinkauf() {
  const p = anbauPlan();
  const vorhanden = new Set((seedInventory || []).map(e => lexKatalogName((e.plant || '').trim())));
  let listen = []; try { listen = JSON.parse(localStorage.getItem('einkauf_listen') || '[]') || []; } catch (e) {}
  if (!listen.length) listen = [{ id: 'l' + Date.now(), name: 'Wocheneinkauf', items: [] }];
  const liste = listen.find(l => l.id === localStorage.getItem('einkauf_aktiveListe')) || listen[0];
  liste.items = liste.items || [];
  let n = 0;
  Object.keys(p.items).forEach(name => {
    const e = anbauBerechnen(name, p.items[name], p); if (!e) return;
    if (!e.d.j && vorhanden.has(name)) return;
    const text = e.d.j ? name + ' Jungpflanzen' : name + ' Saatgut';
    if (liste.items.some(i => !i.erledigt && (i.name || '').toLowerCase() === text.toLowerCase())) return;
    liste.items.push({ id: 'i' + Date.now() + Math.random().toString(36).slice(2, 7), name: text, menge: e.d.j ? String(e.einheiten) : '1', einheit: e.d.j ? 'Stück' : 'Tüte', kategorie: 'sonstiges', erledigt: false, hinzugefuegtVon: (typeof gartenIchBin === 'function' && gartenIchBin()) || null });
    n++;
  });
  localStorage.setItem('einkauf_listen', JSON.stringify(listen));
  if (window._einkaufSync) window._einkaufSync.melde();
  showTempStatus(n ? '🛒 ' + n + ' Einträge stehen auf „' + (liste.name || 'Einkaufsliste') + '“' : '🛒 Alles schon da oder auf der Liste', 5);
}
function anbauFolgesaatenTermine() {
  const p = anbauPlan();
  let ev = typeof gartenTermineLaden === 'function' ? gartenTermineLaden() : [];
  ev = ev.filter(e => !(e && String(e.id || '').indexOf('t_anbau_' + p.jahr + '_') === 0));
  let n = 0;
  Object.keys(p.items).forEach(name => {
    const e = anbauBerechnen(name, p.items[name], p); if (!e || !e.folge) return;
    e.folge.daten.forEach((d, i) => {
      const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      if (iso < pflanzIsoHeute()) return;
      ev.push({ id: 't_anbau_' + p.jahr + '_' + name.replace(/\W+/g, '') + '_' + i, title: '🌱 ' + name + ' säen (Satz ' + (i + 1) + '/' + e.folge.daten.length + ')', date: iso, allDay: false, startTime: gartenErinnerungsUhrzeit(), endTime: '', wer: 'familie', location: '', notes: 'Anbaurechner: ' + e.folge.text, erinnerung: 0, recurrence: { freq: 'keine', until: null }, quelle: 'garten' });
      n++;
    });
  });
  gartenTermineSpeichern(ev);
  showTempStatus(n ? '📅 ' + n + ' Folgesaat-Erinnerungen stehen im Kalender' : '📅 Keine Folgesaaten in der Auswahl', 5);
}

// ---------- Anbindung: eigene Ansicht + Kachel ----------
(function () {
  const altShow = window.showView;
  if (typeof altShow === 'function') window.showView = function (name) {
    if (name === 'anbau' && !document.getElementById('view-anbau')) {
      const v = document.createElement('div'); v.className = 'view'; v.id = 'view-anbau';
      v.innerHTML = '<div class="zimmer-wrap" id="anbauWrap"></div>';
      const ref = document.getElementById('view-planen'); ref.parentNode.insertBefore(v, ref);
    }
    const r = altShow.apply(this, arguments);
    if (name === 'anbau') { anbauRender(); window.scrollTo({ top: 0 }); }
    return r;
  };
})();
