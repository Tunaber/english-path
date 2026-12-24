'use strict';
const CACHE = 'english-path-v2-lessons-journey-dictionary-phrases-2';
const FILES = ['./', './index.html', './content.js', './core.js', './grammar.js', './course-skills.js', './course.js', './situations-vocabulary.js', './situations-skills.js', './situations-reading.js', './situations-more.js', './situations.js', './practice.js', './speech.js', './feedback.js', './oduvan.js', './oduvan.css', './dictionary.js', './translator.js', './translator.css', './dictionary-LICENSE.html', './manifest.json',
  './sections.css', './journey.css', './journey.js', './vocabulary-data.js', './vocabulary.js', './lexicon-ui.js', './phrase-source.js', './phrase-translations.js', './translations-LICENSE.html', './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];
self.addEventListener('install', event => {
  // A new worker must not combine fresh assets with still-fresh HTTP-cached HTML.
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(path => new Request(path, {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('english-path-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', event => { if (event.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).catch(() => {
    if (event.request.mode === 'navigate') return caches.match('./index.html');
    return Response.error();
  })));
});
