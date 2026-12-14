// Pages de contenu de Benoli Littéraire : Quiz, Auteur, Musiques
// Elles remplissent les sections déjà prévues dans index.html (l'interface ne change pas).
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const melanger = t => { const a = t.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  const style = document.createElement('style');
  style.textContent = `
    .qz-opt{display:block;width:100%;text-align:left;margin:8px 0;padding:12px 13px;border-radius:12px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.92rem}
    .qz-opt.bon{background:var(--vert2);border-color:var(--or);color:#fff}
    .qz-opt.faux{background:#5a2330;border-color:#a84457;color:#fff}
    .qz-q{font:600 1.1rem/1.4 Georgia,serif;color:#fff;margin:10px 0}
    .qz-note{background:#10152a;border:1px solid var(--trait);border-radius:12px;padding:11px;margin:10px 0;color:var(--doux);font-size:.88rem;line-height:1.5}
    .qz-score{font:700 2.2rem Georgia,serif;color:var(--or2);text-align:center;margin:14px 0}
    .qz-prog{color:var(--or);font-size:.72rem;letter-spacing:.12em;text-transform:uppercase;font-weight:700}
    .au-photo{display:block;width:150px;height:150px;border-radius:50%;object-fit:cover;margin:0 auto 12px;border:2px solid var(--or)}
    .au-bio p{margin:0 0 12px;color:#e5e7ef;line-height:1.65;font-size:.92rem}
    .mu-carte{display:grid;grid-template-columns:70px 1fr;gap:12px;align-items:center;background:var(--carte);border:1px solid var(--trait);border-radius:14px;padding:10px;margin-bottom:10px}
    .mu-carte .couv{width:70px;border-radius:5px;box-shadow:none}
    .mu-carte b{font:600 .95rem Georgia,serif;color:#fff}
    .mu-carte small{display:block;color:var(--doux);font-size:.76rem;margin:3px 0 6px}
    .mu-carte audio{width:100%;height:34px}
  `;
  document.head.appendChild(style);

  /* ---------------- QUIZ ---------------- */
  const QUIZ = [
    { q: "Quel surnom Lénis donne-t-elle à Benoli dans « Elle m'appelait Chéco » ?", o: ["Chéco", "Cobi", "Chef", "Coco"], n: "Lénis l'appelle toujours « Chéco », un surnom que personne ne comprend vraiment." },
    { q: "Dans « Cobi », que veut dire le surnom « Cobi » pour Belvida ?", o: ["Court pour « Cobra »", "Le nom de leur association", "Un surnom d'enfance", "Le titre d'un livre"], n: "Pour elle, c'est un garçon qui frappe froidement, sans jamais montrer ses émotions." },
    { q: "Pourquoi Bienvenue et Belvida doivent-ils travailler ensemble à l'université ?", o: ["Ils sont élus à la tête d'une même liste pour présider une association étudiante", "Ils sont voisins", "Ils préparent un voyage", "Ils jouent dans la même équipe"], n: "Rivaux depuis le lycée, ils sont obligés de collaborer." },
    { q: "Dans « Je ne suis pas ce qu'ils ont fait de moi », qui est Ermine ?", o: ["Une fille de ministre", "La sœur de Lénis", "Une professeure", "Une voisine d'enfance"], n: "Ermine est habituée à ce que tout le monde plie devant elle." },
    { q: "Dans quelle ville se passent « Je ne suis pas ce qu'ils ont fait de moi », « Ce que tu m'as coûté » et « Le Cœur de Fridaous » ?", o: ["Cotonou", "Porto-Novo", "Parakou", "Abomey"], n: "Cotonou est le décor de plusieurs romans de Benoli." },
    { q: "Quel est le rêve de Kévin dans « Ce que tu m'as coûté » ?", o: ["Devenir footballeur", "Devenir médecin", "Devenir musicien", "Partir à l'étranger"], n: "Kévin a quinze ans et un rêve : le football." },
    { q: "Pour qui Kévin est-il prêt à tout donner ?", o: ["Mélissa", "Jade", "Élodie", "Lénis"], n: "Pour elle, il donne son temps, ses amis et ses rêves." },
    { q: "Qu'a Jade dans sa tête, dans « Elle choisit mal, mais c'est ta faute » ?", o: ["Une liste de ce qu'elle veut chez un homme", "Un plan pour voyager", "Un secret de famille", "Un projet d'entreprise"], n: "Jade a des règles très précises, jusqu'à ce que quelqu'un les lui fasse oublier." },
    { q: "Quel homme charismatique et imprévisible fait oublier ses règles à Jade ?", o: ["Darel", "Nathan", "Gabriel", "Bienvenue"], n: "Nathan, lui, est le bon garçon que personne ne choisit." },
    { q: "Dans « La Maison d'en face », comment s'appelle l'épouse de Richard Dossou ?", o: ["Élodie", "Mélissa", "Belvida", "Fridaous"], n: "La mort de Richard bouleverse son existence." },
    { q: "Avec quel homme Élodie se remarie-t-elle ?", o: ["Gabriel Ahouansou", "Darel", "Nathan", "Kévin"], n: "Un homme aussi attentionné qu'énigmatique." },
    { q: "Quelle formation Fridaous choisit-elle d'abord dans « Le Cœur de Fridaous » ?", o: ["L'informatique", "La couture", "La cuisine", "Le droit"], n: "Puis la sérigraphie : elle avance, jour après jour." }
  ];
  // Test « quel roman est fait pour toi ? » : chaque réponse donne un point aux romans indiqués
  const ID = { checo: 'elle-m-appelait-checo', cobi: 'cobi', jns: 'je-ne-suis-pas', coute: 'ce-que-tu-m-as-coute', choisit: 'elle-choisit-mal', maison: 'la-maison-d-en-face', fridaous: 'le-coeur-de-fridaous' };
  const TEST = [
    { q: "Quel genre d'histoire te donne envie de tourner la page ?", o: [["Une rivalité qui change peu à peu", ["cobi", "checo"]], ["Un mystère où personne n'est ce qu'il paraît", ["maison"]], ["Un amour qui coûte tout", ["coute", "choisit"]], ["Une femme qui se bat pour sa place", ["jns", "fridaous"]]] },
    { q: "Dans une histoire, tu aimes surtout…", o: [["Les disputes qui cachent des sentiments", ["cobi"]], ["Les silences et les regards", ["checo", "coute"]], ["Les secrets de famille", ["maison"]], ["Les choix amoureux qui font débat", ["choisit"]]] },
    { q: "Le personnage que tu préfères :", o: [["Le rival brillant", ["cobi"]], ["Le meilleur ami fidèle", ["checo", "coute"]], ["La femme déterminée", ["jns", "fridaous"]], ["Celui qui cache quelque chose", ["maison", "choisit"]]] },
    { q: "L'ambiance qui te plaît :", o: [["Campus et ambitions", ["cobi", "checo"]], ["Quartiers et familles de Cotonou", ["maison", "fridaous"]], ["Pouvoir, apparences et jeux d'influence", ["jns"]], ["Cœurs brisés et reconstruction", ["coute"]]] },
    { q: "Tu veux finir le livre avec…", o: [["Le sourire", ["fridaous", "cobi"]], ["Un débat avec tes amis", ["choisit"]], ["Un frisson", ["maison", "jns"]], ["Les larmes", ["coute", "checo"]]] }
  ];

  const quiz = $('#v-quiz');
  let mode = null, i = 0, score = 0, questions = [], points = {}, repondu = false;

  function accueilQuiz() {
    quiz.innerHTML = `<div class="gen"><div class="kicker">Benoli Littéraire</div><h2>Quiz</h2>
      <p class="note" style="margin-bottom:12px">Choisis ton défi.</p>
      <button class="btn-or" data-qz="connais" style="width:100%;margin:6px 0">🧠 Connais-tu les romans ? (${QUIZ.length} questions)</button>
      <button class="btn-line" data-qz="test" style="width:100%;margin:6px 0">📖 Quel roman est fait pour toi ? (${TEST.length} questions)</button></div>`;
  }
  function afficherQuestion() {
    const total = mode === 'connais' ? questions.length : TEST.length;
    repondu = false;
    let corps;
    if (mode === 'connais') {
      const q = questions[i];
      corps = q.opts.map((o, k) => `<button class="qz-opt" data-rep="${k}">${esc(o.t)}</button>`).join('');
      quiz.innerHTML = `<div class="gen"><div class="qz-prog">Question ${i + 1} / ${total}</div><div class="qz-q">${esc(q.q)}</div>${corps}<div id="qzNote"></div></div>`;
    } else {
      const q = TEST[i];
      corps = q.o.map((o, k) => `<button class="qz-opt" data-rep="${k}">${esc(o[0])}</button>`).join('');
      quiz.innerHTML = `<div class="gen"><div class="qz-prog">Question ${i + 1} / ${total}</div><div class="qz-q">${esc(q.q)}</div>${corps}</div>`;
    }
  }
  function resultat() {
    if (mode === 'connais') {
      const t = questions.length;
      const msg = score === t ? "Parfait, tu connais l'univers sur le bout des doigts !" : score >= t * 0.6 ? 'Bravo, tu connais bien les romans de Benoli.' : 'Relis les romans et reviens tenter ta chance !';
      quiz.innerHTML = `<div class="gen"><div class="qz-prog">Résultat</div><div class="qz-score">${score} / ${t}</div><p class="note" style="text-align:center">${esc(msg)}</p>
        <div class="actions"><button data-qz="connais">↻ Rejouer</button><button class="vert" data-aller="bibliotheque">📚 Les romans</button></div></div>`;
    } else {
      const tri = Object.keys(points).sort((a, b) => points[b] - points[a]);
      const gagnant = ID[tri[0]];
      const r = (typeof ROMANS !== 'undefined') ? ROMANS.find(x => x.id === gagnant) : null;
      quiz.innerHTML = `<div class="gen"><div class="qz-prog">Ton roman idéal</div>
        <div class="qz-q" style="text-align:center">${r ? esc(r.titre) : 'Découvre toute la bibliothèque'}</div>
        ${r ? `<div class="actions" style="display:grid;gap:9px"><button class="vert" data-fiche="${esc(r.id)}">Voir la fiche</button></div>` : ''}
        <div class="actions"><button data-qz="test">↻ Refaire le test</button><button data-aller="bibliotheque">📚 Les romans</button></div></div>`;
    }
  }
  quiz.addEventListener('click', e => {
    const b = e.target.closest('[data-qz]');
    if (b) {
      mode = b.dataset.qz; i = 0; score = 0; points = {};
      if (mode === 'connais') questions = melanger(QUIZ).map(q => ({ q: q.q, n: q.n, opts: melanger(q.o.map((t, k) => ({ t, ok: k === 0 }))) }));
      afficherQuestion();
      return;
    }
    const r = e.target.closest('[data-rep]');
    if (!r || repondu) return;
    const k = Number(r.dataset.rep);
    if (mode === 'connais') {
      repondu = true;
      const q = questions[i];
      const boutons = quiz.querySelectorAll('.qz-opt');
      boutons.forEach((x, n) => { if (q.opts[n].ok) x.classList.add('bon'); });
      if (q.opts[k].ok) score++; else r.classList.add('faux');
      $('#qzNote').innerHTML = `<div class="qz-note">${esc(q.n)}</div><button class="btn-or" data-suite="1" style="width:100%">${i + 1 < questions.length ? 'Question suivante →' : 'Voir mon score'}</button>`;
    } else {
      TEST[i].o[k][1].forEach(c => { points[c] = (points[c] || 0) + 1; });
      i++;
      if (i < TEST.length) afficherQuestion(); else resultat();
    }
  });
  quiz.addEventListener('click', e => {
    if (!e.target.closest('[data-suite]')) return;
    i++;
    if (i < questions.length) afficherQuestion(); else resultat();
  });
  accueilQuiz();

  /* ---------------- AUTEUR ---------------- */
  const BIO = [
    "Benoli Olivier Tiziano Houégnon Lokonon, connu sous le nom de plume Lokonon B. Tiziano, est un jeune auteur béninois passionné par la création d'histoires et l'exploration des émotions humaines.",
    "Depuis son enfance, il possède une imagination débordante et nourrit dans son esprit de nombreuses idées, des histoires et des univers qu'il ne savait pas encore comment exprimer. C'est en découvrant les possibilités qu'offrait l'écriture qu'il a trouvé un moyen de donner vie à cet imaginaire et de le partager avec les autres. Il se consacre à l'écriture de romans depuis environ un an.",
    "Ses formations en informatique et en graphisme lui ont également permis de développer des compétences utiles à la réalisation de ses œuvres, notamment dans la conception et la création de leurs couvertures.",
    "À travers ses romans numériques, Lokonon B. Tiziano explore principalement l'amour, les relations humaines, les secrets de famille, les rivalités, les révélations inattendues et certaines réalités de la société. Ses histoires s'intéressent aux événements, aux blessures et aux choix qui peuvent transformer une personne : comment un homme autrefois doux, gentil et attentionné peut devenir renfermé et distant, comment une femme peut changer, ou encore comment les relations avec les proches peuvent être bouleversées par les épreuves de la vie.",
    "Au-delà du divertissement et des émotions qu'il souhaite faire ressentir à ses lecteurs — la joie, la peur, la tristesse, la surprise ou l'angoisse —, l'auteur porte également une ambition de sensibilisation. Il souhaite interpeller particulièrement la jeune génération sur les comportements, les choix et les décisions qui peuvent influencer son avenir. À travers ses personnages et les situations qu'ils traversent, il invite chacun à réfléchir aux conséquences de ses actes, car certaines décisions prises aujourd'hui peuvent profondément marquer une vie demain.",
    "Son premier roman, Elle m'appelait Chéco, occupe une place particulière dans son parcours. C'est une œuvre dans laquelle il a investi beaucoup d'émotions, au point de se sentir lui-même plongé dans les situations vécues par ses personnages. Il souhaite que ses lecteurs puissent, eux aussi, ressentir cette proximité avec les histoires, s'attacher aux personnages et vivre chaque événement comme s'ils y étaient.",
    "Benoli Littéraire est né de cette volonté de partager son univers. Plus qu'un simple espace de présentation de romans, c'est une plateforme destinée à permettre aux lecteurs de découvrir ses œuvres, de lire, d'échanger et d'explorer progressivement un univers littéraire riche en émotions, en réflexions et en surprises.",
    "Pour Lokonon B. Tiziano, chaque histoire est une occasion de faire rêver, de toucher les cœurs et, surtout, de laisser une réflexion dans l'esprit de ceux qui la découvrent."
  ];
  const WHATSAPP = [
    { numero: '2290149293939', affiche: '+229 01 49 29 39 39' },
    { numero: '2290144699601', affiche: '+229 01 44 69 96 01' },
    { numero: '2290152865120', affiche: '+229 01 52 86 51 20' }
  ];
  $('#v-auteur').innerHTML = `<div class="fiche">
    <img class="au-photo" src="auteur.jpg" alt="Portrait de Benoli Lokonon" onerror="this.remove()">
    <h2>Benoli Lokonon</h2><div class="genre">Nom de plume : Lokonon B. Tiziano</div>
    <div class="au-bio">${BIO.map(p => `<p>${esc(p)}</p>`).join('')}</div>
    <h3 class="serif" style="color:var(--or2);margin:14px 0 8px;font-family:Georgia,serif">Me contacter</h3>
    <div class="actions">${WHATSAPP.map((w, k) => `<a class="${k ? 'btn-line' : 'btn-or'}" href="https://wa.me/${w.numero}" target="_blank" rel="noopener">WhatsApp ${esc(w.affiche)}</a>`).join('')}<a class="btn-line" href="https://www.facebook.com/share/1ALPW31EJz/" target="_blank" rel="noopener noreferrer">Facebook · Bénoli LOKONON</a></div></div>`;

  /* ---------------- MUSIQUES ---------------- */
  const CHANSONS = [
    { t: "Elle m'appelait Chéco", d: "Associée au roman Elle m'appelait Chéco", f: 'audio/Screenrecorder-2026-10-26-19-49-56-813_20261026_195322.mp3', c: 'Chéco.png' },
    { t: "La Maison d'en face — Tome 1", d: "Associée au premier tome de La Maison d'en face", f: 'audio/Screenrecorder-2026-10-26-19-29-27-868_20261026_193345.mp3', c: "La-maison-d'en-face.png" },
    { t: "Je ne suis pas ce qu'ils ont fait de moi", d: 'Associée au roman du même titre', f: 'audio/Screenrecorder-2026-10-26-20-02-25-196_20261026_200549.mp3', c: "Je-ne-suis-pas-ce-qu'ils-ont-fait-de-moi.png" },
    { t: "La Maison d'en face — Tome 2", d: "Associée au deuxième tome de La Maison d'en face", f: 'audio/Screenrecorder-2026-10-26-20-07-55-169_20261026_201002.mp3', c: "La-maison-d'en-face.png" },
    { t: "La Maison d'en face — Tome 3", d: "Associée au troisième tome de La Maison d'en face", f: 'audio/Screenrecorder-2026-10-26-20-20-27-633_20261026_202339.mp3', c: "La-maison-d'en-face.png" }
  ];
  $('#v-musiques').innerHTML = `<div class="simple"><h2>Musiques &amp; Chansons</h2>
    <p style="margin-bottom:12px"><b style="color:var(--or2)">Une chanson, un roman, une émotion.</b><br>Les histoires se lisent… et se vivent aussi en musique.</p>
    ${CHANSONS.map(c => `<div class="mu-carte"><div class="couv"><img src="${esc(c.c)}" alt="" onerror="this.remove()"></div>
      <div><b>${esc(c.t)}</b><small>${esc(c.d)}</small><audio controls preload="none" src="${esc(c.f)}"></audio></div></div>`).join('')}</div>`;
})();
