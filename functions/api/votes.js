// Fonction Cloudflare Pages : les tops du showroom (showroom/), dans la base D1 du projet (binding DB, wrangler.toml).
// Chaque visiteur compose son top 3 des titres et son top 2 des pulls, dans l’ordre, pas plus.
//   GET  /api/votes                          → { ouvert: true } quand on peut voter
//   POST /api/votes { type, votant, top }    → même réponse ; top est la liste ordonnée des clés, elle remplace la précédente
// Les résultats ne sortent que par functions/stats/donnees.js, derrière le mot de passe de la page stats/ :
//   { design: { lueur: { n, pts, un, rangs }, … }, titre: { "01": { … }, … }, votants: { design, titre } }
// n : dans combien de tops ; un : combien de fois en top 1 ; pts : 3, 2, 1 pour un titre et 2, 1 pour un pull ;
// rangs : combien de fois à chaque place ; votants : combien de personnes ont un top.
// Le votant est un identifiant tiré au hasard par le navigateur, sans rien de personnel. La table est créée au
// premier appel s’il le faut.
const CLES = {
  design: ['noir', 'ecru', 'lueur', 'fantome', 'manches'],
  titre: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10'],
};
const PLACES = { design: 2, titre: 3 };
let prete = false;

async function preparer(db) {
  if (prete) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS tops (type TEXT NOT NULL, votant TEXT NOT NULL, rang INTEGER NOT NULL, cle TEXT NOT NULL, quand TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (type, votant, rang))').run();
  prete = true;
}
export async function lireVotes(db) {
  await preparer(db);
  const [places, gens] = await db.batch([
    db.prepare('SELECT type, cle, rang, COUNT(*) AS n FROM tops GROUP BY type, cle, rang'),
    db.prepare('SELECT type, COUNT(DISTINCT votant) AS n FROM tops GROUP BY type'),
  ]);
  const out = { design: {}, titre: {}, votants: { design: 0, titre: 0 } };
  for (const r of gens.results) if (Object.hasOwn(CLES, r.type)) out.votants[r.type] = r.n;
  for (const r of places.results) {
    if (!CLES[r.type] || !CLES[r.type].includes(r.cle)) continue;
    const c = (out[r.type][r.cle] ||= { n: 0, pts: 0, un: 0, rangs: Array(PLACES[r.type]).fill(0) });
    c.n += r.n; c.pts += r.n * (PLACES[r.type] + 1 - r.rang); if (r.rang === 1) c.un += r.n; c.rangs[r.rang - 1] += r.n;
  }
  return out;
}
const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ erreur: 'base absente' }, 503);
  await preparer(env.DB);
  return json({ ouvert: true });
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ erreur: 'base absente' }, 503);
  let corps;
  try { corps = await request.json(); } catch { return json({ erreur: 'JSON attendu' }, 400); }
  const { type, votant, top } = corps || {};
  if (!Object.hasOwn(CLES, String(type))) return json({ erreur: 'type inconnu' }, 400);
  if (typeof votant !== 'string' || !/^[0-9a-f]{32}$/.test(votant)) return json({ erreur: 'votant attendu' }, 400);
  if (!Array.isArray(top) || top.length > PLACES[type] || new Set(top).size !== top.length || !top.every((c) => CLES[type].includes(c)))
    return json({ erreur: 'top attendu' }, 400);
  await preparer(env.DB);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM tops WHERE type = ?1 AND votant = ?2').bind(type, votant),
    ...top.map((c, i) => env.DB.prepare('INSERT INTO tops (type, votant, rang, cle) VALUES (?1, ?2, ?3, ?4)').bind(type, votant, i + 1, c)),
  ]);
  return json({ ouvert: true });
}
