import * as THREE from "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.module.min.js";

const $ = s => document.querySelector(s);
const CALME = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PETIT = Math.min(screen.width, screen.height) < 700;
const TITRES = [
  ["intro", 128, "#E8C65A"], ["vieux messages", 104, "#E8805C"], ["sidehustle", 174, "#D23BB0"], ["buisness model", 157, "#3FE0C0"], ["l'appelduvide", 96, "#7FA6F0"],
  ["imperméable", 166, "#BFD0F2"], ["long fleuve", 134, "#F0B43A"], ["sésame interlude", 110, "#E6E0D4"], ["dequoituparles!", 90, "#7A58E0"], ["persephone", 195, "#E0405A"]];
const OR = "#E0A33A";
// les cinq pulls : la face à montrer, le buste qui peut les porter (même base noire ou crème), le métal des embouts
const PULLS = {
  noir: { nom: "Noir", dit: "la spirale en couleur dans le dos", buste: "noir" },
  ecru: { nom: "Crème", dit: "la mini spirale devant, la grande dans le dos", buste: "ecru" },
  lueur: { nom: "Lueur", dit: "la spirale sur tout le dos", buste: "noir" },
  fantome: { nom: "Fantôme", dit: "noir sur noir, seul l'œil est en couleur", buste: "noir" },
  manches: { nom: "Spirale aux bras", dit: "une spirale sur chaque manche", buste: "ecru" } };
const RANGEES = [["noir", "ecru", "noir"], ["lueur", "manches", "fantome"], ["lueur", "manches", "fantome"]];      // de bas en haut, dans l'ordre de salle.py
// où suivre l'artiste : nom, adresse, taille du dessin, logo
const ABOS = [
  ["YouTube", "https://www.youtube.com/@Lev-cc7vc?sub_confirmation=1", 24, "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"],
  ["Spotify", "https://open.spotify.com/artist/5dNQFaWGIYmdqCllBynPgv", 24, "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"],
  ["Deezer", "https://www.deezer.com/artist/247558572", 24, "M18.81 4.16v3.03H24V4.16h-5.19zM6.27 8.38v3.027h5.189V8.38h-5.19zm12.54 0v3.027H24V8.38h-5.19zM6.27 12.594v3.027h5.189v-3.027h-5.19zm6.271 0v3.027h5.19v-3.027h-5.19zm6.27 0v3.027H24v-3.027h-5.19zM0 16.81v3.029h5.19v-3.03H0zm6.27 0v3.029h5.189v-3.03h-5.19zm6.271 0v3.029h5.19v-3.03h-5.19zm6.27 0v3.029H24v-3.03h-5.19Z"],
  ["Apple Music", "https://music.apple.com/fr/artist/levrailev/1722013010", 24, "M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z"],
  ["Qobuz", "https://www.qobuz.com/fr-fr/interpreter/levrailev/20859461", 180, "M24.26 0h131.48A24.26 24.26 0 0 1 180 24.26v131.48A24.26 24.26 0 0 1 155.74 180H24.26A24.26 24.26 0 0 1 0 155.74V24.26A24.26 24.26 0 0 1 24.26 0Z M154.98,107.69s-.06,0-.09,0h-20.06c6.73-8.99,22.89-30.61,22.9-30.62.73-1.01,1.17-2.25,1.17-3.59,0-3.32-2.65-6.01-5.95-6.08h0s-24.55,0-24.55,0h-.15s.14,0,.13,0c-2.34,0-4.38,1.9-4.38,4.24s1.9,4.23,4.23,4.23c.03,0,.06,0,.1,0h19.74s-22.82,30.51-22.84,30.53c-.77,1.02-1.23,2.29-1.23,3.67,0,3.37,2.73,6.09,6.09,6.09h24.88s0,0,.01,0c2.15,0,3.89-1.9,3.89-4.23s-1.74-4.23-3.89-4.23Z M45.53,115.85c4.68,0,9.06-1.32,12.77-3.61v-11.25c-2.91,3.88-7.55,6.39-12.77,6.39-8.81,0-15.96-7.15-15.96-15.96s7.14-15.96,15.96-15.96,15.96,7.15,15.96,15.96h0v43.76s0,.03,0,.05c0,2.34,1.9,4.24,4.23,4.24s4.23-1.9,4.23-4.24c0-.02,0-.03,0-.05v-43.76c0-13.49-10.93-24.43-24.42-24.43s-24.42,10.94-24.42,24.43,10.93,24.43,24.42,24.43Z M99.42,66.97c-4.68,0-9.06,1.32-12.77,3.61v11.25c2.91-3.88,7.55-6.39,12.77-6.39,8.81,0,15.96,7.15,15.96,15.96s-7.14,15.96-15.96,15.96-15.96-7.15-15.96-15.96h0v-43.76s0-.03,0-.05c0-2.34-1.9-4.24-4.23-4.24s-4.23,1.9-4.23,4.24c0,.02,0,.03,0,.05v43.76c0,13.49,10.93,24.43,24.42,24.43s24.42-10.94,24.42-24.43-10.93-24.43-24.42-24.43Z"]];
const cle = k => String(k + 1).padStart(2, "0");
// la même page sert le site (<html data-site> : votes dans la base D1, sons du site) et l'artefact (tout à côté d'elle, votes en aperçu)
const SITE = "site" in document.documentElement.dataset;
const SONS = SITE ? ["01-intro", "02-vieux-messages", "03-sidehustle", "04-buisness-model", "05-lappelduvide", "06-impermeable", "07-long-fleuve", "08-sesame-interlude", "09-dequoituparles", "10-persephone"].map(n => `../audio/${n}.mp3`) : TITRES.map((t, k) => `son/${cle(k)}.mp3`);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ------------------------------------------------------------ chargement */
const etat = $("#etat");
let reste = 0, total = 0;
const avance = () => { total && (etat.textContent = `On allume les lumières, ${Math.round(100 * (1 - reste / total))} %`); };
const suivre = p => { reste++; total++; return p.then(v => { reste--; avance(); return v; }); };
const texLoader = new THREE.TextureLoader();
const image = (f, couleur = true, repete = false) => suivre(texLoader.loadAsync("tex/" + f).then(t => {
  if (couleur) t.colorSpace = THREE.SRGBColorSpace;
  if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (PETIT && t.image.width > 2048) { const c = document.createElement("canvas"); c.width = c.height = 2048; c.getContext("2d").drawImage(t.image, 0, 0, 2048, 2048); t.image = c; }
  if (!couleur) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
  return t;
}));

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $("#salle"), antialias: true, powerPreference: "high-performance" }); }
catch (e) { etat.textContent = "Ce navigateur n'affiche pas la 3D. L'album, lui, s'écoute avec le lien en haut."; $("#attente").style.pointerEvents = "none"; throw e; }
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.65;
let ratio = Math.min(devicePixelRatio || 1, PETIT ? 1.75 : 2);
renderer.setPixelRatio(ratio);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#0B0912");
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 30);

