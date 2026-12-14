// Liaison Supabase pour Benoli Littéraire (étape 1 : catalogue des romans)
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
  // On garde les couvertures déjà connues dans index.html (couverture_url est vide en base)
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
    resume: r.resume || ''
  }));
  ROMANS.push(...locaux);
  rendreAccueil();
  rendreCatalogue();
  rendreDesk();
}

chargerRomansSupabase();
