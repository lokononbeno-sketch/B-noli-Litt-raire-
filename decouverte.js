// Benoli Littéraire : Pensées pour la vie, Le Cercle, Ma Collection, fond d'accueil et logo
// Remplit les sections de index.html sans changer l'interface existante.
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const lienSite = () => location.origin + location.pathname;

  const style = document.createElement('style');
  style.textContent = `
    /* Fond de la page d'accueil : ta photo, assombrie pour garder le texte et les couvertures lisibles */
    body.fond-accueil::before{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;
      background:linear-gradient(rgba(8,10,24,.74),rgba(8,10,24,.88)),url(216617.png) center 18%/cover no-repeat}
    body.fond-accueil .arbre{background:rgba(16,20,38,.6)}
    #v-accueil .dessin{display:none}
    .dc{max-width:560px;margin:auto;padding-bottom:30px}
    .dc h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .dc .doux{color:var(--doux);font-size:.9rem;margin-bottom:12px;line-height:1.5}
    .dc .titre{margin:16px 0 8px;color:var(--or2);font:700 1.05rem Georgia,serif}
    .dc .carte{padding:14px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:12px;line-height:1.55}
    .dc input,.dc textarea{width:100%;padding:12px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit;margin-bottom:10px}
    .dc textarea{min-height:130px;resize:vertical}
    .dc .bouton{padding:9px 13px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.82rem;text-decoration:none;display:inline-block;margin:4px 6px 0 0}
    .dc .bouton.actif{background:var(--vert2);border-color:var(--or);color:#fff}
    .dc .statut{padding:10px;border-radius:10px;background:#10152a;border:1px solid var(--trait);font-size:.86rem;margin:8px 0;display:none}
    .dc .statut.ok{display:block;background:var(--vert2);border-color:var(--or);color:#fff}
    .dc .statut.erreur{display:block;background:#4a1f2a;border-color:#a84457;color:#ffd3da}
    .pj{background:linear-gradient(160deg,#171a30,#101426);border:1px solid var(--or);border-radius:16px;padding:16px;margin-bottom:14px}
    .pj small{color:var(--or2);letter-spacing:.1em;text-transform:uppercase;font-size:.68rem;font-weight:700}
    .pj p{font:italic 1.05rem/1.6 Georgia,serif;color:#fff;margin:8px 0 10px}
    .pc p{font:italic .98rem/1.55 Georgia,serif;color:#f1f1f6;margin:0 0 8px}
    .pc small{color:var(--or2);font-size:.72rem;letter-spacing:.08em;text-transform:uppercase}
    .co-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px}
    .co-stats div{background:var(--carte);border:1px solid var(--trait);border-radius:12px;padding:10px;text-align:center}
    .co-stats b{display:block;font:700 1.4rem Georgia,serif;color:var(--or2)}
    .co-stats span{font-size:.7rem;color:var(--doux)}
    .co-barre{height:8px;border-radius:99px;background:#10152a;overflow:hidden;margin:8px 0}
    .co-barre i{display:block;height:100%;background:linear-gradient(90deg,var(--or),var(--or2))}
    .co-trophees{display:grid;grid-template-columns:1fr 1fr;gap:8px}
    .co-trophees article{border:1px solid var(--trait);border-radius:12px;padding:10px;background:var(--carte);opacity:.5}
    .co-trophees article.ok{opacity:1;border-color:var(--or)}
    .co-trophees b{display:block;color:#fff;font-size:.86rem}
    .co-trophees small{color:var(--doux);font-size:.74rem}
    .co-liste{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--trait);border-radius:12px;background:var(--carte);margin-bottom:8px;font-size:.88rem}
    .co-liste span{color:var(--doux);font-size:.76rem}
    .ci .meta{color:var(--doux);font-size:.76rem;margin-bottom:6px}
    .ci h3{margin:0 0 6px;color:#fff;font:700 1.05rem Georgia,serif}
    .ci p{margin:0 0 8px;white-space:pre-line;color:#e5e7ef;font-size:.9rem}
    #benoli-toast{position:fixed;left:50%;bottom:90px;transform:translate(-50%,20px);background:#10152a;border:1px solid var(--or);color:#fff;padding:10px 16px;border-radius:14px;font-size:.84rem;z-index:80;opacity:0;pointer-events:none;transition:.3s;text-align:center;max-width:86vw}
    #benoli-toast.visible{opacity:1;transform:translate(-50%,0)}
  `;
  document.head.appendChild(style);

  const toast = (titre, texte) => {
    let b = $('#benoli-toast');
    if (!b) { b = document.createElement('div'); b.id = 'benoli-toast'; document.body.appendChild(b); }
    b.innerHTML = '<b>' + esc(titre) + '</b><br>' + esc(texte);
    b.classList.add('visible');
    clearTimeout(b._t);
    b._t = setTimeout(() => b.classList.remove('visible'), 3600);
  };
  const statut = (zone, texte, type) => {
    const el = zone.querySelector('.statut');
    if (el) { el.className = 'statut ' + type; el.textContent = texte; }
  };

  /* ================= FOND D'ACCUEIL, LOGO ET ICÔNE ================= */
  (function habillage() {
    if ($('#v-accueil').classList.contains('actif')) document.body.classList.add('fond-accueil');
    const logo = $('header.top .logo');
    if (logo) {
      const im = new Image();
      im.alt = 'Benoli Littéraire';
      im.onload = () => {
        logo.textContent = '';
        logo.style.padding = '0';
        logo.style.background = 'none';
        im.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block';
        logo.appendChild(im);
      };
      im.src = '216616.png';
    }
    ['icon', 'apple-touch-icon'].forEach(rel => {
      const l = document.createElement('link');
      l.rel = rel; l.href = '216616.png';
      document.head.appendChild(l);
    });
  })();

  /* ================= NAVIGATION : nouvelles vues ================= */
  const RENDUS = {};
  const allerOrigine = aller;
  aller = function (vue) {
    allerOrigine(vue);
    document.body.classList.toggle('fond-accueil', vue === 'accueil');
    if (RENDUS[vue]) RENDUS[vue]();
  };
  const lienCitations = document.querySelector('.menu-panneau a[data-aller="citations"]');
  if (lienCitations && !document.querySelector('.menu-panneau a[data-aller="pensees"]')) {
    const a = document.createElement('a');
    a.dataset.aller = 'pensees';
    a.textContent = '💭 Pensées pour la vie';
    lienCitations.after(a);
  }
  if (!$('#v-pensees')) {
    const s = document.createElement('section');
    s.className = 'vue';
    s.id = 'v-pensees';
    $('#v-espace').after(s);
  }

  /* ================= PENSÉES POUR LA VIE ================= */
  const SAGESSE = {
    "Famille": ["Ta famille n'est pas parfaite, mais c'est la seule qui t'a vu grandir. Aime-la avec ses défauts, comme elle t'a aimé avec les tiens.", "On construit une maison avec des briques, mais on la tient debout avec le respect.", "Le vrai héritage qu'un parent laisse, ce n'est pas l'argent : c'est l'exemple.", "Appelle ceux qui t'aiment avant d'avoir besoin d'eux. Les liens se soignent dans les jours calmes.", "Ne laisse pas l'orgueil gagner contre un frère, une sœur ou un parent. Tu gagnerais une dispute et tu perdrais une présence."],
    "Responsabilité": ["Grandir, ce n'est pas avoir plus de liberté. C'est apprendre à répondre de ses choix.", "On ne choisit pas toujours ce qui nous arrive, mais on choisit toujours ce qu'on en fait.", "Ce que tu repousses toujours à demain finit par t'écraser aujourd'hui.", "La parole donnée est une dette. Paie-la, même quand personne ne te la réclame.", "Excuse-toi quand tu te trompes. Ce n'est pas une faiblesse : c'est la preuve que tu grandis."],
    "Paix": ["La paix ne se trouve pas là où il n'y a aucun bruit, mais là où tu n'as plus besoin de te battre contre toi-même.", "Tout n'a pas besoin de ta réponse. Parfois, le silence est la plus belle victoire.", "Pardonner, ce n'est pas dire que ça va. C'est cesser de porter un poids qui t'abîme plus que l'autre.", "Éloigne-toi de ce qui te vole ton calme, même si ça porte un joli nom.", "Un cœur en paix vaut mieux qu'une dispute gagnée."],
    "Mort": ["La mort ne prévient pas. C'est pour ça que les mots tendres ne doivent jamais attendre.", "On ne pleure pas seulement ceux qui partent : on pleure tout ce qu'on voulait encore leur dire.", "Se rappeler qu'on est de passage rend plus doux avec les autres, et moins dur avec soi-même.", "Ceux qui nous ont aimés ne disparaissent pas tout à fait : ils continuent de parler dans nos gestes.", "Ne remets pas à plus tard l'appel, la visite, le pardon. Le « plus tard » n'est promis à personne."],
    "Richesse": ["L'argent peut acheter un lit, pas le sommeil ; une maison, pas la paix.", "Ce n'est pas ce que tu gagnes qui te rend riche, mais ce que tu gardes, ce que tu partages et ce que tu apprends.", "Ne méprise pas les petits débuts : un grand arbre a d'abord été une graine que personne ne regardait.", "Celui qui compare sa vie à celle des autres ne sera jamais assez riche.", "La vraie richesse, c'est de pouvoir dire « j'ai assez » sans trembler."],
    "Joie": ["La joie se cache souvent dans les petites choses : un repas partagé, un rire, un message qui arrive au bon moment.", "N'attends pas que tout soit parfait pour être heureux. Le bonheur vit déjà dans les jours ordinaires.", "Partage ta joie : elle grandit quand elle circule.", "Rire, c'est aussi une manière de tenir debout.", "Remercie pour ce qui est là aujourd'hui, avant de réclamer ce qui manque."],
    "Tristesse": ["Pleurer n'est pas être faible : c'est laisser sortir ce que le cœur ne peut plus contenir.", "Une mauvaise période n'est pas toute une vie. C'est une saison : elle passe, même quand elle traîne.", "Tu n'as pas à porter seul ce qui te pèse. Parle à quelqu'un en qui tu as confiance.", "Ce qui t'a blessé t'a aussi montré où tu étais fragile. Tu pourras te protéger mieux, et aimer plus juste.", "Aujourd'hui, avancer d'un tout petit pas, c'est déjà avancer."],
    "Colère": ["La colère est une alerte : écoute ce qu'elle dit, mais ne la laisse pas conduire.", "Avant de répondre en colère, respire. Les mots envoyés vite sont longs à réparer.", "On peut dire non, poser une limite et rester respectueux. La force n'a pas besoin de cris.", "Ne mets pas le feu à ta maison pour punir celui qui t'a blessé.", "Ce que tu dis dans ta colère raconte ta blessure, pas toujours la vérité."],
    "Amour": ["Aimer, ce n'est pas se perdre : c'est se choisir ensemble, chaque jour.", "Quand l'amour te fait douter de ta valeur, ce n'est pas de l'amour qu'il te faut, mais du respect.", "Les mots doux font plaisir, mais ce sont les actes constants qui rassurent.", "Ne confonds pas intensité et sécurité : un cœur qui bat vite n'est pas toujours un cœur qui t'est destiné.", "Celui qui t'aime ne te demande pas d'être moins que toi pour se sentir grand."]
  };
  const CATS = Object.keys(SAGESSE);
  const PENSEES = [];
  CATS.forEach(c => SAGESSE[c].forEach(t => PENSEES.push({ c, t })));
  let catActive = 'Tout';
  let pjourIndex = Math.floor(Date.now() / 86400000) % PENSEES.length;

  const texteP = p => '« ' + p.t + ' »\n— Benoli Littéraire\n' + lienSite();
  const lienWa = p => 'https://wa.me/?text=' + encodeURIComponent(texteP(p));
  function rendrePensees() {
    const zone = $('#v-pensees');
    const pj = PENSEES[pjourIndex];
    const liste = PENSEES.map((p, i) => ({ p, i })).filter(x => catActive === 'Tout' || x.p.c === catActive);
    zone.innerHTML = `<div class="dc"><h2>Pensées pour la vie</h2>
      <p class="doux">Des mots simples sur la famille, la paix, la joie, la tristesse et tout le reste.</p>
      <div class="pj"><small>Pensée du jour · ${esc(pj.c)}</small><p>${esc(pj.t)}</p>
        <a class="bouton" href="${lienWa(pj)}" target="_blank" rel="noopener">Partager</a><button class="bouton" data-copier="${pjourIndex}">Copier</button><button class="bouton" data-autre="1">Une autre pensée</button></div>
      <div>${['Tout'].concat(CATS).map(c => `<button class="bouton ${c === catActive ? 'actif' : ''}" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <div style="margin-top:12px">${liste.map(x => `<div class="carte pc"><p>${esc(x.p.t)}</p><small>${esc(x.p.c)}</small><br>
        <a class="bouton" href="${lienWa(x.p)}" target="_blank" rel="noopener">Partager</a><button class="bouton" data-copier="${x.i}">Copier</button></div>`).join('')}</div></div>`;
  }
  $('#v-pensees').addEventListener('click', async e => {
    const cat = e.target.closest('[data-cat]');
    if (cat) { catActive = cat.dataset.cat; rendrePensees(); return; }
    if (e.target.closest('[data-autre]')) {
      let n; do { n = Math.floor(Math.random() * PENSEES.length); } while (n === pjourIndex);
      pjourIndex = n; rendrePensees(); return;
    }
    const cop = e.target.closest('[data-copier]');
    if (cop) {
      try { await navigator.clipboard.writeText(texteP(PENSEES[Number(cop.dataset.copier)])); toast('Copié', 'La pensée est prête à être collée.'); }
      catch (err) { toast('Copie impossible', 'Utilise plutôt le bouton Partager.'); }
    }
  });
  RENDUS.pensees = rendrePensees;

  /* ================= MA COLLECTION (passeport et trophées) ================= */
  const CLE = 'benoli-collection-v1';
  const aujourdhui = () => new Date().toISOString().slice(0, 10);
  let jeu = { points: 0, jours: [], romans: [], quiz: [], trophees: [] };
  try {
    const sauve = JSON.parse(localStorage.getItem(CLE) || '{}');
    if (sauve && typeof sauve === 'object') jeu = Object.assign(jeu, sauve);
    ['jours', 'romans', 'quiz', 'trophees'].forEach(k => { if (!Array.isArray(jeu[k])) jeu[k] = []; });
    if (!Number.isFinite(jeu.points)) jeu.points = 0;
  } catch (e) { /* stockage indisponible : on garde un jeu vide */ }
  const sauver = () => { try { localStorage.setItem(CLE, JSON.stringify(jeu)); } catch (e) { /* ignoré */ } };
  const TROPHEES = [
    { id: 'premier-pas', nom: 'Premier pas', ico: '🌱', desc: 'Découvrir ton premier roman', ok: () => jeu.romans.length >= 1 },
    { id: 'curieux', nom: 'Lecteur curieux', ico: '🔎', desc: 'Découvrir 3 romans', ok: () => jeu.romans.length >= 3 },
    { id: 'bibliophile', nom: 'Bibliophile', ico: '📚', desc: 'Découvrir 5 romans', ok: () => jeu.romans.length >= 5 },
    { id: 'fidele', nom: 'Rendez-vous fidèle', ico: '🔥', desc: 'Revenir 3 jours différents', ok: () => jeu.jours.length >= 3 },
    { id: 'passion', nom: 'Passion lecture', ico: '🏅', desc: 'Revenir 7 jours différents', ok: () => jeu.jours.length >= 7 },
    { id: 'esprit-vif', nom: 'Esprit vif', ico: '🧠', desc: 'Terminer un quiz', ok: () => jeu.quiz.length >= 1 },
    { id: 'grand-lecteur', nom: 'Grand lecteur', ico: '👑', desc: 'Gagner 200 points', ok: () => jeu.points >= 200 }
  ];
  function verifierTrophees() {
    TROPHEES.forEach(t => {
      if (!jeu.trophees.includes(t.id) && t.ok()) {
        jeu.trophees.push(t.id);
        toast('Nouveau trophée débloqué !', t.ico + ' ' + t.nom);
      }
    });
  }
  function ajouterPoints(n, raison) {
    jeu.points += n;
    verifierTrophees();
    sauver();
    toast('+' + n + ' points Benoli', raison);
    if ($('#v-collection').classList.contains('actif')) rendreCollection();
  }
  const niveau = () => {
    const p = jeu.points;
    if (p >= 500) return { n: 5, t: 'Légende littéraire', bas: 500, haut: 500 };
    if (p >= 250) return { n: 4, t: 'Maître des pages', bas: 250, haut: 500 };
    if (p >= 100) return { n: 3, t: 'Lecteur passionné', bas: 100, haut: 250 };
    if (p >= 30) return { n: 2, t: 'Explorateur', bas: 30, haut: 100 };
    return { n: 1, t: 'Nouveau lecteur', bas: 0, haut: 30 };
  };
  if (!jeu.jours.includes(aujourdhui())) {
    jeu.jours.push(aujourdhui());
    if (jeu.jours.length > 365) jeu.jours = jeu.jours.slice(-365);
    jeu.points += 5;
    verifierTrophees();
    sauver();
  }

  function rendreCollection() {
    const zone = $('#v-collection');
    const nv = niveau();
    const pct = nv.n === 5 ? 100 : Math.round((jeu.points - nv.bas) / (nv.haut - nv.bas) * 100);
    zone.innerHTML = `<div class="dc"><h2>Ma Collection</h2>
      <p class="doux">Ton passeport de lecteur : points, trophées et romans découverts. Ta progression est gardée sur cet appareil.</p>
      <div class="carte"><div class="doux" style="margin:0">TES POINTS</div><b style="font:700 2rem Georgia,serif;color:var(--or2)">${jeu.points}</b> <span class="doux">points Benoli</span>
        <div style="margin-top:8px;color:#fff">Niveau ${nv.n} · <b>${esc(nv.t)}</b> 🏆</div><div class="co-barre"><i style="width:${pct}%"></i></div></div>
      <div class="co-stats"><div><b>${jeu.romans.length}</b><span>Romans découverts</span></div><div><b>${jeu.jours.length}</b><span>Jours actifs</span></div><div><b>${jeu.trophees.length}/${TROPHEES.length}</b><span>Trophées</span></div></div>
      <div class="titre">🎖️ Collection de trophées</div>
      <div class="co-trophees">${TROPHEES.map(t => `<article class="${jeu.trophees.includes(t.id) ? 'ok' : ''}"><b>${t.ico} ${esc(t.nom)}</b><small>${esc(t.desc)}</small></article>`).join('')}</div>
      <div class="titre">📚 Mes éditions</div>
      ${ROMANS.map(r => `<div class="co-liste"><div><b style="color:#fff">${esc(r.titre)}</b><br><span>${jeu.romans.includes(r.id) ? '✅ Découvert' : '🔒 À découvrir'}</span></div><button class="bouton" data-fiche="${esc(r.id)}">Voir</button></div>`).join('')}
      <div class="titre">Comment gagner des points ?</div>
      <div class="carte">📅 Première visite du jour : <b>+5 pts</b><br>📖 Découvrir un roman (garder sa fiche ouverte quelques secondes) : <b>+20 pts</b><br>🧠 Terminer un quiz (une fois par jour) : <b>+10 pts</b></div></div>`;
  }
  RENDUS.collection = rendreCollection;

  // Découverte d'un roman : fiche ouverte pendant 20 secondes
  let minuteur = null;
  const ouvrirFicheAvant = ouvrirFiche;
  ouvrirFiche = function (id) {
    ouvrirFicheAvant(id);
    clearTimeout(minuteur);
    if (jeu.romans.includes(id)) return;
    minuteur = setTimeout(() => {
      if (document.visibilityState !== 'visible' || jeu.romans.includes(id)) return;
      const r = ROMANS.find(x => x.id === id);
      jeu.romans.push(id);
      ajouterPoints(20, 'Roman découvert : ' + (r ? r.titre : ''));
    }, 20000);
  };
  // Quiz terminé : une fois par jour
  new MutationObserver(() => {
    if ($('#v-quiz .qz-score') && !jeu.quiz.includes(aujourdhui())) {
      jeu.quiz.push(aujourdhui());
      ajouterPoints(10, 'Quiz terminé : bravo !');
    }
  }).observe($('#v-quiz'), { childList: true, subtree: true });

  /* ================= LE CERCLE (histoires des lecteurs) ================= */
  const REACTIONS = [['like', '♡ J’aime'], ['love', '♥ Touchant'], ['inspiring', '✦ Inspirant']];
  const dateFr = d => new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  const ETATS = { pending: '⏳ En attente de validation', approved: '✅ Publiée', rejected: '❌ Refusée' };

  async function rendreCercle() {
    const zone = $('#v-cercle');
    if (typeof sb === 'undefined' || !sb) { zone.innerHTML = '<div class="dc"><h2>Le Cercle</h2><p class="doux">Le Cercle est indisponible pour le moment.</p></div>'; return; }
    const { data: { session } } = await sb.auth.getSession();
    if (!session) {
      zone.innerHTML = `<div class="dc"><h2>Le Cercle</h2>
        <p class="doux">Clubs de lecture et histoires des lecteurs. Connecte-toi pour lire les histoires de la communauté, partager la tienne et réagir.</p>
        <button class="bouton actif" data-aller="espace" style="padding:12px 18px">Se connecter / S'inscrire</button></div>`;
      return;
    }
    const user = session.user;
    zone.innerHTML = `<div class="dc"><h2>Le Cercle</h2>
      <p class="doux">Les histoires des lecteurs de Benoli Littéraire. Chaque histoire est relue avant d'être publiée.</p>
      <div class="titre">✍️ Partager mon histoire</div>
      <form id="cc-form" novalidate><input id="cc-titre" maxlength="120" placeholder="Titre de ton histoire"><textarea id="cc-texte" maxlength="5000" placeholder="Écris ton histoire ici (20 caractères minimum)…"></textarea>
        <button class="bouton actif" type="submit" style="padding:12px 18px">Envoyer pour validation</button></form>
      <p class="statut"></p>
      <div id="cc-mes"></div><div id="cc-admin"></div>
      <div class="titre">📖 Histoires de la communauté</div><div id="cc-liste"><p class="doux">Chargement…</p></div></div>`;
    chargerMes(user); chargerAdmin(user); chargerHistoires(user);
  }
  RENDUS.cercle = rendreCercle;

  async function chargerMes(user) {
    const { data } = await sb.from('reader_stories').select('title,moderation_status,submitted_at').eq('author_id', user.id).order('submitted_at', { ascending: false }).limit(10);
    const box = $('#cc-mes');
    if (!box || !data || !data.length) return;
    box.innerHTML = '<div class="titre">Mes histoires envoyées</div>' + data.map(s => `<div class="co-liste"><div><b style="color:#fff">${esc(s.title)}</b><br><span>${esc(ETATS[s.moderation_status] || s.moderation_status)} · ${esc(dateFr(s.submitted_at))}</span></div></div>`).join('');
  }

  async function pseudos(ids) {
    const map = {};
    if (!ids.length) return map;
    const { data } = await sb.from('reader_profiles').select('id,pseudonym').in('id', ids);
    (data || []).forEach(p => { map[p.id] = p.pseudonym; });
    return map;
  }

  async function chargerHistoires(user) {
    const box = $('#cc-liste');
    const { data, error } = await sb.from('reader_stories').select('id,author_id,title,body,submitted_at').eq('moderation_status', 'approved').order('submitted_at', { ascending: false }).limit(30);
    if (!box) return;
    if (error) { box.innerHTML = '<p class="doux">Impossible de charger les histoires : ' + esc(error.message) + '</p>'; return; }
    if (!data.length) { box.innerHTML = '<p class="doux">Aucune histoire publiée pour l’instant. Sois le premier à partager la tienne !</p>'; return; }
    const noms = await pseudos([...new Set(data.map(s => s.author_id))]);
    const { data: rea } = await sb.from('story_reactions').select('story_id,user_id,reaction').in('story_id', data.map(s => s.id));
    const compte = {}, miennes = {};
    (rea || []).forEach(r => {
      compte[r.story_id + r.reaction] = (compte[r.story_id + r.reaction] || 0) + 1;
      if (r.user_id === user.id) miennes[r.story_id + r.reaction] = true;
    });
    box.innerHTML = data.map(s => `<article class="carte ci"><div class="meta">${esc(noms[s.author_id] || 'Lecteur')} · ${esc(dateFr(s.submitted_at))}</div>
      <h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>
      ${REACTIONS.map(([k, l]) => `<button class="bouton ${miennes[s.id + k] ? 'actif' : ''}" data-reagir="${esc(s.id)}" data-type="${k}" data-mien="${miennes[s.id + k] ? 1 : 0}">${esc(l)} ${compte[s.id + k] || ''}</button>`).join('')}</article>`).join('');
  }

  async function chargerAdmin(user) {
    const { data: admin } = await sb.from('community_admins').select('user_id').eq('user_id', user.id).maybeSingle();
    const box = $('#cc-admin');
    if (!admin || !box) return;
    const { data } = await sb.from('reader_stories').select('id,author_id,title,body,submitted_at').eq('moderation_status', 'pending').order('submitted_at', { ascending: true }).limit(30);
    if (!data || !data.length) { box.innerHTML = '<div class="titre">🛡️ Modération</div><p class="doux">Aucune histoire en attente.</p>'; return; }
    const noms = await pseudos([...new Set(data.map(s => s.author_id))]);
    box.innerHTML = '<div class="titre">🛡️ Modération (' + data.length + ' en attente)</div>' + data.map(s => `<article class="carte ci"><div class="meta">${esc(noms[s.author_id] || 'Lecteur')} · ${esc(dateFr(s.submitted_at))}</div>
      <h3>${esc(s.title)}</h3><p>${esc(s.body)}</p>
      <button class="bouton actif" data-moderer="${esc(s.id)}" data-decision="approved">Approuver</button><button class="bouton" data-moderer="${esc(s.id)}" data-decision="rejected">Refuser</button></article>`).join('');
  }

  const cercle = $('#v-cercle');
  cercle.addEventListener('submit', async e => {
    if (e.target.id !== 'cc-form') return;
    e.preventDefault();
    const titre = $('#cc-titre').value.trim();
    const texte = $('#cc-texte').value.trim();
    if (titre.length < 3) return statut(cercle, 'Donne un titre à ton histoire (3 caractères minimum).', 'erreur');
    if (texte.length < 20) return statut(cercle, 'Ton histoire est trop courte (20 caractères minimum).', 'erreur');
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return statut(cercle, 'Reconnecte-toi pour envoyer ton histoire.', 'erreur');
    const { error } = await sb.from('reader_stories').insert({ author_id: user.id, title: titre, body: texte });
    if (error) return statut(cercle, "Envoi impossible : " + error.message, 'erreur');
    $('#cc-titre').value = ''; $('#cc-texte').value = '';
    statut(cercle, 'Merci ! Ton histoire est envoyée et sera publiée après validation.', 'ok');
    chargerMes(user);
  });
  cercle.addEventListener('click', async e => {
    const r = e.target.closest('[data-reagir]');
    if (r) {
      const { data: { user } } = await sb.auth.getUser();
      if (!user) return;
      r.disabled = true;
      const id = r.dataset.reagir, type = r.dataset.type;
      const res = r.dataset.mien === '1'
        ? await sb.from('story_reactions').delete().match({ story_id: id, user_id: user.id, reaction: type })
        : await sb.from('story_reactions').insert({ story_id: id, user_id: user.id, reaction: type });
      if (res.error) toast('Action impossible', res.error.message);
      chargerHistoires(user);
      return;
    }
    const m = e.target.closest('[data-moderer]');
    if (m) {
      const { data: { user } } = await sb.auth.getUser();
      m.disabled = true;
      const { error } = await sb.from('reader_stories').update({ moderation_status: m.dataset.decision, moderated_at: new Date().toISOString() }).eq('id', m.dataset.moderer);
      if (error) { toast('Modération impossible', error.message); m.disabled = false; return; }
      toast('Histoire traitée', m.dataset.decision === 'approved' ? 'Elle est maintenant publiée.' : 'Elle a été refusée.');
      chargerAdmin(user); chargerHistoires(user);
    }
  });
  if (typeof sb !== 'undefined' && sb) sb.auth.onAuthStateChange(evt => {
    if ((evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') && cercle.classList.contains('actif')) setTimeout(rendreCercle, 0);
  });

  // Première page affichée si l'une de ces vues est déjà ouverte
  rendrePensees();
  rendreCollection();
  rendreCercle();
})();
