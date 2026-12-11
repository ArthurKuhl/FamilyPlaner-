// ==================== 📋 BEET-STECKBRIEF (v522) ====================
// Standort je Beet: Sonne, Ausrichtung, Erde, Feuchte, Kalk, Erdtiefe, Beetart → bed.standort
// Daraus: Eignung jeder Pflanze (Licht, Erde, Feuchte, Kalk, Tiefe, Wärme), Vorschläge „Passt in dieses Beet“,
// Warnungen für vorhandene Pflanzen, Bodentipps, Garten-Check-Kriterium „Standort“ und Beet-Empfehlung im Anbaurechner.
'use strict';

const BS_SONNE = { voll: ['☀️', 'volle Sonne', '6+ Std.'], sonnig: ['🌤️', 'sonnig', '4–6 Std.'], halb: ['⛅', 'halbschattig', '2–4 Std.'], schatten: ['☁️', 'schattig', '< 2 Std.'] };
const BS_RICHTUNG = { frei: 'frei stehend', N: 'Nord', NO: 'Nordost', O: 'Ost', SO: 'Südost', S: 'Süd', SW: 'Südwest', W: 'West', NW: 'Nordwest' };
const BS_ERDE = { normal: ['🌱', 'normaler Gartenboden'], lehm: ['🧱', 'lehmig / schwer'], sand: ['🏖️', 'sandig / leicht'], mager: ['🪨', 'mager / steinig'], humos: ['🍂', 'humos / Kompost'] };
const BS_FEUCHTE = { trocken: ['🌵', 'trocken'], normal: ['💧', 'normal'], feucht: ['💦', 'feucht'] };
const BS_PH = { kalk: ['🐚', 'kalkhaltig'], neutral: ['⚖️', 'neutral'], sauer: ['🍋', 'sauer'] };
const BS_TIEFE = { flach: ['unter 20 cm', 15], mittel: ['20–40 cm', 35], tief: ['40–60 cm', 55], sehrtief: ['über 60 cm', 80] };
const BS_ART = { boden: ['🟫', 'Gartenbeet'], hochbeet: ['🧱', 'Hochbeet'], kuebel: ['🪴', 'Kübel / Topf'] };
const BS_LICHT_FIT = { // Pflanzen-Licht × Beet-Sonne
  V: { voll: 2, sonnig: 1, halb: -2, schatten: -3 }, S: { voll: 2, sonnig: 2, halb: -1, schatten: -3 },
  SH: { voll: 1, sonnig: 2, halb: 2, schatten: -1 }, H: { voll: -1, sonnig: 1, halb: 2, schatten: 1 }, HS: { voll: -2, sonnig: -1, halb: 2, schatten: 2 },
};
// Benötigte Erdtiefe in cm (Hauptwurzelraum)
const WURZELTIEFE = {
  'Radieschen': 15, 'Feldsalat': 15, 'Salat': 20, 'Rucola': 20, 'Zwiebel': 20, 'Spinat': 25, 'Knoblauch': 25, 'Kohlrabi': 30, 'Chili': 30, 'Rote Bete': 35,
  'Karotte': 40, 'Lauch (Porree)': 40, 'Paprika': 40, 'Gurke': 40, 'Bohnen': 40, 'Erbsen': 40, 'Kartoffel': 40, 'Mangold': 40, 'Sellerie': 40, 'Fenchel': 40, 'Rettich': 40,
  'Brokkoli': 45, 'Blumenkohl': 45, 'Weißkohl': 50, 'Rotkohl': 50, 'Spitzkohl': 45, 'Palmkohl': 45, 'Meerkohl': 60, 'Aubergine': 45, 'Tomatillo': 45,
  'Tomate': 50, 'Zucchini': 50, 'Süßkartoffel': 50, 'Topinambur': 50, 'Kürbis': 60, 'Mais': 60, 'Artischocke': 60, 'Spargel': 80,
  'Schnittlauch': 20, 'Thymian': 20, 'Kerbel': 20, 'Basilikum': 25, 'Minze': 25, 'Oregano': 25, 'Majoran': 25, 'Bohnenkraut': 25, 'Zitronenmelisse': 30, 'Petersilie': 30, 'Dill': 30, 'Borretsch': 30,
  'Estragon': 35, 'Salbei': 35, 'Rosmarin': 40, 'Lavendel': 40, 'Liebstöckel': 50,
  'Erdbeere': 25, 'Heidelbeere': 40, 'Johannisbeere': 40, 'Stachelbeere': 40, 'Himbeere': 40, 'Kamtschatka-Beere': 40, 'Physalis (Andenbeere)': 40, 'Brombeere': 50, 'Japanische Weinbeere': 50, 'Traube': 60, 'Felsenbirne': 60,
};
const BS_WURZELGEMUESE = /karotte|möhre|pastinake|rettich|schwarzwurzel|petersilienwurzel|rote bete/i;
const BS_SAUER = ['Heidelbeere', 'Hortensie'];
const BS_UNPASSEND = ['Gemüse (allgemein)', 'Kräuter', 'Beere (allgemein)', 'Obst (allgemein)', 'Blume'];

