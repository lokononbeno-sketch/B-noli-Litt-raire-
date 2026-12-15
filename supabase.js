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
  // On garde aussi les romans ajoutés localement depuis le Publishing Desk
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

// Anciens noms d'images -> images téléversées dans le dépôt (photo d'auteur, pochettes des musiques)
const NOUVELLES_IMAGES = {
  'auteur.jpg': '190627.jpg',
  'Chéco.png': '190612.png',
  "La-maison-d'en-face.png": '190616.png',
  "Je-ne-suis-pas-ce-qu'ils-ont-fait-de-moi.png": '190614.png'
};
function remplacerImages() {
  document.querySelectorAll('#v-auteur img, #v-musiques img').forEach(img => {
    const nom = decodeURIComponent((img.getAttribute('src') || '').split('/').pop());
    if (NOUVELLES_IMAGES[nom]) img.src = NOUVELLES_IMAGES[nom];
  });
}

// Pages de contenu (Quiz, Auteur, Musiques) puis espace lecteur (connexion, profil)
['pages.js', 'compte.js'].forEach(fichier => {
  const s = document.createElement('script');
  s.src = fichier;
  s.async = false;
  if (fichier === 'pages.js') s.onload = remplacerImages;
  document.body.appendChild(s);
});
