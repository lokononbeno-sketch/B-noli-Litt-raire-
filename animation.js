// Benoli Littéraire : animation d'arrière-plan de la page d'accueil
// Un auteur écrit dans un livre à la lueur d'une bougie. Remplace l'ancienne image de fond.
(function () {
  'use strict';
  const accueil = document.querySelector('#v-accueil');
  if (!accueil || accueil.querySelector('.fond-ecrivain')) return;

  const style = document.createElement('style');
  style.textContent = `
    /* On retire l'image de fond : le dégradé sombre du site reste visible */
    section.vue#v-accueil{background:none!important}
    #v-accueil .arbre{background:rgba(8,12,29,.5)}
    .fond-ecrivain{position:fixed;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);
      width:min(94vw,460px);z-index:-1;pointer-events:none;opacity:.62}
    .fond-ecrivain svg{display:block;width:100%;height:auto}
    .fond-ecrivain .bras{transform-origin:222px 176px;animation:ecrit 1.3s ease-in-out infinite}
    @keyframes ecrit{0%,100%{transform:rotate(0)}25%{transform:rotate(-2.5deg) translate(-1px,1px)}50%{transform:rotate(2deg)}75%{transform:rotate(-1.5deg) translate(1px,0)}}
    .fond-ecrivain .ligne{stroke-dasharray:70;stroke-dashoffset:70;animation:trace 9s ease-in-out infinite}
    .fond-ecrivain .l2{animation-delay:1.2s}.fond-ecrivain .l3{animation-delay:2.4s}.fond-ecrivain .l4{animation-delay:3.6s}
    @keyframes trace{0%{stroke-dashoffset:70}30%,80%{stroke-dashoffset:0}100%{stroke-dashoffset:70}}
    .fond-ecrivain .flamme{transform-origin:302px 208px;animation:vacille .9s ease-in-out infinite alternate}
    @keyframes vacille{from{transform:scale(1,1) skewX(-3deg)}to{transform:scale(.9,1.12) skewX(3deg)}}
    .fond-ecrivain .halo{animation:respire 2.4s ease-in-out infinite alternate}
    @keyframes respire{from{opacity:.16}to{opacity:.34}}
    .fond-ecrivain .lettre{opacity:0;animation:monte 6s ease-in infinite}
    .fond-ecrivain .s2{animation-delay:1.2s}.fond-ecrivain .s3{animation-delay:2.4s}.fond-ecrivain .s4{animation-delay:3.6s}.fond-ecrivain .s5{animation-delay:4.8s}
    @keyframes monte{0%{opacity:0;transform:translateY(0)}15%{opacity:.95}100%{opacity:0;transform:translateY(-110px)}}
    .fond-ecrivain .etoile{animation:scintille 3s ease-in-out infinite}
    .fond-ecrivain .e2{animation-delay:1s}.fond-ecrivain .e3{animation-delay:2s}
    @keyframes scintille{0%,100%{opacity:.25}50%{opacity:1}}
    @media (prefers-reduced-motion:reduce){
      .fond-ecrivain *{animation:none!important}
      .fond-ecrivain .ligne{stroke-dashoffset:0}
    }
  `;
  document.head.appendChild(style);

  const etoile = 'M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z';
  const decor = document.createElement('div');
  decor.className = 'fond-ecrivain';
  decor.setAttribute('aria-hidden', 'true');
  decor.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300">
<defs>
<radialGradient id="lueur" cx="50%" cy="62%" r="55%"><stop offset="0" stop-color="#ffcf5a" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf5a" stop-opacity="0"/></radialGradient>
<linearGradient id="boubou" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3d9a"/><stop offset="1" stop-color="#162066"/></linearGradient>
</defs>
<ellipse cx="180" cy="190" rx="170" ry="120" fill="url(#lueur)"/>
<g fill="#ffe9a8"><circle class="etoile" cx="40" cy="40" r="1.6"/><circle class="etoile e2" cx="320" cy="55" r="1.4"/><circle class="etoile e3" cx="90" cy="95" r="1.2"/><circle class="etoile e2" cx="285" cy="120" r="1.5"/><circle class="etoile" cx="150" cy="30" r="1.3"/></g>
<rect x="20" y="238" width="320" height="16" rx="6" fill="#4a3320"/>
<rect x="34" y="254" width="292" height="40" fill="#241709"/>
<path d="M118 240 Q118 160 180 156 Q242 160 242 240 Z" fill="url(#boubou)"/>
<path d="M180 158 L180 240" stroke="#e6b94c" stroke-width="3"/>
<path d="M156 172 Q180 186 204 172" fill="none" stroke="#e6b94c" stroke-width="2.4"/>
<rect x="168" y="138" width="24" height="22" rx="9" fill="#7a4a2e"/>
<circle cx="180" cy="120" r="27" fill="#8a5535"/>
<path d="M152 116 Q152 88 180 88 Q208 88 208 116 Q198 102 180 102 Q162 102 152 116 Z" fill="#140d0a"/>
<path d="M166 124 q5 4 10 0 M184 124 q5 4 10 0" fill="none" stroke="#140d0a" stroke-width="2" stroke-linecap="round"/>
<path d="M172 138 q8 5 16 0" fill="none" stroke="#3b1f12" stroke-width="2" stroke-linecap="round"/>
<path d="M140 180 Q122 214 152 230" fill="none" stroke="#223382" stroke-width="15" stroke-linecap="round"/>
<circle cx="154" cy="230" r="7" fill="#8a5535"/>
<path d="M100 208 L178 218 L178 246 L96 236 Z" fill="#f3e6c4"/>
<path d="M182 218 L260 208 L264 236 L182 246 Z" fill="#ecdcae"/>
<path d="M92 238 L180 250 L268 238 L270 245 L180 257 L90 245 Z" fill="#7a1f2b"/>
<path d="M180 218 L180 250" stroke="#b89a5a" stroke-width="2"/>
<g fill="none" stroke="#6b4a1f" stroke-width="1.8" stroke-linecap="round">
<path class="ligne l1" d="M194 224 L248 217"/><path class="ligne l2" d="M194 230 L252 223"/><path class="ligne l3" d="M194 236 L250 229"/><path class="ligne l4" d="M194 242 L240 236"/>
</g>
<g fill="none" stroke="#b89a5a" stroke-width="1.4" stroke-linecap="round" opacity=".7"><path d="M112 222 L166 229"/><path d="M112 228 L168 235"/><path d="M112 234 L160 240"/></g>
<g class="bras">
<path d="M222 176 Q246 206 214 226" fill="none" stroke="#223382" stroke-width="15" stroke-linecap="round"/>
<circle cx="214" cy="228" r="7" fill="#8a5535"/>
<path d="M214 228 L246 194" stroke="#e6b94c" stroke-width="2.4" stroke-linecap="round"/>
<path d="M246 194 Q262 176 270 170 Q262 192 250 200 Z" fill="#f4e3a1" stroke="#e6b94c" stroke-width="1"/>
</g>
<rect x="296" y="214" width="12" height="26" rx="2" fill="#efe2c0"/>
<ellipse class="halo" cx="302" cy="204" rx="22" ry="22" fill="#ffcf5a" opacity=".22"/>
<path class="flamme" d="M302 188 Q296 200 302 208 Q308 200 302 188 Z" fill="#ffcf5a"/>
<g fill="#e6b94c" font-family="Georgia,serif" font-size="15" text-anchor="middle">
<g transform="translate(196 212)"><path class="lettre s1" d="${etoile}"/></g><g transform="translate(226 214)"><text class="lettre s2">B</text></g><g transform="translate(168 212)"><path class="lettre s3" d="${etoile}"/></g><g transform="translate(250 210)"><text class="lettre s4">L</text></g><g transform="translate(144 214)"><path class="lettre s5" d="${etoile}"/></g>
</g>
</svg>`;
  accueil.prepend(decor);
})();
