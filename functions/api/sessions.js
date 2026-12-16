// Fonction Cloudflare Pages : les visites du site et leur durée, dans la base D1 du projet (binding DB, wrangler.toml).
//   POST /api/sessions { id, page, s }   → 204 ; s est le temps passé sur la page depuis le début de la session, en secondes
// Envoyé par js/session.js à l’ouverture, toutes les 30 s et au départ. L’id est tiré au hasard pour un onglet et ne dure que
// le temps de la visite : ni cookie, ni adresse IP, ni rien de personnel. Les totaux se lisent sur la page stats/ (mot de passe).
const PAGES = ['showroom', 'liens', 'album'];
const ROBOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python/i;
let prete = false;

async function preparer(db) {
  if (prete) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS sessions (id TEXT NOT NULL, page TEXT NOT NULL, debut TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, secondes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (id, page))').run();
  prete = true;
}
// { total: { n, moyenne }, jour: n sur 24 h, pages: { showroom: { n, moyenne }, … } } ; une session qui passe par deux pages compte une fois dans le total
export async function lireSessions(db) {
  await preparer(db);
  const [total, jour, pages] = await db.batch([
    db.prepare('SELECT COUNT(*) AS n, AVG(s) AS moyenne FROM (SELECT SUM(secondes) AS s FROM sessions GROUP BY id)'),
    db.prepare("SELECT COUNT(DISTINCT id) AS n FROM sessions WHERE debut >= datetime('now', '-1 day')"),
    db.prepare('SELECT page, COUNT(*) AS n, AVG(secondes) AS moyenne FROM sessions GROUP BY page'),
  ]);
  const un = (r) => ({ n: r.n, moyenne: Math.round(r.moyenne || 0) });
  return { total: un(total.results[0]), jour: jour.results[0].n, pages: Object.fromEntries(pages.results.map((r) => [r.page, un(r)])) };
}

export async function onRequestPost({ request, env }) {
  const rien = (status) => new Response(null, { status });
  if (!env.DB) return rien(503);
  const origine = request.headers.get('Origin');
  if (origine && origine !== new URL(request.url).origin) return rien(403);
  if (ROBOTS.test(request.headers.get('User-Agent') || '')) return rien(204);
  let corps;
  try { corps = await request.json(); } catch { return rien(400); }
  const { id, page, s } = corps || {};
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id) || !PAGES.includes(page) || !Number.isFinite(s) || s < 0) return rien(400);
  await preparer(env.DB);
  await env.DB.prepare('INSERT INTO sessions (id, page, secondes) VALUES (?1, ?2, ?3) ON CONFLICT(id, page) DO UPDATE SET secondes = MAX(secondes, ?3)')
    .bind(id, page, Math.min(14400, Math.round(s))).run();
  return rien(204);
}
