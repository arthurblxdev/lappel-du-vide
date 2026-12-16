// Le mot de passe de la page stats/ et de ses chiffres (tout ce qui est sous /stats/).
// Il n’est écrit nulle part dans le dépôt : c’est le secret STATS_MDP du projet Cloudflare Pages, posé avec
//   npx wrangler pages secret put STATS_MDP --project-name lappelduvide
// puis pris en compte au déploiement suivant. Sans ce secret, la page reste fermée. Changer le mot de passe déconnecte tout le monde.
const DUREE = 30 * 86400, COOKIE = 'vide_stats';
const ESSAIS = 20, FENETRE = '-15 minutes';      // au-delà, plus aucune tentative pendant un quart d’heure (ceux déjà entrés le restent)
const octets = (t) => new TextEncoder().encode(t);

async function signer(secret, texte) {
  const cle = await crypto.subtle.importKey('raw', octets(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', cle, octets(texte)))].map((o) => o.toString(16).padStart(2, '0')).join('');
}
// comparaison à durée constante : on compare deux signatures de même longueur
async function pareil(secret, a, b) {
  const [x, y] = await Promise.all([signer(secret, 'mdp:' + a), signer(secret, 'mdp:' + b)]);
  let ecart = 0; for (let i = 0; i < x.length; i++) ecart |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return ecart === 0;
}
async function entre(request, secret) {
  const m = (request.headers.get('Cookie') || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=(\\d+)\\.([0-9a-f]{64})`));
  return !!m && +m[1] > Date.now() / 1000 && pareil(secret, m[2], await signer(secret, 'entree:' + m[1]));
}

const porte = (message, status = 401) => new Response(`<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>l’appel du vide — stats</title><meta name="robots" content="noindex, nofollow"><meta name="theme-color" content="#0B0912"><link rel="icon" href="data:,">
<style>
@font-face{font-family:"Vide Base";src:url(/fonts/vide-base.otf) format("opentype");font-display:swap}
@font-face{font-family:"Vide Vertige";src:url(/fonts/vide-vertige.otf) format("opentype");font-display:swap}
*{box-sizing:border-box;margin:0}html{background:#0B0912;color-scheme:dark}
body{min-height:100svh;display:grid;place-content:center;padding:24px;color:#F6EEDF;font:400 20px/1.2 "Vide Base","Arial Narrow",sans-serif}
form{display:grid;gap:14px;width:min(320px,86vw)}
h1{font:400 52px/1.15 "Vide Vertige","Arial Narrow",sans-serif}
label{color:#CFC4AE}input,button{font:inherit;height:52px;border-radius:6px;border:0;padding:4px 16px 0}
input{background:#1A1424;color:#F6EEDF;border:1px solid #4A3F5E;width:100%;margin-top:8px;font-family:system-ui,sans-serif;font-size:18px;padding:0 16px}
button{background:#F2C164;color:#1A1424;font-size:22px;cursor:pointer}
:focus-visible{outline:2px solid #F2C164;outline-offset:3px}p{color:#F2A08A}
</style></head><body><form method="post" action="/stats/"><h1>les stats</h1>
<label>mot de passe<input type="password" name="mdp" autocomplete="current-password" required autofocus></label>
${message ? `<p role="alert">${message}</p>` : ''}<button>entrer</button></form></body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' } });

async function tropDEssais(db) {
  if (!db) return false;
  await db.prepare('CREATE TABLE IF NOT EXISTS essais (quand TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)').run();
  await db.prepare("DELETE FROM essais WHERE quand < datetime('now', '-1 day')").run();
  return (await db.prepare('SELECT COUNT(*) AS n FROM essais WHERE quand >= datetime(\'now\', ?1)').bind(FENETRE).first('n')) >= ESSAIS;
}

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url), secret = env.STATS_MDP;
  if (!secret) return porte('Le mot de passe n’est pas encore posé.', 503);
  if (request.method === 'POST') {
    const origine = request.headers.get('Origin');
    if (origine && origine !== 'null' && origine !== url.origin) return porte('Réessaie depuis cette page.', 403);
    if (await tropDEssais(env.DB)) return porte('Trop d’essais, reviens dans un quart d’heure.', 429);
    const mdp = (await request.formData().catch(() => new FormData())).get('mdp');
    if (typeof mdp !== 'string' || !(await pareil(secret, mdp, secret))) {
      if (env.DB) await env.DB.prepare('INSERT INTO essais DEFAULT VALUES').run();
      return porte('Ce n’est pas le bon mot de passe.');
    }
    const fin = Math.floor(Date.now() / 1000) + DUREE;
    return new Response(null, { status: 303, headers: { Location: '/stats/', 'Cache-Control': 'no-store',
      'Set-Cookie': `${COOKIE}=${fin}.${await signer(secret, 'entree:' + fin)}; Path=/stats; Max-Age=${DUREE}; HttpOnly; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` } });
  }
  if (!(await entre(request, secret))) return url.pathname.endsWith('/donnees') ? Response.json({ erreur: 'mot de passe' }, { status: 401, headers: { 'Cache-Control': 'no-store' } }) : porte('');
  const r = await next(), copie = new Response(r.body, r);
  copie.headers.set('Cache-Control', 'private, no-store');
  return copie;
}