// ---------- Beet-Standort ----------
function bsStandort(bed) { return (bed && bed.standort) || {}; }
function bsHatAngaben(bed) { const s = bsStandort(bed); return !!(s.sonne || s.richtung || s.erde || s.feuchte || s.ph || s.tiefe || s.art); }
// effektive Werte (Angabe oder Schätzung) → { sonne, sonneGeschaetzt, richtung, warm, erde, feuchte, ph, tiefeCm, art }
function bsEffektiv(bed) {
  const s = bsStandort(bed);
  const e = { sonne: s.sonne || null, sonneGeschaetzt: false, richtung: s.richtung || null, erde: s.erde || null, feuchte: s.feuchte || null, ph: s.ph || null, art: s.art || 'boden' };
  let lage = null;
  try { lage = typeof bedLage === 'function' ? bedLage(bed) : null; } catch (x) { lage = null; }
  if (!e.sonne) {
    const lm = bed.lichtManuell;
    if (lm) e.sonne = { sonne: 'voll', halbschatten: 'halb', schatten: 'schatten' }[lm] || null;
    else if (lage) { e.sonne = lage.stunden >= 6 ? 'voll' : lage.stunden >= 4 ? 'sonnig' : lage.stunden >= 2 ? 'halb' : 'schatten'; e.sonneGeschaetzt = true; }
  }
  e.warm = ['S', 'SO', 'SW'].includes(e.richtung) || (!e.richtung && !!(lage && lage.warm));
  e.kuehl = ['N', 'NO', 'NW'].includes(e.richtung);
  e.tiefe = s.tiefe || (e.art === 'hochbeet' ? 'sehrtief' : null);
  e.tiefeCm = e.tiefe ? BS_TIEFE[e.tiefe][1] : null;
  if (!e.erde && e.art === 'hochbeet') e.erde = 'humos';
  return e;
}

// ---------- Pflanzen-Profil ----------
const bsProfilCache = new Map();
function bsProfil(name) {
  const n = String(name || '').trim();
  if (bsProfilCache.has(n)) return bsProfilCache.get(n);
  const b = typeof pflanzenBedingungenFinden === 'function' ? pflanzenBedingungenFinden(n) : null;
  const kat = typeof lexKatalogName === 'function' ? lexKatalogName(n) : n;
  const def = PLANTS.find(p => p.name === kat || p.name === n) || {};
  const si = (typeof STAUDEN_INFO !== 'undefined' && (STAUDEN_INFO[n] || STAUDEN_INFO[kat])) || null;
  if (!b) { bsProfilCache.set(n, null); return null; }
  const [licht, wasser, naehr, bodenText, klima] = b;
  const bt = String(bodenText || '').toLowerCase(), kt = String(klima || '').toLowerCase();
  const p = { name: kat, licht, wasser, naehr, cat: def.cat || '', heimisch: !!(si && si.heimisch) };
  p.mager = (wasser === 'w' && naehr === 'W') || /mager/.test(bt);
  p.sandig = wasser === 'w' || /sand|durchlässig|kies|steinig|locker/.test(bt);
  p.lehm = wasser === 'v' || /lehm|tiefgründig|schwer|feucht/.test(bt);
  p.humos = naehr === 'S' || /humos|nährstoffreich|kompost/.test(bt);
  p.sauer = BS_SAUER.includes(kat) || /kalkfrei|moorbeet|rhododendron/.test(bt);
  p.kalk = !p.sauer && /kalk/.test(bt) && !/kein kalk|ohne kalk/.test(bt);
  p.warm = /warm|südwand|gewächshaus|hitze|mediterran|wärme/.test(kt);
  p.wurzel = BS_WURZELGEMUESE.test(kat);
  const wk = typeof pflanzenSchluesselFinden === 'function' ? pflanzenSchluesselFinden(kat, WURZELTIEFE) : null;
  p.tiefe = WURZELTIEFE[kat] || (wk && WURZELTIEFE[wk]) || (def.gehoelz || def.cat === 'Obst' ? 70 : si ? (si.zwiebel ? 20 : si.gras ? 30 : 35) : def.cat === 'Kräuter' ? 25 : def.cat === 'Beeren' ? 40 : def.cat === 'Gemüse' ? 35 : 25);
  bsProfilCache.set(n, p);
  return p;
}