/* ------------------------------------------------------------ matières : la lumière est déjà cuite, on la multiplie par la couleur */
const partage = { uHalo: { value: new THREE.Color(OR) }, uForce: { value: 1 }, uAmb: { value: 0 } };
const VERT = `
uniform vec3 uP0,uPe; uniform vec2 uU0,uUe; uniform vec4 uTour; uniform vec3 uDec; uniform float uMiroir;
#ifdef CARTE
attribute vec2 lum;
#else
attribute vec4 lum;
#ifdef DEMI
attribute vec4 lumB;
#endif
#endif
varying vec2 vUv,vLm; varying vec4 vLum; varying vec3 vN,vP;
void main(){
  vec3 p=uP0+position*uPe; vec3 n=normal;
  float c=cos(uTour.w), s=sin(uTour.w);
  p.xz=mat2(c,-s,s,c)*p.xz; n.xz=mat2(c,-s,s,c)*n.xz;
  p+=uTour.xyz+uDec; vP=p; vN=n; vUv=uU0+uv*uUe;
#ifdef CARTE
  vLm=lum; vLum=vec4(0.);
#else
  vLm=vec2(0.); vec4 l=lum*lum;
#ifdef DEMI
  l=mix(l,lumB*lumB,.5-.5*c);
#endif
  vLum=l;
#endif
  if(uMiroir>.5) p.y=-p.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const FRAG = `
