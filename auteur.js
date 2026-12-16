// Publishing Desk de Benoli Littéraire, relié à Supabase
// Remplace l'ancien Atelier (qui gardait les nouveaux romans sur l'appareil seulement) :
// l'auteur crée, modifie, publie et supprime ses romans, couverture comprise. Les lecteurs les voient aussitôt.
(function () {
  'use strict';
  const zone = document.querySelector('#v-atelier');
  if (!zone || typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const etoiles = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const COUVERTURES = 'benoli-couvertures';

  // L'ancien affichage local du Desk est remplacé par celui-ci (le Desk se réaffiche lui-même)
  rendreDesk = function () { /* remplacé par auteur.js */ };

  const style = document.createElement('style');
  style.textContent = `
    .au{max-width:640px;margin:auto;padding-bottom:30px}
    .au-entete{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;margin-bottom:14px}
    .au-entete h2{margin:0 0 4px;font:700 1.25rem Georgia,serif;color:#fff}
    .au-entete p,.au .doux{color:var(--doux);font-size:.86rem;line-height:1.5;margin:0}
    .au-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px}
    .au-stats div,.au-stats button{background:var(--carte);border:1px solid var(--trait);border-radius:12px;padding:10px 4px;text-align:center;color:inherit;font:inherit}
    .au-stats button{cursor:pointer}
    .au-stats b{display:block;font:700 1.25rem Georgia,serif;color:var(--or2)}
    .au-stats span{font-size:.66rem;color:var(--doux)}
    .au-roman{display:grid;grid-template-columns:64px 1fr;gap:12px;padding:10px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:10px}
    .au-roman img,.au-roman .au-sans{width:64px;height:94px;object-fit:cover;border-radius:6px;background:#10152a;display:flex;align-items:center;justify-content:center;font-size:.7rem;color:var(--doux);text-align:center}
    .au-roman b{display:block;color:#fff;font:600 1rem Georgia,serif}
    .au-roman small{color:var(--doux);font-size:.78rem}
    .au-etat{display:inline-block;margin:6px 0;padding:2px 9px;border-radius:999px;border:1px solid var(--trait);font-size:.7rem;font-weight:700}
    .au-etat.pub{border-color:var(--or);color:var(--or2)}
    .au-btn{padding:7px 12px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.78rem;margin:4px 6px 0 0}
    .au-btn.or{background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;border-color:var(--or2);font-weight:700}
    .au-form{padding:14px;border:1px solid var(--or);border-radius:14px;background:var(--carte);margin-bottom:14px;display:grid;gap:10px}
    .au-form h3{margin:0;color:var(--or2);font:700 1.05rem Georgia,serif}
    .au-form label{display:grid;gap:5px;font-size:.84rem;font-weight:650;color:#e5e7ef}
    .au-form label.ligne{display:flex;align-items:center;gap:10px}
    .au-form input,.au-form textarea{width:100%;padding:12px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit}
    .au-form input[type=checkbox]{width:auto}
    .au-form textarea{min-height:90px;resize:vertical}
    .au-apercu{width:90px;height:132px;object-fit:cover;border-radius:6px;border:1px solid var(--trait)}
    .au-msg{padding:10px;border-radius:10px;font-size:.86rem;margin:0 0 12px;display:none}
    .au-msg.ok{display:block;background:var(--vert2);border:1px solid var(--or);color:#fff}
    .au-msg.erreur{display:block;background:#4a1f2a;border:1px solid #a84457;color:#ffd3da}
    @media(max-width:420px){.au-stats{grid-template-columns:1fr 1fr}}
  `;
  document.head.appendChild(style);

  const etat = { user: null, admin: false, romans: [], notes: {}, abonnes: 0, attente: 0, edition: null, occupe: false, message: null };

  const slug = t => (String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'roman').slice(0, 60);
  function note(texte, type) {
    const el = $('#au-msg');
    if (el) { el.className = 'au-msg ' + type; el.textContent = texte; if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
    else etat.message = { texte, type };
  }

  async function charger() {
    const { data: { session } } = await sb.auth.getSession();
    etat.user = session ? session.user : null;
    etat.admin = false;
    if (!etat.user) return;
    const { data: adm } = await sb.from('community_admins').select('user_id').eq('user_id', etat.user.id).maybeSingle();
    etat.admin = !!adm;
    if (!etat.admin) return;
    const [rom, avis, ab, a1, a2] = await Promise.all([
      sb.from('benoli_romans').select('*').order('ordre', { ascending: true }),
      sb.from('roman_avis').select('roman_id,note').eq('statut', 'approved').limit(5000),
      sb.from('reader_follows').select('*', { count: 'exact', head: true }).eq('followed_id', etat.user.id),
      sb.from('roman_avis').select('id', { count: 'exact', head: true }).eq('statut', 'pending'),
      sb.from('roman_reponses').select('id', { count: 'exact', head: true }).eq('statut', 'pending')
    ]);
    etat.romans = (rom.data || []).filter(r => !r.auteur_id || r.auteur_id === etat.user.id);
    etat.notes = {};
    (avis.data || []).forEach(a => { (etat.notes[a.roman_id] = etat.notes[a.roman_id] || []).push(a.note); });
    etat.abonnes = ab.count || 0;
    etat.attente = (a1.count || 0) + (a2.count || 0);
  }

  const moyenne = id => { const n = etat.notes[id] || []; return n.length ? n.reduce((s, x) => s + x, 0) / n.length : 0; };

  function formulaire() {
    const r = etat.edition === 'nouveau' ? {} : etat.romans.find(x => x.id === etat.edition) || {};
    const nouveau = etat.edition === 'nouveau';
    return `<form class="au-form" id="au-form" novalidate><h3>${nouveau ? 'Nouveau roman' : 'Modifier « ' + esc(r.titre) + ' »'}</h3>
      <label>Titre *<input id="au-titre" maxlength="120" value="${esc(r.titre)}"></label>
      <label>Sous-titre<input id="au-sous" maxlength="200" value="${esc(r.sous_titre)}"></label>
      <label>Prix (FCFA) *<input id="au-prix" type="number" min="0" max="1000000" inputmode="numeric" value="${esc(r.prix != null ? r.prix : 1000)}"></label>
      <label>Lien d'achat<input id="au-lien" type="url" maxlength="500" value="${esc(r.lien_achat)}" placeholder="https://…"></label>
      <label>Résumé<textarea id="au-resume" maxlength="3000">${esc(r.resume)}</textarea></label>
      <label>Extrait<textarea id="au-extrait" maxlength="6000" style="min-height:130px">${esc(r.extrait)}</textarea></label>
      <label>Couverture${r.couverture_url ? ' (laisse vide pour garder l\'actuelle)' : ''}<input id="au-couv" type="file" accept="image/*"></label>
      <img id="au-apercu" class="au-apercu" alt="" ${r.couverture_url ? `src="${esc(r.couverture_url)}"` : 'hidden'}>
      <label class="ligne"><input id="au-publie" type="checkbox" ${nouveau || r.publie ? 'checked' : ''}> Publié (visible dans le catalogue)</label>
      <div><button class="au-btn or" type="submit">${nouveau ? 'Créer le roman' : 'Enregistrer'}</button><button class="au-btn" type="button" data-au-annuler="1">Annuler</button></div></form>`;
  }

  function carte(r) {
    const m = moyenne(r.id), n = (etat.notes[r.id] || []).length;
    return `<div class="au-roman">${r.couverture_url ? `<img src="${esc(r.couverture_url)}" alt="" onerror="this.style.visibility='hidden'">` : '<div class="au-sans">Sans couverture</div>'}
      <div><b>${esc(r.titre)}</b><small>${esc(r.sous_titre || 'Roman')} · ${esc(r.prix)} FCFA</small><br>
        <span class="au-etat ${r.publie ? 'pub' : ''}">${r.publie ? '✅ Publié' : '📝 Brouillon'}</span> <small>${n ? `<span style="color:var(--or2)">${etoiles(Math.round(m))}</span> ${m.toFixed(1).replace('.', ',')} (${n} avis)` : 'Aucun avis'}</small><br>
        ${r.publie ? `<button class="au-btn" data-fiche="${esc(r.id)}">Voir</button>` : ''}<button class="au-btn" data-au-modifier="${esc(r.id)}">Modifier</button>
        <button class="au-btn" data-au-publier="${esc(r.id)}">${r.publie ? 'Dépublier' : 'Publier'}</button><button class="au-btn" data-au-supprimer="${esc(r.id)}">Supprimer</button></div></div>`;
  }

  function rendre() {
    const racine = $('#au-racine');
    if (!racine) return;
    const m = etat.message;
    etat.message = null;
    const publies = etat.romans.filter(r => r.publie);
    const toutes = [].concat(...Object.values(etat.notes));
    const moy = toutes.length ? (toutes.reduce((s, x) => s + x, 0) / toutes.length).toFixed(1).replace('.', ',') : '—';
    racine.innerHTML = `<div class="au-entete"><div><h2>BÉNOLI PUBLISHING DESK</h2><p>Crée, modifie et publie tes romans. Les lecteurs les voient tout de suite dans le catalogue.</p></div><span class="tag">ESPACE AUTEUR</span></div>
      <div class="au-stats"><div><b>${publies.length}</b><span>Romans publiés</span></div><div><b>${etat.abonnes}</b><span>Abonnés</span></div><div><b>${moy}</b><span>Note moyenne</span></div><button data-aller="moderation" type="button"><b>${etat.attente}</b><span>À modérer</span></button></div>
      <p id="au-msg" class="au-msg ${m ? m.type : ''}">${m ? esc(m.texte) : ''}</p>
      ${etat.edition ? formulaire() : '<button class="au-btn or" data-au-nouveau="1" style="padding:11px 16px;margin-bottom:12px">+ Créer un nouveau roman</button>'}
      ${etat.romans.length ? etat.romans.map(carte).join('') : '<p class="doux">Aucun roman pour le moment.</p>'}`;
  }

  async function afficher() {
    zone.innerHTML = '<div class="au" id="au-racine"><p class="doux">Chargement de ton espace auteur…</p></div>';
    await charger();
    const racine = $('#au-racine');
    if (!racine) return;
    if (!etat.user) {
      racine.innerHTML = '<div class="au-entete"><div><h2>BÉNOLI PUBLISHING DESK</h2></div></div><p class="doux">Connecte-toi pour accéder à l\'espace auteur.</p><button class="au-btn or" data-aller="espace" type="button" style="margin-top:12px;padding:11px 16px">Se connecter</button>';
    } else if (!etat.admin) {
      racine.innerHTML = '<div class="au-entete"><div><h2>BÉNOLI PUBLISHING DESK</h2></div><span class="tag">ESPACE AUTEUR</span></div><p class="doux">Cet espace est réservé aux auteurs de Benoli Littéraire. Pour publier tes romans ici, écris-moi sur <a href="https://wa.me/2290149293939" target="_blank" rel="noopener" style="color:var(--or2)">WhatsApp</a>.</p>';
    } else rendre();
  }

  /* ---------- Couverture : réduction puis envoi ---------- */
  function compresser(fichier, largeur, hauteur) {
    return new Promise((resoudre, rejeter) => {
      const url = URL.createObjectURL(fichier);
      const img = new Image();
      img.onload = () => {
        const ratio = largeur / hauteur;
        let cw = img.width, ch = img.width / ratio;
        if (ch > img.height) { ch = img.height; cw = img.height * ratio; }
        const c = document.createElement('canvas');
        c.width = largeur; c.height = hauteur;
        c.getContext('2d').drawImage(img, (img.width - cw) / 2, (img.height - ch) / 2, cw, ch, 0, 0, largeur, hauteur);
        c.toBlob(b => { URL.revokeObjectURL(url); b ? resoudre(b) : rejeter(new Error("Impossible de préparer l'image.")); }, 'image/jpeg', 0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rejeter(new Error("Cette image n'est pas lisible.")); };
      img.src = url;
    });
  }

  async function enregistrer() {
    const val = id => (document.getElementById(id).value || '').trim();
    const titre = val('au-titre'), lien = val('au-lien');
    const prix = Number(document.getElementById('au-prix').value);
    if (titre.length < 2) return note('Donne un titre au roman.', 'erreur');
    if (!(prix >= 0 && prix <= 1000000)) return note('Le prix doit être un nombre en FCFA.', 'erreur');
    if (lien && !/^https?:\/\//i.test(lien)) return note("Le lien d'achat doit commencer par https://", 'erreur');
    const fichier = document.getElementById('au-couv').files[0];
    if (fichier && !/^image\//.test(fichier.type)) return note('La couverture doit être une image.', 'erreur');
    if (fichier && fichier.size > 15 * 1024 * 1024) return note('Cette couverture est trop lourde (15 Mo maximum).', 'erreur');
    note('Enregistrement en cours…', 'ok');
    let couverture = null;
    if (fichier) {
      const blob = await compresser(fichier, 600, 900);
      const chemin = etat.user.id + '/' + Date.now() + '.jpg';
      const up = await sb.storage.from(COUVERTURES).upload(chemin, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (up.error) return note("Envoi de la couverture impossible : " + up.error.message, 'erreur');
      couverture = sb.storage.from(COUVERTURES).getPublicUrl(chemin).data.publicUrl;
    }
    const champs = { titre, sous_titre: val('au-sous'), prix: Math.round(prix), lien_achat: lien, resume: val('au-resume'), extrait: val('au-extrait'), publie: document.getElementById('au-publie').checked };
    let res;
    if (etat.edition === 'nouveau') {
      let id = slug(titre);
      const pris = new Set(etat.romans.map(r => r.id));
      if (pris.has(id)) id += '-' + Math.random().toString(36).slice(2, 6);
      const ordre = etat.romans.reduce((m, r) => Math.max(m, r.ordre || 0), 0) + 1;
      res = await sb.from('benoli_romans').insert(Object.assign({ id, ordre, auteur_id: etat.user.id, couverture_url: couverture || '' }, champs));
    } else {
      if (couverture) champs.couverture_url = couverture;
      res = await sb.from('benoli_romans').update(champs).eq('id', etat.edition);
    }
    if (res.error) return note('Enregistrement impossible : ' + res.error.message, 'erreur');
    const nouveau = etat.edition === 'nouveau';
    etat.edition = null;
    await recharger(nouveau ? 'Roman créé avec succès.' : 'Roman mis à jour.');
  }

  async function recharger(messageOk) {
    await charger();
    etat.message = messageOk ? { texte: messageOk, type: 'ok' } : null;
    if (typeof chargerRomansSupabase === 'function') chargerRomansSupabase();
    rendre();
  }

  zone.addEventListener('click', async e => {
    if (e.target.closest('[data-au-nouveau]')) { etat.edition = 'nouveau'; rendre(); return; }
    if (e.target.closest('[data-au-annuler]')) { etat.edition = null; rendre(); return; }
    const mod = e.target.closest('[data-au-modifier]');
    if (mod) { etat.edition = mod.dataset.auModifier; rendre(); const f = $('#au-form'); if (f && f.scrollIntoView) f.scrollIntoView({ block: 'start' }); return; }
    if (etat.occupe) return;
    const pub = e.target.closest('[data-au-publier]');
    if (pub) {
      etat.occupe = true;
      try {
        const r = etat.romans.find(x => x.id === pub.dataset.auPublier);
        const { error } = await sb.from('benoli_romans').update({ publie: !r.publie }).eq('id', r.id);
        if (error) return note('Action impossible : ' + error.message, 'erreur');
        await recharger(r.publie ? 'Roman dépublié : il n\'est plus visible des lecteurs.' : 'Roman publié : il est maintenant visible des lecteurs.');
      } finally { etat.occupe = false; }
      return;
    }
    const sup = e.target.closest('[data-au-supprimer]');
    if (sup) {
      const r = etat.romans.find(x => x.id === sup.dataset.auSupprimer);
      if (!window.confirm('Supprimer « ' + r.titre + ' » ? Les avis et les classements de lecteurs liés à ce roman seront aussi supprimés. Cette action est définitive.')) return;
      etat.occupe = true;
      try {
        const { error } = await sb.from('benoli_romans').delete().eq('id', r.id);
        if (error) return note('Suppression impossible : ' + error.message, 'erreur');
        await recharger('Roman supprimé.');
      } finally { etat.occupe = false; }
    }
  });
  zone.addEventListener('change', e => {
    if (e.target.id !== 'au-couv') return;
    const f = e.target.files[0], im = $('#au-apercu');
    if (f && im) { im.src = URL.createObjectURL(f); im.hidden = false; }
  });
  zone.addEventListener('submit', async e => {
    if (e.target.id !== 'au-form') return;
    e.preventDefault();
    if (etat.occupe) return;
    etat.occupe = true;
    try { await enregistrer(); } catch (err) { note(err.message || 'Une erreur est survenue.', 'erreur'); }
    finally { etat.occupe = false; }
  });

  const allerAvant = aller;
  aller = function (vue) {
    allerAvant(vue);
    if (vue === 'atelier') { etat.edition = null; afficher(); }
  };

  /* ---------- Étiquette « Auteur » dans ton propre profil ---------- */
  let estAuteur = false;
  const espace = $('#v-espace');
  function majRole() {
    if (!estAuteur || !espace) return;
    const role = espace.querySelector('.pf-role');
    if (role && role.textContent === 'Membre') role.textContent = '✍️ Auteur';
  }
  async function verifierAuteur() {
    const { data: { session } } = await sb.auth.getSession();
    if (!session) { estAuteur = false; return; }
    const { data } = await sb.from('auteurs_benoli').select('user_id').eq('user_id', session.user.id).maybeSingle();
    estAuteur = !!data;
    majRole();
  }
  if (espace) new MutationObserver(majRole).observe(espace, { childList: true, subtree: true });
  verifierAuteur();
  sb.auth.onAuthStateChange(evt => { if (evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') setTimeout(verifierAuteur, 0); });

  if ($('#v-atelier').classList.contains('actif')) afficher();
})();