// ---------- Eignung ----------
// → { punkte, stufe:'gut'|'ok'|'bedingt'|'nein', krit:[{id,icon,wert,text,tipp}] }  wert: 2 sehr gut · 1 gut · 0 neutral · -1 eingeschränkt · ≤-2 passt nicht
function bsEignung(name, bed, eff) {
  const p = bsProfil(name);
  if (!p) return null;
  const e = eff || bsEffektiv(bed);
  const krit = [];
  const k = (id, icon, wert, text, tipp) => krit.push({ id, icon, wert, text, tipp: tipp || '' });
  if (e.sonne && BS_LICHT_FIT[p.licht]) {
    const w = BS_LICHT_FIT[p.licht][e.sonne];
    const wunsch = (BED_LICHT[p.licht] || ['', ''])[1].toLowerCase();
    k('licht', '☀️', w, w >= 1 ? 'Licht passt' : w === 0 ? 'Licht geht' : `möchte es ${wunsch}`,
      w < 0 ? (['halb', 'schatten'].includes(e.sonne) ? 'Einen sonnigeren Platz wählen oder im Kübel umziehen' : 'Braucht etwas Schatten – hohe Nachbarn oder Schattiernetz') : '');
  }
  if (e.erde) {
    let w = 1, t = 'Erde passt', tipp = '';
    if (e.erde === 'humos') { if (p.mager) { w = -1; t = 'zu nährstoffreich'; tipp = 'Mit Sand abmagern, nicht düngen – sonst wird sie mastig'; } else if (p.humos) { w = 2; t = 'liebt humose Erde'; } }
    else if (e.erde === 'sand') { if (p.sandig) { w = 2; t = 'mag leichten Boden'; } else if (p.wasser === 'v' && p.naehr === 'S') { w = -1; t = 'Sand ist zu durchlässig'; tipp = 'Viel Kompost einarbeiten, mulchen, öfter durchdringend gießen'; } else w = 0; }
    else if (e.erde === 'lehm') {
      if (p.wasser === 'w' || p.mager) { w = -2; t = 'verträgt keine Staunässe'; tipp = 'Pflanzloch mit Kies/Sand füllen oder auf einen Hügel bzw. ins Hochbeet setzen'; }
      else if (p.wurzel) { w = -1; t = 'Wurzeln verzweigen in Lehm'; tipp = 'Sand einarbeiten und auf Dämmen säen; kurze Sorten (z. B. Pariser Markt) wählen'; }
      else if (p.lehm || p.humos) { w = 2; t = 'mag nährstoffreichen Lehm'; }
    }
    else if (e.erde === 'mager') { if (p.mager) { w = 2; t = 'liebt magere Erde'; } else if (p.naehr === 'S') { w = -2; t = 'Starkzehrer – zu mager'; tipp = 'Kompost (3–5 l/m²) einarbeiten oder lieber ins Gemüsebeet'; } else if (p.naehr === 'M') { w = -1; t = 'etwas zu mager'; tipp = 'Im Frühjahr Kompost geben'; } else w = 1; }
    k('erde', '🟫', w, t, tipp);
  }
  if (e.feuchte) {
    const tab = { trocken: { w: 2, m: 0, v: -2 }, normal: { w: 1, m: 1, v: 1 }, feucht: { w: -2, m: 0, v: 2 } };
    const w = tab[e.feuchte][p.wasser] ?? 0;
    k('feuchte', '💧', w, w >= 1 ? 'Feuchte passt' : w === 0 ? 'Feuchte geht' : e.feuchte === 'trocken' ? 'braucht mehr Wasser' : 'zu nass',
      w < 0 ? (e.feuchte === 'trocken' ? 'Regelmäßig gießen und dick mulchen' : 'Staunässe vermeiden: Drainage, Hügel oder anderer Platz') : '');
  }
  if (e.ph && (p.sauer || p.kalk)) {
    let w = 1, t = 'Kalk passt', tipp = '';
    if (p.sauer && e.ph === 'kalk') { w = -3; t = 'braucht saure, kalkfreie Erde'; tipp = 'In einen Kübel mit Rhododendronerde setzen oder ein Moorbeet anlegen'; }
    else if (p.sauer && e.ph === 'neutral') { w = -1; t = 'mag es saurer'; tipp = 'Mit Rindenhumus/Nadelstreu mulchen, mit Regenwasser gießen'; }
    else if (p.sauer && e.ph === 'sauer') { w = 2; t = 'liebt saure Erde'; }
    else if (p.kalk && e.ph === 'sauer') { w = -1; t = 'mag Kalk'; tipp = 'Etwas Gartenkalk oder Algenkalk geben'; }
    k('ph', '🧪', w, t, tipp);
  }
  if (e.tiefeCm) {
    const q = e.tiefeCm / p.tiefe;
    const w = q >= 0.85 ? 1 : q >= 0.55 ? -1 : -2;
    k('tiefe', '📏', w, w >= 1 ? `${p.tiefe} cm reichen` : `braucht ca. ${p.tiefe} cm Erde`,
      w < 0 ? (p.wurzel ? 'Kurze, runde Sorten wählen oder Erde aufschütten' : 'Boden tiefer lockern, Erde aufschütten oder ein flacheres Gewächs wählen') : '');
  }
  if (e.warm && p.warm) k('waerme', '🔥', 2, 'liebt den warmen Platz', '');
  else if (e.kuehl && p.warm) k('waerme', '🧊', -1, 'zu kühl auf der Nordseite', 'Wärmeliebende Pflanzen an eine Südwand oder ins Gewächshaus');
  else if (e.kuehl && ['H', 'HS'].includes(p.licht)) k('waerme', '🌿', 1, 'mag den kühlen Platz', '');
  if (e.art === 'kuebel' && p.tiefe >= 60) k('art', '🪴', -1, 'wird im Kübel zu groß', 'Großen Kübel (ab 50 l) wählen');
  if (!krit.length) return { punkte: 0, stufe: 'unbekannt', krit, p };
  const min = Math.min(...krit.map(x => x.wert));
  const punkte = krit.reduce((s, x) => s + x.wert, 0);
  const stufe = min <= -2 ? 'nein' : min === -1 ? 'bedingt' : punkte >= krit.length * 1.5 ? 'gut' : 'ok';
  return { punkte, stufe, krit, p };
}
const BS_STUFE = { gut: ['passt sehr gut', '#2f8a46'], ok: ['passt', '#6aa04a'], bedingt: ['mit Abstrichen', '#c98a1e'], nein: ['passt nicht', '#b8574a'], unbekannt: ['', '#888'] };
function bsWertIcon(w) { return w >= 1 ? '✅' : w === 0 ? '➖' : w === -1 ? '⚠️' : '❌'; }

