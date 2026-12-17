// Liaison Supabase pour Benoli Littéraire
// Les clés « publishable » sont faites pour être dans le navigateur : sans danger.
const SUPABASE_URL = 'https://fjeqhqlmjagrknupgvyu.supabase.co';
const SUPABASE_CLE = 'sb_publishable_gisDyt1z22eLMUwmK2Dvxg_azkS7Pte';

let sb = null;
try {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLE);
} catch (erreur) {
  console.warn('Supabase indisponible, catalogue local utilisé :', erreur);
}

// Charge les romans publiés depuis Supabase et remplace la liste locale.
// Si Supabase ne répond pas, la liste écrite dans index.html reste affichée.
async function chargerRomansSupabase() {
  if (!sb) return;
  const { data, error } = await sb
    .from('benoli_romans')
    .select('*')
    .eq('publie', true)
    .order('ordre', { ascending: true });
  if (error || !data || !data.length) {
    console.warn('Catalogue Supabase non chargé :', error && error.message);
    return;
  }
  // On garde les couvertures déjà connues dans index.html si la base n'en a pas
  const couvertures = {};
  ROMANS.forEach(r => { couvertures[r.id] = r.couverture; });
  // On garde aussi les romans ajoutés localement depuis l'ancien Publishing Desk
  const locaux = ROMANS.filter(r => r.id.startsWith('nouveau-'));
  ROMANS.length = 0;
  data.forEach(r => ROMANS.push({
    id: r.id,
    titre: r.titre,
    sousTitre: r.sous_titre || '',
    prix: r.prix,
    couverture: r.couverture_url || couvertures[r.id] || '',
    lienAchat: r.lien_achat || '',
    resume: r.resume || '',
    extrait: r.extrait || ''
  }));
  ROMANS.push(...locaux);
  rendreAccueil();
  rendreCatalogue();
  rendreDesk();
}

// Bouton « Lire l'extrait » de la fiche d'un roman
const ouvrirFicheOrigine = ouvrirFiche;
ouvrirFiche = function (id) {
  ouvrirFicheOrigine(id);
  const r = ROMANS.find(x => x.id === id);
  const bouton = document.querySelector('#ficheContenu .actions button');
  const resume = document.querySelector('#ficheContenu .resume');
  if (!r || !bouton || !resume) return;
  if (!r.extrait) { bouton.style.display = 'none'; return; }
  let boite = null;
  bouton.onclick = () => {
    if (boite) {
      boite.remove();
      boite = null;
      bouton.textContent = "Lire l'extrait";
      return;
    }
    boite = document.createElement('div');
    boite.className = 'resume';
    boite.textContent = r.extrait;
    resume.after(boite);
    bouton.textContent = "Masquer l'extrait";
  };
};

chargerRomansSupabase();

// Dans la fiche d'un roman, les boutons « Se connecter » ferment d'abord la fiche
document.addEventListener('click', e => {
  if (e.target.closest('#avis-section [data-aller]')) {
    const fermer = document.getElementById('fermerFiche');
    if (fermer) fermer.click();
  }
});

// Pochettes des musiques : anciens noms d'images -> images présentes dans le dépôt
const NOUVELLES_IMAGES = {
  'Chéco.png': 'checo.png',
  "La-maison-d'en-face.png": 'file_000000005bbc81f48ab1f9cf743b2dd4.png',
  "Je-ne-suis-pas-ce-qu'ils-ont-fait-de-moi.png": 'je-ne-suis-pas.png'
};
function remplacerImages() {
  document.querySelectorAll('#v-auteur img, #v-musiques img').forEach(img => {
    const nom = decodeURIComponent((img.getAttribute('src') || '').split('/').pop());
    if (NOUVELLES_IMAGES[nom]) img.src = NOUVELLES_IMAGES[nom];
  });
}

// Pages de contenu (Quiz, Auteur, Musiques), profil du lecteur (photo, bibliothèque, badges, réseau),
// membres et auteurs (annuaire, profils, abonnements), espace lecteur (connexion),
// avis des lecteurs sur les romans, Publishing Desk de l'auteur, notifications (cloche),
// confort (photos en grand, outils de la fiche, notes, installation),
// puis Pensées, Cercle, Collection, alertes de sortie et statistiques (suivi.js),
// versions livre A5 (livres.js) et l'animation de l'accueil.
// profil.js doit se charger avant membres.js et compte.js.
['pages.js', 'profil.js', 'membres.js', 'compte.js', 'avis.js', 'auteur.js', 'notifications.js', 'confort.js', 'decouverte.js', 'suivi.js', 'livres.js', 'animation.js', 'carte-membre.js'].forEach(fichier => {
  const s = document.createElement('script');
  s.src = fichier;
  s.async = false;
  if (fichier === 'pages.js') s.onload = remplacerImages;
  document.body.appendChild(s);
});

// Installation de l'application (Android / Chrome) : manifeste + service worker
(function installerApplication() {
  if (!document.querySelector('link[rel="manifest"]')) {
    const manifeste = document.createElement('link');
    manifeste.rel = 'manifest';
    manifeste.href = 'manifest.json';
    document.head.appendChild(manifeste);
  }
  const mobile = document.createElement('meta');
  mobile.name = 'mobile-web-app-capable';
  mobile.content = 'yes';
  document.head.appendChild(mobile);
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(erreur =>
      console.warn("Service worker non enregistré :", erreur));
  }
})();
