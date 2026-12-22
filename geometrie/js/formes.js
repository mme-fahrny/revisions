/*
 * geometrie/js/formes.js — triangles, quadrilatères et polygones à dessiner
 * -------------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoFormes ». Node : require.
 *
 *   triangle(type, alea, options)      type : equilateral, isocele, rectangle, rectangleIsocele, quelconque, obtus
 *   quadrilatere(type, alea, options)  type : carre, rectangle, losange, parallelogramme, trapeze, trapezeIsocele,
 *                                             trapezeRectangle, cerfVolant, ferDeLance, quelconque
 *   options : { tourner (rotation au hasard), noms (lettres), angles (codage par angles isométriques
 *             plutôt que par côtés isométriques, quand la figure s'y prête : voir ANGLES_EGAUX) }
 *   -> { type, noms, pts: [[x,y]…], points: { A: [x,y]… }, codage (pour GeoFigures.dessin), infos: [textes],
 *        cotes (longueurs, en unités du dessin), angles (degrés en chaque sommet) }
 * Le codage suit l'aide-mémoire : petits traits pour les segments de même longueur,
 * petit carré pour les angles droits ; le parallélisme est donné en mots (infos).
 *
 * Données des noms et propriétés (tableaux de l'aide-mémoire, pages Triangles particuliers
 * et Quadrilatères particuliers) : NOMS, INCLUS (un X est aussi un Y), PROPRIETES.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./figures.js'));
  else racine.GeoFormes = fabrique(racine.GeoFigures);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (G) {
  'use strict';

  var LETTRES3 = ['ABC', 'DEF', 'KLM', 'PQR', 'RST', 'EFG', 'IJK', 'XYZ'];
  var LETTRES4 = ['ABCD', 'EFGH', 'KLMN', 'PQRS', 'RSTU', 'MNPQ', 'IJKL'];

  var NOMS = {
    equilateral: 'triangle équilatéral', isocele: 'triangle isocèle', rectangle: 'triangle rectangle',
    rectangleIsocele: 'triangle rectangle isocèle', quelconque: 'triangle quelconque', obtus: 'triangle quelconque',
    carre: 'carré', rectangleQ: 'rectangle', losange: 'losange', parallelogramme: 'parallélogramme', trapeze: 'trapèze',
    trapezeIsocele: 'trapèze isocèle', trapezeRectangle: 'trapèze rectangle', cerfVolant: 'cerf-volant',
    ferDeLance: 'fer de lance', quelconqueQ: 'quadrilatère quelconque'
  };
  /* « un X est aussi un Y » (aide-mémoire : classement des triangles et des quadrilatères). */
  var INCLUS = {
    equilateral: ['isocele'], rectangleIsocele: ['rectangle', 'isocele'],
    carre: ['rectangleQ', 'losange', 'parallelogramme', 'trapeze', 'trapezeIsocele', 'trapezeRectangle', 'cerfVolant'],
    rectangleQ: ['parallelogramme', 'trapeze', 'trapezeIsocele', 'trapezeRectangle'],
    losange: ['parallelogramme', 'trapeze', 'cerfVolant'], parallelogramme: ['trapeze'], trapezeIsocele: ['trapeze'], trapezeRectangle: ['trapeze']
  };
  /* Noms à ne jamais proposer comme distracteurs : la définition « au moins une paire de côtés
   * parallèles et les deux autres côtés isométriques » laisse un doute pour ces figures. */
  var AMBIGU = { parallelogramme: ['trapezeIsocele'], losange: ['trapezeIsocele'] };
  function proposable(vrai, autre) { return autre !== vrai && (AMBIGU[vrai] || []).indexOf(autre) < 0; }
  function estAussi(x, y) { return x === y || (INCLUS[x] || []).indexOf(y) >= 0; }

  /* Propriétés caractéristiques (pour nommer « ce qui manque » quand l'élève choisit un mauvais nom). */
  var CARACTERISTIQUE = {
    equilateral: 'trois côtés de même longueur', isocele: 'au moins deux côtés de même longueur', rectangle: 'un angle droit',
    rectangleIsocele: 'un angle droit et deux côtés de même longueur',
    quelconque: 'aucune propriété particulière (pas d\'angle droit, pas de côtés de même longueur)',
    carre: 'quatre angles droits et quatre côtés de même longueur', rectangleQ: 'quatre angles droits', losange: 'quatre côtés de même longueur',
    parallelogramme: 'deux paires de côtés parallèles', trapeze: 'au moins une paire de côtés parallèles',
    trapezeIsocele: 'au moins une paire de côtés parallèles, les deux autres côtés de même longueur et des diagonales de même longueur',
    trapezeRectangle: 'au moins une paire de côtés parallèles et au moins deux angles droits',
    cerfVolant: 'deux paires de côtés consécutifs de même longueur, et il est convexe',
    ferDeLance: 'deux paires de côtés consécutifs de même longueur, et il n\'est pas convexe (un angle rentrant)',
    quelconqueQ: 'aucune propriété particulière'
  };

  /* Propriétés des quadrilatères (tableau « Quadrilatères particuliers » de l'aide-mémoire). */
  var PROPRIETES = [
    { t: 'quatre angles droits', oui: ['carre', 'rectangleQ'] },
    { t: 'quatre côtés de même longueur', oui: ['carre', 'losange'] },
    { t: 'deux paires de côtés parallèles', oui: ['carre', 'rectangleQ', 'losange', 'parallelogramme'] },
    { t: 'des côtés opposés de même longueur', oui: ['carre', 'rectangleQ', 'losange', 'parallelogramme'] },
    { t: 'des diagonales de même longueur', oui: ['carre', 'rectangleQ', 'trapezeIsocele'] },
    { t: 'des diagonales perpendiculaires', oui: ['carre', 'losange', 'cerfVolant'] },
    { t: 'des diagonales qui se coupent en leur milieu', oui: ['carre', 'rectangleQ', 'losange', 'parallelogramme'] },
    { t: 'des angles opposés de même mesure', oui: ['carre', 'rectangleQ', 'losange', 'parallelogramme'] },
    { t: 'un centre de symétrie', oui: ['carre', 'rectangleQ', 'losange', 'parallelogramme'] },
    { t: 'quatre axes de symétrie', oui: ['carre'] },
    { t: 'au moins deux axes de symétrie', oui: ['carre', 'rectangleQ', 'losange'] }, // « exactement deux » serait faux : le carré est aussi un rectangle et un losange
    { t: 'une diagonale qui est aussi un axe de symétrie', oui: ['carre', 'losange', 'cerfVolant', 'ferDeLance'] }
  ];

  function tourner(pts, alea, options) {
    var a = 0;
    if (options && options.tourner) {
      do { a = alea.entier(0, 359); } while (a % 90 < 12 || a % 90 > 78);
    }
    var c = pts.reduce(function (s, p) { return [s[0] + p[0] / pts.length, s[1] + p[1] / pts.length]; }, [0, 0]);
    var r = pts.map(function (p) { return G.rot(p, a, c); });
    return { pts: r, rotation: a };
  }
  function lettres(alea, n, options) {
    if (options && options.noms) return options.noms.split('');
    return alea.choix(n === 3 ? LETTRES3 : LETTRES4).split('');
  }
  function proches(a, b, tol) { return Math.abs(a - b) <= tol * Math.max(a, b); }

  /* =====================================================================
   * Triangles
   * ===================================================================== */
  function triangle(type, alea, options) {
    var pts, droit = -1, egaux = [], i;
    switch (type) {
      case 'equilateral': pts = [[0, 0], [4, 0], [2, 2 * Math.sqrt(3)]]; egaux = [[0, 1, 2]]; break;
      case 'isocele': {
        var sommet;
        do { sommet = alea.entier(6, 28) * 5; } while (sommet === 60 || sommet === 90);
        var b = 4, h = (b / 2) / Math.tan(sommet * Math.PI / 360);
        if (h > 6) { b = b * 6 / h; h = 6; }
        pts = [[0, 0], [b, 0], [b / 2, h]]; egaux = [[1, 2]]; // CA = CB
        break;
      }
      case 'rectangle': {
        var c1 = alea.entier(25, 45) / 10, c2;
        do { c2 = alea.entier(15, 45) / 10; } while (proches(c1, c2, 0.2));
        pts = [[0, 0], [c1, 0], [0, c2]]; droit = 0; break;
      }
      case 'rectangleIsocele': pts = [[0, 0], [3.5, 0], [0, 3.5]]; droit = 0; egaux = [[0, 2]]; break;
      case 'obtus': {
        for (;;) {
          var x = alea.entier(-25, -5) / 10, y = alea.entier(12, 25) / 10;
          pts = [[0, 0], [alea.entier(30, 45) / 10, 0], [x, y]];
          if (G.angleEn(pts[1], pts[0], pts[2]) > 100 && G.angleEn(pts[1], pts[0], pts[2]) < 150 && sansEgalite(pts)) break;
        }
        break;
      }
      default: { // quelconque : angles entre 30° et 100°, loin de 90°, côtés bien différents
        for (;;) {
          pts = [[0, 0], [alea.entier(35, 50) / 10, 0], [alea.entier(5, 40) / 10, alea.entier(20, 38) / 10]];
          var an = [0, 1, 2].map(function (k) { return G.angleEn(pts[(k + 2) % 3], pts[k], pts[(k + 1) % 3]); });
          if (an.every(function (a) { return a > 30 && a < 100 && Math.abs(a - 90) > 10 && Math.abs(a - 60) > 4; }) && sansEgalite(pts)) break;
        }
      }
    }
    var t = tourner(pts, alea, options), noms = lettres(alea, 3, options);
    if (options && options.angles && ANGLES_EGAUX[type]) return emballer(type, t.pts, noms, droit, ANGLES_EGAUX[type].cotes, [], ANGLES_EGAUX[type].angles);
    return emballer(type, t.pts, noms, droit, egaux, []);
  }
  function sansEgalite(pts) {
    var c = cotesDe(pts);
    for (var i = 0; i < c.length; i++) for (var j = i + 1; j < c.length; j++) if (proches(c[i], c[j], 0.12)) return false;
    return true;
  }
  function arcsEgaux(pts, noms, groupes) {
    var nb = pts.length, rayon = nb > 6 ? 11 : 16, arcs = [];
    groupes.forEach(function (g, k) { g.forEach(function (i) { arcs.push([noms[(i + nb - 1) % nb], noms[i], noms[(i + 1) % nb], { rayon: rayon, trait: k + 1 }]); }); });
    return arcs;
  }
  /** Côtés : c[i] = longueur de pts[i] pts[i+1]. */
  function cotesDe(pts) { return pts.map(function (p, i) { return G.distance(p, pts[(i + 1) % pts.length]); }); }

  /**
   * Codage par les angles : groupes de sommets dont les angles sont isométriques (petits arcs barrés).
   * isocèle : CA = CB, donc angles en A et en B égaux ; trapèze isocèle : AB // CD, angles en A et en B égaux.
   */
  var ANGLES_EGAUX = {
    equilateral: { cotes: [], angles: [[0, 1, 2]] },
    isocele: { cotes: [], angles: [[0, 1]] },
    rectangleIsocele: { cotes: [], angles: [[1, 2]] },
    trapezeIsocele: { cotes: [], angles: [[0, 1], [2, 3]] }
  };
  /** egaux : groupes d'indices de côtés (côté i = sommet i vers sommet i+1) ; anglesEgaux : groupes de sommets. */
  function emballer(type, pts, noms, droits, egaux, infos, anglesEgaux) {
    var points = {};
    pts.forEach(function (p, i) { points[noms[i]] = p; });
    var nb = pts.length, segments = [], anglesDroits = [];
    var marqueDe = {};
    egaux.forEach(function (g, k) { g.forEach(function (i) { marqueDe[i] = k + 1; }); });
    for (var i = 0; i < nb; i++) segments.push([noms[i], noms[(i + 1) % nb], marqueDe[i] ? { marque: marqueDe[i] } : {}]);
    [].concat(droits).filter(function (d) { return d >= 0; }).forEach(function (d) {
      anglesDroits.push([noms[(d + nb - 1) % nb], noms[d], noms[(d + 1) % nb]]);
    });
    return {
      type: type, noms: noms, nom: noms.join(''), pts: pts, points: points, infos: infos,
      cotes: cotesDe(pts),
      angles: pts.map(function (p, k) { return G.angleEn(pts[(k + nb - 1) % nb], p, pts[(k + 1) % nb]); }),
      anglesEgaux: (anglesEgaux || []).map(function (g) { return g.map(function (i) { return noms[i]; }); }),
      codage: { points: points, segments: segments, anglesDroits: anglesDroits, polygones: [noms], arcs: arcsEgaux(pts, noms, anglesEgaux || []) }
    };
  }

  /* =====================================================================
   * Quadrilatères (sommets dans le sens contraire des aiguilles d'une montre)
   * ===================================================================== */
  function quadrilatere(type, alea, options) {
    var pts, droits = [], egaux = [], par = [];
    var L, l, h, s;
    switch (type) {
      case 'carre': s = 3.2; pts = [[0, 0], [s, 0], [s, s], [0, s]]; droits = [0, 1, 2, 3]; egaux = [[0, 1, 2, 3]]; break;
      case 'rectangleQ':
        L = alea.entier(40, 52) / 10; l = L / (alea.entier(14, 22) / 10);
        pts = [[0, 0], [L, 0], [L, l], [0, l]]; droits = [0, 1, 2, 3]; break;
      case 'losange': {
        var a = 2.4, b = a / (alea.entier(15, 22) / 10);
        pts = [[-a, 0], [0, -b], [a, 0], [0, b]]; egaux = [[0, 1, 2, 3]]; break;
      }
      case 'parallelogramme':
        L = alea.entier(38, 48) / 10; h = alea.entier(16, 24) / 10; s = alea.entier(10, 18) / 10 * (alea.suivant() < 0.5 ? 1 : -1);
        pts = [[0, 0], [L, 0], [L + s, h], [s, h]]; egaux = [[0, 2], [1, 3]]; par = ['01-23', '12-30']; break;
      case 'trapeze': {
        var t1, t2;
        L = alea.entier(42, 52) / 10; h = alea.entier(18, 26) / 10;
        do { t1 = alea.entier(3, 16) / 10; t2 = alea.entier(-6, 16) / 10; } while (Math.abs(t1 - t2) < 0.5 || Math.abs(t2) < 0.25 || Math.abs(Math.abs(t1) - Math.abs(t2)) < 0.4);
        pts = [[0, 0], [L, 0], [L - t1, h], [t2, h]]; par = ['01-23']; break;
      }
      case 'trapezeIsocele': {
        L = alea.entier(42, 52) / 10; h = alea.entier(18, 26) / 10; var t = alea.entier(8, 14) / 10;
        pts = [[0, 0], [L, 0], [L - t, h], [t, h]]; egaux = [[1, 3]]; par = ['01-23']; break;
      }
      case 'trapezeRectangle': {
        L = alea.entier(42, 52) / 10; h = alea.entier(18, 26) / 10; var t3 = alea.entier(9, 16) / 10;
        pts = [[0, 0], [L, 0], [L - t3, h], [0, h]]; droits = [0, 3]; par = ['01-23']; break;
      }
      case 'cerfVolant': {
        var a2 = alea.entier(16, 22) / 10, b1 = alea.entier(10, 16) / 10, b2 = alea.entier(32, 42) / 10;
        pts = [[0, -b1], [a2, 0], [0, b2], [-a2, 0]]; egaux = [[0, 3], [1, 2]]; break;
      }
      case 'ferDeLance': {
        var a3 = alea.entier(18, 24) / 10, b3 = alea.entier(10, 16) / 10, b4 = alea.entier(36, 44) / 10;
        pts = [[0, b3], [a3, 0], [0, b4], [-a3, 0]]; egaux = [[0, 3], [1, 2]]; break;
      }
      default: { // quelconque convexe : pas de côtés égaux ni parallèles, pas d'angle droit
        for (;;) {
          pts = [[0, 0], [alea.entier(35, 50) / 10, alea.entier(-6, 6) / 10], [alea.entier(30, 55) / 10, alea.entier(22, 34) / 10], [alea.entier(-8, 10) / 10, alea.entier(18, 30) / 10]];
          if (convexe(pts) && sansEgalite(pts) && sansParallele(pts) && pts.every(function (p, k) { return Math.abs(G.angleEn(pts[(k + 3) % 4], p, pts[(k + 1) % 4]) - 90) > 10; })) break;
        }
      }
    }
    var t = tourner(pts, alea, options), noms = lettres(alea, 4, options);
    var infos = par.map(function (c) {
      return 'Les droites ' + noms[+c[0]] + noms[+c[1]] + ' et ' + noms[+c[3]] + noms[+c[4]] + ' sont parallèles.';
    });
    if (options && options.angles && ANGLES_EGAUX[type]) return emballer(type, t.pts, noms, droits, ANGLES_EGAUX[type].cotes, infos, ANGLES_EGAUX[type].angles);
    return emballer(type, t.pts, noms, droits, egaux, infos);
  }
  function convexe(pts) {
    var s = 0;
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], b = pts[(i + 1) % pts.length], c = pts[(i + 2) % pts.length];
      var z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (s === 0) s = Math.sign(z); else if (Math.sign(z) !== s) return false;
    }
    return true;
  }
  function sansParallele(pts) {
    function dir(i) { var a = pts[i], b = pts[(i + 1) % 4]; return Math.atan2(b[1] - a[1], b[0] - a[0]); }
    for (var i = 0; i < 2; i++) {
      var d = Math.abs(((dir(i) - dir(i + 2)) % Math.PI + Math.PI) % Math.PI);
      if (d < 0.15 || Math.PI - d < 0.15) return false;
    }
    return true;
  }

  /* =====================================================================
   * Polygone régulier à n côtés, centré en (0, 0), rayon 2
   * ===================================================================== */
  var POLYGONES = { 3: 'triangle équilatéral', 4: 'carré', 5: 'pentagone', 6: 'hexagone', 7: 'heptagone', 8: 'octogone', 9: 'ennéagone', 10: 'décagone', 11: 'hendécagone', 12: 'dodécagone' };
  function polygoneRegulier(n, alea, options) {
    var depart = options && options.tourner ? alea.entier(0, 359) : 90 - 180 / n * (n % 2 ? 0 : 1) + (n % 2 ? 0 : 0);
    var pts = [];
    for (var i = 0; i < n; i++) pts.push(G.rot([2, 0], depart + 360 * i / n));
    var noms = 'ABCDEFGHIJKL'.slice(0, n).split('');
    var tous = Array.apply(null, Array(n)).map(function (x, i) { return i; });
    var r = emballer('regulier', pts, noms, [], [tous], [], [tous]); // côtés ET angles isométriques
    r.codage.etiquettes = [];
    return r;
  }

  return {
    NOMS: NOMS, INCLUS: INCLUS, CARACTERISTIQUE: CARACTERISTIQUE, PROPRIETES: PROPRIETES, POLYGONES: POLYGONES,
    ANGLES_EGAUX: ANGLES_EGAUX, estAussi: estAussi, proposable: proposable, triangle: triangle, quadrilatere: quadrilatere, polygoneRegulier: polygoneRegulier,
    convexe: convexe, cotesDe: cotesDe
  };
});