// ---------- Editor-Box ----------
function bsSelect(feld, tabelle, wert, leer, fmt) {
  return `<select onchange="bsSetzen('${feld}',this.value)" aria-label="${feld}"><option value="">${leer}</option>${Object.entries(tabelle).map(([k, v]) => `<option value="${k}"${wert === k ? ' selected' : ''}>${fmt ? fmt(k, v) : Array.isArray(v) ? v.join(' ') : v}</option>`).join('')}</select>`;
}
function bsFelderHtml(s, eff, prefix) {
  const sonneLeer = eff && eff.sonne && !s.sonne ? `geschätzt: ${BS_SONNE[eff.sonne][1]}` : '– wählen –';
  const f = prefix ? (feld, tab, w, leer, fmt) => bsSelect(feld, tab, w, leer, fmt).replace(`bsSetzen('${feld}'`, `bsNeuSetzen('${feld}'`) : bsSelect;
  return `<div class="bs-felder">
    <label><span>☀️ Sonne</span>${f('sonne', BS_SONNE, s.sonne, sonneLeer, (k, v) => `${v[0]} ${v[1]} (${v[2]})`)}</label>
    <label><span>🧭 Ausrichtung</span>${f('richtung', BS_RICHTUNG, s.richtung, eff && eff.warm && !s.richtung ? 'geschätzt: vor Südwand' : '– wählen –', (k, v) => k === 'frei' ? v : `${v} (${k})`)}</label>
    <label><span>🟫 Erde</span>${f('erde', BS_ERDE, s.erde, '– wählen –')}</label>
    <label><span>💧 Feuchte</span>${f('feuchte', BS_FEUCHTE, s.feuchte, '– wählen –')}</label>
    <label><span>🧪 Kalk</span>${f('ph', BS_PH, s.ph, 'weiß nicht')}</label>
    <label><span>📏 Erdtiefe</span>${f('tiefe', BS_TIEFE, s.tiefe, '– wählen –', (k, v) => v[0])}</label>
    <label><span>🏗️ Art</span>${f('art', BS_ART, s.art, BS_ART.boden.join(' '), (k, v) => v.join(' '))}</label>
  </div>`;
}
const BS_BODENTIPP = {
  lehm: '🧱 <b>Lehm</b> speichert Wasser und Nährstoffe gut, wird aber schnell nass und hart. Sand (2–3 cm) und reifen Kompost einarbeiten, nur abgetrocknet bearbeiten, im Herbst grob umgraben (Frostgare) und mulchen statt hacken. Für Möhren & Co. Dämme anlegen.',
  sand: '🏖️ <b>Sand</b> ist warm und früh bearbeitbar, trocknet aber schnell aus und hält Nährstoffe schlecht. Jedes Jahr Kompost (3–5 l/m²), Gründüngung und dicke Mulchschicht; lieber selten, dafür durchdringend gießen. Etwas Tonmehl (Bentonit) verbessert dauerhaft.',
  mager: '🪨 <b>Mager/steinig</b> ist ideal für Wildstauden, Thymian, Lavendel und Kartäuser-Nelke – hier nicht düngen! Für Gemüse lieber ein eigenes Beet mit Kompost oder ein Hochbeet.',
  humos: '🍂 <b>Humos/Kompost</b> ist perfekt für Starkzehrer wie Tomate, Kürbis und Kohl. Nicht jedes Jahr dick nachlegen – zu viel Kompost überdüngt (v. a. Phosphor). Für Kräuter und Wildblumen mit Sand abmagern.',
  normal: '🌱 <b>Gartenboden:</b> Für Gemüse jährlich 2–3 l Kompost pro m², Boden immer bedeckt halten (Mulch, Gründüngung) – dann bleibt er krümelig.',
};
const BS_FINGERPROBE = `<details class="bs-details"><summary>👆 Bodenart selbst bestimmen (Fingerprobe)</summary>
  <div>Eine Handvoll <b>feuchte</b> Erde zwischen den Fingern reiben und zu einer Wurst rollen:<br>
  • rieselt, knirscht, lässt sich nicht rollen → <b>sandig</b><br>
  • rollbar, bricht aber, fühlt sich mehlig an → <b>normaler Gartenboden</b><br>
  • bleistiftdünn rollbar, glänzt, klebt → <b>lehmig</b><br>
  • dunkel, krümelig, riecht nach Waldboden → <b>humos</b><br>
  🧪 <b>Kalk-Test:</b> etwas Essig auf die Erde träufeln – schäumt es, ist Kalk drin. Rund um Pforzheim: Richtung Schwarzwald (Buntsandstein) eher sauer, Richtung Kraichgau/Heckengäu (Muschelkalk) eher kalkhaltig.</div></details>`;

