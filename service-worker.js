// Gartenplaner Service Worker
// WICHTIG: CACHE_VERSION bei jedem Update der App-Datei erhöhen (z.B. 'v1' -> 'v2'),
// sonst bekommen Nutzer weiterhin die alte, zwischengespeicherte Version ausgeliefert.
const CACHE_VERSION = 'v538';
const CACHE_NAME = 'planer-cache-' + CACHE_VERSION;
const FOTO_CACHE = 'planer-fotos'; // Familienfotos, versionsunabhängig

const APP_SHELL = [
  './index.html',
  './home.html',
  './garten.html',
  './garten.css',
  './garten-basis.js',
  './garten-karte.js',
  './garten-werkzeuge.js',
  './garten-wissen.js',
  './garten-doktor.js',
  './garten-zimmer.js',
  './garten-check.js',
  './garten-anbau.js',
  './garten-oeko.js',
  './garten-beetstandort.js',
  './termine.html',
  './wunschliste.html',
  './chat.html',
  './badge-96.png',
  './einkauf.html',
  './kochen.html',
  './vorratskammer.html',
  './gesundheit.html',
  './gaming.html',
  './medien.html',
  './handwerk.html',
  './haushalt.html',
  './geldgeschenke.html',
  './notizblock.html',
  './notfall.html',
  './notfalllogik.js',
  './feste.html',
  './verein.html',
  './festdaten.js',
  './abfalllogik.js',
  './schullogik.js',
  './betreuunglogik.js',
  './zaehler.html',
  './kinder.html',
  './fahrzeuge.html',
  './ausfluege.html',
  './nachrichten.html',
  './finanzen.html',
  './hausplan.html',
  './placeholder.html',
  './sync.js',
  './personen.js',
  './wertung.js',
  './gemeinsam.js',
  './malfilter.js',
  './pflanzendaten.js',
  './fotospeicher.js',
  './haushaltlogik.js', './terminlogik.js',
  './scanner.js',
  './lebensmittel.js',
  './rezepttext.js',
  './handbuch.js',
  './handbuecher/handarbeit.html',
  './handbuecher/neustart.html',
  './fotosicherung.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-512-maskable.png'
];

// Installation: App-Shell in den Cache legen
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// Aktivierung: alte Cache-Versionen aufräumen
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('planer-cache-') && key !== CACHE_NAME) // 'planer-fotos' bleibt bewusst erhalten
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// Antwortet der App auf Anfrage mit der aktuellen Cache-Version, damit sich in der
// Oberfläche anzeigen lässt, ob ein Update tatsächlich angekommen ist.
self.addEventListener('message', (event) => {
  if (event.data === 'GET_VERSION') {
    event.source.postMessage({ type: 'VERSION', version: CACHE_VERSION });
  }
});

// Fetch-Strategie:
// - Für die App-Datei selbst: "Network first, fallback Cache" -> Nutzer bekommt
//   bei Internetverbindung immer die aktuellste Version, offline die letzte gecachte.
// - Für alles andere (z.B. Google Fonts, Open-Meteo API): normal ans Netz,
//   bei Fehler (offline) auf Cache zurückfallen falls vorhanden.
self.addEventListener('fetch', (event) => {
  const req = event.request;

  if (req.method !== 'GET') return;

  // 👪 Familienfotos aus Firebase Storage: "Cache zuerst". Jede Foto-Datei hat eine eigene,
  // unveränderliche Adresse (bei Änderungen entsteht eine neue), daher reicht einmal laden –
  // danach sind sie auch offline da. Nur echte Bild-Downloads (alt=media), keine Metadaten.
  if (req.url.indexOf('firebasestorage.googleapis.com') !== -1 && req.url.indexOf('alt=media') !== -1) {
    event.respondWith(
      caches.open(FOTO_CACHE).then((cache) =>
        cache.match(req).then((treffer) => treffer || fetch(req).then((antwort) => {
          if (antwort && (antwort.ok || antwort.type === 'opaque')) cache.put(req, antwort.clone());
          return antwort;
        }))
      )
    );
    return;
  }

  // Eigene App-Dateien immer beim Server nachfragen (cache: 'no-cache'), statt bis zu
  // 10 Minuten eine vom Browser zwischengespeicherte alte Version zu bekommen.
  // Unverändert antwortet GitHub Pages nur kurz mit "304 nicht geändert" – kostet kaum Daten.
  const eigeneDatei = req.url.startsWith(self.location.origin);
  event.respondWith(
    (eigeneDatei ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req))
      .then((networkResponse) => {
        // Erfolgreiche Antwort im Cache aktualisieren (nur same-origin, um Fehler bei
        // opaken Cross-Origin-Antworten zu vermeiden)
        if (networkResponse && networkResponse.ok && req.url.startsWith(self.location.origin)) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, responseClone));
        }
        return networkResponse;
      })
      .catch(() => caches.match(req))
  );
});

// ---------- Push-Erinnerungen (vom Server über Firebase Cloud Messaging) ----------
// Der Server schickt nur Daten (titel, text, tag, link); angezeigt wird hier selbst,
// damit kein zusätzliches Firebase-Skript im Service Worker nötig ist.
self.addEventListener('push', (event) => {
  let inhalt = {};
  try { inhalt = event.data ? event.data.json() : {}; } catch (e) {}
  const d = inhalt.data || inhalt.notification || inhalt;
  const titel = d.titel || d.title || 'Familienplaner';
  event.waitUntil((async () => {
    // Chat-Nachricht, während die App gerade offen und sichtbar ist: keine extra Benachrichtigung
    if (d.tag === 'chat') {
      try {
        const fenster = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (fenster.some(f => f.visibilityState === 'visible' && f.focused)) return;
      } catch (e) {}
    }
    await self.registration.showNotification(titel, {
      body: d.text || d.body || '',
      tag: d.tag || undefined,
      renotify: d.tag === 'chat',
      icon: 'icon-192.png',
      badge: 'badge-96.png', // einfarbiges Haus (Android zeigt hier nur die Umrisse)
      data: { link: d.link || './index.html' },
    });
  })());
});
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const ziel = new URL((event.notification.data && event.notification.data.link) || './index.html', self.location.href).href;
  // Firefox (Android) holt beim "focus()" auf ein bestehendes Fenster nur den Browser nach vorn –
  // und zeigt dann den zuletzt offenen Tab (z.B. GitHub). Deshalb wird die App-Adresse direkt
  // geöffnet; nur wenn das nicht erlaubt ist, wird ein vorhandenes App-Fenster nach vorn geholt.
  event.waitUntil((async () => {
    try {
      const neu = await self.clients.openWindow(ziel);
      if (neu) return;
    } catch (e) {}
    const fenster = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const appFenster = fenster.find(f => f.url.startsWith(self.registration.scope));
    if (appFenster && 'focus' in appFenster) return appFenster.focus();
  })());
});
