// Vorübergehender Fix für firebase-tools Fehler #11709 (seit 10.12.2026):
// Beim Aktualisieren bestehender 2nd-Gen-Funktionen schickt die CLI eine Feldmaske, die
// buildConfig.source nur teilweise ersetzt (die alte „generation“ bleibt stehen) →
// „HTTP Error: 404, Could not clone object … No such object“.
// Der Fix sorgt dafür, dass buildConfig.source als Ganzes ersetzt wird.
// Kann entfernt werden, sobald firebase-tools den Fehler selbst behoben hat.
const fs = require('fs');
const datei = process.argv[2];
let code = fs.readFileSync(datei, 'utf8');
if (code.includes('"buildConfig.source"')) { console.log('firebase-tools-fix: schon vorhanden'); process.exit(0); }
let anzahl = 0;
code = code.replace(/(fieldMasks\)?\(\s*[A-Za-z_$][\w$]*\s*,)/g, (m) => { anzahl++; return m + ' "buildConfig.source",'; });
if (!anzahl) { console.log('::warning::firebase-tools-fix: Stelle nicht gefunden – Deploy läuft ohne Fix'); process.exit(0); }
fs.writeFileSync(datei, code);
console.log('firebase-tools-fix: ' + anzahl + ' Feldmaske(n) angepasst');
