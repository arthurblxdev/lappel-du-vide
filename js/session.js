/* Les visites, pour la page stats/ : combien de temps, d'où on vient et ce qu'on fait, envoyé à functions/api/sessions.js.
   Un numéro tiré au hasard par visite, gardé le temps de la visite (30 min sans rien faire en ouvrent une nouvelle). Pas de cookie, rien de personnel.
   Le temps compte quand la page est regardée (un geste dans les 2 dernières minutes) ou quand la musique joue, même écran éteint.
   Pour suivre un lien précis, lui ajouter ?de=nom (par exemple ?de=pub) : c'est ce nom qui s'affiche dans les stats. */
(() => {
  const ici = document.currentScript, page = ici.dataset.page, ou = new URL('../api/sessions', ici.src).href, PAUSE = 30 * 60e3, CLE = 'session';
  const lire = (stock, cle) => { try { return JSON.parse(stock().getItem(cle)); } catch (e) { return null; } };
  const onglet = () => sessionStorage, appareil = () => localStorage;
  if (lire(appareil, 'nepascompter')) return;      // coché sur la page stats/ : cet appareil est à nous
  const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(v)); localStorage.setItem(CLE, JSON.stringify({ id: v.id, src: v.src, vu: v.vu })); } catch (e) {} };

  const interne = () => { try { return new URL(document.referrer).origin === location.origin; } catch (e) { return false; } };
  // le site d'où l'on arrive : ce que dit le lien, sinon la page précédente, sinon l'appli qui ouvre la page (Instagram ne dit souvent rien d'autre)
  function provenance() {
    const p = new URLSearchParams(location.search), net = t => (t || '').toLowerCase().replace(/[^a-z0-9.-]+/g, '-').slice(0, 40);
    const de = net(p.get('de')); if (de) return de;
    let r = ''; try { if (!interne()) r = new URL(document.referrer).hostname; } catch (e) {}
    const connu = t => (t && [['instagram', /instagram|^ig$/i], ['facebook', /facebook|^fb$|FBA[NV]\//i], ['tiktok', /tiktok|musical_ly|bytedance/i], ['snapchat', /snapchat/i], ['youtube', /youtube|youtu\.be/i], ['x', /^t\.co$|twitter|^x\.com$/i], ['google', /^(www\.)?google\./i]].find(([, motif]) => motif.test(t)) || [])[0];
    const dit = p.get('utm_source') || '', site = connu(dit) || net(dit) || connu(r) || net(r.replace(/^www\./, '')) || connu(navigator.userAgent) || (p.has('fbclid') ? 'meta' : '');
    const pub = /^(paid|cpc|ppc|ads?|paid.?social)$/i.test(p.get('utm_medium') || '') ? 'pub' : p.get('utm_content') === 'link_in_bio' ? 'bio' : '';
    return [site, pub].filter(Boolean).join('-') || 'direct';
  }
  const neuve = src => ({ id: [...crypto.getRandomValues(new Uint8Array(16))].map(o => o.toString(16).padStart(2, '0')).join(''), src: src || provenance(), vu: Date.now(), t: {} });
  const fraiche = x => x && x.id && x.src && Date.now() - x.vu < PAUSE;
  let v = lire(onglet, CLE), geste = Date.now(), avant = Date.now(), dit = '', pret = null;
  if (!fraiche(v)) { const autre = interne() && lire(appareil, CLE); v = fraiche(autre) ? { ...autre, t: {} } : neuve(); }      // un lien du site ouvert dans un nouvel onglet continue la visite
  const preparer = () => { v.t ||= {}; v.t[page] ||= 0; v.fait ||= {}; v.vers ||= []; }; preparer();

  const musique = () => !!document.querySelector('body.joue, .is-playing');
  // vue : la page est à l'écran ; quand elle se cache, le temps depuis le dernier relevé a bien été passé dessus
  function compter(vue = !document.hidden) {
    const t = Date.now(), d = Math.min(t - avant, 60e3), m = musique(); avant = t;
    if (!m && !(vue && t - geste < 120e3)) return;
    if (t - v.vu > PAUSE) { v = neuve(v.src); preparer(); dit = ''; }
    if (m) v.fait.ecoute = 1;
    v.t[page] += d / 1000; v.vu = t; garder();
  }
  function envoyer() {
    const corps = JSON.stringify({ id: v.id, page, s: Math.round(v.t[page]), src: v.src, pret, ecoute: !!v.fait.ecoute, vote: !!v.fait.vote, vers: v.vers });
    if (corps === dit) return; dit = corps;
    if (!navigator.sendBeacon || !navigator.sendBeacon(ou, corps)) fetch(ou, { method: 'POST', body: corps, keepalive: true }).catch(() => {});
  }
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'scroll', 'wheel', 'touchstart']) addEventListener(e, () => { geste = Date.now(); }, { passive: true, capture: true });

  // ce qu'on fait : la salle s'est ouverte (et en combien de temps), un vote est passé, un lien mène ailleurs
  const attente = document.querySelector('#attente'), ouverture = () => { if (pret === null && attente.classList.contains('fini')) { pret = Math.round(performance.now()); if (ouverte) envoyer(); return true; } };
  addEventListener('vote', () => { v.fait.vote = 1; garder(); envoyer(); });
  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="http"]'); if (!a || a.origin === location.origin) return;
    const h = a.hostname.replace(/^(www|open)\./, ''); if (!v.vers.includes(h)) v.vers.push(h); garder(); envoyer();
  }, true);

  // une page ouverte dans un onglet jamais regardé n'est pas une visite
  let ouverte = false;
  const ouvrir = () => { if (ouverte || document.hidden) return; ouverte = true; geste = avant = Date.now(); garder(); envoyer(); setInterval(() => compter(), 5000); setInterval(envoyer, 30000); };
  const partir = () => { if (ouverte) { compter(true); envoyer(); } };
  if (attente && !ouverture()) { const o = new MutationObserver(() => { if (ouverture()) o.disconnect(); }); o.observe(attente, { attributes: true, attributeFilter: ['class'] }); }
  ouvrir(); addEventListener('pagehide', partir);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return partir();
    if (!ouverte) return ouvrir();
    geste = Date.now(); if (!musique()) avant = geste;
  });
})();
