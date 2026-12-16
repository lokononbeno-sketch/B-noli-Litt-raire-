// Confort d'utilisation de Benoli Littéraire :
// 1. photos de profil et de couverture en grand (avec « Changer » et « Supprimer » sur ton propre profil)
// 2. dans la fiche d'un roman : partager, favori, statut de lecture, « Je l'ai »
// 3. note moyenne en étoiles sur les couvertures du catalogue
// 4. page d'installation de l'application
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const etoiles = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  const lienSite = () => location.origin + location.pathname;
  const BUCKET = 'profils-medias';

  const style = document.createElement('style');
  style.textContent = `
    #lightbox{position:fixed;inset:0;z-index:100;background:rgba(2,4,12,.94);display:none;flex-direction:column;align-items:center;justify-content:center;padding:16px;box-sizing:border-box}
    #lightbox.ouvert{display:flex}
    #lightbox img{max-width:100%;max-height:78vh;border-radius:12px;object-fit:contain;box-shadow:0 10px 40px rgba(0,0,0,.6)}
    #lightbox.rond img{border-radius:50%;width:min(86vw,420px);height:min(86vw,420px);object-fit:cover;border:3px solid var(--or)}
    .lb-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:14px;width:40px;height:40px;border-radius:50%;border:1px solid var(--or);background:rgba(8,12,29,.8);color:#fff;font-size:1.1rem;cursor:pointer}
    .lb-actions{display:flex;gap:10px;margin-top:16px}
    .lb-actions button{padding:11px 16px;border-radius:999px;border:1px solid var(--or);background:#10152a;color:#fff;font-weight:700;cursor:pointer;font-size:.86rem}
    .lb-actions button.sup{border-color:#a84457;color:#ffd3da}
    .pf-avatar,.pf-couv{cursor:zoom-in}
    .fo{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 4px}
    .fo-btn,.fo select{padding:9px 13px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.8rem;font:inherit;font-size:.8rem}
    .fo-btn.actif{background:var(--vert2);border-color:var(--or);color:#fff}
    .fo-ok{color:var(--or2);font-size:.76rem}
    .note-roman{margin:4px 0 0!important;font-size:.76rem!important;color:var(--or2)!important}
    .note-roman i{font-style:normal;color:var(--doux)}
    .inst{max-width:560px;margin:auto}
    .inst h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 8px}
    .inst p{color:var(--doux);line-height:1.55;font-size:.9rem;margin:0 0 12px}
    .inst .carte{padding:14px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:12px;color:#e5e7ef;font-size:.88rem;line-height:1.6}
    .inst .carte b{color:var(--or2)}
    .inst ul{margin:6px 0 0;padding-left:18px;color:#e5e7ef;font-size:.88rem;line-height:1.7}
  `;
  document.head.appendChild(style);

  /* ================= 1. Photos en grand ================= */
  const lb = document.createElement('div');
  lb.id = 'lightbox';
  lb.innerHTML = '<button class="lb-x" aria-label="Fermer">✕</button><img alt=""><div class="lb-actions"></div>';
  document.body.appendChild(lb);
  const fermerLb = () => lb.classList.remove('ouvert');
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lb-x')) fermerLb(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerLb(); });

  function ouvrirLb(url, type, proprio) {
    lb.classList.toggle('rond', type === 'avatar');
    lb.querySelector('img').src = url;
    lb.querySelector('img').alt = type === 'avatar' ? 'Photo de profil' : 'Photo de couverture';
    const actions = lb.querySelector('.lb-actions');
    actions.innerHTML = proprio ? '<button data-lb-changer="1">📷 Changer</button><button class="sup" data-lb-supprimer="1">🗑️ Supprimer</button>' : '';
    actions.onclick = async e => {
      const champ = type === 'avatar' ? 'avatar_path' : 'cover_path';
      if (e.target.closest('[data-lb-changer]')) {
        fermerLb();
        const input = document.getElementById(type === 'avatar' ? 'pf-fichier-avatar' : 'pf-fichier-couv');
        if (input) input.click();
        return;
      }
      if (e.target.closest('[data-lb-supprimer]')) {
        if (!window.confirm('Supprimer cette photo ?')) return;
        const { data: { user } } = await sb.auth.getUser();
        if (!user) return;
        const { error } = await sb.from('reader_profiles').update({ [champ]: null, updated_at: new Date().toISOString() }).eq('id', user.id);
        if (error) { window.alert('Suppression impossible : ' + error.message); return; }
        const m = url.split('/' + BUCKET + '/')[1];
        if (m) sb.storage.from(BUCKET).remove([decodeURIComponent(m.split('?')[0])]);
        fermerLb();
        if (window.ProfilBenoli) window.ProfilBenoli.afficher($('#v-espace'), { user });
      }
    };
    lb.classList.add('ouvert');
  }

  document.addEventListener('click', e => {
    if (e.target.closest('.pf-cam')) return;
    const el = e.target.closest('.pf-avatar, .pf-couv');
    if (!el) return;
    const type = el.classList.contains('pf-avatar') ? 'avatar' : 'couverture';
    const m = /url\(["']?(.*?)["']?\)/.exec(el.style.backgroundImage || '');
    const proprio = !!el.closest('#v-espace');
    if (!m) {
      // Pas encore de photo : sur ton profil, un clic ouvre directement le choix d'une image
      if (proprio) { const input = document.getElementById(type === 'avatar' ? 'pf-fichier-avatar' : 'pf-fichier-couv'); if (input) input.click(); }
      return;
    }
    ouvrirLb(m[1], type, proprio);
  });

  /* ================= 2. Outils dans la fiche d'un roman ================= */
  let jetonFiche = 0;
  const ouvrirFicheAvant = ouvrirFiche;
  ouvrirFiche = function (id) {
    ouvrirFicheAvant(id);
    ajouterOutilsFiche(id);
  };

  async function ajouterOutilsFiche(id) {
    const actions = document.querySelector('#ficheContenu .actions');
    const r = ROMANS.find(x => x.id === id);
    if (!actions || !r) return;
    const jeton = ++jetonFiche;
    const ancien = document.getElementById('fiche-outils');
    if (ancien) ancien.remove();
    const boite = document.createElement('div');
    boite.id = 'fiche-outils';
    boite.className = 'fo';
    boite.dataset.roman = id;
    boite.innerHTML = '<button class="fo-btn" data-fo-partager="1">📤 Partager</button><span id="fo-biblio"></span>';
    actions.after(boite);
    if (String(id).startsWith('nouveau-')) return;
    const { data: { session } } = await sb.auth.getSession();
    if (jeton !== jetonFiche) return;
    const zone = document.getElementById('fo-biblio');
    if (!zone) return;
    if (!session) {
      zone.innerHTML = '<button class="fo-btn" data-fo-connexion="1">❤️ Classer ce roman</button>';
      return;
    }
    const { data } = await sb.from('reader_library').select('statut,favori,possede').eq('user_id', session.user.id).eq('roman_id', id).maybeSingle();
    if (jeton !== jetonFiche) return;
    boite.dataset.etat = JSON.stringify(data || { statut: null, favori: false, possede: false });
    dessinerBiblio();
  }

  function dessinerBiblio() {
    const boite = document.getElementById('fiche-outils');
    const zone = document.getElementById('fo-biblio');
    if (!boite || !zone) return;
    const e = JSON.parse(boite.dataset.etat || '{}');
    const st = e.statut || '';
    zone.innerHTML = `<button class="fo-btn ${e.favori ? 'actif' : ''}" data-fo-favori="1">❤️ Favori</button>
      <select data-fo-statut="1" aria-label="Statut de lecture"><option value="">Statut…</option><option value="a_lire" ${st === 'a_lire' ? 'selected' : ''}>À lire</option><option value="en_cours" ${st === 'en_cours' ? 'selected' : ''}>En cours</option><option value="termine" ${st === 'termine' ? 'selected' : ''}>Terminé</option></select>
      <button class="fo-btn ${e.possede ? 'actif' : ''}" data-fo-possede="1">📘 Je l'ai</button><span class="fo-ok" id="fo-ok"></span>`;
  }

  async function enregistrerBiblio(changements) {
    const boite = document.getElementById('fiche-outils');
    if (!boite) return;
    const id = boite.dataset.roman;
    const { data: { session } } = await sb.auth.getSession();
    if (!session) return;
    const cur = JSON.parse(boite.dataset.etat || '{}');
    const nv = Object.assign({ statut: null, favori: false, possede: false }, cur, changements);
    const vide = !nv.statut && !nv.favori && !nv.possede;
    const res = vide
      ? await sb.from('reader_library').delete().match({ user_id: session.user.id, roman_id: id })
      : await sb.from('reader_library').upsert({ user_id: session.user.id, roman_id: id, statut: nv.statut || null, favori: !!nv.favori, possede: !!nv.possede, updated_at: new Date().toISOString() }, { onConflict: 'user_id,roman_id' });
    if (res.error) { window.alert('Action impossible : ' + res.error.message); return; }
    boite.dataset.etat = JSON.stringify(nv);
    dessinerBiblio();
    const ok = document.getElementById('fo-ok');
    if (ok) { ok.textContent = 'Enregistré ✓'; setTimeout(() => { if (ok.isConnected) ok.textContent = ''; }, 1800); }
  }

  document.addEventListener('click', async e => {
    const boite = e.target.closest('#fiche-outils');
    if (!boite) return;
    if (e.target.closest('[data-fo-partager]')) {
      const r = ROMANS.find(x => x.id === boite.dataset.roman);
      if (!r) return;
      const texte = '📖 « ' + r.titre + ' » de Lokonon B. Tiziano, à découvrir sur Benoli Littéraire.';
      try {
        if (navigator.share) await navigator.share({ title: r.titre, text: texte, url: lienSite() });
        else window.open('https://wa.me/?text=' + encodeURIComponent(texte + '\n' + lienSite()), '_blank', 'noopener');
      } catch (err) { /* partage annulé */ }
      return;
    }
    if (e.target.closest('[data-fo-connexion]')) {
      const fermer = document.getElementById('fermerFiche');
      if (fermer) fermer.click();
      aller('espace');
      return;
    }
    const cur = JSON.parse(boite.dataset.etat || '{}');
    if (e.target.closest('[data-fo-favori]')) enregistrerBiblio({ favori: !cur.favori });
    else if (e.target.closest('[data-fo-possede]')) enregistrerBiblio({ possede: !cur.possede });
  });
  document.addEventListener('change', e => {
    if (e.target.matches('#fiche-outils [data-fo-statut]')) enregistrerBiblio({ statut: e.target.value || null });
  });

  /* ================= 3. Notes sur les couvertures du catalogue ================= */
  let notes = null, notesLe = 0;
  async function chargerNotes() {
    if (notes && Date.now() - notesLe < 60000) return notes;
    const { data, error } = await sb.from('roman_avis').select('roman_id,note').eq('statut', 'approved').limit(5000);
    if (error) return notes || {};
    notes = {};
    (data || []).forEach(a => { (notes[a.roman_id] = notes[a.roman_id] || []).push(a.note); });
    notesLe = Date.now();
    return notes;
  }
  function appliquerNotes() {
    if (!notes) return;
    document.querySelectorAll('#grilleCatalogue .carte-roman').forEach(c => {
      const ancien = c.querySelector('.note-roman');
      if (ancien) ancien.remove();
      const n = notes[c.dataset.fiche] || [];
      const info = c.querySelector('.info');
      if (!n.length || !info) return;
      const m = n.reduce((s, x) => s + x, 0) / n.length;
      const p = document.createElement('p');
      p.className = 'note-roman';
      p.innerHTML = etoiles(Math.round(m)) + ' ' + m.toFixed(1).replace('.', ',') + ' <i>(' + n.length + ')</i>';
      info.appendChild(p);
    });
  }
  const rendreCatalogueAvant = rendreCatalogue;
  rendreCatalogue = function () {
    rendreCatalogueAvant();
    appliquerNotes();
    chargerNotes().then(appliquerNotes);
  };
  chargerNotes().then(appliquerNotes);

  /* ================= 4. Page d'installation de l'application ================= */
  const pageApk = $('#v-apk');
  let invite = null;
  const installee = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;

  function rendreInstallation() {
    if (!pageApk) return;
    pageApk.innerHTML = `<div class="inst"><h2>📱 Application Benoli Littéraire</h2>
      <p>Installe Benoli Littéraire sur l'écran d'accueil de ton téléphone : accès direct, plein écran, alertes dans l'application, et les pages déjà visitées restent disponibles même avec une mauvaise connexion.</p>
      ${installee() ? '<div class="carte">✅ <b>L\'application est déjà installée</b> sur cet appareil.</div>'
        : invite ? '<button class="btn-or" id="inst-btn" type="button" style="width:100%;margin-bottom:12px">📲 Installer l\'application</button>' : ''}
      <div class="carte"><b>Android (Chrome)</b><br>Touche le menu ⋮ en haut à droite, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».</div>
      <div class="carte"><b>iPhone (Safari)</b><br>Touche le bouton Partager, puis « Sur l'écran d'accueil ».</div>
      <div class="carte"><b>Pourquoi l'installer ?</b><ul><li>Ouverture en un clic, comme une vraie application</li><li>Notifications des abonnés, avis et réponses</li><li>Plus rapide à charger</li></ul></div>
      <button class="btn-line" id="inst-inviter" type="button" style="width:100%">💬 Inviter un ami sur WhatsApp</button></div>`;
  }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; rendreInstallation(); });
  window.addEventListener('appinstalled', () => { invite = null; rendreInstallation(); });
  if (pageApk) {
    pageApk.addEventListener('click', async e => {
      if (e.target.closest('#inst-btn') && invite) {
        invite.prompt();
        try { await invite.userChoice; } catch (err) { /* ignoré */ }
        invite = null;
        rendreInstallation();
      }
      if (e.target.closest('#inst-inviter')) {
        const texte = 'Découvre Benoli Littéraire : des histoires, des émotions, un univers. 📚';
        try {
          if (navigator.share) await navigator.share({ title: 'Benoli Littéraire', text: texte, url: lienSite() });
          else window.open('https://wa.me/?text=' + encodeURIComponent(texte + '\n' + lienSite()), '_blank', 'noopener');
        } catch (err) { /* partage annulé */ }
      }
    });
    rendreInstallation();
  }
})();
