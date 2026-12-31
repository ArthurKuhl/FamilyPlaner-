// 📖 Handbuch – macht aus den ℹ️-Infos eines Moduls ein kleines Buch zum Durchblättern.
// Quelle sind die bestehenden Karten im Modul:  #infosModal  >  .info-disclaimer  +  details.info-karte (summary + .info-inhalt)
// Zusätzlich im Inhalt nutzbar:  <p class="info-tipp">…</p>  (handschriftliche Randnotiz)  ·  <div class="info-merk">…</div> (eingeklebter Merkzettel)
//   Handbuch.ausModal(element, 'handwerk')   – öffnet das Buch mit dem Umschlag
//   Handbuch.ausDatei('handwerk')            – lädt die Infos aus dem Modul (für das Bücherregal)
//   Handbuch.regal()                         – 📚 Bücherregal mit allen Handbüchern
(function () {
  'use strict';

  const BUECHER = {
    handwerk: { datei: 'handwerk.html', titel: 'Das kleine Werkstatt-Handbuch', untertitel: 'Werkzeug · Sicherheit · Reparaturen', band: 1,
      farbe: '#7a4528', farbe2: '#4b2915', akzent: '#e7bf73', bild: 'werkstatt', inhaltBild: 'werkzeug', merkBild: 'helm', schluss: 'Viel Freude beim Werkeln!', fertig: true },
    kochen: { datei: 'kochen.html', titel: 'Das kleine Küchen-Handbuch', untertitel: 'Techniken · Vorrat · Würzen', band: 2,
      farbe: '#9c4a2c', farbe2: '#5e2614', akzent: '#f0c98a', bild: 'kueche', inhaltBild: 'pfanne', merkBild: 'kochmuetze', schluss: 'Guten Appetit!', fertig: true },
    gesundheit: { datei: 'gesundheit.html', titel: 'Das kleine Gesundheits-Handbuch', untertitel: 'Ernährung · Bewegung · Erholung', band: 3,
      farbe: '#2f5f5a', farbe2: '#183633', akzent: '#bfe0c8', bild: 'herz', inhaltBild: 'teller', merkBild: 'stethoskop', schluss: 'Bleibt gesund!', fertig: true },
    garten: { datei: 'garten.html', titel: 'Das kleine Garten-Handbuch', untertitel: 'Naturgarten · Gemüse · Tiere', band: 4,
      farbe: '#46613b', farbe2: '#25361f', akzent: '#dfe8b0', bild: 'blatt', inhaltBild: 'giesskanne', merkBild: 'spaten', schluss: 'Frohes Gärtnern!', fertig: true, quelle: 'tipps' },
    handarbeit: { datei: 'handbuecher/handarbeit.html', titel: 'Das kleine Handarbeits-Handbuch', untertitel: 'Nähen · Stricken · Häkeln', band: 5,
      farbe: '#7a3b5e', farbe2: '#43203a', akzent: '#f3c6d8', bild: 'handarbeit', inhaltBild: 'garnrolle', merkBild: 'schere', schluss: 'Viel Freude beim Werkeln mit Faden und Wolle!', fertig: true },
    neustart: { datei: 'handbuecher/neustart.html', titel: 'Neustart – Kleines Handbuch für den Wiederaufbau', kurz: 'Neustart', untertitel: 'Wasser · Nahrung · Werkzeug · Wissen', band: 6,
      farbe: '#3c4a4e', farbe2: '#1c2427', akzent: '#e8b45a', bild: 'neustart', inhaltBild: 'kompass', merkBild: 'pflanze', schluss: 'Wissen überlebt, wenn man es teilt.', fertig: true }
  };

  // ---------------------------------------------------------------- Zeichnungen (eigene, schlichte Tuschezeichnungen)
  const Z = {
    werkzeug: '<ellipse cx="60" cy="56" rx="46" ry="16" class="hb-aq"/><path d="M22 36h76v34H22z M22 48h76 M48 36v-7q0-4 4-4h16q4 0 4 4v7"/><rect x="55" y="44" width="10" height="8" rx="1.5"/><path d="M80 36l9-20" stroke-width="3"/><path d="M88 18l5-11" stroke-width="6"/><path d="M36 36l-7-17"/><path d="M19 21l16-7" stroke-width="5"/>',
    helm: '<ellipse cx="60" cy="60" rx="44" ry="14" class="hb-aq"/><path d="M28 54q0-30 32-30t32 30z"/><path d="M20 54h80q4 0 4 4t-4 4H20q-4 0-4-4t4-4z"/><path d="M60 24v30 M47 28q-6 10-6 26 M73 28q6 10 6 26"/><path d="M34 70q8 6 16 0 M70 70q8 6 16 0 M50 70h20"/>',
    hahn: '<ellipse cx="62" cy="62" rx="42" ry="14" class="hb-aq"/><path d="M16 14v44 M16 26h50q14 0 14 14v8 M16 38h36q8 0 8 8"/><path d="M44 26V16 M34 14h20" stroke-width="3"/><path d="M80 56q-6 8 0 12q6-4 0-12z"/><path d="M76 74q4 3 8 0" opacity=".6"/>',
    haus: '<ellipse cx="60" cy="62" rx="46" ry="14" class="hb-aq"/><path d="M18 44L44 22l26 22 M24 40v30h40V40 M38 70V56h12v14"/><rect x="78" y="34" width="28" height="32" rx="3"/><path d="M84 30v8 M100 30v8 M78 43h28 M85 54l4 4 8-8"/>',
    bohrer: '<ellipse cx="58" cy="60" rx="44" ry="14" class="hb-aq"/><path d="M18 30h46q8 0 8 8v4q0 8-8 8H18z"/><path d="M36 50l-6 22h14l4-22 M72 40h30"/><path d="M80 36l4 8 M88 36l4 8 M96 36l4 8"/><circle cx="106" cy="50" r="1.4"/><circle cx="110" cy="56" r="1"/><circle cx="102" cy="58" r="1.2"/><path d="M24 36h22" opacity=".6"/>',
    rolle: '<ellipse cx="56" cy="62" rx="44" ry="14" class="hb-aq"/><rect x="22" y="16" width="58" height="20" rx="9"/><path d="M80 26h8v18H54v10"/><rect x="50" y="54" width="8" height="22" rx="3"/><path d="M34 36q0 9 3 11q3-2 3-11 M62 36q0 6 2 7q2-1 2-7"/>',
    zollstock: '<ellipse cx="60" cy="58" rx="48" ry="14" class="hb-aq"/><path d="M12 64L42 24l30 40 30-40" stroke-width="9" stroke-linejoin="round"/><path d="M12 64L42 24l30 40 30-40" stroke-width="1.4" stroke-dasharray="1.2 5" class="hb-papierstrich"/>',
    buch: '<ellipse cx="60" cy="60" rx="46" ry="14" class="hb-aq"/><path d="M60 28q-18-10-42-6v42q24-4 42 6q18-10 42-6V22q-24-4-42 6z M60 28v42"/><path d="M28 34q12-2 24 2 M28 44q12-2 24 2 M68 36q12-4 24-2 M68 46q12-4 24-2" opacity=".55"/>',
    pfanne: '<ellipse cx="54" cy="58" rx="44" ry="13" class="hb-aq"/><path d="M14 40q0 20 36 20t36-20z M12 40h76"/><path d="M88 42l24-8" stroke-width="5"/><path d="M38 46q-6-7 3-10q12-3 15 5q-3 7-18 5z"/><circle cx="46" cy="42" r="3.2"/><path d="M36 30q-3-6 0-12 M50 28q-3-6 0-12 M64 30q-3-6 0-12" opacity=".6"/>',
    ei: '<ellipse cx="60" cy="64" rx="46" ry="12" class="hb-aq"/><path d="M38 68q-16 0-16-18q0-26 16-30q16 4 16 30q0 18-16 18z"/><path d="M62 46h20 M76 40l6 6-6 6"/><path d="M88 52q0 14 12 14t12-14z M86 52h28"/><circle cx="95" cy="47" r="1.3"/><circle cx="101" cy="45" r="1.3"/><circle cx="106" cy="48" r="1.3"/>',
    flocke: '<circle cx="60" cy="40" r="30" class="hb-aq"/><path d="M60 12v56 M36 26l48 28 M36 54l48-28"/><path d="M53 18l7 7 7-7 M53 62l7-7 7 7 M37 34l9-3-2-9 M83 46l-9 3 2 9 M37 46l9 3-2 9 M83 34l-9-3 2-9"/>',
    streuer: '<ellipse cx="62" cy="66" rx="44" ry="11" class="hb-aq"/><path d="M38 32q0-12 12-12t12 12v32q0 6-6 6H44q-6 0-6-6z M38 32h24"/><circle cx="45" cy="26" r="1.2"/><circle cx="50" cy="23" r="1.2"/><circle cx="55" cy="26" r="1.2"/><path d="M78 70h18 M80 70l3-32h8l3 32 M82 38q-4-9 5-13q9 4 5 13 M87 25v-7 M84 18h6"/><path d="M24 20l3 4 M20 30l4 2 M28 12l1 4" opacity=".6"/>',
    messer: '<ellipse cx="60" cy="62" rx="48" ry="12" class="hb-aq"/><path d="M14 50q32-2 60-20l4 4v16H14z"/><path d="M78 36h26q4 0 4 4v6q0 4-4 4H78z"/><circle cx="88" cy="43" r="1.5"/><circle cx="98" cy="43" r="1.5"/><path d="M10 62h100v8H10z" opacity=".7"/>',
    glas: '<ellipse cx="60" cy="66" rx="40" ry="11" class="hb-aq"/><path d="M42 18h36v8H42z M44 26h32q6 4 6 12v28q0 6-6 6H44q-6 0-6-6V38q0-8 6-12z"/><path d="M38 46q11-5 22 0t22 0" opacity=".7"/><rect x="48" y="52" width="24" height="12" rx="2"/>',
    waage: '<ellipse cx="60" cy="66" rx="46" ry="11" class="hb-aq"/><path d="M28 30q0 14 32 14t32-14z M24 30h72"/><path d="M60 44v8 M26 52h68l-6 18H32z"/><circle cx="60" cy="61" r="5"/><path d="M60 61l3-3"/>',
    seife: '<ellipse cx="56" cy="64" rx="44" ry="11" class="hb-aq"/><path d="M24 54q0-10 10-10h34q10 0 10 10v4q0 10-10 10H34q-10 0-10-10z M30 50q4-3 10-3"/><circle cx="86" cy="34" r="7"/><circle cx="100" cy="20" r="4.5"/><circle cx="78" cy="18" r="3.5"/><circle cx="104" cy="40" r="3"/><path d="M83 31q2-2 4-1" opacity=".6"/>',
    kochmuetze: '<ellipse cx="60" cy="64" rx="40" ry="11" class="hb-aq"/><path d="M38 52q-16-2-16-15q0-13 15-13q3-12 23-12t23 12q15 0 15 13t-16 15z M40 52v16h40V52 M40 58h40"/><path d="M50 40v10 M60 38v12 M70 40v10" opacity=".55"/>',
    personenwaage: '<ellipse cx="60" cy="66" rx="44" ry="11" class="hb-aq"/><path d="M28 28h64q6 0 6 6v32q0 6-6 6H28q-6 0-6-6V34q0-6 6-6z"/><path d="M44 36h32v12H44z M60 48l4-9"/><path d="M38 58q5-5 10 0v8H38z M72 58q5-5 10 0v8H72z"/>',
    teller: '<ellipse cx="60" cy="62" rx="46" ry="12" class="hb-aq"/><circle cx="60" cy="42" r="24"/><circle cx="60" cy="42" r="16" opacity=".7"/><path d="M60 26v32 M60 42h16" opacity=".55"/><path d="M22 18v8q0 6 4 6t4-6v-8 M26 18v48"/><path d="M96 18q7 9 0 24v24"/>',
    pflanze: '<ellipse cx="60" cy="66" rx="40" ry="10" class="hb-aq"/><path d="M60 66V34 M60 46q-20-2-22-20q18 0 22 20z M60 38q16-4 22-20q-18-2-22 20z"/><path d="M32 66h56"/><path d="M40 70h8 M70 70h10" opacity=".5"/>',
    hantel: '<ellipse cx="60" cy="58" rx="48" ry="12" class="hb-aq"/><path d="M30 40h60" stroke-width="4"/><path d="M22 24h9v32h-9z M89 24h9v32h-9z M13 31h9v18h-9z M98 31h9v18h-9z"/>',
    mond: '<circle cx="62" cy="40" r="30" class="hb-aq"/><path d="M70 14a27 27 0 1 0 22 42a21 21 0 1 1-22-42z"/><path d="M30 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M98 22l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z"/><path d="M24 50h8l-8 8h8" opacity=".6"/>',
    schuh: '<ellipse cx="58" cy="64" rx="46" ry="11" class="hb-aq"/><path d="M16 58q0-14 6-24l12 4q8 2 14 10q18 2 40 6q12 2 12 10v4H16z M16 62h84"/><path d="M38 42l6-4 M44 47l6-4 M50 51l6-4"/><path d="M60 58h30" opacity=".5"/>',
    stethoskop: '<ellipse cx="60" cy="64" rx="42" ry="11" class="hb-aq"/><path d="M36 16v12q0 16 14 16t14-16V16 M50 44v8q0 14 14 14h6q14 0 14-14V42"/><circle cx="84" cy="35" r="7"/><circle cx="84" cy="35" r="2.5"/><circle cx="36" cy="13" r="2.5"/><circle cx="64" cy="13" r="2.5"/>',
    schmetterling: '<ellipse cx="60" cy="44" rx="44" ry="26" class="hb-aq"/><path d="M60 26v34 M60 30q-30-22-36 0q-2 14 36 10z M60 30q30-22 36 0q2 14-36 10z M60 42q-24 4-24 18q10 8 24-8z M60 42q24 4 24 18q-10 8-24-8z"/><path d="M60 26q-4-8-10-11 M60 26q4-8 10-11"/><circle cx="40" cy="30" r="3" opacity=".6"/><circle cx="80" cy="30" r="3" opacity=".6"/>',
    wurm: '<rect x="10" y="32" width="100" height="40" rx="8" class="hb-aq"/><path d="M10 32h100"/><path d="M24 56q8-12 16 0t16 0 16 0 16 0" stroke-width="5"/><path d="M86 32V16 M86 24q-9-2-11-9q9 0 11 9z M86 19q7-5 13-4q-2 7-13 4z"/><circle cx="30" cy="42" r="1.3"/><circle cx="66" cy="66" r="1.3"/><circle cx="98" cy="48" r="1.3"/><circle cx="46" cy="68" r="1.3"/>',
    moehre: '<ellipse cx="60" cy="66" rx="40" ry="10" class="hb-aq"/><path d="M48 30q12-8 24 0l-16 42q-2 3-4 0z"/><path d="M57 26q-9-12-3-21 M60 25q1-14 10-18 M63 27q10-9 19-6"/><path d="M52 40h7 M54 50h6 M56 60h4" opacity=".6"/>',
    korb: '<ellipse cx="60" cy="66" rx="46" ry="10" class="hb-aq"/><path d="M20 42h80l-9 30H29z M28 42q32-40 64 0"/><path d="M42 42l3 30 M60 42v30 M78 42l-3 30 M24 54h72" opacity=".7"/><path d="M36 42a8 8 0 0 1 16 0 M60 42a9 9 0 0 1 18 0"/><path d="M56 34q2-6 6-8" opacity=".7"/>',
    giesskanne: '<ellipse cx="58" cy="66" rx="44" ry="10" class="hb-aq"/><path d="M34 34h40v34q0 4-4 4H38q-4 0-4-4z M74 46l24-18 M94 24l8 8 M34 42q-14 0-14 12t14 10 M42 34q12-16 24 0"/><path d="M104 38v5 M108 46v5 M100 46v4" opacity=".7"/>',
    spaten: '<ellipse cx="60" cy="68" rx="36" ry="9" class="hb-aq"/><path d="M60 14v36 M50 12h20 M50 12q0 6 4 6 M70 12q0 6-4 6"/><path d="M47 50h26v12q0 10-13 13q-13-3-13-13z"/><path d="M30 72q10-6 20-2 M74 70q8-4 16 0" opacity=".6"/>',
    garnrolle: '<ellipse cx="62" cy="64" rx="42" ry="11" class="hb-aq"/><path d="M42 14h34v7H42z M42 59h34v7H42z M46 21h26v38H46z"/><path d="M46 28h26 M46 35h26 M46 42h26 M46 49h26" opacity=".55"/><path d="M72 42q20 4 22 16t16 10"/><path d="M100 14l-12 30" stroke-width="1.6"/><ellipse cx="99" cy="17" rx="1.2" ry="3" transform="rotate(22 99 17)"/>',
    nadel: '<ellipse cx="60" cy="62" rx="46" ry="11" class="hb-aq"/><path d="M20 62L94 18" stroke-width="2"/><ellipse cx="91" cy="20" rx="1.4" ry="4" transform="rotate(59 91 20)"/><path d="M92 20q12 10-2 22t-30 16q-20 6-34 2"/><path d="M14 72h92" stroke-dasharray="6 5"/>',
    flicken: '<ellipse cx="60" cy="58" rx="44" ry="20" class="hb-aq"/><path d="M34 22h52q6 0 6 6v30q0 6-6 6H34q-6 0-6-6V28q0-6 6-6z"/><path d="M35 29h50v28H35z" stroke-dasharray="4 3" opacity=".8"/><path d="M60 52q-11-6-11-13q0-5 5-5q4 0 6 4q2-4 6-4q5 0 5 5q0 7-11 13z"/>',
    schere: '<ellipse cx="62" cy="64" rx="46" ry="10" class="hb-aq"/><circle cx="28" cy="26" r="9"/><circle cx="28" cy="52" r="9"/><path d="M36 30L104 50 M36 48L104 28"/><circle cx="58" cy="39" r="1.8"/><path d="M10 72q15-6 30 0t30 0 30 0 20 0" opacity=".6"/>',
    wolle: '<ellipse cx="58" cy="66" rx="44" ry="10" class="hb-aq"/><path d="M74 12L100 70 M100 12L78 70"/><circle cx="74" cy="11" r="2.5"/><circle cx="100" cy="11" r="2.5"/><circle cx="50" cy="46" r="23"/><path d="M30 36q20 10 40-4 M28 50q22 12 44-6 M36 64q16-4 26-28 M42 25q-6 20 4 43" opacity=".75"/><path d="M27 54q-14 6-16 16" />',
    maschen: '<rect x="18" y="14" width="84" height="52" rx="6" class="hb-aq"/><path d="M27 22l6 10 6-10 M39 22l6 10 6-10 M51 22l6 10 6-10 M63 22l6 10 6-10 M75 22l6 10 6-10 M87 22l6 10 6-10 M27 36l6 10 6-10 M39 36l6 10 6-10 M51 36l6 10 6-10 M63 36l6 10 6-10 M75 36l6 10 6-10 M87 36l6 10 6-10 M27 50l6 10 6-10 M39 50l6 10 6-10 M51 50l6 10 6-10 M63 50l6 10 6-10 M75 50l6 10 6-10 M87 50l6 10 6-10"/>',
    haekelnadel: '<ellipse cx="62" cy="64" rx="46" ry="10" class="hb-aq"/><path d="M18 58L92 16" stroke-width="2.6"/><path d="M92 16q6-4 3-8q-3-2-6 2"/><path d="M38 48l12-7" stroke-width="7"/><path d="M50 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0 M60 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0 M70 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0 M80 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0 M90 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0 M100 68a5 3 0 1 0 10 0a5 3 0 1 0-10 0"/>',
    teddy: '<circle cx="60" cy="44" r="28" class="hb-aq"/><circle cx="43" cy="25" r="7"/><circle cx="77" cy="25" r="7"/><circle cx="60" cy="44" r="21"/><circle cx="52" cy="40" r="1.8"/><circle cx="68" cy="40" r="1.8"/><ellipse cx="60" cy="52" rx="7" ry="5"/><path d="M58 50h4"/><path d="M41 36q19 6 38 0 M40 48q20 6 40 0" opacity=".35"/>',
    kissen: '<ellipse cx="60" cy="64" rx="46" ry="10" class="hb-aq"/><path d="M22 22q38-8 76 0q-6 20 0 40q-38 8-76 0q6-20 0-40z"/><path d="M29 28q31-6 62 0q-5 16 0 28q-31 6-62 0q5-14 0-28z" stroke-dasharray="3 3" opacity=".6"/><path d="M76 24q-5 18 0 36" opacity=".7"/>',
    anleitung: '<ellipse cx="60" cy="68" rx="40" ry="9" class="hb-aq"/><path d="M32 10h42l12 12v50H32z M74 10v12h12"/><path d="M40 32h36 M40 40h36 M40 48h22 M40 56h30" opacity=".7"/><path d="M66 48l3 5 3-5 M72 48l3 5 3-5"/>',
    lupe: '<circle cx="50" cy="38" r="26" class="hb-aq"/><circle cx="50" cy="38" r="18"/><path d="M63 51l22 21" stroke-width="6"/><path d="M40 34l4 7 4-7 M48 34l4 7 4-7 M56 34l4 7 4-7" opacity=".8"/>',
    handarbeit: '<circle cx="80" cy="62" r="50" class="hb-aq"/><path d="M28 92h104v8H28z M40 92V50q0-10 10-10h66q10 0 10 10v12H64v30"/><path d="M118 62v16 M115 78h6"/><circle cx="110" cy="50" r="5"/><path d="M68 32h14v8H68z M75 32v-6"/><path d="M40 70h24" opacity=".5"/>',
    tropfen: '<ellipse cx="60" cy="68" rx="40" ry="8" class="hb-aq"/><path d="M60 10q-22 28-22 42a22 22 0 0 0 44 0q0-14-22-42z"/><path d="M50 52q0 8 6 12" opacity=".6"/><path d="M18 70q8-3 16 0 M86 70q8-3 16 0" opacity=".6"/>',
    amboss: '<ellipse cx="60" cy="68" rx="44" ry="9" class="hb-aq"/><path d="M28 34h58q-2 8-14 10v10h8v8H40v-8h8V44q-16-2-20-10z M86 34q16 0 26 4q-10 3-26 3"/><path d="M46 26l20-16" stroke-width="3"/><path d="M60 6l12 9" stroke-width="6"/><path d="M38 26l-4-7 M32 30l-7-2 M44 22l-1-7" opacity=".7"/>',
    blitz: '<circle cx="56" cy="40" r="30" class="hb-aq"/><path d="M64 8L40 42h16l-8 30 28-40H60z"/><path d="M84 50h24v18H84z M108 56v6 M90 59h6 M99 59h6 M102 56v6"/>',
    menschen: '<ellipse cx="60" cy="64" rx="46" ry="10" class="hb-aq"/><circle cx="38" cy="32" r="7"/><circle cx="60" cy="25" r="8"/><circle cx="82" cy="32" r="7"/><path d="M26 62q0-17 12-17t12 17 M45 62q0-22 15-22t15 22 M70 62q0-17 12-17t12 17"/>',
    kreuz: '<ellipse cx="60" cy="66" rx="44" ry="10" class="hb-aq"/><path d="M28 28h64v40H28z M50 28v-8h20v8"/><path d="M60 36v24 M48 48h24" stroke-width="4.5"/>',
    feuer: '<ellipse cx="60" cy="66" rx="40" ry="10" class="hb-aq"/><path d="M60 10q16 16 16 32a16 16 0 0 1-32 0q0-9 7-15q2 9 7 9q-5-13 2-26z"/><path d="M56 48q4 6 8 0" opacity=".6"/><path d="M32 68l56-12 M32 56l56 12" stroke-width="4.5"/>',
    fisch: '<ellipse cx="60" cy="40" rx="50" ry="22" class="hb-aq"/><path d="M16 40q24-24 58-4l20-12v32l-20-12q-34 20-58-4z"/><circle cx="32" cy="37" r="2"/><path d="M44 30q4 10 0 20"/><path d="M14 70q10-4 20 0t20 0 20 0 20 0" opacity=".55"/>',
    ziegel: '<rect x="12" y="12" width="90" height="48" rx="4" class="hb-aq"/><rect x="16" y="16" width="26" height="12" rx="1.5"/><rect x="44" y="16" width="26" height="12" rx="1.5"/><rect x="72" y="16" width="26" height="12" rx="1.5"/><rect x="30" y="30" width="26" height="12" rx="1.5"/><rect x="58" y="30" width="26" height="12" rx="1.5"/><path d="M16 30h12v12H16z M86 30h12v12H86z"/><rect x="16" y="44" width="26" height="12" rx="1.5"/><rect x="44" y="44" width="26" height="12" rx="1.5"/><rect x="72" y="44" width="26" height="12" rx="1.5"/><path d="M84 72l18-10 M100 60l8 4-6 6" opacity=".8"/>',
    kompass: '<circle cx="60" cy="40" r="32" class="hb-aq"/><circle cx="60" cy="40" r="26"/><path d="M60 16l7 24-7 24-7-24z"/><path d="M53 40h14" opacity=".5"/><path d="M60 8v5 M60 67v5 M28 40h5 M87 40h5"/><path d="M56 2l0-0" />',
    feder: '<ellipse cx="62" cy="68" rx="44" ry="9" class="hb-aq"/><path d="M26 70Q38 30 96 8q-10 42-52 54z M26 70l42-40"/><path d="M40 52q8-2 14-8 M48 40q8-2 14-8" opacity=".55"/><path d="M82 58h22v12H82z M86 54h14v4H86z"/>',
    zahn: '<ellipse cx="60" cy="40" rx="34" ry="30" class="hb-aq"/><path d="M40 18q9-5 20 2q11-7 20-2q11 6 5 25q-4 10-6 28q-2 7-7 0l-4-16q-2-5-8 0l-4 16q-5 7-7 0q-2-18-6-28q-7-19 3-25z"/><path d="M92 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" opacity=".8"/>',
    schild: '<ellipse cx="60" cy="40" rx="40" ry="32" class="hb-aq"/><path d="M60 8l30 10v22q0 22-30 34q-30-12-30-34V18z"/><path d="M46 46l14-12 14 12v14H46z M56 60v-8h8v8"/>',
    neustart: '<circle cx="80" cy="62" r="50" class="hb-aq"/><circle cx="80" cy="78" r="28"/><circle cx="80" cy="78" r="9"/><path d="M108.0 78.0L116.0 78.0 M102.7 94.5L109.1 99.2 M88.7 104.6L91.1 112.2 M71.3 104.6L68.9 112.2 M57.3 94.5L50.9 99.2 M52.0 78.0L44.0 78.0 M57.3 61.5L50.9 56.8 M71.3 51.4L68.9 43.8 M88.7 51.4L91.1 43.8 M102.7 61.5L109.1 56.8" stroke-width="7" stroke-linecap="butt"/><path d="M80 50V20 M80 34q-18-2-22-18q18 0 22 18z M80 26q14-6 22-20q-18-2-22 20z"/><path d="M22 112q58 10 116 0" opacity=".5"/>',
    ende: '<path d="M14 40q16-18 32 0t32 0 32 0"/><path d="M60 40q-6-12 0-20q6 8 0 20z M46 40q-12-4-14-14q10 2 14 14z M74 40q12-4 14-14q-10 2-14 14z"/>',
    werkstatt: '<circle cx="80" cy="62" r="50" class="hb-aq"/><circle cx="80" cy="62" r="54" stroke-dasharray="2 7"/><g transform="rotate(-38 80 62)"><path d="M76 34h8v66q0 4-4 4t-4-4z"/><path d="M58 22h44q6 0 6 6v4q0 6-6 6H58l-8-5v-6z"/></g><g transform="rotate(40 80 62)"><path d="M77 46h6v42h-6z"/><path d="M74 88h12l-2 22h-8z"/><path d="M80 46v-24 M78 24h4"/></g><path d="M40 112q40 10 80 0" opacity=".5"/>',
    kueche: '<circle cx="80" cy="62" r="50" class="hb-aq"/><path d="M42 56h76v22q0 18-18 18H60q-18 0-18-18z M34 56h92 M66 46h28"/><path d="M60 36q6-8 0-16 M80 36q6-8 0-16 M100 36q6-8 0-16"/>',
    herz: '<circle cx="80" cy="62" r="50" class="hb-aq"/><path d="M80 100q-42-24-42-50q0-18 18-18q16 0 24 14q8-14 24-14q18 0 18 18q0 26-42 50z"/><path d="M44 62h18l6-12 8 24 6-12h34"/>',
    blatt: '<circle cx="80" cy="62" r="50" class="hb-aq"/><path d="M46 96q0-58 70-62q-4 66-70 62z M46 96q26-26 56-50"/><path d="M66 78l-4-14 M80 66l-2-14 M90 58l12 0"/>'
  };
  function zeichnung(name, cls, vb) {
    return '<svg class="' + (cls || 'hb-vignette') + '" viewBox="' + (vb || '0 0 120 80') + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<g filter="url(#hb-krakel)">' + (Z[name] || Z.buch) + '</g></svg>';
  }
  function vignetteFuer(titel) {
    const t = String(titel || '').toLowerCase();
    if (/naturgarten|schmetterling/.test(t)) return 'schmetterling';
    if (/nützling|boden/.test(t)) return 'wurm';
    if (/gemüse/.test(t)) return 'moehre';
    if (/selbstversorg/.test(t)) return 'korb';
    if (/einstieg|übergewicht/.test(t)) return 'schuh';
    if (/abnehm|gewicht/.test(t)) return 'personenwaage';
    if (/ernährungsweise/.test(t)) return 'pflanze';
    if (/ernährung|mahlzeit/.test(t)) return 'teller';
    if (/fitness|training|kraft/.test(t)) return 'hantel';
    if (/schlaf|erholung/.test(t)) return 'mond';
    if (/hilfe|arzt|professionell/.test(t)) return 'stethoskop';
    if (/technik|braten|garen/.test(t)) return 'pfanne';
    if (/ersetz|substitut/.test(t)) return 'ei';
    if (/einfrier|auftau|tiefkühl/.test(t)) return 'flocke';
    if (/würz|salz|kräuter/.test(t)) return 'streuer';
    if (/messer|schneid/.test(t)) return 'messer';
    if (/reste|haltbar|vorrat|lager/.test(t)) return 'glas';
    if (/menge|portion|person/.test(t)) return 'waage';
    if (/hygien|sauber/.test(t)) return 'seife';
    if (/werkzeug|ausstattung/.test(t)) return 'werkzeug';
    if (/sicher|schutz/.test(t)) return 'helm';
    if (/reparatur|tropf|wasser/.test(t)) return 'hahn';
    if (/wartung|regelmäßig|haus/.test(t)) return 'haus';
    if (/bohr|dübel|wand/.test(t)) return 'bohrer';
    if (/streich|farbe|maler|tapez/.test(t)) return 'rolle';
    if (/mess|anzeich|maß/.test(t)) return 'zollstock';
    return 'buch';
  }
  const ROEMISCH = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------------------------------------------------------------- Lesezeichen
  const LZ_KEY = 'handbuch_lesezeichen_v1';
  function lzAlle() { try { return JSON.parse(localStorage.getItem(LZ_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function lzLesen(id) { return lzAlle()[id] || null; }
  function lzSchreiben(id, wert) { try { const a = lzAlle(); a[id] = wert; localStorage.setItem(LZ_KEY, JSON.stringify(a)); } catch (e) { } }

  // ---------------------------------------------------------------- CSS
  function cssEinfuegen() {
    if (document.getElementById('hb-css')) return;
    const papierRausch = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .45 0 0 0 0 .35 0 0 0 0 .2 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";
    const st = document.createElement('style'); st.id = 'hb-css';
    st.textContent = `
.hb-overlay{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;overflow:hidden;
  background:radial-gradient(ellipse at 50% 40%,#6a523a 0%,#3a2b1d 60%,#22180f 100%);
  --papier:#fbf5e6;--papier2:#f3e9d2;--tinte:#3b2f22;--tinte2:#806a4c;--notiz:#2f5d8a;--merk:#fff1a8;--merktinte:#4a3b10;--bildgrund:#f4ead4;--haut:#f2d3bd;--garn:var(--akzent-tinte);
  font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-user-select:none;user-select:none;animation:hbEin .25s ease-out;-webkit-tap-highlight-color:transparent}
html[data-dark="1"] .hb-overlay{background:radial-gradient(ellipse at 50% 40%,#2e271e 0%,#16110c 65%,#0b0806 100%);
  --papier:#2a251e;--papier2:#231f19;--tinte:#ece0c6;--tinte2:#b6a382;--notiz:#9cc6ee;--merk:#4b4322;--merktinte:#f4e7b4;--bildgrund:#332d25;--haut:#8a7462}
.hb-overlay.hb-regal-ebene{z-index:10040}
@keyframes hbEin{from{opacity:0}to{opacity:1}}
.hb-leiste{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:8px;padding:max(10px,env(safe-area-inset-top)) 12px 8px;color:#f6ead2;z-index:20}
.hb-leiste-titel{flex:1;min-width:0;text-align:center;font:italic 0.86rem Georgia,'Palatino Linotype',serif;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.hb-knopf{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);color:#f6ead2;border-radius:20px;padding:7px 13px;font:600 0.78rem system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.hb-knopf:hover{background:rgba(255,255,255,.2)} .hb-knopf:disabled{opacity:.3;cursor:default}
.hb-unten{position:absolute;bottom:0;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;padding:8px 12px max(12px,env(safe-area-inset-bottom));color:#f6ead2;z-index:20}
.hb-seitenzahl{font:0.78rem Georgia,serif;opacity:.85;min-width:110px;text-align:center}
.hb-fortschritt{position:absolute;left:0;bottom:0;height:3px;background:var(--akzent);opacity:.7;transition:width .4s}
.hb-buehne{position:relative;perspective:2200px;touch-action:pan-y}
.hb-buch{position:relative;display:flex;filter:drop-shadow(0 16px 28px rgba(0,0,0,.45))}
.hb-buch.hb-einzeln::after{content:'';position:absolute;top:3px;bottom:3px;right:-5px;width:5px;border-radius:0 3px 3px 0;
  background:repeating-linear-gradient(90deg,var(--papier2) 0 1px,#cdbf9f 1px 2px)}
html[data-dark="1"] .hb-buch.hb-einzeln::after{background:repeating-linear-gradient(90deg,#3a332a 0 1px,#1c1814 1px 2px)}
.hb-slot{position:relative;width:var(--pw);height:var(--ph)}
.hb-seite{position:absolute;inset:0;overflow:hidden;display:flex;flex-direction:column;color:var(--tinte);
  background:${papierRausch},linear-gradient(180deg,var(--papier),var(--papier2));
  padding:calc(var(--ph)*0.045) calc(var(--pw)*0.085) calc(var(--ph)*0.035);box-sizing:border-box;font-size:var(--fs);border-radius:2px}
.hb-seite.hb-l{border-radius:4px 0 0 4px;box-shadow:inset -22px 0 26px -18px rgba(70,45,20,.42)}
.hb-seite.hb-r{border-radius:0 4px 4px 0;box-shadow:inset 22px 0 26px -18px rgba(70,45,20,.42)}
.hb-seite.hb-e{border-radius:3px 4px 4px 3px;box-shadow:inset 14px 0 18px -14px rgba(70,45,20,.4)}
html[data-dark="1"] .hb-seite.hb-l{box-shadow:inset -22px 0 26px -18px rgba(0,0,0,.6)}
html[data-dark="1"] .hb-seite.hb-r{box-shadow:inset 22px 0 26px -18px rgba(0,0,0,.6)}
html[data-dark="1"] .hb-seite.hb-e{box-shadow:inset 14px 0 18px -14px rgba(0,0,0,.6)}
.hb-kopf{font:0.68em Georgia,serif;letter-spacing:.12em;text-transform:uppercase;color:var(--tinte2);text-align:center;padding-bottom:6px;border-bottom:1px solid color-mix(in srgb,var(--tinte2) 35%,transparent);margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:1.2em}
.hb-kopf:empty{border-bottom-color:transparent}
.hb-text{flex:1;min-height:0;overflow:hidden;font-family:Georgia,'Palatino Linotype','Book Antiqua',Palatino,serif;line-height:1.55;text-align:justify;-webkit-hyphens:auto;hyphens:auto}
.hb-text p{margin:0 0 .7em} .hb-text ul,.hb-text ol{margin:0 0 .7em;padding-left:1.2em;list-style:none}
.hb-text li{margin-bottom:.45em;position:relative;text-align:left}
.hb-text ul>li::before{content:'❧';position:absolute;left:-1.25em;top:.02em;color:var(--akzent-tinte);font-size:.9em}
.hb-text strong{color:var(--akzent-tinte)}
.hb-text h3{font:700 1.05em/1.3 Georgia,'Palatino Linotype',serif;color:var(--akzent-tinte);margin:0 0 .3em;text-align:left;-webkit-hyphens:manual;hyphens:manual}
.hb-text h3::before{content:'✿ ';font-size:.8em;opacity:.75}
.hb-abschnitt{margin-bottom:.9em}.hb-abschnitt p{margin:0}
.hb-text .hb-erster::first-letter{float:left;font-size:3.3em;line-height:.82;padding:.06em .1em 0 0;color:var(--akzent-tinte);font-weight:700;font-family:Georgia,serif}
.hb-text .info-tipp{font-family:'Segoe Print','Bradley Hand','Comic Sans MS','Chalkboard SE',cursive;color:var(--notiz);text-align:left;font-size:.92em;line-height:1.45;
  transform:rotate(-1.3deg);margin:.4em .2em .9em;padding:.2em 0 .2em .8em;border-left:2px solid color-mix(in srgb,var(--notiz) 55%,transparent)}
.hb-text .info-tipp::before{content:'✎ ';font-family:system-ui}
.hb-merk,.hb-text .info-merk{position:relative;background:var(--merk);color:var(--merktinte);padding:1.3em 1.1em 1em;margin:1em .3em 1.1em;transform:rotate(-1.6deg);
  box-shadow:0 3px 8px rgba(0,0,0,.18);font-family:'Segoe Print','Bradley Hand','Comic Sans MS','Chalkboard SE',cursive;font-size:.9em;line-height:1.5;text-align:left}
.hb-merk::before,.hb-text .info-merk::before{content:'';position:absolute;top:-10px;left:50%;width:76px;height:22px;margin-left:-38px;transform:rotate(3deg);
  background:rgba(255,255,255,.55);box-shadow:0 1px 2px rgba(0,0,0,.12);border-left:2px dotted rgba(0,0,0,.06);border-right:2px dotted rgba(0,0,0,.06)}
html[data-dark="1"] .hb-merk::before,html[data-dark="1"] .hb-text .info-merk::before{background:rgba(255,255,255,.18)}
.hb-merk strong{color:inherit}
.hb-fuss{font:0.72em Georgia,serif;color:var(--tinte2);text-align:center;padding-top:6px;letter-spacing:.08em}
.hb-vignette{display:block;margin:0 auto .3em;width:58%;max-width:190px;height:auto;color:var(--akzent-tinte)}
.hb-aq{fill:var(--akzent);stroke:none;opacity:.22}
html[data-dark="1"] .hb-seite .hb-aq{opacity:.1}
.hb-einzeln .hb-text{text-align:left}
.hb-papierstrich{stroke:var(--papier)}
.hb-kap-kopf{text-align:center;margin:.2em 0 1em}
.hb-kap-nr{font:0.72em Georgia,serif;letter-spacing:.3em;text-transform:uppercase;color:var(--tinte2)}
.hb-kap-kopf h2{font:700 1.45em/1.2 Georgia,'Palatino Linotype',serif;margin:.15em 0 .25em;color:var(--tinte);text-align:center;-webkit-hyphens:manual;hyphens:manual}
.hb-zier{color:var(--akzent-tinte);letter-spacing:.5em;font-size:.85em;opacity:.8}
.hb-toc-titel-gross{font:italic 700 1.6em Georgia,serif;text-align:center;margin:.1em 0 .7em}
.hb-toc{display:flex;align-items:baseline;gap:.4em;padding:.42em .2em;color:var(--tinte);text-decoration:none;cursor:pointer;border-radius:6px;font-family:Georgia,serif;text-align:left}
.hb-toc:hover{background:color-mix(in srgb,var(--akzent) 18%,transparent)}
.hb-toc .hb-ti{flex:0 1 auto;min-width:0} .hb-toc .hb-tn{color:var(--tinte2);font-size:.8em;width:1.8em;flex-shrink:0}
.hb-toc .hb-tp{flex:1;border-bottom:2px dotted color-mix(in srgb,var(--tinte2) 50%,transparent);transform:translateY(-.25em);min-width:1em}
.hb-toc .hb-ts{color:var(--tinte2);font-size:.9em}
.hb-toc.hb-toc-teil{font-variant:small-caps;letter-spacing:.08em;font-weight:700;color:var(--akzent-tinte);margin-top:.35em;padding-bottom:.15em}
.hb-toc.hb-toc-teil .hb-tp{border-bottom-color:transparent}
.hb-teil-titel{font-size:2em !important;font-style:italic}
.hb-text table{width:100%;border-collapse:collapse;font-size:.82em;line-height:1.35;margin:0 0 .8em;text-align:left;-webkit-hyphens:auto;hyphens:auto}
.hb-text th{font-weight:700;color:var(--akzent-tinte);border-bottom:1.5px solid color-mix(in srgb,var(--tinte2) 60%,transparent);padding:.3em .35em;vertical-align:bottom}
.hb-text td{border-bottom:1px solid color-mix(in srgb,var(--tinte2) 25%,transparent);padding:.32em .35em;vertical-align:top}
.hb-text td:first-child,.hb-text th:first-child{-webkit-hyphens:manual;hyphens:manual}
.hb-text table.hb-morse td{font-family:ui-monospace,Menlo,Consolas,monospace;white-space:nowrap}
.hb-text ol{list-style:decimal;padding-left:1.5em}
.hb-text ol>li::marker{color:var(--akzent-tinte);font-weight:700}
.hb-text ul.info-check>li::before{content:'☐';font-size:1em;top:-.05em}
.hb-text .info-warn{border:1.5px solid #b5483a;background:rgba(181,72,58,.07);border-radius:6px;padding:.55em .7em;margin:.3em 0 .9em;text-align:left;font-size:.92em}
.hb-text .info-warn::before{content:'⚠️ ';}
html[data-dark="1"] .hb-text .info-warn{border-color:#e0806f;background:rgba(224,128,111,.1)}
.hb-text h3{margin-top:.6em}
.info-bild{margin:.4em 0 1em}.info-bild figcaption{font:700 .9em Georgia,serif;color:var(--akzent-tinte);margin:0 0 .4em;text-align:left}.info-schritte{display:flex;flex-direction:column;gap:.55em}.info-schritt{display:flex;gap:.65em;align-items:center;text-align:left;font:.76em/1.38 system-ui,sans-serif;color:var(--tinte);-webkit-hyphens:auto;hyphens:auto}.info-schritt svg{flex:0 0 56%;width:56%;height:auto;display:block;background:var(--bildgrund);border-radius:7px;border:1px solid color-mix(in srgb,var(--tinte2) 22%,transparent)}.info-schritt span{flex:1;min-width:0}.info-schritt b{color:var(--akzent-tinte)}.info-schritt.info-breit{flex-direction:column;align-items:stretch;gap:.35em}.info-schritt.info-breit svg{flex:none;width:100%}.info-bild .g{stroke:var(--garn)}.info-bild .ga{stroke:var(--garn);opacity:.45}.info-bild .gb{stroke:var(--notiz)}.info-bild .n{stroke:#8f959c}.info-bild .h{stroke:var(--bildgrund)}.info-bild .p{stroke:var(--notiz);stroke-width:1.7;stroke-dasharray:4 2.6}.info-bild .pk{fill:var(--notiz);stroke:none}.info-bild .f{fill:color-mix(in srgb,var(--akzent) 28%,var(--bildgrund));stroke:var(--tinte2);stroke-width:.9}.info-bild .f2{fill:color-mix(in srgb,var(--akzent) 60%,var(--bildgrund));stroke:var(--tinte2);stroke-width:.9}.info-bild .t{fill:var(--tinte2);stroke:none;font:600 7px system-ui,sans-serif}.info-bild .nrk{fill:var(--akzent-tinte);stroke:none}.info-bild .nr{fill:var(--bildgrund);stroke:none;font:700 9px system-ui,sans-serif}
.info-bild .hd{stroke:var(--haut)}.info-bild .hdr{stroke:var(--tinte2);opacity:.55}.info-bild .hdf{fill:var(--haut);stroke:color-mix(in srgb,var(--tinte2) 55%,transparent);stroke-width:1}
.hb-mitte{text-align:center} .hb-klein{font-size:.85em;color:var(--tinte2);font-style:italic;text-align:center}
.hb-zurueck{display:inline-block;margin-top:1.2em;padding:.5em 1.1em;border:1.5px solid var(--akzent-tinte);border-radius:20px;color:var(--akzent-tinte);font:600 .85em system-ui,sans-serif;cursor:pointer}
.hb-ende-wort{font:italic 2em Georgia,serif;text-align:center;margin:.6em 0 .2em}
.hb-blatt{position:absolute;top:0;width:var(--pw);height:var(--ph);transform-style:preserve-3d;z-index:6;will-change:transform}
.hb-blatt.hb-laeuft{transition:transform var(--dauer,.62s) cubic-bezier(.45,.05,.35,1)}
.hb-gesicht{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden;overflow:hidden}
.hb-gesicht.hb-hinten{transform:rotateY(180deg)}
.hb-gesicht::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:0;background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,0) 40%,rgba(255,255,255,.18) 75%,rgba(0,0,0,.12))}
.hb-blatt.hb-laeuft .hb-gesicht::after{animation:hbGlanz var(--dauer,.62s) ease-in-out}
@keyframes hbGlanz{0%,100%{opacity:0}50%{opacity:1}}
.hb-schatten{position:absolute;inset:0;pointer-events:none;z-index:5;background:linear-gradient(90deg,rgba(0,0,0,.25),rgba(0,0,0,0) 60%);opacity:0}
.hb-schatten.hb-an{animation:hbGlanz var(--dauer,.62s) ease-in-out}
.hb-buch.hb-zwei::before{content:'';position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:rgba(60,40,20,.25);z-index:7;pointer-events:none}
/* Umschlag */
.hb-umschlag{position:relative;width:var(--cw);height:var(--ch);border-radius:5px 12px 12px 5px;cursor:pointer;color:var(--akzent);
  background:${papierRausch},linear-gradient(140deg,var(--farbe),var(--farbe2));
  box-shadow:inset 10px 0 14px -4px rgba(0,0,0,.45),inset -2px 0 0 rgba(255,255,255,.08),0 24px 44px rgba(0,0,0,.55);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:9% 11%;box-sizing:border-box;
  transform-origin:left center;transition:transform .85s cubic-bezier(.5,.05,.3,1),opacity .85s;animation:hbUmschlagEin .45s ease-out}
@keyframes hbUmschlagEin{from{transform:translateY(16px) scale(.97);opacity:0}to{transform:none;opacity:1}}
.hb-umschlag::before{content:'';position:absolute;inset:16px 16px 16px 24px;border:1.5px solid currentColor;outline:1px solid currentColor;outline-offset:4px;opacity:.55;border-radius:3px;pointer-events:none}
.hb-umschlag::after{content:'';position:absolute;left:12px;top:0;bottom:0;width:2px;background:rgba(0,0,0,.25);box-shadow:3px 0 0 rgba(255,255,255,.06)}
.hb-umschlag.hb-auf{transform:perspective(1400px) rotateY(-115deg);opacity:0}
.hb-u-titel{font:700 calc(var(--cw)*0.083)/1.18 Georgia,'Palatino Linotype',serif;text-shadow:0 1px 0 rgba(0,0,0,.45),0 -1px 0 rgba(255,255,255,.12);margin:.5em 0 .35em}
.hb-u-titel.hb-u-lang{font-size:calc(var(--cw)*0.066)}
.hb-u-unter{font:italic calc(var(--cw)*0.04) Georgia,serif;opacity:.85}
.hb-u-bild{width:72%;max-width:260px;height:auto;margin:.5em 0}
.hb-u-bild .hb-aq{fill:currentColor;opacity:.1}
.hb-u-fuss{position:absolute;bottom:7.5%;left:0;right:0;font:calc(var(--cw)*0.032) Georgia,serif;letter-spacing:.25em;text-transform:uppercase;opacity:.7}
.hb-u-tipp{position:absolute;bottom:-38px;left:0;right:0;color:#f6ead2;font:0.78rem system-ui,sans-serif;opacity:.8;animation:hbPuls 2.2s ease-in-out infinite}
@keyframes hbPuls{0%,100%{opacity:.35}50%{opacity:.9}}
.hb-band{position:absolute;bottom:-34px;right:24%;width:16px;height:52px;background:linear-gradient(90deg,#9b1f24,#c8343a 50%,#9b1f24);clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);box-shadow:0 2px 4px rgba(0,0,0,.4)}
.hb-weiter-knoepfe{position:absolute;bottom:-86px;left:0;right:0;display:flex;gap:8px;justify-content:center}
/* Regal */
.hb-regal{width:min(720px,94vw);max-height:calc(100vh - 120px);overflow-y:auto;padding:10px 6px 20px;box-sizing:border-box}
.hb-regal-titel{color:#f6ead2;font:italic 700 1.4rem Georgia,serif;text-align:center;margin:8px 0 4px}
.hb-regal-unter{color:#f6ead2;opacity:.7;text-align:center;font-size:.8rem;margin-bottom:18px}
.hb-brett{display:flex;flex-wrap:nowrap;justify-content:center;gap:18px 20px;padding:0 14px 0;position:relative;margin-bottom:58px;align-items:flex-end;min-height:150px}
.hb-brett::after{content:'';position:absolute;left:0;right:0;bottom:-16px;height:16px;border-radius:3px;
  background:linear-gradient(180deg,#a7774a,#7a5232 60%,#5a3a22);box-shadow:0 8px 14px rgba(0,0,0,.45)}
.hb-mini{--cw:118px;--ch:164px;position:relative;width:var(--cw);height:var(--ch);border-radius:3px 8px 8px 3px;cursor:pointer;color:var(--akzent);border:none;padding:10px 12px 10px 16px;box-sizing:border-box;
  background:${papierRausch},linear-gradient(140deg,var(--farbe),var(--farbe2));box-shadow:inset 6px 0 9px -3px rgba(0,0,0,.45),4px 6px 10px rgba(0,0,0,.4);
  display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transition:transform .2s;font-family:Georgia,serif}
.hb-mini:hover{transform:translateY(-6px) rotate(-1deg)}
.hb-mini .hb-u-bild{width:70%;margin:0 0 6px}
.hb-mini-titel{font:700 .74rem/1.2 Georgia,serif;text-shadow:0 1px 0 rgba(0,0,0,.4)}
.hb-mini-info{position:absolute;bottom:-38px;left:-6px;right:-6px;color:#f6ead2;font:0.68rem system-ui,sans-serif;opacity:.85;text-align:center}
.hb-mini.hb-bald{filter:grayscale(.75) brightness(.8);cursor:default}
.hb-mini.hb-bald:hover{transform:none}
.hb-mini .hb-band{bottom:-22px;width:11px;height:34px;right:22%}
@media (prefers-reduced-motion:reduce){.hb-blatt.hb-laeuft{transition:none}.hb-umschlag{transition:opacity .2s}}
`;
    document.head.appendChild(st);
  }
  function filterSvg() {
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="hb-krakel"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
  }
  function farbVars(b) {
    const dunkel = document.documentElement.getAttribute('data-dark') === '1';
    // Akzent-Tinte im Buch: dunkel/kräftig auf hellem Papier, hell auf dunklem Papier
    return '--farbe:' + b.farbe + ';--farbe2:' + b.farbe2 + ';--akzent:' + b.akzent + ';--akzent-tinte:' + (dunkel ? b.akzent : b.farbe) + ';';
  }

  // ---------------------------------------------------------------- Inhalt aus dem Modul holen
  function kapitelAusModal(modal) {
    if (!modal) return { hinweis: '', hinweise: [], kapitel: [] };
    const hinweise = [...modal.querySelectorAll('.info-disclaimer, .disclaimer-box')].filter(h => !h.closest('details')).map(h => h.innerHTML.trim()).filter(Boolean);
    const kapitel = [...modal.querySelectorAll('details.info-karte')].map(d => {
      const sum = d.querySelector('summary');
      let titel = sum ? sum.textContent.trim() : 'Kapitel';
      let icon = '';
      const m = titel.match(/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)\s*/u);
      if (m) { icon = m[1]; titel = titel.slice(m[0].length); }
      const inhalt = d.querySelector('.info-inhalt');
      return { titel, icon, html: inhalt ? inhalt.innerHTML : '', bild: d.getAttribute('data-bild') || vignetteFuer(titel),
        teil: d.getAttribute('data-teil') || '', teilBild: d.getAttribute('data-teil-bild') || '', teilText: d.getAttribute('data-teil-text') || '',
        nummer: d.hasAttribute('data-nummer') ? d.getAttribute('data-nummer') : null };
    });
    const vw = modal.querySelector('.info-vorwort');
    return { hinweis: hinweise[0] || '', hinweise, kapitel, vorwort: vw ? vw.innerHTML : '', vorwortTitel: vw ? (vw.getAttribute('data-titel') || '') : '' };
  }

  // ---------------------------------------------------------------- Garten: Inhalt aus TIPS_TOPICS (pflanzendaten.js)
  const GARTEN_EXTRA = {
    'Naturgarten': { intro: 'Ein Naturgarten muss nicht wild aussehen – er bietet einfach Futter, Wasser und Unterschlupf für die Tiere, die hier leben.',
      tipp: 'Zitronenfalter-Raupen fressen fast nur an Faulbaum und Kreuzdorn – ein einziger Strauch kann reichen, damit sie im Garten groß werden.' },
    'Nützlinge & Bodengesundheit': { intro: 'Unter der Erde arbeitet ein ganzes Heer aus Würmern, Pilzen und Kleinstlebewesen – wer es pflegt, muss später weniger düngen und spritzen.',
      tipp: 'Herbstlaub einfach unter Hecken und Sträuchern liegen lassen – Igel, Käfer und viele Raupen überwintern darin.' },
    'Gemüsegarten': { intro: 'Gutes Gemüse beginnt lange vor der Ernte: mit dem richtigen Platz, lockerem Boden und einem Plan, was wohin kommt.',
      tipp: 'Im 🌱 Beet-Steckbrief hinterlegst du Sonne, Erde und Feuchte – dann schlägt die App passende Pflanzen für jedes Beet vor.' },
    'Selbstversorger-Garten': { intro: 'Selbstversorgung heißt nicht, alles selbst anzubauen – sondern übers Jahr möglichst oft aus dem eigenen Garten schöpfen zu können.',
      tipp: 'Lieber klein anfangen: ein paar Kulturen, die die Familie wirklich gern isst, bringen mehr Freude als ein überfülltes Beet.' }
  };
  const GARTEN_HINWEIS = '🌿 <strong>Jeder Garten ist anders.</strong> Boden, Lage und Wetter entscheiden mit – nimm die Tipps als Anregung, beobachte deinen Garten und probiere aus.<br><br>' +
    '⚠️ Manche Gartenpflanzen sind giftig (z. B. Eibe, Faulbaum, Fingerhut). Wenn Kinder oder Haustiere im Garten spielen, lohnt ein Blick ins Pflanzen-Lexikon – dort stehen die Warnungen.';
  function kapitelAusTipps(topics) {
    if (!Array.isArray(topics)) return null;
    return { hinweis: GARTEN_HINWEIS, hinweise: [GARTEN_HINWEIS], kapitel: topics.map(t => {
      const x = GARTEN_EXTRA[t.title] || {};
      const html = (x.intro ? '<p>' + esc(x.intro) + '</p>' : '') +
        (t.subs || []).map(sub => '<div class="hb-abschnitt"><h3>' + esc(sub.t) + '</h3><p>' + esc(sub.c) + '</p></div>').join('') +
        (x.tipp ? '<p class="info-tipp">' + esc(x.tipp) + '</p>' : '');
      return { titel: t.title, icon: t.icon || '', html, bild: vignetteFuer(t.title) };
    }) };
  }
  function tippsLaden() {
    try { if (typeof TIPS_TOPICS !== 'undefined') return Promise.resolve(TIPS_TOPICS); } catch (e) { }
    return fetch('pflanzendaten.js').then(r => r.text()).then(src => new Function(src + '\n;return typeof TIPS_TOPICS !== "undefined" ? TIPS_TOPICS : null;')());
  }

  // ---------------------------------------------------------------- Das Buch
  let offen = null;

  function oeffnen(id, daten, opt) {
    opt = opt || {};
    const b = Object.assign({ titel: 'Handbuch', untertitel: '', farbe: '#6b4a2c', farbe2: '#3f2a18', akzent: '#e6c58a', bild: 'buch', schluss: 'Viel Freude!', band: 1 }, BUECHER[id] || {});
    if (!daten || !daten.kapitel || !daten.kapitel.length) return false;
    cssEinfuegen();
    if (offen) schliessen();

    const ov = document.createElement('div');
    ov.className = 'hb-overlay'; ov.setAttribute('lang', 'de'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', b.titel);
    ov.style.cssText = farbVars(b);
    ov.innerHTML = filterSvg() +
      '<div class="hb-leiste"><button class="hb-knopf" data-hb="zu" aria-label="Schließen">✕</button><div class="hb-leiste-titel"></div><button class="hb-knopf" data-hb="inhalt" style="visibility:hidden">☰ Inhalt</button></div>' +
      '<div class="hb-buehne"></div>' +
      '<div class="hb-unten" style="visibility:hidden"><button class="hb-knopf" data-hb="zurueck" aria-label="Seite zurück">‹</button><span class="hb-seitenzahl"></span><button class="hb-knopf" data-hb="vor" aria-label="Seite vor">›</button></div>' +
      '<div class="hb-fortschritt" style="width:0"></div>';
    document.body.appendChild(ov);

    const S = { id, b, daten, ov, buehne: ov.querySelector('.hb-buehne'), seiten: [], kapStart: [], kapVon: [], cur: 0, zwei: false, laeuft: false, imBuch: false, onClose: opt.onClose };
    offen = S;

    ov.addEventListener('click', (e) => {
      const k = e.target.closest('[data-hb]');
      if (!k) return;
      const a = k.getAttribute('data-hb');
      if (a === 'zu') schliessen();
      else if (a === 'inhalt') gehe(S, 0);
      else if (a === 'vor') blaettern(S, 1);
      else if (a === 'zurueck') blaettern(S, -1);
    });
    S.tasten = (e) => {
      if (offen !== S) return;
      if (e.key === 'Escape') { e.preventDefault(); schliessen(); }
      else if (!S.imBuch && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); aufschlagen(S, null); }
      else if (S.imBuch && (e.key === 'ArrowRight' || e.key === 'PageDown')) { e.preventDefault(); blaettern(S, 1); }
      else if (S.imBuch && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); blaettern(S, -1); }
    };
    document.addEventListener('keydown', S.tasten);
    let rz = 0;
    S.groesse = () => { clearTimeout(rz); rz = setTimeout(() => { if (offen === S) neuAufbauen(S); }, 220); };
    window.addEventListener('resize', S.groesse);

    masse(S);
    if (opt.direkt) aufschlagen(S, opt.direkt === 'vorn' ? 0 : null, true);
    else zeigeUmschlag(S);
    return true;
  }

  function masse(S) {
    const w = window.innerWidth, h = window.innerHeight;
    const frei = h - 118;
    S.zwei = w >= 780 && h >= 480;
    let pw, ph;
    if (S.zwei) { pw = Math.min((w - 70) / 2, 450); ph = Math.min(frei, pw * 1.42); if (ph < pw * 1.15) pw = ph / 1.15; }
    else { pw = Math.min(w - 30, 470); ph = Math.min(frei, pw * 1.5); if (ph < pw * 1.1) pw = ph / 1.1; }
    pw = Math.floor(pw); ph = Math.floor(ph);
    const fs = Math.max(13, Math.min(16.5, pw / 25.5));
    S.pw = pw; S.ph = ph;
    S.ov.style.setProperty('--pw', pw + 'px'); S.ov.style.setProperty('--ph', ph + 'px'); S.ov.style.setProperty('--fs', fs.toFixed(1) + 'px');
    const cw = Math.floor(Math.min(pw, (h - 190) / 1.42, 400)); S.ov.style.setProperty('--cw', cw + 'px'); S.ov.style.setProperty('--ch', Math.floor(cw * 1.42) + 'px');
  }

  function seitenZahlText(S) {
    const n = S.seiten.length;
    if (S.zwei) { const a = S.cur + 1, z = Math.min(S.cur + 2, n); return 'Seite ' + a + (z > a ? '–' + z : '') + ' von ' + n; }
    return 'Seite ' + (S.cur + 1) + ' von ' + n;
  }

  // ---------- Umschlag
  function zeigeUmschlag(S) {
    const lz = lzLesen(S.id);
    const k = lz && S.daten.kapitel[lz.kap];
    S.buehne.innerHTML = '<div class="hb-umschlag" role="button" tabindex="0" aria-label="Buch aufschlagen">' +
      zeichnung(S.b.bild, 'hb-u-bild', '0 0 160 124') +
      '<div class="hb-u-titel' + (S.b.titel.length > 32 ? ' hb-u-lang' : '') + '">' + esc(S.b.titel) + '</div><div class="hb-u-unter">' + esc(S.b.untertitel) + '</div>' +
      '<div class="hb-u-fuss">Familienplaner · Band ' + S.b.band + '</div>' +
      (k ? '<div class="hb-band"></div><div class="hb-weiter-knoepfe"><button class="hb-knopf" data-u="weiter">📑 Weiterlesen: ' + esc(k.titel.length > 22 ? k.titel.slice(0, 21) + '…' : k.titel) + '</button><button class="hb-knopf" data-u="vorn">Von vorn</button></div>'
        : '<div class="hb-u-tipp">Zum Aufschlagen antippen</div>') +
      '</div>';
    S.ov.querySelector('.hb-leiste-titel').textContent = '';
    const u = S.buehne.querySelector('.hb-umschlag');
    u.addEventListener('click', (e) => {
      const kn = e.target.closest('[data-u]');
      aufschlagen(S, kn && kn.getAttribute('data-u') === 'vorn' ? 0 : null);
    });
    setTimeout(() => { try { u.focus({ preventScroll: true }); } catch (e) { } }, 50);
  }

  function aufschlagen(S, startSeite, sofort) {
    if (S.imBuch) return;
    S.imBuch = true;
    const u = S.buehne.querySelector('.hb-umschlag');
    const weiter = () => {
      if (offen !== S) return;
      bauen(S);
      let ziel = 0;
      if (startSeite == null) { const lz = lzLesen(S.id); if (lz && S.kapStart[lz.kap] != null) ziel = Math.min(S.kapStart[lz.kap] + (lz.teil || 0), S.kapEnde[lz.kap]); }
      else ziel = startSeite;
      S.cur = S.zwei ? ziel - (ziel % 2) : ziel;
      zeigeBuch(S);
      const buch = S.buehne.querySelector('.hb-buch');
      if (buch && !sofort) buch.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    };
    if (u && !sofort) { u.classList.add('hb-auf'); setTimeout(weiter, 520); } else weiter();
  }

  // ---------- Seiten setzen (Umbruch nach echter Höhe)
  function leereSeite(kopf) {
    const s = document.createElement('div'); s.className = 'hb-seite';
    s.innerHTML = '<div class="hb-kopf">' + esc(kopf || '') + '</div><div class="hb-text"></div><div class="hb-fuss">&nbsp;</div>';
    return s;
  }
  function bauen(S) {
    const { daten, b } = S;
    const mess = document.createElement('div');
    mess.className = 'hb-buch ' + (S.zwei ? 'hb-zwei' : 'hb-einzeln');  // gleiche Textregeln wie im echten Buch
    mess.style.cssText = 'position:absolute;left:-10000px;top:0;visibility:hidden;width:' + S.pw + 'px;height:' + S.ph + 'px';
    S.ov.appendChild(mess);
    const passt = (s) => { const t = s.querySelector('.hb-text'); return t.scrollHeight <= t.clientHeight; };
    const neu = (kopf) => { const s = leereSeite(kopf); s.style.position = 'absolute'; mess.appendChild(s); return s; };
    const txt = (s) => s.querySelector('.hb-text');
    // Passt ein einzelner Block nicht einmal auf eine leere Seite: Schrift darin etwas kleiner setzen
    const eindampfen = (s, el) => { let g = 1; while (!passt(s) && g > 0.78) { g -= 0.04; el.style.fontSize = g.toFixed(2) + 'em'; } };

    const seiten = [];
    // 0 Inhalt (Platzhalter, wird unten befüllt), 1 Bevor du loslegst
    const inhalt = neu(''); seiten.push(inhalt);
    // Text fließt Block für Block auf die Seiten; Listen werden notfalls zwischen den Punkten umbrochen
    function fliessen(kopf, opener, html, initiale) {
      let s = neu(kopf); seiten.push(s);
      txt(s).innerHTML = opener;
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      const bloecke = [];
      [...tmp.childNodes].forEach(n => {
        if (n.nodeType === 1) bloecke.push(n);
        else if (n.nodeType === 3 && n.textContent.trim()) { const p = document.createElement('p'); p.textContent = n.textContent.trim(); bloecke.push(p); }
      });
      let erster = initiale;
      bloecke.forEach(bl => {
        if (erster && bl.tagName === 'P' && !bl.classList.contains('info-tipp')) bl.classList.add('hb-erster');
        erster = false;
        txt(s).appendChild(bl);
        if (passt(s)) return;
        if (bl.tagName === 'FIGURE' && bl.querySelector('.info-schritte') && bl.querySelector('.info-schritte').children.length > 1) {
          // Bildfolge Schritt für Schritt umbrechen, Überschrift auf der neuen Seite mit „(Fortsetzung)“
          const box = bl.querySelector('.info-schritte'); const schritte = [...box.children]; box.innerHTML = '';
          let fig = bl, kasten = box, n = 0;
          schritte.forEach(st => {
            kasten.appendChild(st); n++;
            if (passt(s)) return;
            kasten.removeChild(st); n--;
            if (!n) fig.remove();
            s = neu(kopf); seiten.push(s);
            fig = bl.cloneNode(true); kasten = fig.querySelector('.info-schritte'); kasten.innerHTML = '';
            const fc = fig.querySelector('figcaption'); if (fc && n) fc.textContent = fc.textContent.replace(/ \(Fortsetzung\)$/, '') + ' (Fortsetzung)';
            txt(s).appendChild(fig); kasten.appendChild(st); n = 1;
            if (!passt(s)) eindampfen(s, fig);
          });
        } else if (bl.tagName === 'TABLE' && bl.tBodies[0] && bl.tBodies[0].rows.length > 1) {
          // Tabelle zeilenweise umbrechen, Kopfzeile wird auf der neuen Seite wiederholt
          const zeilen = [...bl.tBodies[0].rows]; const tb = bl.tBodies[0]; tb.innerHTML = '';
          let tab = bl, body = tb, n = 0;
          zeilen.forEach(z => {
            body.appendChild(z); n++;
            if (passt(s)) return;
            body.removeChild(z); n--;
            if (!n) tab.remove();
            s = neu(kopf); seiten.push(s);
            tab = bl.cloneNode(false); if (bl.tHead) tab.appendChild(bl.tHead.cloneNode(true));
            body = document.createElement('tbody'); tab.appendChild(body); txt(s).appendChild(tab); body.appendChild(z); n = 1;
            if (!passt(s)) eindampfen(s, tab);
          });
        } else if ((bl.tagName === 'UL' || bl.tagName === 'OL') && bl.children.length > 1) {
          const lis = [...bl.children]; bl.innerHTML = '';
          let liste = bl;
          lis.forEach(li => {
            liste.appendChild(li);
            if (passt(s)) return;
            liste.removeChild(li);
            if (!liste.children.length) liste.remove();
            s = neu(kopf); seiten.push(s);
            liste = bl.cloneNode(false); txt(s).appendChild(liste); liste.appendChild(li);
            if (bl.tagName === 'OL') liste.setAttribute('start', String(lis.indexOf(li) + (+bl.getAttribute('start') || 1)));
            if (!passt(s)) eindampfen(s, li);
          });
        } else if (satzweise(s, bl)) {
          // Rest des Absatzes steht schon auf der neuen Seite (s wurde in satzweise weitergeschaltet)
          s = seiten[seiten.length - 1];
        } else {
          txt(s).removeChild(bl);
          if (!txt(s).children.length) { txt(s).appendChild(bl); eindampfen(s, bl); return; }
          s = neu(kopf); seiten.push(s); txt(s).appendChild(bl);
          if (!passt(s)) eindampfen(s, bl);
        }
      });
    }

    // Absatz (oder Abschnitt mit Überschrift) an Satzgrenzen auf zwei Seiten verteilen
    function satzweise(s, bl) {
      const absatz = bl.tagName === 'P' && !bl.classList.contains('info-tipp') ? bl
        : (bl.classList && bl.classList.contains('hb-abschnitt') && bl.lastElementChild && bl.lastElementChild.tagName === 'P' ? bl.lastElementChild : null);
      if (!absatz || txt(s).children.length < 2) return false;
      const teile = absatz.innerHTML.split(/(?<=[.!?:])\s+(?=[A-ZÄÖÜ„(0-9])/);
      if (teile.length < 2) return false;
      let k = 0;
      for (let n = 1; n < teile.length; n++) { absatz.innerHTML = teile.slice(0, n).join(' '); if (passt(s)) k = n; else break; }
      if (!k) { absatz.innerHTML = teile.join(' '); return false; }
      absatz.innerHTML = teile.slice(0, k).join(' ');
      const restP = document.createElement('p'); restP.innerHTML = teile.slice(k).join(' ');
      let rest = restP;
      if (absatz !== bl) { rest = document.createElement('div'); rest.className = 'hb-abschnitt'; rest.appendChild(restP); }
      const kopf = s.querySelector('.hb-kopf').textContent;
      const s2 = neu(kopf); seiten.push(s2); txt(s2).appendChild(rest);
      if (!passt(s2)) eindampfen(s2, rest);
      return true;
    }

    const hinweise = (daten.hinweise && daten.hinweise.length) ? daten.hinweise : (daten.hinweis ? [daten.hinweis] : []);
    const vorTitel = daten.vorwortTitel || 'Bevor du loslegst';
    fliessen(b.titel, '<div class="hb-kap-kopf">' + zeichnung(b.merkBild || 'buch') + '<h2>' + esc(vorTitel) + '</h2><div class="hb-zier">~ ❦ ~</div></div>',
      (daten.vorwort || '') + hinweise.map(h => '<div class="hb-merk">' + h + '</div>').join('') +
      '<p class="info-tipp">Zum Umblättern über die Seite wischen oder an den Rand tippen. Das Buch merkt sich, wo du aufgehört hast.</p>', false);

    S.kapStart = []; S.kapEnde = []; S.teile = [];
    const TEIL_WORT = ['Erster', 'Zweiter', 'Dritter', 'Vierter', 'Fünfter', 'Sechster'];
    let letzterTeil = null;
    daten.kapitel.forEach((k, i) => {
      const nr = k.nummer != null ? k.nummer : (ROEMISCH[i + 1] || (i + 1));
      if (k.teil && k.teil !== letzterTeil) {
        // Zwischenblatt „Erster Teil · Nähen“
        letzterTeil = k.teil;
        const tn = S.teile.length;
        S.teile.push({ name: k.teil, seite: seiten.length, vorKap: i });
        const ts = neu('');
        txt(ts).innerHTML = '<div style="height:16%"></div><div class="hb-kap-kopf">' + zeichnung(k.teilBild || k.bild) + '<div class="hb-kap-nr">' + (TEIL_WORT[tn] || (tn + 1) + '.') + ' Teil</div><h2 class="hb-teil-titel">' + esc(k.teil) + '</h2><div class="hb-zier">~ ❦ ~</div></div>' +
          (k.teilText ? '<p class="hb-klein">' + esc(k.teilText) + '</p>' : '');
        seiten.push(ts);
      }
      S.kapStart[i] = seiten.length;
      fliessen((nr ? nr + ' · ' : '') + k.titel, '<div class="hb-kap-kopf">' + zeichnung(k.bild) + '<div class="hb-kap-nr">' + (k.nummer != null ? esc(k.nummer) : 'Kapitel ' + nr) + '</div><h2>' + esc(k.titel) + '</h2><div class="hb-zier">~ ❦ ~</div></div>', k.html, true);
      S.kapEnde[i] = seiten.length - 1;
    });

    const ende = neu('');
    txt(ende).innerHTML = '<div style="height:12%"></div>' + zeichnung('ende') + '<div class="hb-ende-wort">Ende</div><p class="hb-klein">' + esc(b.schluss) + '</p>' +
      '<div class="hb-mitte"><span class="hb-zurueck" data-ziel="0">↩ Zum Inhalt</span></div>';
    seiten.push(ende);

    // Inhaltsverzeichnis – passt es nicht auf eine Seite, läuft es auf weitere Seiten
    const tocZeilen = (versatz) => {
      const z = ['<a class="hb-toc" data-ziel="' + (1 + versatz) + '"><span class="hb-tn"></span><span class="hb-ti">' + esc(vorTitel) + '</span><span class="hb-tp"></span><span class="hb-ts">' + (2 + versatz) + '</span></a>'];
      daten.kapitel.forEach((k, i) => {
        const teil = (S.teile || []).find(t => t.vorKap === i);
        if (teil) z.push('<a class="hb-toc hb-toc-teil" data-ziel="' + (teil.seite + versatz) + '"><span class="hb-ti">' + esc(teil.name) + '</span><span class="hb-tp"></span><span class="hb-ts">' + (teil.seite + versatz + 1) + '</span></a>');
        z.push('<a class="hb-toc" data-ziel="' + (S.kapStart[i] + versatz) + '"><span class="hb-tn">' + (k.nummer != null ? '' : (ROEMISCH[i + 1] || (i + 1))) + '</span><span class="hb-ti">' + esc((k.icon ? k.icon + ' ' : '') + k.titel) + '</span><span class="hb-tp"></span><span class="hb-ts">' + (S.kapStart[i] + versatz + 1) + '</span></a>');
      });
      return z;
    };
    const tocKopf = '<div class="hb-kap-kopf" style="margin-bottom:.4em">' + zeichnung(b.inhaltBild || 'buch') + '</div><div class="hb-toc-titel-gross">Inhalt</div>';
    const tocSetzen = (versatz, mitBild) => {
      const tseiten = [];
      let t = inhalt; tseiten.push(t);
      txt(t).innerHTML = mitBild ? tocKopf : '<div class="hb-toc-titel-gross">Inhalt</div>';
      tocZeilen(versatz).forEach(h => {
        const w = document.createElement('div'); w.innerHTML = h; const el = w.firstChild;
        txt(t).appendChild(el);
        if (passt(t)) return;
        txt(t).removeChild(el);
        t = neu(''); tseiten.push(t); txt(t).appendChild(el);
      });
      return tseiten;
    };
    let tocSeiten = tocSetzen(0, true);
    if (tocSeiten.length > 1) { tocSeiten.slice(1).forEach(x => x.remove()); tocSeiten = tocSetzen(0, false); }
    if (tocSeiten.length > 1) {
      tocSeiten.slice(1).forEach(x => x.remove());
      const versatz = tocSetzen(0, true).length - 1;
      [...mess.children].forEach(x => { if (!seiten.includes(x)) x.remove(); });
      tocSeiten = tocSetzen(versatz, true);
      seiten.splice(1, 0, ...tocSeiten.slice(1));
      S.kapStart = S.kapStart.map(x => x + versatz); S.kapEnde = S.kapEnde.map(x => x + versatz);
      (S.teile || []).forEach(t => { t.seite += versatz; });
    }
    if (S.zwei && seiten.length % 2) { const leer = neu(''); txt(leer).innerHTML = '<div style="height:38%"></div><div class="hb-mitte hb-zier">❦</div>'; seiten.splice(seiten.length - 1, 0, leer); }

    seiten.forEach((s, i) => {
      s.classList.add(S.zwei ? (i % 2 ? 'hb-r' : 'hb-l') : 'hb-e');
      const f = s.querySelector('.hb-fuss'); f.textContent = i === 0 ? '\u00a0' : '— ' + (i + 1) + ' —';
      s.style.position = '';
      s.setAttribute('data-nr', i);
    });
    mess.remove();
    seiten.forEach(s => s.remove());
    S.seiten = seiten;
    S.kapVon = seiten.map((_, i) => { let k = -1; S.kapStart.forEach((st, j) => { if (i >= st) k = j; }); return k; });
  }

  function neuAufbauen(S) {
    const altZwei = S.zwei, altPw = S.pw, altPh = S.ph;
    masse(S);
    if (!S.imBuch) return;
    if (altZwei === S.zwei && altPw === S.pw && altPh === S.ph) return;
    const k = S.kapVon[S.cur], teil = k >= 0 ? S.cur - S.kapStart[k] : 0, warEnde = S.cur >= S.seiten.length - 2;
    bauen(S);
    let ziel = k >= 0 ? Math.min(S.kapStart[k] + teil, S.kapEnde[k]) : (warEnde ? S.seiten.length - 1 : 0);
    S.cur = S.zwei ? ziel - (ziel % 2) : ziel;
    zeigeBuch(S);
  }

  // ---------- Anzeigen & Blättern
  function slotFuellen(slot, S, idx) {
    slot.innerHTML = '';
    const s = S.seiten[idx];
    if (s) slot.appendChild(s);
    else { const l = leereSeite(''); l.classList.add(S.zwei ? (idx % 2 ? 'hb-r' : 'hb-l') : 'hb-e'); slot.appendChild(l); }
  }
  function kopie(S, idx, seite) {
    const s = S.seiten[idx];
    if (s) return s.cloneNode(true);
    const l = leereSeite(''); l.classList.add(seite); return l;
  }
  function zeigeBuch(S) {
    S.buehne.innerHTML = '<div class="hb-buch ' + (S.zwei ? 'hb-zwei' : 'hb-einzeln') + '"><div class="hb-slot" data-slot="a"></div>' + (S.zwei ? '<div class="hb-slot" data-slot="b"></div>' : '') + '</div>';
    S.buch = S.buehne.querySelector('.hb-buch');
    S.slotA = S.buch.querySelector('[data-slot="a"]'); S.slotB = S.buch.querySelector('[data-slot="b"]');
    slotFuellen(S.slotA, S, S.cur);
    if (S.zwei) slotFuellen(S.slotB, S, S.cur + 1);
    S.ov.querySelector('[data-hb="inhalt"]').style.visibility = '';
    S.ov.querySelector('.hb-unten').style.visibility = '';
    gesten(S);
    status(S);
  }
  function status(S) {
    const n = S.seiten.length, schritt = S.zwei ? 2 : 1;
    S.ov.querySelector('.hb-seitenzahl').textContent = seitenZahlText(S);
    S.ov.querySelector('[data-hb="zurueck"]').disabled = S.cur <= 0;
    S.ov.querySelector('[data-hb="vor"]').disabled = S.cur + schritt >= n;
    const k = S.kapVon[S.zwei ? Math.min(S.cur + 1, n - 1) : S.cur];
    const kap = k >= 0 ? S.daten.kapitel[k] : null;
    const teilHier = (S.teile || []).find(t => t.seite === S.cur || (S.zwei && t.seite === S.cur + 1 && S.kapVon[S.cur] < t.vorKap));
    S.ov.querySelector('.hb-leiste-titel').textContent = teilHier ? 'Teil · ' + teilHier.name : (kap ? (kap.nummer != null ? (kap.nummer ? kap.nummer + ' · ' : '') : 'Kapitel ' + (ROEMISCH[k + 1] || k + 1) + ' · ') + kap.titel : S.b.titel);
    S.ov.querySelector('.hb-fortschritt').style.width = (n > 1 ? Math.min(100, (S.cur + schritt) / n * 100) : 100) + '%';
    // Lesezeichen
    const kk = S.kapVon[S.cur];
    if (S.cur >= n - (S.zwei ? 2 : 1)) lzSchreiben(S.id, null);
    else if (kk >= 0) lzSchreiben(S.id, { kap: kk, teil: S.cur - S.kapStart[kk], zeit: Date.now(), seite: S.cur + 1, von: n, titel: S.daten.kapitel[kk].titel });
  }

  function blaettern(S, dir) {
    const schritt = S.zwei ? 2 : 1;
    const ziel = S.cur + dir * schritt;
    if (ziel < 0 || ziel >= S.seiten.length) { wackeln(S, dir); return; }
    umblaettern(S, ziel);
  }
  function gehe(S, idx) {
    if (!S.imBuch) return;
    let ziel = Math.max(0, Math.min(S.seiten.length - 1, idx));
    if (S.zwei) ziel -= ziel % 2;
    if (ziel === S.cur) return;
    umblaettern(S, ziel);
  }
  function wackeln(S, dir) {
    if (S.buch && S.buch.animate) S.buch.animate([{ transform: 'none' }, { transform: 'translateX(' + (dir > 0 ? -8 : 8) + 'px)' }, { transform: 'none' }], { duration: 260 });
  }

  function umblaettern(S, ziel) {
    if (S.laeuft) return;
    const vor = ziel > S.cur;
    const ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (ruhig) { S.cur = ziel; slotFuellen(S.slotA, S, ziel); if (S.zwei) slotFuellen(S.slotB, S, ziel + 1); status(S); return; }
    S.laeuft = true;
    const blatt = document.createElement('div'); blatt.className = 'hb-blatt';
    const vorne = document.createElement('div'); vorne.className = 'hb-gesicht';
    const hinten = document.createElement('div'); hinten.className = 'hb-gesicht hb-hinten';
    blatt.appendChild(vorne); blatt.appendChild(hinten);
    const schatten = document.createElement('div'); schatten.className = 'hb-schatten';
    let start, endeWinkel, ende;
    if (!S.zwei) {
      blatt.style.left = '0'; blatt.style.transformOrigin = 'left center';
      if (vor) {
        vorne.appendChild(kopie(S, S.cur, 'hb-e')); hinten.appendChild(leereSeite('')).classList.add('hb-e');
        slotFuellen(S.slotA, S, ziel);
        start = 0; endeWinkel = -180;
      } else {
        vorne.appendChild(kopie(S, ziel, 'hb-e')); hinten.appendChild(leereSeite('')).classList.add('hb-e');
        start = -180; endeWinkel = 0;
      }
      ende = () => { slotFuellen(S.slotA, S, ziel); };
      S.slotA.appendChild(schatten);
    } else if (vor) {
      blatt.style.left = S.pw + 'px'; blatt.style.transformOrigin = 'left center';
      vorne.appendChild(kopie(S, S.cur + 1, 'hb-r')); hinten.appendChild(kopie(S, ziel, 'hb-l'));
      slotFuellen(S.slotB, S, ziel + 1);
      start = 0; endeWinkel = -180;
      ende = () => { slotFuellen(S.slotA, S, ziel); };
      S.slotB.appendChild(schatten);
    } else {
      blatt.style.left = '0'; blatt.style.transformOrigin = 'right center';
      vorne.appendChild(kopie(S, S.cur, 'hb-l')); hinten.appendChild(kopie(S, ziel + 1, 'hb-r'));
      slotFuellen(S.slotA, S, ziel);
      start = 0; endeWinkel = 180;
      ende = () => { slotFuellen(S.slotB, S, ziel + 1); };
      S.slotA.appendChild(schatten);
    }
    const dauer = Math.abs(ziel - S.cur) > (S.zwei ? 2 : 1) ? 0.5 : 0.62;
    S.ov.style.setProperty('--dauer', dauer + 's');
    blatt.style.transform = 'rotateY(' + start + 'deg)';
    S.buch.appendChild(blatt);
    void blatt.offsetWidth;
    blatt.classList.add('hb-laeuft'); schatten.classList.add('hb-an');
    blatt.style.transform = 'rotateY(' + endeWinkel + 'deg)';
    let fertig = false;
    const abschluss = () => {
      if (fertig) return; fertig = true;
      ende(); blatt.remove(); schatten.remove();
      S.cur = ziel; S.laeuft = false; status(S);
    };
    blatt.addEventListener('transitionend', abschluss, { once: true });
    setTimeout(abschluss, dauer * 1000 + 160);
  }

  function gesten(S) {
    const el = S.buehne;
    if (el._hbGesten) return; el._hbGesten = true;
    let x0 = null, y0 = 0, t0 = 0;
    el.addEventListener('pointerdown', (e) => { x0 = e.clientX; y0 = e.clientY; t0 = Date.now(); });
    el.addEventListener('pointerup', (e) => {
      if (x0 == null || !S.imBuch) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { blaettern(S, dx < 0 ? 1 : -1); return; }
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && Date.now() - t0 < 500) {
        const z = e.target.closest('[data-ziel]');
        if (z) { gehe(S, +z.getAttribute('data-ziel')); return; }
        const r = el.getBoundingClientRect(), rel = (e.clientX - r.left) / r.width;
        if (rel > 0.68) blaettern(S, 1); else if (rel < 0.32) blaettern(S, -1);
      }
    });
    el.addEventListener('pointercancel', () => { x0 = null; });
  }

  function schliessen() {
    const S = offen; if (!S) return;
    offen = null;
    document.removeEventListener('keydown', S.tasten);
    window.removeEventListener('resize', S.groesse);
    S.ov.style.transition = 'opacity .18s'; S.ov.style.opacity = '0';
    setTimeout(() => S.ov.remove(), 190);
    if (typeof S.onClose === 'function') S.onClose();
  }

  // ---------------------------------------------------------------- Bücherregal
  let regalEl = null;
  let regalZu = null;
  function regal(opt) {
    cssEinfuegen();
    if (opt && opt.onClose) regalZu = opt.onClose;
    if (regalEl) regalEl.remove();
    const ov = document.createElement('div'); ov.className = 'hb-overlay hb-regal-ebene'; ov.setAttribute('lang', 'de');
    regalEl = ov;
    const lz = lzAlle();
    const ids = Object.keys(BUECHER);
    const buchHtml = (id) => {
      const b = BUECHER[id], l = lz[id];
      return '<button class="hb-mini' + (b.fertig ? '' : ' hb-bald') + '" data-buch="' + id + '" style="' + farbVars(b) + '"' + (b.fertig ? '' : ' aria-disabled="true"') + '>' +
        zeichnung(b.bild, 'hb-u-bild', '0 0 160 124') + '<span class="hb-mini-titel">' + esc(b.kurz || b.titel) + '</span>' +
        (l ? '<span class="hb-band"></span>' : '') +
        '<span class="hb-mini-info">' + (b.fertig ? (l ? '📑 Seite ' + l.seite + ' von ' + l.von : 'Band ' + b.band) : 'kommt bald') + '</span></button>';
    };
    let bretter = '';
    const proBrett = Math.max(2, Math.min(4, Math.floor((Math.min(window.innerWidth, 720) - 30) / 140)));
    for (let i = 0; i < ids.length; i += proBrett) bretter += '<div class="hb-brett">' + ids.slice(i, i + proBrett).map(buchHtml).join('') + '</div>';
    ov.innerHTML = filterSvg() + '<div class="hb-leiste"><button class="hb-knopf" data-r="zu" aria-label="Schließen">✕</button><div class="hb-leiste-titel"></div><span style="width:40px"></span></div>' +
      '<div class="hb-regal"><div class="hb-regal-titel">📚 Unsere Handbücher</div><div class="hb-regal-unter">Grundlagen aus den Bereichen – zum Schmökern und Nachschlagen</div>' + bretter + '</div>';
    document.body.appendChild(ov);
    const zu = () => { document.removeEventListener('keydown', taste); ov.style.transition = 'opacity .18s'; ov.style.opacity = '0'; setTimeout(() => ov.remove(), 190); if (regalEl === ov) { regalEl = null; if (typeof regalZu === 'function') { const f = regalZu; regalZu = null; f(); } } };
    const taste = (e) => { if (e.key === 'Escape' && !offen) zu(); };
    document.addEventListener('keydown', taste);
    ov.addEventListener('click', (e) => {
      if (e.target.closest('[data-r="zu"]')) { zu(); return; }
      const k = e.target.closest('[data-buch]');
      if (!k) return;
      const id = k.getAttribute('data-buch');
      if (!BUECHER[id].fertig) { k.animate && k.animate([{ transform: 'none' }, { transform: 'rotate(-3deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 300 }); return; }
      ausDatei(id, { onClose: () => { if (regalEl === ov) regal(); } });
    });
    return ov;
  }

  function ausDatei(id, opt) {
    const b = BUECHER[id]; if (!b) return Promise.resolve(false);
    if (b.quelle === 'tipps') return tippsLaden().then(t => oeffnen(id, kapitelAusTipps(t), opt)).catch(() => false);
    return fetch(b.datei, { cache: 'no-cache' }).then(r => r.text()).then(t => {
      const doc = new DOMParser().parseFromString(t, 'text/html');
      return oeffnen(id, kapitelAusModal(doc.getElementById('infosModal')), opt);
    }).catch(() => false);
  }

  window.Handbuch = {
    BUECHER,
    ausModal: (modal, id, opt) => oeffnen(id, kapitelAusModal(modal), opt),
    ausDatei,
    oeffnen,
    regal,
    schliessen,
    lesezeichen: lzLesen,
    _kapitelAusModal: kapitelAusModal
  };
})();