uniform vec3 uTeinte,uHalo,uDuvet; uniform float uForce,uPlafond,uMiroir,uBrille,uSol,uAmb;
uniform vec4 uCase;
#ifdef IMAGE
uniform sampler2D uImage;
#endif
#ifdef PORTE
uniform vec3 uTeinteAv; uniform float uPasse;
#ifdef IMAGE
uniform sampler2D uAvant;
#endif
#endif
#ifdef CARTE
uniform sampler2D uLumB,uLumA;
#endif
varying vec2 vUv,vLm; varying vec4 vLum; varying vec3 vN,vP;
float hasard(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  if(uMiroir>.5 && vP.y<.004) discard;
  vec3 a=uTeinte;
#ifdef IMAGE
  a*=texture2D(uImage,vUv*uCase.zw+uCase.xy,-.4).rgb;
#endif
#ifdef PORTE
  float trait=0.;
  if(uPasse<2.){
    vec3 o=uTeinteAv;
#ifdef IMAGE
    o*=texture2D(uAvant,vUv,-.4).rgb;
#endif
    a=mix(a,o,smoothstep(uPasse-.012,uPasse+.012,vP.y)); trait=exp(-pow((vP.y-uPasse)/.014,2.));
  }
#endif
  vec3 L; float h;
#ifdef CARTE
  vec3 b=texture2D(uLumB,vLm).rgb; float r=texture2D(uLumA,vLm).r; L=b*b; h=r*r+.10*r;
#else
  L=vLum.rgb; h=max(vLum.a,0.); h+=.10*sqrt(h);
#endif
  L*=mix(vec3(1.),uHalo/max(dot(uHalo,vec3(.3,.5,.2)),.05),uAmb)*(1.-uAmb*.45);
  L=(L+uHalo*(h*uForce))*uPlafond;
  vec3 V=normalize(cameraPosition-(uMiroir>.5?vec3(vP.x,-vP.y,vP.z):vP)); vec3 N=normalize(vN); if(uMiroir>.5) N.y=-N.y;
  float nv=abs(dot(N,V));
  vec3 c=a*L;
  float g=dot(L,vec3(.3,.5,.2));
  c+=uDuvet*g*(.25+pow(1.-nv,2.5));
  if(uBrille>0.){ vec3 R=reflect(-V,N); c+=mix(vec3(1.),a*2.,step(.9,uBrille))*g*uBrille*(.10+.9*pow(max(R.y*.6+.4,0.),6.))*(.25+.75*pow(1.-nv,2.)+step(.9,uBrille)*.5); }
#ifdef PORTE
  c+=uHalo*trait*.55;
#endif
  float op=1.;
  if(uSol>.5){ float t=dot(a,vec3(.33)); op=1.-mix(.10,.62,pow(1.-nv,3.))*smoothstep(.65,.18,t); }
  if(uMiroir>.5) c*=exp(-vP.y*1.5)*.9;
  gl_FragColor=vec4(c,op);
  #include <tonemapping_fragment>
  gl_FragColor.rgb=pow(max(mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.55,.15))),gl_FragColor.rgb,1.20),0.),vec3(1.14));
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(hasard(gl_FragCoord.xy)-.5)/200.;
}`;

const REGLE = {                                    // brille : bois verni léger, 1 = métal
  mur: { }, sol: { sol: 1 }, bois: { brille: .10 }, plafond: {}, acier: { brille: .35 }, laque: { brille: .06 }, lin: { duvet: [.03, .03, .025] }, laiton: { brille: 1 }, feutre: { duvet: [.05, .04, .09] },
  tapis: { duvet: [.04, .025, .02] }, tissu_noir: { duvet: [.011, .011, .014] }, tissu_ecru: { duvet: [.018, .017, .015] }, tissu_manches: { duvet: [.018, .017, .015] }, tissu_lueur: { duvet: [.011, .011, .014] }, tissu_fantome: { duvet: [.011, .011, .014] }, cordon_noir: { duvet: [.02, .02, .024] }, cordon_ecru: {}, metal_noir: { brille: 1 }, metal_lueur: { brille: 1 }, metal_fantome: { brille: .6 }, metal_ecru: { brille: .6 },
  pochette: { brille: .03 } };

const CREME = new THREE.Color().setRGB(.83, .86, .90, THREE.LinearSRGBColorSpace), CLAIR = { tissu_ecru: CREME, tissu_manches: CREME };      // les spots sont chauds : le crème est un peu refroidi, sinon il vire au beige
const groupes = { bustes: {}, pochettes: {} };
const miroirs = new THREE.Group();

function attribut(buf, T, off, n, taille, norme) { return new THREE.BufferAttribute(new T(buf, off, n * taille), taille, norme); }

function batir(S, buf, tex) {
  for (const d of S.mailles) {
    const m = S.matieres[d.matiere], r = REGLE[d.matiere] || {};
    const g = new THREE.BufferGeometry(), carte = d.groupe !== "sommets";
    g.setAttribute("position", attribut(buf, Uint16Array, d.pos, d.nv, 4, true));
    g.setAttribute("uv", attribut(buf, Uint16Array, d.uv, d.nv, 2, true));
    g.setAttribute("normal", attribut(buf, Int8Array, d.nor, d.nv, 4, true));
    if (carte) g.setAttribute("lum", attribut(buf, Uint16Array, d.lum, d.nv, 2, true));
    else {
      const ib = new THREE.InterleavedBuffer(new Uint8Array(buf, d.lum, d.nv * d.nl), d.nl);
      g.setAttribute("lum", new THREE.InterleavedBufferAttribute(ib, 4, 0, true));
      if (d.nl === 8) g.setAttribute("lumB", new THREE.InterleavedBufferAttribute(ib, 4, 4, true));
    }
    g.setIndex(new THREE.BufferAttribute(d.i32 ? new Uint32Array(buf, d.idx, d.ni) : new Uint16Array(buf, d.idx, d.ni), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    const defs = {}; if (carte) defs.CARTE = 1; if (d.nl === 8) defs.DEMI = 1;
    let img = m.image && tex[d.matiere], cas = [0, 0, 1, 1], teinte = m.teinte;
    if (d.matiere === "pochette") {
      if (d.nom.startsWith("pochette_album")) img = tex.album;
      else { const k = +d.nom.slice(-2) - 1; img = tex.pochettes; cas = [(k % 5) / 5, 1 - (Math.floor(k / 5) + 1) / 2, 1 / 5, 1 / 2]; }
    }
    if (img) defs.IMAGE = 1;
    const bu = d.nom.startsWith("buste_") ? groupes.bustes[d.nom.slice(6)] ||= { tour: [], angle: 0, but: 0, porte: d.nom.slice(6), tissu: [], cordon: [], metal: [], passe: { value: 3 } } : null, genre = d.matiere.split("_")[0];
    if (bu && bu[genre]) defs.PORTE = 1;
    const couleur = new THREE.Color(d.matiere === "pochette" ? "#ffffff" : teinte); if (d.matiere === "pochette") couleur.multiplyScalar(1.45); if (CLAIR[d.matiere]) couleur.multiply(CLAIR[d.matiere]);
    const uImage = { value: img || null }, uTeinte = { value: couleur }, uDuvet = { value: new THREE.Color(...(r.duvet || [0, 0, 0])) }, uBrille = { value: r.brille || 0 }, uAvant = { value: img || null }, uTeinteAv = { value: couleur.clone() }, uTour = { value: new THREE.Vector4(d.axe[0], 0, d.axe[1], 0) }, uDec = { value: new THREE.Vector3() };
    const faire = miroir => new THREE.ShaderMaterial({
      defines: defs, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, transparent: !!r.sol, toneMapped: true,
      uniforms: {
        uP0: { value: new THREE.Vector3(...d.p0) }, uPe: { value: new THREE.Vector3(...d.pe) }, uU0: { value: new THREE.Vector2(...d.u0) }, uUe: { value: new THREE.Vector2(...d.ue) },
        uTour, uDec, uMiroir: { value: miroir ? 1 : 0 }, uTeinte, uDuvet, ...(defs.PORTE ? { uAvant, uTeinteAv, uPasse: bu.passe } : {}),
        uBrille, uSol: { value: r.sol ? 1 : 0 }, uPlafond: { value: S.plafond }, uCase: { value: new THREE.Vector4(...cas) },
        uImage, uLumB: { value: carte ? tex[d.groupe + "_base"] : null }, uLumA: { value: carte ? tex[d.groupe + "_anneau"] : null }, ...partage } });
    const o = new THREE.Mesh(g, faire(false)); o.frustumCulled = false; o.renderOrder = r.sol ? 1 : 2; scene.add(o);
    if (!r.sol && !PETIT && d.matiere !== "plafond" && d.matiere !== "tapis") { const q = new THREE.Mesh(g, faire(true)); q.frustumCulled = false; q.renderOrder = 0; miroirs.add(q); }
    if (bu) { bu.tour.push(uTour.value); if (defs.PORTE) bu[genre].push({ uImage, uTeinte, uDuvet, uBrille, uAvant, uTeinteAv }); }
    if (d.nom.startsWith("pochette_")) groupes.pochettes[d.nom.slice(9)] = { dec: uDec.value, v: 0 };
  }
  miroirs.renderOrder = 0; scene.add(miroirs);
}

/* ------------------------------------------------------------ les disques : sillons et reflets en éventail, comme un vrai vinyle */
const DV = `varying vec2 vXY; varying vec3 vP,vX,vY,vZ; uniform float uMir;
void main(){ vXY=position.xy; vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; vX=normalize(mat3(modelMatrix)*vec3(1,0,0)); vY=normalize(mat3(modelMatrix)*vec3(0,1,0)); vZ=cross(vX,vY); if(uMir>.5) w.y=-w.y; gl_Position=projectionMatrix*viewMatrix*w; }`;
const DF = `uniform sampler2D uImage,uRond; uniform float uA,uR,uPlein,uLabel,uMir,uLum,uForce; uniform vec3 uL1,uL2,uHalo; uniform vec4 uCase;
varying vec2 vXY; varying vec3 vP,vX,vY,vZ;
float h1(float x){return fract(sin(x*91.7)*4375.5);}
float bruit(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
void main(){
  if(uMir>.5 && vP.y<.004) discard;
  float r=length(vXY)/uR; if(r>1.) discard;
  float s=sin(uA),c=cos(uA); vec2 q=mat2(c,-s,s,c)*vXY/uR;
  float lab=1.-smoothstep(uLabel-.004,uLabel+.004,r);
  vec3 im=texture2D(uImage,q*.5+.5).rgb; im=max(mix(vec3(dot(im,vec3(.3,.5,.2))),im,1.4),0.); vec3 a=mix(vec3(.012),im,uPlein);
  if(uLabel>0.&&uPlein<.5){ a=mix(a,texture2D(uRond,(q/uLabel*.46+.5)*uCase.zw+uCase.xy).rgb*1.1,lab); }
  float fin=fwidth(r)*uR*900.; float sil=(.5+.5*sin(r*uR*5200.))*clamp(1.-fin,0.,1.);
  float plage=bruit(r*46.+3.)*.6+bruit(r*190.)*.4;
  float lisse=0.; for(int i=1;i<5;i++){ lisse+=1.-smoothstep(.003,.006,abs(r-(uLabel+.08+(1.-uLabel-.1)*float(i)*.2))); }
  vec3 V=normalize(cameraPosition-(uMir>.5?vec3(vP.x,-vP.y,vP.z):vP));
  vec2 t2=vec2(-vXY.y,vXY.x)/max(length(vXY),1e-4); vec3 T=vX*t2.x+vY*t2.y;
  vec3 H1=normalize(normalize(uL1-vP)+V),H2=normalize(normalize(uL2-vP)+V);
  float k1=dot(T,H1),k2=dot(T,H2);
  float e1=pow(max(1.-k1*k1,0.),70.)+.25*pow(max(1.-k1*k1,0.),9.), e2=pow(max(1.-k2*k2,0.),70.)+.25*pow(max(1.-k2*k2,0.),9.);
  float spec=(e1+e2*.8)*(.45+.75*plage+.25*sil)*(1.-lab*.95)*(1.-.6*clamp(lisse,0.,1.));
  vec3 col=a*uLum*(1.-uPlein*.16*clamp(lisse,0.,1.))*(1.-uPlein*(.08*sil+.06*plage))+vec3(1.,.96,.9)*spec*mix(.16,.035,uPlein);
  col+=uHalo*uForce*.05*smoothstep(.975,1.,r);
  float trou=1.-smoothstep(uPlein>.5?.0085:.022,uPlein>.5?.0105:.026,r); col=mix(col,vec3(.55,.5,.42)*uLum*(1.-uPlein),trou);
  if(uMir>.5) col*=exp(-vP.y*1.5)*.9;
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  gl_FragColor.rgb=pow(max(mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.55,.15))),gl_FragColor.rgb,1.20),0.),vec3(1.14));
  #include <colorspace_fragment>
}`;
let geant, petit, bras, platinePied;
function disque(R, img, opt) {
  const m = new THREE.ShaderMaterial({ vertexShader: DV, fragmentShader: DF, uniforms: { uImage: { value: img }, uRond: { value: opt.rond || img }, uA: { value: 0 }, uR: { value: R }, uPlein: { value: opt.plein }, uLabel: { value: opt.label }, uLum: { value: opt.lum }, uMir: { value: 0 },
    uL1: { value: new THREE.Vector3(...opt.l1) }, uL2: { value: new THREE.Vector3(...opt.l2) }, uCase: { value: new THREE.Vector4(0, 0, 1, 1) }, ...partage } });
  const o = new THREE.Mesh(new THREE.CircleGeometry(R, 160), m); o.renderOrder = 2; scene.add(o); return o;
}

function poserDisques(S, tex) {
  const [gx, gy, gz, gr] = S.reperes.geant;
  geant = disque(gr, tex.disque, { plein: 1, label: .0, lum: 1.35, l1: [-1.1, 2.9, .9], l2: [1.2, 2.9, .6] });
  geant.position.set(gx, gz, -gy + .014);
  const tranche = new THREE.Mesh(new THREE.CylinderGeometry(gr, gr, .014, 128, 1, true), new THREE.MeshBasicMaterial({ color: "#050408" }));
  tranche.rotation.x = Math.PI / 2; tranche.position.set(gx, gz, -gy + .007); tranche.renderOrder = 2; scene.add(tranche);
  if (!PETIT) { const m = geant.material.clone(); m.uniforms.uMir.value = 1; m.uniforms.uA = geant.material.uniforms.uA; m.uniforms.uForce = partage.uForce; m.uniforms.uHalo = partage.uHalo; m.uniforms.uImage.value = tex.disque; m.side = THREE.DoubleSide; const q = new THREE.Mesh(geant.geometry, m); q.position.copy(geant.position); q.frustumCulled = false; q.renderOrder = 0; scene.add(q); }
  const [px, py, pz, pr] = S.reperes.petit;
  petit = disque(pr, tex.disque, { plein: 0, label: .34, lum: .9, rond: tex.album, l1: [1, 2.8, -.5], l2: [.9, 2.8, .5] });
  petit.rotation.x = -Math.PI / 2; petit.position.set(px, pz + .001, -py);
  const bord = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, .003, 96, 1, true), new THREE.MeshBasicMaterial({ color: "#060508" })); bord.position.set(px, pz - .0006, -py); bord.renderOrder = 2; scene.add(bord);
  // le bras : un tube, un contrepoids, une tête
  const [bx, by, bz] = S.reperes.bras, met = new THREE.MeshBasicMaterial({ color: "#B9AFA0" }), som = new THREE.MeshBasicMaterial({ color: "#15131A" });
  bras = new THREE.Group(); bras.position.set(bx, bz, -by);
  const add = (geo, mat, f) => { const o = new THREE.Mesh(geo, mat); f(o); o.renderOrder = 2; bras.add(o); return o; };
  add(new THREE.CylinderGeometry(.0042, .0042, .262, 14), met, o => { o.rotation.z = Math.PI / 2; o.position.x = .094; });
  add(new THREE.CylinderGeometry(.014, .014, .032, 24), som, o => { o.rotation.z = Math.PI / 2; o.position.x = -.052; });
  add(new THREE.BoxGeometry(.034, .007, .017), som, o => { o.position.set(.230, -.003, 0); });
  add(new THREE.BoxGeometry(.010, .012, .009), som, o => { o.position.set(.236, -.0085, 0); });
  bras.userData = { D: Math.hypot(px - bx, py - by), vers: Math.atan2(py - by, px - bx), a: 0 }; scene.add(bras);
}
const L_BRAS = .236, angleBras = r => { const D = bras.userData.D; return Math.acos(Math.min(1, (L_BRAS ** 2 + D * D - r * r) / (2 * L_BRAS * D))); };

/* ------------------------------------------------------------ les endroits */
const VUES = {
  salle: { pos: [0, 1.55, 3.0], vise: [0, 1.27, -1.6], large: 5.5, haut: 3.75, d: 4.2, marge: [1.15, .35] },
  pulls: { pos: [0, 1.42, 1.15], vise: [0, 1.26, -1.35], large: 4.2, haut: 2.0, d: 2.3, marge: [.8, .3] },
  etagere: { pos: [-.22, 1.66, -.28], vise: [-2.6, .70, -.28], large: 2.3, haut: 2.02, d: 2.25, marge: [.7, .4] },
  vinyles: { pos: [.60, 1.56, -.22], vise: [2.72, 1.27, -.30], large: 2.2, haut: 1.90, d: 2.05, marge: [.7, .4] },
  abonner: { pos: [2.06, 1.40, -.72], vise: [2.40, 1.36, -2.29], large: .72, haut: 1.22, d: 1.6 },
  buste_noir: { pos: [-1.02, 1.32, 1.15], vise: [-1.30, 1.06, -1.05], large: 1.25, haut: 1.56, d: 2.2 },
  buste_ecru: { pos: [1.02, 1.32, 1.15], vise: [1.30, 1.06, -1.05], large: 1.25, haut: 1.56, d: 2.2 } };
let vue = "salle", but = null;
const cam = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, fov: 50 }, regard = { yaw: 0, pitch: 0, avance: 0, vy: 0, vp: 0 };
const vLoin = new THREE.Vector3();
function viser(nom) {
  const v = VUES[nom], p = new THREE.Vector3(...v.pos), c = new THREE.Vector3(...v.vise), asp = camera.aspect;
  const dir = c.clone().sub(p).normalize();
  // le champ s'adapte au format : tout ce qui compte tient en largeur comme en hauteur, sinon on recule un peu
  let fov = 2 * Math.atan(Math.max(v.haut, v.large / asp) / 2 / v.d) * 180 / Math.PI, max = asp < .8 ? (nom === "pulls" ? 82 : 72) : 62;
  if (fov > max) { const re = Math.min((Math.tan(fov * Math.PI / 360) / Math.tan(max * Math.PI / 360) - 1) * v.d, nom === "salle" ? .35 : nom === "pulls" ? 2.05 : 1.3); p.addScaledVector(dir.clone().setY(0).normalize(), -re); dir.copy(c).sub(p).normalize(); fov = max; }
  return { pos: p, yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.asin(dir.y), fov: Math.max(fov, 30) };
}
function aller(nom, sec) {
  if (!VUES[nom]) return;
  vue = nom; but = viser(nom); regard.yaw = regard.pitch = regard.avance = 0;
  let d = but.yaw - cam.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; but.yaw = cam.yaw + d;
  if (sec || CALME) { cam.pos.copy(but.pos); cam.yaw = but.yaw; cam.pitch = but.pitch; cam.fov = but.fov; }
  document.querySelectorAll("nav button").forEach(b => b.setAttribute("aria-current", b.dataset.vue === (nom.startsWith("buste_") ? "pulls" : nom)));
  cartel(null); if (!nom.startsWith("buste_")) { cabineDe = null; cabine.hidden = true; }
  conseiller();
}

/* ------------------------------------------------------------ les votes : chacun fait son top 3 des titres et son top 2 des pulls, dans l'ordre, pas plus */
const DESSIN_COEUR = "M12 20.7C5.4 15.6 2.2 12.2 2.2 8.4 2.2 5.4 4.4 3.3 7.2 3.3c2 0 3.8 1 4.8 2.8 1-1.8 2.8-2.8 4.8-2.8 2.8 0 5 2.1 5 5.1 0 3.8-3.2 7.2-9.8 12.3z";
const SVG_COEUR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${DESSIN_COEUR}"/></svg>`;
const PLACES = { design: 2, titre: 3 }, CHOIX = { design: Object.keys(PULLS), titre: TITRES.map((t, k) => cle(k)) };
const garde = { lire(c) { try { return localStorage.getItem("showroom:" + c); } catch (e) { return null; } }, ecrire(c, v) { try { localStorage.setItem("showroom:" + c, v); } catch (e) {} } };
const votes = { actif: false, n: { design: {}, titre: {} }, moi: { design: [], titre: [] }, recu: { design: [], titre: [] }, envoi: {} }, coeurs = [];
function relire() { try { const m = JSON.parse(garde.lire("tops")); for (const t in PLACES) if (Array.isArray(m?.[t])) votes.moi[t] = votes.recu[t] = [...new Set(m[t])].filter(c => CHOIX[t].includes(c)).slice(0, PLACES[t]); } catch (e) {} }
relire(); addEventListener("storage", e => { if (e.key === "showroom:tops") { relire(); montrerVotes(); } });      // un autre onglet a voté
let votant = garde.lire("votant");
if (!/^[0-9a-f]{32}$/.test(votant)) { votant = [...crypto.getRandomValues(new Uint8Array(16))].map(o => o.toString(16).padStart(2, "0")).join(""); garde.ecrire("votant", votant); }
const rang = (type, c) => votes.moi[type].indexOf(c) + 1, plein = type => votes.moi[type].length >= PLACES[type];
// ce que dit la bulle : la place dans mon top, sinon dans combien de tops des visiteurs
function enVotes(type, c) { const r = rang(type, c), n = votes.n[type][c]?.n | 0; return r ? `, ton top ${r}` : n ? `, dans ${n} top${n > 1 ? "s" : ""}` : ""; }
// un bouton de vote dans la page ; c peut être une fonction quand le choix change (titre en cours, skin porté)
function coeur(type, c, nom, b = document.createElement("button")) {
  b.type = "button"; b.classList.add("coeur"); b.innerHTML = SVG_COEUR + "<b></b>"; coeurs.push({ b, type, c, nom });
  b.onclick = () => { const x = typeof c === "function" ? c() : c; if (x) voter(type, x); }; return b;
}
function poserTop(type, top) { votes.moi[type] = top; garde.ecrire("tops", JSON.stringify(votes.moi)); montrerVotes(); envoyer(type); }
// un choix de plus prend la place suivante, un choix repris la libère ; renvoie false quand le top est complet
function voter(type, c, de) {
  if (!votes.actif) return true;
  const moi = votes.moi[type];
  if (moi.includes(c)) { poserTop(type, moi.filter(x => x !== c)); return true; }
  if (!plein(type)) { poserTop(type, [...moi, c]); return true; }
  cartel({ texte: `Ton top ${PLACES[type]} est complet`, bouton: `Remplacer le top ${PLACES[type]}`, agir: () => { poserTop(type, [...votes.moi[type].slice(0, PLACES[type] - 1), c]); cartel(de || null, !!de); }, conseil: 1, de }, true);
  return false;
}
// l'affichage change tout de suite, la base suit ; un seul envoi à la fois, toujours avec le dernier état
async function envoyer(type) {
  if (!SITE || votes.envoi[type]) return; votes.envoi[type] = true;
  try {
    let top; do {
      top = votes.moi[type];
      const r = await fetch("../api/votes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, votant, top }) }); if (!r.ok) throw new Error(r.status);
      votes.n = await r.json(); votes.recu[type] = top;
    } while (top !== votes.moi[type]);
  } catch (e) { votes.moi[type] = votes.recu[type]; garde.ecrire("tops", JSON.stringify(votes.moi)); cartel({ texte: "Le vote n'est pas passé, réessaie", conseil: 1 }, true); }
  votes.envoi[type] = false; montrerVotes();
}
function montrerVotes() {
  document.body.classList.toggle("vote", votes.actif); if (!votes.actif) return;
  for (const { b, type, c, nom } of coeurs) {
    const x = typeof c === "function" ? c() : c; b.hidden = !x; if (!x) continue;
    const r = rang(type, x), n = typeof nom === "function" ? nom() : nom; b.setAttribute("aria-pressed", !!r); b.lastElementChild.textContent = r ? "top " + r : "";
    b.setAttribute("aria-label", r ? `${n}, ton top ${r}, retirer` : `Mettre ${n} dans ton top ${PLACES[type]}`);
  }
  etiquettes.forEach(e => e.peindre()); if (cartelDe?.vote) cartel(cartelDe, cartelTenu);
}
async function ouvrirVotes() {
  if (SITE) { try { const r = await fetch("../api/votes"); if (!r.ok) return; votes.n = await r.json(); } catch (e) { return; } }      // sans la base (copie GitHub Pages), pas de votes affichés
  votes.actif = true; montrerVotes(); conseiller();
}
// en arrivant devant l'étagère ou les vinyles, une phrase dit comment voter, une seule fois
const TACTILE = matchMedia("(hover: none)").matches, conseilVu = new Set();
function conseiller() {
  const t = { etagere: `${TACTILE ? "Touche" : "Clique"} tes deux pulls préférés, dans l'ordre`, vinyles: TACTILE ? "Touche une pochette pour l'écouter et faire ton top 3" : "La pochette pour écouter, l'étiquette pour ton top 3" }[vue];
  if (!t || !votes.actif || conseilVu.has(vue) || cartelDe) return; conseilVu.add(vue); cartel({ texte: SITE ? t : t + ". Ici c'est un aperçu, les votes comptent sur le site", conseil: 1 }, true);
}

/* ------------------------------------------------------------ l'album */
const son = new Audio(); son.preload = "none"; let piste = -1, ctx, ana, spectre, basse = 0;
const couleurBut = new THREE.Color(OR);
const liste = $("#liste");
TITRES.forEach(([t, d], k) => { const li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "titre"; b.innerHTML = `<span>${k + 1}</span>`; b.append(t); const e = document.createElement("em"); e.textContent = mmss(d); b.append(e); b.onclick = () => jouer(k); li.append(b, coeur("titre", cle(k), t)); liste.append(li); });
function brancher() {
  if (ctx) { ctx.resume().catch(() => {}); return; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); const s = ctx.createMediaElementSource(son); ana = ctx.createAnalyser(); ana.fftSize = 512; ana.smoothingTimeConstant = .72; s.connect(ana); ana.connect(ctx.destination); spectre = new Uint8Array(ana.frequencyBinCount); ctx.resume().catch(() => {}); } catch (e) { ana = null; }
}
function jouer(k) {
  if (k !== undefined && k !== piste) {
    piste = k; son.src = SONS[k];
    const [t, , c] = TITRES[k]; $("#quoi").textContent = t; couleurBut.set(c); document.documentElement.style.setProperty("--titre", c);
    liste.querySelectorAll(".titre").forEach((b, i) => b.setAttribute("aria-current", i === k));
    if (petit) { const u = petit.material.uniforms; u.uRond.value = textures.pochettes; u.uCase.value.set((k % 5) / 5, 1 - (Math.floor(k / 5) + 1) / 2, 1 / 5, 1 / 2); }
  }
  montrerVotes(); brancher();
  son.play().catch(e => { if (e.name !== "AbortError") $("#quoi").textContent = "Le son n'a pas démarré, réessaie"; });
}
const basculer = () => son.paused ? jouer(piste < 0 ? 0 : undefined) : son.pause();
const suivant = () => jouer((piste + 1) % 10);
son.onplay = son.onpause = () => { document.body.classList.toggle("joue", !son.paused); $("#lire").setAttribute("aria-label", son.paused ? "Lecture" : "Pause"); };
son.onended = suivant;
let glisse = false;
son.ontimeupdate = () => { if (glisse || !son.duration) return; const p = son.currentTime / son.duration; $("#barre").value = p * 1000; $("#barre").style.setProperty("--p", p * 100 + "%"); $("#ou").textContent = mmss(son.currentTime); };
$("#barre").oninput = e => { glisse = true; e.target.style.setProperty("--p", e.target.value / 10 + "%"); if (son.duration) $("#ou").textContent = mmss(e.target.value / 1000 * son.duration); };
$("#barre").onchange = e => { glisse = false; if (son.duration) son.currentTime = e.target.value / 1000 * son.duration; };
$("#lire").onclick = basculer; $("#suivant").onclick = suivant;
const ouvrir = o => { liste.hidden = !o; $("#ouvre").setAttribute("aria-expanded", o); };
$("#ouvre").onclick = () => ouvrir(liste.hidden);
document.querySelectorAll("nav button").forEach(b => b.onclick = () => { aller(b.dataset.vue); try { history.replaceState(null, "", "#" + b.dataset.vue); } catch (e) {} });
addEventListener("hashchange", () => aller(location.hash.slice(1)));

