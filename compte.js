// Espace lecteur de Benoli Littéraire : inscription, connexion, profil
// Remplit la section « Connexion » déjà prévue dans index.html (l'interface ne change pas).
// Une fois connecté, l'affichage du profil est confié à profil.js (si disponible).
(function () {
  'use strict';
  const zone = document.querySelector('#v-espace');
  if (!zone || typeof sb === 'undefined' || !sb) return;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let onglet = 'connexion';
  let recuperation = false;
  let occupe = false;

  const style = document.createElement('style');
  style.textContent = `
    .cp{max-width:520px;margin:auto}
    .cp h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .cp .doux{color:var(--doux);font-size:.9rem;margin-bottom:12px}
    .cp-onglets{display:flex;gap:8px;margin:14px 0}
    .cp-onglets button{flex:1;padding:10px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font-weight:700;cursor:pointer}
    .cp-onglets button.actif{background:linear-gradient(120deg,var(--or2),var(--or));color:#1a1405;border-color:var(--or2)}
    .cp form{display:grid;gap:11px}
    .cp label{display:grid;gap:5px;font-size:.84rem;font-weight:650;color:#e5e7ef}
    .cp input{width:100%;padding:12px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit}
    .cp .titre{margin:10px 0 0;color:var(--or2);font-weight:800;font-size:.82rem;letter-spacing:.08em;text-transform:uppercase}
    .cp .grille{display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .cp-statut{padding:11px;border-radius:10px;background:#10152a;border:1px solid var(--trait);font-size:.88rem;margin:12px 0;display:none;line-height:1.45}
    .cp-statut.erreur{display:block;background:#4a1f2a;border-color:#a84457;color:#ffd3da}
    .cp-statut.ok{display:block;background:var(--vert2);border-color:var(--or);color:#fff}
    .cp-statut.info{display:block}
    .cp .lien{background:none;border:0;color:var(--or2);text-decoration:underline;font:inherit;cursor:pointer;margin-top:8px}
    .cp .carte{padding:14px;border:1px solid var(--trait);border-radius:14px;background:var(--carte);margin-bottom:14px}
    .cp .carte b{color:#fff}
    @media(max-width:420px){.cp .grille{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);

  const message = e => {
    const m = String((e && e.message) || '');
    if (/email not confirmed/i.test(m)) return "Ton adresse e-mail n'est pas encore confirmée. Vérifie ta boîte de réception.";
    if (/invalid login credentials/i.test(m)) return 'E-mail ou mot de passe incorrect.';
    if (/already registered|already exists/i.test(m)) return 'Cette adresse e-mail a déjà un compte. Connecte-toi.';
    if (/invalid email/i.test(m)) return "L'adresse e-mail n'est pas valide.";
    if (/password/i.test(m)) return 'Le mot de passe doit contenir au moins 8 caractères.';
    if (/rate limit|too many/i.test(m)) return 'Trop de tentatives. Attends quelques minutes avant de réessayer.';
    return m || 'Une erreur est survenue. Réessaie dans un instant.';
  };
  const statut = (texte, type) => {
    const el = document.getElementById('cp-statut');
    if (el) { el.className = 'cp-statut ' + (type || 'info'); el.textContent = texte; }
  };
  const pastille = pseudo => {
    const b = document.querySelector('.pill[data-aller="espace"]');
    if (b) b.textContent = pseudo ? '👤 ' + pseudo : 'Connexion';
  };

  function formulaireAuth() {
    const inscription = onglet === 'inscription';
    zone.innerHTML = `<div class="cp">
      <h2>${inscription ? 'Créer mon compte lecteur' : 'Connexion'}</h2>
      <p class="doux">${inscription ? 'Rejoins la communauté Benoli et crée ton espace personnel.' : 'Retrouve ton espace lecteur.'}</p>
      <div class="cp-onglets"><button data-onglet="connexion" class="${inscription ? '' : 'actif'}">Connexion</button><button data-onglet="inscription" class="${inscription ? 'actif' : ''}">Inscription</button></div>
      <form id="cp-form" novalidate>
        ${inscription ? `
          <div class="titre">Identité</div>
          <div class="grille">
            <label>Nom *<input id="cp-nom" maxlength="80" autocomplete="family-name"></label>
            <label>Prénom *<input id="cp-prenom" maxlength="80" autocomplete="given-name"></label>
          </div>
          <label>Pseudonyme public *<input id="cp-pseudo" maxlength="40" autocomplete="nickname" placeholder="Affiché dans la communauté"></label>
          <label>Téléphone / WhatsApp *<input id="cp-tel" type="tel" maxlength="30" autocomplete="tel" placeholder="+229 …"></label>
          <div class="titre">Facultatif</div>
          <label>Lien Facebook<input id="cp-fb" type="url" maxlength="500" placeholder="https://facebook.com/…"></label>
          <label>Lieu de résidence<input id="cp-lieu" maxlength="160" placeholder="Ville, quartier, pays"></label>
          <div class="titre">Connexion</div>` : ''}
        <label>Adresse e-mail *<input id="cp-email" type="email" autocomplete="email" placeholder="exemple@email.com"></label>
        <label>Mot de passe *<input id="cp-mdp" type="password" autocomplete="${inscription ? 'new-password' : 'current-password'}" placeholder="${inscription ? '8 caractères minimum' : 'Ton mot de passe'}"></label>
        <button class="btn-or" type="submit" style="width:100%">${inscription ? 'Créer mon compte' : 'Me connecter'}</button>
      </form>
      ${inscription ? '' : '<button class="lien" id="cp-oubli" type="button">Mot de passe oublié ?</button>'}
      <p id="cp-statut" class="cp-statut" role="status"></p></div>`;
  }

  function formulaireNouveauMdp() {
    zone.innerHTML = `<div class="cp"><h2>Nouveau mot de passe</h2>
      <form id="cp-nouveau" novalidate><label>Nouveau mot de passe *<input id="cp-mdp1" type="password" autocomplete="new-password" placeholder="8 caractères minimum"></label>
      <button class="btn-or" type="submit" style="width:100%">Enregistrer</button></form>
      <p id="cp-statut" class="cp-statut" role="status"></p></div>`;
  }

  async function enregistrerProfil(user, v) {
    const pub = await sb.from('reader_profiles').upsert({ id: user.id, pseudonym: v.pseudonym, gender: v.gender || null }, { onConflict: 'id' });
    if (pub.error) throw pub.error;
    const priv = await sb.from('reader_private_profiles').upsert({
      id: user.id,
      first_name: v.first_name || null,
      last_name: v.last_name || null,
      whatsapp: v.whatsapp || null,
      facebook_url: v.facebook_url || null,
      residence: v.residence || null,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
    if (priv.error) throw priv.error;
  }

  async function afficher() {
    if (recuperation) { formulaireNouveauMdp(); return; }
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { pastille(null); formulaireAuth(); return; }
      const user = session.user;
      // Profil complet (photo, bibliothèque, badges) : confié à profil.js
      if (window.ProfilBenoli) {
        await window.ProfilBenoli.afficher(zone, { user, pastille });
        return;
      }
      const [pub, priv] = await Promise.all([
        sb.from('reader_profiles').select('pseudonym,gender').eq('id', user.id).maybeSingle(),
        sb.from('reader_private_profiles').select('first_name,last_name,whatsapp,facebook_url,residence').eq('id', user.id).maybeSingle()
      ]);
      const p = pub.data || {};
      const q = priv.data || {};
      const pseudo = p.pseudonym || (user.user_metadata && user.user_metadata.pseudonym) || user.email.split('@')[0];
      pastille(pseudo);
      zone.innerHTML = `<div class="cp">
        <h2>Bienvenue, ${esc(pseudo)} 👋</h2>
        <div class="carte"><b>${esc(user.email)}</b><br><span class="doux">Ton espace lecteur est actif.</span></div>
        <form id="cp-edition" novalidate>
          <div class="grille">
            <label>Nom<input id="cp-nom" maxlength="80" value="${esc(q.last_name)}"></label>
            <label>Prénom<input id="cp-prenom" maxlength="80" value="${esc(q.first_name)}"></label>
          </div>
          <label>Pseudonyme public<input id="cp-pseudo" maxlength="40" value="${esc(pseudo)}"></label>
          <label>Téléphone / WhatsApp<input id="cp-tel" type="tel" maxlength="30" value="${esc(q.whatsapp)}"></label>
          <label>Lien Facebook<input id="cp-fb" type="url" maxlength="500" value="${esc(q.facebook_url)}" placeholder="https://facebook.com/…"></label>
          <label>Lieu de résidence<input id="cp-lieu" maxlength="160" value="${esc(q.residence)}"></label>
          <button class="btn-or" type="submit" style="width:100%">Enregistrer mes modifications</button>
        </form>
        <p id="cp-statut" class="cp-statut" role="status"></p>
        <button class="btn-line" id="cp-sortir" type="button" style="width:100%;margin-top:6px">Se déconnecter</button></div>`;
      if (pub.error || priv.error) statut("Impossible de charger tout ton profil pour l'instant.", 'erreur');
    } catch (e) {
      zone.innerHTML = '<div class="cp"><p class="cp-statut erreur" style="display:block">Impossible de charger ton espace : ' + esc(message(e)) + '</p></div>';
    }
  }

  zone.addEventListener('click', async e => {
    const o = e.target.closest('[data-onglet]');
    if (o) { onglet = o.dataset.onglet; formulaireAuth(); return; }
    if (e.target.closest('#cp-sortir')) {
      try { const { error } = await sb.auth.signOut(); if (error) throw error; onglet = 'connexion'; await afficher(); }
      catch (err) { statut(message(err), 'erreur'); }
      return;
    }
    if (e.target.closest('#cp-oubli')) {
      const email = (document.getElementById('cp-email').value || '').trim();
      if (!email) { statut("Saisis d'abord ton adresse e-mail.", 'erreur'); return; }
      try {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
        if (error) throw error;
        statut("Si cette adresse correspond à un compte, un e-mail de récupération vient d'être envoyé.", 'ok');
      } catch (err) { statut(message(err), 'erreur'); }
    }
  });

  zone.addEventListener('submit', async e => {
    // Les formulaires du profil (identifiants « pf-… ») sont gérés par profil.js
    if (e.target.id && e.target.id.indexOf('pf-') === 0) return;
    e.preventDefault();
    if (occupe) return;
    occupe = true;
    const bouton = e.target.querySelector('button[type="submit"]');
    const texteBouton = bouton && bouton.textContent;
    if (bouton) { bouton.disabled = true; bouton.textContent = 'Patiente…'; }
    const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
    try {
      if (e.target.id === 'cp-nouveau') {
        const mdp = document.getElementById('cp-mdp1').value;
        if (mdp.length < 8) throw new Error('password');
        const { error } = await sb.auth.updateUser({ password: mdp });
        if (error) throw error;
        recuperation = false;
        await afficher();
        return;
      }
      if (e.target.id === 'cp-edition') {
        const { data: { user } } = await sb.auth.getUser();
        if (!user) throw new Error('Reconnecte-toi pour modifier ton profil.');
        const v = { first_name: val('cp-prenom'), last_name: val('cp-nom'), pseudonym: val('cp-pseudo'), whatsapp: val('cp-tel'), facebook_url: val('cp-fb'), residence: val('cp-lieu') };
        if (v.pseudonym.length < 2) throw new Error('Le pseudonyme doit contenir au moins 2 caractères.');
        if (v.facebook_url && !/^https?:\/\//i.test(v.facebook_url)) throw new Error('Le lien Facebook doit commencer par https://');
        await enregistrerProfil(user, v);
        await afficher();
        statut('Profil mis à jour avec succès.', 'ok');
        return;
      }
      // Connexion ou inscription
      const email = val('cp-email');
      const mdp = document.getElementById('cp-mdp').value;
      if (!email || !document.getElementById('cp-email').checkValidity()) throw new Error('invalid email');
      if (onglet === 'inscription') {
        const v = { first_name: val('cp-prenom'), last_name: val('cp-nom'), pseudonym: val('cp-pseudo'), whatsapp: val('cp-tel'), facebook_url: val('cp-fb'), residence: val('cp-lieu') };
        if (!v.first_name || !v.last_name) throw new Error('Renseigne ton nom et ton prénom.');
        if (v.pseudonym.length < 2) throw new Error('Le pseudonyme doit contenir au moins 2 caractères.');
        if (!v.whatsapp) throw new Error('Renseigne ton numéro de téléphone ou WhatsApp.');
        if (v.facebook_url && !/^https?:\/\//i.test(v.facebook_url)) throw new Error('Le lien Facebook doit commencer par https://');
        if (mdp.length < 8) throw new Error('password');
        const { data, error } = await sb.auth.signUp({
          email, password: mdp,
          options: { emailRedirectTo: location.origin + location.pathname, data: v }
        });
        if (error) throw error;
        if (data.session && data.user) {
          await enregistrerProfil(data.user, v);
          await afficher();
        } else {
          statut('Compte créé ! Vérifie ta boîte e-mail pour confirmer ton adresse, puis connecte-toi.', 'ok');
          if (bouton) { bouton.disabled = false; bouton.textContent = texteBouton; }
        }
      } else {
        if (!mdp) throw new Error('Saisis ton mot de passe.');
        const { data, error } = await sb.auth.signInWithPassword({ email, password: mdp });
        if (error) throw error;
        // Première connexion après confirmation : on crée le profil à partir des infos d'inscription
        const m = data.user.user_metadata || {};
        const { data: dejaLa } = await sb.from('reader_profiles').select('id').eq('id', data.user.id).maybeSingle();
        if (!dejaLa) {
          await enregistrerProfil(data.user, {
            pseudonym: m.pseudonym || data.user.email.split('@')[0],
            first_name: m.first_name, last_name: m.last_name, whatsapp: m.whatsapp,
            facebook_url: m.facebook_url, residence: m.residence
          });
        }
        await afficher();
      }
    } catch (err) {
      statut(message(err), 'erreur');
      if (bouton) { bouton.disabled = false; bouton.textContent = texteBouton; }
    } finally {
      occupe = false;
    }
  });

  sb.auth.onAuthStateChange(evt => {
    if (evt === 'PASSWORD_RECOVERY') recuperation = true;
    if (evt === 'SIGNED_OUT' || evt === 'PASSWORD_RECOVERY') setTimeout(afficher, 0);
  });

  afficher();
})();
