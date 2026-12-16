// Benoli Littéraire : « Versions livre » (format A5)
// Page publique : chaque roman avec son statut (bientôt disponible, précommande, disponible, épuisé) et son prix.
// L'administrateur modifie le statut, le prix, le nombre de pages, un lien de commande et une note, directement sur la page.
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const WHATSAPP_AUTEUR = '2290149293939';
  const STATUTS = {
    bientot: { label: '🕓 Bientôt disponible', court: 'Bientôt disponible' },
    precommande: { label: '📝 Précommande ouverte', court: 'Précommande ouverte' },
    disponible: { label: '✅ Disponible', court: 'Disponible' },
    epuise: { label: '⛔ Épuisé', court: 'Épuisé' }
  };
  const etat = { admin: false };

  const style = document.createElement('style');
  style.textContent = `
    .lv{max-width:560px;margin:auto;padding-bottom:30px}
    .lv h2{font:700 1.5rem Georgia,serif;color:#fff;margin:6px 0 4px}
    .lv-intro{color:var(--doux);font-size:.9rem;line-height:1.55;margin:0 0 14px}
    .lv-intro b{color:var(--or2)}
    .lv-carte{display:grid;grid-template-columns:92px 1fr;gap:12px;padding:12px;border:1px solid var(--trait);border-radius:16px;background:var(--carte);margin-bottom:12px}
    .lv-carte .couv{width:92px;border-radius:6px;box-shadow:none}
    .lv-carte h3{margin:0 0 6px;font:600 1rem/1.25 Georgia,serif;color:#fff}
    .lv-badge{display:inline-block;padding:4px 9px;border-radius:999px;font-size:.72rem;font-weight:700;border:1px solid var(--or);color:var(--or2);background:rgba(212,168,67,.14)}
    .lv-badge.disponible{background:var(--vert2);color:#fff}
    .lv-badge.epuise{border-color:#a84457;color:#ffd3da;background:#4a1f2a}
    .lv-prix{margin:8px 0 2px;color:#fff;font-size:.92rem}
    .lv-prix small{color:var(--doux)}
    .lv-meta{color:var(--doux);font-size:.76rem;margin:2px 0}
    .lv-note{color:#e5e7ef;font-size:.82rem;line-height:1.45;margin:6px 0 0}
    .lv-actions{margin-top:8px}
    .lv-btn{display:inline-block;padding:9px 13px;margin:4px 6px 0 0;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font:inherit;font-size:.8rem;text-decoration:none}
    .lv-btn.or{background:var(--or);border-color:var(--or);color:#14182a;font-weight:700}
    .lv-edit{grid-column:1 / -1;margin-top:2px;border-top:1px dashed var(--trait);padding-top:8px}
    .lv-edit summary{cursor:pointer;color:var(--or2);font-size:.82rem}
    .lv-edit label{display:block;margin-top:8px;color:var(--doux);font-size:.76rem}
    .lv-edit input,.lv-edit select{width:100%;box-sizing:border-box;padding:10px;margin-top:3px;border-radius:10px;border:1px solid var(--trait);background:#10152a;color:var(--texte);font:inherit}
    .lv-msg{display:block;margin-top:6px;font-size:.8rem}
    .lv-msg.ok{color:#9be7b5}.lv-msg.erreur{color:#ffb4c0}
  `;
  document.head.appendChild(style);

  async function verifierAdmin() {
    try {
      const { data: { session } } = await sb.auth.getSession();
      if (!session) { etat.admin = false; return; }
      const { data } = await sb.from('benoli_admins').select('user_id').eq('user_id', session.user.id).maybeSingle();
      etat.admin = !!data;
    } catch (e) { etat.admin = false; }
  }

  // Entrée de menu, juste sous « Bibliothèque »
  function ajouterMenu() {
    if (document.querySelector('.menu-panneau a[data-aller="livres"]')) return;
    const biblio = document.querySelector('.menu-panneau a[data-aller="bibliotheque"]');
    if (!biblio) return;
    const a = document.createElement('a');
    a.dataset.aller = 'livres';
    a.textContent = '📖 Versions livre (format A5)';
    biblio.after(a);
  }
  ajouterMenu();

  if (!$('#v-livres')) {
    const s = document.createElement('section');
    s.className = 'vue';
    s.id = 'v-livres';
    const apres = $('#v-espace') || $('#v-faq');
    if (apres) apres.after(s); else document.body.appendChild(s);
  }
  const allerAvant = aller;
  aller = function (vue) {
    allerAvant(vue);
    if (vue === 'livres') rendreLivres();
  };

  const prixTexte = n => Number(n).toLocaleString('fr-FR') + ' FCFA';

  function carte(r, l) {
    const statut = l && STATUTS[l.statut] ? l.statut : 'bientot';
    const prix = l && l.prix != null ? l.prix : null;
    const commandable = (statut === 'precommande' || statut === 'disponible');
    const verbe = statut === 'precommande' ? 'précommander' : 'commander';
    const message = 'Bonjour, je souhaite ' + verbe + ' le livre « ' + r.titre + ' » (format A5).';
    const lienCommande = l && l.lien_commande ? l.lien_commande : 'https://wa.me/' + WHATSAPP_AUTEUR + '?text=' + encodeURIComponent(message);
    const edition = etat.admin ? `<details class="lv-edit"><summary>✏️ Modifier cette fiche (administrateur)</summary>
        <label>Statut<select data-f="statut">${Object.keys(STATUTS).map(k => `<option value="${k}" ${k === statut ? 'selected' : ''}>${esc(STATUTS[k].court)}</option>`).join('')}</select></label>
        <label>Prix du livre (FCFA, laisse vide si pas encore fixé)<input data-f="prix" type="number" min="0" step="50" inputmode="numeric" value="${prix != null ? esc(prix) : ''}"></label>
        <label>Nombre de pages (facultatif)<input data-f="pages" type="number" min="1" max="4999" inputmode="numeric" value="${l && l.pages ? esc(l.pages) : ''}"></label>
        <label>Lien de commande (facultatif, sinon WhatsApp)<input data-f="lien" type="url" placeholder="https://" value="${l ? esc(l.lien_commande) : ''}"></label>
        <label>Note affichée aux lecteurs (300 caractères max)<input data-f="note" type="text" maxlength="300" value="${l ? esc(l.note) : ''}"></label>
        <button class="lv-btn or" type="button" data-lv-save="${esc(r.id)}">Enregistrer</button><span class="lv-msg" data-msg></span></details>` : '';
    return `<article class="lv-carte" data-roman="${esc(r.id)}">
      <div class="couv"><img src="${esc(r.couverture)}" alt="Couverture de ${esc(r.titre)}" onerror="this.remove()"><div class="sans-image">${esc(r.titre)}</div></div>
      <div><h3>${esc(r.titre)}</h3>
        <span class="lv-badge ${statut}">${esc(STATUTS[statut].label)}</span>
        <p class="lv-prix">${prix != null ? '<b>' + esc(prixTexte(prix)) + '</b> <small>· livre A5' + (statut === 'bientot' ? ' (prix prévu)' : '') + '</small>' : '<small>Prix du livre : à venir</small>'}</p>
        ${l && l.pages ? `<p class="lv-meta">${esc(l.pages)} pages · format A5</p>` : ''}
        ${l && l.note ? `<p class="lv-note">${esc(l.note)}</p>` : ''}
        <div class="lv-actions">${commandable ? `<a class="lv-btn or" href="${esc(lienCommande)}" target="_blank" rel="noopener">${statut === 'precommande' ? '📝 Précommander' : '🛒 Commander'}</a>` : ''}<button class="lv-btn" type="button" data-fiche="${esc(r.id)}">📱 Version PDF</button></div></div>
      ${edition}</article>`;
  }

  async function rendreLivres(messages) {
    const zone = $('#v-livres');
    if (!zone) return;
    await verifierAdmin();
    const romans = (typeof ROMANS !== 'undefined') ? ROMANS.filter(r => !String(r.id).startsWith('nouveau-')) : [];
    const { data, error } = await sb.from('benoli_livres').select('*');
    const par = {};
    (data || []).forEach(l => { par[l.roman_id] = l; });
    zone.innerHTML = `<div class="lv"><h2>📖 Versions livre</h2>
      <p class="lv-intro">Tes romans préférés bientôt en <b>livre papier, format A5</b>. Pour l’instant, les romans sont disponibles uniquement en <b>version PDF</b> : retrouve-les dans la Bibliothèque. Les prix et les dates seront annoncés ici.</p>
      ${error ? '<p class="lv-intro">Les informations sur les livres sont indisponibles pour le moment.</p>' : ''}
      ${romans.map(r => carte(r, par[r.id])).join('')}</div>`;
    if (messages) Object.keys(messages).forEach(id => {
      const m = zone.querySelector('[data-roman="' + CSS.escape(id) + '"] [data-msg]');
      if (m) { m.className = 'lv-msg ' + messages[id].type; m.textContent = messages[id].texte; const d = m.closest('details'); if (d) d.open = true; }
    });
  }

  $('#v-livres').addEventListener('click', async e => {
    const b = e.target.closest('[data-lv-save]');
    if (!b) return;
    const id = b.dataset.lvSave;
    const bloc = b.closest('details');
    const val = f => bloc.querySelector('[data-f="' + f + '"]').value.trim();
    const msg = bloc.querySelector('[data-msg]');
    const erreur = t => { msg.className = 'lv-msg erreur'; msg.textContent = t; };
    const entier = (txt, nom, max) => {
      if (txt === '') return null;
      const n = Number(txt);
      if (!Number.isFinite(n) || n < 0 || n > max) throw new Error(nom + ' invalide.');
      return Math.round(n);
    };
    let ligne;
    try {
      const lien = val('lien');
      if (lien && !/^https:\/\//i.test(lien)) throw new Error('Le lien doit commencer par https://');
      ligne = { roman_id: id, statut: val('statut'), prix: entier(val('prix'), 'Le prix', 10000000), pages: entier(val('pages'), 'Le nombre de pages', 4999), lien_commande: lien, note: val('note').slice(0, 300), updated_at: new Date().toISOString() };
      if (ligne.pages === 0) ligne.pages = null;
    } catch (err) { return erreur(err.message); }
    b.disabled = true;
    const { error } = await sb.from('benoli_livres').upsert(ligne, { onConflict: 'roman_id' });
    b.disabled = false;
    if (error) return erreur('Enregistrement impossible : ' + error.message);
    rendreLivres({ [id]: { type: 'ok', texte: '✅ Enregistré' } });
  });

  sb.auth.onAuthStateChange(evt => {
    if ((evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') && $('#v-livres').classList.contains('actif')) setTimeout(() => rendreLivres(), 0);
  });
})();
