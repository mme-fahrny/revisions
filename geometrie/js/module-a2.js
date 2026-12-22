/*
 * geometrie/js/module-a2.js — Module A : figures planes, objectifs de 10e et de 11e
 * ----------------------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoModuleA2 ». Node : require.
 * Même forme que module-a.js (générateurs (alea, p, ctx), p = palier de 1 à 5).
 * Les calculs d'angles (paires d'angles, polygones, angle inscrit, cercle de Thalès) sont dans
 * l'appli mesures/ (module F) : ici, seulement les noms, les symétries, la tangente et les constructions.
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

  function genPolyNom(annee) {
    return function (alea, p, ctx) {
      var liste = cotesPossibles(ctx, annee).filter(function (n) { return n >= 5; });
      var n = alea.choix(liste);
      var f = Fo.polygoneRegulier(n, alea, { tourner: p >= 2 });
      var def = { points: f.points, polygones: [f.noms], segments: f.codage.segments, arcs: f.codage.arcs, etiquettes: [], titre: 'Polygone régulier' };
      var noms = liste.filter(function (k) { return k !== n; });
      var autres = alea.melanger(noms).slice(0, 3).map(function (k) { return { h: O.maj(Fo.POLYGONES[k]) + ' régulier', message: 'Un ' + Fo.POLYGONES[k] + ' a ' + k + ' côtés. Compte les côtés de la figure.' }; });
      return Q({
        type: 'directe', enonce: '<p>Ce polygone est régulier.</p>', figure: G.dessin(def),
        consigne: 'Comment s\'appelle ce polygone ?', reponse: { type: 'choix' },
        choix: O.choixMelanges(alea, { h: O.maj(Fo.POLYGONES[n]) + ' régulier' }, autres),
        indice: 'Compte les côtés, en marquant celui par lequel tu commences.',
        etapes: [etape(1, 'Le polygone a ' + n + ' côtés : c\'est un ' + Fo.POLYGONES[n] + ' régulier.')],
        rubrique: R.polygoneRegulier, controle: { type: 'polyNom', n: n }
      });
    };
  }

  var VF_POLY = [
    { p: 2, a: 'Un triangle équilatéral est un polygone régulier.', vrai: true, raison: 'ses trois côtés ont la même longueur et ses trois angles la même mesure.', autre: 'il a trois côtés.', pourquoiAutre: 'tout triangle a trois côtés ; ce qui compte, ce sont les côtés et les angles égaux.', contre: 'un polygone régulier a au moins cinq côtés.', pourquoiContre: 'le triangle équilatéral et le carré sont aussi des polygones réguliers.', fausseRaison: 'ses angles sont droits.', pourquoiFausse: 'ses angles mesurent 60°.', r: R.polygoneRegulier },
    { p: 2, a: 'Un losange est un polygone régulier.', vrai: false, raison: 'ses côtés ont la même longueur, mais ses angles n\'ont pas tous la même mesure (sauf si c\'est un carré).', autre: 'un losange n\'a pas ses côtés de même longueur.', pourquoiAutre: 'un losange a quatre côtés de même longueur.', contre: 'ses quatre côtés ont la même longueur.', pourquoiContre: 'il faut aussi que tous les angles aient la même mesure.', fausseRaison: 'un losange a cinq côtés.', pourquoiFausse: 'un losange a quatre côtés.', r: R.polygoneRegulier },
    { p: 3, a: 'Un rectangle est un polygone régulier.', vrai: false, raison: 'ses angles sont égaux, mais ses côtés n\'ont pas tous la même longueur (sauf si c\'est un carré).', autre: 'un rectangle n\'a pas d\'angle droit.', pourquoiAutre: 'il en a quatre.', contre: 'ses quatre angles sont droits.', pourquoiContre: 'il faut aussi que tous les côtés aient la même longueur.', fausseRaison: 'un polygone régulier n\'a jamais d\'angle droit.', pourquoiFausse: 'le carré est régulier et a quatre angles droits.', r: R.polygoneRegulier },
    { p: 3, a: 'Un polygone régulier à 8 côtés a 8 axes de symétrie.', vrai: true, raison: 'un polygone régulier a autant d\'axes de symétrie que de côtés.', autre: 'il en a 4, la moitié de ses côtés.', pourquoiAutre: 'il en a autant que de côtés : 8.', contre: 'il a 4 axes, comme le carré.', pourquoiContre: 'le carré a 4 côtés et 4 axes ; l\'octogone régulier a 8 côtés et 8 axes.', fausseRaison: 'il n\'en a aucun.', pourquoiFausse: 'tout polygone régulier a des axes de symétrie.', r: R.polygoneRegulier },
    { p: 4, a: 'Un pentagone régulier a un centre de symétrie.', vrai: false, raison: 'en le faisant tourner d\'un demi-tour autour de son centre, un sommet arrive en face d\'un côté : la figure ne se superpose pas à elle-même.', autre: 'il n\'a pas de centre.', pourquoiAutre: 'il a un centre (celui de son cercle circonscrit), mais ce n\'est pas un centre de symétrie.', contre: 'tout polygone régulier a un centre de symétrie.', pourquoiContre: 'seuls ceux qui ont un nombre pair de côtés en ont un.', fausseRaison: 'il n\'a aucun axe de symétrie.', pourquoiFausse: 'il a 5 axes de symétrie.', r: R.polygoneRegulier },
    { p: 5, a: 'Un hexagone régulier a un centre de symétrie.', vrai: true, raison: 'il a un nombre pair de côtés : chaque sommet a un sommet opposé, et un demi-tour autour du centre superpose la figure à elle-même.', autre: 'il a 6 côtés de même longueur.', pourquoiAutre: 'cela ne suffit pas : le pentagone régulier a aussi des côtés égaux et n\'a pas de centre de symétrie.', contre: 'un polygone régulier a seulement des axes de symétrie.', pourquoiContre: 'ceux qui ont un nombre pair de côtés ont aussi un centre de symétrie.', fausseRaison: 'il a 3 axes de symétrie.', pourquoiFausse: 'il en a 6, autant que de côtés.', r: R.polygoneRegulier }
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
    if (type === 'cerfVolant' || type === 'ferDeLance') pieges.push({ valeur: 2, message: 'Il n\'y a qu\'un axe de symétrie : la droite qui passe par les deux sommets où se rencontrent les côtés de même longueur. Plie mentalement la figure selon d\'autres droites (l\'autre diagonale, les médiatrices des côtés…) : les deux moitiés ne se superposent pas.' });
    if (type === 'trapezeIsocele') pieges.push({ valeur: 2, message: 'Il n\'y a qu\'un axe : la médiatrice des côtés parallèles. Plie mentalement la figure selon d\'autres droites (diagonales, médiatrice des deux autres côtés) : les moitiés ne se superposent pas.' });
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
  // Méthodes complètes, à partir de rien, avec une règle non graduée et un compas.
  var SANS_RAP = {
    60: 'construire un triangle équilatéral et prendre un de ses angles',
    90: 'construire la médiatrice d\'un segment (ou une perpendiculaire à une droite)',
    30: 'construire un triangle équilatéral, puis la bissectrice d\'un de ses angles',
    45: 'construire une perpendiculaire à une droite, puis la bissectrice d\'un des angles droits obtenus',
    120: 'construire un triangle équilatéral, prolonger un de ses côtés, puis prendre l\'angle voisin d\'un angle du triangle',
    135: 'construire une perpendiculaire à une droite, tracer la bissectrice d\'un des angles droits, puis prendre l\'angle formé par cette bissectrice et l\'autre moitié de la droite',
    150: 'construire un triangle équilatéral, tracer la bissectrice d\'un de ses angles, prolonger le côté coupé en deux, puis prendre l\'angle voisin',
    15: 'construire un triangle équilatéral, tracer la bissectrice d\'un de ses angles, puis la bissectrice d\'une des moitiés'
  };
  var CALCUL_SANS_RAP = { 60: 'Les angles d\'un triangle équilatéral mesurent 60°.', 90: 'Une médiatrice (ou une perpendiculaire) forme un angle droit : 90°.', 30: '60° : 2 = 30°', 45: '90° : 2 = 45°', 120: '180° – 60° = 120°', 135: '90° + 45° = 135° (ou 180° – 45°)', 150: '180° – 30° = 150°', 15: '60° : 2 : 2 = 15°' };
  function genSansRapporteur(alea, p, ctx) {
    if (p >= 4 && alea.suivant() < 0.5) return genBissectricesSuccessives(alea, p, ctx);
    var liste = p <= 2 ? [60, 90, 30, 45] : [30, 45, 120, 135, 150, 15];
    var a = alea.choix(liste);
    var autres = Object.keys(SANS_RAP).map(Number).filter(function (k) { return k !== a && SANS_RAP[k] !== SANS_RAP[a]; });
    autres = alea.melanger(autres).slice(0, 3).map(function (k) { return { h: O.maj(SANS_RAP[k]) + '.', message: 'Cette méthode donne un angle de ' + deg(k) + '.' }; });
    return Q({
      type: 'directe', enonce: '<p>On veut construire un angle de ' + deg(a) + ' avec une règle non graduée et un compas, sans rapporteur.</p><p class="petit">Il existe souvent plusieurs méthodes ; une seule des propositions ci-dessous donne un angle de ' + deg(a) + '.</p>',
      consigne: 'Quelle méthode convient ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: O.maj(SANS_RAP[a]) + '.' }, autres),
      indice: 'Au compas, on sait construire 60° (triangle équilatéral) et 90° (perpendiculaire). La bissectrice partage un angle en deux ; deux angles qui se complètent sur une droite font 180°.',
      etapes: [etape(1, a === 60 || a === 90 ? CALCUL_SANS_RAP[a] : 'Avec cette méthode :', a === 60 || a === 90 ? '' : hm(CALCUL_SANS_RAP[a])), etape(2, 'D\'autres méthodes peuvent aussi convenir : l\'important est de partir d\'angles que l\'on sait construire au compas (60° et 90°), puis de les partager en deux ou de les compléter.')],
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
  /** Angle de 45° : perpendiculaire, puis bissectrice de l'angle droit (N2, D3+). */
  function genOrdre45(alea, p, ctx) {
    var t = [
      'Tracer une droite d et placer un point O sur d.',
      'Tracer un arc de cercle de centre O qui coupe d en A et en B.',
      'Tracer deux arcs de même rayon (plus grand que OA), de centres A et B ; ils se coupent en C.',
      'Tracer la demi-droite OC : elle est perpendiculaire à d.',
      'Tracer un arc de cercle de centre O, de rayon OA, qui coupe la demi-droite OC en D.',
      'Tracer deux arcs de même rayon, de centres A et D ; ils se coupent en E.',
      'Tracer la demi-droite OE : l\'angle AOE mesure 45°.'
    ];
    var aff = X.melangerEtapes(alea, 7), ordre = [0, 1, 2, 3, 4, 5, 6].map(function (k) { return aff.indexOf(k); });
    var pourquoi = ['on commence par la droite et le point O.', 'les points A et B s\'obtiennent avec un arc de centre O sur la droite.', 'les arcs de centres A et B se tracent quand A et B sont placés.', 'la perpendiculaire OC se trace quand C est placé.', 'le point D est sur la demi-droite OC : elle doit déjà être tracée.', 'les arcs de centres A et D se tracent quand D est placé.', 'la bissectrice OE se trace en dernier, quand E est placé.'];
    var msgs = {}; pourquoi.forEach(function (m, k) { msgs[aff.indexOf(k)] = m; });
    return Q({
      type: 'ordre', enonce: '<p>On veut construire un angle de 45° avec une règle non graduée et un compas : d\'abord un angle droit, puis sa bissectrice.</p>',
      consigne: 'Remets les étapes dans l\'ordre.', reponse: { type: 'ordre', ordre: ordre, messages: msgs },
      etapesOrdre: aff.map(function (k) { return O.echapper(t[k]); }),
      indice: 'Il faut d\'abord l\'angle droit (la perpendiculaire OC), puis sa bissectrice.',
      etapes: [etape(1, 'Étapes 1 à 4 : la perpendiculaire à d en O, donc un angle droit AOC.'), etape(2, 'Étapes 5 à 7 : la bissectrice de l\'angle droit, qui le partage en deux angles de 45°.')],
      rubrique: R.bissectrice, controle: { type: 'ordre', modele: '45' }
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
   * 11e – Tangente à un cercle (les calculs d'angles de 11e sont dans mesures/, module F)
   * ===================================================================== */
  function genTangente(alea, p, ctx) {
    var x = mesure(alea, 25, 70, 5);
    var pts = { O: [0, 0], A: [2, 0], T: [2, 2 * Math.tan(x * Math.PI / 180) > 3.5 ? 3.5 : 2 * Math.tan((90 - x) * Math.PI / 180) > 3.5 ? 3.5 : 2 * Math.tan((90 - x) * Math.PI / 180)], _t2: [2, -1.5] };
    pts.T = [2, 2 * Math.tan(x * Math.PI / 180)];
    if (pts.T[1] > 4) pts.T[1] = 4;
    var def = { points: pts, cercles: [{ centre: 'O', rayon: 2 }], droites: [['_t2', 'T', { nom: 't', nomDebut: true }]], segments: [['O', 'A'], ['O', 'T']], visibles: ['O', 'A', 'T'], etiquettes: ['O', 'A', 'T'], arcs: [['A', 'O', 'T', { texte: deg(x) }], ['O', 'T', 'A', { texte: '?' }]], titre: 'Cercle de centre O et tangente t en A' };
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
  /* =====================================================================
   * Objectifs de 10e et de 11e
   * ===================================================================== */
  var objectifs = [
    { id: 'A10-polygones', module: 'A', annee: 10, theme: 'Polygones réguliers', niveaux: [1, 2], titre: 'Polygones réguliers : nom et propriétés (N2 : heptagone)',
      modeles: [
        { nom: 'Nommer un polygone régulier', type: 'directe', gen: genPolyNom(10) },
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
        { nom: 'Ordre des étapes (angle de 60°)', type: 'ordre', pMax: 4, gen: genOrdre60 },
        { nom: 'Ordre des étapes (angle de 45°)', type: 'ordre', pMin: 4, gen: genOrdre45 }] },

    // Calculs d'angles de 11e (paires d'angles, polygones, angle inscrit, cercle de Thalès) :
    // dans l'appli « Surfaces, solides et mesures » (mesures/, module F).
    { id: 'A11-tangente', module: 'A', annee: 11, theme: 'Cercle', niveaux: [1, 2], titre: 'Tangente à un cercle',
      modeles: [{ nom: 'Tangente et rayon', type: 'directe', gen: genTangente }] }
  ];

  return { objectifs: objectifs };
});
