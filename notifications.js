// Notifications dans l'application : cloche 🔔, compteur, liste, alertes en direct
// Prévient le membre des nouveaux abonnés, avis, réponses, validations et nouveaux romans.
(function () {
  'use strict';
  if (typeof sb === 'undefined' || !sb) return;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const style = document.createElement('style');
  style.textContent = `
    #cloche{position:relative;display:none}
    #cloche.visible{display:inline-flex}
    .cloche-n{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 4px;border-radius:9px;background:#e5484d;color:#fff;font:700 .68rem/18px sans-serif;text-align:center;display:none;box-sizing:border-box}
    .cloche-n.visible{display:block}
    #notif-voile{position:fixed;inset:0;z-index:90;background:rgba(3,6,18,.72);display:none}
    #notif-voile.ouvert{display:block}
    #notif-panneau{position:absolute;top:0;left:0;right:0;max-width:520px;margin:0 auto;max-height:84vh;overflow:auto;background:#0c1228;border:1px solid var(--or);border-top:0;border-radius:0 0 18px 18px;padding:14px;padding-top:calc(14px + env(safe-area-inset-top,0px))}
    .nt-tete{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}
    .nt-tete h3{margin:0;font:700 1.15rem Georgia,serif;color:#fff}
    .nt-btn{padding:7px 12px;border-radius:999px;border:1px solid var(--trait);background:#10152a;color:var(--texte);cursor:pointer;font-size:.78rem}
    .nt{position:relative;display:flex;gap:10px;padding:11px 30px 11px 11px;border:1px solid var(--trait);border-radius:12px;background:var(--carte);margin-bottom:8px;cursor:pointer}
    .nt.nonlue{border-color:var(--or)}
    .nt .pt{flex:none;width:9px;height:9px;border-radius:50%;background:transparent;margin-top:6px}
    .nt.nonlue .pt{background:var(--or2)}
    .nt b{display:block;color:#fff;font-size:.9rem}
    .nt span{display:block;color:#e5e7ef;font-size:.82rem;line-height:1.45}
    .nt small{display:block;color:var(--doux);font-size:.7rem;margin-top:3px}
    .nt .nt-x{position:absolute;top:6px;right:6px;width:22px;height:22px;border:0;background:none;color:var(--doux);cursor:pointer;font-size:.9rem}
    .nt-vide{color:var(--doux);font-size:.9rem;text-align:center;padding:18px 0}
    #notif-alerte{position:fixed;top:calc(10px + env(safe-area-inset-top,0px));left:50%;transform:translate(-50%,-140%);z-index:95;max-width:min(92vw,420px);width:100%;box-sizing:border-box;background:#10152a;border:1px solid var(--or);border-radius:14px;padding:11px 14px;color:#fff;font-size:.84rem;line-height:1.4;cursor:pointer;transition:transform .35s}
    #notif-alerte.visible{transform:translate(-50%,0)}
    #notif-alerte b{display:block;font-size:.9rem}
  `;
  document.head.appendChild(style);

  // Cloche dans l'en-tête, juste avant le bouton du menu
  const bouton = document.createElement('button');
  bouton.className = 'iconbtn';
  bouton.id = 'cloche';
  bouton.setAttribute('aria-label', 'Notifications');
  bouton.innerHTML = '🔔<span class="cloche-n" id="cloche-n"></span>';
  const menuBtn = $('#ouvrirMenu');
  if (menuBtn) menuBtn.before(bouton); else if ($('header.top')) $('header.top').appendChild(bouton);

  const voile = document.createElement('div');
  voile.id = 'notif-voile';
  voile.innerHTML = '<div id="notif-panneau" role="dialog" aria-label="Notifications"></div>';
  document.body.appendChild(voile);
  const alerte = document.createElement('div');
  alerte.id = 'notif-alerte';
  document.body.appendChild(alerte);

  const etat = { user: null, nonLues: 0, liste: [], canal: null, minuteur: null, vigie: null };

  function ilYa(date) {
    const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
    if (s < 60) return "à l'instant";
    if (s < 3600) return 'il y a ' + Math.floor(s / 60) + ' min';
    if (s < 86400) return 'il y a ' + Math.floor(s / 3600) + ' h';
    if (s < 604800) return 'il y a ' + Math.floor(s / 86400) + ' j';
    return new Date(date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  }

  function majCompteur(n) {
    etat.nonLues = Math.max(0, n);
    const el = $('#cloche-n');
    if (el) { el.textContent = etat.nonLues > 99 ? '99+' : etat.nonLues; el.classList.toggle('visible', etat.nonLues > 0); }
    try { if (navigator.setAppBadge) { etat.nonLues ? navigator.setAppBadge(etat.nonLues) : navigator.clearAppBadge(); } } catch (e) { /* non pris en charge */ }
  }

  async function compter() {
    if (!etat.user) return;
    const { count } = await sb.from('notifications').select('id', { count: 'exact', head: true }).eq('lu', false);
    majCompteur(count || 0);
  }

  function rendrePanneau() {
    const p = $('#notif-panneau');
    p.innerHTML = `<div class="nt-tete"><h3>🔔 Notifications</h3><div>${etat.nonLues ? '<button class="nt-btn" data-nt-toutlire="1">Tout marquer comme lu</button> ' : ''}<button class="nt-btn" data-nt-fermer="1">Fermer</button></div></div>
      ${etat.liste.length ? etat.liste.map(n => `<div class="nt ${n.lu ? '' : 'nonlue'}" data-nt="${esc(n.id)}"><i class="pt"></i><div><b>${esc(n.titre)}</b>${n.texte ? `<span>${esc(n.texte)}</span>` : ''}<small>${esc(ilYa(n.created_at))}</small></div><button class="nt-x" data-nt-sup="${esc(n.id)}" aria-label="Supprimer">✕</button></div>`).join('') : '<div class="nt-vide">Aucune notification pour le moment.</div>'}`;
  }

  async function ouvrirPanneau() {
    if (!etat.user) return;
    voile.classList.add('ouvert');
    $('#notif-panneau').innerHTML = '<div class="nt-vide">Chargement…</div>';
    const { data, error } = await sb.from('notifications').select('id,type,titre,texte,cible,lu,created_at').order('created_at', { ascending: false }).limit(40);
    if (error) { $('#notif-panneau').innerHTML = '<div class="nt-vide">Impossible de charger les notifications.</div>'; return; }
    etat.liste = data || [];
    rendrePanneau();
  }
  const fermerPanneau = () => voile.classList.remove('ouvert');

  function aller_vers(cible) {
    if (!cible) return;
    const [type, id] = String(cible).split(':');
    fermerPanneau();
    alerte.classList.remove('visible');
    if (type === 'roman' && id && typeof ouvrirFiche === 'function') ouvrirFiche(id);
    else if (type === 'membre' && id && window.MembresBenoli) window.MembresBenoli.ouvrir(id);
    else if (type === 'cercle') aller('cercle');
    else if (type === 'moderation') aller('moderation');
  }

  async function marquerLue(id) {
    const n = etat.liste.find(x => x.id === id);
    if (!n || n.lu) return;
    n.lu = true;
    majCompteur(etat.nonLues - 1);
    await sb.from('notifications').update({ lu: true }).eq('id', id);
  }

  voile.addEventListener('click', async e => {
    if (e.target === voile || e.target.closest('[data-nt-fermer]')) { fermerPanneau(); return; }
    if (e.target.closest('[data-nt-toutlire]')) {
      etat.liste.forEach(n => { n.lu = true; });
      majCompteur(0);
      rendrePanneau();
      await sb.from('notifications').update({ lu: true }).eq('lu', false);
      return;
    }
    const sup = e.target.closest('[data-nt-sup]');
    if (sup) {
      const id = sup.dataset.ntSup;
      const n = etat.liste.find(x => x.id === id);
      if (n && !n.lu) majCompteur(etat.nonLues - 1);
      etat.liste = etat.liste.filter(x => x.id !== id);
      rendrePanneau();
      await sb.from('notifications').delete().eq('id', id);
      return;
    }
    const carte = e.target.closest('[data-nt]');
    if (carte) {
      const n = etat.liste.find(x => x.id === carte.dataset.nt);
      if (n) { marquerLue(n.id); aller_vers(n.cible); }
    }
  });
  bouton.addEventListener('click', ouvrirPanneau);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerPanneau(); });

  /* ---------- Alertes en direct ---------- */
  let cibleAlerte = null;
  function afficherAlerte(n) {
    cibleAlerte = n.cible;
    alerte.innerHTML = '<b>' + esc(n.titre) + '</b>' + (n.texte ? esc(n.texte) : '');
    alerte.classList.add('visible');
    clearTimeout(etat.minuteur);
    etat.minuteur = setTimeout(() => alerte.classList.remove('visible'), 5000);
    try { if (navigator.vibrate) navigator.vibrate(60); } catch (e) { /* ignoré */ }
  }
  alerte.addEventListener('click', () => {
    alerte.classList.remove('visible');
    if (cibleAlerte) aller_vers(cibleAlerte); else ouvrirPanneau();
  });

  function nouvelle(n) {
    majCompteur(etat.nonLues + 1);
    afficherAlerte(n);
    if (voile.classList.contains('ouvert')) { etat.liste.unshift(n); rendrePanneau(); }
  }

  function arreter() {
    if (etat.canal) { try { sb.removeChannel(etat.canal); } catch (e) { /* ignoré */ } etat.canal = null; }
    clearInterval(etat.vigie);
    etat.vigie = null;
  }

  async function demarrer() {
    arreter();
    const { data: { session } } = await sb.auth.getSession();
    etat.user = session ? session.user : null;
    bouton.classList.toggle('visible', !!etat.user);
    if (!etat.user) { majCompteur(0); etat.liste = []; fermerPanneau(); return; }
    await compter();
    etat.canal = sb.channel('notifications-' + etat.user.id)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: 'user_id=eq.' + etat.user.id }, p => nouvelle(p.new))
      .subscribe();
    // Filet de sécurité : le compteur se remet à jour toutes les 90 secondes si l'appli est visible
    etat.vigie = setInterval(() => { if (document.visibilityState === 'visible') compter(); }, 90000);
  }

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') compter(); });
  sb.auth.onAuthStateChange(evt => {
    if (evt === 'SIGNED_IN' || evt === 'SIGNED_OUT') setTimeout(demarrer, 0);
  });
  demarrer();
})();
