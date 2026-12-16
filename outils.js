// Outils de Benoli Littéraire :
// 1. compteurs publics sur chaque roman (favoris, lectures terminées…) et dans le Publishing Desk
// 2. recherche dans la bibliothèque
// 3. « Outils du site » pour l'auteur : alléger les couvertures, créer l'image de partage WhatsApp, alléger le logo
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const BUCKET = 'benoli-couvertures';
  const SOURCE_PARTAGE = 'file_0000000050d481f48ab1f9cf743b2dd4.png';
  const SOURCE_LOGO = 'file_00000000cfc08243a67681df4c3800f5.png';
  const urlPublique = chemin => sb.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl;
  const LOGO_LEGER = urlPublique('site/logo-256.png');
  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const taille = o => o >= 1048576 ? (o / 1048576).toFixed(1).replace('.', ',') + ' Mo' : Math.max(1, Math.round(o / 1024)) + ' Ko';

  const style = document.createElement('style');
  style.textContent = `
    #rech-biblio{width:100%;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit;margin:0 0 12px}
    .fs{margin:8px 0 2px;text-align:center;color:var(--or2);font-size:.8rem;line-height:1.5}
    .au-stats-roman{display:block;color:var(--doux);font-size:.74rem;margin-top:4px}
    #outils-site{margin-top:18px;padding:14px;border:1px solid var(--trait);border-radius:14px;background:var(--carte)}
    #outils-site h3{margin:0 0 6px;font:700 1.05rem Georgia,serif;color:var(--or2)}
    #outils-site p{margin:0 0 10px;color:var(--doux);font-size:.84rem;line-height:1.5}
    #outils-site button{display:block;width:100%;text-align:left;padding:11px 13px;margin-bottom:8px;border-radius:12px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font:inherit;font-size:.86rem}
    #outils-site button:disabled{opacity:.55}
    #outils-site small{display:block;color:var(--doux);font-size:.74rem;margin-top:2px}
    .os-log{white-space:pre-line;font-size:.8rem;line-height:1.6;color:#e5e7ef;margin-top:6px}
    .os-snippet{width:100%;box-sizing:border-box;min-height:120px;margin-top:8px;padding:10px;border-radius:10px;border:1px solid var(--trait);background:#0b1020;color:#e5e7ef;font:.74rem/1.5 monospace}
    .os-prev{width:120px;border-radius:8px;margin-top:8px;display:block}
  `;
  document.head.appendChild(style);

  /* ================= 1. Recherche dans la bibliothèque ================= */
  const grille = $('#grilleCatalogue');
  let champ = null;
  if (grille && !$('#rech-biblio')) {
    champ = document.createElement('input');
    champ.id = 'rech-biblio';
    champ.type = 'search';
    champ.placeholder = 'Rechercher un roman…';
    champ.setAttribute('aria-label', 'Rechercher un roman');
    grille.before(champ);
    champ.addEventListener('input', filtrer);
  }
  function filtrer() {
    if (!champ || !grille) return;
    const q = norm(champ.value.trim());
    grille.querySelectorAll('.carte-roman').forEach(c => { c.style.display = !q || norm(c.textContent).includes(q) ? '' : 'none'; });
  }
  const rendreCatalogueAvant = rendreCatalogue;
  rendreCatalogue = function () { rendreCatalogueAvant(); filtrer(); };

  /* ================= 2. Compteurs publics ================= */
  let jetonFiche = 0;
  const ouvrirFicheAvant = ouvrirFiche;
  ouvrirFiche = function (id) {
    ouvrirFicheAvant(id);
    statsFiche(id);
  };
  async function statsFiche(id) {
    const jeton = ++jetonFiche;
    const { data } = await sb.from('roman_stats').select('favoris,en_cours,termines,possedes').eq('roman_id', id).maybeSingle();
    if (jeton !== jetonFiche || !data) return;
    const parts = [];
    if (data.favoris) parts.push('❤️ ' + data.favoris + ' en favori');
    if (data.termines) parts.push('✅ ' + data.termines + ' ont terminé');
    if (data.en_cours) parts.push('📖 ' + data.en_cours + ' en cours');
    if (data.possedes) parts.push('📘 ' + data.possedes + ' le possèdent');
    const ancien = $('#fiche-stats');
    if (ancien) ancien.remove();
    if (!parts.length) return;
    const ancre = $('#fiche-outils') || $('#ficheContenu .actions');
    if (!ancre) return;
    const el = document.createElement('div');
    el.id = 'fiche-stats';
    el.className = 'fs';
    el.textContent = parts.join(' · ');
    ancre.after(el);
  }

  /* ================= 3. Publishing Desk : compteurs et outils du site ================= */
  const desk = $('#v-atelier');
  let minuteur = null;

  async function statsDesk() {
    const cartes = Array.from(desk.querySelectorAll('.au-roman')).filter(c => !c.querySelector('.au-stats-roman'));
    if (!cartes.length) return;
    const { data } = await sb.from('roman_stats').select('*');
    const par = {};
    (data || []).forEach(s => { par[s.roman_id] = s; });
    cartes.forEach(c => {
      const bouton = c.querySelector('[data-au-modifier]');
      if (!bouton || c.querySelector('.au-stats-roman')) return;
      const s = par[bouton.dataset.auModifier] || {};
      const el = document.createElement('small');
      el.className = 'au-stats-roman';
      el.textContent = '❤️ ' + (s.favoris || 0) + ' · ✅ ' + (s.termines || 0) + ' terminés · 📖 ' + (s.en_cours || 0) + ' en cours · 📘 ' + (s.possedes || 0) + ' le possèdent';
      const cible = c.querySelector('div');
      (cible || c).appendChild(el);
    });
  }

  function panneauOutils() {
    const racine = desk.querySelector('#au-racine');
    if (!racine || !racine.querySelector('.au-stats') || racine.querySelector('#outils-site')) return;
    const p = document.createElement('div');
    p.id = 'outils-site';
    p.innerHTML = `<h3>🧰 Outils du site</h3><p>Des raccourcis pour rendre ton application plus rapide et mieux partagée. Chaque outil s'exécute depuis ton téléphone.</p>
      <button type="button" data-os="couvertures">⚡ Alléger les couvertures des romans<small>Remplace les grosses images (2 à 3 Mo) par des versions légères. Le site se charge bien plus vite.</small></button>
      <button type="button" data-os="partage">🖼️ Créer l'image de partage WhatsApp<small>Prépare l'image qui s'affiche quand on partage le lien du site.</small></button>
      <button type="button" data-os="logo">🔖 Alléger le logo<small>Version légère du logo de l'en-tête.</small></button>
      <div class="os-log" id="os-log"></div>`;
    racine.appendChild(p);
  }

  if (desk) new MutationObserver(() => {
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { statsDesk(); panneauOutils(); }, 60);
  }).observe(desk, { childList: true, subtree: true });

  /* ---------- Outils : images ---------- */
  const log = t => { const el = $('#os-log'); if (el) el.textContent = t; };
  let journal = '';
  const ecrire = t => { journal += (journal ? '\n' : '') + t; log(journal); };

  async function telecharger(url) {
    const rep = await fetch(url, { cache: 'no-store' });
    if (!rep.ok) throw new Error('image introuvable (' + url + ')');
    return rep.blob();
  }
  function reduire(blob, largeurMax, hauteurMax, type, qualite) {
    return new Promise((resoudre, rejeter) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const echelle = Math.min(1, largeurMax / img.width, hauteurMax / img.height);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * echelle);
        c.height = Math.round(img.height * echelle);
        const ctx = c.getContext('2d');
        if (type === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, c.width, c.height); }
        ctx.drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => { URL.revokeObjectURL(url); b ? resoudre(b) : rejeter(new Error("préparation de l'image impossible")); }, type, qualite);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rejeter(new Error('image illisible')); };
      img.src = url;
    });
  }

  async function alegerCouvertures(user) {
    const { data, error } = await sb.from('benoli_romans').select('id,titre,couverture_url');
    if (error) throw error;
    const aFaire = (data || []).filter(r => r.couverture_url && !/^https?:\/\//i.test(r.couverture_url));
    if (!aFaire.length) return ecrire('✅ Toutes les couvertures sont déjà légères.');
    let avant = 0, apres = 0;
    for (const r of aFaire) {
      ecrire('⏳ ' + r.titre + '…');
      try {
        const original = await telecharger(r.couverture_url);
        const leger = await reduire(original, 700, 1050, 'image/jpeg', 0.82);
        const chemin = user.id + '/leger-' + r.id + '-' + Date.now() + '.jpg';
        const up = await sb.storage.from(BUCKET).upload(chemin, leger, { contentType: 'image/jpeg', cacheControl: '31536000' });
        if (up.error) throw up.error;
        const maj = await sb.from('benoli_romans').update({ couverture_url: urlPublique(chemin) }).eq('id', r.id);
        if (maj.error) throw maj.error;
        avant += original.size; apres += leger.size;
        journal = journal.replace('⏳ ' + r.titre + '…', '✅ ' + r.titre + ' : ' + taille(original.size) + ' → ' + taille(leger.size));
        log(journal);
      } catch (e) {
        journal = journal.replace('⏳ ' + r.titre + '…', '❌ ' + r.titre + ' : ' + (e.message || 'erreur'));
        log(journal);
      }
    }
    ecrire('Terminé : ' + taille(avant) + ' → ' + taille(apres) + '. Recharge l\'application pour voir le résultat.');
    if (typeof chargerRomansSupabase === 'function') chargerRomansSupabase();
  }

  async function imagePartage() {
    const original = await telecharger(SOURCE_PARTAGE);
    const leger = await reduire(original, 800, 800, 'image/jpeg', 0.82);
    const up = await sb.storage.from(BUCKET).upload('site/partage.jpg', leger, { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
    if (up.error) throw up.error;
    const url = urlPublique('site/partage.jpg') + '?v=' + Date.now();
    const base = urlPublique('site/partage.jpg');
    const lignes = '<meta property="og:type" content="website">\n<meta property="og:title" content="Benoli Littéraire">\n<meta property="og:description" content="Des histoires, des émotions, un univers. Les romans de Lokonon B. Tiziano.">\n<meta property="og:image" content="' + base + '">\n<meta name="twitter:card" content="summary_large_image">';
    ecrire('✅ Image de partage créée (' + taille(original.size) + ' → ' + taille(leger.size) + ').');
    const log_ = $('#os-log');
    if (log_) {
      log_.insertAdjacentHTML('beforeend', '<img class="os-prev" src="' + esc(url) + '" alt="Aperçu"><p style="margin-top:10px">Copie ces lignes puis colle-les dans index.html, juste sous la ligne <b>&lt;title&gt;</b> :</p><textarea class="os-snippet" readonly id="os-snippet">' + esc(lignes) + '</textarea><button type="button" data-os="copier">📋 Copier les lignes</button>');
    }
  }

  async function logoLeger() {
    const original = await telecharger(SOURCE_LOGO);
    const leger = await reduire(original, 256, 256, 'image/png', 1);
    const up = await sb.storage.from(BUCKET).upload('site/logo-256.png', leger, { contentType: 'image/png', upsert: true, cacheControl: '86400' });
    if (up.error) throw up.error;
    ecrire('✅ Logo allégé (' + taille(original.size) + ' → ' + taille(leger.size) + '). Il sera utilisé au prochain chargement.');
  }

  let occupe = false;
  desk.addEventListener('click', async e => {
    const b = e.target.closest('[data-os]');
    if (!b) return;
    const action = b.dataset.os;
    if (action === 'copier') {
      const t = $('#os-snippet');
      try { await navigator.clipboard.writeText(t.value); b.textContent = '✅ Copié'; }
      catch (err) { t.select(); b.textContent = 'Sélectionné : copie avec ton téléphone'; }
      return;
    }
    if (occupe) return;
    occupe = true;
    document.querySelectorAll('#outils-site button[data-os]').forEach(x => { x.disabled = true; });
    journal = '';
    try {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) throw new Error('reconnecte-toi');
      if (action === 'couvertures') await alegerCouvertures(user);
      else if (action === 'partage') await imagePartage();
      else if (action === 'logo') await logoLeger();
    } catch (err) {
      ecrire('❌ ' + (err.message || 'Une erreur est survenue.'));
    } finally {
      occupe = false;
      document.querySelectorAll('#outils-site button[data-os]').forEach(x => { x.disabled = false; });
    }
  });

  /* ================= 4. Logo léger dans l'en-tête ================= */
  const logoImg = $('header.top .logo img');
  if (logoImg) {
    const test = new Image();
    test.onload = () => { logoImg.src = LOGO_LEGER; };
    test.src = LOGO_LEGER;
  }
})();
