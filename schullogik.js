/* 🎒 Schul-Logik – Stundenplan, „Was muss mit?“ und nächster Schultag.
 * Gemeinsam für Kinderecke und Startseite (window.SchulLogik).
 * Daten (localStorage „kinder_schule“, synchronisiert mit der Kinderecke):
 *   { kindId: { plan: { 1: 'Deutsch, Mathe, Sport', … 5: '…' }, mitbringen: [{ fach: 'Sport', text: 'Turnbeutel 🩳' }],
 *               todos: [{ id, text, typ: 'ha' | 'brief' | 'sonst', bis: 'JJJJ-MM-TT', erledigt }] } } */
(function (wurzel, fabrik) {
  if (typeof module === 'object' && module.exports) module.exports = fabrik();
  else wurzel.SchulLogik = fabrik();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const p2 = n => String(n).padStart(2, '0');
  function iso(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function aus(s) { const [y, m, t] = String(s).split('-').map(Number); return new Date(y, m - 1, t); }
  function plus(s, n) { const d = aus(s); d.setDate(d.getDate() + n); return iso(d); }
  function lies(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  // Ferien und Feiertage kommen aus dem Zwischenspeicher von Termine (Baden-Württemberg)
  function frei(s) {
    const d = aus(s), wt = d.getDay();
    if (wt === 0 || wt === 6) return 'Wochenende';
    const j = s.slice(0, 4);
    const ft = lies('termine_feiertage_BW_' + j) || {};
    if (ft[s]) return ft[s];
    const fe = (lies('termine_schulferien_BW_' + j) || []).concat(lies('termine_schulferien_BW_' + (Number(j) - 1)) || []).find(f => f && f.von <= s && f.bis >= s);
    return fe ? fe.name || 'Ferien' : '';
  }
  function naechsterSchultag(abIso, maxTage) {
    for (let i = 0; i < (maxTage || 21); i++) { const s = plus(abIso, i); if (!frei(s)) return s; }
    return null;
  }
  function faecherAm(daten, s) {
    if (!daten || !daten.plan) return [];
    const wt = aus(s).getDay();
    return String(daten.plan[wt] || '').split(/[,;\n]+/).map(x => x.trim()).filter(Boolean);
  }
  function mitbringenAm(daten, s) {
    const f = faecherAm(daten, s).map(x => x.toLowerCase());
    return (daten && daten.mitbringen || []).filter(m => m && m.fach && m.text && f.some(x => x.includes(String(m.fach).toLowerCase())));
  }
  function offeneTodos(daten, bisIso) {
    return (daten && daten.todos || []).filter(t => t && !t.erledigt && (!bisIso || !t.bis || t.bis <= bisIso)).sort((a, b) => (a.bis || '9999').localeCompare(b.bis || '9999'));
  }
  // Was steht für den nächsten Schultag an (ab heute Nachmittag: morgen)? → { datum, wann, faecher, mitbringen, todos }
  function vorschau(daten, jetzt) {
    jetzt = jetzt || new Date();
    if (!daten || !daten.plan) return null;
    const heute = iso(jetzt);
    const ab = jetzt.getHours() >= 13 ? plus(heute, 1) : heute;
    const tag = naechsterSchultag(ab, 4);
    if (!tag) return null;
    const faecher = faecherAm(daten, tag);
    if (!faecher.length) return null;
    const diff = Math.round((aus(tag) - aus(heute)) / 864e5);
    const wann = diff === 0 ? 'heute' : diff === 1 ? 'morgen' : 'am ' + ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'][aus(tag).getDay()];
    return { datum: tag, wann, faecher, mitbringen: mitbringenAm(daten, tag).concat(materialBis(daten, tag).map(t => ({ fach: '', text: t.text, material: t.id }))), todos: offeneTodos(daten, tag).filter(t => t.typ !== 'material') };
  }
  const MITBRINGEN_VORSCHLAEGE = [['Sport', 'Turnbeutel 🩳'], ['Schwimmen', 'Badesachen 🩱'], ['Kunst', 'Malkasten 🎨'], ['Musik', 'Flöte 🎵'], ['Werken', 'Werkzeug 🔨'], ['Religion', 'Ordner 📒'], ['Englisch', 'Englischbuch 📘']];

  // ===== v519: Klassenarbeiten, Lern- und Wiederhol-Erinnerungen, Material, Termine, Kita =====
  // Zusätzliche Felder je Kind:
  //   modus: 'schule' | 'kita' | ''      (ohne Angabe: Schule, sobald ein Stundenplan da ist)
  //   arbeiten: [{ id, art: 'arbeit'|'test'|'referat', fach, thema, datum, lernen: [7,3,1], note }]
  //   lernErledigt: { 'arbeitId|7': 'JJJJ-MM-TT' }
  //   wiederholen: [{ id, fach, text, start, erledigt: [0, 1, …] }]   (Stufen siehe WIEDERHOLEN)
  //   termine: [{ id, titel, icon, datum, zeit, wichtig }]
  //   todos: typ zusätzlich 'material' (erscheint am Vortag bei „Nicht vergessen“)
  const WIEDERHOLEN = [1, 3, 7, 14];
  const ARBEIT_ARTEN = { arbeit: { icon: '📝', label: 'Klassenarbeit', lernen: [7, 3, 1] }, test: { icon: '✍️', label: 'Test', lernen: [3, 1] }, referat: { icon: '🎤', label: 'Referat', lernen: [14, 7, 3, 1] } };
  function modus(daten) {
    if (!daten) return '';
    if (daten.modus === 'kita' || daten.modus === 'schule') return daten.modus;
    if (daten.modus === 'aus') return '';
    return daten.plan && Object.values(daten.plan).some(Boolean) ? 'schule' : '';
  }
  function tageZwischen(a, b) { return Math.round((aus(b) - aus(a)) / 864e5); }
  // Nächster Schultag, an dem ein Fach im Stundenplan steht (nach abIso)
  function naechstesFach(daten, fach, abIso) {
    const f = String(fach || '').toLowerCase(); if (!f) return null;
    for (let i = 1; i <= 21; i++) { const s = plus(abIso, i); if (!frei(s) && faecherAm(daten, s).some(x => x.toLowerCase().includes(f) || f.includes(x.toLowerCase()))) return s; }
    return null;
  }
  // Was ist heute zu lernen/wiederholen? → [{ key, art: 'lernen'|'wiederholen', text, fach, bis }]
  function lernenHeute(daten, heute) {
    const out = [];
    if (!daten) return out;
    const erl = daten.lernErledigt || {};
    (daten.arbeiten || []).forEach(a => {
      if (!a || !a.datum || a.datum < heute) return;
      const stufen = (a.lernen || []).slice().sort((x, y) => y - x);
      // jüngste fällige Lernstufe (wer eine verpasst, bekommt nur die aktuellste)
      const faellig = stufen.filter(n => plus(a.datum, -n) <= heute);
      const n = faellig[faellig.length - 1];
      if (n === undefined || erl[a.id + '|' + n]) return;
      const art = ARBEIT_ARTEN[a.art] || ARBEIT_ARTEN.arbeit, t = tageZwischen(heute, a.datum);
      out.push({ key: a.id + '|' + n, art: 'lernen', fach: a.fach, text: (a.art === 'referat' ? '🎤 Am Referat arbeiten' : '📚 Lernen für ' + art.label) + (a.fach ? ' ' + a.fach : '') + (a.thema ? ' – ' + a.thema : ''), bis: a.datum, wann: t === 0 ? 'heute!' : t === 1 ? 'morgen!' : 'in ' + t + ' Tagen' });
    });
    (daten.wiederholen || []).forEach(w => {
      if (!w || !w.start) return;
      const erledigt = w.erledigt || [];
      const i = WIEDERHOLEN.findIndex((_, k) => !erledigt.includes(k));
      if (i < 0) return;
      if (plus(w.start, WIEDERHOLEN[i]) > heute) return;
      out.push({ key: 'w|' + w.id + '|' + i, art: 'wiederholen', fach: w.fach, text: '🔁 Wiederholen: ' + (w.fach ? w.fach + ' – ' : '') + w.text, stufe: i + 1, stufen: WIEDERHOLEN.length });
    });
    return out;
  }
  function arbeitenBald(daten, heute, tage) {
    return (daten && daten.arbeiten || []).filter(a => a && a.datum >= heute && a.datum <= plus(heute, tage || 14)).sort((a, b) => a.datum.localeCompare(b.datum));
  }
  function termineBald(daten, heute, tage) {
    return (daten && daten.termine || []).filter(t => t && t.datum >= heute && t.datum <= plus(heute, tage || 14)).sort((a, b) => (a.datum + (a.zeit || '')).localeCompare(b.datum + (b.zeit || '')));
  }
  // Material, das bis zum Tag (einschließlich) mitgebracht werden muss
  function materialBis(daten, tag) {
    return (daten && daten.todos || []).filter(t => t && !t.erledigt && t.typ === 'material' && t.bis && t.bis <= tag);
  }
  // Überblick für Eltern (Startseite): alles, was ansteht oder überfällig ist
  function elternUebersicht(daten, jetzt) {
    jetzt = jetzt || new Date();
    const heute = iso(jetzt), morgen = plus(heute, 1), m = modus(daten);
    if (!m) return null;
    const offen = offeneTodos(daten).filter(t => m === 'schule' || t.typ !== 'ha');
    return {
      modus: m,
      ueberfaellig: offen.filter(t => t.bis && t.bis < heute),
      faellig: offen.filter(t => t.bis && t.bis >= heute && t.bis <= morgen),
      spaeter: offen.filter(t => !t.bis || t.bis > morgen),
      lernen: m === 'schule' ? lernenHeute(daten, heute) : [],
      arbeiten: m === 'schule' ? arbeitenBald(daten, heute, 14) : [],
      termine: termineBald(daten, heute, 7),
      vorschau: m === 'schule' ? vorschau(daten, jetzt) : null,
    };
  }
  return { iso, plus, frei, naechsterSchultag, faecherAm, mitbringenAm, offeneTodos, vorschau, MITBRINGEN_VORSCHLAEGE,
    WIEDERHOLEN, ARBEIT_ARTEN, modus, tageZwischen, naechstesFach, lernenHeute, arbeitenBald, termineBald, materialBis, elternUebersicht };
});
