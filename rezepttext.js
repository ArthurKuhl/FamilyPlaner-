// ==================== 📋 REZEPTTEXT LESEN ====================
// Macht aus frei geschriebenem Rezepttext (TikTok-/Instagram-Beschreibung, WhatsApp, Text aus einem Screenshot …)
// ein Rezept: Titel, Portionen, Zeit, Zutaten (Menge/Einheit/Name), Schritte, Tags.
// Versteht Abschnitte („Teig:“, „Creme:“ …), Mengen vorne („200 g Mehl“) und hinten („Mehl 200 g“),
// Zutaten und Schritte bunt gemischt sowie russische Einheiten (г, мл, ст. л. …).
// RezeptText.zerlegen(text) → { titel, portionen, zeit, zutaten:[{menge,einheit,name}], schritte:[], tags:[], hinweise:[] }
(function (global) {
  'use strict';

  const EINHEITEN = ['g', 'gr', 'gr.', 'gramm', 'kg', 'mg', 'ml', 'l', 'liter', 'cl', 'dl', 'el', 'el.', 'tl', 'tl.', 'esslöffel', 'teelöffel', 'msp', 'msp.', 'messerspitze', 'prise', 'prisen',
    'stk', 'stk.', 'stück', 'becher', 'dose', 'dosen', 'pck', 'pck.', 'päckchen', 'packung', 'pkg', 'pkt', 'pkt.', 'bund', 'zehe', 'zehen', 'scheibe', 'scheiben', 'tasse', 'tassen',
    'glas', 'gläser', 'handvoll', 'schuss', 'spritzer', 'würfel', 'blatt', 'blätter', 'zweig', 'zweige', 'stange', 'stangen', 'knolle', 'kopf', 'tropfen',
    'cup', 'cups', 'tbsp', 'tsp', 'oz', 'lb',
    // russisch
    'г', 'г.', 'гр', 'гр.', 'кг', 'мл', 'л', 'л.', 'ст. л.', 'ст.л.', 'ст. л', 'ст.л', 'ч. л.', 'ч.л.', 'ч. л', 'ч.л', 'шт', 'шт.', 'стакан', 'стакана', 'зубчик', 'зубчика', 'зубчиков', 'пучок', 'банка', 'щепотка', 'щепотки'];
  const EINHEIT_NORM = { gr: 'g', 'gr.': 'g', gramm: 'g', liter: 'l', esslöffel: 'EL', el: 'EL', 'el.': 'EL', teelöffel: 'TL', tl: 'TL', 'tl.': 'TL', msp: 'Msp.', 'msp.': 'Msp.', messerspitze: 'Msp.',
    pck: 'Pck.', 'pck.': 'Pck.', päckchen: 'Pck.', pkt: 'Pck.', 'pkt.': 'Pck.', pkg: 'Pck.', stk: 'Stück', 'stk.': 'Stück', tbsp: 'EL', tsp: 'TL',
    'г': 'g', 'г.': 'g', 'гр': 'g', 'гр.': 'g', 'кг': 'kg', 'мл': 'ml', 'л': 'l', 'л.': 'l', 'ст. л.': 'EL', 'ст.л.': 'EL', 'ст. л': 'EL', 'ст.л': 'EL', 'ч. л.': 'TL', 'ч.л.': 'TL', 'ч. л': 'TL', 'ч.л': 'TL',
    'шт': 'Stück', 'шт.': 'Stück', 'стакан': 'Tasse', 'стакана': 'Tasse', 'зубчик': 'Zehe', 'зубчика': 'Zehen', 'зубчиков': 'Zehen', 'пучок': 'Bund', 'банка': 'Dose', 'щепотка': 'Prise', 'щепотки': 'Prise' };
  const MENGE = '(?:ca\\.?\\s*|~\\s*)?(?:\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)?(?:\\s*\\/\\s*\\d+)?\\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])';
  const EINH_RE = EINHEITEN.slice().sort((a, b) => b.length - a.length).map(e => e.replace(/\./g, '\\.').replace(/ /g, '\\s?')).join('|');
  const RE_VORNE = new RegExp('^(' + MENGE + ')\\s*(?:(' + EINH_RE + ')(?!\\p{L}))?\\s*(.+)$', 'iu');
  const RE_HINTEN = new RegExp('^(.+?)[\\s:–-]+(' + MENGE + ')\\s*(?:(' + EINH_RE + ')(?!\\p{L}))?\\s*$', 'iu');
  const RE_MITTE = new RegExp('^([^\\d]+?)\\s+(' + MENGE + ')\\s*(' + EINH_RE + ')(?!\\p{L})\\s*(.*)$', 'iu');
  const RE_WORT_HINTEN = /^(.+?)\s+(?:eine?|1|etwas|одна)?\s*(prise|schuss|spritzer|handvoll|bund|щепотка|щепотки)$/iu;
  const RE_NACH_GESCHMACK = /^(.+?)\s*[,–-]?\s*(nach geschmack|nach belieben|n\.\s*b\.|optional|по вкусу|по желанию)$/iu;
  const RE_WORTMENGE = /^(eine?n?|etwas|wenig|reichlich|halbe?n?|щепотка)\s+(prise|schuss|spritzer|handvoll|bund|dose|becher|tasse|zehe|stück|scheibe|packung|päckchen)?\s*(.+)$/iu;
  const KOPF_ZUTATEN = /^(?:die\s+)?(zutaten|ingredients|du brauchst|ihr braucht|was (?:du|ihr) brauch(?:s)?t|einkaufsliste|zutatenliste|ингредиенты|продукты|нам понадобится)(?![\p{L}])\s*(?:\((?:für\s*)?(\d+)[^)]*\))?\s*[:\-–]?\s*/iu;
  const KOPF_SCHRITTE = /^(?:die\s+)?(zubereitung|anleitung|so geht'?s|so wird'?s gemacht|und so geht'?s|instructions|method|directions|schritte|vorgehen|how to|приготовление|способ приготовления|как готовить)(?![\p{L}])\s*[:\-–]?\s*/iu;
  const ABSCHNITT = /^([^.!?\d:]{2,40}):\s*$/u;  // „Teig:“, „Vanillecreme:“, „Тесто:“
  const SCHRITT_VERB = /\b(geben|kochen|backen|braten|schneiden|mischen|verrühren|rühren|anbraten|servieren|würzen|hinzufügen|lassen|stellen|schlagen|kneten|verkneten|ausrollen|ausstechen|reiben|bestreichen|unterheben|pürieren|aufkochen|erhitzen|abkühlen|vermengen|bestreuen|garen|dünsten|köcheln|hacken|waschen|schälen|füllen|formen|teilen|abdecken|einarbeiten|vorheizen|legen|verteilen|machen|aufschlagen)\b|(?:ить|ать|ять|еть)\b/iu;
  const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
  const BULLET = /^[\s•·▪▫◦‣∙*–—>\-✔✓☑︎]+/;
  const SCHRITTNR = /^(?:schritt\s*)?(\d{1,2})\s*[.):]\s+|^(\d{1,2})[️⃣]+\s*/i;

  function bereinigen(text) {
    return String(text || '').replace(/\r\n?/g, '\n').replace(/\\n/g, '\n').replace(/[\u200B\u200C\u2060\uFEFF]/g, '').replace(/\u00A0/g, ' ');
  }
  function ohneEmoji(s) { return s.replace(EMOJI, ' ').replace(/\s{2,}/g, ' ').trim(); }
  function zeileSauber(s) { return ohneEmoji(s).replace(BULLET, '').trim(); }
  function mengeSauber(m) { return String(m || '').replace(/^(ca\.?|~)\s*/i, '').replace(/\s+/g, '').replace('.', ','); }
  // Übersetzungsfehler „3,2 °C Milch“ (gemeint: 3,2 % Fett) geradebiegen
  function nameSauber(n) { return String(n || '').replace(/(\d+[,.]\d)\s*°\s?C\b/g, '$1 %').trim(); }
  function einheitSauber(e) { if (!e) return ''; const k = e.toLowerCase().replace(/\s+/g, ' '); return EINHEIT_NORM[k] || EINHEIT_NORM[k.replace(/\s/g, '')] || e; }

  // Einzeiler („Zutaten: 200g Mehl, 2 Eier … Zubereitung: …“) in Zeilen aufbrechen
  function inZeilen(text) {
    let t = bereinigen(text);
    const zeilen = t.split('\n').filter(z => z.trim());
    if (zeilen.length >= 5) return t.split('\n');
    t = t.replace(/\s*(?=\b(?:zutaten|zubereitung|anleitung|so geht'?s|ingredients|instructions)\b\s*[:\-–])/gi, '\n')
      .replace(/\s*(?:[•▪✅✔️➡️👉🔸🔹▫️◾️]|\s-\s)\s*/gu, '\n')
      .replace(/\s+(?=\d{1,2}[.)]\s+[A-ZÄÖÜ])/g, '\n')
      .replace(/\s+(?=\d️⃣)/gu, '\n');
    // Fließtext ohne Umbrüche (z. B. übersetzt): vor „Teig:“, „Vanillecreme:“ … und an Satzenden trennen
    if (t.split('\n').filter(z => z.trim()).length < 5 && t.length > 150) {
      t = t.replace(/(^|[\s.!?])([A-ZÄÖÜА-ЯЁ][\p{L}\-]*(?:\s[\p{L}\-]+){0,2}):\s+/gu, (m, vor, kopf) => vor + '\n' + kopf + ':\n')
        .replace(/(?<=[.!?])\s+(?=[A-ZÄÖÜА-ЯЁ])/gu, '\n');
    }
    return t.split('\n');
  }

  // Eine Zeile als Zutat lesen – oder null, wenn es keine ist
  function zutatLesen(roh, lose) {
    const s = zeileSauber(roh);
    if (!s || s.length > 80) return null;
    if (/[.!?]$/.test(s) && s.length > 30) return null;
    let m = RE_VORNE.exec(s);
    if (m && m[3] && (m[2] ? /\p{L}/u.test(m[3]) : !/^\d/.test(m[3])) && !/^\d{1,2}[.)]\s/.test(s) && !(SCHRITT_VERB.test(m[3]) && m[3].split(/\s+/).length > 3)) {
      return { menge: mengeSauber(m[1]), einheit: einheitSauber(m[2]), name: nameSauber(m[3].replace(/^[\s:,-]+/, '')) };
    }
    m = RE_HINTEN.exec(s);
    if (m && new RegExp('\\d\\s*(?:' + EINH_RE + ')(?!\\p{L})', 'iu').test(m[1])) m = null; // „Eigelb 10 Stk. … ~150 g“ → vordere Menge zählt
    if (m && m[1].length <= 50 && !SCHRITT_VERB.test(m[1]) && /\p{L}/u.test(m[1])) {
      return { menge: mengeSauber(m[2]), einheit: einheitSauber(m[3]), name: m[1].replace(/[:\s~]+$/, '').trim() };
    }
    m = RE_MITTE.exec(s);
    if (m && m[1].length <= 40 && !SCHRITT_VERB.test(s)) {
      const rest = m[4].replace(/^[\s~]+/, '').trim();
      return { menge: mengeSauber(m[2]), einheit: einheitSauber(m[3]), name: (m[1].trim() + (rest ? ' ' + rest : '')).trim() };
    }
    m = RE_WORT_HINTEN.exec(s);
    if (m && m[1].length <= 40) return { menge: '1', einheit: einheitSauber(m[2]) === m[2] ? m[2][0].toUpperCase() + m[2].slice(1).toLowerCase() : einheitSauber(m[2]), name: m[1].trim() };
    m = RE_NACH_GESCHMACK.exec(s);
    if (m && m[1].length <= 40 && !SCHRITT_VERB.test(m[1])) return { menge: '', einheit: '', name: m[1].trim() + (/по вкусу|nach geschmack/i.test(m[2]) ? '' : ' (' + m[2] + ')') };
    m = RE_WORTMENGE.exec(s);
    if (m && m[3] && m[3].length <= 40 && m[2]) {
      const w = m[1].toLowerCase();
      return { menge: /^(ein|щеп)/.test(w) ? '1' : /halb/.test(w) ? '½' : '', einheit: einheitSauber(m[2]) === m[2] ? m[2][0].toUpperCase() + m[2].slice(1).toLowerCase() : einheitSauber(m[2]), name: m[3].trim() };
    }
    if (/^(salz|pfeffer|salz\s*(?:&|und)\s*pfeffer|öl|olivenöl|zucker|wasser|соль|перец)$/i.test(s)) return { menge: '', einheit: '', name: s };
    // „lose“: kurze Zeile mitten in einer Zutatenliste ohne Menge (z. B. „Puderzucker zum Bestäuben“)
    if (lose && s.length <= 35 && !/[.!?]$/.test(s) && !SCHRITT_VERB.test(s)) return { menge: '', einheit: '', name: s };
    return null;
  }
  function zutatZerlegen(roh) { return zutatLesen(roh, true) || { menge: '', einheit: '', name: zeileSauber(roh) }; }
  function zutatenAusZeile(roh, lose) {
    const s = zeileSauber(roh);
    // „Maisstärke 30 g + Wasser 30 g“ → zwei Zutaten
    const teil = (t, l) => {
      if (/\s\+\s/.test(t)) { const tt = t.split(/\s+\+\s+/).map(x => zutatLesen(x, false)); if (tt.every(Boolean)) return tt; }
      const z = zutatLesen(t, l); return z ? [z] : null;
    };
    // „200 g Mehl, 2 Eier, 1 Prise Salz“ in einer Zeile
    if (s.length > 25 && /,\s/.test(s)) {
      const teile = s.replace(/[.;]$/, '').split(/\s*,\s+/).map(t => teil(t, true));
      if (teile.length >= 2 && teile.every(Boolean)) return teile.flat();
    }
    return teil(s, lose);
  }

  function zerlegen(text) {
    const erg = { titel: '', portionen: null, zeit: null, zutaten: [], schritte: [], tags: [], hinweise: [] };
    let roh = bereinigen(text);
    erg.tags = [...new Set((roh.match(/#[\p{L}\d_]+/gu) || []).map(t => t.slice(1).toLowerCase()).filter(t => t.length > 2 && t.length < 25 && !/^(fyp|foryou|foryoupage|viral|trending|tiktok|reels?|instafood|foodtok|explore|food|rezept|rezepte|recipe|recipes|xyzbca|рецепт|рецепты)$/.test(t)))].slice(0, 6);
    roh = roh.replace(/^\s*(?:\[?\s*(?:unbezahlte\s+)?(?:werbung|anzeige)\s*\]?)\s*[.:|–-]?\s*/i, '').replace(/#[\p{L}\d_]+/gu, ' ').replace(/(^|\s)@[\w.]+/g, ' ');
    const portionen = /(?:für|ergibt|reicht für|serves|portionen?:?|на)\s*(\d{1,2})\s*(?:portionen|personen|pers\.|servings|people|порци)/i.exec(roh) || /(?<!\b(?:in|auf|на)\s)(?<!\d\s?)\b(\d{1,2})\s*(?:portionen|personen|servings|порци)/i.exec(roh);
    if (portionen) erg.portionen = Math.min(20, parseInt(portionen[1], 10));
    const zeit = /(?:gesamt(?:zeit)?|zeit|dauer|fertig in|in nur|ready in|total)\D{0,12}(\d{1,3})\s*(?:min|minuten)/i.exec(roh);
    if (zeit) erg.zeit = parseInt(zeit[1], 10);

    const zeilen = inZeilen(roh).map(z => z.trim());
    let abschnitt = '', abschnittSchritt = false, letzteArt = null, modus = null, ersterKopf = '';
    const vorZutaten = [], vorRoh = [];
    const schrittDazu = (t) => {
      t = ohneEmoji(t).replace(BULLET, '').replace(SCHRITTNR, '').trim();
      if (!t || t.length < 3) return;
      if (abschnitt && !abschnittSchritt) { t = abschnitt + ': ' + t; abschnittSchritt = true; }
      erg.schritte.push(t); letzteArt = 's';
    };
    zeilen.forEach(zeile => {
      if (!zeile) { letzteArt = letzteArt === 'z' ? 'z-' : letzteArt; return; }
      const sauber = zeileSauber(zeile);
      if (!sauber) return;
      const kz = KOPF_ZUTATEN.exec(sauber);
      if (kz) {
        modus = 'zutaten'; letzteArt = 'k';
        if (kz[2] && !erg.portionen) erg.portionen = parseInt(kz[2], 10);
        const rest = sauber.slice(kz[0].length).trim();
        if (rest) (zutatenAusZeile(rest, true) || []).forEach(z => erg.zutaten.push(z));
        return;
      }
      if (KOPF_SCHRITTE.test(sauber)) { modus = 'schritte'; abschnitt = ''; const rest = sauber.replace(KOPF_SCHRITTE, '').trim(); if (rest.length > 3) schrittDazu(rest); return; }
      const ab = ABSCHNITT.exec(sauber);
      if (ab) {
        let kopf = ab[1].trim();
        if (!ersterKopf && !erg.zutaten.length && !vorZutaten.length) {
          // „Beeren-Napoleon-Teig:“ (Titel + Abschnitt zusammengezogen) → Titel „Beeren-Napoleon“, Abschnitt „Teig“
          const tk = /^(.*\S)[-\s](teig|creme|füllung|soße|sauce|boden|belag|тесто|крем)$/iu.exec(kopf);
          if (tk && tk[1].length >= 3) { ersterKopf = tk[1]; kopf = tk[2][0].toUpperCase() + tk[2].slice(1); } else ersterKopf = kopf;
        }
        abschnitt = kopf; abschnittSchritt = false; letzteArt = 'k'; if (modus === 'schritte' && !/(teig|creme|füllung|soße|sauce|тесто|крем|начинка)/i.test(abschnitt)) modus = null; return; }
      // Zutat? (in Zutatenlisten auch ohne Menge)
      const lose = modus === 'zutaten' || letzteArt === 'z' || letzteArt === 'k';
      const istSchrittig = (/[.!?]$/.test(sauber) && sauber.length > 30) || sauber.length > 80 || SCHRITTNR.test(ohneEmoji(zeile).replace(BULLET, ''));
      const liste = /,\s/.test(sauber) ? zutatenAusZeile(zeile, false) : null; // „430 g Mehl, 250 g Butter, …“
      const zs = liste && liste.length >= 2 ? liste : istSchrittig ? null : zutatenAusZeile(zeile, lose && modus !== 'schritte');
      if (zs && (modus !== 'schritte' || zs[0].menge)) { zs.forEach(z => erg.zutaten.push(z)); letzteArt = 'z'; if (modus === null && erg.zutaten.length >= 2) modus = 'gemischt'; return; }
      // Schritt?
      if (erg.zutaten.length || modus === 'schritte' || abschnitt) { schrittDazu(zeile); return; }
      vorZutaten.push(sauber); vorRoh.push(zeile);
    });
    if (!vorZutaten.length && ersterKopf) { vorZutaten.push(ersterKopf); vorRoh.push(ersterKopf); }
    // Titel: erste sinnvolle Zeile vor den Zutaten
    const titelZeile = vorZutaten.find(z => z.length >= 3 && !/^(werbung|anzeige|ad|unbezahlte werbung)\b/i.test(z) && !/^(тгк|tgk|telegram)\b/i.test(z));
    if (titelZeile) {
      const r = vorRoh[vorZutaten.indexOf(titelZeile)] || titelZeile;
      let t = zeileSauber(r.split(/(?<=[!?.])\s+|\s*[\p{Extended_Pictographic}]+\s*/u).find(x => zeileSauber(x).length >= 3) || titelZeile).replace(/[!.:]+$/, '').trim();
      if (t.length > 70) t = t.slice(0, 70).replace(/\s+\S*$/, '') + ' …';
      erg.titel = t;
      const rest = vorZutaten.filter(z => z !== titelZeile).join(' ').trim();
      if (rest) erg.hinweise.push(rest.slice(0, 300));
    }
    // lange Schritte in handliche Stücke (für den Koch-Modus)
    erg.schritte = erg.schritte.flatMap(s => {
      if (s.length <= 200) return [s];
      return s.split(/(?<=[.!?])\s+(?=[A-ZÄÖÜА-ЯЁ])/u).reduce((acc, satz) => {
        if (!acc.length || acc[acc.length - 1].length > 90) acc.push(satz); else acc[acc.length - 1] += ' ' + satz; return acc; }, []);
    }).filter(s => s && s.length > 2).slice(0, 40);
    erg.zutaten = erg.zutaten.filter(z => z.name && z.name.length <= 80).slice(0, 60);
    if (!erg.zeit && erg.schritte.length) {
      const summe = erg.schritte.reduce((s, x) => { const m = /(\d{1,3})\s*(?:min|minuten|мин)/i.exec(x); const h = /(\d{1,2})\s*(?:std|stunden?|час)/i.exec(x); return s + (m ? +m[1] : 0) + (h && !/kühl|холод/i.test(x) ? +h[1] * 60 : 0); }, 0);
      if (summe) erg.zeit = Math.min(240, summe + 10);
    }
    return erg;
  }

  global.RezeptText = { zerlegen, zutatZerlegen, hatKyrillisch: (t) => /[\u0400-\u04FF]/.test(String(t || '')) };
})(typeof window !== 'undefined' ? window : globalThis);
