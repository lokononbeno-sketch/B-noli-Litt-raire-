// Avis des lecteurs sur les romans : note en étoiles, avis écrit, réponses, modération
// Ajoute une section « Avis des lecteurs » dans la fiche de chaque roman,
// et un panneau « Modération » (menu) visible uniquement par les administrateurs.
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const etoiles = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const ETATS = { pending: '⏳ En attente de validation', approved: '✅ Publié', rejected: '❌ Refusé' };

  const style = document.createElement('style');
  style.textContent = `
    .av{margin-top:18px;padding-top:14px;border-top:1px solid var(--trait)}
    .av h3{margin:0 0 6px;font:700 1.1rem Georgia,serif;color:var(--or2)}
    .av .doux{color:var(--doux);font-size:.84rem;line-height:1.5}
    .av-moy{display:flex;align-items:center;gap:8px;margin:4px 0 12px;color:#fff}
    .av-moy .etoiles,.av-carte .etoiles{color:var(--or2);letter-spacing:2px}
    .av-moy b{font:700 1.5rem Georgia,serif}
    .av-carte{padding:12px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:10px}
    .av-carte.moi{border-color:var(--or)}
    .av-entete{display:flex;justify-content:space-between;gap:8px;align-items:baseline;margin-bottom:6px}
    .av-entete b{color:#fff}
    .av-entete small{color:var(--doux);font-size:.72rem}
    .av-texte{white-space:pre-line;color:#e5e7ef;font-size:.9rem;line-height:1.55;margin:6px 0}
    .av-etat{font-size:.76rem;color:var(--or2);margin-bottom:6px}
    .av-reponse{margin:8px 0 0 12px;padding:8px 10px;border-left:2px solid var(--or);background:#10152a;border-radius:0 10px 10px 0;font-size:.84rem;color:#e5e7ef}
    .av-reponse b{color:#fff}
    .av-reponse small{display:block;color:var(--doux);font-size:.7rem}
    .av-btn{padding:7px 12px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.78rem;margin:6px 6px 0 0}
    .av-btn.or{background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;border-color:var(--or2);font-weight:700}
    .av form{display:grid;gap:10px;margin-top:8px}
    .av textarea{width:100%;min-height:90px;padding:12px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit;resize:vertical}
    .av-choix{display:flex;gap:4px}
    .av-choix button{background:none;border:0;font-size:2rem;line-height:1;color:var(--trait);cursor:pointer;padding:2px}
    .av-choix button.actif{color:var(--or2)}
    .av-msg{padding:9px;border-radius:10px;font-size:.84rem;margin:8px 0;display:none}
    .av-msg.ok{display:block;background:var(--vert2);border:1px solid var(--or);color:#fff}
    .av-msg.erreur{display:block;background:#4a1f2a;border:1px solid #a84457;color:#ffd3da}
    .mod{max-width:560px;margin:auto;padding-bottom:30px}
    .mod h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .mod .doux{color:var(--doux);font-size:.88rem;margin-bottom:12px}
    .mod .titre{margin:14px 0 8px;color:var(--or2);font:700 1rem Georgia,serif}
  `;
  document.head.appendChild(style);

  const etat = { romanId: null, jeton: 0, user: null, admin: false, occupe: false };

  async function utilisateur() {
    const { data: { session } } = await sb.auth.getSession();
    return session ? session.user : null;
  }
  async function pseudos(ids) {
    const map = {};
    ids = [...new Set(ids)];
    if (!ids.length) return map;
    const { data } = await sb.from('reader_profiles').select('id,pseudonym').in('id', ids);
    (data || []).forEach(p => { map[p.id] = p.pseudonym; });
    return map;
  }
  function msg(texte, type) {
    const el = $('#av-msg');
    if (el) { el.className = 'av-msg ' + type; el.textContent = texte; }
  }

  /* ================= Section « Avis » dans la fiche d'un roman ================= */
  function formulaireAvis(existant) {
    const note = existant ? existant.note : 0;
    return `<form id="av-form" data-av-edition="${existant ? esc(existant.id) : ''}" novalidate>
      <div class="av-choix" role="group" aria-label="Ta note">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-av-note="${n}" class="${n <= note ? 'actif' : ''}" aria-label="${n} sur 5">★</button>`).join('')}</div>
      <input type="hidden" id="av-note" value="${note}">
      <textarea id="av-texte" maxlength="1500" placeholder="Partage ton ressenti sur ce roman (10 caractères minimum)">${esc(existant ? existant.texte : '')}</textarea>
      <button class="av-btn or" type="submit">${existant ? 'Enregistrer mon avis' : 'Envoyer mon avis'}</button>${existant ? '<button class="av-btn" type="button" data-av-annuler="1">Annuler</button>' : ''}
      <p class="doux">Ton avis sera lu avant d'être publié.</p></form>`;
  }

  function carteAvis(a, noms, reponses, moi, editionId) {
    const rep = reponses.filter(r => r.avis_id === a.id && (r.statut === 'approved' || (moi && r.user_id === moi.id)));
    return `<div class="av-carte" data-avis="${esc(a.id)}">
      <div class="av-entete"><b>${esc(noms[a.user_id] || 'Lecteur')}</b><small>${esc(dateFr(a.created_at))}</small></div>
      <div class="etoiles">${etoiles(a.note)}</div><div class="av-texte">${esc(a.texte)}</div>
      ${rep.map(r => `<div class="av-reponse"><b>${esc(noms[r.user_id] || 'Lecteur')}</b><small>${esc(dateFr(r.created_at))}${r.statut !== 'approved' ? ' · ' + esc(ETATS[r.statut]) : ''}</small>${esc(r.texte)}</div>`).join('')}
      ${moi ? `<button class="av-btn" data-av-repondre="${esc(a.id)}">Répondre</button>` : ''}<div data-av-zone-reponse="${esc(a.id)}"></div></div>`;
  }

  async function chargerSection(romanId) {
    const jeton = ++etat.jeton;
    const boite = $('#av-contenu');
    if (!boite) return;
    const moi = await utilisateur();
    etat.user = moi;
    const [liste, notes] = await Promise.all([
      sb.from('roman_avis').select('id,user_id,note,texte,statut,created_at').eq('roman_id', romanId).order('created_at', { ascending: false }).limit(60),
      sb.from('roman_avis').select('note').eq('roman_id', romanId).eq('statut', 'approved').limit(2000)
    ]);
    if (jeton !== etat.jeton || !$('#av-contenu')) return;
    if (liste.error) { boite.innerHTML = '<p class="doux">Les avis sont indisponibles pour le moment.</p>'; return; }
    const avis = (liste.data || []).filter(a => a.statut === 'approved' || (moi && a.user_id === moi.id));
    const ids = avis.map(a => a.id);
    let reponses = [];
    if (ids.length) {
      const r = await sb.from('roman_reponses').select('id,avis_id,user_id,texte,statut,created_at').in('avis_id', ids).order('created_at', { ascending: true });
      reponses = (r.data || []).filter(x => x.statut === 'approved' || (moi && x.user_id === moi.id));
    }
    const noms = await pseudos(avis.map(a => a.user_id).concat(reponses.map(r => r.user_id)));
    if (jeton !== etat.jeton || !$('#av-contenu')) return;

    const n = (notes.data || []).length;
    const moyenne = n ? notes.data.reduce((s, x) => s + x.note, 0) / n : 0;
    const monAvis = moi ? avis.find(a => a.user_id === moi.id) : null;
    const autres = avis.filter(a => a.statut === 'approved' && !(moi && a.user_id === moi.id));

    let blocMoi;
    if (!moi) blocMoi = '<p class="doux">Connecte-toi pour donner ton avis et répondre aux lecteurs.</p><button class="av-btn or" data-aller="espace" type="button">Se connecter / S\'inscrire</button>';
    else if (!monAvis || etat.edition) blocMoi = formulaireAvis(etat.edition ? monAvis : null);
    else blocMoi = `<div class="av-carte moi" data-avis="${esc(monAvis.id)}"><div class="av-etat">Ton avis · ${esc(ETATS[monAvis.statut])}</div>
      <div class="etoiles">${etoiles(monAvis.note)}</div><div class="av-texte">${esc(monAvis.texte)}</div>
      ${reponses.filter(r => r.avis_id === monAvis.id).map(r => `<div class="av-reponse"><b>${esc(noms[r.user_id] || 'Lecteur')}</b><small>${esc(dateFr(r.created_at))}${r.statut !== 'approved' ? ' · ' + esc(ETATS[r.statut]) : ''}</small>${esc(r.texte)}</div>`).join('')}
      <button class="av-btn" data-av-modifier="1">Modifier</button><button class="av-btn" data-av-supprimer="${esc(monAvis.id)}">Supprimer</button></div>`;

    boite.innerHTML = `<div class="av-moy">${n ? `<b>${moyenne.toFixed(1).replace('.', ',')}</b><span class="etoiles">${etoiles(Math.round(moyenne))}</span><span class="doux">${n} avis</span>` : '<span class="doux">Aucun avis publié pour le moment. Sois le premier à donner le tien !</span>'}</div>
      <div id="av-moi">${blocMoi}</div><p id="av-msg" class="av-msg" role="status"></p>
      ${autres.map(a => carteAvis(a, noms, reponses, moi)).join('')}`;
    etat.avisCharges = avis;
  }

  function monterSection(id) {
    const fiche = $('#ficheContenu');
    if (!fiche) return;
    const ancienne = $('#avis-section');
    if (ancienne) ancienne.remove();
    const s = document.createElement('div');
    s.className = 'av';
    s.id = 'avis-section';
    s.innerHTML = '<h3>⭐ Avis des lecteurs</h3><div id="av-contenu"><p class="doux">Chargement des avis…</p></div>';
    fiche.appendChild(s);
    etat.romanId = id;
    etat.edition = false;
    chargerSection(id);
  }

  const ouvrirFicheAvant = ouvrirFiche;
  ouvrirFiche = function (id) {
    ouvrirFicheAvant(id);
    monterSection(id);
  };

  /* ---------- Actions sur les avis ---------- */
  document.addEventListener('click', async e => {
    const zone = e.target.closest('#avis-section');
    if (!zone) return;
    const etoile = e.target.closest('[data-av-note]');
    if (etoile) {
      const n = Number(etoile.dataset.avNote);
      $('#av-note').value = n;
      zone.querySelectorAll('[data-av-note]').forEach(b => b.classList.toggle('actif', Number(b.dataset.avNote) <= n));
      return;
    }
    if (e.target.closest('[data-av-modifier]')) { etat.edition = true; chargerSection(etat.romanId); return; }
    if (e.target.closest('[data-av-annuler]')) { etat.edition = false; chargerSection(etat.romanId); return; }
    const sup = e.target.closest('[data-av-supprimer]');
    if (sup) {
      if (!window.confirm('Supprimer ton avis ?')) return;
      const { error } = await sb.from('roman_avis').delete().eq('id', sup.dataset.avSupprimer);
      if (error) return msg('Suppression impossible : ' + error.message, 'erreur');
      chargerSection(etat.romanId);
      return;
    }
    const rep = e.target.closest('[data-av-repondre]');
    if (rep) {
      const cible = zone.querySelector(`[data-av-zone-reponse="${rep.dataset.avRepondre}"]`);
      if (!cible) return;
      if (cible.innerHTML) { cible.innerHTML = ''; return; }
      cible.innerHTML = `<form data-av-reponse-form="${esc(rep.dataset.avRepondre)}" novalidate><textarea maxlength="500" style="min-height:60px" placeholder="Ta réponse (500 caractères maximum)"></textarea><button class="av-btn or" type="submit">Envoyer la réponse</button></form>`;
    }
  });

  document.addEventListener('submit', async e => {
    const f = e.target;
    if (!f.closest || !f.closest('#avis-section')) return;
    e.preventDefault();
    if (etat.occupe) return;
    const moi = await utilisateur();
    if (!moi) return msg('Connecte-toi pour continuer.', 'erreur');
    etat.occupe = true;
    try {
      if (f.id === 'av-form') {
        const note = Number($('#av-note').value), texte = $('#av-texte').value.trim();
        if (!(note >= 1 && note <= 5)) return msg('Choisis une note en touchant les étoiles.', 'erreur');
        if (texte.length < 10) return msg('Ton avis est trop court (10 caractères minimum).', 'erreur');
        const edition = f.dataset.avEdition;
        const res = edition
          ? await sb.from('roman_avis').update({ note, texte, statut: 'pending', moderated_at: null, updated_at: new Date().toISOString() }).eq('id', edition)
          : await sb.from('roman_avis').insert({ roman_id: etat.romanId, user_id: moi.id, note, texte });
        if (res.error) return msg(/duplicate|unique/i.test(res.error.message) ? 'Tu as déjà donné ton avis sur ce roman.' : 'Envoi impossible : ' + res.error.message, 'erreur');
        etat.edition = false;
        await chargerSection(etat.romanId);
        msg('Merci ! Ton avis sera publié après validation.', 'ok');
      } else if (f.dataset.avReponseForm) {
        const texte = f.querySelector('textarea').value.trim();
        if (texte.length < 2) return msg('Ta réponse est trop courte.', 'erreur');
        const { error } = await sb.from('roman_reponses').insert({ avis_id: f.dataset.avReponseForm, user_id: moi.id, texte });
        if (error) return msg('Envoi impossible : ' + error.message, 'erreur');
        await chargerSection(etat.romanId);
        msg('Merci ! Ta réponse sera publiée après validation.', 'ok');
      }
    } finally { etat.occupe = false; }
  });

  /* ================= Panneau de modération (administrateurs) ================= */
  async function estAdmin() {
    const moi = await utilisateur();
    if (!moi) return false;
    const { data } = await sb.from('community_admins').select('user_id').eq('user_id', moi.id).maybeSingle();
    return !!data;
  }

  async function compterAttente() {
    const [a, r] = await Promise.all([
      sb.from('roman_avis').select('id', { count: 'exact', head: true }).eq('statut', 'pending'),
      sb.from('roman_reponses').select('id', { count: 'exact', head: true }).eq('statut', 'pending')
    ]);
    return (a.count || 0) + (r.count || 0);
  }

  async function majMenuModeration() {
    const admin = await estAdmin();
    etat.admin = admin;
    const menu = $('.menu-panneau');
    let lien = menu && menu.querySelector('a[data-aller="moderation"]');
    if (!admin) { if (lien) lien.remove(); return; }
    if (!$('#v-moderation')) {
      const s = document.createElement('section');
      s.className = 'vue';
      s.id = 'v-moderation';
      ($('#v-espace') || document.body).after(s);
      s.addEventListener('click', clicModeration);
    }
    if (menu && !lien) {
      lien = document.createElement('a');
      lien.dataset.aller = 'moderation';
      const cible = menu.querySelector('a[data-aller="membres"]') || menu.querySelector('a[data-aller="cercle"]');
      if (cible) cible.after(lien); else menu.appendChild(lien);
    }
    if (lien) { const n = await compterAttente(); lien.textContent = '🛡️ Modération' + (n ? ' (' + n + ')' : ''); }
  }

  async function rendreModeration() {
    const zone = $('#v-moderation');
    if (!zone || !etat.admin) return;
    zone.innerHTML = '<div class="mod"><h2>Modération</h2><p class="doux">Chargement…</p></div>';
    const [a, r] = await Promise.all([
      sb.from('roman_avis').select('id,roman_id,user_id,note,texte,created_at').eq('statut', 'pending').order('created_at', { ascending: true }).limit(50),
      sb.from('roman_reponses').select('id,avis_id,user_id,texte,created_at').eq('statut', 'pending').order('created_at', { ascending: true }).limit(50)
    ]);
    const avis = a.data || [], reps = r.data || [];
    const noms = await pseudos(avis.map(x => x.user_id).concat(reps.map(x => x.user_id)));
    const titre = id => { const x = ROMANS.find(y => y.id === id); return x ? x.titre : id; };
    // Pour une réponse, retrouver l'avis et le roman concernés
    let parents = {};
    if (reps.length) {
      const p = await sb.from('roman_avis').select('id,roman_id,texte').in('id', reps.map(x => x.avis_id));
      (p.data || []).forEach(x => { parents[x.id] = x; });
    }
    const boutons = (type, id) => `<button class="av-btn or" data-mod-type="${type}" data-mod-id="${esc(id)}" data-mod-decision="approved">Approuver</button><button class="av-btn" data-mod-type="${type}" data-mod-id="${esc(id)}" data-mod-decision="rejected">Refuser</button>`;
    zone.innerHTML = `<div class="mod"><h2>Modération</h2><p class="doux">Avis et réponses en attente de validation. Les histoires du Cercle se modèrent dans la page Le Cercle.</p>
      <div class="titre">⭐ Avis (${avis.length})</div>
      ${avis.length ? avis.map(x => `<div class="av-carte"><div class="av-entete"><b>${esc(noms[x.user_id] || 'Lecteur')} sur « ${esc(titre(x.roman_id))} »</b><small>${esc(dateFr(x.created_at))}</small></div><div class="etoiles">${etoiles(x.note)}</div><div class="av-texte">${esc(x.texte)}</div>${boutons('avis', x.id)}</div>`).join('') : '<p class="doux">Aucun avis en attente.</p>'}
      <div class="titre">💬 Réponses (${reps.length})</div>
      ${reps.length ? reps.map(x => { const p = parents[x.avis_id]; return `<div class="av-carte"><div class="av-entete"><b>${esc(noms[x.user_id] || 'Lecteur')}${p ? ' · ' + esc(titre(p.roman_id)) : ''}</b><small>${esc(dateFr(x.created_at))}</small></div>${p ? `<div class="doux">En réponse à : ${esc(p.texte.slice(0, 120))}${p.texte.length > 120 ? '…' : ''}</div>` : ''}<div class="av-texte">${esc(x.texte)}</div>${boutons('reponse', x.id)}</div>`; }).join('') : '<p class="doux">Aucune réponse en attente.</p>'}</div>`;
  }

  async function clicModeration(e) {
    const b = e.target.closest('[data-mod-id]');
    if (!b || etat.occupe) return;
    etat.occupe = true;
    b.disabled = true;
    try {
      const table = b.dataset.modType === 'avis' ? 'roman_avis' : 'roman_reponses';
      const { error } = await sb.from(table).update({ statut: b.dataset.modDecision, moderated_at: new Date().toISOString() }).eq('id', b.dataset.modId);
      if (error) { b.disabled = false; alert('Modération impossible : ' + error.message); return; }
      await rendreModeration();
      majMenuModeration();
    } finally { etat.occupe = false; }
  }

  const allerAvant = aller;
  aller = function (vue) {
    allerAvant(vue);
    if (vue === 'moderation') rendreModeration();
  };

  sb.auth.onAuthStateChange(evt => {
    if (evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') setTimeout(majMenuModeration, 0);
  });
  majMenuModeration();
})();
