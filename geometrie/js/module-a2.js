/*
 * geometrie/js/module-a2.js — Module A : figures planes, objectifs de 10e et de 11e
 * ----------------------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoModuleA2 ». Node : require.
 * Même forme que module-a.js (générateurs (alea, p, ctx), p = palier de 1 à 5).
 * Les objectifs de 9e (module-a.js) restent proposés en révision aux élèves de 10e et de 11e.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./figures.js'), require('./formes.js'), require('./module-a.js'));
  else racine.GeoModuleA2 = fabrique(racine.GeoOutils, racine.GeoFigures, racine.GeoFormes, racine.GeoModuleA);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G, Fo, A) {
  'use strict';

  var R = O.RUBRIQUES, hm = O.hm, deg = O.deg, tn = O.tn, etape = O.etape, NB = O.NBSP;
  var X = A.aides, Q = X.Q, n2 = X.n2, mesure = X.mesure, genVF = X.genVF;

  /* =====================================================================
   * Polygones réguliers
   * 10e : 5, 6, 8, 10, 12 côtés (N2 : 7) ; 11e en plus : N2 9 et 11.
   * ===================================================================== */
  function cotesPossibles(ctx, annee) {
    var l = [3, 4, 5, 6, 8, 10, 12];
    if (n2(ctx)) l.push(7);
    if (annee >= 11 && n2(ctx)) l.push(9, 11);
    return l;
  }
  /** Côtés pour lesquels 360 : n est entier (calculs sans calculatrice). */
  function cotesCalcul(ctx, annee) { return cotesPossibles(ctx, annee).filter(function (n) { return 360 % n === 0; }); }

  function genPolyNom(annee) {
    return function (alea, p, ctx) {
      var liste = cotesPossibles(ctx, annee).filter(function (n) { return n >= 5; });
      var n = alea.choix(liste);
      var f = Fo.polygoneRegulier(n, alea, { tourner: p >= 2 });
      var def = { points: f.points, polygones: [f.noms], segments: f.codage.segments, etiquettes: [], titre: 'Polygone régulier' };
      var noms = liste.filter(function (k) { return k !== n; });
      var autres = alea.melanger(noms).slice(0, 3).map(function (k) { return { h: O.maj(Fo.POLYGONES[k]) + ' régulier', message: 'Un ' + Fo.POLYGONES[k] + ' a ' + k + ' côtés. Compte les côtés de la figure.' }; });
      return Q({
        type: 'directe', enonce: '<p>Ce polygone est régulier : ses côtés ont tous la même longueur et ses angles la même mesure.</p>', figure: G.dessin(def),
        consigne: 'Comment s\'appelle ce polygone ?', reponse: { type: 'choix' },
        choix: O.choixMelanges(alea, { h: O.maj(Fo.POLYGONES[n]) + ' régulier' }, autres),
        indice: 'Compte les côtés, en marquant celui par lequel tu commences.',
        etapes: [etape(1, 'Le polygone a ' + n + ' côtés : c\'est un ' + Fo.POLYGONES[n] + ' régulier.')],
        rubrique: R.polygoneRegulier, controle: { type: 'polyNom', n: n }
      });
    };
  }

  function genPolyAngles(annee) {
    return function (alea, p, ctx) {
      var liste = cotesCalcul(ctx, annee).filter(function (n) { return n >= 5; });
      var n = alea.choix(liste), centre = 360 / n, interieur = 180 - centre;
      var cas = p <= 2 ? 'centre' : p === 3 ? alea.choix(['centre', 'interieur']) : p === 4 ? 'interieur' : alea.choix(['nDepuisCentre', 'nDepuisInterieur']);
      var f = Fo.polygoneRegulier(n, alea, {});
      var pts = {}; f.noms.forEach(function (k) { pts[k] = f.points[k]; }); pts.O = [0, 0];
      var A1 = f.noms[0], A2 = f.noms[1], A3 = f.noms[2];
      var def = { points: pts, polygones: [f.noms], etiquettes: ['O'], visibles: ['O'], titre: O.maj(Fo.POLYGONES[n]) + ' régulier de centre O' };
      var nom = Fo.POLYGONES[n], enonce, consigne, valeur, pieges, etapes, figure = '';
      if (cas === 'centre') {
        def.segments = [['O', A1], ['O', A2]]; def.arcs = [[A1, 'O', A2, { texte: '?', rayon: 42 }]]; def.decalages = { O: 270 };
        figure = G.dessin(def);
        enonce = '<p>Voici un ' + nom + ' régulier de centre O.</p>';
        consigne = 'Quelle est la mesure de l\'angle au centre marqué ? Écris seulement le nombre.'; valeur = centre;
        pieges = [{ valeur: interieur, message: 'Tu as calculé l\'angle intérieur, entre deux côtés. L\'angle au centre a son sommet au centre O.' }, { valeur: 180 / n, message: 'Les ' + n + ' angles au centre font un tour complet : 360°, pas 180°.' }];
        etapes = [etape(1, 'Les ' + n + ' angles au centre sont égaux et font ensemble un tour complet.', hm('360° : ' + n + ' = ' + deg(centre)))];
      } else if (cas === 'interieur') {
        def.arcs = [[A3, A2, A1, { texte: '?' }]];
        figure = p <= 3 ? G.dessin(def) : '';
        enonce = '<p>' + (figure ? 'Voici un ' + nom + ' régulier.' : 'Un polygone régulier a ' + n + ' côtés.') + '</p>';
        consigne = 'Quelle est la mesure ' + (figure ? 'de l\'angle intérieur marqué' : 'd\'un de ses angles intérieurs') + ' ? Écris seulement le nombre.'; valeur = interieur;
        pieges = [{ valeur: centre, message: 'C\'est l\'angle au centre. L\'angle intérieur vaut 180° moins l\'angle au centre.' }, { valeur: 360 - centre, message: 'L\'angle intérieur vaut 180° moins l\'angle au centre, pas 360° moins.' }];
        etapes = [etape(1, 'Angle au centre :', hm('360° : ' + n + ' = ' + deg(centre))), etape(2, 'L\'angle intérieur d\'un polygone régulier vaut 180° moins l\'angle au centre.', hm('180° – ' + deg(centre) + ' = ' + deg(interieur)))];
      } else if (cas === 'nDepuisCentre') {
        enonce = '<p>L\'angle au centre d\'un polygone régulier mesure ' + deg(centre) + '.</p>';
        consigne = 'Combien ce polygone a-t-il de côtés ?'; valeur = n;
        pieges = [{ valeur: 180 / centre, message: 'Les angles au centre font un tour complet de 360°, pas 180°.' }];
        etapes = [etape(1, 'Les angles au centre sont égaux et font un tour complet : il y en a autant que de côtés.', hm('360° : ' + deg(centre) + ' = ' + n))];
      } else {
        enonce = '<p>Un angle intérieur d\'un polygone régulier mesure ' + deg(interieur) + '.</p>';
        consigne = 'Combien ce polygone a-t-il de côtés ?'; valeur = n;
        pieges = [{ valeur: Math.round(360 / interieur * 100) / 100, message: 'Tu as divisé 360° par l\'angle intérieur. Calcule d\'abord l\'angle au centre : 180° – ' + deg(interieur) + '.' }];
        etapes = [etape(1, 'L\'angle au centre vaut 180° moins l\'angle intérieur.', hm('180° – ' + deg(interieur) + ' = ' + deg(centre))), etape(2, 'Il y a autant d\'angles au centre que de côtés.', hm('360° : ' + deg(centre) + ' = ' + n))];
      }
      return Q({
        type: p >= 4 ? 'probleme' : 'directe', enonce: enonce, figure: figure, consigne: consigne,
        reponse: { type: 'nombre', valeur: valeur }, suffixe: cas.indexOf('n') === 0 ? '' : '°', pieges: pieges,
        indice: 'Les angles au centre d\'un polygone régulier se partagent un tour complet (360°). L\'angle intérieur vaut 180° moins l\'angle au centre.',
        etapes: etapes, rubrique: R.polygoneRegulier, controle: { type: 'polyAngles', n: n, cas: cas }
      });
    };
  }

  /** 11e : somme des angles d'un polygone, (n – 2) · 180°. */
  function genSommePolygone(alea, p, ctx) {
    var n = p <= 2 ? alea.choix([5, 6]) : alea.choix(n2(ctx) ? [5, 6, 7, 8, 9, 10, 11, 12] : [5, 6, 8, 10, 12]), somme = (n - 2) * 180;
    var cas = p <= 3 ? 'somme' : p === 4 ? alea.choix(['somme', 'regulier']) : alea.choix(['nDepuisSomme', 'manquant']);
    if (cas === 'regulier' && somme % n) cas = 'somme';
    var nom = Fo.POLYGONES[n], enonce, consigne, valeur, pieges, etapes;
    if (cas === 'somme') {
      enonce = '<p>On partage un ' + nom + ' (' + n + ' côtés) en triangles en traçant toutes les diagonales qui partent d\'un même sommet.</p>';
      consigne = 'Quelle est la somme de ses angles intérieurs ? Écris seulement le nombre.'; valeur = somme;
      pieges = [{ valeur: n * 180, message: 'Depuis un sommet, on obtient ' + (n - 2) + ' triangles, pas ' + n + '.' }, { valeur: (n - 1) * 180, message: 'Compte bien les triangles : il y en a ' + (n - 2) + ' (deux de moins que de côtés).' }, { valeur: 360, message: '360°, c\'est la somme des angles d\'un quadrilatère.' }];
      etapes = [etape(1, 'Les diagonales issues d\'un sommet partagent le ' + nom + ' en ' + (n - 2) + ' triangles.'), etape(2, 'La somme des angles de chaque triangle est 180°.', hm('(' + n + ' – 2) · 180° = ' + (n - 2) + ' · 180° = ' + deg(somme)))];
    } else if (cas === 'regulier') {
      enonce = '<p>Un ' + nom + ' régulier a tous ses angles de même mesure.</p>';
      consigne = 'Calcule la mesure d\'un de ses angles à partir de la somme des angles. Écris seulement le nombre.'; valeur = somme / n;
      pieges = [{ valeur: somme, message: 'C\'est la somme des ' + n + ' angles. Partage-la en ' + n + '.' }, { valeur: n * 180 / n, message: 'La somme des angles vaut (' + n + ' – 2) · 180°.' }];
      etapes = [etape(1, 'Somme des angles :', hm('(' + n + ' – 2) · 180° = ' + deg(somme))), etape(2, 'Les ' + n + ' angles sont égaux.', hm(deg(somme) + ' : ' + n + ' = ' + deg(somme / n)))];
    } else if (cas === 'nDepuisSomme') {
      enonce = '<p>La somme des angles intérieurs d\'un polygone vaut ' + deg(somme) + '.</p>';
      consigne = 'Combien ce polygone a-t-il de côtés ?'; valeur = n;
      pieges = [{ valeur: n - 2, message: 'Tu as trouvé le nombre de triangles. Le polygone a 2 côtés de plus.' }, { valeur: somme / 180 + 1, message: 'Il y a deux côtés de plus que de triangles, pas un seul.' }];
      etapes = [etape(1, 'Nombre de triangles :', hm(deg(somme) + ' : 180° = ' + (n - 2))), etape(2, 'Le polygone a deux côtés de plus que de triangles.', hm((n - 2) + ' + 2 = ' + n))];
    } else {
      var an = [], reste = somme;
      for (var i = 0; i < n - 1; i++) an.push(mesure(alea, 100, 160, 5));
      var dernier = somme - an.reduce(function (s, x) { return s + x; }, 0);
      while (dernier < 60 || dernier > 175) { an = an.map(function () { return mesure(alea, 100, 160, 5); }); dernier = somme - an.reduce(function (s, x) { return s + x; }, 0); }
      n = Math.min(n, 7);
      // version courte : pentagone, hexagone ou heptagone avec tous les angles sauf un
      var n2c = alea.choix(n2(ctx) ? [5, 6, 7] : [5, 6]); somme = (n2c - 2) * 180; n = n2c; nom = Fo.POLYGONES[n];
      do { an = []; for (var j = 0; j < n - 1; j++) an.push(mesure(alea, 95, 155, 5)); dernier = somme - an.reduce(function (s, x) { return s + x; }, 0); } while (dernier < 70 || dernier > 170);
      enonce = '<p>Un ' + nom + ' a des angles de ' + an.map(deg).join(', ') + ' et un dernier angle inconnu.</p>';
      consigne = 'Quelle est la mesure du dernier angle ? Écris seulement le nombre.'; valeur = dernier;
      var tot = an.reduce(function (s, x) { return s + x; }, 0);
      pieges = [{ valeur: n * 180 - tot, message: 'La somme des angles d\'un ' + nom + ' vaut (' + n + ' – 2) · 180°, pas ' + n + ' · 180°.' }, { valeur: 360 - tot, message: '360°, c\'est la somme pour un quadrilatère.' }];
      etapes = [etape(1, 'Somme des angles du ' + nom + ' :', hm('(' + n + ' – 2) · 180° = ' + deg(somme))), etape(2, 'On soustrait les angles connus.', hm(deg(somme) + ' – ' + deg(tot) + ' = ' + deg(dernier)))];
    }
    return Q({
      type: p >= 4 ? 'probleme' : 'directe', enonce: enonce, consigne: consigne, reponse: { type: 'nombre', valeur: valeur },
      suffixe: cas === 'nDepuisSomme' ? '' : '°', pieges: pieges,
      indice: 'Un polygone à n côtés se partage en (n – 2) triangles depuis un de ses sommets.',
      etapes: etapes, rubrique: R.polygone, controle: { type: 'sommePolygone', n: n, cas: cas, valeur: valeur }
    });
  }

  var VF_POLY = [
    { p: 2, a: 'Un triangle équilatéral est un polygone régulier.', vrai: true, raison: 'ses trois côtés ont la même longueur et ses trois angles la même mesure.', autre: 'il a trois côtés.', pourquoiAutre: 'tout triangle a trois côtés ; ce qui compte, ce sont les côtés et les angles égaux.', contre: 'un polygone régulier a au moins cinq côtés.', pourquoiContre: 'le triangle équilatéral et le carré sont aussi des polygones réguliers.', fausseRaison: 'ses angles sont droits.', pourquoiFausse: 'ses angles mesurent 60°.', r: R.polygoneRegulier },
    { p: 2, a: 'Un losange est un polygone régulier.', vrai: false, raison: 'ses côtés ont la même longueur, mais ses angles n\'ont pas tous la même mesure (sauf si c\'est un carré).', autre: 'un losange n\'a pas ses côtés de même longueur.', pourquoiAutre: 'un losange a quatre côtés de même longueur.', contre: 'ses quatre côtés ont la même longueur.', pourquoiContre: 'il faut aussi que tous les angles aient la même mesure.', fausseRaison: 'un losange a cinq côtés.', pourquoiFausse: 'un losange a quatre côtés.', r: R.polygoneRegulier },
    { p: 3, a: 'Un rectangle est un polygone régulier.', vrai: false, raison: 'ses angles sont égaux, mais ses côtés n\'ont pas tous la même longueur (sauf si c\'est un carré).', autre: 'un rectangle n\'a pas d\'angle droit.', pourquoiAutre: 'il en a quatre.', contre: 'ses quatre angles sont droits.', pourquoiContre: 'il faut aussi que tous les côtés aient la même longueur.', fausseRaison: 'un polygone régulier n\'a jamais d\'angle droit.', pourquoiFausse: 'le carré est régulier et a quatre angles droits.', r: R.polygoneRegulier },
    { p: 3, a: 'Un polygone régulier à 8 côtés a 8 axes de symétrie.', vrai: true, raison: 'un polygone régulier a autant d\'axes de symétrie que de côtés.', autre: 'il en a 4, la moitié de ses côtés.', pourquoiAutre: 'il en a autant que de côtés : 8.', contre: 'il a 4 axes, comme le carré.', pourquoiContre: 'le carré a 4 côtés et 4 axes ; l\'octogone régulier a 8 côtés et 8 axes.', fausseRaison: 'il n\'en a aucun.', pourquoiFausse: 'tout polygone régulier a des axes de symétrie.', r: R.polygoneRegulier },
    { p: 4, a: 'Un hexagone régulier peut être partagé en six triangles équilatéraux.', vrai: true, raison: 'son angle au centre mesure 360° : 6 = 60°, et les triangles formés avec le centre sont isocèles : leurs trois angles mesurent 60°.', autre: 'il a six côtés.', pourquoiAutre: 'cela ne suffit pas : il faut montrer que les triangles ont trois angles de 60°.', contre: 'les triangles formés avec le centre sont seulement isocèles.', pourquoiContre: 'un triangle isocèle avec un angle de 60° au sommet a aussi deux angles de 60° à la base : il est équilatéral.', fausseRaison: 'ses angles intérieurs mesurent 60°.', pourquoiFausse: 'ses angles intérieurs mesurent 120°.', r: R.polygoneRegulier },
    { p: 5, a: 'L\'angle intérieur d\'un polygone régulier augmente quand le nombre de côtés augmente.', vrai: true, raison: 'l\'angle au centre (360° : n) diminue, donc l\'angle intérieur (180° moins l\'angle au centre) augmente.', autre: 'l\'angle au centre augmente aussi.', pourquoiAutre: 'l\'angle au centre diminue : 360° est partagé en plus de parts.', contre: 'tous les polygones réguliers ont des angles de 120°.', pourquoiContre: 'seul l\'hexagone régulier a des angles de 120° ; le carré a des angles de 90°.', fausseRaison: 'il peut dépasser 180°.', pourquoiFausse: 'l\'angle intérieur reste toujours plus petit que 180°.', r: R.polygoneRegulier }
  ];

  /* =====================================================================
   * 10e – Nombre d'axes de symétrie
   * ===================================================================== */
  var AXES = {
    carre: [4, 'Les deux médiatrices des côtés et les deux diagonales.'],
    rectangleQ: [2, 'Les deux médiatrices des côtés ; les diagonales ne sont pas des axes de symétrie.'],
    losange: [2, 'Les deux diagonales ; les médiatrices des côtés ne sont pas des axes de symétrie.'],
    parallelogramme: [0, 'Aucun : plié selon une diagonale ou une médiatrice, il ne se superpose pas à lui-même. Il a seulement un centre de symétrie.'],
    trapezeIsocele: [1, 'La médiatrice des deux côtés parallèles.'],
    cerfVolant: [1, 'La diagonale qui joint les sommets où se rencontrent les côtés de même longueur.'],
    ferDeLance: [1, 'La diagonale qui passe par le sommet rentrant.'],
    equilateral: [3, 'Les trois médiatrices des côtés (qui sont aussi les hauteurs).'],
    isocele: [1, 'La médiatrice de la base, qui passe par le sommet principal.'],
    quelconque: [0, 'Aucun.'], trapezeRectangle: [0, 'Aucun.']
  };
  function genAxes(alea, p, ctx) {
    var listes = { 1: ['carre', 'rectangleQ', 'equilateral', 'isocele'], 2: ['losange', 'parallelogramme', 'trapezeIsocele', 'cerfVolant', 'rectangleQ'], 3: ['regulier', 'parallelogramme', 'ferDeLance', 'losange', 'trapezeRectangle'] };
    var type = alea.choix(listes[Math.min(p, 3)].concat(p >= 4 ? listes[2].concat(listes[3]) : []));
    var f, valeur, pourquoi, nom, n;
    if (type === 'regulier') { n = alea.choix([5, 6, 8].concat(n2(ctx) ? [7] : [])); f = Fo.polygoneRegulier(n, alea, { tourner: true }); valeur = n; nom = Fo.POLYGONES[n] + ' régulier'; pourquoi = 'Un polygone régulier a autant d\'axes de symétrie que de côtés.'; }
    else {
      var tri = ['equilateral', 'isocele', 'quelconque'].indexOf(type) >= 0;
      f = tri ? Fo.triangle(type, alea, { tourner: p >= 2 }) : Fo.quadrilatere(type, alea, { tourner: p >= 2 });
      valeur = AXES[type][0]; pourquoi = AXES[type][1]; nom = tri ? Fo.NOMS[type] : Fo.NOMS[type];
    }
    var sansFigure = p >= 4 && type !== 'regulier' && alea.suivant() < 0.5;
    var desc = type === 'losange' ? 'un losange qui n\'est pas un carré' : type === 'rectangleQ' ? 'un rectangle qui n\'est pas un carré' : type === 'parallelogramme' ? 'un parallélogramme qui n\'est ni un rectangle ni un losange' : 'un ' + nom;
    var pieges = [];
    if (type === 'rectangleQ' || type === 'losange') pieges.push({ valeur: 4, message: 'Seul le carré en a 4. ' + AXES[type][1] });
    if (type === 'parallelogramme') pieges.push({ valeur: 2, message: 'Essaie de plier un parallélogramme selon une diagonale : les deux moitiés ne se superposent pas.' }, { valeur: 1, message: 'Un parallélogramme quelconque n\'a pas d\'axe de symétrie.' });
    if (type === 'regulier') pieges.push({ valeur: n / 2, message: 'Compte aussi les axes qui passent par les milieux des côtés : il y en a autant que de côtés.' });
    if (type === 'cerfVolant' || type === 'ferDeLance') pieges.push({ valeur: 2, message: 'Une seule diagonale est un axe de symétrie : l\'autre ne partage pas la figure en deux moitiés superposables.' });
    if (type === 'trapezeIsocele') pieges.push({ valeur: 2, message: 'Il n\'y a qu\'un axe : la médiatrice des côtés parallèles. Les diagonales ne sont pas des axes.' });
    if (type === 'equilateral') pieges.push({ valeur: 1, message: 'Un triangle équilatéral est isocèle de trois façons : il a trois axes.' });
    return Q({
      type: 'directe', enonce: sansFigure ? '<p>On considère ' + desc + '.</p>' : '<p>Observe ' + (type === 'regulier' ? 'ce ' + nom : 'cette figure : ' + (['equilateral', 'isocele'].indexOf(type) >= 0 ? 'un ' : 'un ') + nom) + '.</p>' + X.infosHtml(f.infos),
      figure: sansFigure ? '' : X.dessiner(f, { etiquettes: type === 'regulier' ? [] : f.noms, titre: O.maj(nom) }),
      consigne: 'Combien a-t-' + (sansFigure ? 'il' : 'elle') + ' d\'axes de symétrie ? Écris 0 s\'il n\'y en a aucun.',
      reponse: { type: 'nombre', valeur: valeur }, pieges: pieges,
      indice: 'Un axe de symétrie partage la figure en deux moitiés qui se superposent par pliage. Pense aux diagonales et aux médiatrices des côtés, et teste-les une par une.',
      etapes: [etape(1, pourquoi + ' ' + (valeur === 0 ? 'Il n\'y a aucun axe de symétrie.' : 'Il y a ' + valeur + ' axe' + (valeur > 1 ? 's' : '') + ' de symétrie.'))],
      rubrique: type === 'regulier' ? R.polygoneRegulier : R.quadrilateresParticuliers, controle: { type: 'axes', forme: type, n: n, valeur: valeur }
    });
  }

  /* =====================================================================
   * 10e – Quadrilatères (tous, avec rhomboïdes et trapèzes particuliers)
   * ===================================================================== */
  var VF_QUADRI10 = [
    { p: 2, a: 'Un cerf-volant a quatre côtés de même longueur.', vrai: false, raison: 'il a deux paires de côtés consécutifs de même longueur, par exemple 3 cm, 3 cm, 5 cm et 5 cm.', autre: 'il a trois côtés.', pourquoiAutre: 'c\'est un quadrilatère : il a quatre côtés.', contre: 'tous les rhomboïdes ont quatre côtés égaux.', pourquoiContre: 'seul le losange, rhomboïde particulier, a quatre côtés égaux.', fausseRaison: 'il n\'a aucun côté de même longueur.', pourquoiFausse: 'il a deux paires de côtés consécutifs de même longueur.', r: R.quadrilateresParticuliers },
    { p: 2, a: 'Un carré est un trapèze rectangle.', vrai: true, raison: 'il a au moins une paire de côtés parallèles et au moins deux angles droits.', autre: 'il a quatre côtés de même longueur.', pourquoiAutre: 'ce n\'est pas ce qui fait un trapèze rectangle : il faut des côtés parallèles et deux angles droits.', contre: 'un trapèze rectangle a exactement deux angles droits.', pourquoiContre: 'l\'aide-mémoire dit « au moins deux angles droits ».', fausseRaison: 'un carré n\'a pas de côtés parallèles.', pourquoiFausse: 'il a deux paires de côtés parallèles.', r: R.classementQuadrilateres },
    { p: 3, a: 'Un losange est un rhomboïde.', vrai: true, raison: 'un rhomboïde a deux paires de côtés consécutifs de même longueur, et le losange a ses quatre côtés de même longueur.', autre: 'un losange a des côtés parallèles.', pourquoiAutre: 'c\'est vrai, mais ce n\'est pas ce qui fait un rhomboïde.', contre: 'un rhomboïde n\'a jamais de côtés parallèles.', pourquoiContre: 'rien dans la définition du rhomboïde ne l\'interdit : le losange est un rhomboïde particulier.', fausseRaison: 'un losange n\'a pas de côtés consécutifs de même longueur.', pourquoiFausse: 'ses quatre côtés ont la même longueur.', r: R.classementQuadrilateres },
    { p: 3, a: 'Un cerf-volant est un losange.', vrai: false, raison: 'ses côtés peuvent mesurer 3 cm, 3 cm, 5 cm et 5 cm : ils ne sont pas tous de même longueur.', autre: 'un cerf-volant n\'a pas de diagonales.', pourquoiAutre: 'tout quadrilatère a deux diagonales.', contre: 'ses diagonales sont perpendiculaires, comme celles du losange.', pourquoiContre: 'des diagonales perpendiculaires ne suffisent pas : il faut quatre côtés de même longueur.', fausseRaison: 'un cerf-volant a cinq côtés.', pourquoiFausse: 'c\'est un quadrilatère : il a quatre côtés.', r: R.classementQuadrilateres },
    { p: 4, a: 'Un fer de lance est un quadrilatère convexe.', vrai: false, raison: 'il a un angle rentrant : il n\'est pas convexe.', autre: 'il a deux paires de côtés consécutifs de même longueur.', pourquoiAutre: 'c\'est vrai, mais cela ne dit rien sur la convexité.', contre: 'tous les quadrilatères sont convexes.', pourquoiContre: 'le fer de lance est justement un quadrilatère non convexe, avec un angle rentrant.', fausseRaison: 'il n\'a que trois sommets.', pourquoiFausse: 'il a quatre sommets.', r: R.quadrilateresParticuliers },
    { p: 4, a: 'Les diagonales d\'un trapèze isocèle ont la même longueur.', vrai: true, raison: 'c\'est une propriété du trapèze isocèle (aide-mémoire).', autre: 'elles se coupent en leur milieu.', pourquoiAutre: 'dans un trapèze isocèle qui n\'est pas un rectangle, elles ne se coupent pas en leur milieu.', contre: 'seul le rectangle a des diagonales de même longueur.', pourquoiContre: 'le trapèze isocèle aussi.', fausseRaison: 'elles sont perpendiculaires.', pourquoiFausse: 'en général, elles ne le sont pas.', r: R.quadrilateresParticuliers },
    { p: 5, a: 'Un quadrilatère dont les diagonales sont perpendiculaires est un losange.', vrai: false, raison: 'un cerf-volant a aussi des diagonales perpendiculaires, sans être un losange.', autre: 'ses diagonales ont la même longueur.', pourquoiAutre: 'rien ne le dit.', contre: 'des diagonales perpendiculaires suffisent.', pourquoiContre: 'il faut aussi qu\'elles se coupent en leur milieu ; le cerf-volant est un contre-exemple.', fausseRaison: 'c\'est toujours un carré.', pourquoiFausse: 'un carré a en plus des diagonales de même longueur.', r: R.contreExemple }
  ];

  /* =====================================================================
   * 10e – Croquis, dessin, raisonnement
   * ===================================================================== */
  var VF_CROQUIS = [
    { p: 1, a: 'Un croquis doit être tracé avec une règle et un compas.', vrai: false, raison: 'un croquis se fait à main levée, sans instruments.', autre: 'un croquis ne porte aucune information.', pourquoiAutre: 'il porte les cotes et les codages.', contre: 'sinon il serait faux.', pourquoiContre: 'un croquis n\'a pas besoin d\'être précis : ce sont les informations notées qui comptent.', fausseRaison: 'il doit respecter les mesures exactes.', pourquoiFausse: 'il ne respecte pas forcément les mesures.', r: R.figure },
    { p: 1, a: 'Un croquis est une représentation faite à main levée.', vrai: true, raison: 'on le fait sans instruments, sans chercher la précision.', autre: 'on le fait avec une règle et un compas.', pourquoiAutre: 'c\'est une construction ; le croquis se fait à main levée.', contre: 'un croquis doit respecter les mesures.', pourquoiContre: 'un croquis ne respecte pas forcément les mesures : il contient les informations (cotes, codages).', fausseRaison: 'un croquis ne contient aucune information.', pourquoiFausse: 'il contient les cotes, les codages et les explications utiles.', r: R.figure },
    { p: 2, a: 'Sur un croquis, on peut mesurer une longueur à la règle pour trouver sa valeur.', vrai: false, raison: 'un croquis ne respecte pas forcément les mesures : on utilise seulement les cotes et les codages.', autre: 'un croquis n\'a pas de longueurs.', pourquoiAutre: 'il porte des longueurs écrites (cotes).', contre: 'le croquis est dessiné à l\'échelle.', pourquoiContre: 'un croquis est fait à main levée, il n\'est pas à l\'échelle.', fausseRaison: 'il faut mesurer avec un rapporteur.', pourquoiFausse: 'on ne mesure pas sur un croquis, ni à la règle ni au rapporteur.', r: R.figure },
    { p: 3, a: 'Si deux angles semblent égaux sur un dessin, c\'est la preuve qu\'ils sont égaux.', vrai: false, raison: 'une constatation « à vue d\'œil » ou une mesure sur un dessin ne prouve rien : il faut une propriété.', autre: 'les angles n\'ont pas de mesure.', pourquoiAutre: 'un angle a une mesure ; la question est de la justifier.', contre: 'ce qu\'on voit sur le dessin est toujours vrai.', pourquoiContre: 'un dessin peut tromper : seul un raisonnement avec des propriétés prouve une égalité.', fausseRaison: 'il faut les mesurer au rapporteur pour le prouver.', pourquoiFausse: 'une mesure sur un dessin ne suffit pas non plus à prouver.', r: R.contreExemple },
    { p: 3, a: 'Un seul contre-exemple suffit à prouver qu\'une affirmation est fausse.', vrai: true, raison: 'une affirmation du type « tous les… » est fausse dès qu\'un cas ne marche pas.', autre: 'il faut au moins trois contre-exemples.', pourquoiAutre: 'un seul suffit.', contre: 'un exemple qui marche prouve que l\'affirmation est vraie.', pourquoiContre: 'un exemple qui marche ne prouve rien pour tous les cas ; un contre-exemple, lui, suffit à prouver que c\'est faux.', fausseRaison: 'on ne peut jamais prouver qu\'une affirmation est fausse.', pourquoiFausse: 'un contre-exemple le prouve.', r: R.contreExemple },
    { p: 4, a: 'Un exemple qui vérifie une affirmation suffit à prouver qu\'elle est toujours vraie.', vrai: false, raison: 'un exemple ne montre qu\'un cas ; pour une affirmation générale, il faut une démonstration.', autre: 'un exemple prouve qu\'elle est fausse.', pourquoiAutre: 'c\'est un contre-exemple qui prouve qu\'elle est fausse.', contre: 'si ça marche une fois, ça marche toujours.', pourquoiContre: 'contre-exemple : « tout nombre pair est multiple de 4 » marche pour 8 mais pas pour 6.', fausseRaison: 'il faut deux exemples pour prouver.', pourquoiFausse: 'même mille exemples ne prouvent pas une affirmation générale.', r: R.contreExemple }
  ];
  /** Choisir le contre-exemple d'une affirmation (D3+). */
  var CONTRE = [
    { a: 'Tout quadrilatère qui a quatre côtés de même longueur est un carré.', bon: 'Un losange sans angle droit.', autres: [['Un carré de 3 cm de côté.', 'Un carré vérifie l\'affirmation : ce n\'est pas un contre-exemple.'], ['Un rectangle de 3 cm sur 5 cm.', 'Ses côtés ne sont pas tous de même longueur : il ne répond pas à la condition.'], ['Un triangle équilatéral.', 'Ce n\'est pas un quadrilatère.']] },
    { a: 'Tout quadrilatère qui a quatre angles droits est un carré.', bon: 'Un rectangle de 3 cm sur 5 cm.', autres: [['Un carré de 4 cm de côté.', 'Un carré vérifie l\'affirmation : ce n\'est pas un contre-exemple.'], ['Un losange sans angle droit.', 'Il n\'a pas quatre angles droits : il ne répond pas à la condition.'], ['Un parallélogramme quelconque.', 'Il n\'a pas d\'angle droit : il ne répond pas à la condition.']] },
    { a: 'Tout triangle isocèle a un angle droit.', bon: 'Un triangle équilatéral.', autres: [['Un triangle rectangle isocèle.', 'Il vérifie l\'affirmation : ce n\'est pas un contre-exemple.'], ['Un triangle rectangle de côtés 3, 4 et 5 cm.', 'Il n\'est pas isocèle : il ne répond pas à la condition.'], ['Un carré.', 'Ce n\'est pas un triangle.']] },
    { a: 'Tout quadrilatère dont les diagonales ont la même longueur est un rectangle.', bon: 'Un trapèze isocèle qui n\'est pas un rectangle.', autres: [['Un carré.', 'Un carré est un rectangle : il vérifie l\'affirmation.'], ['Un losange sans angle droit.', 'Ses diagonales n\'ont pas la même longueur : il ne répond pas à la condition.'], ['Un rectangle de 2 cm sur 6 cm.', 'Il vérifie l\'affirmation : ce n\'est pas un contre-exemple.']] },
    { a: 'Tout quadrilatère qui a un axe de symétrie est un losange.', bon: 'Un trapèze isocèle.', autres: [['Un carré.', 'Un carré est un losange : il vérifie l\'affirmation.'], ['Un parallélogramme quelconque.', 'Il n\'a pas d\'axe de symétrie : il ne répond pas à la condition.'], ['Un losange.', 'Il vérifie l\'affirmation : ce n\'est pas un contre-exemple.']] }
  ];
  function genContreExemple(alea, p, ctx) {
    var d = alea.choix(CONTRE);
    return Q({
      type: 'vraifaux', enonce: '<p>Cette affirmation est fausse :</p><p class="affirmation">« ' + O.echapper(d.a) + ' »</p>',
      consigne: 'Quelle figure est un contre-exemple ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: d.bon }, d.autres.map(function (x) { return { h: x[0], message: x[1] }; })),
      indice: 'Un contre-exemple remplit la condition de l\'affirmation (la partie « qui… »), mais pas sa conclusion.',
      etapes: [etape(1, d.bon.replace(/\.$/, '') + ' remplit la condition, mais ne vérifie pas la conclusion : il contredit l\'affirmation.')],
      rubrique: R.contreExemple, controle: { type: 'contreExemple', a: d.a }
    });
  }

  /* =====================================================================
   * 10e N2 – Construire des angles sans rapporteur (60°, 90°, 30°, 45°, …)
   * ===================================================================== */
  var SANS_RAP = {
    60: 'construire un triangle équilatéral', 90: 'construire une perpendiculaire (ou une médiatrice)',
    30: 'construire un angle de 60°, puis sa bissectrice', 45: 'construire un angle droit, puis sa bissectrice',
    120: 'construire un angle de 60°, puis prendre l\'angle qui le complète jusqu\'à 180°', 135: 'construire un angle de 45° et prendre l\'angle qui le complète jusqu\'à 180°',
    150: 'construire un angle de 30° et prendre l\'angle qui le complète jusqu\'à 180°', 15: 'construire un angle de 30°, puis sa bissectrice'
  };
  function genSansRapporteur(alea, p, ctx) {
    if (p >= 4 && alea.suivant() < 0.5) return genBissectricesSuccessives(alea, p, ctx);
    var liste = p <= 2 ? [60, 90, 30, 45] : [30, 45, 120, 135, 150, 15];
    var a = alea.choix(liste);
    var autres = Object.keys(SANS_RAP).map(Number).filter(function (k) { return k !== a && SANS_RAP[k] !== SANS_RAP[a]; });
    autres = alea.melanger(autres).slice(0, 3).map(function (k) { return { h: O.maj(SANS_RAP[k]) + '.', message: 'Cette méthode donne un angle de ' + deg(k) + '.' }; });
    return Q({
      type: 'directe', enonce: '<p>On veut construire un angle de ' + deg(a) + ' avec une règle non graduée et un compas, sans rapporteur.</p>',
      consigne: 'Quelle méthode convient ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: O.maj(SANS_RAP[a]) + '.' }, autres),
      indice: 'Au compas, on sait construire 60° (triangle équilatéral) et 90° (perpendiculaire). La bissectrice partage un angle en deux ; deux angles qui se complètent sur une droite font 180°.',
      etapes: [etape(1, a === 60 ? 'Les angles d\'un triangle équilatéral mesurent 60°.' : a === 90 ? 'Une perpendiculaire forme un angle droit.' : a < 60 ? 'La bissectrice partage l\'angle en deux angles égaux :' : 'Deux angles qui se complètent sur une droite font 180° :', a === 30 ? hm('60° : 2 = 30°') : a === 45 ? hm('90° : 2 = 45°') : a === 15 ? hm('30° : 2 = 15°') : a > 90 ? hm('180° – ' + deg(180 - a) + ' = ' + deg(a)) : '')],
      rubrique: R.bissectrice, controle: { type: 'sansRapporteur', a: a }
    });
  }
  function genBissectricesSuccessives(alea, p, ctx) {
    var depart = alea.choix([60, 90, 120, 180]), fois = depart === 180 ? alea.choix([2, 3]) : alea.choix([1, 2]);
    var v = depart; for (var i = 0; i < fois; i++) v /= 2;
    var txt = { 60: 'les angles d\'un triangle équilatéral', 90: 'un angle droit', 120: 'un angle de 120°, construit à partir d\'un triangle équilatéral', 180: 'un angle plat' }[depart];
    return Q({
      type: 'probleme', enonce: '<p>On part d\'' + (depart === 60 ? 'un angle d\'un triangle équilatéral' : depart === 90 ? 'un angle droit' : depart === 120 ? 'un angle de 120°' : 'un angle plat') + '. On trace sa bissectrice' + (fois > 1 ? ', puis la bissectrice d\'un des angles obtenus' + (fois > 2 ? ', puis encore une fois la bissectrice d\'un des nouveaux angles' : '') : '') + '.</p>',
      consigne: 'Quelle est la mesure du plus petit angle obtenu ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: v }, suffixe: '°',
      pieges: [{ valeur: depart / 2, message: fois > 1 ? 'Tu as tracé une seule bissectrice. Il y en a ' + fois + '.' : 'Bien partagé : relis la mesure de départ.' }, { valeur: depart / (2 * fois), message: 'Chaque bissectrice partage l\'angle en deux : on divise par 2 à chaque fois, pas par ' + (2 * fois) + ' d\'un coup.' }],
      indice: 'Chaque bissectrice partage l\'angle en deux angles égaux.',
      etapes: [etape(1, 'Angle de départ : ' + deg(depart) + ' (' + txt + ').'), etape(2, 'Chaque bissectrice divise la mesure par 2.', hm(deg(depart) + (fois >= 1 ? ' : 2' : '') + (fois >= 2 ? ' : 2' : '') + (fois >= 3 ? ' : 2' : '') + ' = ' + deg(v)))],
      rubrique: R.bissectrice, controle: { type: 'bissectrices', depart: depart, fois: fois, valeur: v }
    });
  }
  function genOrdre60(alea, p, ctx) {
    var t = [
      'Tracer une demi-droite d\'origine O ; elle porte le premier côté de l\'angle.',
      'Tracer un arc de cercle de centre O qui coupe la demi-droite en A.',
      'Avec le même écartement, tracer un arc de cercle de centre A ; il coupe le premier arc en B.',
      'Tracer la demi-droite OB.'
    ];
    var aff = X.melangerEtapes(alea, 4), ordre = [0, 1, 2, 3].map(function (k) { return aff.indexOf(k); });
    var msgs = {}; msgs[aff.indexOf(0)] = 'on commence par le premier côté de l\'angle.'; msgs[aff.indexOf(1)] = 'le point A s\'obtient avec un arc de centre O sur la demi-droite.'; msgs[aff.indexOf(2)] = 'l\'arc de centre A se trace quand A est placé.'; msgs[aff.indexOf(3)] = 'la demi-droite OB se trace quand B est placé.';
    return Q({
      type: 'ordre', enonce: '<p>On veut construire un angle de 60° avec une règle non graduée et un compas.</p>',
      consigne: 'Remets les étapes dans l\'ordre.', reponse: { type: 'ordre', ordre: ordre, messages: msgs },
      etapesOrdre: aff.map(function (k) { return O.echapper(t[k]); }),
      indice: 'OA = OB = AB : le triangle OAB est équilatéral.',
      etapes: [etape(1, 'Le même écartement donne OA = OB = AB : le triangle OAB est équilatéral, donc l\'angle AOB mesure 60°.')],
      rubrique: R.angle, controle: { type: 'ordre', modele: '60' }
    });
  }

  /* =====================================================================
   * 11e – Angles : adjacents, complémentaires, supplémentaires, opposés par le sommet,
   * correspondants (N2 : alternes-internes, alternes-externes)
   * Figure : deux droites d (en bas) et e (en haut), coupées par la sécante s en I et en J.
   * Positions autour de chaque point : HD (haut-droite), HG, BG, BD.
   * ===================================================================== */
  var POS = ['HD', 'HG', 'BG', 'BD'];
  function mesurePos(pos, a) { return pos === 'HD' || pos === 'BG' ? a : 180 - a; }
  function relation(p1, p2) {
    // p1, p2 : { point: 'I'|'J', pos }
    if (p1.point === p2.point) {
      var i = POS.indexOf(p1.pos), j = POS.indexOf(p2.pos);
      return Math.abs(i - j) === 2 ? 'opposes' : 'adjacents';
    }
    if (p1.pos === p2.pos) return 'correspondants';
    var bas = p1.point === 'I' ? p1 : p2, haut = p1.point === 'I' ? p2 : p1;
    var interieurBas = bas.pos.charAt(0) === 'H', interieurHaut = haut.pos.charAt(0) === 'B';
    var memeCote = bas.pos.charAt(1) === haut.pos.charAt(1);
    if (!memeCote && interieurBas && interieurHaut) return 'alternesInternes';
    if (!memeCote && !interieurBas && !interieurHaut) return 'alternesExternes';
    return 'autre';
  }
  var NOMS_REL = { opposes: 'opposés par le sommet', adjacents: 'adjacents (et supplémentaires)', correspondants: 'correspondants', alternesInternes: 'alternes-internes', alternesExternes: 'alternes-externes' };
  function figureSecante(a, marques, paralleles) {
    var u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], d = 2.2 / u[1];
    var I = [0, 0], J = [u[0] * d, 2.2];
    var pts = { I: I, J: J, _ie: [3, 0], _iw: [-3, 0], _je: [J[0] + 3, 2.2], _jw: [J[0] - 3, 2.2], _s1: [-u[0] * 1.3, -u[1] * 1.3], _s2: [J[0] + u[0] * 1.3, 2.2 + u[1] * 1.3] };
    pts._iu = [u[0] * 1, u[1] * 1]; pts._id = [-u[0], -u[1]]; pts._ju = [J[0] + u[0], J[1] + u[1]]; pts._jd = [J[0] - u[0], J[1] - u[1]];
    var cotes = { I: { e: '_ie', w: '_iw', u: '_iu', dn: '_id' }, J: { e: '_je', w: '_jw', u: '_ju', dn: '_jd' } };
    var arcs = marques.map(function (m) {
      var c = cotes[m.point], de = { HD: c.e, HG: c.u, BG: c.w, BD: c.dn }[m.pos], vers = { HD: c.u, HG: c.w, BG: c.dn, BD: c.e }[m.pos];
      return [de, m.point, vers, { texte: m.texte, rayon: 20, classe: m.classe }];
    });
    return G.dessin({ points: pts, droites: [['_iw', '_ie', { nom: 'd' }], ['_jw', '_je', { nom: 'e' }], ['_s1', '_s2', { nom: 's' }]], arcs: arcs, visibles: ['I', 'J'], etiquettes: ['I', 'J'], decalages: { I: 300, J: 120 }, titre: 'Droites d et e coupées par la sécante s' + (paralleles ? ' ; d et e sont parallèles' : '') });
  }
  function tirerPaire(alea, rels) {
    for (;;) {
      var p1 = { point: alea.choix(['I', 'J']), pos: alea.choix(POS) }, p2 = { point: alea.choix(['I', 'J']), pos: alea.choix(POS) };
      if (p1.point === p2.point && p1.pos === p2.pos) continue;
      var r = relation(p1, p2);
      if (rels.indexOf(r) >= 0) return { p1: p1, p2: p2, rel: r };
    }
  }
  function genNomPaire(alea, p, ctx) {
    var rels = p <= 1 ? ['opposes', 'adjacents'] : ['opposes', 'adjacents', 'correspondants'].concat(n2(ctx) ? ['alternesInternes', 'alternesExternes'] : []);
    var t = tirerPaire(alea, rels), a = mesure(alea, 40, 75, 5);
    var fig = figureSecante(a, [{ point: t.p1.point, pos: t.p1.pos, texte: '1' }, { point: t.p2.point, pos: t.p2.pos, texte: '2' }], false);
    var msg = {
      opposes: 'Des angles opposés par le sommet ont le même sommet, et les côtés de l\'un prolongent ceux de l\'autre.',
      adjacents: 'Des angles adjacents ont le même sommet et un côté commun, et sont de part et d\'autre de ce côté.',
      correspondants: 'Des angles correspondants ont des sommets différents et sont placés de la même façon par rapport à la sécante et à chaque droite.',
      alternesInternes: 'Des angles alternes-internes sont entre les droites d et e, de part et d\'autre de la sécante.',
      alternesExternes: 'Des angles alternes-externes sont à l\'extérieur des droites d et e, de part et d\'autre de la sécante.'
    };
    var proposes = rels.length < 3 ? ['opposes', 'adjacents', 'correspondants'] : rels;
    var choix = proposes.filter(function (r) { return r !== t.rel; }).map(function (r) { return { h: 'Ils sont ' + NOMS_REL[r] + '.', message: msg[r] + ' Ce n\'est pas le cas ici.' }; });
    return Q({
      type: 'directe', enonce: '<p>Les droites d et e sont coupées par la sécante s. Observe les angles marqués 1 et 2.</p>', figure: fig,
      consigne: 'Comment s\'appellent ces deux angles ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: 'Ils sont ' + NOMS_REL[t.rel] + '.' }, alea.melanger(choix).slice(0, 3)),
      indice: 'Ont-ils le même sommet ? Sinon, sont-ils du même côté de la sécante ? entre les droites d et e, ou à l\'extérieur ?',
      etapes: [etape(1, msg[t.rel] + ' C\'est le cas des angles 1 et 2.')],
      rubrique: { opposes: R.opposes, adjacents: R.adjacents, correspondants: R.correspondants, alternesInternes: R.alternesInternes, alternesExternes: R.alternesExternes }[t.rel],
      controle: { type: 'nomPaire', p1: t.p1, p2: t.p2, rel: t.rel }
    });
  }
  function genCalculPaire(alea, p, ctx) {
    if (p <= 1) return genCompSupp(alea, p, ctx);
    var rels = p === 2 ? ['opposes', 'adjacents'] : p === 3 ? ['correspondants', 'opposes'] : ['correspondants', 'adjacents', 'opposes'].concat(n2(ctx) ? ['alternesInternes', 'alternesExternes'] : []);
    var a = mesure(alea, 40, 80, 5), t, deuxEtapes = p >= 4;
    var p1, p2, rel;
    if (deuxEtapes) {
      // angle connu en I, angle cherché en J, à une position qui n'a ni le même nom ni la même mesure directe
      do { t = tirerPaire(alea, ['autre', 'correspondants', 'alternesInternes', 'alternesExternes']); } while (t.p1.point === t.p2.point || (!n2(ctx) && t.rel.indexOf('alternes') === 0));
      p1 = t.p1; p2 = t.p2; rel = t.rel;
    } else { t = tirerPaire(alea, rels); p1 = t.p1; p2 = t.p2; rel = t.rel; }
    var m1 = mesurePos(p1.pos, a), m2 = mesurePos(p2.pos, a);
    var paralleles = p1.point !== p2.point;
    var fig = figureSecante(a, [{ point: p1.point, pos: p1.pos, texte: deg(m1) }, { point: p2.point, pos: p2.pos, texte: '?' }], paralleles);
    var etapes, egal = m1 === m2;
    if (!deuxEtapes) etapes = [etape(1, rel === 'opposes' ? 'Les angles sont opposés par le sommet : ils sont isométriques.' : rel === 'adjacents' ? 'Les deux angles sont adjacents et forment un angle plat.' : 'Les droites d et e sont parallèles et les angles sont ' + NOMS_REL[rel] + ' : ils sont isométriques.', egal ? hm('angle cherché = ' + deg(m1)) : hm('180° – ' + deg(m1) + ' = ' + deg(m2)))];
    else {
      var inter = { point: p2.point, pos: p1.pos };
      etapes = [etape(1, 'Les droites d et e sont parallèles : l\'angle correspondant à l\'angle de ' + deg(m1) + ', au point ' + p2.point + ', mesure aussi ' + deg(m1) + '.'),
        etape(2, relation(inter, p2) === 'opposes' ? 'L\'angle cherché lui est opposé par le sommet : il mesure aussi ' + deg(m1) + '.' : 'L\'angle cherché lui est adjacent, et les deux forment un angle plat.', egal ? hm('angle cherché = ' + deg(m2)) : hm('180° – ' + deg(m1) + ' = ' + deg(m2)))];
      if (rel === 'correspondants') etapes = [etape(1, 'Les droites d et e sont parallèles et les angles sont correspondants : ils sont isométriques.', hm(deg(m2)))];
      if (rel.indexOf('alternes') === 0) etapes = [etape(1, 'Les droites d et e sont parallèles et les angles sont ' + NOMS_REL[rel] + ' : ils sont isométriques.', hm(deg(m2)))];
    }
    return Q({
      type: p >= 4 ? 'probleme' : 'directe',
      enonce: '<p>' + (paralleles ? 'Les droites d et e sont parallèles. Elles sont coupées' : 'Les droites d et e sont coupées') + ' par la sécante s.</p><p class="petit">La figure n\'est pas en vraie grandeur : utilise les propriétés.</p>', figure: fig,
      consigne: 'Quelle est la mesure de l\'angle marqué « ? » ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: m2 }, suffixe: '°',
      pieges: [{ valeur: egal ? 180 - m1 : m1, message: egal ? 'Ces deux angles sont isométriques : regarde leur position (même sommet ? côtés prolongés ?).' : 'Ces deux angles ne sont pas isométriques : l\'un est aigu, l\'autre obtus. Ensemble, ils forment un angle plat.' }, { valeur: 90 - m1, message: 'Des angles qui forment un angle plat font 180°, pas 90°.' }],
      indice: 'Repère d\'abord, au même sommet que l\'angle cherché, l\'angle qui correspond à l\'angle connu. Opposés par le sommet : isométriques. Adjacents sur une droite : 180° ensemble.',
      etapes: etapes, rubrique: rel === 'opposes' ? R.opposes : rel === 'adjacents' ? R.supplementaires : R.correspondants,
      controle: { type: 'calculPaire', a: a, p1: p1, p2: p2, rel: rel, valeur: m2 }
    });
  }
  function genCompSupp(alea, p, ctx) {
    var cas = alea.choix(['comp', 'supp']), a = cas === 'comp' ? mesure(alea, 15, 75, 5) : mesure(alea, 25, 155, 5);
    var v = (cas === 'comp' ? 90 : 180) - a;
    return Q({
      type: 'directe', enonce: '<p>Deux angles sont ' + (cas === 'comp' ? 'complémentaires' : 'supplémentaires') + '. L\'un mesure ' + deg(a) + '.</p>',
      consigne: 'Combien mesure l\'autre ? Écris seulement le nombre.', reponse: { type: 'nombre', valeur: v }, suffixe: '°',
      pieges: [{ valeur: (cas === 'comp' ? 180 : 90) - a, message: cas === 'comp' ? 'Des angles complémentaires font 90° ensemble ; 180°, ce sont les supplémentaires.' : 'Des angles supplémentaires font 180° ensemble ; 90°, ce sont les complémentaires.' }],
      indice: 'Complémentaires : 90° ensemble. Supplémentaires : 180° ensemble.',
      etapes: [etape(1, 'Deux angles ' + (cas === 'comp' ? 'complémentaires' : 'supplémentaires') + ' ont une somme de ' + (cas === 'comp' ? '90°' : '180°') + '.', hm((cas === 'comp' ? '90°' : '180°') + ' – ' + deg(a) + ' = ' + deg(v)))],
      rubrique: cas === 'comp' ? R.complementaires : R.supplementaires, controle: { type: 'compSupp', cas: cas, a: a, valeur: v }
    });
  }
  /** Si… alors… : quelle propriété justifie la déduction ? */
  var SI_ALORS = [
    { d: 'Les droites d et e sont parallèles, et les angles 1 et 2 sont correspondants. Donc les angles 1 et 2 sont isométriques.', bon: 'Si deux droites parallèles sont coupées par une sécante, alors les angles correspondants sont isométriques.', autres: [['Si deux angles sont isométriques, alors les droites sont parallèles.', 'C\'est la réciproque : elle sert à prouver que des droites sont parallèles, pas que des angles sont égaux.'], ['Si deux angles sont opposés par le sommet, alors ils sont isométriques.', 'Les angles 1 et 2 n\'ont pas le même sommet.'], ['Si deux angles sont adjacents, alors leur somme vaut 180°.', 'Ce n\'est pas toujours vrai, et ici les angles n\'ont pas le même sommet.']] },
    { d: 'Les angles 1 et 2 sont correspondants et isométriques. Donc les droites d et e sont parallèles.', bon: 'Si deux droites coupées par une sécante forment des angles correspondants isométriques, alors elles sont parallèles.', autres: [['Si deux droites sont parallèles, alors les angles correspondants sont isométriques.', 'Ici, on connaît les angles et on veut prouver que les droites sont parallèles : c\'est la propriété réciproque qu\'il faut.'], ['Si deux angles sont opposés par le sommet, alors ils sont isométriques.', 'Cette propriété ne dit rien des droites d et e.'], ['Si deux droites sont perpendiculaires à une même droite, alors elles sont parallèles.', 'Rien n\'indique ici d\'angle droit.']] },
    { d: 'Les angles 1 et 3 ont le même sommet, et les côtés de l\'un prolongent ceux de l\'autre. Donc ils sont isométriques.', bon: 'Si deux angles sont opposés par le sommet, alors ils sont isométriques.', autres: [['Si deux droites sont parallèles, alors les angles correspondants sont isométriques.', 'Les angles 1 et 3 ont le même sommet : ils ne sont pas correspondants.'], ['Si deux angles sont adjacents, alors ils sont isométriques.', 'C\'est faux en général, et des angles opposés ne sont pas adjacents.'], ['Si deux angles sont supplémentaires, alors ils sont isométriques.', 'C\'est faux : 50° et 130° sont supplémentaires.']] },
    { d: 'Le point M est sur la médiatrice du segment AB. Donc MA = MB.', bon: 'Si un point est sur la médiatrice d\'un segment, alors il est à égale distance des extrémités de ce segment.', autres: [['Si MA = MB, alors M est sur la médiatrice de AB.', 'C\'est la réciproque : elle part de MA = MB pour conclure sur la médiatrice.'], ['Si un point est sur la bissectrice d\'un angle, alors il est à égale distance de ses côtés.', 'On parle ici d\'une médiatrice, pas d\'une bissectrice.'], ['Si M est le milieu de AB, alors MA = MB.', 'Rien ne dit que M est le milieu de AB : il est seulement sur la médiatrice.']] },
    { d: 'Dans le triangle ABC, les angles en A et en B mesurent 50° et 60°. Donc l\'angle en C mesure 70°.', bon: 'Si un polygone est un triangle, alors la somme de ses angles vaut 180°.', autres: [['Si un triangle est isocèle, alors ses angles à la base sont isométriques.', 'Rien ne dit que le triangle est isocèle (ses angles sont tous différents).'], ['Si un polygone est un quadrilatère, alors la somme de ses angles vaut 360°.', 'ABC est un triangle.'], ['Si deux angles sont complémentaires, alors leur somme vaut 90°.', 'Aucun angle complémentaire ici.']] }
  ];
  function genSiAlors(alea, p, ctx) {
    var d = alea.choix(SI_ALORS.filter(function (x, i) { return n2(ctx) || i !== 1; }));
    return Q({
      type: 'directe', enonce: '<p>Voici un raisonnement :</p><p class="affirmation">' + O.echapper(d.d) + '</p>',
      consigne: 'Quelle propriété justifie ce raisonnement ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: d.bon }, d.autres.map(function (x) { return { h: x[0], message: x[1] }; })),
      indice: 'La partie « Si… » de la propriété doit correspondre à ce qu\'on sait, et la partie « alors… » à ce qu\'on conclut.',
      etapes: [etape(1, 'On sait : la partie « si » est vérifiée. On conclut : la partie « alors ». La propriété est : « ' + O.echapper(d.bon) + ' »')],
      rubrique: R.siAlors, controle: { type: 'siAlors', d: d.d }
    });
  }

  /* =====================================================================
   * 11e – Cercle : angle au centre et angle inscrit, tangente (N2 : cercle de Thalès)
   * ===================================================================== */
  function genInscrit(alea, p, ctx) {
    var cas = p <= 2 ? alea.choix(['inscritDepuisCentre', 'centreDepuisInscrit']) : p === 3 ? alea.choix(['memeArc', 'inscritDepuisCentre', 'centreDepuisInscrit']) : alea.choix(['isocele', 'memeArc', 'centreDepuisInscrit']);
    var c = mesure(alea, 50, 160, 10), i = c / 2;
    var ta = alea.entier(200, 250), tb = ta + c, tm = (ta + tb) / 2 + 180 + alea.entier(-35, 35), tn2 = tm + alea.choix([-1, 1]) * alea.entier(40, 60);
    var pts = { O: [0, 0], A: G.rot([2, 0], ta), B: G.rot([2, 0], tb), M: G.rot([2, 0], tm), N: G.rot([2, 0], tn2) };
    var def = { points: pts, cercles: [{ centre: 'O', rayon: 2 }], segments: [['O', 'A'], ['O', 'B'], ['M', 'A'], ['M', 'B']], visibles: ['O', 'A', 'B', 'M'], etiquettes: ['O', 'A', 'B', 'M'], arcs: [], titre: 'Cercle de centre O, angle au centre et angle inscrit' };
    var enonce, consigne, valeur, pieges, etapes;
    if (cas === 'inscritDepuisCentre') {
      def.arcs = [['A', 'O', 'B', { texte: deg(c) }], ['A', 'M', 'B', { texte: '?' }]];
      enonce = '<p>A, B et M sont sur le cercle de centre O. L\'angle au centre AOB mesure ' + deg(c) + '.</p>'; consigne = 'Quelle est la mesure de l\'angle inscrit AMB ?'; valeur = i;
      pieges = [{ valeur: c, message: 'L\'angle inscrit n\'est pas égal à l\'angle au centre : il en vaut la moitié.' }, { valeur: 2 * c, message: 'C\'est l\'angle au centre qui vaut le double de l\'angle inscrit, pas l\'inverse.' }];
      etapes = [etape(1, 'Les angles AOB et AMB interceptent le même arc AB. L\'angle inscrit vaut la moitié de l\'angle au centre.', hm(deg(c) + ' : 2 = ' + deg(i)))];
    } else if (cas === 'centreDepuisInscrit') {
      def.arcs = [['A', 'O', 'B', { texte: '?' }], ['A', 'M', 'B', { texte: deg(i) }]];
      enonce = '<p>A, B et M sont sur le cercle de centre O. L\'angle inscrit AMB mesure ' + deg(i) + '.</p>'; consigne = 'Quelle est la mesure de l\'angle au centre AOB ?'; valeur = c;
      pieges = [{ valeur: i, message: 'L\'angle au centre n\'est pas égal à l\'angle inscrit : il en vaut le double.' }, { valeur: i / 2, message: 'C\'est l\'angle inscrit qui vaut la moitié de l\'angle au centre, pas l\'inverse.' }];
      etapes = [etape(1, 'Les angles AOB et AMB interceptent le même arc AB. L\'angle au centre vaut le double de l\'angle inscrit.', hm('2 · ' + deg(i) + ' = ' + deg(c)))];
    } else if (cas === 'memeArc') {
      def.segments = [['M', 'A'], ['M', 'B'], ['N', 'A'], ['N', 'B']]; def.visibles = ['A', 'B', 'M', 'N', 'O']; def.etiquettes = ['O', 'A', 'B', 'M', 'N'];
      def.arcs = [['A', 'M', 'B', { texte: deg(i) }], ['A', 'N', 'B', { texte: '?' }]];
      enonce = '<p>A, B, M et N sont sur le cercle de centre O, et M et N sont du même côté de la corde AB. L\'angle AMB mesure ' + deg(i) + '.</p>'; consigne = 'Quelle est la mesure de l\'angle ANB ?'; valeur = i;
      pieges = [{ valeur: c, message: 'ANB est un angle inscrit, comme AMB : il ne vaut pas le double.' }, { valeur: 180 - i, message: 'M et N sont du même côté de AB : les deux angles inscrits interceptent le même arc et sont isométriques.' }];
      etapes = [etape(1, 'Les angles inscrits AMB et ANB interceptent le même arc AB : ils valent tous deux la moitié de l\'angle au centre AOB.', hm('angle ANB = angle AMB = ' + deg(i)))];
    } else {
      def.segments = [['O', 'A'], ['O', 'B'], ['A', 'B']]; def.visibles = ['O', 'A', 'B']; def.etiquettes = ['O', 'A', 'B'];
      def.arcs = [['A', 'O', 'B', { texte: deg(c) }], ['O', 'A', 'B', { texte: '?' }]];
      def.segments = [['O', 'A', { marque: 1 }], ['O', 'B', { marque: 1 }], ['A', 'B']];
      enonce = '<p>A et B sont sur le cercle de centre O. L\'angle au centre AOB mesure ' + deg(c) + '.</p>'; consigne = 'Quelle est la mesure de l\'angle OAB ?'; valeur = (180 - c) / 2;
      pieges = [{ valeur: 180 - c, message: 'Le triangle OAB est isocèle en O : les angles en A et en B se partagent ce qui reste. Divise par 2.' }, { valeur: i, message: 'C\'est la mesure d\'un angle inscrit qui intercepte l\'arc AB. L\'angle OAB est un angle à la base du triangle isocèle OAB.' }];
      etapes = [etape(1, 'OA et OB sont des rayons : le triangle OAB est isocèle en O.'), etape(2, 'Ses angles à la base sont égaux.', hm('(180° – ' + deg(c) + ') : 2 = ' + deg((180 - c) / 2)))];
    }
    return Q({
      type: p >= 4 ? 'probleme' : 'directe', enonce: enonce + '<p class="petit">La figure n\'est pas en vraie grandeur.</p>', figure: G.dessin(def),
      consigne: consigne + ' Écris seulement le nombre.', reponse: { type: 'nombre', valeur: valeur }, suffixe: '°', pieges: pieges,
      indice: 'Un angle inscrit vaut la moitié de l\'angle au centre qui intercepte le même arc.',
      etapes: etapes, rubrique: cas === 'isocele' ? R.angleCentre : R.angleInscrit, controle: { type: 'inscrit', cas: cas, c: c, valeur: valeur }
    });
  }
  function genTangente(alea, p, ctx) {
    var x = mesure(alea, 25, 70, 5), cas = alea.choix(['triangle', 'angle']);
    var pts = { O: [0, 0], A: [2, 0], T: [2, 2 * Math.tan(x * Math.PI / 180) > 3.5 ? 3.5 : 2 * Math.tan((90 - x) * Math.PI / 180) > 3.5 ? 3.5 : 2 * Math.tan((90 - x) * Math.PI / 180)], _t2: [2, -1.5] };
    pts.T = [2, 2 * Math.tan(x * Math.PI / 180)];
    if (pts.T[1] > 4) pts.T[1] = 4;
    var def = { points: pts, cercles: [{ centre: 'O', rayon: 2 }], droites: [['_t2', 'T', { nom: 't' }]], segments: [['O', 'A'], ['O', 'T']], visibles: ['O', 'A', 'T'], etiquettes: ['O', 'A', 'T'], arcs: [['A', 'O', 'T', { texte: deg(x) }], ['O', 'T', 'A', { texte: '?' }]], titre: 'Cercle de centre O et tangente t en A' };
    var v = 90 - x;
    return Q({
      type: p >= 4 ? 'probleme' : 'directe', enonce: '<p>La droite t est tangente en A au cercle de centre O. Le point T est sur t. L\'angle AOT mesure ' + deg(x) + '.</p><p class="petit">La figure n\'est pas en vraie grandeur.</p>', figure: G.dessin(def),
      consigne: 'Quelle est la mesure de l\'angle ATO ? Écris seulement le nombre.', reponse: { type: 'nombre', valeur: v }, suffixe: '°',
      pieges: [{ valeur: 180 - x, message: 'Il manque l\'angle droit en A : une tangente est perpendiculaire au rayon au point de contact.' }, { valeur: x, message: 'Les angles en O et en T ne sont pas égaux : le triangle OAT est rectangle en A.' }],
      indice: 'Une tangente à un cercle est perpendiculaire au rayon au point de contact.',
      etapes: [etape(1, 'La tangente t est perpendiculaire au rayon OA en A : l\'angle OAT est droit.'), etape(2, 'Somme des angles du triangle OAT :', hm('180° – 90° – ' + deg(x) + ' = ' + deg(v)))],
      rubrique: R.tangente, controle: { type: 'tangente', x: x, valeur: v }
    });
  }
  function genThales(alea, p, ctx) {
    var x = mesure(alea, 20, 70, 5); while (x === 45) x = mesure(alea, 20, 70, 5);
    var t = 180 - 2 * x; // M sur le cercle de diamètre AB, angle MAB = x
    var pts = { A: [-2, 0], B: [2, 0], O: [0, 0], M: G.rot([2, 0], 180 - 2 * x) };
    var def = { points: pts, cercles: [{ centre: 'O', rayon: 2 }], segments: [['A', 'B'], ['A', 'M'], ['M', 'B']], visibles: ['A', 'B', 'M', 'O'], etiquettes: ['A', 'B', 'M', 'O'], arcs: [['B', 'A', 'M', { texte: deg(x) }], ['M', 'B', 'A', { texte: '?' }]], titre: 'Triangle inscrit dans un demi-cercle' };
    return Q({
      type: 'probleme', enonce: '<p>[AB] est un diamètre du cercle de centre O, et M est un point du cercle. L\'angle MAB mesure ' + deg(x) + '.</p><p class="petit">La figure n\'est pas en vraie grandeur.</p>', figure: G.dessin(def),
      consigne: 'Quelle est la mesure de l\'angle MBA ? Écris seulement le nombre.', reponse: { type: 'nombre', valeur: 90 - x }, suffixe: '°',
      pieges: [{ valeur: 180 - x, message: 'N\'oublie pas l\'angle en M : il est droit, car M est sur le cercle de diamètre AB.' }, { valeur: x, message: 'Le triangle AMB n\'est pas isocèle en M (sauf si l\'angle vaut 45°).' }, { valeur: (180 - x) / 2, message: 'Le triangle AMB n\'est pas isocèle : il est rectangle en M.' }],
      indice: 'Si M est sur le cercle de diamètre AB (et différent de A et B), alors l\'angle AMB est droit.',
      etapes: [etape(1, 'M est sur le cercle de diamètre AB : le triangle AMB est rectangle en M (cercle de Thalès).'), etape(2, 'Somme des angles du triangle AMB :', hm('180° – 90° – ' + deg(x) + ' = ' + deg(90 - x)))],
      rubrique: R.thales, controle: { type: 'thales', x: x, valeur: 90 - x }
    });
  }

  var VF_ANGLES11 = [
    { p: 1, a: 'Deux angles supplémentaires ont une somme de 90°.', vrai: false, raison: 'des angles supplémentaires ont une somme de 180° ; 90°, ce sont les complémentaires.', autre: 'leur somme vaut 360°.', pourquoiAutre: 'leur somme vaut 180°.', contre: 'par exemple 40° et 50°.', pourquoiContre: '40° et 50° sont complémentaires, pas supplémentaires.', fausseRaison: 'ils sont toujours égaux.', pourquoiFausse: '50° et 130° sont supplémentaires.', r: R.supplementaires },
    { p: 2, a: 'Deux angles opposés par le sommet sont isométriques.', vrai: true, raison: 'c\'est une propriété des angles opposés par le sommet.', autre: 'ils sont adjacents.', pourquoiAutre: 'des angles opposés n\'ont pas de côté commun : ils ne sont pas adjacents.', contre: 'ils sont supplémentaires.', pourquoiContre: 'ce sont les angles adjacents formés par deux droites qui sont supplémentaires.', fausseRaison: 'leur somme vaut toujours 90°.', pourquoiFausse: 'leur somme peut valoir n\'importe quoi entre 0° et 360°.', r: R.opposes },
    { p: 3, a: 'Deux angles correspondants sont toujours isométriques.', vrai: false, raison: 'ils sont isométriques seulement si les deux droites coupées par la sécante sont parallèles.', autre: 'ils ont le même sommet.', pourquoiAutre: 'des angles correspondants ont des sommets différents.', contre: 'ils sont placés de la même façon, donc ils sont égaux.', pourquoiContre: 'si les droites ne sont pas parallèles, ils n\'ont pas la même mesure.', fausseRaison: 'ils sont toujours supplémentaires.', pourquoiFausse: 'ce n\'est pas vrai non plus.', r: R.correspondants },
    { p: 3, a: 'Deux angles complémentaires peuvent être tous les deux obtus.', vrai: false, raison: 'leur somme vaut 90° : chacun mesure moins de 90°.', autre: 'leur somme vaut 180°.', pourquoiAutre: 'c\'est la somme de deux angles supplémentaires.', contre: 'par exemple 100° et 80°.', pourquoiContre: '100° + 80° = 180° : ces angles sont supplémentaires, pas complémentaires.', fausseRaison: 'ils sont toujours droits.', pourquoiFausse: 'deux angles droits font 180°.', r: R.complementaires },
    { p: 4, a: 'Un angle inscrit dans un cercle vaut toujours la moitié de l\'angle au centre qui intercepte le même arc.', vrai: true, raison: 'c\'est la propriété de l\'angle inscrit.', autre: 'il est égal à l\'angle au centre.', pourquoiAutre: 'il en vaut la moitié.', contre: 'il vaut le double de l\'angle au centre.', pourquoiContre: 'c\'est l\'angle au centre qui vaut le double.', fausseRaison: 'un angle inscrit mesure toujours 90°.', pourquoiFausse: 'seulement s\'il intercepte un demi-cercle.', r: R.angleInscrit },
    { p: 4, a: 'Une tangente à un cercle est perpendiculaire au rayon au point de contact.', vrai: true, raison: 'c\'est une propriété de la tangente.', autre: 'elle passe par le centre du cercle.', pourquoiAutre: 'une tangente touche le cercle en un seul point et ne passe pas par le centre.', contre: 'elle coupe le cercle en deux points.', pourquoiContre: 'une tangente touche le cercle en un seul point.', fausseRaison: 'elle est parallèle au rayon.', pourquoiFausse: 'elle lui est perpendiculaire.', r: R.tangente }
  ];
  var VF_ANGLES11_N2 = [
    { p: 4, a: 'Si deux droites parallèles sont coupées par une sécante, les angles alternes-internes sont isométriques.', vrai: true, raison: 'c\'est une propriété des droites parallèles (aide-mémoire).', autre: 'ils ont le même sommet.', pourquoiAutre: 'ils ont des sommets différents.', contre: 'ils sont supplémentaires.', pourquoiContre: 'ils sont isométriques ; ce sont les angles intérieurs du même côté de la sécante qui sont supplémentaires.', fausseRaison: 'ils sont à l\'extérieur des droites.', pourquoiFausse: 'ce sont les alternes-externes qui sont à l\'extérieur.', r: R.alternesInternes },
    { p: 5, a: 'Si M est un point du cercle de diamètre AB, différent de A et de B, alors le triangle AMB est rectangle en M.', vrai: true, raison: 'c\'est la propriété du cercle de Thalès.', autre: 'le triangle AMB est isocèle.', pourquoiAutre: 'il ne l\'est que si M est au milieu de l\'arc.', contre: 'l\'angle droit est en O.', pourquoiContre: 'l\'angle droit est en M ; O est le milieu de AB.', fausseRaison: 'l\'angle en M vaut 180°.', pourquoiFausse: 'un angle de triangle ne peut pas valoir 180°.', r: R.thales }
  ];

  /* =====================================================================
   * Objectifs de 10e et de 11e
   * ===================================================================== */
  var objectifs = [
    { id: 'A10-polygones', module: 'A', annee: 10, theme: 'Polygones réguliers', niveaux: [1, 2], titre: 'Polygones réguliers : nom, angle au centre, angle intérieur (N2 : heptagone)',
      modeles: [
        { nom: 'Nommer un polygone régulier', type: 'directe', pMax: 3, gen: genPolyNom(10) },
        { nom: 'Angle au centre et angle intérieur', type: 'directe', pMin: 2, gen: genPolyAngles(10) },
        { nom: 'Vrai ou faux sur les polygones réguliers', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_POLY, a, p, c, 'polygones'); } }] },
    { id: 'A10-axes', module: 'A', annee: 10, theme: 'Symétries', niveaux: [1, 2], titre: 'Axes de symétrie des triangles, quadrilatères et polygones réguliers',
      modeles: [{ nom: 'Nombre d\'axes de symétrie', type: 'directe', gen: genAxes }] },
    { id: 'A10-quadri', module: 'A', annee: 10, theme: 'Quadrilatères', niveaux: [1, 2], titre: 'Tous les quadrilatères particuliers (trapèzes, parallélogrammes, rhomboïdes), propriétés et diagonales',
      modeles: [
        { nom: 'Nommer un quadrilatère codé', type: 'directe', gen: X.genNommerFigure(X.Q_10, false) },
        { nom: 'Quadrilatère décrit en mots', type: 'directe', pMin: 2, gen: X.genDecrire(false, true) },
        { nom: 'Cocher les propriétés', type: 'choix', pMin: 2, gen: X.genProprietes(true) },
        { nom: 'Vrai ou faux sur les quadrilatères', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_QUADRI10, a, p, c, 'quadrilateres10'); } }] },
    { id: 'A10-raisonner', module: 'A', annee: 10, theme: 'Raisonnement', niveaux: [1, 2], titre: 'Croquis codé, dessin et raisonnement ; contre-exemple',
      modeles: [
        { nom: 'Vrai ou faux : croquis et preuve', type: 'vraifaux', gen: function (a, p, c) { return genVF(VF_CROQUIS, a, p, c, 'croquis'); } },
        { nom: 'Choisir un contre-exemple', type: 'vraifaux', pMin: 3, gen: genContreExemple }] },
    { id: 'A10-sans-rapporteur', module: 'A', annee: 10, theme: 'Constructions', niveaux: [2], titre: 'Construire des angles sans rapporteur (60°, 90°, 30°, 45°…)',
      modeles: [
        { nom: 'Quelle méthode ?', type: 'directe', gen: genSansRapporteur },
        { nom: 'Ordre des étapes (angle de 60°)', type: 'ordre', pMax: 4, gen: genOrdre60 }] },

    { id: 'A11-polygones', module: 'A', annee: 11, theme: 'Polygones', niveaux: [1, 2], titre: 'Polygones réguliers et somme des angles d\'un polygone (N2 : ennéagone, hendécagone)',
      modeles: [
        { nom: 'Nommer un polygone régulier', type: 'directe', pMax: 2, gen: genPolyNom(11) },
        { nom: 'Angle au centre et angle intérieur', type: 'directe', pMin: 2, gen: genPolyAngles(11) },
        { nom: 'Somme des angles d\'un polygone', type: 'directe', gen: genSommePolygone }] },
    { id: 'A11-angles', module: 'A', annee: 11, theme: 'Angles', niveaux: [1, 2], titre: 'Angles adjacents, complémentaires, supplémentaires, opposés, correspondants (N2 : alternes-internes et alternes-externes)',
      modeles: [
        { nom: 'Nommer deux angles', type: 'directe', gen: genNomPaire },
        { nom: 'Calculer un angle', type: 'directe', gen: genCalculPaire },
        { nom: 'Si… alors… : quelle propriété ?', type: 'choix', pMin: 3, gen: genSiAlors },
        { nom: 'Vrai ou faux sur les angles', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_ANGLES11.concat(n2(c) ? VF_ANGLES11_N2 : []), a, p, c, 'angles11'); } }] },
    { id: 'A11-cercle', module: 'A', annee: 11, theme: 'Cercle', niveaux: [1, 2], titre: 'Angle au centre et angle inscrit ; tangente à un cercle',
      modeles: [
        { nom: 'Angle inscrit et angle au centre', type: 'directe', gen: genInscrit },
        { nom: 'Tangente et rayon', type: 'directe', pMin: 3, gen: genTangente }] },
    { id: 'A11-thales', module: 'A', annee: 11, theme: 'Cercle', niveaux: [2], titre: 'Cercle de Thalès d\'un segment',
      modeles: [{ nom: 'Triangle dans un demi-cercle', type: 'probleme', gen: genThales }] }
  ];

  return { objectifs: objectifs, relation: relation, mesurePos: mesurePos };
});
