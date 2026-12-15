// Profil Benoli Littéraire : identité du membre, bibliothèque, badges, réseau, réglages
// Affiché dans la section « Connexion » quand le lecteur est connecté (appelé par compte.js).
(function () {
  'use strict';
  const BUCKET = 'profils-medias';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const style = document.createElement('style');
  style.textContent = `
    .pf{max-width:560px;margin:auto;padding-bottom:30px}
    .pf-couv{position:relative;height:130px;border-radius:16px 16px 0 0;background:linear-gradient(135deg,#0d1b4a,#1a2a6c 55%,#4a3510);background-size:cover;background-position:center;border:1px solid var(--trait);border-bottom:0}
    .pf-cam{position:absolute;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:rgba(8,12,29,.78);border:1px solid var(--or);cursor:pointer;font-size:.95rem}
    .pf-couv .pf-cam{right:10px;bottom:10px}
    .pf-tete{display:flex;gap:12px;align-items:flex-end;padding:0 14px;margin-top:-44px}
    .pf-avatar{position:relative;flex:none;width:92px;height:92px;border-radius:50%;border:3px solid var(--or);background:#10152a center/cover;display:flex;align-items:center;justify-content:center;font:700 2rem Georgia,serif;color:var(--or2)}
    .pf-avatar .pf-cam{right:-4px;bottom:-4px;width:30px;height:30px;font-size:.85rem}
    .pf-id{padding-bottom:4px;min-width:0}
    .pf-id h2{margin:0;font:700 1.35rem Georgia,serif;color:#fff;overflow-wrap:anywhere}
    .pf-handle{color:var(--doux);font-size:.84rem}
    .pf-role{display:inline-block;margin-top:5px;padding:3px 10px;border-radius:999px;border:1px solid var(--or);color:var(--or2);font-size:.7rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
    .pf-bio{margin:12px 2px 6px;line-height:1.55;color:#e5e7ef;font-size:.92rem;white-space:pre-line}
    .pf-meta{color:var(--doux);font-size:.8rem;margin:4px 2px 12px}
    .pf-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}
    .pf-stats.duo{grid-template-columns:1fr 1fr;margin-bottom:12px}
    .pf-stats div,.pf-stats button{background:var(--carte);border:1px solid var(--trait);border-radius:12px;padding:10px;text-align:center;color:inherit;font:inherit}
    .pf-stats button{cursor:pointer}
    .pf-stats b{display:block;font:700 1.4rem Georgia,serif;color:var(--or2)}
    .pf-stats span{font-size:.7rem;color:var(--doux)}
    .pf-actions{display:flex;gap:8px;margin-bottom:14px}
    .pf-actions button{flex:1;padding:11px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font-weight:700;cursor:pointer;font-size:.86rem}
    .pf-actions button.or{background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;border-color:var(--or2)}
    .pf-onglets{display:flex;border-bottom:1px solid var(--trait);margin-bottom:12px}
    .pf-onglets button{flex:1;padding:11px 2px;background:none;border:0;border-bottom:2px solid transparent;color:var(--doux);font-weight:700;font-size:.8rem;cursor:pointer}
    .pf-onglets button.actif{color:var(--or2);border-bottom-color:var(--or2)}
    .pf-filtres{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:6px}
    .pf-filtres button,.pf-puce{flex:none;padding:7px 12px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.78rem}
    .pf-filtres button.actif,.pf-puce.actif{background:var(--vert2);border-color:var(--or);color:#fff}
    .pf-livre{display:grid;grid-template-columns:62px 1fr;gap:12px;padding:10px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:10px}
    .pf-livre img{width:62px;height:90px;object-fit:cover;border-radius:6px;background:#10152a}
    .pf-livre b{display:block;color:#fff;font:600 .95rem Georgia,serif;margin-bottom:6px}
    .pf-livre .pf-puce{margin:0 5px 5px 0}
    .pf-badges{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .pf-badge{border:1px solid var(--trait);border-radius:14px;padding:12px;background:var(--carte);opacity:.5}
    .pf-badge.ok{opacity:1;border-color:var(--or)}
    .pf-badge i{font-style:normal;font-size:1.6rem}
    .pf-badge b{display:block;color:#fff;font-size:.88rem;margin-top:4px}
    .pf-badge small{color:var(--doux);font-size:.74rem}
    .pf-membre{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:8px}
    .pf-membre .pf-mini{flex:none;width:46px;height:46px;border-radius:50%;border:2px solid var(--or);background:#10152a center/cover;display:flex;align-items:center;justify-content:center;font:700 1.05rem Georgia,serif;color:var(--or2)}
    .pf-membre .pf-txt{min-width:0;flex:1}
    .pf-membre b{display:block;color:#fff;overflow-wrap:anywhere}
    .pf-membre small{display:block;color:var(--doux);font-size:.76rem}
    .pf-option{display:flex;gap:10px;align-items:flex-start;padding:11px;border:1px solid var(--trait);border-radius:12px;background:var(--carte);margin-bottom:8px;cursor:pointer;font-weight:400}
    .pf-option input{width:auto;margin-top:3px}
    .pf-option b{color:#fff;display:block;font-size:.9rem}
    .pf-option small{color:var(--doux);font-size:.78rem;font-weight:400}
    .pf form{display:grid;gap:10px}
    .pf label{display:grid;gap:5px;font-size:.84rem;font-weight:650;color:#e5e7ef}
    .pf label.pf-option{display:flex}
    .pf input,.pf textarea{width:100%;padding:12px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit}
    .pf textarea{min-height:90px;resize:vertical}
    .pf .titre{margin:12px 0 2px;color:var(--or2);font-weight:800;font-size:.8rem;letter-spacing:.08em;text-transform:uppercase}
    .pf .doux{color:var(--doux);font-size:.84rem;line-height:1.5}
    .pf .grille{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .pf-statut{padding:10px;border-radius:10px;background:#10152a;border:1px solid var(--trait);font-size:.86rem;margin:0 0 12px;display:none}
    .pf-statut.ok{display:block;background:var(--vert2);border-color:var(--or);color:#fff}
    .pf-statut.erreur{display:block;background:#4a1f2a;border-color:#a84457;color:#ffd3da}
    .pf .btn-or,.pf .btn-line{width:100%}
    @media(max-width:420px){.pf .grille{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  const etat = { user: null, ctx: null, zone: null, onglet: 'bibliotheque', filtre: 'tous', profil: {}, prive: {}, lib: {}, publications: 0, abonnes: 0, abonnements: 0, reseau: { type: 'abonnes', liste: null }, message: null, occupe: false };

  const urlMedia = chemin => chemin ? sb.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl : '';
  const handle = p => '@' + (String(p || 'membre').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'membre');
  const moisAnnee = d => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const romansBase = () => ROMANS.filter(r => !String(r.id).startsWith('nouveau-'));

  function note(texte, type) {
    const el = etat.zone && etat.zone.querySelector('#pf-statut');
    if (el) { el.className = 'pf-statut ' + type; el.textContent = texte; if (el.scrollIntoView) el.scrollIntoView({ block: 'nearest' }); }
    else etat.message = { texte, type };
  }

  /* ---------- Calculs : statistiques et badges ---------- */
  const lignesBiblio = () => Object.values(etat.lib);
  const nbTermines = () => lignesBiblio().filter(l => l.statut === 'termine').length;
  const nbFavoris = () => lignesBiblio().filter(l => l.favori).length;
  const nbPossedes = () => lignesBiblio().filter(l => l.possede).length;
  function joursActifs() {
    try { const j = JSON.parse(localStorage.getItem('benoli-collection-v1') || '{}').jours; return Array.isArray(j) ? j.length : 0; } catch (e) { return 0; }
  }
  const BADGES = [
    { ico: '📖', nom: 'Première lecture', desc: 'Terminer un premier roman', ok: () => nbTermines() >= 1 },
    { ico: '📚', nom: 'Grand lecteur', desc: 'Terminer 5 romans', ok: () => nbTermines() >= 5 },
    { ico: '❤️', nom: 'Coup de cœur', desc: 'Mettre 3 romans en favoris', ok: () => nbFavoris() >= 3 },
    { ico: '🏆', nom: 'Collectionneur', desc: 'Posséder 5 romans', ok: () => nbPossedes() >= 5 },
    { ico: '✍️', nom: 'Plume du Cercle', desc: 'Publier une histoire dans le Cercle', ok: () => etat.publications >= 1 },
    { ico: '🖼️', nom: 'Profil complet', desc: 'Photo, couverture, bio et pays renseignés', ok: () => !!(etat.profil.avatar_path && etat.profil.cover_path && etat.profil.bio && etat.profil.country) },
    { ico: '🔥', nom: 'Lecteur fidèle', desc: 'Revenir 7 jours différents', ok: () => joursActifs() >= 7 }
  ];

  /* ---------- Chargement des données ---------- */
  async function charger() {
    const uid = etat.user.id;
    const compte = (col) => sb.from('reader_follows').select('*', { count: 'exact', head: true }).eq(col, uid);
    const [pub, priv, bib, hist, abonnes, abonnements] = await Promise.all([
      sb.from('reader_profiles').select('*').eq('id', uid).maybeSingle(),
      sb.from('reader_private_profiles').select('first_name,last_name,whatsapp,facebook_url,residence').eq('id', uid).maybeSingle(),
      sb.from('reader_library').select('roman_id,statut,favori,possede').eq('user_id', uid),
      sb.from('reader_stories').select('id', { count: 'exact', head: true }).eq('author_id', uid).eq('moderation_status', 'approved'),
      compte('followed_id'),
      compte('follower_id')
    ]);
    etat.profil = pub.data || {};
    etat.prive = priv.data || {};
    etat.lib = {};
    (bib.data || []).forEach(l => { etat.lib[l.roman_id] = { statut: l.statut, favori: l.favori, possede: l.possede }; });
    etat.publications = hist.count || 0;
    etat.abonnes = abonnes.count || 0;
    etat.abonnements = abonnements.count || 0;
    if (!etat.profil.pseudonym) etat.profil.pseudonym = (etat.user.user_metadata && etat.user.user_metadata.pseudonym) || etat.user.email.split('@')[0];
    if (etat.ctx && etat.ctx.pastille) etat.ctx.pastille(etat.profil.pseudonym);
  }

  async function chargerReseau() {
    const uid = etat.user.id;
    const type = etat.reseau.type;
    const filtre = type === 'abonnes' ? 'followed_id' : 'follower_id';
    const { data } = await sb.from('reader_follows').select('follower_id,followed_id,created_at').eq(filtre, uid).order('created_at', { ascending: false }).limit(100);
    const ids = (data || []).map(r => type === 'abonnes' ? r.follower_id : r.followed_id);
    let profils = [];
    if (ids.length) {
      const res = await sb.from('reader_profiles').select('id,pseudonym,bio,avatar_path,country,city').in('id', ids);
      profils = res.data || [];
    }
    const parId = {};
    profils.forEach(p => { parId[p.id] = p; });
    if (etat.reseau.type !== type || etat.onglet !== 'reseau') return;
    etat.reseau.liste = ids.map(id => parId[id]).filter(Boolean);
    etat.reseau.masques = ids.length - etat.reseau.liste.length;
    rendre();
  }

  /* ---------- Affichage ---------- */
  function enTete() {
    const p = etat.profil;
    const lieu = [p.city, p.country].filter(Boolean).join(', ');
    const cover = urlMedia(p.cover_path);
    const avatar = urlMedia(p.avatar_path);
    return `<div class="pf-couv" style="${cover ? `background-image:url('${esc(cover)}')` : ''}"><label class="pf-cam" for="pf-fichier-couv" title="Changer la couverture">📷</label></div>
      <div class="pf-tete"><div class="pf-avatar" style="${avatar ? `background-image:url('${esc(avatar)}')` : ''}">${avatar ? '' : esc((p.pseudonym || '?').charAt(0).toUpperCase())}<label class="pf-cam" for="pf-fichier-avatar" title="Changer la photo">📷</label></div>
        <div class="pf-id"><h2>${esc(p.pseudonym)}</h2><div class="pf-handle">${esc(handle(p.pseudonym))}</div><span class="pf-role">Membre</span></div></div>
      <input type="file" id="pf-fichier-couv" accept="image/*" hidden><input type="file" id="pf-fichier-avatar" accept="image/*" hidden>
      ${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : '<p class="pf-bio doux">Ajoute une petite biographie pour te présenter.</p>'}
      <div class="pf-meta">${lieu ? '📍 ' + esc(lieu) + ' · ' : ''}📅 Membre depuis ${esc(p.created_at ? moisAnnee(p.created_at) : moisAnnee(etat.user.created_at))}</div>
      <div class="pf-stats"><div><b>${nbTermines()}</b><span>Lectures</span></div><div><b>${nbFavoris()}</b><span>Favoris</span></div><div><b>${etat.publications}</b><span>Publications</span></div></div>
      <div class="pf-stats duo"><button data-pf-reseau="abonnes"><b>${etat.abonnes}</b><span>Abonnés</span></button><button data-pf-reseau="abonnements"><b>${etat.abonnements}</b><span>Abonnements</span></button></div>
      <div class="pf-actions"><button class="or" data-pf-onglet="modifier">Modifier le profil</button><button data-pf-partager="1">Partager</button></div>`;
  }

  function ongletBibliotheque() {
    const filtres = [['tous', 'Tous'], ['favori', '❤️ Favoris'], ['a_lire', 'À lire'], ['en_cours', 'En cours'], ['termine', 'Terminés'], ['possede', '📘 Je l\'ai']];
    const garde = r => {
      const l = etat.lib[r.id] || {};
      if (etat.filtre === 'tous') return true;
      if (etat.filtre === 'favori') return l.favori;
      if (etat.filtre === 'possede') return l.possede;
      return l.statut === etat.filtre;
    };
    const liste = romansBase().filter(garde);
    return `<div class="pf-filtres">${filtres.map(([k, t]) => `<button class="${etat.filtre === k ? 'actif' : ''}" data-pf-filtre="${k}">${esc(t)}</button>`).join('')}</div>
      <p class="doux" style="margin:0 0 10px">Classe les romans que tu lis. « Je l'ai » veut dire que tu possèdes ce roman.</p>
      ${liste.length ? liste.map(r => {
        const l = etat.lib[r.id] || {};
        const st = [['a_lire', 'À lire'], ['en_cours', 'En cours'], ['termine', 'Terminé']];
        return `<div class="pf-livre"><img src="${esc(r.couverture)}" alt="" onerror="this.style.visibility='hidden'"><div><b>${esc(r.titre)}</b>
          ${st.map(([k, t]) => `<button class="pf-puce ${l.statut === k ? 'actif' : ''}" data-pf-livre="${esc(r.id)}" data-pf-statut="${k}">${t}</button>`).join('')}
          <button class="pf-puce ${l.favori ? 'actif' : ''}" data-pf-livre="${esc(r.id)}" data-pf-favori="1">❤️ Favori</button>
          <button class="pf-puce ${l.possede ? 'actif' : ''}" data-pf-livre="${esc(r.id)}" data-pf-possede="1">📘 Je l'ai</button></div></div>`;
      }).join('') : '<p class="doux">Aucun roman dans cette liste pour le moment.</p>'}`;
  }

  function ongletBadges() {
    const gagnes = BADGES.filter(b => b.ok()).length;
    return `<p class="doux" style="margin:0 0 10px">${gagnes} badge${gagnes > 1 ? 's' : ''} sur ${BADGES.length}. Ils se débloquent en lisant, en classant tes romans et en participant au Cercle.</p>
      <div class="pf-badges">${BADGES.map(b => `<div class="pf-badge ${b.ok() ? 'ok' : ''}"><i>${b.ico}</i><b>${esc(b.nom)}</b><small>${esc(b.desc)}</small></div>`).join('')}</div>`;
  }

  function ongletReseau() {
    const r = etat.reseau;
    const entetes = `<div class="pf-filtres"><button class="${r.type === 'abonnes' ? 'actif' : ''}" data-pf-reseau="abonnes">Abonnés (${etat.abonnes})</button><button class="${r.type === 'abonnements' ? 'actif' : ''}" data-pf-reseau="abonnements">Abonnements (${etat.abonnements})</button></div>`;
    if (r.liste === null) return entetes + '<p class="doux">Chargement…</p>';
    if (!r.liste.length) {
      return entetes + `<p class="doux">${r.type === 'abonnes' ? 'Personne ne te suit encore.' : 'Tu ne suis personne pour le moment.'}</p>
        <button class="btn-line" data-aller="membres" type="button">👥 Découvrir les membres</button>`;
    }
    return entetes + r.liste.map(p => {
      const av = urlMedia(p.avatar_path);
      const lieu = [p.city, p.country].filter(Boolean).join(', ');
      return `<div class="pf-membre"><div class="pf-mini" style="${av ? `background-image:url('${esc(av)}')` : ''}">${av ? '' : esc((p.pseudonym || '?').charAt(0).toUpperCase())}</div>
        <div class="pf-txt"><b>${esc(p.pseudonym)}</b><small>${esc(handle(p.pseudonym))}${lieu ? ' · ' + esc(lieu) : ''}</small></div>
        <button class="pf-puce" data-pf-voir="${esc(p.id)}">Voir</button>${r.type === 'abonnements' ? `<button class="pf-puce" data-pf-nesuit="${esc(p.id)}">Ne plus suivre</button>` : ''}</div>`;
    }).join('') + (r.masques > 0 ? `<p class="doux">${r.masques} membre${r.masques > 1 ? 's ont' : ' a'} un profil privé.</p>` : '');
  }

  function ongletModifier() {
    const p = etat.profil, q = etat.prive;
    return `<form id="pf-form-edit" novalidate>
      <div class="titre">Visible selon ton réglage de visibilité</div>
      <label>Pseudonyme *<input id="pf-pseudo" maxlength="40" value="${esc(p.pseudonym)}"></label>
      <label>Biographie<textarea id="pf-bio" maxlength="300" placeholder="Parle de toi et de tes lectures (300 caractères)">${esc(p.bio)}</textarea></label>
      <div class="grille"><label>Pays<input id="pf-pays" maxlength="80" value="${esc(p.country)}" placeholder="Bénin"></label><label>Ville<input id="pf-ville" maxlength="80" value="${esc(p.city)}" placeholder="Cotonou"></label></div>
      <div class="titre">Privé : visible par toi seul</div>
      <div class="grille"><label>Prénom<input id="pf-prenom" maxlength="80" value="${esc(q.first_name)}"></label><label>Nom<input id="pf-nom" maxlength="80" value="${esc(q.last_name)}"></label></div>
      <label>Téléphone / WhatsApp<input id="pf-tel" type="tel" maxlength="30" value="${esc(q.whatsapp)}"></label>
      <label>Lien Facebook<input id="pf-fb" type="url" maxlength="500" value="${esc(q.facebook_url)}" placeholder="https://facebook.com/…"></label>
      <label>Lieu de résidence<input id="pf-residence" maxlength="160" value="${esc(q.residence)}"></label>
      <button class="btn-or" type="submit">Enregistrer</button><button class="btn-line" type="button" data-pf-onglet="bibliotheque">Annuler</button></form>`;
  }

  function ongletReglages() {
    const v = etat.profil.visibilite || 'membres';
    const options = [
      ['public', 'Public', 'Tout le monde peut voir ton profil, même sans compte.'],
      ['membres', 'Membres seulement', 'Seuls les membres connectés peuvent voir ton profil.'],
      ['prive', 'Privé', 'Personne d\'autre que toi ne voit ton profil.']
    ];
    return `<div class="titre">Qui peut voir mon profil ?</div>
      ${options.map(([k, t, d]) => `<label class="pf-option"><input type="radio" name="pf-visibilite" value="${k}" ${v === k ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}
      <p class="doux">Ton e-mail, ton téléphone, ton nom et ton Facebook ne sont jamais montrés aux autres.</p>
      <div class="titre">Changer mon mot de passe</div>
      <form id="pf-form-mdp" novalidate><label>Nouveau mot de passe<input id="pf-mdp1" type="password" autocomplete="new-password" placeholder="8 caractères minimum"></label>
      <label>Confirmer<input id="pf-mdp2" type="password" autocomplete="new-password"></label><button class="btn-or" type="submit">Changer le mot de passe</button></form>
      <div class="titre">Mon compte</div>
      <p class="doux">Adresse e-mail : <b style="color:#fff">${esc(etat.user.email)}</b></p>
      <button class="btn-line" type="button" data-pf-sortir="1">Se déconnecter</button>
      <div class="titre">Bientôt</div>
      <p class="doux">La gestion des notifications arrive avec les prochaines étapes. Pour supprimer ton compte, écris-moi sur <a href="https://wa.me/2290149293939" target="_blank" rel="noopener" style="color:var(--or2)">WhatsApp</a>.</p>`;
  }

  function rendre() {
    const o = etat.onglet;
    const corps = o === 'bibliotheque' ? ongletBibliotheque() : o === 'badges' ? ongletBadges() : o === 'reseau' ? ongletReseau() : o === 'modifier' ? ongletModifier() : ongletReglages();
    const m = etat.message;
    etat.message = null;
    etat.zone.innerHTML = `<div class="pf">${enTete()}
      <p id="pf-statut" class="pf-statut ${m ? m.type : ''}">${m ? esc(m.texte) : ''}</p>
      ${o === 'modifier' ? '' : `<div class="pf-onglets">${[['bibliotheque', 'Bibliothèque'], ['badges', 'Badges'], ['reseau', 'Réseau'], ['reglages', 'Réglages']].map(([k, t]) => `<button class="${o === k ? 'actif' : ''}" data-pf-onglet="${k}">${t}</button>`).join('')}</div>`}
      ${corps}</div>`;
  }

  function ouvrirReseau(type) {
    etat.onglet = 'reseau';
    etat.reseau = { type, liste: null };
    rendre();
    chargerReseau();
  }

  /* ---------- Actions ---------- */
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
        c.toBlob(b => { URL.revokeObjectURL(url); b ? resoudre(b) : rejeter(new Error("Impossible de préparer l'image.")); }, 'image/jpeg', 0.82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rejeter(new Error("Cette image n'est pas lisible.")); };
      img.src = url;
    });
  }

  async function changerImage(fichier, type) {
    if (!fichier) return;
    if (!/^image\//.test(fichier.type)) return note('Choisis un fichier image (JPG, PNG, WebP).', 'erreur');
    if (fichier.size > 15 * 1024 * 1024) return note('Cette image est trop lourde (15 Mo maximum).', 'erreur');
    if (etat.occupe) return;
    etat.occupe = true;
    note('Envoi de la photo…', 'ok');
    try {
      const avatar = type === 'avatar';
      const blob = await compresser(fichier, avatar ? 512 : 1200, avatar ? 512 : 400);
      const chemin = etat.user.id + '/' + type + '-' + Date.now() + '.jpg';
      const { error } = await sb.storage.from(BUCKET).upload(chemin, blob, { contentType: 'image/jpeg', cacheControl: '31536000' });
      if (error) throw error;
      const colonne = avatar ? 'avatar_path' : 'cover_path';
      const ancien = etat.profil[colonne];
      const maj = await sb.from('reader_profiles').update({ [colonne]: chemin, updated_at: new Date().toISOString() }).eq('id', etat.user.id);
      if (maj.error) throw maj.error;
      etat.profil[colonne] = chemin;
      if (ancien) sb.storage.from(BUCKET).remove([ancien]);
      etat.message = { texte: avatar ? 'Photo de profil mise à jour.' : 'Photo de couverture mise à jour.', type: 'ok' };
      rendre();
    } catch (e) {
      note("Envoi impossible : " + (e.message || 'réessaie dans un instant.'), 'erreur');
    } finally { etat.occupe = false; }
  }

  async function majBiblio(romanId, changements) {
    const cur = etat.lib[romanId] || { statut: null, favori: false, possede: false };
    const nv = Object.assign({}, cur, changements);
    const vide = !nv.statut && !nv.favori && !nv.possede;
    const uid = etat.user.id;
    const res = vide
      ? await sb.from('reader_library').delete().match({ user_id: uid, roman_id: romanId })
      : await sb.from('reader_library').upsert({ user_id: uid, roman_id: romanId, statut: nv.statut || null, favori: !!nv.favori, possede: !!nv.possede, updated_at: new Date().toISOString() }, { onConflict: 'user_id,roman_id' });
    if (res.error) return note('Action impossible : ' + res.error.message, 'erreur');
    if (vide) delete etat.lib[romanId]; else etat.lib[romanId] = { statut: nv.statut || null, favori: !!nv.favori, possede: !!nv.possede };
    const avant = BADGES.filter(b => b.ok()).length;
    rendre();
    if (BADGES.filter(b => b.ok()).length > avant) note('Nouveau badge débloqué ! Va voir l\'onglet Badges.', 'ok');
  }

  async function enregistrerProfil() {
    const val = id => (document.getElementById(id).value || '').trim();
    const pseudo = val('pf-pseudo'), fb = val('pf-fb');
    if (pseudo.length < 2) return note('Le pseudonyme doit contenir au moins 2 caractères.', 'erreur');
    if (fb && !/^https?:\/\//i.test(fb)) return note('Le lien Facebook doit commencer par https://', 'erreur');
    const uid = etat.user.id;
    const pub = await sb.from('reader_profiles').update({ pseudonym: pseudo, bio: val('pf-bio') || null, country: val('pf-pays') || null, city: val('pf-ville') || null, updated_at: new Date().toISOString() }).eq('id', uid);
    if (pub.error) return note('Enregistrement impossible : ' + pub.error.message, 'erreur');
    const priv = await sb.from('reader_private_profiles').upsert({ id: uid, first_name: val('pf-prenom') || null, last_name: val('pf-nom') || null, whatsapp: val('pf-tel') || null, facebook_url: fb || null, residence: val('pf-residence') || null, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    if (priv.error) return note('Enregistrement impossible : ' + priv.error.message, 'erreur');
    await charger();
    etat.onglet = 'bibliotheque';
    etat.message = { texte: 'Profil mis à jour avec succès.', type: 'ok' };
    rendre();
  }

  async function changerVisibilite(valeur) {
    if (!['public', 'membres', 'prive'].includes(valeur)) return;
    const { error } = await sb.from('reader_profiles').update({ visibilite: valeur, updated_at: new Date().toISOString() }).eq('id', etat.user.id);
    if (error) return note('Réglage impossible : ' + error.message, 'erreur');
    etat.profil.visibilite = valeur;
    note('Visibilité enregistrée.', 'ok');
  }

  async function changerMotDePasse() {
    const a = document.getElementById('pf-mdp1').value, b = document.getElementById('pf-mdp2').value;
    if (a.length < 8) return note('Le mot de passe doit contenir au moins 8 caractères.', 'erreur');
    if (a !== b) return note('Les deux mots de passe ne sont pas identiques.', 'erreur');
    const { error } = await sb.auth.updateUser({ password: a });
    if (error) return note(error.message, 'erreur');
    etat.message = { texte: 'Mot de passe modifié.', type: 'ok' };
    rendre();
  }

  async function neplusSuivre(id) {
    const { error } = await sb.from('reader_follows').delete().match({ follower_id: etat.user.id, followed_id: id });
    if (error) return note('Action impossible : ' + error.message, 'erreur');
    etat.abonnements = Math.max(0, etat.abonnements - 1);
    if (etat.reseau.liste) etat.reseau.liste = etat.reseau.liste.filter(p => p.id !== id);
    rendre();
  }

  async function partager() {
    const texte = 'Découvre mon profil de lecteur sur Benoli Littéraire : des histoires, des émotions, un univers.';
    const lien = location.origin + location.pathname;
    try {
      if (navigator.share) await navigator.share({ title: 'Benoli Littéraire', text: texte, url: lien });
      else window.open('https://wa.me/?text=' + encodeURIComponent(texte + '\n' + lien), '_blank', 'noopener');
    } catch (e) { /* partage annulé */ }
  }

  function lier(zone) {
    if (zone._pfLie) return;
    zone._pfLie = true;
    zone.addEventListener('click', async e => {
      const t = e.target.closest('[data-pf-onglet],[data-pf-filtre],[data-pf-livre],[data-pf-partager],[data-pf-sortir],[data-pf-reseau],[data-pf-voir],[data-pf-nesuit]');
      if (!t || !etat.user) return;
      if (t.dataset.pfOnglet) {
        if (t.dataset.pfOnglet === 'reseau') { ouvrirReseau(etat.reseau.type); return; }
        etat.onglet = t.dataset.pfOnglet; rendre(); return;
      }
      if (t.dataset.pfReseau) { ouvrirReseau(t.dataset.pfReseau); return; }
      if (t.dataset.pfVoir) { if (window.MembresBenoli) window.MembresBenoli.ouvrir(t.dataset.pfVoir); return; }
      if (t.dataset.pfNesuit) { neplusSuivre(t.dataset.pfNesuit); return; }
      if (t.dataset.pfFiltre) { etat.filtre = t.dataset.pfFiltre; rendre(); return; }
      if (t.dataset.pfPartager) { partager(); return; }
      if (t.dataset.pfSortir) { const { error } = await sb.auth.signOut(); if (error) note(error.message, 'erreur'); return; }
      const id = t.dataset.pfLivre, cur = etat.lib[id] || {};
      if (t.dataset.pfStatut) return majBiblio(id, { statut: cur.statut === t.dataset.pfStatut ? null : t.dataset.pfStatut });
      if (t.dataset.pfFavori) return majBiblio(id, { favori: !cur.favori });
      if (t.dataset.pfPossede) return majBiblio(id, { possede: !cur.possede });
    });
    zone.addEventListener('change', e => {
      if (e.target.id === 'pf-fichier-avatar') changerImage(e.target.files[0], 'avatar');
      if (e.target.id === 'pf-fichier-couv') changerImage(e.target.files[0], 'couverture');
      if (e.target.name === 'pf-visibilite') changerVisibilite(e.target.value);
    });
    zone.addEventListener('submit', async e => {
      if (!e.target.id || e.target.id.indexOf('pf-') !== 0) return;
      e.preventDefault();
      if (etat.occupe) return;
      etat.occupe = true;
      try {
        if (e.target.id === 'pf-form-edit') await enregistrerProfil();
        if (e.target.id === 'pf-form-mdp') await changerMotDePasse();
      } catch (err) { note(err.message || 'Une erreur est survenue.', 'erreur'); }
      finally { etat.occupe = false; }
    });
  }

  window.ProfilBenoli = {
    async afficher(zone, ctx) {
      etat.zone = zone; etat.ctx = ctx; etat.user = ctx.user;
      lier(zone);
      zone.innerHTML = '<div class="pf"><p class="doux">Chargement de ton profil…</p></div>';
      await charger();
      rendre();
    }
  };
})();
