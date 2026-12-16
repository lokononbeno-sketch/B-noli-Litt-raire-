// Benoli Littéraire : alertes de sortie, suivi anonyme des visites et vue « Statistiques & alertes » (administrateur)
// - Formulaire « Ne rate aucune sortie » sur l'accueil (WhatsApp et/ou e-mail)
// - Suivi sans donnée personnelle : visite, fiche ouverte, extrait lu, clic sur « Acheter »
// - Vue réservée à l'administrateur : chiffres, romans les plus consultés, liste des abonnés et envoi des alertes
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FUSEAU = 'Africa/Porto-Novo';
  const jourLocal = d => d.toLocaleDateString('sv-SE', { timeZone: FUSEAU });
  const lienSite = () => location.origin + location.pathname;
  const CLE_VISITEUR = 'benoli:visiteur';
  const CLE_VISITE = 'benoli:derniere-visite';
  const CLE_SANS_SUIVI = 'benoli:sans-suivi';
  const CLE_INSCRIT = 'benoli:alerte-inscrit';

  const style = document.createElement('style');
  style.textContent = `
    #alerte-sortie{margin-top:16px;padding:16px;border:1px solid var(--trait);border-radius:18px;background:rgba(8,12,29,.82);text-align:center}
    #alerte-sortie h3{margin:0 0 6px;font:700 1.1rem Georgia,serif;color:var(--or2)}
    #alerte-sortie p{margin:0 0 10px;color:#e5e7ef;font-size:.88rem;line-height:1.5}
    #alerte-sortie input{width:100%;box-sizing:border-box;padding:12px;margin-bottom:8px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit}
    #alerte-sortie .al-piege{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}
    #alerte-sortie small{display:block;margin-top:8px;color:var(--doux);font-size:.72rem;line-height:1.45}
    .al-statut{display:none;margin:8px 0 0;padding:9px 11px;border-radius:10px;font-size:.84rem}
    .al-statut.ok{display:block;background:var(--vert2);border:1px solid var(--or);color:#fff}
    .al-statut.erreur{display:block;background:#4a1f2a;border:1px solid #a84457;color:#ffd3da}
    .sa{max-width:560px;margin:auto;padding-bottom:30px}
    .sa h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .sa h3{margin:18px 0 8px;color:var(--or2);font:700 1.05rem Georgia,serif}
    .sa-doux{color:var(--doux);font-size:.88rem;line-height:1.5;margin:0 0 10px}
    .sa-btn{display:inline-block;padding:9px 13px;margin:4px 6px 0 0;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font:inherit;font-size:.82rem}
    .sa-btn.actif{background:var(--vert2);border-color:var(--or);color:#fff}
    .sa-cartes{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:12px 0}
    .sa-cartes div{background:var(--carte);border:1px solid var(--trait);border-radius:12px;padding:12px;text-align:center}
    .sa-cartes b{display:block;font:700 1.6rem Georgia,serif;color:var(--or2)}
    .sa-cartes span{font-size:.74rem;color:var(--doux)}
    .sa-graph{display:flex;align-items:flex-end;gap:2px;height:90px;padding:8px;border:1px solid var(--trait);border-radius:12px;background:var(--carte)}
    .sa-barre{flex:1;height:100%;display:flex;align-items:flex-end}
    .sa-barre i{display:block;width:100%;min-height:2px;background:linear-gradient(0deg,var(--or),var(--or2));border-radius:3px 3px 0 0}
    .sa-axe{display:flex;justify-content:space-between;color:var(--doux);font-size:.7rem;margin-top:4px}
    .sa-ligne{padding:10px 12px;border:1px solid var(--trait);border-radius:12px;background:var(--carte);margin-bottom:8px}
    .sa-ligne b{display:block;color:#fff;font-size:.9rem}
    .sa-ligne span{display:block;color:var(--doux);font-size:.78rem;margin-top:3px}
    .sa-abo{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:9px 12px;border:1px solid var(--trait);border-radius:12px;background:var(--carte);margin-bottom:6px;font-size:.84rem}
    .sa-abo.envoye{opacity:.5}
    .sa-abo small{display:block;color:var(--doux);font-size:.7rem}
    .sa-abo .sa-btn{margin:0}
    .sa textarea,.sa select{width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit;margin-bottom:8px}
    .sa textarea{min-height:120px;resize:vertical}
    .sa-note{color:var(--doux);font-size:.74rem;line-height:1.5;margin-top:8px}
  `;
  document.head.appendChild(style);

  /* ================= Suivi anonyme ================= */
  let visiteurMemoire = null;
  function idVisiteur() {
    try {
      let v = localStorage.getItem(CLE_VISITEUR);
      if (!v || v.length < 8) {
        v = (window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)).replace(/-/g, '');
        localStorage.setItem(CLE_VISITEUR, v);
      }
      return v;
    } catch (e) {
      if (!visiteurMemoire) visiteurMemoire = Date.now().toString(36) + Math.random().toString(36).slice(2);
      return visiteurMemoire;
    }
  }
  const sansSuivi = () => {
    try { return localStorage.getItem(CLE_SANS_SUIVI) === '1'; } catch (e) { return false; }
  };
  async function trace(type, romanId) {
    if (sansSuivi() || etat.admin) return;
    try { await sb.from('benoli_evenements').insert({ type, roman_id: romanId || null, visiteur: idVisiteur() }); }
    catch (e) { /* le suivi ne doit jamais gêner le site */ }
  }
  let visiteFaite = false;
  function visite() {
    if (visiteFaite) return;
    visiteFaite = true;
    const jour = jourLocal(new Date());
    try {
      if (localStorage.getItem(CLE_VISITE) === jour) return;
      localStorage.setItem(CLE_VISITE, jour);
    } catch (e) { /* sans stockage : une visite par chargement */ }
    trace('visite', null);
  }

  let romanOuvert = null;
  const ouvrirFicheAvant = ouvrirFiche;
  ouvrirFiche = function (id) {
    ouvrirFicheAvant(id);
    if (typeof ROMANS !== 'undefined' && ROMANS.some(r => r.id === id)) {
      romanOuvert = id;
      trace('fiche', id);
    }
  };
  document.addEventListener('click', e => {
    if (!romanOuvert) return;
    const achat = e.target.closest('#ficheContenu a.btn-or');
    if (achat && /^\s*acheter/i.test(achat.textContent)) { trace('achat', romanOuvert); return; }
    const extrait = e.target.closest('#ficheContenu .actions button');
    if (extrait && /lire l.extrait/i.test(extrait.textContent)) trace('extrait', romanOuvert);
  });

  /* ================= Administrateur ================= */
  const etat = { admin: false, periode: 30 };

  async function verifierAdmin() {
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { etat.admin = false; return; }
      const { data } = await sb.from('benoli_admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
      etat.admin = !!data;
      if (etat.admin) { try { localStorage.setItem(CLE_SANS_SUIVI, '1'); } catch (e) { /* ignoré */ } }
    } catch (e) { etat.admin = false; }
  }

  function majMenu() {
    let lien = document.querySelector('.menu-panneau a[data-aller="stats"]');
    if (!etat.admin) { if (lien) lien.remove(); return; }
    if (lien) return;
    const faq = document.querySelector('.menu-panneau a[data-aller="faq"]');
    if (!faq) return;
    lien = document.createElement('a');
    lien.dataset.aller = 'stats';
    lien.textContent = '📊 Statistiques & alertes';
    faq.before(lien);
  }

  if (!$('#v-stats')) {
    const s = document.createElement('section');
    s.className = 'vue';
    s.id = 'v-stats';
    const apres = $('#v-espace') || $('#v-faq');
    if (apres) apres.after(s); else document.body.appendChild(s);
  }
  const allerAvant = aller;
  aller = function (vue) {
    allerAvant(vue);
    if (vue === 'stats') rendreStats();
  };

  const jourCourt = j => { const p = String(j).split('-'); return p.length === 3 ? p[2] + '/' + p[1] : j; };
  const formatNb = n => Number(n || 0).toLocaleString('fr-FR');

  function graphique(parJour) {
    const n = Math.min(etat.periode, 30);
    const map = {};
    (parJour || []).forEach(p => { map[p.jour] = p.visiteurs; });
    const jours = [];
    for (let i = n - 1; i >= 0; i--) jours.push(jourLocal(new Date(Date.now() - i * 86400000)));
    const max = Math.max(1, ...jours.map(j => map[j] || 0));
    return `<div class="sa-graph" role="img" aria-label="Visiteurs par jour">${jours.map(j => `<div class="sa-barre" title="${esc(jourCourt(j))} : ${map[j] || 0}"><i style="height:${Math.round((map[j] || 0) / max * 100)}%"></i></div>`).join('')}</div>
      <div class="sa-axe"><span>${esc(jourCourt(jours[0]))}</span><span>${esc(jourCourt(jours[jours.length - 1]))}</span></div>`;
  }

  function messageDefaut(id) {
    const r = (typeof ROMANS !== 'undefined') ? ROMANS.find(x => x.id === id) : null;
    if (!r) return 'Du nouveau sur Benoli Littéraire ! Découvre-le ici : ' + lienSite();
    return '📚 Nouveau sur Benoli Littéraire : « ' + r.titre + ' »\n' + (r.sousTitre ? '« ' + r.sousTitre + ' »\n' : '') + '\nDécouvre-le ici : ' + lienSite();
  }

  async function rendreStats() {
    const zone = $('#v-stats');
    if (!zone) return;
    if (!etat.admin) { await verifierAdmin(); majMenu(); }
    if (!etat.admin) {
      zone.innerHTML = '<div class="sa"><h2>Statistiques &amp; alertes</h2><p class="sa-doux">Cette page est réservée à l’administrateur du site. Connecte-toi avec ton compte administrateur.</p></div>';
      return;
    }
    zone.innerHTML = '<div class="sa"><h2>Statistiques &amp; alertes</h2><p class="sa-doux">Chargement…</p></div>';
    const [st, ab] = await Promise.all([
      sb.rpc('benoli_stats', { jours: etat.periode }),
      sb.from('benoli_abonnes').select('id,email,whatsapp,created_at').order('created_at', { ascending: false }).limit(500)
    ]);
    if (st.error || !st.data) {
      zone.innerHTML = '<div class="sa"><h2>Statistiques &amp; alertes</h2><p class="sa-doux">Impossible de charger les statistiques : ' + esc(st.error ? st.error.message : 'réponse vide') + '</p></div>';
      return;
    }
    const d = st.data;
    const abonnes = ab.data || [];
    const romans = d.romans || [];
    const wa = abonnes.filter(a => a.whatsapp);
    const mails = abonnes.filter(a => a.email);
    zone.innerHTML = `<div class="sa"><h2>Statistiques &amp; alertes</h2>
      <p class="sa-doux">Ce que font les visiteurs de ton site. Tes propres visites ne sont pas comptées.</p>
      <div>${[7, 30, 90].map(p => `<button class="sa-btn ${p === etat.periode ? 'actif' : ''}" data-periode="${p}">${p} jours</button>`).join('')}</div>
      <div class="sa-cartes">
        <div><b>${formatNb(d.visiteurs)}</b><span>Visiteurs différents</span></div>
        <div><b>${formatNb(d.visites)}</b><span>Visites</span></div>
        <div><b>${formatNb(d.abonnes)}</b><span>Abonnés aux alertes</span></div>
        <div><b>+${formatNb(d.nouveaux_abonnes)}</b><span>Nouveaux abonnés (${etat.periode} j)</span></div>
      </div>
      <h3>Visiteurs par jour</h3>${graphique(d.par_jour)}
      <h3>Romans les plus consultés</h3>
      ${romans.length ? romans.map(r => `<div class="sa-ligne"><b>${esc(r.titre)}</b><span>👁 ${formatNb(r.fiches)} fiches ouvertes · 📖 ${formatNb(r.extraits)} extraits lus · 🛒 ${formatNb(r.achats)} clics sur « Acheter »${r.fiches ? ' (' + Math.round(r.achats / r.fiches * 100) + ' %)' : ''}</span></div>`).join('') : '<p class="sa-doux">Aucun roman publié.</p>'}
      <p class="sa-note">Un clic sur « Acheter » ouvre Chariow : ce n’est pas une vente. Les paiements réels se consultent dans Chariow.</p>
      <h3>📣 Prévenir les abonnés d’une sortie</h3>
      <select id="sa-roman"><option value="">— Choisir un roman —</option>${(typeof ROMANS !== 'undefined' ? ROMANS : []).map(r => `<option value="${esc(r.id)}">${esc(r.titre)}</option>`).join('')}</select>
      <textarea id="sa-msg" aria-label="Message d’alerte">${esc(messageDefaut(''))}</textarea>
      <div><button class="sa-btn" data-copier="msg">📋 Copier le message</button><button class="sa-btn" data-copier="wa">📋 Copier les numéros WhatsApp (${wa.length})</button><button class="sa-btn" data-copier="mails">📋 Copier les e-mails (${mails.length})</button><button class="sa-btn" data-mailto="1">✉️ Ouvrir ma messagerie</button></div>
      <p class="sa-note">Pour WhatsApp, touche « Envoyer » à côté de chaque abonné : WhatsApp s’ouvre avec le message prêt. Pour les e-mails, copie la liste et colle-la dans le champ « Cci » de ta messagerie. Un envoi entièrement automatique demande un service payant : dis-le-moi si tu veux l’ajouter plus tard.</p>
      <h3>Abonnés (${abonnes.length})</h3>
      ${ab.error ? '<p class="sa-doux">Liste indisponible : ' + esc(ab.error.message) + '</p>' : ''}
      ${abonnes.length ? abonnes.map(a => `<div class="sa-abo" data-abo="${esc(a.id)}"><div>${a.whatsapp ? '📱 +' + esc(a.whatsapp) : ''}${a.whatsapp && a.email ? '<br>' : ''}${a.email ? '✉️ ' + esc(a.email) : ''}<small>${esc(new Date(a.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }))}</small></div>
        <div>${a.whatsapp ? `<button class="sa-btn actif" data-wa="${esc(a.whatsapp)}">Envoyer</button> ` : ''}<button class="sa-btn" data-sup="${esc(a.id)}" aria-label="Retirer">✕</button></div></div>`).join('') : '<p class="sa-doux">Personne ne s’est encore abonné. Le formulaire est sur l’accueil.</p>'}
      </div>`;
    zone._abonnes = abonnes;
  }

  const zoneStats = $('#v-stats');
  zoneStats.addEventListener('change', e => {
    if (e.target.id === 'sa-roman') $('#sa-msg').value = messageDefaut(e.target.value);
  });
  zoneStats.addEventListener('click', async e => {
    const per = e.target.closest('[data-periode]');
    if (per) { etat.periode = Number(per.dataset.periode) || 30; rendreStats(); return; }
    const cop = e.target.closest('[data-copier]');
    if (cop) {
      const ab = zoneStats._abonnes || [];
      const type = cop.dataset.copier;
      const texte = type === 'msg' ? $('#sa-msg').value
        : type === 'wa' ? ab.filter(a => a.whatsapp).map(a => '+' + a.whatsapp).join('\n')
        : ab.filter(a => a.email).map(a => a.email).join(', ');
      const avant = cop.textContent;
      try { await navigator.clipboard.writeText(texte); cop.textContent = '✅ Copié'; }
      catch (err) { cop.textContent = 'Copie impossible'; }
      setTimeout(() => { cop.textContent = avant; }, 1800);
      return;
    }
    if (e.target.closest('[data-mailto]')) {
      const msg = $('#sa-msg').value;
      location.href = 'mailto:?subject=' + encodeURIComponent('Du nouveau sur Benoli Littéraire') + '&body=' + encodeURIComponent(msg);
      return;
    }
    const w = e.target.closest('[data-wa]');
    if (w) {
      window.open('https://wa.me/' + encodeURIComponent(w.dataset.wa) + '?text=' + encodeURIComponent($('#sa-msg').value), '_blank', 'noopener');
      const ligne = w.closest('.sa-abo');
      if (ligne) ligne.classList.add('envoye');
      return;
    }
    const sup = e.target.closest('[data-sup]');
    if (sup) {
      if (!confirm('Retirer ce contact de la liste des alertes ?')) return;
      const { error } = await sb.from('benoli_abonnes').delete().eq('id', sup.dataset.sup);
      if (error) { alert('Suppression impossible : ' + error.message); return; }
      rendreStats();
    }
  });

  /* ================= Formulaire d'alerte (accueil) ================= */
  function normaliserWhatsapp(brut) {
    let n = String(brut || '').replace(/\D/g, '');
    if (!n) return '';
    if (n.startsWith('00')) n = n.slice(2);
    if (n.length === 8) n = '22901' + n;                        // ancien format béninois à 8 chiffres
    else if (n.length === 10 && n.startsWith('01')) n = '229' + n;
    else if (n.length === 11 && n.startsWith('229')) n = '22901' + n.slice(3);
    return /^[0-9]{8,15}$/.test(n) ? n : '';
  }
  const emailValide = m => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m) && m.length <= 160;

  const heros = $('#v-accueil .heros');
  if (heros && !$('#alerte-sortie')) {
    const bloc = document.createElement('div');
    bloc.id = 'alerte-sortie';
    let dejaInscrit = false;
    try { dejaInscrit = localStorage.getItem(CLE_INSCRIT) === '1'; } catch (e) { /* ignoré */ }
    bloc.innerHTML = dejaInscrit
      ? '<h3>🔔 Alertes de sortie</h3><p>Tu es inscrit(e) : tu seras prévenu(e) des prochaines sorties. ✅</p>'
      : `<h3>🔔 Ne rate aucune sortie</h3>
        <p>Laisse ton WhatsApp ou ton e-mail : tu seras prévenu(e) à chaque nouveau roman ou nouveau chapitre.</p>
        <form id="form-alerte" novalidate>
          <input id="al-wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="WhatsApp (ex : +229 01 23 45 67 89)" aria-label="Numéro WhatsApp">
          <input id="al-mail" type="email" autocomplete="email" placeholder="ou ton e-mail" aria-label="Adresse e-mail">
          <input id="al-piege" class="al-piege" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button class="btn-or" type="submit" style="width:100%;margin:4px 0 0">Me prévenir</button>
        </form>
        <p class="al-statut" id="al-statut"></p>
        <small>Ton contact sert uniquement à t’avertir des sorties. Écris à l’auteur pour être retiré à tout moment.</small>`;
    heros.after(bloc);

    const form = $('#form-alerte');
    if (form) {
      const statut = (texte, type) => { const el = $('#al-statut'); el.className = 'al-statut ' + type; el.textContent = texte; };
      const termine = () => {
        try { localStorage.setItem(CLE_INSCRIT, '1'); } catch (e) { /* ignoré */ }
        bloc.innerHTML = '<h3>🔔 Merci !</h3><p>Tu seras prévenu(e) des prochaines sorties. ✅</p>';
      };
      const inscrire = async champs => {
        const { error } = await sb.from('benoli_abonnes').insert(champs);
        return error && error.code !== '23505' ? error : null;   // déjà inscrit : ce n'est pas une erreur pour le lecteur
      };
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if ($('#al-piege').value) { termine(); return; }          // piège anti-robots
        const brut = $('#al-wa').value.trim();
        const tel = normaliserWhatsapp(brut);
        const mail = $('#al-mail').value.trim();
        if (!brut && !mail) return statut('Entre ton numéro WhatsApp ou ton e-mail.', 'erreur');
        if (brut && !tel) return statut('Ce numéro WhatsApp semble incorrect. Exemple : +229 01 23 45 67 89', 'erreur');
        if (mail && !emailValide(mail)) return statut('Cet e-mail semble incorrect.', 'erreur');
        const bouton = form.querySelector('button');
        bouton.disabled = true;
        let erreur = null;
        if (tel) erreur = await inscrire({ whatsapp: tel });
        if (!erreur && mail) erreur = await inscrire({ email: mail });
        bouton.disabled = false;
        if (erreur) return statut("Inscription impossible pour le moment. Réessaie un peu plus tard.", 'erreur');
        termine();
      });
    }
  }

  /* ================= Démarrage ================= */
  async function demarrer() {
    await verifierAdmin();
    majMenu();
    visite();
    if ($('#v-stats').classList.contains('actif')) rendreStats();
  }
  sb.auth.onAuthStateChange(evt => {
    if (evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') setTimeout(async () => {
      await verifierAdmin();
      majMenu();
      if ($('#v-stats').classList.contains('actif')) rendreStats();
    }, 0);
  });
  demarrer();
})();