function bsBox(bed) {
  const lage = document.getElementById('bedLageBox');
  let box = document.getElementById('bsBeetBox');
  if (!box && lage) { box = document.createElement('div'); box.id = 'bsBeetBox'; box.className = 'lage-box bs-box'; lage.parentNode.insertBefore(box, lage.nextSibling); }
  if (!box) return;
  if (!bed || bed.kind === 'struktur') { box.style.display = 'none'; box.innerHTML = ''; return; }
  box.style.display = '';
  const s = bsStandort(bed), eff = bsEffektiv(bed);
  let h = `<div class="lage-titel">📋 Beet-Steckbrief</div>${bsFelderHtml(s, eff)}`;
  // Warnungen für vorhandene Pflanzen
  const gesehen = new Set(), warn = [];
  (bed.plants || []).forEach(p => {
    const n = (p.name || '').trim(); if (!n || gesehen.has(n)) return; gesehen.add(n);
    const e = bsEignung(n, bed, eff); if (!e) return;
    e.krit.filter(k => k.wert < 0 && k.id !== 'licht').forEach(k => warn.push({ n, k })); // Licht meldet schon „Sonne & Lage“
  });
  if (warn.length) h += `<div class="lage-warn">${warn.slice(0, 6).map(({ n, k }) => `${bsWertIcon(k.wert)} <b>${escapeHtml(n)}</b>: ${escapeHtml(k.text)}${k.tipp ? `<br><small>💡 ${escapeHtml(k.tipp)}</small>` : ''}`).join('<br>')}</div>`;
  if (s.erde && BS_BODENTIPP[s.erde]) h += `<div class="bs-tipp">${BS_BODENTIPP[s.erde]}</div>`;
  h += BS_FINGERPROBE;
  const anz = bsHatAngaben(bed) || eff.sonne ? bsVorschlaege(bed, eff).filter(v => v.e.stufe === 'gut').length : 0;
  h += `<button type="button" class="btn-secondary lage-knopf" onclick="bsVorschlaegeOeffnen()">🌱 Was passt in dieses Beet?${anz ? ` <b>(${anz} sehr gut)</b>` : ''}</button>`;
  box.innerHTML = h;
}
function bsSetzen(feld, wert) {
  const bed = typeof selectedBed !== 'undefined' ? selectedBed : null;
  if (!bed) return;
  pushUndo();
  const s = bed.standort || (bed.standort = {});
  if (wert) s[feld] = wert; else delete s[feld];
  if (feld === 'sonne') { if (wert) bed.lichtManuell = { voll: 'sonne', sonnig: 'sonne', halb: 'halbschatten', schatten: 'schatten' }[wert]; else delete bed.lichtManuell; }
  if (!Object.keys(s).length) delete bed.standort;
  saveData();
  renderBedLage(bed);
}

