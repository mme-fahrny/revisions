/*
 * geometrie/js/catalogue.js — catalogue des objectifs et création des séries
 * -------------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : objet global « Geo ». Node : require.
 *
 *   Geo.MODULES                          sous-thèmes ; « pret: false » = en préparation
 *                                            paliers = description des 5 paliers, montrée à l'élève
 *   Geo.palier(d, niveau)                difficulté choisie (1 à 4) -> palier de calibrage (1 à 5)
 *        Niveau 1 : D1 à D4 = paliers 1 à 4. Niveau 2 : D1 à D4 = paliers 2 à 5.
 *        Le palier 1 n'existe donc qu'au niveau 1, et le palier 5 qu'au niveau 2.
 *   Geo.objectifsPour(module, profil)    objectifs disponibles, jamais au-delà de
 *        l'année et du niveau : statut 'courant', 'revision' ou 'plusLoin'
 *        (facultatif, non compté dans le bilan : champ plusLoin = niveaux concernés)
 *   Geo.creerSerie(options)              10 questions
 *
 * Pour ajouter un module : écrire js/module-x.js (même forme que module-a.js : { objectifs }),
 * l'ajouter dans la fabrique ci-dessous, dans index.html et apercu.html, puis passer « pret » à true.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique(require('./outils.js'), [require('./module-a.js'), require('./module-a2.js'), require('./module-b.js'), require('./module-c.js')]);
  } else {
    racine.Geo = fabrique(racine.GeoOutils, [racine.GeoModuleA, racine.GeoModuleA2, racine.GeoModuleB, racine.GeoModuleC]);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, fichiers) {
  'use strict';

  var MODULES = [
    { id: 'A', titre: 'Figures planes', description: 'Droites, angles, cercle, triangles, quadrilatères, polygones, droites remarquables, constructions. Les calculs d\'angles sont dans l\'appli « Surfaces, solides et mesures ».', debut: 9, pret: true,
      paliers: ['Figure codée dans sa position habituelle, une seule propriété.', 'Figure tournée, deux propriétés, « un carré est aussi un losange ».', 'Figure décrite en mots, cas moins habituels (hauteur extérieure, mesures proches de 90°).', 'Trois propriétés à combiner, contre-exemple, étape fausse d\'une construction.', 'Raisonnements en plusieurs étapes, lieux géométriques combinés, erreur à repérer.'] },
    { id: 'B', titre: 'Solides', description: 'Perspective cavalière, vues, repérage dans l\'espace, développements du pavé et du prisme. Noms des solides, développements du cube, aires et volumes : dans l\'appli « Surfaces, solides et mesures ».', debut: 9, pret: true,
      paliers: ['Cube vu de face, fuyantes vers la droite ; petit assemblage de cubes.', 'Pavé droit, fuyantes à droite ou à gauche, inclinaison de 30° ou 45° ; arête mal dessinée.', 'Solide vu par-dessous, vue de droite, développement à reconstituer, réduction d\'un tiers.', 'Prisme droit, assemblages plus grands, problèmes de développement.', 'Prisme droit vu sous tous les angles, cônes et pyramides à distinguer, repérage sur toutes les faces.'] },
    { id: 'C', titre: 'Transformations', description: 'Translations, symétries axiales et centrales, rotations (isométries), homothéties. Révision : ce thème n\'est pas évalué.', debut: 9, pret: true,
      paliers: ['Translation ou symétrie axiale, axe horizontal ou vertical.', 'Symétrie centrale et rotation d\'un quart de tour, sans éléments dessinés.', 'Axes obliques ; vecteur, axe et centre dessinés : choisir la bonne transformation ; rapports négatifs.', 'Deux isométries à la suite, propriétés conservées (directions, sens des vecteurs).', 'Toutes les transformations mêlées, rapports 0,5 et –0,5, pièges sur le sens de rotation.'] }
  ];

  /* Objectifs de géométrie traités dans l'appli « Surfaces, solides et mesures » (mesures/) : affichés sur l'accueil. */
  var AILLEURS = [
    'Calculs d\'angles : somme des angles du triangle et du quadrilatère, angle manquant grâce aux propriétés d\'une figure.',
    'Angles opposés par le sommet, correspondants, alternes-internes et alternes-externes, complémentaires et supplémentaires (11e).',
    'Somme des angles d\'un polygone, polygones réguliers, angle inscrit et angle au centre, cercle de Thalès (11e).',
    'Thalès, triangles semblables, longueurs et aires calculées avec le rapport d\'homothétie.',
    'Solides : noms, faces, arêtes et sommets, développements du cube, aires et volumes.'
  ];

  var objectifs = [];
  fichiers.forEach(function (f) { objectifs = objectifs.concat(f.objectifs); });
  var parId = {};
  objectifs.forEach(function (o) {
    if (parId[o.id]) throw new Error('Objectif en double : ' + o.id);
    parId[o.id] = o;
  });

  var TYPES = {
    directe: 'Application directe',
    vraifaux: 'Vrai ou faux',
    erreur: 'Repère l\'erreur',
    probleme: 'Problème',
    visuel: 'Outil visuel',
    choix: 'Choix',
    ordre: 'Remettre dans l\'ordre'
  };

  /* Répartition visée dans une série de 10 : surtout de l'application directe, puis des problèmes. */
  var POIDS = { directe: 4, probleme: 2, vraifaux: 2, erreur: 1, visuel: 1, choix: 1, ordre: 1 };

  function difficulte(d) {
    return Math.max(1, Math.min(4, Number(d) || 1));
  }
  function palier(d, niveau) {
    return difficulte(d) + (Number(niveau) === 2 ? 1 : 0);
  }

  /** Objectifs disponibles : jamais au-delà de l'année et du niveau choisis. */
  function objectifsPour(module, profil) {
    return objectifs.filter(function (o) {
      return (!module || o.module === module) && o.annee <= profil.annee && o.niveaux.indexOf(profil.niveau) >= 0;
    }).map(function (o) {
      var plusLoin = (o.plusLoin || []).indexOf(profil.niveau) >= 0;
      return {
    AILLEURS: AILLEURS, objectif: o, statut: plusLoin ? 'plusLoin' : (o.annee === profil.annee ? 'courant' : 'revision') };
    });
  }

  function selectionParDefaut(module, profil) {
    var dispo = objectifsPour(module, profil);
    var courants = dispo.filter(function (d) { return d.statut === 'courant'; });
    var revision = dispo.filter(function (d) { return d.statut === 'revision'; });
    return (courants.length ? courants : revision).map(function (d) { return d.objectif.id; });
  }

  /** Modèles proposés à un palier. */
  function modelesDe(o, p) {
    return o.modeles.filter(function (m) { return (!m.pMin || p >= m.pMin) && (!m.pMax || p <= m.pMax); });
  }

  /** Complète la question d'un modèle précis (aperçu, tests, séries). */
  function creerDepuis(o, modele, alea, d, ctx) {
    var niveau = ctx && ctx.niveau || o.niveaux[0], p = palier(d, niveau);
    var c2 = { annee: ctx && ctx.annee || o.annee, niveau: niveau, objectifAnnee: o.annee };
    var q, essais = 0;
    // jamais un exemple de référence de l'enseignante (non public)
    do { q = modele.gen(alea, p, c2); essais++; } while (O.ressembleReference(q) && essais < 50);
    q.objectif = o.id;
    q.objectifTitre = o.titre;
    q.module = o.module;
    q.difficulte = difficulte(d);
    q.palier = p;
    q.modele = modele.nom;
    q.typeTexte = TYPES[q.type] || '';
    return q;
  }

  /** Une question de l'objectif o, à la difficulté d (1 à 4). ctx : { annee, niveau }. */
  function creerQuestion(o, alea, d, ctx, typesUtilises) {
    var modeles = modelesDe(o, palier(d, ctx && ctx.niveau || o.niveaux[0]));
    typesUtilises = typesUtilises || {};
    var charge = function (m) { return ((typesUtilises[m.type] || 0) + 0.5) / POIDS[m.type]; };
    var min = Math.min.apply(null, modeles.map(charge));
    var modele = alea.choix(modeles.filter(function (m) { return charge(m) === min; }));
    typesUtilises[modele.type] = (typesUtilises[modele.type] || 0) + 1;
    return creerDepuis(o, modele, alea, d, ctx);
  }

  /**
   * Série de questions.
   * options : { module, profil: { annee, niveau }, difficulte: 1-4, objectifs: [ids] (facultatif),
   *             graine (facultatif), nombre: 10 }
   */
  function cle(q) { return q.enonce + '|' + (q.figure || '') + '|' + q.consigne + '|' + (q.choix || []).map(function (c) { return c.h; }).sort().join('|'); }

  function creerSerie(options) {
    var profil = options.profil;
    var p = difficulte(options.difficulte);
    var dispo = objectifsPour(options.module, profil);
    var ids = options.objectifs && options.objectifs.length ? options.objectifs : selectionParDefaut(options.module, profil);
    var choisis = dispo.filter(function (d) { return ids.indexOf(d.objectif.id) >= 0; });
    if (!choisis.length) throw new Error('Aucun objectif disponible.');
    var alea = new O.Maths.Alea(options.graine);
    var n = options.nombre || 10;
    var ordre = [];
    while (ordre.length < n) ordre = ordre.concat(alea.melanger(choisis));
    ordre = ordre.slice(0, n);
    var typesUtilises = {}, vus = {};
    var ctx = { annee: profil.annee, niveau: profil.niveau };
    return ordre.map(function (d, i) {
      var q, essais = 0;
      do {
        var copie = Object.assign({}, typesUtilises);
        q = creerQuestion(d.objectif, alea, p, ctx, copie);
        essais++;
      } while (vus[cle(q)] && essais < 30); // pas deux fois la même question
      typesUtilises = copie;
      vus[cle(q)] = true;
      q.statut = d.statut;
      q.compte = d.statut !== 'plusLoin';
      q.numero = i + 1;
      return q;
    });
  }

  return {
    MODULES: MODULES, AILLEURS: AILLEURS,
    TYPES: TYPES,
    objectifs: objectifs,
    parId: parId,
    difficulte: difficulte,
    palier: palier,
    modelesDe: modelesDe,
    creerDepuis: creerDepuis,
    objectifsPour: objectifsPour,
    selectionParDefaut: selectionParDefaut,
    creerQuestion: creerQuestion,
    creerSerie: creerSerie,
    Outils: O,
    ModuleA: fichiers[0],
    ModuleA2: fichiers[1]
  };
});
