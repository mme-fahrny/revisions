/*
 * Tests de l'appli « Surfaces, solides et mesures » (logique seulement, sans navigateur).
 * Lancer :  node tests/mesures.test.js
 *
 * Pour chaque module prêt, année, niveau et difficulté : au moins 500 questions tirées
 * avec une graine fixe. Les réponses sont recalculées par une méthode indépendante de
 * l'appli (table d'unités et calculs écrits ici). On vérifie aussi le décalage de
 * difficulté du niveau 2, les bornes, la vérification des réponses, les vrai/faux
 * (les deux verdicts pour chaque modèle), la position des erreurs et les textes.
 */
'use strict';
var path = require('path');
var Mesures = require(path.join(__dirname, '..', 'mesures', 'js', 'catalogue.js'));
var O = Mesures.Outils, F = O.F;

var reussis = 0, echecs = 0, messages = {};
function verifierQue(cond, cle, detail) {
  if (cond) { reussis++; return; }
  echecs++;
  if (!messages[cle]) messages[cle] = { n: 0, exemple: detail };
  messages[cle].n++;
}
function brut(h) { return String(h || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&#39;/g, '\'').replace(/&amp;/g, '&'); }

/* ---------- recalcul indépendant : valeur de 1 unité, en unités de base ---------- */
var U = { km: '1000', hm: '100', dam: '10', m: '1', dm: '1/10', cm: '1/100', mm: '1/1000',
  'km²': '1000000', 'hm²': '10000', ha: '10000', 'dam²': '100', a: '100', 'm²': '1', 'dm²': '1/100', 'cm²': '1/10000', 'mm²': '1/1000000',
  'm³': '1000', 'dm³': '1', 'cm³': '1/1000', 'mm³': '1/1000000', hl: '100', dal: '10', l: '1', dl: '1/10', cl: '1/100', ml: '1/1000',
  t: '1000000', q: '100000', kg: '1000', hg: '100', dag: '10', g: '1', dg: '1/10', cg: '1/100', mg: '1/1000',
  j: '86400', h: '3600', min: '60', s: '1', jours: '86400' };
function f(x) { return F.depuis(x); }
function base(v, u) { if (!U[u]) throw new Error('unité inconnue : ' + u); return f(v).fois(f(U[u])); }
function vers(v, de, a) { return base(v, de).divise(f(U[a])); }

/* Problèmes à réponse numérique : [identifiant, données…] -> réponse. */
var PB = {
  ruban: function (L, c) { return base(L, 'm').divise(base(c, 'cm')); },
  tour: function (t, n) { return vers(t * n, 'm', 'km'); },
  pas: function (d, p) { return base(d, 'km').divise(base(p, 'cm')); },
  carte: function (e, c) { return vers(f(c).fois(e), 'cm', 'km'); },
  etagere: function (L, n, e) { return base(L, 'm').moins(base(n * e, 'mm')).divise(f(U.cm)); },
  affiches: function (A, a) { return base(A, 'm²').divise(base(a, 'dm²')); },
  carreaux: function (A, c) { return base(A, 'm²').divise(base(c, 'cm²')); },
  terrain: function (a, p) { return base(a, 'a').fois(p); },
  vigne: function (ha, k) { return vers(base(ha, 'ha').fois(f(k)), 'kg', 't'); },
  parcelles: function (T, p, n) { return base(T, 'ha').moins(base(p, 'a')).divise(n).divise(f(U.a)); },
  verres: function (L, v, u) { return base(L, 'l').divise(base(v, u)); },
  arrosoirs: function (V, a) { return base(V, 'm³').divise(base(a, 'l')); },
  bouteilles: function (h, b) { return base(h, 'hl').divise(base(b, 'dl')); },
  orage: function (m, A) { return f(A).fois(base(m, 'mm')).fois(1000); },
  robinet: function (g, s, h) { return vers(f(h * 3600).divise(s).fois(g).divise(100), 'ml', 'l'); },
  bassin: function (V, x, y) { return base(V, 'm³').moins(base(x, 'hl')).moins(base(y, 'dm³')); },
  pains: function (M, m) { return base(M, 'kg').divise(m); },
  graines: function (g, j) { return vers(g * j, 'g', 'kg'); },
  raclette: function (g, p, x) { return vers(g * p, 'g', 'kg').fois(x); },
  ascenseur: function (T, m, s) { return Math.floor(base(T, 't').moins(base(m, 'kg')).divise(base(s, 'kg')).valeur() + 1e-9); },
  sechage: function (k, p, s) { return f(k * 1000 - k * p).divise(s); },
  musique: function (n, m) { return vers(n * m, 'min', 'h'); }
};
/* Problèmes dont la réponse est une durée ou une heure : -> secondes. */
var PBD = {
  seances: function (n, m) { return n * m * 60; },
  facade: function (n, d) { return n * d * 36; },
  decor: function (s, p) { return s * 60 * (100 - p) / 100; },
  montre: function (r, j, h) { return ((h + j) * 3600 - r * j) % 86400; },
  car: function (a, d) { return (a + d) * 60; },
  rando: function (a, b, c, d) { return (a + b + c + d) * 60; },
  marche: function (a, b, p) { return (b - a - p) * 60; },
  lecture: function (a, b, c, d, e) { return (a + b + c - d - e) * 60; }
};

/* ---------- modules B à G : mesures recalculées par une autre méthode que l'appli ----------
 * Aires par coordonnées (formule des lacets), périmètres par lignes brisées, disques par polygones
 * à très grand nombre de côtés, volumes par sommes de tranches. */
var UG = { km: [1000, 1], hm: [100, 1], dam: [10, 1], m: [1, 1], dm: [0.1, 1], cm: [0.01, 1], mm: [0.001, 1], 'm²': [1, 2], 'dm²': [1e-2, 2], 'cm²': [1e-4, 2], 'mm²': [1e-6, 2], 'km²': [1e6, 2], ha: [1e4, 2], 'dam²': [100, 2],
  'm³': [1, 3], 'dm³': [1e-3, 3], 'cm³': [1e-6, 3], 'mm³': [1e-9, 3], hl: [0.1, 3], l: [1e-3, 3], dl: [1e-4, 3], cl: [1e-5, 3], ml: [1e-6, 3],
  kg: [1, 9], g: [1e-3, 9], t: [1000, 9], h: [3600, 8], min: [60, 8], s: [1, 8], 'km/h': [1 / 3.6, 7], 'm/s': [1, 7], 'l/min': [1e-3 / 60, 6], 'l/h': [1e-3 / 3600, 6], 'l/s': [1e-3, 6], 'm³/h': [1 / 3600, 6], 'm³/s': [1, 6], 'g/cm³': [1000, 5], 'kg/dm³': [1000, 5], 'kg/m³': [1, 5], 'kg/l': [1000, 5] };
function nombreDe(t) { t = String(t).replace(/['\s\u00a0]/g, '').replace(',', '.'); var p = /π$/.test(t); return Number(t.replace('π', '') || 1) * (p ? Math.PI : 1); }
/** « 6 cm » -> 0,06 ; « R » ou « R*3 » -> réponse R (déjà en unités de base). */
function dim(t, R) {
  if (typeof t === 'number') return t;
  var x = /^R(?:\*([\d.]+))?$/.exec(t); if (x) return R * (x[1] ? Number(x[1]) : 1);
  var y = /^([\d',.π]+)[\s\u00a0]*(.*)$/.exec(t); if (!y) throw new Error('mesure illisible : ' + t);
  if (y[2] && y[2] !== '°' && y[2] !== '%' && y[2] !== 'CHF' && y[2] !== 'côtés' && !UG[y[2]]) throw new Error('unité inconnue : ' + t);
  return nombreDe(y[1]) * (UG[y[2]] ? UG[y[2]][0] : 1);
}
function lacets(P) { var s = 0; P.forEach(function (p, i) { var q = P[(i + 1) % P.length]; s += p[0] * q[1] - p[1] * q[0]; }); return Math.abs(s) / 2; }
function dd(p, q) { return Math.sqrt(p.reduce(function (s, x, i) { return s + (x - q[i]) * (x - q[i]); }, 0)); }
function brisee(P, ferme) { var s = 0; for (var i = 0; i < P.length - (ferme ? 0 : 1); i++) s += dd(P[i], P[(i + 1) % P.length]); return s; }
var NC = 3000;
function ptsArc(r, a) { var t = [], n = Math.max(200, Math.round(NC * a / 360)); for (var i = 0; i <= n; i++) { var x = a * Math.PI / 180 * i / n; t.push([r * Math.cos(x), r * Math.sin(x)]); } return t; }
function troisCotes(a, b, c) { var x = (a * a + c * c - b * b) / (2 * a); return [[0, 0], [a, 0], [x, Math.sqrt(c * c - x * x)]]; }
function tranches(f, h) { var n = 200, s = f(0) + f(h); for (var i = 1; i < n; i++) s += f(h * i / n) * (i % 2 ? 4 : 2); return s * h / n / 3; } // Simpson
var FORMES = {
  rect: function (d) { return [[0, 0], [d.a, 0], [d.a, d.b], [0, d.b]]; }, para: function (d) { return [[0, 0], [d.b, 0], [1.4 * d.b, d.h], [0.4 * d.b, d.h]]; },
  tri: function (d) { return [[0, 0], [d.b, 0], [0.3 * d.b, d.h]]; }, los: function (d) { return [[-d.D / 2, 0], [0, -d.d / 2], [d.D / 2, 0], [0, d.d / 2]]; },
  losC: function (d) { var a = 1.2; return [[0, 0], [d.c, 0], [d.c + d.c * Math.cos(a), d.c * Math.sin(a)], [d.c * Math.cos(a), d.c * Math.sin(a)]]; },
  trap: function (d) { return [[0, 0], [d.B, 0], [0.2 * d.B + d.b, d.h], [0.2 * d.B, d.h]]; }, heron: function (d) { return troisCotes(d.l[0], d.l[1], d.l[2]); },
  rectPL: function (d) { return [[0, 0], [d.L, 0], [d.L, d.P / 2 - d.L], [0, d.P / 2 - d.L]]; }
};
var DISQ = {}; function disq(r) { return DISQ[r] || (DISQ[r] = lacets(ptsArc(r, 360))); }
function mesurer(g, forme, brutd, R) {
  var d = {}, k; for (k in brutd) d[k] = k === 'u' ? brutd[k] : k === 'p' ? brutd.p : Array.isArray(brutd[k]) ? brutd[k].map(function (x) { return dim(x, R); }) : dim(brutd[k], R);
  if (d.p) { var e = UG[d.u][0]; d.p = d.p.map(function (q) { return [q[0] * e, q[1] * e]; }); return g === 'P' ? brisee(d.p, true) : lacets(d.p); }
  if (forme === 'disque' || forme === 'secteur') { var r = d.d !== undefined ? d.d / 2 : d.r, A = ptsArc(r, forme === 'disque' ? 360 : d.a); if (g === 'arc' || (g === 'P' && forme === 'disque')) return brisee(A); if (g === 'P') return brisee(A) + 2 * r; return lacets([[0, 0]].concat(A)); }
  if (g === 'val') return d.v;
  if (g === 'P' && forme === 'cotes') return d.l.reduce(function (s, x) { return s + x; }, 0);
  if (g === 'minA') { var best = 1e9, V = Math.round(d.V); for (var i1 = 1; i1 <= V; i1++) for (var i2 = 1; i2 <= V; i2++) if (V % (i1 * i2) === 0) best = Math.min(best, 2 * (i1 * i2 + V / i1 + V / i2)); return best * 1e-4; }
  if (g === 'max') { var m = 0; for (var i = 1; i < d.P / 2; i++) m = Math.max(m, i * (d.P / 2 - i)); return m * 1e-4; }
  if (FORMES[forme]) return g === 'P' ? brisee(FORMES[forme](d), true) : lacets(FORMES[forme](d));
  if (AUTRES[forme]) return AUTRES[forme](d, g);
  throw new Error('forme inconnue : ' + g + ' ' + forme);
}
/** Écart entre les deux membres du contrôle pour une réponse R (en unités de base). */
function membres(c, R) {
  var plus = 0, s = c.t.reduce(function (z, t) { var x = (new Function('return ' + t[0]))() * mesurer(t[1], t[2], t[3], R); plus = Math.max(plus, Math.abs(x)); return z + x; }, 0);
  return [s, c.eg === 'R' ? R : dim(c.eg, R), plus]; // « plus » : plus grand terme, pour la tolérance d'une différence
}
function proche(a, b, tol, ech) { return Math.abs(a - b) <= (tol || 2e-6) * Math.max(Math.abs(a), Math.abs(b), ech || 0, 1e-12); }
function calculJS(e) { // évaluation d'un calcul écrit, sans passer par maths.js
  var t = e.replace(/['\s\u00a0]/g, '').replace(/,/g, '.').replace(/([\d)])π/g, '$1*π').replace(/π(?=[\d(√])/g, 'π*').replace(/π/g, 'Math.PI').replace(/(\d|\))√/g, '$1*√').replace(/√\(/g, 'Math.sqrt(').replace(/∛\(/g, 'Math.cbrt(').replace(/²/g, '**2').replace(/³/g, '**3').replace(/·/g, '*').replace(/:/g, '/').replace(/–/g, '-');
  if (!/^[\d.()*\/+\-MathPIsqrcbt]*$/.test(t)) throw new Error('calcul illisible : ' + e + ' ' + t);
  return (new Function('return ' + t))();
}
function enBase(v, u) { return v * (UG[u] ? UG[u][0] : 1); }
/** La valeur v (dans l'unité u), arrondie au rang arr (ou exacte), vérifie-t-elle le contrôle ? */
function convient(c, v, u, arr) {
  if (arr === null || arr === undefined) { var w = membres(c, enBase(v, u)); return proche(w[0], w[1], 0, w[2]); }
  var e = 0.5000001 * Math.pow(10, -arr), a = membres(c, enBase(Math.max(v - e, 1e-9), u)), b = membres(c, enBase(v + e, u));
  return (a[0] - a[1]) * (b[0] - b[1]) <= 0;
}
function polynome(t, x) { // « 4x² – πx² + 3 »
  return t.replace(/[\s\u00a0]/g, '').replace(/–/g, '+-').split('+').filter(Boolean).reduce(function (s, m) {
    var z = /^(-?)([\d,]*)(π?)(x?)(²?)$/.exec(m); if (!z) throw new Error('terme illisible : ' + m);
    return s + (z[1] ? -1 : 1) * (z[2] ? Number(z[2].replace(',', '.')) : 1) * (z[3] ? Math.PI : 1) * (z[4] ? (z[5] ? x * x : x) : 1);
  }, 0);
}
function polaire(r, a) { return [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)]; }
function ouvert(S, A, B) { var u = [A[0] - S[0], A[1] - S[1]], v = [B[0] - S[0], B[1] - S[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) * 180 / Math.PI; }
function couper(P, a, Q, b) { var u = polaire(1, a), v = polaire(1, b), D = u[0] * v[1] - u[1] * v[0], t = ((Q[0] - P[0]) * v[1] - (Q[1] - P[1]) * v[0]) / D; return [P[0] + t * u[0], P[1] + t * u[1]]; }
var AUTRES = {
  carreMoinsDisque: function (d) { return d.c * d.c - disq(d.c / 2); }, couronne: function (d) { return disq(d.R) - disq(d.r); }, carreTrou: function (d) { return d.a * d.a - d.b * d.b; },
  produit: function (d) { return d.l.reduce(function (s, x) { return s * x; }, 1); }, quotient: function (d) { return d.n / d.d; },
  // droites et triangles rectangles, par coordonnées
  hyp: function (d) { return dd([d.a, 0], [0, d.b]); }, cat: function (d) { var x = 0, y = d.c; for (var i = 0; i < 80; i++) { var z = (x + y) / 2; if (dd([d.a, 0], [0, z]) < d.c) x = z; else y = z; } return x; },
  points: function (d) { return dd(d.l.slice(0, d.l.length / 2), d.l.slice(d.l.length / 2)); },
  // Thalès, par coordonnées : M sur AB, puis intersection de la parallèle à BC avec AC
  thalesPts: function (d) { var ab = d.ab !== undefined ? d.ab : d.am + d.mb, A = [0, 0], B = [ab, 0], C = d.ac !== undefined && d.bc !== undefined ? (function () { var x = (ab * ab + d.ac * d.ac - d.bc * d.bc) / (2 * ab); return [x, Math.sqrt(d.ac * d.ac - x * x)]; })() : d.ac !== undefined ? [d.ac * Math.cos(1), d.ac * Math.sin(1)] : [ab - d.bc * Math.cos(1), d.bc * Math.sin(1)];
    var M = [d.am, 0], v = [C[0] - B[0], C[1] - B[1]], t = (M[0] * C[1] - M[1] * C[0]) / (v[1] * C[0] - v[0] * C[1]); return { A: A, B: B, C: C, M: M, N: [M[0] + t * v[0], M[1] + t * v[1]] }; },
  mn: function (d) { var p = AUTRES.thalesPts(d); return dd(p.M, p.N); }, an: function (d) { var p = AUTRES.thalesPts(d); return dd(p.A, p.N); }, nc: function (d) { var p = AUTRES.thalesPts(d); return dd(p.C, p.N); },
  periTrap: function (d) { var p = AUTRES.thalesPts(d); return brisee([p.M, p.B, p.C, p.N], true); },
  aireAMN: function (d) { var h = 2 * d.S / d.ab; return lacets([[0, 0], [d.am, 0], [0.3 * d.am, h * d.am / d.ab]]); },
  quotDiff: function (d) { return dd([d.a, 0], [d.a * d.k, 0]); }, hauteurRect: function (d) { return 2 * lacets([[0, 0], [d.a, 0], [0, d.b]]) / dd([d.a, 0], [0, d.b]); },
  // angles, mesurés sur des points construits
  angTri: function (d) { var C = couper([0, 0], d.a, [1, 0], 180 - d.b); return ouvert(C, [0, 0], [1, 0]); },
  angPara: function (d) { var t = d.t * Math.PI / 180, D = [Math.cos(t), Math.sin(t)], P = [[0, 0], [2, 0], [2 + D[0], D[1]], D]; return ouvert(P[d.i], P[(d.i + 1) % 4], P[(d.i + 3) % 4]); },
  carreEqui: function (d) { var h = Math.sqrt(3) / 2; return d.k ? ouvert([0, 0], [0.5, 1 + h], [0, 1]) : ouvert([0, 1], [0, 0], [0.5, h]); },
  diagRect: function (d) { var b = Math.tan(d.t * Math.PI / 180); return ouvert([0.5, b / 2], [1, b], [0, b]); },
  isoPara: function (d) { var t = d.t * Math.PI / 180, D = [Math.cos(t), Math.sin(t)]; return ouvert(D, [2 * D[0], 0], [D[0] + 9, D[1]]); },
  secante: function (d) { var a = [0, d.t, 180, 180 + d.t, 360]; return ouvert([0, 0], polaire(1, a[d.i]), polaire(1, a[d.i + 1])); },
  zigzag: function (d) { return ouvert([0, 0], [1 / Math.tan(d.a * Math.PI / 180), 1], [1 / Math.tan(d.b * Math.PI / 180), -1]); },
  somPol: function (d) { return d.n * AUTRES.intReg(d); }, intReg: function (d) { var w = 360 / d.n; return ouvert(polaire(1, 0), polaire(1, w), polaire(1, -w)); }, centreReg: function (d) { return ouvert([0, 0], polaire(1, 0), polaire(1, 360 / d.n)); },
  inscrit: function (d) { return ouvert(polaire(1, d.c + (360 - d.c) * 0.37), polaire(1, 0), polaire(1, d.c)); },
  insIso: function (d) { return d.b >= 90 ? -1 : AUTRES.inscrit({ c: ouvert([0, 0], polaire(1, 180 + d.b), polaire(1, -d.b)) }); },
  petitArc: function (d) { return ouvert(polaire(1, d.c * 0.4), polaire(1, 0), polaire(1, d.c)); },
  thaB: function (d) { return ouvert([1, 0], [-1, 0], polaire(1, 2 * d.a)); },
  // solides
  pav: function (d, g) { return g === 'V' ? tranches(function () { return lacets(FORMES.rect(d)); }, d.c) : g === 'L' ? brisee(FORMES.rect(d), true) * d.c : 2 * lacets(FORMES.rect(d)) + brisee(FORMES.rect(d), true) * d.c; },
  prismeA: function (d) { return tranches(function () { return d.A; }, d.h); }, pyrA: function (d) { return tranches(function (z) { return d.A * (1 - z / d.h) * (1 - z / d.h); }, d.h); },
  prismeTri: function (d, g) { var T = [[0, 0], [d.a, 0], [0, d.b]]; return g === 'V' ? lacets(T) * d.h : (g === 'L' ? 0 : 2 * lacets(T)) + brisee(T, true) * d.h; },
  prismeCotes: function (d, g) { var T = troisCotes(d.l[0], d.l[1], d.l[2]); return g === 'V' ? lacets(T) * d.h : (g === 'L' ? 0 : 2 * lacets(T)) + brisee(T, true) * d.h; },
  prismeTrap: function (d) { return lacets(FORMES.trap(d)) * d.L; },
  cyl: function (d, g) { var r = d.d !== undefined ? d.d / 2 : d.r, C = brisee(ptsArc(r, 360)); return g === 'V' ? disq(r) * d.h : (g === 'L' ? 0 : g === 'A1' ? 1 : 2) * disq(r) + C * d.h; },
  cone: function (d) { var r = d.d !== undefined ? d.d / 2 : d.r; return tranches(function (z) { var q = r * (1 - z / d.h); return Math.PI * q * q; }, d.h); },
  boule: function (d, g) { var r = d.d !== undefined ? d.d / 2 : d.r; function V(r) { return tranches(function (z) { var x = z - r; return Math.PI * (r * r - x * x); }, 2 * r); } return g === 'V' ? V(r) : (V(r * 1.0001) - V(r * 0.9999)) / (0.0002 * r); },
  pyr: function (d) { return tranches(function (z) { var q = 1 - z / d.h; return d.a * q * d.b * q; }, d.h); },
  pyrAire: function (d) { var s = dd([0, 0, d.h], [d.a / 2, 0, 0]), t = 2 * lacets([[0, 0], [d.a, 0], [d.a / 2, s]]) + 2 * lacets([[0, 0], [d.a, 0], [d.a / 2, s]]); return d.a * d.a + t; },
  tronc: function (d) { return tranches(function (z) { var q = d.R + (d.r - d.R) * z / d.h; return Math.PI * q * q; }, d.h); }, troncPyr: function (d) { return tranches(function (z) { var q = d.a + (d.b - d.a) * z / d.h; return q * q; }, d.h); },
  diag3: function (d) { return dd([0, 0, 0], [d.a, d.b, d.c]); }, apotheme: function (d) { return dd([0, 0, d.h], [d.a / 2, 0, 0]); }
};
/** Normale de chaque carré une fois le cube plié : « +x », « -z »… (repère transporté de case en case). */
function plierCube(P) {
  var r = [], opp = function (v) { return (v[0] === '+' ? '-' : '+') + v[1]; };
  (function va(i, n, e, h) { // n : normale, e : direction « droite », h : direction « haut »
    r[i] = n;
    P.forEach(function (q, j) { if (r[j]) return; var x = q[0] - P[i][0], y = q[1] - P[i][1];
      if (x === 1 && !y) va(j, e, opp(n), h); else if (x === -1 && !y) va(j, opp(e), n, h); else if (y === 1 && !x) va(j, h, e, opp(n)); else if (y === -1 && !x) va(j, opp(h), e, n); });
  })(0, '+z', '+x', '+y');
  return r;
}
function controlerGeo(q, c, cle, det) {
  function choix(bon) { q.choix.forEach(function (x, i) { verifierQue(!!x.juste === !!bon(i, brut(x.h).trim()), cle + ' : choix mal corrigé', det + ' | ' + brut(x.h)); }); }
  switch (c.type) {
    case 'geo':
      var v = q.reponse.type === 'approx' ? q.reponse.valeur : f(q.reponse.valeur).valeur(), w = membres(c.c, enBase(v, q.suffixe));
      verifierQue(proche(w[0], w[1], 0, w[2]), cle + ' : réponse fausse', det + ' -> ' + v + ' ' + q.suffixe + ' : ' + w.join(' / '));
      if (q.reponse.type === 'approx') verifierQue(proche(enBase(q.reponse.valeur314, q.suffixe), enBase(q.reponse.valeur, q.suffixe), 6e-4, w[2]), cle + ' : valeur avec 3,14', det);
      return true;
    case 'vfGeo':
      verifierQue(convient(c.c, nombreDe(c.affirme), c.u, c.arr) === c.vrai, cle + ' : verdict faux', det + ' ' + c.affirme); verdict(q, c.vrai); return true;
    case 'erreurGeo':
      var e0 = calculJS(c.exprs[0]), e1 = calculJS(c.exprs[1]), va = nombreDe(c.val), tol = c.arr === null ? 1e-9 * Math.max(1, va) : 0.5000001 * Math.pow(10, -c.arr);
      var w1 = membres(c.c, enBase(e1, c.u)); verifierQue(proche(w1[0], w1[1], 0, w1[2]), cle + ' : correction fausse', det + ' ' + c.exprs[1]);
      var bad = [c.formules[0] !== c.formules[1], c.formules[0] === c.formules[1] && Math.abs(e0 - e1) > 1e-9, Math.abs(e0 - va) > tol];
      verifierQue(bad.filter(Boolean).length === 1 && bad[c.pos], cle + ' : pas exactement une erreur', det + JSON.stringify(c));
      if (c.pos === 0) verifierQue(Math.abs(e0 - e1) > 1e-6, cle + ' : fausse formule qui donne le bon résultat', det);
      choix(function (i) { return bad[i]; }); return true;
    case 'banque': verdict(q, c.v); return true;
    case 'aucun': return true;
    case 'val': choix(function (i, t) { return t === c.bon; }); return true;
    case 'choixVal': // chaque choix est un calcul ou un nombre ; un seul vaut la mesure contrôlée
      c.vals.forEach(function (x) { var k = q.choix.filter(function (y) { return brut(y.h).replace(/[\s\u00a0]/g, '').indexOf(x[0].replace(/[\s\u00a0]/g, '')) === 0; })[0]; verifierQue(k && !!k.juste === convient(c.c, calculJS(x[1]), x[2], x[3]), cle + ' : choix mal corrigé', det + ' | ' + x); }); return true;
    case 'hauteur':
      var S = c.bc ? c.A : c.S, base = c.bc ? [c.B, c.S] : [c.A, c.B], P = c.bc ? c.Q : c.P, u = [base[1][0] - base[0][0], base[1][1] - base[0][1]];
      verifierQue(Math.abs(u[0] * (P[0] - S[0]) + u[1] * (P[1] - S[1])) < 1e-9 && Math.abs(u[0] * (P[1] - base[0][1]) - u[1] * (P[0] - base[0][0])) < 1e-9, cle + ' : hauteur fausse', det);
      choix(function (i, t) { return t === (c.bc ? 'AQ' : 'CP'); }); return true;
    case 'expr':
      choix(function (i, t) { return [1.7, 3.1].every(function (x) { var d = {}; for (var k in c.x) d[k] = (new Function('x', 'return ' + c.x[k].replace(/·/g, '*')))(x); return proche(polynome(t, x), mesurer(c.g, c.f, d, 0), 1e-5); }); }); return true;
    case 'ordre': verifierQue(q.choix.length === 4, cle + ' : ordres', det); return true;
    case 'recip': var L = c.l.slice().sort(function (x, y) { return x - y; }), rect = proche(L[0] * L[0] + L[1] * L[1], L[2] * L[2], 1e-9);
      verifierQue(L[0] + L[1] > L[2], cle + ' : triangle impossible', det); choix(function (i, t) { return (t.indexOf('Oui') === 0) === rect && t.indexOf('²') > 0; }); (verdicts[cle + q.palier] = verdicts[cle + q.palier] || {})[rect] = true; return true;
    case 'pyth': // on remplace les côtés par 3, 4 et 5 : une seule égalité est vraie, quel que soit l'ordre des petits côtés
      choix(function (i, t) { return [[3, 4], [4, 3]].every(function (v) { var x = t; [[c.cotes[0], v[0]], [c.cotes[1], v[1]], [c.hyp, 5]].forEach(function (y) { x = x.split(y[0]).join(y[1]); }); var g = x.split('='); return Math.abs(calculJS(g[0]) - calculJS(g[1])) < 1e-9; }); }); return true;
    case 'racine': choix(function (i, t) { var g = /^(\d+)(?:√(\d+))?$/.exec(t.replace(/[\s\u00a0]/g, '')), v = g[1] * Math.sqrt(g[2] || 1); return proche(v, c.equi ? Math.sqrt(c.x * c.x * 0.75) : c.x * Math.SQRT2, 1e-9); }); return true;
    case 'compte': // sommets, arêtes et faces comptés sur le solide construit
      var n = c.n, S = c.pyr ? n + 1 : 2 * n, A = c.pyr ? n + n : n + n + n; verifierQue(f(q.reponse.valeur).valeur() === { sommets: S, 'arêtes': A, faces: A - S + 2 }[c.quoi], cle + ' : compte faux', det); return true;
    case 'devCube': // cube roulé sur chaque assemblage : les six faces doivent toucher le sol
      var bons = c.P.map(function (P) { var F = plierCube(P); return F.length === 6 && F.every(function (x, i) { return F.indexOf(x) === i; }); });
      verifierQue(bons[0] && bons.filter(Boolean).length === 1, cle + ' : développements', det + JSON.stringify(c.P)); choix(function (i, t) { return /Assemblage a$/.test(t); }); return true;
    case 'opposee': var N = plierCube(c.P), a = N[c.i], o = N.indexOf(a.replace(/[+-]/, function (z) { return z === '+' ? '-' : '+'; })); choix(function (i, t) { return t === c.noms[o]; }); return true;
    case 'thales': // égalité essayée sur un triangle précis
      var tp = AUTRES.thalesPts({ am: 3, ab: 7, ac: 6 }), lg = { AM: 3, AB: 7, MB: 4, AN: dd(tp.A, tp.N), AC: 6, NC: dd(tp.N, tp.C), MN: dd(tp.M, tp.N), BC: dd(tp.B, tp.C) };
      choix(function (i, t) { var n = q.choix[i].h.match(/\b[ABCMN]{2}\b/g).filter(function (x) { return lg[x]; }); return n.length === 4 && Math.abs(lg[n[0]] / lg[n[1]] - lg[n[2]] / lg[n[3]]) < 1e-9; }); return true;
    case 'semblables': var sa = c.a.slice().sort(function (x, y) { return x - y; }), sb = c.b.slice().sort(function (x, y) { return x - y; }), sem = Math.abs(sa[0] * sb[1] - sa[1] * sb[0]) < 1e-9 && Math.abs(sa[0] * sb[2] - sa[2] * sb[0]) < 1e-9;
      choix(function (i, t) { return (t.indexOf('Oui') === 0) === sem && /correspondants/.test(t); }); (verdicts[cle + q.palier] = verdicts[cle + q.palier] || {})[sem] = true; return true;
    case 'semAngles': var tri = function (z) { return z.concat(180 - z[0] - z[1]).sort().join(); }; choix(function (i, t) { return (t.indexOf('Oui') === 0) === (tri(c.a) === tri(c.b)) && /mêmes angles/.test(t); }); return true;
    case 'paire': // position de chaque angle, retrouvée à partir de sa bissectrice (sécante à 60°)
      var pb = [c.a, c.b].map(function (z) { var m = [30, 120, 210, 300][z[1]]; return { s: z[0], m: m, interne: z[0] === 0 ? m > 180 : m < 180, cote: Math.sin((m - 60) * Math.PI / 180) > 0 }; }), n1 = pb[0], n2 = pb[1];
      var nom = n1.s === n2.s ? (Math.abs(n1.m - n2.m) === 180 ? 'opposés par le sommet' : 'adjacents supplémentaires') : n1.cote === n2.cote ? 'correspondants' : n1.interne && n2.interne ? 'alternes-internes' : !n1.interne && !n2.interne ? 'alternes-externes' : '?';
      choix(function (i, t) { return t === 'Des angles ' + nom + '.'; }); return true;
    case 'listeVrai': // choix décrits par des données : une seule vérifie la propriété
      choix(function (i, t) { return c.vrais.indexOf(t) >= 0; }); return true;
  }
  return false;
}

function controler(q) {
  var c = q.controle, cle = q.objectif + ' ' + q.modele + ' (' + c.type + ')', det = brut(q.enonce);
  function rep(x) { verifierQue(q.reponse.type === 'nombre' && f(q.reponse.valeur).egal(f(x)), cle + ' : réponse fausse', det + ' -> ' + O.tn(q.reponse.valeur)); }
  function dur(s) { verifierQue(q.reponse.type === 'duree' && Math.abs(q.reponse.secondes - s) < 1e-6, cle + ' : durée fausse', det + ' -> ' + q.reponse.secondes + ' / ' + s); }
  function choix(bon) { q.choix.forEach(function (x, i) { verifierQue(!!x.juste === !!bon(i), cle + ' : choix mal corrigé', det + ' | ' + brut(x.h)); }); }
  if (controlerGeo(q, c, cle, det)) return;
  switch (c.type) {
    case 'conversion': rep(vers(c.v, c.de, c.vers)); return;
    case 'somme': rep(c.termes.reduce(function (s, t) { return s.plus(vers(t[0], t[1], c.vers)); }, f(0))); return;
    case 'complement': rep(vers(c.total[0], c.total[1], c.vers).moins(vers(c.a[0], c.a[1], c.vers))); return;
    case 'vf': verifierQue(c.vrai === base(c.v, c.de).egal(base(c.affirme, c.vers)), cle + ' : verdict faux', det); verdict(q, c.vrai); return;
    case 'vfTemps': verifierQue(c.vrai === (Math.abs(c.gauche - c.droite) < 1e-6), cle + ' : verdict faux', det); verdict(q, c.vrai); return;
    case 'erreurConv': choix(function (i) { var l = c.lignes[i]; return !base(l[0], l[1]).egal(base(l[2], l[3])); }); return;
    case 'erreurSomme':
      var l1 = !base(c.lignes[0][0], c.lignes[0][1]).egal(base(c.lignes[0][2], c.vers)), l2 = !base(c.lignes[1][0], c.lignes[1][1]).egal(base(c.lignes[1][2], c.vers));
      var deja = c.termes.filter(function (t) { return t[1] === c.vers; })[0];
      var l3 = !f(c.total).egal(f(c.lignes[0][2]).plus(f(c.lignes[1][2])).plus(f(deja[0])));
      verifierQue(l1 + l2 + l3 === 1, cle + ' : pas exactement une erreur', det);
      choix(function (i) { return [l1, l2, l3][i]; }); return;
    case 'erreurLignes':
      choix(function (i) { var m = c.lignes[i].replace(/\u00a0/g, ' ').split(' = '); return Math.abs(duree(m[0]) - duree(m[1])) > 1e-6; }); return;
    case 'erreurTempsPas':
      var tot = f(c.unit).fois(c.T), e0 = f(c.ecrit[0]), frac = e0.moins(Math.floor(e0.valeur() + 1e-9));
      var t1 = !tot.egal(e0), t2 = !frac.fois(60).egal(f(c.ecrit[1])), t3 = c.fin[0] !== Math.floor(e0.valeur() + 1e-9);
      verifierQue(t1 + t2 + t3 === 1, cle + ' : pas exactement une erreur', det); choix(function (i) { return [t1, t2, t3][i]; }); return;
    case 'erreurAddition':
      var x = c.ecrit, a1 = x[0] !== c.a[1] + c.b[1], a2 = x[1] * 60 + x[2] !== x[0], a3 = x[3] !== c.a[0] + c.b[0] + x[1];
      verifierQue(a1 + a2 + a3 === 1, cle + ' : pas exactement une erreur', det); choix(function (i) { return [a1, a2, a3][i]; }); return;
    case 'comparer':
      var v = c.mesures.map(function (m) { return base(m[0], m[1]); });
      choix(function (i) { return v.every(function (w, k) { return k === i || v[i].compare(w) > 0; }); }); return;
    case 'ranger':
      c.ordres.forEach(function (o, i) { var w = o.l.map(function (m) { return base(m[0], m[1]); }); verifierQue(!!q.choix[i].juste === w.every(function (z, k) { return !k || w[k - 1].compare(z) < 0; }), cle + ' : rangement mal corrigé', det); }); return;
    case 'realiste': choix(function (i) { return base(c.choix[i][0], c.choix[i][1]).egal(base(c.bonne[0], c.bonne[1])); }); return;
    case 'realisteTemps': choix(function (i) { return base(c.choix[i], c.unite).egal(f(c.bonne)); }); return;
    case 'estimer':
      var val = [c.L * c.l * c.h, c.km * 100000 / c.pas, c.bat * 60 * c.heures, c.f * 0.1][c.cas];
      choix(function (i) { var r = f(c.choix[i]).valeur() / val; return r > 0.7 && r < 1.4; }); return;
    case 'probleme': rep(PB[c.donnees[0]].apply(null, c.donnees.slice(1))); return;
    case 'pbDuree': dur(PBD[c.donnees[0]].apply(null, c.donnees.slice(1))); return;
    case 'temps': rep(vers(c.v, c.de, c.vers)); return;
    case 'tempsSomme': rep(c.parts.reduce(function (s, p) { return s.plus(vers(p[0], p[1], c.vers)); }, f(0))); return;
    case 'tempsMixte': case 'tempsTotal': dur(base(c.v, c.de).valeur()); return;
    case 'dureeEntre': dur(((c.b - c.a + 1440) % 1440) * 60); return;
    case 'dureeOp': dur((c.op === '+' ? c.a + c.b : c.op === '-' ? c.a - c.b : c.a * c.b) * 60); return;
    case 'debut': dur((c.b - c.d) * 60); return;
  }
  verifierQue(false, 'contrôle inconnu : ' + c.type, det);
}
function duree(t) { // « 2 h 45 min », « 2,75 h », « 3 jours » -> secondes
  var s = 0, m, re = /([\d',]+) (jours|jour|min|h|s)/g;
  while ((m = re.exec(t))) s += Number(m[1].replace(/'/g, '').replace(',', '.')) * Number(U[m[2] === 'jour' ? 'jours' : m[2]]);
  return s;
}
var verdicts = {}, positions = {};
function verdict(q, vrai) {
  var bonne = q.choix.filter(function (c) { return c.juste; })[0];
  verifierQue(brut(bonne.h).trim().indexOf(vrai ? 'Vrai' : 'Faux') === 0, q.objectif + ' : verdict de la bonne réponse', brut(q.enonce));
  var k = q.objectif + ' ' + q.modele + ' palier ' + q.palier;
  (verdicts[k] = verdicts[k] || {})[vrai] = true;
}

function commun(q, contexte) {
  var cle = q.objectif + ' ' + q.modele, textes = [q.enonce, q.consigne, q.indice, q.verification].concat(q.etapes.map(function (e) { return e.texte + ' ' + e.calcul; }), q.pieges.map(function (p) { return p.message; }), (q.choix || []).map(function (c) { return c.h + ' ' + (c.message || ''); }));
  var tout = brut(textes.join(' \n '));
  verifierQue(q.indice && q.etapes.length && q.rubrique && q.typeTexte && q.modele, cle + ' : champ manquant', contexte);
  verifierQue(!/undefined|NaN|null|\[object/.test(tout), cle + ' : texte cassé', tout);
  verifierQue(!/\d\.\d/.test(tout), cle + ' : point décimal', tout);
  verifierQue(!/(^|[^\d',])\d{4,}/.test(tout), cle + ' : millier sans apostrophe', (tout.match(/.{20}\d{4,}.{10}/) || [''])[0]);
  verifierQue(!/[*×÷]| - |−/.test(tout), cle + ' : signe d\'opération non conforme', tout);
  verifierQue(!/\bil ou elle\b|soixante|\bde [AEIOUÉ][a-zé]+ (calcule|a )/.test(tout), cle + ' : formulation', tout);
  verifierQue(!/\bde (Inès|Amélie|Elif|Aline|Arben|Ilyas|Emma)\b/.test(tout), cle + ' : élision manquante', tout);
  // l'indice ne donne pas la réponse
  if (q.reponse.type === 'nombre' && f(q.reponse.valeur).compare(100) > 0) verifierQue((brut(q.indice).match(/\d[\d',]*/g) || []).indexOf(O.tn(q.reponse.valeur)) < 0, cle + ' : indice qui donne la réponse', brut(q.indice));
  // au premier essai, l'élève voit la rétroaction : elle ne doit pas contenir la solution
  q.pieges.forEach(function (p) {
    var sol = q.reponse.type === 'nombre' ? O.tn(q.reponse.valeur) : brut(q.attenduHtml).trim();
    var dedans = q.reponse.type === 'nombre' ? f(q.reponse.valeur).compare(12) > 0 && (p.message.match(/\d[\d',]*\d/g) || []).indexOf(sol) >= 0 : p.message.indexOf(sol) >= 0;
    verifierQue(!dedans || q.enonce.indexOf(sol) >= 0 || [24, 60, 100, 1000, 10000, 100000].indexOf(Number(q.reponse.valeur)) >= 0, cle + ' : rétroaction qui donne la solution', p.message + ' | ' + sol);
  });
  // réponses
  var ex = q.exemples();
  ex.justes.forEach(function (t) { verifierQue(q.verifier(t).juste, cle + ' : réponse juste refusée', t + ' | ' + brut(q.enonce)); });
  ex.faux.forEach(function (t) { var r = q.verifier(t); verifierQue(!r.juste && r.message, cle + ' : réponse fausse acceptée ou sans rétroaction', t + ' | ' + brut(q.enonce)); });
  ['', '  ', q.choix ? 'x' : '3,,2'].forEach(function (t) { verifierQue(q.verifier(t).statut === 'illisible', cle + ' : saisie illisible non signalée', t); });
  if (q.choix) {
    verifierQue(q.choix.filter(function (c) { return c.juste; }).length === 1, cle + ' : pas exactement une bonne réponse', brut(q.enonce));
    var h = q.choix.map(function (c) { return brut(c.h); });
    verifierQue(h.length >= 3 && h.every(function (x, i) { return h.indexOf(x) === i; }), cle + ' : choix en double ou trop peu', h.join(' | '));
    q.choix.forEach(function (c) { verifierQue(c.juste || c.message, cle + ' : mauvais choix sans rétroaction', brut(c.h)); });
    if (q.type === 'erreur') { q.choix.forEach(function (c, i) { if (c.juste) (positions[cle] = positions[cle] || {})[i] = true; }); }
  } else {
    var m = q.pieges.map(function (p) { return p.message; });
    verifierQue(m.every(function (x, i) { return m.indexOf(x) === i; }), cle + ' : deux réponses fausses avec le même message', brut(q.enonce) + m.join(' | '));
  }
  // bornes
  if (q.reponse.type === 'nombre') {
    var v = f(q.reponse.valeur);
    verifierQue(v.compare(0) > 0 && v.compare(1000000) <= 0 && O.nbDecimales(v) <= 3, cle + ' : résultat hors bornes', brut(q.enonce) + ' -> ' + O.tn(v));
  } else if (q.reponse.type === 'approx') {
    verifierQue(q.reponse.valeur > 0.05 && q.reponse.valeur < 1000000, cle + ' : résultat hors bornes', brut(q.enonce) + ' -> ' + q.reponse.valeur);
    verifierQue(q.consigne.indexOf('rrondi') > 0, cle + ' : arrondi non précisé', q.consigne);
  } else if (q.reponse.type === 'duree') {
    verifierQue(q.reponse.secondes > 0 && q.reponse.secondes < 86400 * 2 && Number.isInteger(q.reponse.secondes), cle + ' : durée hors bornes', brut(q.enonce));
  }
  // exclusions de la 9e et exemples de référence
  if (q.objectif.indexOf('A9') === 0) verifierQue(!/km³|dam³|· 10[⁰-⁹]/.test(tout), cle + ' : hors programme en 9e', tout);
  verifierQue(!O.ressembleReference(q), cle + ' : exemple de référence', brut(q.enonce));
}

/* ---------- 1. séries : modules, années, niveaux, difficultés ---------- */
var SEULS = process.env.MODULES || ''; // MODULES=BC : seulement ces modules
Mesures.MODULES.filter(function (m) { return m.pret && (!SEULS || SEULS.indexOf(m.id) >= 0); }).forEach(function (mod) {
  verifierQue(mod.paliers && mod.paliers.length === 5, 'paliers décrits', mod.id);
  [9, 10, 11].forEach(function (annee) {
    [1, 2].forEach(function (niveau) {
      var profil = { annee: annee, niveau: niveau };
      var dispo = Mesures.objectifsPour(mod.id, profil);
      if (!dispo.length) return;
      dispo.forEach(function (d) { verifierQue(d.objectif.annee <= annee && d.objectif.niveaux.indexOf(niveau) >= 0, 'objectif hors du profil', d.objectif.id); });
      for (var d = 1; d <= 4; d++) {
        for (var s = 0; s < 50; s++) {
          var serie = Mesures.creerSerie({ module: mod.id, profil: profil, difficulte: d, objectifs: dispo.map(function (x) { return x.objectif.id; }), graine: 1000 * annee + 100 * niveau + 10 * d + s * 7919 });
          verifierQue(serie.length === 10, 'série de 10', serie.length);
          var en = serie.map(function (q) { return q.enonce + (q.choix || []).map(function (c) { return c.h; }).sort().join(''); });
          verifierQue(en.every(function (x, i) { return en.indexOf(x) === i; }), 'question en double dans une série', annee + ' N' + niveau + ' D' + d);
          serie.forEach(function (q) {
            // décalage : le niveau 2 commence au palier 2 et va jusqu'au palier 5
            verifierQue(q.palier === d + (niveau === 2 ? 1 : 0), 'décalage du niveau 2', q.objectif + ' N' + niveau + ' D' + d + ' : palier ' + q.palier);
            commun(q, annee + ' N' + niveau + ' D' + d); controler(q);
          });
        }
      }
    });
  });
});
verifierQue(Mesures.palier(1, 1) === 1 && Mesures.palier(4, 1) === 4 && Mesures.palier(1, 2) === 2 && Mesures.palier(4, 2) === 5, 'paliers des deux niveaux', '');

/* ---------- 2. chaque modèle, à chaque palier ---------- */
Mesures.objectifs.filter(function (o) { return !SEULS || SEULS.indexOf(o.module) >= 0; }).forEach(function (o) {
  o.niveaux.forEach(function (niveau) {
    for (var d = 1; d <= 4; d++) {
      var ms = Mesures.modelesDe(o, Mesures.palier(d, niveau));
      verifierQue(ms.length > 0, 'aucun modèle', o.id + ' ' + d);
      ms.forEach(function (m) {
        var alea = new O.Maths.Alea(77 + d);
        for (var i = 0; i < 80; i++) { var q = Mesures.creerDepuis(o, m, alea, d, { annee: o.annee, niveau: niveau }); commun(q, 'N' + niveau + ' D' + d); controler(q); }
      });
    }
  });
});
Object.keys(verdicts).forEach(function (k) { verifierQue(verdicts[k].true && verdicts[k].false, 'vrai/faux : un seul verdict possible', k); });
Object.keys(positions).forEach(function (k) { verifierQue(Object.keys(positions[k]).length === 3, 'repère l\'erreur : position toujours la même', k); });

/* ---------- 3. vérification des réponses, cas par cas ---------- */
var q1 = O.finaliser({ type: 'directe', enonce: '', indice: '', suffixe: 'cm²', reponse: { type: 'nombre', valeur: 3500, relation: '1 dm² = 100 cm²' }, pieges: [{ valeur: 350, message: 'un seul rang' }] });
['3500', '3\'500', '3 500', '3500 cm²', '3500 cm2', '7000:2', '3500,0'].forEach(function (t) { verifierQue(q1.verifier(t).juste, 'écriture acceptée', t); });
verifierQue(q1.verifier('350').message === 'un seul rang', 'erreur nommée', '');
verifierQue(/virgule/.test(q1.verifier('35').message), 'erreur de virgule nommée', '');
var q2 = O.finaliser({ type: 'directe', enonce: '', indice: '', reponse: { type: 'duree', unites: ['h', 'min'], secondes: 5400 }, pieges: [{ champs: [1, 50], message: 'centièmes' }] });
verifierQue(q2.verifier('1;30').juste, 'durée juste', '');
verifierQue(q2.verifier('1;50').message === 'centièmes', 'durée : erreur nommée', '');
verifierQue(q2.verifier('0;90').statut === 'forme' && q2.verifier('1,5;').statut === 'forme', 'durée : forme signalée', '');
verifierQue(!q2.verifier('1;30,5').juste, 'durée fausse', '');
var q3 = O.finaliser({ type: 'directe', enonce: '', indice: '', reponse: { type: 'duree', unites: ['h', 'min'], secondes: 2400 }, pieges: [] });
verifierQue(q3.verifier(';40').juste && q3.verifier('0;40').juste, 'champ des heures vide accepté', '');

Object.keys(messages).forEach(function (k) { console.error('ÉCHEC  ' + k + '  (' + messages[k].n + ' fois)\n       ' + String(messages[k].exemple).slice(0, 400)); });
console.log(reussis + ' test(s) réussi(s), ' + echecs + ' échec(s).');
process.exitCode = echecs ? 1 : 0;