// ---------- Neues Beet: Standort vorab ----------
let bsNeu = {}, bsNeuAb = 0;
function bsNeuSetzen(feld, wert) { if (wert) bsNeu[feld] = wert; else delete bsNeu[feld]; }
function bsNeuRendern() {
  const z = document.getElementById('nbStandortFelder');
  if (z) z.innerHTML = bsFelderHtml(bsNeu, null, 'nb');
}
(function () {
  const origMode = window.setMode;
  if (typeof origMode === 'function') window.setMode = function (m) {
    if (['circle', 'rect', 'tri', 'lshape', 'freehand'].includes(m)) bsNeuAb = Date.now() - 500;
    return origMode.apply(this, arguments);
  };
  const origEditor = window.showBedEditor;
  if (typeof origEditor === 'function') window.showBedEditor = function (bed) {
    if (bed && bsNeuAb && Object.keys(bsNeu).length && !bed.standort && bed.kind !== 'struktur' && Number(bed.id) >= bsNeuAb) {
      bed.standort = Object.assign({}, bsNeu);
      if (bsNeu.sonne) bed.lichtManuell = { voll: 'sonne', sonnig: 'sonne', halb: 'halbschatten', schatten: 'schatten' }[bsNeu.sonne];
      saveData();
    }
    return origEditor.apply(this, arguments);
  };
  const origLicht = window.bedLichtSetzen;
  if (typeof origLicht === 'function') window.bedLichtSetzen = function () {
    if (typeof selectedBed !== 'undefined' && selectedBed && selectedBed.standort) { delete selectedBed.standort.sonne; if (!Object.keys(selectedBed.standort).length) delete selectedBed.standort; }
    return origLicht.apply(this, arguments);
  };
  const origLage = window.renderBedLage;
  if (typeof origLage === 'function') window.renderBedLage = function (bed) {
    const r = origLage.apply(this, arguments);
    try { bsBox(bed); } catch (e) { console.warn('Beet-Steckbrief', e); }
    return r;
  };
  bsNeuRendern();
})();

