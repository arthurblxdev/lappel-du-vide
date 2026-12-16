// GET /stats/donnees?jours=1|7|0 (0 : tout ; ne joue que sur les visites) : tous les chiffres de la page stats/, derrière son mot de passe (functions/stats/_middleware.js).
import { lireVotes } from '../api/votes.js';
import { lire as lireEcoutes } from '../api/stats.js';
import { lireSessions } from '../api/sessions.js';

export async function onRequestGet({ request, env }) {
  if (!env.DB) return Response.json({ erreur: 'base absente' }, { status: 503 });
  const [votes, { ecoutes }, sessions] = await Promise.all([lireVotes(env.DB), lireEcoutes(env.DB), lireSessions(env.DB, { 1: 1, 7: 7 }[new URL(request.url).searchParams.get('jours')] || 0)]);
  return Response.json({ votes, ecoutes, sessions });
}