/* ------------------------------------------------------------ ce qu'on accroche en plus : étiquettes de vote, liens d'abonnement */
const PV = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const PF = `uniform sampler2D uImage; uniform vec3 uHalo; uniform float uAmb,uLum,uVif; varying vec2 vUv;
void main(){
  vec4 t=texture2D(uImage,vUv); if(t.a<.01) discard;
  vec3 c=t.rgb*uLum*(1.+uVif*.45)*mix(vec3(1.),uHalo/max(dot(uHalo,vec3(.3,.5,.2)),.05),uAmb*.6)*(1.-uAmb*.35);
  gl_FragColor=vec4(c,t.a);
  #include <tonemapping_fragment>
  gl_FragColor.rgb=pow(max(mix(vec3(dot(gl_FragColor.rgb,vec3(.3,.55,.15))),gl_FragColor.rgb,1.20),0.),vec3(1.14));
  #include <colorspace_fragment>
}`;
const etiquettes = [], poses = []; let survol = null;
function toileDe(l, h) { const c = document.createElement("canvas"); c.width = l; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { t, x: c.getContext("2d"), l, h }; }
function plaque(tx, l, h, pos, tour, lum) {
  const uVif = { value: 0 }, o = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, transparent: true, uniforms: { uImage: { value: tx.t }, uLum: { value: lum }, uVif, ...partage } }));
  o.position.set(...pos); o.rotation.y = tour; o.renderOrder = 4; scene.add(o); const p = { o, uVif, saut: 0 }; poses.push(p); return p;
}
// l'étiquette de boutique : carton crème et un cœur ; choisie, elle passe au rouge avec sa place dans le top
const FEUILLES = {};
function etiquette(type, c, pos, tour) {
  const f = FEUILLES[type + c] ||= (() => {
    const tx = toileDe(320, 128), e = { tx, de: "", plaques: [] };
    e.peindre = () => {
      const r = rang(type, c), de = r + "|" + (!r && plein(type)); e.plaques.forEach(p => p.o.visible = votes.actif); if (de === e.de) return;
      if (e.de && r !== e.r) e.plaques.forEach(p => p.saut = 1); e.de = de; e.r = r;
      const { x } = tx; x.clearRect(0, 0, 320, 128); x.fillStyle = r ? "#C8371F" : "#F3EADA"; x.beginPath(); x.roundRect(4, 4, 312, 120, 14); x.fill();
      if (r) { x.font = '96px "Vide Base","Arial Narrow",sans-serif'; x.fillStyle = "#FFF6E6"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("top " + r, 160, 70); }
      else { x.save(); x.globalAlpha = plein(type) ? .35 : 1; x.translate(160 - 40, 25); x.scale(3.3, 3.3); x.strokeStyle = "#2A2338"; x.lineWidth = 2; x.stroke(new Path2D(DESSIN_COEUR)); x.restore(); }
      tx.t.needsUpdate = true;
    };
    etiquettes.push(e); return e;
  })();
  const p = plaque(f.tx, .165, .066, pos, tour, .82); p.o.visible = votes.actif; f.plaques.push(p); return p;
}
// où s'abonner : cinq lignes peintes à même le mur du fond, à droite, comme le cartel d'une galerie
const abos = $("#abos");
ABOS.forEach(([nom, url]) => { const a = document.createElement("a"); a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "S'abonner sur " + nom; abos.append(a); });
async function peindreAbos() {
  try { await document.fonts.load('80px "Vide Vertige"'); await document.fonts.load('80px "Vide Base"'); } catch (e) {}
  const z = -2.294, x0 = 2.19, l = .52, h = .13, haut = 1.60, peinture = "#F6EEDFC8";
  const ligne = (y, dessin) => { const tx = toileDe(1040, 260); tx.x.fillStyle = peinture; tx.x.textBaseline = "middle"; dessin(tx.x); tx.t.needsUpdate = true; return plaque(tx, l, h, [x0 + l / 2, y, z], 0, .78); };
  ligne(haut + .16, x => { x.font = '176px "Vide Vertige","Arial Narrow",sans-serif'; x.fillText("abonne-toi", 4, 138); });
  ABOS.forEach(([nom, , t, d], k) => {
    const y = haut - k * h, p = ligne(y, x => {
      x.save(); x.translate(4, 60); x.scale(140 / t, 140 / t); x.fill(new Path2D(d), "evenodd"); x.restore();
      x.font = '128px "Vide Base","Arial Narrow",sans-serif'; x.fillText(nom, 200, 138);
    });
    cible(x0 + l / 2, y, z + .03, l + .04, h, .05, { texte: `levrailev sur ${nom}`, bouton: "S'abonner", agir: () => abos.children[k].click(), vue: "abonner", plaque: p });
    abos.children[k].onfocus = () => { if (document.body.classList.contains("clavier")) { if (vue !== "abonner") aller("abonner"); survol = p; } }; abos.children[k].onblur = () => { survol = null; };
  });
}

