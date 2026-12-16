// Showroom : serre les mailles 3D. Part de salle.json + mailles.json en clair (dernière version : commit fea0079), simplifie ce que l’œil ne
// voit pas et compresse. À côté de ce script : npm i meshoptimizer. Puis : node tools/serrer-mailles.mjs <dossier source> <dossier sortie>
// mailles.json du site = { format, octets: mailles.bin en base64 }, lu par showroom/meshopt.js.
import { readFileSync, writeFileSync } from "node:fs"; import { brotliCompressSync, gzipSync } from "node:zlib";
import { MeshoptEncoder as E, MeshoptSimplifier as M } from "meshoptimizer"; await E.ready; await M.ready;
const [,, src, out] = process.argv, S = JSON.parse(readFileSync(src + "/salle.json")), b = Buffer.from(JSON.parse(readFileSync(src + "/mailles.json")).octets, "base64"), buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
// part de triangles gardée au plus bas, et écart permis en mètres
const REGLE = d => /^tissu/.test(d.matiere) ? (d.nom.startsWith("buste") ? [.34, .0011] : [.30, .0013]) : /^(cordon|lin|metal|feutre)/.test(d.matiere) ? [.45, .0005] : [1, 0];
const parts = []; let off = 0, avant = 0, apres = 0; const poids = {};
const ajouter = (u8, cle) => { const o = off; parts.push(u8); off += u8.length; poids[cle] = (poids[cle] || 0) + u8.length; return [o, u8.length]; };
const serre = (v, bits) => { const m = (1 << bits) - 1; return Math.round(Math.round(v / 65535 * m) * 65535 / m); };
for (const d of S.mailles) {
  const pos = new Uint16Array(buf, d.pos, d.nv * 4), uv = new Uint16Array(buf, d.uv, d.nv * 2), nor = new Int8Array(buf, d.nor, d.nv * 4), lum = new Uint8Array(buf, d.lum, d.nv * (d.nl === 2 ? 4 : d.nl)), L = d.nl === 2 ? 4 : d.nl, carte = d.groupe !== "sommets";
  let idx = new Uint32Array(d.i32 ? new Uint32Array(buf, d.idx, d.ni) : new Uint16Array(buf, d.idx, d.ni)); avant += d.ni / 3;
  const [part, ecart] = REGLE(d); let err = 0;
  if (part < 1) {
    const P = new Float32Array(d.nv * 3), nA = 3 + 2 + (L === 8 ? 4 : 2), A = new Float32Array(d.nv * nA);
    for (let i = 0; i < d.nv; i++) { for (let a = 0; a < 3; a++) { P[i * 3 + a] = pos[i * 4 + a] / 65535 * d.pe[a]; A[i * nA + a] = nor[i * 4 + a] / 127; } A[i * nA + 3] = uv[i * 2] / 65535 * d.ue[0]; A[i * nA + 4] = uv[i * 2 + 1] / 65535 * d.ue[1];
      A[i * nA + 5] = (lum[i * L] + lum[i * L + 1] + lum[i * L + 2]) / 765; A[i * nA + 6] = lum[i * L + 3] / 255; if (L === 8) { A[i * nA + 7] = (lum[i * L + 4] + lum[i * L + 5] + lum[i * L + 6]) / 765; A[i * nA + 8] = lum[i * L + 7] / 255; } }
    const ech = M.getScale(P, 3), poidsA = [.25, .25, .25, .6, .6, ...Array(nA - 5).fill(.35)];
    const [r, e] = M.simplifyWithAttributes(idx, P, 3, A, nA, poidsA, null, Math.floor(idx.length * part / 3) * 3, ecart / ech, []); idx = r; err = e * ech;
  }
  const [remap, n] = E.reorderMesh(idx, true, true); // réordonne idx sur place, remap : ancien -> nouveau
  const p2 = new Uint16Array(n * 4), u2 = new Uint16Array(n * 2), n2 = new Int8Array(n * 4), l2 = new Uint8Array(n * L);
  for (let i = 0; i < d.nv; i++) { const j = remap[i]; if (j === 0xffffffff) continue; for (let a = 0; a < 3; a++) { p2[j * 4 + a] = carte ? pos[i * 4 + a] : serre(pos[i * 4 + a], 13); n2[j * 4 + a] = nor[i * 4 + a]; } u2[j * 2] = carte ? uv[i * 2] : serre(uv[i * 2], 13); u2[j * 2 + 1] = carte ? uv[i * 2 + 1] : serre(uv[i * 2 + 1], 13); for (let a = 0; a < L; a++) l2[j * L + a] = lum[i * L + a]; }
  const oct = t => new Uint8Array(t.buffer, t.byteOffset, t.byteLength), v = (t, s, c) => ajouter(E.encodeVertexBuffer(oct(t), n, s), c);
  const i16 = n < 65536, ix = i16 ? new Uint16Array(idx) : idx;
  console.log(d.nom.padEnd(16), d.matiere.padEnd(14), "tri", d.ni / 3, "->", idx.length / 3, " sommets", d.nv, "->", n, err ? "écart " + (err * 1000).toFixed(2) + " mm" : ""); apres += idx.length / 3;
  Object.assign(d, { nv: n, ni: idx.length, pos: v(p2, 8, "pos"), uv: v(u2, 4, "uv"), nor: v(n2, 4, "nor"), lum: v(l2, L, "lum"), idx: ajouter(E.encodeIndexBuffer(oct(ix), ix.length, i16 ? 2 : 4), "idx"), i32: !i16 });
}
const tout = Buffer.concat(parts); writeFileSync(out + "/mailles.bin", tout); writeFileSync(out + "/salle.json", JSON.stringify(S));
console.log({ avant, apres, octets: tout.length, gzip: gzipSync(tout, { level: 9 }).length, brotli: brotliCompressSync(tout).length, base64br: brotliCompressSync(Buffer.from(tout.toString("base64"))).length }, poids);
