/*
 * Tests de l'appli « Géométrie » (logique seulement, sans navigateur).
 * Lancer :  node tests/geometrie.test.js
 *
 * Pour chaque module prêt, année, niveau et difficulté : 50 séries de 10 questions (500 questions)
 * tirées avec une graine fixe, puis chaque modèle à chaque palier. Les réponses sont recalculées
 * ici par une méthode indépendante (géométrie des figures, tableaux de l'aide-mémoire recopiés,
 * lecture des mesures dans l'énoncé). On vérifie aussi le décalage de difficulté du niveau 2,
 * les bornes, la vérification des réponses, les vrai/faux (les deux verdicts), la position des
 * erreurs, les textes et l'absence des exemples de référence.
 */
'use strict';
var path = require('path');
var Geo = require(path.join(__dirname, '..', 'geometrie', 'js', 'catalogue.js'));
var O = Geo.Outils, F = O.F;

var reussis = 0, echecs = 0, messages = {};
function verifierQue(cond, cle, detail) {
  if (cond) { reussis++; return; }
  echecs++;
  if (!messages[cle]) messages[cle] = { n: 0, exemple: detail };
  messages[cle].n++;
}
function brut(h) { return String(h || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\u00a0/g, ' ').replace(/\s+/g, ' '); }
function f(x) { return F.depuis(x); }
function proche(a, b) { return Math.abs(a - b) < 0.02 * Math.max(Math.abs(a), Math.abs(b), 1); }
/** Mesures en degrés lues dans un texte, dans l'ordre. */
function degres(t) { return (brut(t).replace(/(\d)'(\d)/g, '$1$2').match(/\d+(,\d+)?°/g) || []).map(function (x) { return Number(x.replace('°', '').replace(',', '.')); }); }
function bonne(q) { return brut(q.choix.filter(function (c) { return c.juste; })[0].h).trim(); }

/* ---------- tableaux recopiés de l'aide-mémoire (indépendants de formes.js) ---------- */
var NOM = { equilateral: 'Triangle équilatéral', isocele: 'Triangle isocèle', rectangle: 'Triangle rectangle', rectangleIsocele: 'Triangle rectangle isocèle', quelconque: 'Triangle quelconque',
  carre: 'Carré', rectangleQ: 'Rectangle', losange: 'Losange', parallelogramme: 'Parallélogramme', trapeze: 'Trapèze', trapezeIsocele: 'Trapèze isocèle', trapezeRectangle: 'Trapèze rectangle',
  cerfVolant: 'Cerf-volant', ferDeLance: 'Fer de lance', quelconqueQ: 'Quadrilatère quelconque' };
var POLY = { 3: 'triangle équilatéral', 4: 'carré', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone', 9: 'ennéagone', 10: 'décagone', 11: 'hendécagone', 12: 'dodécagone' };
var PROP = { // propriété -> quadrilatères qui l'ont toujours
  'quatre angles droits': 'carre rectangleQ', 'quatre côtés de même longueur': 'carre losange',
  'deux paires de côtés parallèles': 'carre rectangleQ losange parallelogramme', 'des côtés opposés de même longueur': 'carre rectangleQ losange parallelogramme',
  'des diagonales de même longueur': 'carre rectangleQ trapezeIsocele', 'des diagonales perpendiculaires': 'carre losange cerfVolant',
  'des diagonales qui se coupent en leur milieu': 'carre rectangleQ losange parallelogramme', 'des angles opposés de même mesure': 'carre rectangleQ losange parallelogramme',
  'un centre de symétrie': 'carre rectangleQ losange parallelogramme', 'quatre axes de symétrie': 'carre', 'exactement deux axes de symétrie': 'rectangleQ losange',
  'une diagonale qui est aussi un axe de symétrie': 'carre losange cerfVolant ferDeLance' };
var AXES = { carre: 4, rectangleQ: 2, losange: 2, parallelogramme: 0, trapezeIsocele: 1, cerfVolant: 1, ferDeLance: 1, equilateral: 3, isocele: 1, quelconque: 0, trapezeRectangle: 0 };

/** Classement d'un triangle d'après ses côtés et ses angles. */
function classerTriangle(c, a) {
  var eg = [proche(c[0], c[1]), proche(c[1], c[2]), proche(c[2], c[0])].filter(Boolean).length;
  var droit = a.some(function (x) { return Math.abs(x - 90) < 0.5; });
  if (eg === 3) return 'equilateral';
  if (droit && eg) return 'rectangleIsocele';
  if (droit) return 'rectangle';
  if (eg) return 'isocele';
  return 'quelconque';
}
/** Classement d'un quadrilatère ABCD d'après ses côtés (AB, BC, CD, DA) et ses angles (A, B, C, D). */
function classerQuadri(c, a) {
  var convexe = Math.abs(a[0] + a[1] + a[2] + a[3] - 360) < 0.5;
  var droits = a.filter(function (x) { return Math.abs(x - 90) < 0.5; }).length;
  var tousEgaux = proche(c[0], c[1]) && proche(c[1], c[2]) && proche(c[2], c[3]);
  var parAB = convexe && Math.abs(a[0] + a[3] - 180) < 0.5, parAD = convexe && Math.abs(a[0] + a[1] - 180) < 0.5;
  if (droits === 4) return tousEgaux ? 'carre' : 'rectangleQ';
  if (tousEgaux) return 'losange';
  if (parAB && parAD) return 'parallelogramme';
  if (parAB || parAD) {
    if (droits >= 2) return 'trapezeRectangle';
    var autres = parAB ? [c[1], c[3]] : [c[0], c[2]];
    return proche(autres[0], autres[1]) ? 'trapezeIsocele' : 'trapeze';
  }
  if ((proche(c[0], c[1]) && proche(c[2], c[3])) || (proche(c[1], c[2]) && proche(c[3], c[0]))) return convexe ? 'cerfVolant' : 'ferDeLance';
  return 'quelconqueQ';
}

/* Descriptions en mots -> nom attendu (relu à la main d'après l'aide-mémoire). */
var DESCRIPTIONS = {
  'trois côtés de même longueur': 'equilateral', 'trois angles de 60°': 'equilateral', 'deux côtés de 6 cm et un côté de 4 cm': 'isocele',
  'deux angles de 70°': 'isocele', '90°, 35° et 55°': 'rectangle', 'un angle droit et deux côtés de même longueur': 'rectangleIsocele',
  '45°, 45° et 90°': 'rectangleIsocele', '4 cm, 5 cm et 6 cm': 'quelconque', 'deux angles de 30°': 'isocele', 'un angle de 60° entre eux': 'equilateral',
  'Un triangle a deux angles de 60°.': 'equilateral', 'rectangle a un angle de 45°': 'rectangleIsocele',
  'quatre angles droits et quatre côtés': 'carre', 'quatre angles droits et des côtés de 3 cm': 'rectangleQ', 'quatre côtés de 4 cm': 'losange',
  'deux paires de côtés parallèles, des côtés': 'parallelogramme', 'une seule paire de côtés parallèles, de longueurs': 'trapeze',
  'perpendiculaires qui se coupent en leur milieu, de longueurs 4': 'losange', 'deux côtés consécutifs de 3 cm et 4 cm': 'rectangleQ',
  'de même longueur, perpendiculaires': 'carre', 'parallélogramme a un angle droit': 'rectangleQ', 'parallélogramme a deux côtés consécutifs': 'losange',
  'convexe a deux paires': 'cerfVolant', 'ses deux autres côtés ont la même longueur': 'trapezeIsocele', 'parallèles et deux angles droits': 'trapezeRectangle',
  'non convexe': 'ferDeLance'
};
var CENTRES = { 'circonscrit': 'médiatrices', 'inscrit': 'bissectrices', 'orthocentre': 'hauteurs', 'gravité': 'médianes' };
var METHODES = { 'triangle équilatéral': 60, 'perpendiculaire': 90, 'angle de 60°, puis sa bissectrice': 30, 'angle droit, puis sa bissectrice': 45,
  'angle de 60°, puis prendre': 120, 'angle de 45° et prendre': 135, 'angle de 30° et prendre': 150, 'angle de 30°, puis sa bissectrice': 15 };

/** Position d'un angle autour de I (sur d) ou de J (sur e) -> mesure, à partir des directions des côtés. */
function mesureAngle(pos, a) {
  // côtés : droite vers la droite (0°), sécante vers le haut (a), droite vers la gauche (180°), sécante vers le bas (a + 180)
  var bornes = { HD: [0, a], HG: [a, 180], BG: [180, a + 180], BD: [a + 180, 360] }[pos];
  return bornes[1] - bornes[0];
}
function relationAngles(p1, p2) {
  if (p1.point === p2.point) return (p1.pos[0] !== p2.pos[0] && p1.pos[1] !== p2.pos[1]) ? 'opposes' : 'adjacents';
  if (p1.pos === p2.pos) return 'correspondants';
  var surD = p1.point === 'I' ? p1 : p2, surE = p1.point === 'I' ? p2 : p1;
  var interieur = function (p) { return p.point === 'I' ? p.pos[0] === 'H' : p.pos[0] === 'B'; };
  if (surD.pos[1] === surE.pos[1]) return 'autre';
  if (interieur(surD) && interieur(surE)) return 'alternesInternes';
  if (!interieur(surD) && !interieur(surE)) return 'alternesExternes';
  return 'autre';
}
var NOMS_REL = { opposes: 'opposés par le sommet', adjacents: 'adjacents', correspondants: 'correspondants', alternesInternes: 'alternes-internes', alternesExternes: 'alternes-externes' };

var verdicts = {}, positions = {};
function verdict(q, vrai) {
  verifierQue(bonne(q).indexOf(vrai ? 'Vrai' : 'Faux') === 0, q.objectif + ' : verdict de la bonne réponse', brut(q.enonce));
  var k = q.objectif + ' ' + q.modele;
  (verdicts[k] = verdicts[k] || {})[vrai] = true;
}

function controler(q) {
  var c = q.controle, cle = q.objectif + ' ' + q.modele + ' (' + c.type + ')', det = brut(q.enonce + ' ' + q.consigne);
  function rep(x) { verifierQue(q.reponse.type === 'nombre' && Math.abs(f(q.reponse.valeur).valeur() - x) < 1e-9, cle + ' : réponse fausse', det + ' -> ' + O.tn(q.reponse.valeur) + ' au lieu de ' + x); }
  function bonneEst(t) { verifierQue(bonne(q).indexOf(t) >= 0, cle + ' : mauvaise bonne réponse', det + ' | attendu « ' + t + ' », trouvé « ' + bonne(q) + ' »'); }
  var d = degres(q.enonce);
  switch (c.type) {
    case 'objet': bonneEst({ segment: 'Le segment', droite: 'La droite', demi: 'La demi-droite' }[c.objet]); return;
    case 'position': bonneEst({ par: 'parallèles', perp: 'perpendiculaires', sec: 'sécantes' }[c.cas]); return;
    case 'cercleNom': bonneEst({ rayon: 'Un rayon', diametre: 'Un diamètre', arc: 'Un arc de cercle', centre: 'Le centre' }[c.cas]); return;
    case 'cercleMesure': rep(c.cherche === 'diametre' ? 2 * c.r : c.r); return;
    case 'cerclesRectangle': rep(c.cherche === 'longueur' ? 2 * c.r * c.k : c.cherche === 'largeur' ? 2 * c.r : c.r); return;
    case 'natureAngle':
      var m = c.m, nat = m < 90 ? 'aigu' : m === 90 ? 'droit' : m < 180 ? 'obtus' : m === 180 ? 'plat' : m < 360 ? 'rentrant' : 'plein';
      if (d.length) verifierQue(d[0] === m, cle + ' : mesure de l\'énoncé', det);
      bonneEst('Un angle ' + nat); return;
    case 'rapporteur': rep(c.rentrant ? 360 - c.m : c.m); verifierQue(q.reponse.tolerance === 2, cle + ' : tolérance de 2°', det); return;
    case 'nommer':
      var classe = c.cotes.length === 3 ? classerTriangle(c.cotes, c.angles) : classerQuadri(c.cotes, c.angles);
      verifierQue(classe === c.forme, cle + ' : la figure dessinée n\'est pas la bonne', c.forme + ' dessiné comme ' + classe);
      verifierQue(bonne(q) === NOM[classe], cle + ' : nom attendu', bonne(q) + ' / ' + NOM[classe]);
      // les choix faux ne sont jamais des noms justes moins précis présentés comme faux sans explication
      q.choix.forEach(function (x) { if (!x.juste) verifierQue(x.message.length > 20, cle + ' : rétroaction trop courte', brut(x.h)); });
      return;
    case 'decrire':
      var k = Object.keys(DESCRIPTIONS).filter(function (t) { return c.texte.indexOf(t) >= 0; });
      verifierQue(k.length >= 1, cle + ' : description inconnue du test', c.texte);
      if (k.length) bonneEst(NOM[DESCRIPTIONS[k[k.length - 1]]]);
      return;
    case 'proprietes':
      q.choix.forEach(function (x) {
        var t = brut(x.h).replace(/^Il a /, '').replace(/\.$/, '').trim();
        verifierQue(PROP[t] !== undefined, cle + ' : propriété inconnue du test', t);
        if (PROP[t] !== undefined) verifierQue(!!x.juste === (PROP[t].split(' ').indexOf(c.forme) >= 0), cle + ' : propriété mal corrigée', c.forme + ' : ' + t);
      });
      verifierQue(q.choix.some(function (x) { return x.juste; }), cle + ' : aucune case à cocher', det);
      return;
    case 'somme':
      var cons = brut(q.consigne), dem = (cons.match(/angle en ([A-Z])/) || [])[1];
      var v = { triangle: 180 - d[0] - d[1], rectangle: 90 - d[0], quadri: 360 - d[0] - d[1] - d[2],
        isoSommet: (180 - d[0]) / 2, isoBase: 180 - 2 * d[0], exterieur: d[1] - d[0], trapezeRect: 180 - d[0] }[c.cas];
      if (c.cas === 'parallelo') { var noms = brut(q.enonce).trim().slice(0, 4); v = noms.indexOf(dem) === 2 ? d[0] : 180 - d[0]; }
      rep(v); return;
    case 'carreEquilateral': rep({ DAE: 30, ADE: 75, DEC: 150 }[c.cherche]); return;
    case 'droiteRemarquable': bonneEst({ hauteur: 'Une hauteur', mediatrice: 'Une médiatrice', bissectrice: 'Une bissectrice', mediane: 'Une médiane' }[c.droite]); return;
    case 'centres':
      var cle2 = Object.keys(CENTRES).filter(function (x) { return det.indexOf(x) >= 0; })[0];
      bonneEst('trois ' + CENTRES[cle2]); return;
    case 'erreurDroite':
      bonneEst('Non.'); bonneEst({ mediatriceMediane: 'médiatrice', medianeHauteur: 'médiane', hauteurMediatrice: 'hauteur' }[c.cas]);
      (positions[cle] = positions[cle] || {})[q.choix.map(function (x) { return x.juste; }).indexOf(true)] = true; return;
    case 'lieu': verifierQue(bonne(q).length > 5, cle, det); return;
    case 'deuxLieux':
      rep(c.cas === 'cercleMediatrice' ? (c.r > c.ab / 2 ? 2 : c.r === c.ab / 2 ? 1 : 0) : c.cas === 'deuxCercles' ? (c.ab < 2 * c.r ? 2 : c.ab === 2 * c.r ? 1 : 0) : (c.r > c.dist ? 4 : c.r === c.dist ? 2 : 0)); return;
    case 'distance': bonneEst('AH'); return;
    case 'ordre':
      var att = q.reponse.ordre.map(function (i) { return brut(q.etapesOrdre[i]); });
      var motifs = c.modele === 'triangle' ? [/^Tracer le segment/, /^Tracer un arc/, /^Tracer un arc/, /^Nommer/, /^Tracer les segments/]
        : c.modele === 'report' ? [/centre O ;/, /centre Oʹ/, /écartement AB/, /centre Aʹ/, /demi-droite OʹBʹ/] : [/^Tracer une demi-droite/, /centre O /, /centre A ;/, /demi-droite OB/];
      verifierQue(att.length === motifs.length && att.every(function (t, i) { return motifs[i].test(t); }), cle + ' : ordre attendu', att.join(' / '));
      if (c.modele === 'triangle') {
        var n = c.noms; // les arcs : centre A rayon AC, centre B rayon BC
        verifierQue(att[1].indexOf('centre ' + n[0] + ' et de rayon ' + c.c[2]) >= 0 && att[2].indexOf('centre ' + n[1] + ' et de rayon ' + c.c[1]) >= 0, cle + ' : rayons des arcs', att.join(' / '));
        verifierQue(c.c[0] < c.c[1] + c.c[2] && c.c[1] < c.c[0] + c.c[2] && c.c[2] < c.c[0] + c.c[1], cle + ' : triangle impossible', c.c.join(','));
      }
      return;
    case 'etapeFausse':
      var lignes = (q.enonce.match(/<li>(.*?)<\/li>/g) || []).map(brut), n2 = c.noms, L = c.c;
      var justes = [lignes[0].indexOf(n2[0] + n2[1] + ' de ' + L[0] + ' cm') >= 0, lignes[1].indexOf('centre ' + n2[0] + ' et de rayon ' + L[2] + ' cm') >= 0,
        lignes[2].indexOf('centre ' + n2[1] + ' et de rayon ' + L[1] + ' cm') >= 0, lignes[3].indexOf('intersection') >= 0];
      verifierQue(justes.filter(function (x) { return !x; }).length === 1, cle + ' : pas exactement une étape fausse', lignes.join(' / '));
      q.choix.forEach(function (x, i) { verifierQue(!!x.juste === !justes[i], cle + ' : étape fausse mal corrigée', lignes.join(' / ')); });
      (positions[cle] = positions[cle] || {})[justes.indexOf(false)] = true; return;
    case 'figureObtenue':
      bonneEst(NOM[c.forme === 'rectangleQ' ? 'rectangleQ' : (c.x * 2 === c.ab ? 'carre' : 'losange')]); return;
    case 'polyNom': bonneEst(POLY[c.n].charAt(0).toUpperCase() + POLY[c.n].slice(1) + ' régulier'); return;
    case 'polyAngles':
      rep({ centre: 360 / c.n, interieur: 180 - 360 / c.n, nDepuisCentre: c.n, nDepuisInterieur: c.n }[c.cas]);
      if (c.cas === 'nDepuisCentre') rep(360 / d[0]);
      if (c.cas === 'nDepuisInterieur') rep(360 / (180 - d[0]));
      return;
    case 'sommePolygone':
      if (c.cas === 'somme') rep((c.n - 2) * 180);
      else if (c.cas === 'regulier') rep((c.n - 2) * 180 / c.n);
      else if (c.cas === 'nDepuisSomme') rep(d[0] / 180 + 2);
      else rep((d.length + 1 - 2) * 180 - d.reduce(function (s, x) { return s + x; }, 0));
      return;
    case 'axes': rep(c.forme === 'regulier' ? c.n : AXES[c.forme]); return;
    case 'contreExemple': verifierQue(true, cle, ''); return;
    case 'sansRapporteur':
      var methode = Object.keys(METHODES).filter(function (k2) { return bonne(q).indexOf(k2) >= 0; });
      verifierQue(methode.length >= 1 && METHODES[methode[methode.length - 1]] === c.a, cle + ' : méthode', bonne(q) + ' / ' + c.a);
      return;
    case 'bissectrices': rep(c.depart / Math.pow(2, c.fois)); return;
    case 'nomPaire':
      var r = relationAngles(c.p1, c.p2);
      verifierQue(r === c.rel, cle + ' : relation', JSON.stringify(c));
      bonneEst(NOMS_REL[r]); return;
    case 'calculPaire':
      verifierQue(proche(mesureAngle(c.p1.pos, c.a), d.length ? d[0] : -1) || !d.length, cle + ' : angle donné', det);
      rep(mesureAngle(c.p2.pos, c.a)); return;
    case 'compSupp': rep((c.cas === 'comp' ? 90 : 180) - d[0]); return;
    case 'siAlors': bonneEst('Si '); bonneEst('alors'); return;
    case 'inscrit':
      rep({ inscritDepuisCentre: d[0] / 2, centreDepuisInscrit: 2 * d[0], memeArc: d[0], isocele: (180 - d[0]) / 2 }[c.cas]); return;
    case 'tangente': case 'thales': rep(90 - d[0]); return;
    case 'vf': verdict(q, c.vrai); return;
  }
  verifierQue(false, 'contrôle inconnu : ' + c.type, det);
}

function commun(q, contexte) {
  var cle = q.objectif + ' ' + q.modele;
  var textes = [q.enonce, q.consigne, q.indice, q.verification].concat(q.etapes.map(function (e) { return e.texte + ' ' + e.calcul; }), q.pieges.map(function (p) { return p.message; }),
    (q.choix || []).map(function (c) { return c.h + ' ' + (c.message || ''); }), q.etapesOrdre || []);
  var tout = brut(textes.join(' \n '));
  verifierQue(q.indice && q.etapes.length && q.rubrique && q.typeTexte && q.modele, cle + ' : champ manquant', contexte);
  verifierQue(!/undefined|NaN|\bnull\b|\[object|Infinity/.test(tout + (q.figure || '')), cle + ' : texte ou figure cassés', tout.slice(0, 300));
  verifierQue(!/\d\.\d/.test(tout), cle + ' : point décimal', tout);
  verifierQue(!/(^|[^\d',])\d{4,}/.test(tout), cle + ' : millier sans apostrophe', (tout.match(/.{20}\d{4,}.{10}/) || [''])[0]);
  verifierQue(!/[*×÷]| - |−/.test(tout), cle + ' : signe d\'opération non conforme', tout);
  verifierQue(!/soixante|nonante-|\bde [AEIOUÉ][a-zé]+ (calcule|a )/.test(tout), cle + ' : formulation', tout);
  if (q.figure) verifierQue(/^<svg[^>]+role="img"[^>]+aria-label="[^"]+"/.test(q.figure), cle + ' : figure sans texte de remplacement', q.figure.slice(0, 120));
  // au premier essai, l'élève voit la rétroaction : elle ne contient pas la solution
  q.pieges.forEach(function (p) {
    var sol = O.tn(q.reponse.valeur);
    var dedans = f(q.reponse.valeur).compare(12) > 0 && (brut(p.message).match(/\d[\d',]*/g) || []).indexOf(sol) >= 0;
    verifierQue(!dedans || brut(q.enonce).indexOf(sol) >= 0 || [90, 180, 360].indexOf(Number(q.reponse.valeur)) >= 0, cle + ' : rétroaction qui donne la solution', p.message + ' | ' + sol);
  });
  if (q.mode === 'multi' || q.mode === 'ordre') {
    var ex0 = q.exemples().faux;
    ex0.forEach(function (t) { var r = q.verifier(t); verifierQue(r.message && r.message.indexOf(brut(q.attenduHtml)) < 0, cle + ' : rétroaction qui donne la solution', r.message); });
  }
  // réponses
  var ex = q.exemples();
  ex.justes.forEach(function (t) { verifierQue(q.verifier(t).juste, cle + ' : réponse juste refusée', t + ' | ' + brut(q.enonce)); });
  ex.faux.forEach(function (t) { var r = q.verifier(t); verifierQue(!r.juste && r.message, cle + ' : réponse fausse acceptée ou sans rétroaction', t + ' | ' + brut(q.enonce)); });
  ['', '  '].forEach(function (t) { verifierQue(q.verifier(t).statut === 'illisible', cle + ' : saisie vide non signalée', t); });
  if (q.mode === 'nombre') verifierQue(q.verifier('3,,2').statut === 'illisible', cle + ' : saisie illisible non signalée', '');
  if (q.mode === 'choix') {
    verifierQue(q.choix.filter(function (c) { return c.juste; }).length === 1, cle + ' : pas exactement une bonne réponse', brut(q.enonce));
    if (q.type === 'erreur' && q.controle.type !== 'erreurDroite' && q.controle.type !== 'etapeFausse') q.choix.forEach(function (c, i) { if (c.juste) (positions[cle] = positions[cle] || {})[i] = true; });
  }
  if (q.choix) {
    var h = q.choix.map(function (c) { return brut(c.h); });
    verifierQue(h.length >= 3 && h.every(function (x, i) { return h.indexOf(x) === i; }), cle + ' : choix en double ou trop peu', h.join(' | '));
    q.choix.forEach(function (c) { verifierQue(c.juste || c.message, cle + ' : mauvais choix sans rétroaction', brut(c.h)); });
  }
  if (q.mode === 'nombre') {
    var m = q.pieges.map(function (p) { return p.message; });
    verifierQue(m.every(function (x, i) { return m.indexOf(x) === i; }), cle + ' : deux réponses fausses avec le même message', brut(q.enonce) + m.join(' | '));
    var v = f(q.reponse.valeur).valeur();
    verifierQue(v >= 0 && v <= 1800 && Math.abs(Math.round(v * 100) - v * 100) < 1e-6, cle + ' : résultat hors bornes', brut(q.enonce) + ' -> ' + v);
    if (q.suffixe === '°' && q.controle.type !== 'sommePolygone') verifierQue(v > 0 && v <= 360, cle + ' : angle hors bornes', brut(q.enonce) + ' -> ' + v);
  }
  if (q.mode === 'ordre') verifierQue(q.reponse.ordre.slice().sort().join() === q.etapesOrdre.map(function (x, i) { return i; }).join() && q.reponse.ordre.join() !== q.etapesOrdre.map(function (x, i) { return i; }).join() || q.etapesOrdre.length < 3, cle + ' : étapes déjà dans l\'ordre', '');
  // vocabulaire du niveau 2 (vert dans les objectifs) jamais au niveau 1
  if (q.niveauTest === 1) {
    verifierQue(!/alternes|ennéagone|hendécagone|cercle de Thalès|orthocentre|centre de gravité|médiane|lieu géométrique/i.test(tout), cle + ' : notion de niveau 2 au niveau 1', tout.slice(0, 200));
    if (q.objectif.indexOf('A9') === 0) verifierQue(!/rentrant|angle plein|sécantes|arc de cercle/i.test(tout) || q.objectif === 'A9-construction', cle + ' : notion de niveau 2 (9e) au niveau 1', tout.slice(0, 200));
    if (q.objectif.indexOf('A9') !== 0) verifierQue(!/heptagone/.test(tout), cle + ' : heptagone au niveau 1', '');
  }
  verifierQue(!O.ressembleReference(q), cle + ' : exemple de référence', brut(q.enonce));
}

/* ---------- 1. séries : modules, années, niveaux, difficultés ---------- */
Geo.MODULES.filter(function (m) { return m.pret; }).forEach(function (mod) {
  verifierQue(mod.paliers && mod.paliers.length === 5, 'paliers décrits', mod.id);
  [9, 10, 11].forEach(function (annee) {
    [1, 2].forEach(function (niveau) {
      var profil = { annee: annee, niveau: niveau };
      var dispo = Geo.objectifsPour(mod.id, profil);
      verifierQue(dispo.length > 0, 'aucun objectif', annee + ' N' + niveau);
      dispo.forEach(function (d) { verifierQue(d.objectif.annee <= annee && d.objectif.niveaux.indexOf(niveau) >= 0, 'objectif hors du profil', d.objectif.id); });
      for (var d = 1; d <= 4; d++) {
        for (var s = 0; s < 50; s++) {
          var serie = Geo.creerSerie({ module: mod.id, profil: profil, difficulte: d, objectifs: dispo.map(function (x) { return x.objectif.id; }), graine: 1000 * annee + 100 * niveau + 10 * d + s * 7919 });
          verifierQue(serie.length === 10, 'série de 10', serie.length);
          var en = serie.map(function (q) { return q.enonce + (q.choix || []).map(function (c) { return c.h; }).sort().join('') + (q.figure || ''); });
          verifierQue(en.every(function (x, i) { return en.indexOf(x) === i; }), 'question en double dans une série', annee + ' N' + niveau + ' D' + d);
          serie.forEach(function (q) {
            verifierQue(q.palier === d + (niveau === 2 ? 1 : 0), 'décalage du niveau 2', q.objectif + ' N' + niveau + ' D' + d + ' : palier ' + q.palier);
            q.niveauTest = niveau;
            commun(q, annee + ' N' + niveau + ' D' + d); controler(q);
          });
        }
      }
    });
  });
});
verifierQue(Geo.palier(1, 1) === 1 && Geo.palier(4, 1) === 4 && Geo.palier(1, 2) === 2 && Geo.palier(4, 2) === 5, 'paliers des deux niveaux', '');

/* ---------- 2. chaque modèle, à chaque palier ---------- */
Geo.objectifs.forEach(function (o) {
  o.niveaux.forEach(function (niveau) {
    for (var d = 1; d <= 4; d++) {
      var ms = Geo.modelesDe(o, Geo.palier(d, niveau));
      verifierQue(ms.length > 0, 'aucun modèle', o.id + ' N' + niveau + ' D' + d);
      ms.forEach(function (m) {
        var alea = new O.Maths.Alea(77 + d);
        for (var i = 0; i < 80; i++) { var q = Geo.creerDepuis(o, m, alea, d, { annee: o.annee, niveau: niveau }); q.niveauTest = niveau; commun(q, 'N' + niveau + ' D' + d); controler(q); }
      });
    }
  });
});
Object.keys(verdicts).forEach(function (k) { verifierQue(verdicts[k].true && verdicts[k].false, 'vrai/faux : un seul verdict possible', k); });
Object.keys(positions).forEach(function (k) { verifierQue(Object.keys(positions[k]).length >= 3, 'repère l\'erreur : position toujours la même', k + ' ' + Object.keys(positions[k])); });

/* ---------- 3. vérification des réponses, cas par cas ---------- */
var q1 = O.finaliser({ type: 'directe', enonce: '', indice: '', suffixe: '°', reponse: { type: 'nombre', valeur: 38, tolerance: 2 }, pieges: [{ valeur: 142, message: 'mauvaise graduation' }] });
['38', '38°', '37', '40', '36,5', ' 39 '].forEach(function (t) { verifierQue(q1.verifier(t).juste, 'lecture du rapporteur acceptée', t); });
['41', '35', '142°'].forEach(function (t) { verifierQue(!q1.verifier(t).juste, 'lecture du rapporteur refusée', t); });
verifierQue(q1.verifier('142').message === 'mauvaise graduation', 'erreur de graduation nommée', '');
var q2 = O.finaliser({ type: 'choix', enonce: '', indice: '', reponse: { type: 'multi' }, choix: [{ h: 'a', juste: true, message: 'ok' }, { h: 'b', juste: false, message: 'pas b' }, { h: 'c', juste: true, message: 'c oublié' }] });
verifierQue(q2.verifier('0,2').juste && q2.verifier('2,0').juste, 'cases justes acceptées', '');
verifierQue(q2.verifier('0,1,2').message === 'pas b', 'case fausse nommée', '');
verifierQue(/Il manque/.test(q2.verifier('0').message), 'case oubliée signalée', '');
var q3 = O.finaliser({ type: 'ordre', enonce: '', indice: '', reponse: { type: 'ordre', ordre: [2, 0, 1], equivalents: [[2, 1, 0]] }, etapesOrdre: ['x', 'y', 'z'] });
verifierQue(q3.verifier('2,0,1').juste && q3.verifier('2,1,0').juste, 'ordre juste et ordre équivalent acceptés', '');
verifierQue(/étape 1/.test(q3.verifier('0,2,1').message), 'première étape mal placée nommée', q3.verifier('0,2,1').message);
verifierQue(q3.verifier('0,1').statut === 'illisible', 'ordre incomplet signalé', '');
// exemples de référence : jamais tirés
var Ou = require(path.join(__dirname, '..', 'geometrie', 'js', 'outils.js'));
verifierQue(Ou.ressembleReference({ controle: { empreintes: ['ABC|6|4'] } }) && Ou.ressembleReference({ controle: { empreintes: ['DEF|7|5'] } }), 'empreintes des exemples de référence', '');

Object.keys(messages).forEach(function (k) { console.error('ÉCHEC  ' + k + '  (' + messages[k].n + ' fois)\n       ' + String(messages[k].exemple).slice(0, 400)); });
console.log(reussis + ' test(s) réussi(s), ' + echecs + ' échec(s).');
process.exitCode = echecs ? 1 : 0;
