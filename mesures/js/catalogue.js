/*
 * mesures/js/catalogue.js — catalogue des objectifs et création des séries
 * -------------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : objet global « Mesures ». Node : require.
 *
 *   Mesures.MODULES                          sous-thèmes ; « pret: false » = en préparation
 *                                            paliers = description des 5 paliers, montrée à l'élève
 *   Mesures.palier(d, niveau)                difficulté choisie (1 à 4) -> palier de calibrage (1 à 5)
 *        Niveau 1 : D1 à D4 = paliers 1 à 4. Niveau 2 : D1 à D4 = paliers 2 à 5.
 *        Le palier 1 n'existe donc qu'au niveau 1, et le palier 5 qu'au niveau 2.
 *   Mesures.objectifsPour(module, profil)    objectifs disponibles, jamais au-delà de
 *        l'année et du niveau : statut 'courant', 'revision' ou 'plusLoin'
 *        (facultatif, non compté dans le bilan : champ plusLoin = niveaux concernés)
 *   Mesures.creerSerie(options)              10 questions
 *
 * Pour ajouter un module : écrire js/module-x.js (même forme que module-a.js : { objectifs }),
 * l'ajouter dans la fabrique ci-dessous, dans index.html et apercu.html, puis passer « pret » à true.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique(require('./outils.js'), ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(function (x) { return require('./module-' + x + '.js'); }));
  } else {
    racine.Mesures = fabrique(racine.MesuresOutils, ['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(function (x) { return racine['MesuresModule' + x]; }));
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, fichiers) {
  'use strict';

  var MODULES = [
    { id: 'A', titre: 'Unités et conversions', description: 'Longueurs, aires, volumes, capacités, masses, temps, durées et horaires.', debut: 9, pret: true,
      paliers: ['Unités voisines, une seule conversion.', 'Unités plus éloignées, nombres décimaux, h et min.', 'Ares et hectares, volumes et capacités, heures décimales.', 'Sommes dans des unités différentes, durées avec pause, problèmes à deux étapes.', 'Trois unités à la fois, mesures à ranger, données superflues, problèmes à plusieurs étapes.'] },
    { id: 'B', titre: 'Lignes et surfaces', description: 'Périmètres et aires des figures planes, disque, arcs et secteurs.', debut: 9, pret: true,
      paliers: ['Une formule, dimensions données, figure affichée ; en 10e, disque avec le rayon.', 'Un nombre décimal, une longueur en trop, un diamètre au lieu du rayon.', 'Figure composée simple ou grandeur manquante ; en 10e, arc et secteur.', 'Problèmes en contexte, unités à convertir, figures composées.', 'Consigne peu guidée, grandeur intermédiaire à trouver, comparaisons et maximum.'] },
    { id: 'C', titre: 'Triangle rectangle', description: 'Théorème de Pythagore, réciproque et problèmes.', debut: 10, pret: true,
      paliers: ['Hypoténuse à calculer, longueurs entières ; relation à reconnaître.', 'Côté de l\'angle droit, ou hypoténuse à arrondir.', 'Réciproque, diagonale d\'un rectangle, hauteur d\'un triangle isocèle.', 'Losange, trapèze, situations de la vie courante.', 'Deux triangles à la suite ; en 11e, longueurs dans l\'espace et valeurs exactes.'] },
    { id: 'D', titre: 'Solides', description: 'Volumes et aires des solides, développements.', debut: 9, pret: true,
      paliers: ['Une formule, dimensions entières ; en 10e et 11e, aire de la base ou rayon donné.', 'Aire totale, une unité différente, un diamètre au lieu du rayon, aire de la base à calculer.', 'Dimension manquante, litres, solide composé ou aire d\'un cylindre.', 'Problèmes de la vie courante, théorème de Pythagore dans un solide, deux solides assemblés.', 'Trois unités mélangées, solides creux ou tronqués, rayon à trouver à partir du volume.'] },
    { id: 'E', titre: 'Thalès et figures semblables', description: 'Rapports égaux, calculs de longueurs, problèmes.', debut: 11, pret: true,
      paliers: ['Rapports égaux, une longueur à calculer, nombres entiers.', 'Côté du grand triangle, nombres décimaux ; rapport d\'agrandissement.', 'Une partie de côté à calculer d\'abord, réduction d\'une aire.', 'Deux étapes, triangles croisés, hauteur ou largeur inaccessible.', 'Plusieurs longueurs manquantes, problème à partir d\'une aire.'] },
    { id: 'F', titre: 'Angles', description: 'Triangles, quadrilatères, polygones, angles et parallèles.', debut: 9, pret: true,
      paliers: ['Une propriété, un angle à calculer.', 'Triangle rectangle ou isocèle, angles et parallèles.', 'Quadrilatère, polygone, deux propriétés à enchaîner.', 'Figures composées, propriété à reconnaître soi-même.', 'Mise en équation, tracé à ajouter, plusieurs étapes.'] },
    { id: 'G', titre: 'Vitesse, débit, masse volumique', description: 'Grandeurs composées et changements d\'unités.', debut: 11, pret: true,
      paliers: ['Une division ou une multiplication, unités déjà accordées.', 'Durées en minutes ou en secondes, grandeur manquante.', 'Conversions entre unités composées : km/h et m/s, l/min et m³/h, g/cm³ et kg/m³.', 'Volume à calculer d\'abord, vitesse moyenne sur deux parties.', 'Aller et retour, croisement, deux débits, cylindre ou mélange.'] }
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
    choix: 'Choix'
  };

  /* Répartition visée dans une série de 10 : surtout de l'application directe, puis des problèmes. */
  var POIDS = { directe: 4, probleme: 2, vraifaux: 2, erreur: 1, visuel: 1, choix: 1 };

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
      return { objectif: o, statut: plusLoin ? 'plusLoin' : (o.annee === profil.annee ? 'courant' : 'revision') };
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
      } while (vus[q.enonce] && essais < 20); // pas deux fois le même énoncé
      typesUtilises = copie;
      vus[q.enonce] = true;
      q.statut = d.statut;
      q.compte = d.statut !== 'plusLoin';
      q.numero = i + 1;
      return q;
    });
  }

  return {
    MODULES: MODULES,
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
    ModuleA: fichiers[0]
  };
});
