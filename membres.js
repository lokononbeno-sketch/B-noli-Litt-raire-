// Membres de Benoli Littéraire : annuaire, profils des autres membres, profils auteurs, abonnements
// Ajoute l'entrée « Membres » au menu et la section correspondante.
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const BUCKET = 'profils-medias';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const urlMedia = chemin => chemin ? sb.storage.from(BUCKET).getPublicUrl(chemin).data.publicUrl : '';
  const handle = p => '@' + (String(p || 'membre').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'membre');
  const moisAnnee = d => new Date(d).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const etoiles = n => '★'.repeat(n) + '☆'.repeat(5 - n);

  /* ---------- Section et entrée de menu ---------- */
  if (!$('#v-membres')) {
    const s = document.createElement('section');
    s.className = 'vue';
    s.id = 'v-membres';
    ($('#v-espace') || document.body).after(s);
  }
  const menu = $('.menu-panneau');
  if (menu && !menu.querySelector('a[data-aller="membres"]')) {
    const a = document.createElement('a');
    a.dataset.aller = 'membres';
    a.textContent = '👥 Membres';
    const cible = menu.querySelector('a[data-aller="cercle"]');
    if (cible) cible.after(a); else menu.appendChild(a);
  }
  const zone = $('#v-membres');

  const style = document.createElement('style');
  style.textContent = `
    .mb{max-width:560px;margin:auto;padding-bottom:30px}
    .mb h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .mb .doux{color:var(--doux);font-size:.88rem;line-height:1.5;margin-bottom:12px}
    .mb-recherche{width:100%;padding:12px;border-radius:12px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit;margin-bottom:12px}
    .mb .titre{margin:14px 0 8px;color:var(--or2);font:700 1rem Georgia,serif}
    .mb-item{display:flex;gap:12px;align-items:center;padding:10px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:8px;cursor:pointer}
    .mb-av{flex:none;width:50px;height:50px;border-radius:50%;border:2px solid var(--or);background:#10152a center/cover;display:flex;align-items:center;justify-content:center;font:700 1.15rem Georgia,serif;color:var(--or2)}
    .mb-txt{min-width:0;flex:1}
    .mb-txt b{display:block;color:#fff;overflow-wrap:anywhere}
    .mb-txt small{display:block;color:var(--doux);font-size:.76rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .mb-aut{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;border:1px solid var(--or);color:var(--or2);font-size:.64rem;font-weight:700;letter-spacing:.06em;vertical-align:middle}
    .mb-suivre{flex:none;padding:8px 13px;border-radius:999px;border:1px solid var(--or);background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;font-weight:700;font-size:.78rem;cursor:pointer}
    .mb-suivre.suivi{background:#10152a;color:var(--texte);border-color:var(--trait)}
    .mb-retour{background:none;border:0;color:var(--or2);font:inherit;font-weight:700;cursor:pointer;padding:4px 0 10px}
    .mb-note{display:none;padding:10px;border-radius:10px;background:#10152a;border:1px solid var(--or);font-size:.86rem;margin:0 0 12px;line-height:1.5}
    .mb-note.visible{display:block}
    .mb-note button{margin-top:8px}
    .mb .pf-actions .suivi{background:#10152a;color:var(--texte)}
    .mb-romans{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}
    .mb-roman{border:1px solid var(--trait);border-radius:14px;background:var(--carte);padding:8px;cursor:pointer}
    .mb-roman img,.mb-roman .mb-sans{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px;background:#10152a;display:flex;align-items:center;justify-content:center;color:var(--doux);font-size:.75rem}
    .mb-roman b{display:block;color:#fff;font:600 .88rem Georgia,serif;margin-top:6px;overflow-wrap:anywhere}
    .mb-roman small{display:block;color:var(--doux);font-size:.72rem}
    .mb-roman .etoiles{color:var(--or2);letter-spacing:1px}
    .mb-contacts{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}
    .mb-contacts a{flex:1;min-width:140px;text-align:center;text-decoration:none;padding:11px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font-weight:700;font-size:.84rem}
    .mb-contacts a.or{background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;border-color:var(--or2)}
  `;
  document.head.appendChild(style);

  const etat = { vue: { type: 'annuaire' }, q: '', suivis: new Set(), jeton: 0, occupe: false, minuteur: null };

  async function utilisateur() {
    const { data: { session } } = await sb.auth.getSession();
    return session ? session.user : null;
  }
  async function chargerSuivis(uid) {
    if (!uid) { etat.suivis = new Set(); return; }
    const { data } = await sb.from('reader_follows').select('followed_id').eq('follower_id', uid);
    etat.suivis = new Set((data || []).map(x => x.followed_id));
  }
  function note(texte, avecConnexion) {
    const el = $('#mb-note');
    if (!el) return;
    el.innerHTML = esc(texte) + (avecConnexion ? '<br><button class="btn-line" data-aller="espace" type="button">Se connecter / S\'inscrire</button>' : '');
    el.classList.add('visible');
    clearTimeout(etat.minuteur);
    if (!avecConnexion) etat.minuteur = setTimeout(() => el.classList.remove('visible'), 4500);
  }

  /* ---------- Annuaire ---------- */
  function carte(p, auteur, moi) {
    const av = urlMedia(p.avatar_path);
    const lieu = [p.city, p.country].filter(Boolean).join(', ');
    const suivi = etat.suivis.has(p.id);
    return `<div class="mb-item" data-mb-ouvrir="${esc(p.id)}">
      <div class="mb-av" style="${av ? `background-image:url('${esc(av)}')` : ''}">${av ? '' : esc((p.pseudonym || '?').charAt(0).toUpperCase())}</div>
      <div class="mb-txt"><b>${esc(p.pseudonym)}${auteur ? '<span class="mb-aut">✍️ AUTEUR</span>' : ''}</b><small>${esc(handle(p.pseudonym))}${lieu ? ' · ' + esc(lieu) : ''}</small>${p.bio ? `<small>${esc(p.bio)}</small>` : ''}</div>
      ${moi && moi.id === p.id ? '' : `<button class="mb-suivre ${suivi ? 'suivi' : ''}" data-mb-suivre="${esc(p.id)}">${suivi ? 'Abonné' : 'Suivre'}</button>`}</div>`;
  }

  async function chargerListe() {
    const jeton = ++etat.jeton;
    const boite = $('#mb-liste');
    if (!boite) return;
    const moi = await utilisateur();
    await chargerSuivis(moi && moi.id);
    let req = sb.from('reader_profiles').select('id,pseudonym,bio,avatar_path,country,city,created_at').order('created_at', { ascending: false }).limit(60);
    if (etat.q) req = req.ilike('pseudonym', '%' + etat.q.replace(/[\\%_]/g, m => '\\' + m) + '%');
    const [{ data, error }, aut] = await Promise.all([req, sb.from('auteurs_benoli').select('user_id')]);
    if (jeton !== etat.jeton) return;
    if (error) { boite.innerHTML = '<p class="doux">Impossible de charger les membres : ' + esc(error.message) + '</p>'; return; }
    const auteurs = new Set((aut.data || []).map(x => x.user_id));
    const listeAuteurs = (data || []).filter(p => auteurs.has(p.id));
    const autres = (data || []).filter(p => !auteurs.has(p.id));
    if (!data || !data.length) {
      boite.innerHTML = '<p class="doux">' + (etat.q ? 'Aucun membre ne correspond à cette recherche.' : moi ? 'Aucun membre à afficher pour l\'instant.' : 'Aucun profil public pour l\'instant. Connecte-toi pour voir les membres.') + '</p>';
      return;
    }
    boite.innerHTML = (listeAuteurs.length ? '<div class="titre">✍️ Auteurs à suivre</div>' + listeAuteurs.map(p => carte(p, true, moi)).join('') : '')
      + (autres.length ? '<div class="titre">👥 Membres</div>' + autres.map(p => carte(p, false, moi)).join('') : '');
  }

  function rendreAnnuaire() {
    zone.innerHTML = `<div class="mb"><h2>Membres</h2>
      <p class="doux">Découvre les lecteurs et les auteurs de Benoli Littéraire, et suis ceux qui t'inspirent.</p>
      <p id="mb-note" class="mb-note" role="status"></p>
      <input id="mb-recherche" class="mb-recherche" type="search" placeholder="Rechercher un membre…" value="${esc(etat.q)}" autocomplete="off">
      <div id="mb-liste"><p class="doux">Chargement…</p></div></div>`;
    chargerListe();
  }

  /* ---------- Profil d'un membre ou d'un auteur ---------- */
  async function chargerProfil(id) {
    const moi = await utilisateur();
    const { data: p } = await sb.from('reader_profiles').select('*').eq('id', id).maybeSingle();
    if (!p) return { p: null, moi };
    const { data: aut } = await sb.from('auteurs_benoli').select('user_id,boutique_url,whatsapp').eq('user_id', id).maybeSingle();
    let stats = null;
    if (moi) {
      const [a, b, c] = await Promise.all([
        sb.from('reader_follows').select('*', { count: 'exact', head: true }).eq('followed_id', id),
        sb.from('reader_follows').select('*', { count: 'exact', head: true }).eq('follower_id', id),
        sb.from('reader_stories').select('id', { count: 'exact', head: true }).eq('author_id', id).eq('moderation_status', 'approved')
      ]);
      stats = { abonnes: a.count || 0, abonnements: b.count || 0, publications: c.count || 0 };
    }
    // Profil auteur : ses romans publiés et leurs notes
    let romans = [], notes = {};
    if (aut) {
      const r = await sb.from('benoli_romans').select('id,titre,sous_titre,prix,couverture_url').eq('auteur_id', id).eq('publie', true).order('ordre', { ascending: true });
      romans = r.data || [];
      if (romans.length) {
        const n = await sb.from('roman_avis').select('roman_id,note').eq('statut', 'approved').in('roman_id', romans.map(x => x.id));
        (n.data || []).forEach(x => { (notes[x.roman_id] = notes[x.roman_id] || []).push(x.note); });
      }
    }
    await chargerSuivis(moi && moi.id);
    return { p, auteur: !!aut, contacts: aut, romans, notes, stats, moi };
  }

  function blocAuteur(r) {
    const toutes = [].concat(...Object.values(r.notes));
    const moy = toutes.length ? toutes.reduce((s, x) => s + x, 0) / toutes.length : 0;
    const wa = r.contacts && r.contacts.whatsapp, boutique = r.contacts && r.contacts.boutique_url;
    return {
      stats: `<div class="pf-stats"><div><b>${r.stats ? r.stats.abonnes : '—'}</b><span>Abonnés</span></div><div><b>${r.romans.length}</b><span>Romans</span></div><div><b>${toutes.length ? moy.toFixed(1).replace('.', ',') : '—'}</b><span>Note moyenne</span></div></div>`,
      corps: `<div class="titre">📚 Romans (${r.romans.length})</div>
        ${r.romans.length ? `<div class="mb-romans">${r.romans.map(x => {
          const n = r.notes[x.id] || [], m = n.length ? n.reduce((s, y) => s + y, 0) / n.length : 0;
          return `<div class="mb-roman" data-fiche="${esc(x.id)}">${x.couverture_url ? `<img src="${esc(x.couverture_url)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">` : '<div class="mb-sans">Sans couverture</div>'}
            <b>${esc(x.titre)}</b><small>${n.length ? `<span class="etoiles">${etoiles(Math.round(m))}</span> ${m.toFixed(1).replace('.', ',')} (${n.length})` : 'Pas encore d\'avis'}</small><small>${esc(x.prix)} FCFA</small></div>`;
        }).join('')}</div>` : '<p class="doux">Aucun roman publié pour le moment.</p>'}
        ${(boutique || wa) ? `<div class="mb-contacts">${boutique ? `<a class="or" href="${esc(boutique)}" target="_blank" rel="noopener">🛒 La boutique</a>` : ''}${wa ? `<a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener">💬 WhatsApp</a>` : ''}</div>` : ''}`
    };
  }

  async function rendreProfil(id) {
    const jeton = ++etat.jeton;
    zone.innerHTML = '<div class="mb"><button class="mb-retour" data-mb-retour="1">← Membres</button><p class="doux">Chargement du profil…</p></div>';
    const r = await chargerProfil(id);
    if (jeton !== etat.jeton) return;
    if (!r.p) {
      zone.innerHTML = '<div class="mb"><button class="mb-retour" data-mb-retour="1">← Membres</button><p class="doux">Ce profil n\'existe pas ou n\'est pas visible.</p></div>';
      return;
    }
    const { p, auteur, stats, moi } = r;
    const cover = urlMedia(p.cover_path), avatar = urlMedia(p.avatar_path);
    const lieu = [p.city, p.country].filter(Boolean).join(', ');
    const suivi = etat.suivis.has(p.id);
    const moimeme = moi && moi.id === p.id;
    const bloc = auteur ? blocAuteur(r) : null;
    const statsHtml = bloc ? bloc.stats
      : stats ? `<div class="pf-stats"><div><b>${stats.abonnes}</b><span>Abonnés</span></div><div><b>${stats.abonnements}</b><span>Abonnements</span></div><div><b>${stats.publications}</b><span>Publications</span></div></div>`
      : '<p class="doux">Connecte-toi pour voir les abonnés et suivre ce membre.</p>';
    zone.innerHTML = `<div class="mb"><button class="mb-retour" data-mb-retour="1">← Membres</button>
      <div class="pf"><div class="pf-couv" style="${cover ? `background-image:url('${esc(cover)}')` : ''}"></div>
      <div class="pf-tete"><div class="pf-avatar" style="${avatar ? `background-image:url('${esc(avatar)}')` : ''}">${avatar ? '' : esc((p.pseudonym || '?').charAt(0).toUpperCase())}</div>
        <div class="pf-id"><h2>${esc(p.pseudonym)}</h2><div class="pf-handle">${esc(handle(p.pseudonym))}</div><span class="pf-role">${auteur ? '✍️ Auteur' : 'Membre'}</span></div></div>
      ${p.bio ? `<p class="pf-bio">${esc(p.bio)}</p>` : ''}
      <div class="pf-meta">${lieu ? '📍 ' + esc(lieu) + ' · ' : ''}📅 Membre depuis ${esc(moisAnnee(p.created_at))}</div>
      ${statsHtml}
      <p id="mb-note" class="mb-note" role="status"></p>
      <div class="pf-actions">${moimeme ? '<button class="or" data-mb-editer="1">Modifier mon profil</button>' : `<button class="or ${suivi ? 'suivi' : ''}" data-mb-suivre="${esc(p.id)}">${suivi ? 'Abonné ✓' : 'Suivre'}</button>`}<button data-mb-partager="1">Partager</button></div>
      ${bloc ? bloc.corps : ''}</div></div>`;
  }

  function rendre() {
    if (etat.vue.type === 'profil') rendreProfil(etat.vue.id); else rendreAnnuaire();
  }

  async function basculerSuivi(id) {
    const moi = await utilisateur();
    if (!moi) return note('Connecte-toi pour suivre ce membre.', true);
    if (moi.id === id || etat.occupe) return;
    etat.occupe = true;
    try {
      const suit = etat.suivis.has(id);
      const res = suit
        ? await sb.from('reader_follows').delete().match({ follower_id: moi.id, followed_id: id })
        : await sb.from('reader_follows').insert({ follower_id: moi.id, followed_id: id });
      if (res.error) throw res.error;
      if (suit) etat.suivis.delete(id); else etat.suivis.add(id);
      if (etat.vue.type === 'profil') rendreProfil(id);
      else document.querySelectorAll('#v-membres [data-mb-suivre]').forEach(b => {
        const s = etat.suivis.has(b.dataset.mbSuivre);
        b.textContent = s ? 'Abonné' : 'Suivre';
        b.classList.toggle('suivi', s);
      });
    } catch (e) {
      note('Action impossible : ' + (e.message || 'réessaie dans un instant.'));
    } finally { etat.occupe = false; }
  }

  /* ---------- Événements ---------- */
  zone.addEventListener('click', async e => {
    const suivre = e.target.closest('[data-mb-suivre]');
    if (suivre) { basculerSuivi(suivre.dataset.mbSuivre); return; }
    if (e.target.closest('[data-mb-retour]')) { etat.vue = { type: 'annuaire' }; rendre(); return; }
    if (e.target.closest('[data-mb-editer]')) { aller('espace'); return; }
    if (e.target.closest('[data-mb-partager]')) {
      const texte = 'Découvre Benoli Littéraire : des histoires, des émotions, un univers.';
      const lien = location.origin + location.pathname;
      try {
        if (navigator.share) await navigator.share({ title: 'Benoli Littéraire', text: texte, url: lien });
        else window.open('https://wa.me/?text=' + encodeURIComponent(texte + '\n' + lien), '_blank', 'noopener');
      } catch (err) { /* partage annulé */ }
      return;
    }
    const ouvrirCarte = e.target.closest('[data-mb-ouvrir]');
    if (ouvrirCarte) { etat.vue = { type: 'profil', id: ouvrirCarte.dataset.mbOuvrir }; rendre(); window.scrollTo(0, 0); }
  });
  zone.addEventListener('input', e => {
    if (e.target.id !== 'mb-recherche') return;
    clearTimeout(etat.minuteurRecherche);
    etat.minuteurRecherche = setTimeout(() => { etat.q = e.target.value.trim(); chargerListe(); }, 350);
  });

  // Navigation : le menu « Membres » affiche toujours l'annuaire ; ouvrir() affiche un profil précis
  let ouverture = false;
  const allerAvant = aller;
  aller = function (vue) {
    allerAvant(vue);
    if (vue === 'membres') {
      if (!ouverture) etat.vue = { type: 'annuaire' };
      ouverture = false;
      rendre();
    }
  };

  window.MembresBenoli = {
    ouvrir(id) { etat.vue = { type: 'profil', id }; ouverture = true; aller('membres'); }
  };
})();