// ---------- Vorschläge ----------
const BS_KATS = [['alle', 'Alle'], ['gemuese', '🥕 Gemüse'], ['kraeuter', '🌿 Kräuter'], ['blumen', '🌸 Blumen & Stauden'], ['obst', '🍓 Obst & Beeren']];
let bsFilter = { kat: 'alle', heimisch: false, oeko: false, alle: false };
function bsKatVon(p) { return p.cat === 'Gemüse' ? 'gemuese' : p.cat === 'Kräuter' ? 'kraeuter' : p.cat === 'Blumen' ? 'blumen' : 'obst'; }
function bsVorschlaege(bed, eff) {
  const e = eff || bsEffektiv(bed);
  const liste = [];
  const gesehen = new Set();
  PLANTS.forEach(p => {
    if (gesehen.has(p.name) || BS_UNPASSEND.includes(p.name)) return; gesehen.add(p.name);
    const er = bsEignung(p.name, bed, e);
    if (!er || er.stufe === 'unbekannt') return;
    const oeko = typeof oekoWert === 'function' ? oekoWert(p.name) : null;
    liste.push({ p, e: er, oeko });
  });
  const rang = { gut: 0, ok: 1, bedingt: 2, nein: 3 };
  return liste.sort((a, b) => rang[a.e.stufe] - rang[b.e.stufe] || b.e.punkte - a.e.punkte || ((b.oeko || {}).w || 0) - ((a.oeko || {}).w || 0) || a.p.name.localeCompare(b.p.name, 'de'));
}
function bsVorschlaegeOeffnen() {
  let m = document.getElementById('bsModal');
  if (!m) {
    m = document.createElement('div'); m.id = 'bsModal'; m.className = 'modal-bg'; m.style.zIndex = '1050';
    m.onclick = ev => { if (ev.target === m) bsVorschlaegeSchliessen(); };
    m.innerHTML = '<div class="modal bs-modal" role="dialog" aria-modal="true"><div id="bsModalInhalt"></div></div>';
    document.body.appendChild(m);
  }
  m.style.display = 'flex';
  bsVorschlaegeRendern();
}
function bsVorschlaegeSchliessen() { const m = document.getElementById('bsModal'); if (m) m.style.display = 'none'; }
function bsFilterSetzen(feld, wert) { bsFilter[feld] = wert; if (feld !== 'alle') bsFilter.alle = false; bsVorschlaegeRendern(); }
function bsVorschlaegeRendern() {
  const z = document.getElementById('bsModalInhalt');
  const bed = typeof selectedBed !== 'undefined' ? selectedBed : null;
  if (!z || !bed) return;
  const eff = bsEffektiv(bed);
  const imBeet = new Set((bed.plants || []).map(p => typeof lexKatalogName === 'function' ? lexKatalogName(p.name || '') : p.name));
  const chips = [];
  if (eff.sonne) chips.push(`${BS_SONNE[eff.sonne][0]} ${BS_SONNE[eff.sonne][1]}${eff.sonneGeschaetzt ? ' (geschätzt)' : ''}`);
  if (eff.richtung && eff.richtung !== 'frei') chips.push(`🧭 ${BS_RICHTUNG[eff.richtung]}`); else if (eff.warm) chips.push('🔥 vor Südwand');
  if (eff.erde) chips.push(BS_ERDE[eff.erde].join(' '));
  if (eff.feuchte) chips.push(BS_FEUCHTE[eff.feuchte].join(' '));
  if (eff.ph) chips.push(BS_PH[eff.ph].join(' '));
  if (eff.tiefeCm) chips.push(`📏 ${BS_TIEFE[eff.tiefe][0]}`);
  if (eff.art !== 'boden') chips.push(BS_ART[eff.art].join(' '));
  let h = `<div class="bs-mkopf"><h2>🌱 Was passt in „${escapeHtml(bed.name || 'dieses Beet')}“?</h2><button type="button" class="bs-zu" onclick="bsVorschlaegeSchliessen()" aria-label="Schließen">✕</button></div>`;
  if (!chips.length) {
    h += '<p class="bs-leer">Gib im Beet-Steckbrief zuerst Sonne, Erde oder Tiefe an – dann sortiert die App alle Pflanzen danach, wie gut sie hierher passen.</p>';
    z.innerHTML = h; return;
  }
  h += `<div class="bs-standort">${chips.map(c => `<span>${escapeHtml(c)}</span>`).join('')}</div>`;
  h += `<div class="beispiel-filter bs-filter">${BS_KATS.map(([id, l]) => `<button type="button" class="saat-chip${bsFilter.kat === id ? ' an' : ''}" onclick="bsFilterSetzen('kat','${id}')">${l}</button>`).join('')}
    <button type="button" class="saat-chip${bsFilter.heimisch ? ' an' : ''}" onclick="bsFilterSetzen('heimisch',${!bsFilter.heimisch})">🌿 heimisch</button>
    <button type="button" class="saat-chip${bsFilter.oeko ? ' an' : ''}" onclick="bsFilterSetzen('oeko',${!bsFilter.oeko})">🐝 4+</button></div>`;
  let liste = bsVorschlaege(bed, eff).filter(v => (bsFilter.kat === 'alle' || bsKatVon(v.p) === bsFilter.kat)
    && (!bsFilter.heimisch || (v.oeko && v.oeko.h === 'ja') || v.e.p.heimisch) && (!bsFilter.oeko || (v.oeko && v.oeko.wUngefuellt >= 4)));
  const passend = liste.filter(v => v.e.stufe === 'gut' || v.e.stufe === 'ok');
  const zeigen = bsFilter.alle ? liste : passend.slice(0, 30);
  h += `<div class="bs-zahl">${passend.length} passende Pflanze${passend.length === 1 ? '' : 'n'}${liste.length > passend.length ? ` · ${liste.length - passend.length} mit Abstrichen` : ''}</div>`;
  h += '<div class="bs-liste">' + (zeigen.length ? zeigen.map(v => {
    const st = BS_STUFE[v.e.stufe];
    const da = imBeet.has(v.p.name);
    const probleme = v.e.krit.filter(k => k.wert < 0);
    return `<div class="bs-zeile"><span class="bs-sym">${v.p.sym}</span><div class="bs-mitte">
      <div><b>${escapeHtml(v.p.name)}</b> <span class="bs-stufe" style="color:${st[1]}">${st[0]}</span>${v.oeko ? ` <span class="bs-oeko" title="Öko-Wert">🐝${v.oeko.w}</span>` : ''}</div>
      <div class="bs-krit">${v.e.krit.map(k => `<span title="${escapeHtml(k.text)}">${k.icon}${bsWertIcon(k.wert)}</span>`).join('')}</div>
      ${probleme.length ? `<div class="bs-grund">${probleme.map(k => escapeHtml(k.text)).join(' · ')}</div>` : v.e.krit.some(k => k.wert >= 2) ? `<div class="bs-grund gut">${v.e.krit.filter(k => k.wert >= 2).slice(0, 2).map(k => escapeHtml(k.text)).join(' · ')}</div>` : ''}
    </div>${da ? '<span class="bs-da">✓ im Beet</span>' : `<button type="button" class="bs-add" onclick="bsInsBeet(${jsAttrStr(v.p.name).replace(/"/g, '&quot;')})">＋ Ins Beet</button>`}</div>`;
  }).join('') : '<p class="bs-leer">Keine passenden Pflanzen mit diesem Filter.</p>') + '</div>';
  if (!bsFilter.alle && liste.length > zeigen.length) h += `<button type="button" class="btn-secondary lage-knopf" onclick="bsFilterSetzen('alle',true)">Alle ${liste.length} anzeigen (auch unpassende)</button>`;
  h += '<div class="bs-fuss">✅ passt · ➖ neutral · ⚠️ mit Abstrichen · ❌ passt nicht — ☀️ Licht · 🟫 Erde · 💧 Feuchte · 🧪 Kalk · 📏 Tiefe · 🔥 Wärme</div>';
  z.innerHTML = h;
}
function bsInsBeet(name) {
  const p = PLANTS.find(x => x.name === name);
  if (!p || typeof selectedBed === 'undefined' || !selectedBed) return;
  window._bedPlantAddTreffer = [p];
  fuegePflanzeUeberSucheHinzu(0);
  renderBedLage(selectedBed);
  bsVorschlaegeRendern();
}