/* ------------------------------------------------------------ ce qu'on peut toucher */
const cibles = [], ray = new THREE.Raycaster();
function cible(x, y, z, l, h, p, quoi) { const o = new THREE.Mesh(new THREE.BoxGeometry(l, h, p)); o.position.set(x, y, z); o.updateMatrixWorld(); o.userData = quoi; cibles.push(o); return o; }
const dire = n => `${PULLS[n].nom}, ${PULLS[n].dit}`;
function retourner(c) { const b = groupes.bustes[c]; b.but += Math.PI; }
const SKINS = {};      // par pull : ce que deviennent le tissu, les cordons et les embouts
function preparerSkins(S) {
  const prendre = nom => { const r = REGLE[nom] || {}, t = new THREE.Color(S.matieres[nom].teinte); if (CLAIR[nom]) t.multiply(CLAIR[nom]); return { teinte: t, duvet: r.duvet || [0, 0, 0], brille: r.brille || 0, image: textures[nom] || null }; };
  for (const n in PULLS) SKINS[n] = { tissu: prendre("tissu_" + n), cordon: prendre("cordon_" + PULLS[n].buste), metal: prendre(S.matieres["metal_" + n] ? "metal_" + n : "metal_" + PULLS[n].buste) };
}
// le nouveau skin monte le long du pull, de l'ourlet à la capuche
function habiller(c, n) {
  const b = groupes.bustes[c]; if (b.porte === n) return; b.porte = n; b.cible.texte = dire(n);
  for (const g of ["tissu", "cordon", "metal"]) for (const u of b[g]) { const s = SKINS[n][g]; u.uAvant.value = u.uImage.value; u.uTeinteAv.value.copy(u.uTeinte.value); u.uImage.value = s.image; u.uTeinte.value.copy(s.teinte); u.uDuvet.value.setRGB(...s.duvet); u.uBrille.value = s.brille; }
  b.passe.value = CALME ? 3 : .78; if (cabineDe === c) montrerChoix();
}
// la cabine : on s'approche du buste cliqué et on choisit le skin ; un nouveau clic sur le pull le retourne
const cabine = $("#cabine"), choix = $("#skins"); let cabineDe = null;
Object.keys(PULLS).forEach((n, k) => { const b = document.createElement("button"); b.type = "button"; b.dataset.skin = n; b.title = PULLS[n].nom; b.setAttribute("aria-label", PULLS[n].nom); b.style.backgroundPosition = `${k * 25}% 0`; b.onclick = () => habiller(cabineDe, n); choix.append(b); });
$("#tourne").onclick = () => retourner(cabineDe);
coeur("design", () => cabineDe && groupes.bustes[cabineDe].porte, () => PULLS[groupes.bustes[cabineDe].porte].nom, $("#aime-design"));
coeur("titre", () => piste >= 0 && cle(piste), () => TITRES[piste][0], $("#aime"));
for (const n in PULLS) { const b = coeur("design", n, "le pull " + PULLS[n].nom); b.prepend(PULLS[n].nom); $("#designs").append(b); }
function montrerChoix() { const n = groupes.bustes[cabineDe].porte; $("#skin-nom").textContent = PULLS[n].nom; $("#skin-dit").textContent = PULLS[n].dit; choix.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.skin === n)); montrerVotes(); }
function ouvrirCabine(c) { if (cabineDe === c) return retourner(c); aller("buste_" + c); cabineDe = c; montrerChoix(); cabine.hidden = false; }
function poserCibles(S) {
  for (const c of ["noir", "ecru"]) { const [x, y] = S.reperes.bustes[c]; groupes.bustes[c].cible = cible(x, 1.1, -y, .9, 1.5, .5, { texte: dire(c), bouton: "Changer le skin", agir: () => ouvrirCabine(c), vue: "pulls", skin: 1 }).userData; }
  for (const d of S.mailles) if (d.nom.startsWith("pochette_")) {
    const n = d.nom.slice(9), c = d.p0.map((v, i) => v + d.pe[i] / 2);
    if (n === "album2") continue; else if (n === "album") cible(...c, Math.max(d.pe[0], .05), d.pe[1], d.pe[2], { texte: "L'appel du vide, 10 titres", bouton: "Lancer l'album", agir: () => jouer(0), vue: "vinyles", direct: 1 });
    else {
      const vote = ["titre", n], texte = TITRES[+n - 1][0], p = etiquette("titre", n, [2.645, d.p0[1] - .036, c[2]], -Math.PI / 2);
      cible(...c, Math.max(d.pe[0], .05), d.pe[1], d.pe[2], { texte, vote, agir: () => jouer(+n - 1), vue: "vinyles", direct: 1 });
      cible(2.62, d.p0[1] - .044, c[2], .05, .085, .30, { texte, vote, vue: "vinyles", plaque: p });
    }
  }
  const [px, py, pz] = S.reperes.platine; cible(px, pz + .07, -py, .40, .15, .49, { texte: "La platine", bouton: "Lecture ou pause", agir: basculer, vue: "vinyles", direct: 1 });
  const [gx, gy, gz, gr] = S.reperes.geant; cible(gx, gz, -gy, gr * 1.8, gr * 1.8, .05, { texte: "L'album, en grand", bouton: "Lecture ou pause", agir: basculer, vue: "salle", direct: 1 });
  const [ex, ey, ez] = S.reperes.etagere; const { colonnes: co, niveaux: ni } = S.reperes, pas = Math.abs(co[1] - co[0]);
  RANGEES.forEach((r, i) => r.forEach((n, k) => cible(ex - .25, ni[i] + .143, -co[k], .55, .378, pas * .96, { texte: PULLS[n].nom, vote: ["design", n], vue: "etagere", doux: 1, plaque: etiquette("design", n, [ex + .004, ni[i] - .018, -co[k]], Math.PI / 2) })));
}
const boite = $("#cartel"); let cartelDe = null, cartelT, cartelTenu = false;
function cartel(u, tenir) {
  clearTimeout(cartelT); cartelDe = u; cartelTenu = !!tenir; boite.hidden = !u; if (!u) return;
  const v = votes.actif && u.vote, oui = v && rang(...v), b = boite.lastElementChild;
  boite.firstElementChild.textContent = v ? u.texte + enVotes(...v) : u.texte;
  b.hidden = !(v || u.bouton) || (u.direct && !tenir); b.className = v ? "coeur" : ""; v ? b.setAttribute("aria-pressed", !!oui) : b.removeAttribute("aria-pressed");
  b.innerHTML = v && !oui ? SVG_COEUR : ""; b.append(v ? oui ? "Retirer" : "Mettre dans mon top " + PLACES[v[0]] : u.bouton || ""); b.onclick = v ? () => voter(...v, u) : u.agir;
  if (tenir) cartelT = setTimeout(() => cartel(null), 6000);
}
const souris = new THREE.Vector2();
function sous(e) { const r = renderer.domElement.getBoundingClientRect(); souris.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(souris, camera); return ray.intersectObjects(cibles, false)[0]?.object.userData || null; }
const toile = renderer.domElement; const doigts = new Map(); let bouge = 0, ecart = 0;
toile.addEventListener("pointerdown", e => { toile.setPointerCapture(e.pointerId); doigts.set(e.pointerId, [e.clientX, e.clientY]); bouge = doigts.size > 1 ? 99 : 0; ecart = 0; toile.classList.add("tire"); ouvrir(false); });
toile.addEventListener("pointermove", e => {
  const a = doigts.get(e.pointerId);
  if (!a) { if (e.pointerType === "mouse") { const u = sous(e); toile.classList.toggle("vise", cabineDe ? !!u?.skin : !!u); survol = cabineDe ? null : u?.plaque || null; if (!cabineDe && u !== cartelDe && !(cartelDe?.conseil && (!u || u === cartelDe.de))) cartel(u); } return; }
  const dx = e.clientX - a[0], dy = e.clientY - a[1]; doigts.set(e.pointerId, [e.clientX, e.clientY]);
  if (doigts.size === 2) { const [p, q] = [...doigts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (ecart) avancer((d - ecart) * .006); ecart = d; return; }
  bouge += Math.abs(dx) + Math.abs(dy); const k = camera.fov * Math.PI / 180 / innerHeight; tourner(dx * k * 1.1, dy * k * 1.1);
});
const tourner = (y, p) => { regard.yaw = Math.max(-1.5, Math.min(1.5, regard.yaw + y)); regard.pitch = Math.max(-.6, Math.min(.5, regard.pitch + p)); };
const avancer = d => { regard.avance = Math.max(-.4, Math.min(vue === "salle" ? 2.6 : 1.0, regard.avance + d)); };
const lache = e => { if (!doigts.has(e.pointerId)) return; doigts.delete(e.pointerId); toile.classList.remove("tire"); ecart = 0;
  if (e.type === "pointerup" && bouge < 7) { const u = sous(e); if (u?.skin) return u.agir(); if (cabineDe) return aller("pulls"); if (!u) return cartel(null);
    if (vue === u.vue || (u.direct && vue === "salle" && u.vue === "salle")) { const doigt = e.pointerType !== "mouse"; if (u.doux && doigt && cartelDe !== u) return cartel(u, true); if (u.agir) u.agir(); else if (u.vote && !voter(...u.vote, u)) return; cartel(u, doigt); } else { aller(u.vue); cartel(u, true); } } };
toile.addEventListener("pointerup", lache); toile.addEventListener("pointercancel", lache); toile.addEventListener("pointerleave", e => { survol = null; if (!doigts.size && e.pointerType === "mouse" && !boite.matches(":hover") && !cartelDe?.conseil) cartel(null); });
toile.addEventListener("wheel", e => { e.preventDefault(); avancer(-e.deltaY * (e.ctrlKey ? .012 : .0022)); }, { passive: false });
// pincer au pavé tactile avance dans la salle, où que soit le curseur, au lieu d'agrandir la page
addEventListener("wheel", e => { if (e.ctrlKey && e.target !== toile) { e.preventDefault(); avancer(-e.deltaY * .012); } }, { passive: false });
for (const g of ["gesturestart", "gesturechange"]) addEventListener(g, e => e.preventDefault(), { passive: false });
addEventListener("keydown", e => {
  if (e.key === "Tab") document.body.classList.add("clavier");
  if (e.target.matches("input")) return; const ordre = Object.keys(VUES).slice(0, 5), i = ordre.indexOf(cabineDe ? "pulls" : vue);
  if (e.key === "ArrowRight") aller(ordre[(i + 1) % 5]); else if (e.key === "ArrowLeft") aller(ordre[(i + 4) % 5]);
  else if (e.key === "Escape") { ouvrir(false); if (cabineDe) aller("pulls"); } else if (e.key === " " && !e.target.matches("button,a")) { e.preventDefault(); basculer(); }
});

/* ------------------------------------------------------------ chaque image */
function cadrer() {
  const l = innerWidth, h = innerHeight; renderer.setSize(l, h, false); camera.aspect = l / h;
  if (but) { const y = but.yaw; but = viser(vue); let d = but.yaw - y; but.yaw = y + Math.atan2(Math.sin(d), Math.cos(d)); }
}
let avant = 0, temps = 0, lent = 0, nb = 0; const euler = new THREE.Euler(0, 0, 0, "YXZ");
let amb = 0, aG = 0, vG = 0, aP = 0, vP = 0, reY = 0, reP = 0, reA = 0;
function image_(t) {
  requestAnimationFrame(image_);
  const dt = Math.min(.05, (t - avant) / 1000 || .016); const brut = t - avant; avant = t; temps += dt;
  if (document.hidden) return;
  // si la machine peine, on allège : d'abord la finesse, puis les reflets du sol
  if (temps > 4 && brut < 200 && document.hasFocus()) { lent = lent * .95 + brut * .05; if (++nb > 90 && lent > 26) { nb = 0; if (ratio > 1.2) { ratio = Math.max(1.1, ratio * .75); renderer.setPixelRatio(ratio); cadrer(); } else miroirs.visible = false; } }
  const k = 1 - Math.exp(-dt * 3.2), kv = 1 - Math.exp(-dt * 9);
  cam.pos.lerp(but.pos, k); cam.yaw += (but.yaw - cam.yaw) * k; cam.pitch += (but.pitch - cam.pitch) * k; cam.fov += (but.fov - cam.fov) * k;
  reY += (regard.yaw - reY) * kv; reP += (regard.pitch - reP) * kv; reA += (regard.avance - reA) * kv;
  const yaw = cam.yaw + reY, pitch = Math.max(-1.2, Math.min(1.1, cam.pitch + reP)); euler.set(pitch, yaw, 0); camera.quaternion.setFromEuler(euler);
  camera.position.copy(cam.pos); vLoin.set(-Math.sin(yaw), 0, -Math.cos(yaw)); camera.position.addScaledVector(vLoin, reA);
  if (!CALME) { camera.position.x += Math.sin(temps * .31) * .012; camera.position.y += Math.sin(temps * .43) * .008; }
  camera.position.x = Math.max(-2.1, Math.min(2.1, camera.position.x)); camera.position.z = Math.max(-1.75, Math.min(3.25, camera.position.z));
  camera.fov = cam.fov; camera.updateProjectionMatrix();

  const joue = !son.paused && !son.ended;
  if (ana && joue) { ana.getByteFrequencyData(spectre); const b = (spectre[1] + spectre[2] + spectre[3]) / 765; basse += (b - basse) * (b > basse ? .5 : .12); } else basse *= .94;
  partage.uHalo.value.lerp(couleurBut, 1 - Math.exp(-dt * 1.6));
  amb += ((joue ? .30 : 0) - amb) * (1 - Math.exp(-dt * 1.2)); partage.uAmb.value = amb;
  const souffle = CALME ? 0 : joue ? Math.pow(basse, 2.2) * 1.5 : Math.sin(temps * .9) * .08;
  partage.uForce.value = (joue ? .85 : .75) + souffle;
  vG += ((joue ? -.62 : CALME ? 0 : -.16) - vG) * (1 - Math.exp(-dt * 1.2)); aG += vG * dt; geant.material.uniforms.uA.value = aG;
  vP += ((joue ? -3.49 : 0) - vP) * (1 - Math.exp(-dt * 1.8)); aP += vP * dt; petit.material.uniforms.uA.value = aP;
  const u = bras.userData, p = son.duration ? son.currentTime / son.duration : 0, vis = piste >= 0 && joue ? angleBras(.141 - .078 * p) : angleBras(.141) + .24;
  u.a += (vis - u.a) * (1 - Math.exp(-dt * 2.4)); bras.rotation.y = u.vers + u.a; bras.rotation.z = -.0 + (joue ? -.012 : .03);
  for (const c in groupes.bustes) { const b = groupes.bustes[c]; b.angle += (b.but - b.angle) * (1 - Math.exp(-dt * 3)); b.tour.forEach(q => q.w = b.angle); if (b.passe.value < 2) { b.passe.value += dt * 1.05; if (b.passe.value > 1.72) b.passe.value = 3; } }
  for (const n in groupes.pochettes) { const q = groupes.pochettes[n], on = +n - 1 === piste ? 1 : 0; q.v += (on - q.v) * (1 - Math.exp(-dt * 5)); q.dec.set(-.055 * q.v, .022 * q.v, 0); }
  for (const p of poses) { p.uVif.value += ((survol === p ? 1 : 0) - p.uVif.value) * kv; p.saut *= Math.exp(-dt * 5); const e = 1 + p.uVif.value * .07 + (CALME ? 0 : p.saut * .28); p.o.scale.set(e, e, 1); }
  renderer.render(scene, camera);
}

/* ------------------------------------------------------------ en route */
const textures = {};
function octets(t) { const b = atob(t), o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o.buffer; }
async function ouvrirSalle() {
  const noms = { mur: ["mur.webp", 1, 1], sol: ["sol.webp", 1, 1], bois: ["bois.webp", 1, 1], tapis: ["tapis.webp", 1], tissu_noir: ["teinture_noir.webp", 1], tissu_ecru: ["teinture_ecru.webp", 1], tissu_lueur: ["teinture_lueur.webp", 1], tissu_fantome: ["teinture_fantome.webp", 1], tissu_manches: ["teinture_manches.webp", 1], pochettes: ["pochettes.webp", 1], album: ["album.webp", 1], disque: ["disque.webp", 1],
    salle_base: ["lum_salle_base.webp"], salle_anneau: ["lum_salle_anneau.webp"], meubles_base: ["lum_meubles_base.webp"], meubles_anneau: ["lum_meubles_anneau.webp"] };
  const lire = f => suivre(fetch(f).then(r => { if (!r.ok) throw new Error(f + " " + r.status); return r; }));
  const [S, buf] = await Promise.all([lire("salle.json").then(r => r.json()), lire("mailles.json").then(r => r.json()).then(j => octets(j.octets)), ...Object.entries(noms).map(([n, [f, c, w]]) => image(f, !!c, !!w).then(t => { textures[n] = t; }))]);
  batir(S, buf, textures); preparerSkins(S); poserDisques(S, textures); await peindreAbos(); poserCibles(S);
  cadrer(); aller(VUES[location.hash.slice(1)] ? location.hash.slice(1) : "salle", true);
  if (!CALME && vue === "salle") { cam.pos.z += .9; cam.pos.y -= .15; cam.fov += 6; }
  addEventListener("resize", cadrer); ouvrirVotes();
  renderer.compile(scene, camera); requestAnimationFrame(t => { avant = t; image_(t); $("#attente").classList.add("fini"); });
}
ouvrirSalle().catch(e => { console.error(e); etat.textContent = "La salle n'a pas chargé. Recharge la page pour réessayer."; });
