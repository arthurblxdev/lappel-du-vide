// Fonction Cloudflare Pages : les visites du site, dans la base D1 du projet (binding DB, wrangler.toml).
//   POST /api/sessions { id, page, s, src, pret, ecoute, vote, vers }   → 204
//     s : temps passé sur la page, en secondes ; src : le site d’où l’on arrive (instagram, instagram-pub, bing.com, direct…, ou le nom mis dans ?de=) ;
//     pret : au bout de combien de ms la salle 3D s’est ouverte ; ecoute, vote : fait ou pas ; vers : sites ouverts depuis ici
// Envoyé par js/session.js à l’ouverture, toutes les 30 s, à chaque action et au départ. L’id est tiré au hasard et ne dure que
// le temps de la visite. On garde aussi le pays et le genre d’appareil, jamais l’adresse IP ni rien de personnel.
// Les totaux se lisent sur la page stats/ (mot de passe). Provenance et parcours : seulement depuis le 17 décembre 2026.
const PAGES = ['showroom', 'liens', 'album'];
const SORTIES = { 'spotify.com': 'Spotify', 'music.apple.com': 'Apple Music', 'deezer.com': 'Deezer', 'qobuz.com': 'Qobuz', 'music.youtube.com': 'YouTube Music', 'youtube.com': 'YouTube' };
const COLONNES = { source: 'TEXT', pays: 'TEXT', appareil: 'TEXT', pret: 'INTEGER', ecoute: 'INTEGER', vote: 'INTEGER' };
const ROBOTS = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|curl|wget|python/i;
let prete = false;

async function preparer(db) {
  if (prete) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS sessions (id TEXT NOT NULL, page TEXT NOT NULL, debut TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, secondes INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (id, page))').run();
  await db.prepare('CREATE TABLE IF NOT EXISTS sorties (id TEXT NOT NULL, vers TEXT NOT NULL, quand TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (id, vers))').run();
  const la = new Set((await db.prepare('PRAGMA table_info(sessions)').all()).results.map((c) => c.name));
  for (const [c, type] of Object.entries(COLONNES)) if (!la.has(c)) await db.prepare(`ALTER TABLE sessions ADD COLUMN ${c} ${type}`).run().catch((e) => { if (!/duplicate/i.test(String(e))) throw e; });
  prete = true;
}
// Une session qui passe par deux pages compte une fois dans les totaux. jours : 1, 7, ou 0 pour tout.
export async function lireSessions(db, jours = 0) {
  await preparer(db);
  const depuis = jours ? `datetime('now', '-${jours} day')` : "'2000-01-01'";
  // v : une ligne par visite dont on connaît la provenance, sur la période
  const V = `WITH v AS (SELECT id, MIN(debut) AS debut, SUM(secondes) AS s, MAX(source) AS source, MAX(pays) AS pays, MAX(appareil) AS appareil, MAX(page = 'showroom') AS salle,
    MAX(pret) AS pret, MAX(ecoute) AS ecoute, MAX(vote) AS vote FROM sessions GROUP BY id HAVING MAX(source) IS NOT NULL AND MIN(debut) >= ${depuis})`;
  const [total, jour, pages, parcours, sources, pays, appareils, sorties, ouverture] = await db.batch([
    'SELECT COUNT(*) AS n, AVG(s) AS moyenne FROM (SELECT SUM(secondes) AS s FROM sessions GROUP BY id)',
    "SELECT COUNT(DISTINCT id) AS n FROM sessions WHERE debut >= datetime('now', '-1 day')",
    'SELECT page, COUNT(*) AS n, AVG(secondes) AS moyenne FROM sessions GROUP BY page',
    `${V} SELECT COUNT(*) AS n, SUM(salle) AS salle, SUM(salle AND pret IS NOT NULL) AS ouverte, SUM(salle AND ecoute) AS ecoute, SUM(salle AND vote) AS vote FROM v`,
    `${V} SELECT source AS nom, COUNT(*) AS n, AVG(s) AS moyenne, SUM(ecoute) AS ecoute, SUM(vote) AS vote FROM v GROUP BY source ORDER BY n DESC, nom LIMIT 12`,
    `${V} SELECT pays AS nom, COUNT(*) AS n FROM v WHERE pays IS NOT NULL GROUP BY pays ORDER BY n DESC, nom LIMIT 6`,
    `${V} SELECT appareil AS nom, COUNT(*) AS n FROM v GROUP BY appareil ORDER BY n DESC`,
    `SELECT vers AS nom, COUNT(*) AS n FROM sorties WHERE quand >= ${depuis} GROUP BY vers ORDER BY n DESC, nom`,
    `${V} SELECT pret FROM v WHERE pret IS NOT NULL ORDER BY pret LIMIT 1 OFFSET (SELECT COUNT(*) / 2 FROM v WHERE pret IS NOT NULL)`,
  ].map((q) => db.prepare(q)));
  const un = (r) => ({ ...r, moyenne: Math.round(r.moyenne || 0) }), p = parcours.results[0];
  return {
    total: un(total.results[0]), jour: jour.results[0].n, pages: Object.fromEntries(pages.results.map(({ page, ...r }) => [page, un(r)])),
    visites: {
      n: p.n, salle: p.salle || 0, ouverte: p.ouverte || 0, ecoute: p.ecoute || 0, vote: p.vote || 0, ouverture: ouverture.results[0]?.pret ?? null,
      sources: sources.results.map(un), pays: pays.results, appareils: appareils.results, sorties: sorties.results.map((r) => ({ ...r, nom: SORTIES[r.nom] || r.nom })),
    },
  };
}

export async function onRequestPost({ request, env }) {
  const rien = (status) => new Response(null, { status });
  if (!env.DB) return rien(503);
  const origine = request.headers.get('Origin'), agent = request.headers.get('User-Agent') || '';
  if (origine && origine !== new URL(request.url).origin) return rien(403);
  if (ROBOTS.test(agent)) return rien(204);
  let corps;
  try { corps = await request.json(); } catch { return rien(400); }
  const { id, page, s, src, pret, ecoute, vote, vers } = corps || {};
  if (typeof id !== 'string' || !/^[0-9a-f]{32}$/.test(id) || !PAGES.includes(page) || !Number.isFinite(s) || s < 0) return rien(400);
  const source = typeof src === 'string' && /^[a-z0-9.-]{1,40}$/.test(src) ? src : null;
  const pays = /^[A-Z]{2}$/.test(request.cf?.country || '') ? request.cf.country : null;
  await preparer(env.DB);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO sessions (id, page, secondes, source, pays, appareil, pret, ecoute, vote) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
      ON CONFLICT(id, page) DO UPDATE SET secondes = MAX(secondes, ?3), pret = COALESCE(pret, ?7), ecoute = MAX(COALESCE(ecoute, 0), ?8), vote = MAX(COALESCE(vote, 0), ?9)`)
      .bind(id, page, Math.min(14400, Math.round(s)), source, pays, /Mobi|Android|iPhone|iPad/i.test(agent) ? 'mobile' : 'ordinateur',
        Number.isFinite(pret) && pret > 0 ? Math.min(600000, Math.round(pret)) : null, ecoute === true ? 1 : 0, vote === true ? 1 : 0),
    ...(Array.isArray(vers) ? vers.filter((h) => Object.hasOwn(SORTIES, h)).slice(0, 6) : []).map((h) => env.DB.prepare('INSERT OR IGNORE INTO sorties (id, vers) VALUES (?1, ?2)').bind(id, h)),
  ]);
  return rien(204);
}
