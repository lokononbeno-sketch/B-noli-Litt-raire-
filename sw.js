// Service worker minimal de Benoli Littéraire : il permet l'installation de l'application
// et garde une copie des pages pour un affichage rapide ou hors connexion.
const CACHE = 'benoli-v3';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const requete = event.request;
  if (requete.method !== 'GET') return;
  // On ne met en cache que les fichiers du site (pas Supabase, ni les autres sites)
  if (new URL(requete.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(requete)
      .then(reponse => {
        if (reponse && reponse.ok) {
          const copie = reponse.clone();
          caches.open(CACHE).then(cache => cache.put(requete, copie));
        }
        return reponse;
      })
      .catch(() => caches.match(requete))
  );
});