// ---------- Garten-Check: Standort mit Erde, Tiefe & Co. ----------
(function () {
  const orig = window.beetCheck;
  if (typeof orig !== 'function') return;
  window.beetCheck = function (bed) {
    const erg = orig.apply(this, arguments);
    if (!erg || erg.leer || !bsHatAngaben(bed)) return erg;
    const eff = bsEffektiv(bed);
    const namen = [...new Set((bed.plants || []).map(p => (p.name || '').trim()).filter(Boolean))];
    let n = 0, s = 0; const probleme = [];
    namen.forEach(name => {
      const e = bsEignung(name, bed, eff); if (!e || e.stufe === 'unbekannt') return;
      n++; s += { gut: 1, ok: 1, bedingt: 0.5, nein: 0 }[e.stufe];
      e.krit.filter(k => k.wert < 0).forEach(k => probleme.push({ name, k }));
    });
    if (!n) return erg;
    const ok = Math.round(s * 10) / 10;
    erg.kriterien.standort = { punkte: gcRund(100 * s / n), info: `Sonne, Erde & Tiefe: ${String(ok).replace('.', ',')} von ${n} Pflanzen passen` };
    erg.tipps = erg.tipps.filter(t => t.krit !== 'standort');
    probleme.sort((a, b) => a.k.wert - b.k.wert).slice(0, 3).forEach(({ name, k }) => erg.tipps.push({ krit: 'standort', text: `${gcSym(name)} ${name}: ${k.text}${k.tipp ? ' – ' + k.tipp : ''}`, plus: Math.round(100 / n) }));
    let sum = 0, gw = 0;
    GC_KRITERIEN.forEach(kr => { const v = erg.kriterien[kr.id]; if (v) { sum += v.punkte * kr.gewicht; gw += kr.gewicht; } });
    erg.note = gw ? Math.round(sum / gw) : null;
    erg.ohneLicht = false;
    erg.tipps.sort((a, b) => b.plus - a.plus);
    return erg;
  };
})();

// ---------- Anbaurechner: bestes Beet je Gemüse ----------
function bsBestesBeet(name) {
  const beete = getCurrentBeds().filter(b => b.kind !== 'struktur' && (bsHatAngaben(b) || b.lichtManuell));
  let best = null;
  beete.forEach(b => {
    const e = bsEignung(name, b); if (!e || e.stufe === 'nein' || e.stufe === 'unbekannt') return;
    const r = { gut: 3, ok: 2, bedingt: 1 }[e.stufe] * 100 + e.punkte;
    if (!best || r > best.r) best = { r, b, e };
  });
  return best;
}
(function () {
  const orig = window.anbauRender;
  if (typeof orig !== 'function') return;
  window.anbauRender = function () {
    const r = orig.apply(this, arguments);
    try {
      document.querySelectorAll('#anbauWrap .ab-zeile').forEach(z => {
        const nEl = z.querySelector('.ab-name b'); if (!nEl) return;
        const best = bsBestesBeet(nEl.textContent.trim()); if (!best) return;
        const st = BS_STUFE[best.e.stufe];
        z.insertAdjacentHTML('beforeend', `<div class="ab-beet">🏡 Am besten: <b>${escapeHtml(best.b.name || 'Beet')}</b> <span style="color:${st[1]}">(${st[0]})</span></div>`);
      });
    } catch (e) { console.warn('Anbau/Beet', e); }
    return r;
  };
})();
