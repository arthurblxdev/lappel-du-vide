/* Le temps passé sur le site, pour la page stats/ : un numéro tiré au hasard par onglet, gardé le temps de la visite (30 min sans rien
   faire ouvrent une nouvelle session), envoyé à functions/api/sessions.js. Pas de cookie, rien de personnel.
   Le temps compte quand la page est regardée (un geste dans les 2 dernières minutes) ou quand la musique joue, même écran éteint. */
(() => {
  const ici = document.currentScript, page = ici.dataset.page, ou = new URL('../api/sessions', ici.src).href, PAUSE = 30 * 60e3, CLE = 'session';
  const lire = () => { try { return JSON.parse(sessionStorage.getItem(CLE)); } catch (e) { return null; } };
  const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(v)); } catch (e) {} };
  const neuve = () => ({ id: [...crypto.getRandomValues(new Uint8Array(16))].map(o => o.toString(16).padStart(2, '0')).join(''), vu: Date.now(), t: {} });
  let v = lire(), geste = Date.now(), avant = Date.now(), dit = -1;
  if (!v || !v.id || !v.t || Date.now() - v.vu > PAUSE) v = neuve();
  v.t[page] = v.t[page] || 0;

  const musique = () => !!document.querySelector('body.joue, .is-playing');
  // vue : la page est à l'écran ; quand elle se cache, le temps depuis le dernier relevé a bien été passé dessus
  function compter(vue = !document.hidden) {
    const t = Date.now(), d = Math.min(t - avant, 60e3); avant = t;
    if (!musique() && !(vue && t - geste < 120e3)) return;
    if (t - v.vu > PAUSE) { v = neuve(); v.t[page] = 0; dit = -1; }
    v.t[page] += d / 1000; v.vu = t; garder();
  }
  function envoyer() {
    const s = Math.round(v.t[page]); if (s === dit) return; dit = s;
    const corps = JSON.stringify({ id: v.id, page, s });
    if (!navigator.sendBeacon || !navigator.sendBeacon(ou, corps)) fetch(ou, { method: 'POST', body: corps, keepalive: true }).catch(() => {});
  }
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart']) addEventListener(e, () => { geste = Date.now(); }, { passive: true, capture: true });
  // une page ouverte dans un onglet jamais regardé n'est pas une visite
  let ouverte = false;
  const ouvrir = () => { if (ouverte || document.hidden) return; ouverte = true; geste = avant = Date.now(); garder(); envoyer(); setInterval(() => compter(), 5000); setInterval(envoyer, 30000); };
  const partir = () => { if (ouverte) { compter(true); envoyer(); } };
  ouvrir(); addEventListener('pagehide', partir);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return partir();
    if (!ouverte) return ouvrir();
    geste = Date.now(); if (!musique()) avant = geste;
  });
})();
