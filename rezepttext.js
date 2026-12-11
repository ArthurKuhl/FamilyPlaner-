// ==================== 📋 REZEPTTEXT LESEN ====================
// Macht aus frei geschriebenem Rezepttext (TikTok-/Instagram-Beschreibung, WhatsApp, Text aus einem Screenshot …)
// ein Rezept: Titel, Portionen, Zeit, Zutaten (Menge/Einheit/Name), Schritte, Tags.
// RezeptText.zerlegen(text) → { titel, portionen, zeit, zutaten:[{menge,einheit,name}], schritte:[], tags:[], hinweise:[] }
(function (global) {
  'use strict';

  const EINHEITEN = ['g', 'gr', 'gramm', 'kg', 'mg', 'ml', 'l', 'liter', 'cl', 'dl', 'el', 'tl', 'esslöffel', 'teelöffel', 'msp', 'messerspitze', 'prise', 'prisen',
    'stk', 'stück', 'becher', 'dose', 'dosen', 'pck', 'päckchen', 'packung', 'pkg', 'pkt', 'bund', 'zehe', 'zehen', 'scheibe', 'scheiben', 'tasse', 'tassen',
    'glas', 'gläser', 'handvoll', 'hand voll', 'schuss', 'spritzer', 'würfel', 'blatt', 'blätter', 'zweig', 'zweige', 'stange', 'stangen', 'knolle', 'kopf', 'tropfen',
    'cup', 'cups', 'tbsp', 'tsp', 'oz', 'lb', 'tl.', 'el.', 'pck.', 'stk.', 'msp.', 'pkt.', 'gr.'];
  const EINHEIT_NORM = { gr: 'g', 'gr.': 'g', gramm: 'g', liter: 'l', esslöffel: 'EL', el: 'EL', 'el.': 'EL', teelöffel: 'TL', tl: 'TL', 'tl.': 'TL', msp: 'Msp.', 'msp.': 'Msp.', messerspitze: 'Msp.',
    pck: 'Pck.', 'pck.': 'Pck.', päckchen: 'Pck.', pkt: 'Pck.', 'pkt.': 'Pck.', pkg: 'Pck.', stk: 'Stück', 'stk.': 'Stück', tbsp: 'EL', tsp: 'TL', 'hand voll': 'Handvoll' };
  const MENGE = '(?:ca\\.?\\s*)?(?:\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+(?:[.,]\\d+)?)?(?:\\s*\\/\\s*\\d+)?\\s*[½¼¾⅓⅔⅛]?|[½¼¾⅓⅔⅛])';
  const EINH_RE = EINHEITEN.slice().sort((a, b) => b.length - a.length).map(e => e.replace(/\./g, '\\.')).join('|');
  const RE_VORNE = new RegExp('^(' + MENGE + ')\\s*(' + EINH_RE + ')?(?![a-zäöüß])\\.?\\s*(.+)$', 'i');
  const RE_HINTEN = new RegExp('^(.+?)[\\s:–-]+(' + MENGE + ')\\s*(' + EINH_RE + ')?\\.?$', 'i');
  const RE_WORTMENGE = /^(eine?n?|etwas|wenig|reichlich|1\/2|halbe?n?)\s+(prise|schuss|spritzer|handvoll|bund|dose|becher|tasse|zehe|stück|scheibe|packung|päckchen)?\s*(.+)$/i;
  const KOPF_ZUTATEN = /^(?:die\s+)?(zutaten|ingredients|du brauchst|ihr braucht|was (?:du|ihr) brauch(?:s)?t|einkaufsliste|für\s+\d+\s*(?:portionen|personen|stück)|zutatenliste)\b\s*[:\-–]?\s*/i;
  const KOPF_SCHRITTE = /^(?:die\s+)?(zubereitung|anleitung|so geht'?s|so wird'?s gemacht|und so geht'?s|instructions|method|directions|schritte|vorgehen|rezept\s*[:\-]|how to)\b\s*[:\-–]?\s*/i;
  const UNTERKOPF = /^(?:für\s+(?:den|die|das)\s+\S+.*|(?:teig|soße|sauce|dressing|topping|füllung|creme|boden|glasur|marinade|dip|belag)\s*)[:]\s*$/i;
  const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
  const BULLET = /^[\s•·▪▫◦‣∙*–—>\-✔✓☑︎]+/;
  const SCHRITTNR = /^(?:schritt\s*)?(\d{1,2})\s*[.):]\s+|^(\d{1,2})[️⃣]+\s*/i;

  function bereinigen(text) {
    return String(text || '').replace(/\r\n?/g, '\n').replace(/\\n/g, '\n').replace(/[​‌⁠﻿]/g, '').replace(/ /g, ' ');
  }
  function ohneEmoji(s) { return s.replace(EMOJI, ' ').replace(/\s{2,}/g, ' ').trim(); }
  function zeileSauber(s) { return ohneEmoji(s).replace(BULLET, '').trim(); }

  // Einzeiler („Zutaten: 200g Mehl, 2 Eier … Zubereitung: …“) in Zeilen aufbrechen
  function inZeilen(text) {
    let t = bereinigen(text);
    const zeilen = t.split('\n').filter(z => z.trim());
    if (zeilen.length >= 5) return t.split('\n');
    t = t.replace(/\s*(?=\b(?:zutaten|zubereitung|anleitung|so geht'?s|ingredients|instructions)\b\s*[:\-–])/gi, '\n')
      .replace(/\s*(?:[•▪✅✔️➡️👉🔸🔹▫️◾️]|\s-\s)\s*/gu, '\n')
      .replace(/\s+(?=\d{1,2}[.)]\s+[A-ZÄÖÜ])/g, '\n')
      .replace(/\s+(?=\d️⃣)/gu, '\n');
    return t.split('\n');
  }

  function zutatZerlegen(roh) {
    let s = zeileSauber(roh).replace(/\s*\(([^)]*)\)\s*$/, (m, x) => ' (' + x + ')');
    if (!s) return null;
    let m = RE_VORNE.exec(s);
    if (m && m[3] && !/^\d/.test(m[3])) {
      const einheit = m[2] ? (EINHEIT_NORM[m[2].toLowerCase()] || m[2]) : '';
      return { menge: m[1].replace(/^ca\.?\s*/i, '').replace(/\s+/g, '').replace('.', ','), einheit, name: m[3].replace(/^[\s:,-]+/, '').trim() };
    }
    m = RE_HINTEN.exec(s);
    if (m && m[1].length <= 40 && !/\d/.test(m[1])) {
      const einheit = m[3] ? (EINHEIT_NORM[m[3].toLowerCase()] || m[3]) : '';
      return { menge: m[2].replace(/\s+/g, '').replace('.', ','), einheit, name: m[1].replace(/[:\s]+$/, '').trim() };
    }
    m = RE_WORTMENGE.exec(s);
    if (m && m[3] && m[3].length <= 40) {
      const w = m[1].toLowerCase();
      const menge = /^ein/.test(w) ? '1' : /halb|1\/2/.test(w) ? '½' : '';
      const einheit = m[2] ? (EINHEIT_NORM[m[2].toLowerCase()] || m[2][0].toUpperCase() + m[2].slice(1).toLowerCase()) : (menge ? '' : w);
      return { menge, einheit, name: m[3].trim() };
    }
    return { menge: '', einheit: '', name: s };
  }
  function siehtAusWieZutat(s) {
    const t = zeileSauber(s);
    if (!t || t.length > 70) return false;
    if (RE_VORNE.test(t) && !/^\d{1,2}[.)]\s/.test(t)) return true;
    if (RE_HINTEN.test(t) && t.length <= 45) return true;
    if (/^(salz|pfeffer|öl|olivenöl|butter|zucker|wasser|petersilie|schnittlauch|basilikum|zimt|honig)\b/i.test(t) && t.length <= 35) return true;
    return /^(etwas|eine?\s+prise|1\s+prise|nach\s+belieben|n\.\s*b\.)/i.test(t);
  }
  function siehtAusWieSchritt(s) {
    const t = zeileSauber(s);
    return SCHRITTNR.test(ohneEmoji(s).replace(BULLET, '')) || (t.length > 45 && /[.!]$|\b(geben|kochen|backen|braten|schneiden|mischen|verrühren|anbraten|servieren|würzen|rühren|hinzufügen|lassen|ofen)\b/i.test(t));
  }

  function zerlegen(text) {
    const erg = { titel: '', portionen: null, zeit: null, zutaten: [], schritte: [], tags: [], hinweise: [] };
    let roh = bereinigen(text);
    // Hashtags & Erwähnungen
    erg.tags = [...new Set((roh.match(/#[\p{L}\d_]+/gu) || []).map(t => t.slice(1).toLowerCase()).filter(t => t.length > 2 && t.length < 25 && !/^(fyp|foryou|foryoupage|viral|trending|tiktok|reels?|instafood|foodtok|explore|food|rezept|rezepte|recipe|recipes|xyzbca)$/.test(t)))].slice(0, 6);
    roh = roh.replace(/^\s*(?:\[?\s*(?:unbezahlte\s+)?(?:werbung|anzeige)\s*\]?)\s*[.:|–-]?\s*/i, '').replace(/#[\p{L}\d_]+/gu, ' ').replace(/(^|\s)@[\w.]+/g, ' ');
    const portionen = /(?:für|ergibt|reicht für|serves|portionen?:?)\s*(\d{1,2})\s*(?:portionen|personen|pers\.|stück|servings|people)?/i.exec(roh) || /(\d{1,2})\s*(?:portionen|personen|servings)/i.exec(roh);
    if (portionen) erg.portionen = Math.min(20, parseInt(portionen[1], 10));
    const zeit = /(?:gesamt(?:zeit)?|zeit|dauer|fertig in|in nur|ready in|total)\D{0,12}(\d{1,3})\s*(?:min|minuten)/i.exec(roh) || /(\d{1,3})\s*(?:min\.?|minuten)\s*(?:rezept|gericht|meal)/i.exec(roh);
    if (zeit) erg.zeit = parseInt(zeit[1], 10);
    const std = /(\d{1,2})\s*(?:std|stunden?)\b/i.exec(roh);
    if (!erg.zeit && std && /gesamt|dauer|zeit/i.test(roh.slice(Math.max(0, std.index - 20), std.index))) erg.zeit = parseInt(std[1], 10) * 60;

    const zeilen = inZeilen(roh).map(z => z.trim());
    let modus = null; // null | 'zutaten' | 'schritte'
    const vorZutaten = [], vorRoh = [];
    zeilen.forEach(zeile => {
      if (!zeile) return;
      const sauber = zeileSauber(zeile);
      if (!sauber) return;
      if (KOPF_ZUTATEN.test(sauber)) { modus = 'zutaten'; const rest = sauber.replace(KOPF_ZUTATEN, '').trim(); if (rest && !/^\(?für\s+\d/i.test(rest)) rest.split(/\s*[,;]\s*/).forEach(x => { const z = zutatZerlegen(x); if (z && z.name) erg.zutaten.push(z); }); return; }
      if (KOPF_SCHRITTE.test(sauber)) { modus = 'schritte'; const rest = sauber.replace(KOPF_SCHRITTE, '').trim(); if (rest.length > 3) erg.schritte.push(rest); return; }
      if (UNTERKOPF.test(sauber)) return;
      if (modus === 'zutaten') {
        if (!siehtAusWieZutat(zeile) && (siehtAusWieSchritt(zeile) || /[.!]$/.test(sauber) || sauber.length > 45)) { modus = 'schritte'; }
        else {
          const teile = sauber.length > 50 && sauber.includes(',') && !/\d+,\d/.test(sauber) ? sauber.split(/\s*,\s*/) : [sauber];
          teile.forEach(x => { const z = zutatZerlegen(x); if (z && z.name) erg.zutaten.push(z); });
          return;
        }
      }
      if (modus === 'schritte') { erg.schritte.push(ohneEmoji(zeile).replace(BULLET, '').replace(SCHRITTNR, '').trim()); return; }
      // noch kein Abschnitt erkannt
      if (siehtAusWieZutat(zeile)) { const z = zutatZerlegen(zeile); if (z) erg.zutaten.push(z); modus = erg.zutaten.length >= 2 ? 'zutaten' : modus; return; }
      if (siehtAusWieSchritt(zeile) && erg.zutaten.length) { modus = 'schritte'; erg.schritte.push(ohneEmoji(zeile).replace(BULLET, '').replace(SCHRITTNR, '').trim()); return; }
      vorZutaten.push(sauber);
      vorRoh.push(zeile);
    });
    // Titel: erste sinnvolle Zeile vor den Zutaten
    const titelZeile = vorZutaten.find(z => z.length >= 3 && !/^(werbung|anzeige|ad|unbezahlte werbung)\b/i.test(z));
    if (titelZeile) {
      const roh = vorRoh[vorZutaten.indexOf(titelZeile)] || titelZeile;
      let t = zeileSauber(roh.split(/(?<=[!?.])\s+|\s*[\p{Extended_Pictographic}]+\s*/u).find(x => zeileSauber(x).length >= 3) || titelZeile).replace(/[!.:]+$/, '').trim();
      if (t.length > 70) t = t.slice(0, 70).replace(/\s+\S*$/, '') + ' …';
      erg.titel = t;
      const rest = vorZutaten.filter(z => z !== titelZeile).join(' ').trim();
      if (rest) erg.hinweise.push(rest.slice(0, 300));
    }
    // ein einziger langer Schritt → in Sätze teilen
    if (erg.schritte.length === 1 && erg.schritte[0].length > 120) {
      erg.schritte = erg.schritte[0].split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).reduce((acc, satz) => {
        if (!acc.length || acc[acc.length - 1].length > 70) acc.push(satz); else acc[acc.length - 1] += ' ' + satz; return acc; }, []);
    }
    erg.schritte = erg.schritte.filter(s => s && s.length > 2).slice(0, 40);
    erg.zutaten = erg.zutaten.filter(z => z.name && z.name.length <= 80).slice(0, 60);
    if (!erg.zeit && erg.schritte.length) {
      const summe = erg.schritte.reduce((s, x) => s + ((/(\d{1,3})\s*(?:min|minuten)/i.exec(x) || [0, 0])[1] | 0), 0);
      if (summe) erg.zeit = Math.min(240, summe + 10);
    }
    return erg;
  }

  global.RezeptText = { zerlegen, zutatZerlegen };
})(typeof window !== 'undefined' ? window : globalThis);
