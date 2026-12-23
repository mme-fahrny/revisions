/*
 * geometrie/js/outils.js — outils communs de l'appli « Géométrie »
 * ------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : objet global « GeoOutils ». Node : require.
 * Dépend de assets/maths.js.
 *
 * Une question :
 *   { type, enonce (HTML), figure (SVG en texte, facultatif), consigne (HTML), indice (HTML),
 *     reponse: { type: 'nombre', valeur, tolerance? }   nombre entier ou décimal (degrés, longueurs, comptes)
 *            | { type: 'choix' }                        une seule bonne réponse parmi choix
 *            | { type: 'multi' }                        cocher toutes les bonnes réponses parmi choix
 *            | { type: 'ordre', ordre: [indices] }      remettre des étapes dans l'ordre
 *     choix: [{ h (HTML), juste, message }]  (choix et multi)
 *     etapesOrdre: [HTML]  (ordre : étapes dans l'ordre affiché ; ordre = indices dans le bon ordre)
 *     suffixe (unité affichée à côté du champ), etapes: [{ titre, texte, calcul }],
 *     verification (HTML), rubrique (rubrique de l'aide-mémoire 2024),
 *     pieges: [{ valeur, message }]   réponses numériques fausses reconnues,
 *     controle (données pour le recalcul indépendant des tests) }
 *   finaliser() ajoute mode, verifier(texte) et exemples().
 * Réponses transmises par l'interface : nombre « 35 » ; choix « 2 » ; multi « 0,3 » ; ordre « 2,0,1,3 ».
 * Les messages de rétroaction sont du texte simple (pas de HTML).
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('../../assets/maths.js'));
  else racine.GeoOutils = fabrique(racine.Maths);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Maths) {
  'use strict';

  var F = Maths.Fraction;
  var NBSP = '\u00a0';

  /* Rubriques de l'aide-mémoire (édition 2024) : intitulés relevés dans sa table des matières. */
  var RUBRIQUES = {
    droite: 'Droite', demiDroite: 'Demi-droite', segment: 'Segment', secantes: 'Droites sécantes',
    perpendiculaires: 'Droites perpendiculaires', paralleles: 'Droites parallèles',
    proprietesDroites: 'Propriétés des droites parallèles et perpendiculaires',
    distancePointDroite: 'Distance d\'un point à une droite', distanceParalleles: 'Distance entre deux droites parallèles',
    mediatrice: 'Médiatrice d\'un segment', cercle: 'Cercle et disque', arc: 'Arc de cercle', tangente: 'Tangente à un cercle',
    angle: 'Angle', rapporteur: 'Mesurer un angle à l\'aide d\'un rapporteur', classementAngles: 'Classement des angles',
    adjacents: 'Angles adjacents', complementaires: 'Angles complémentaires', supplementaires: 'Angles supplémentaires',
    bissectrice: 'Bissectrice d\'un angle', opposes: 'Angles opposés par le sommet', correspondants: 'Angles correspondants',
    alternesInternes: 'Angles alternes-internes', alternesExternes: 'Angles alternes-externes',
    angleCentre: 'Angle au centre d\'un cercle', angleInscrit: 'Angle inscrit dans un cercle', thales: 'Cercle de Thalès d\'un segment',
    figure: 'Figure plane', polygone: 'Polygone', polygoneRegulier: 'Polygone régulier',
    triangle: 'Triangle', trianglesParticuliers: 'Triangles particuliers', classementTriangles: 'Classement des triangles',
    sommeTriangle: 'Somme des angles d\'un triangle', circonscrit: 'Cercle circonscrit à un triangle et médiatrices',
    inscrit: 'Cercle inscrit dans un triangle et bissectrices', hauteurs: 'Hauteurs d\'un triangle et orthocentre',
    medianes: 'Médianes et centre de gravité', quadrilatere: 'Quadrilatère', quadrilateresParticuliers: 'Quadrilatères particuliers',
    classementQuadrilateres: 'Classement des quadrilatères', siAlors: 'Si… alors…', contreExemple: 'Contre-exemple',
    perspective: 'La perspective cavalière', developpement: 'Le développement', vues: 'Représentations d\'un solide',
    isometrie: 'Isométrie', translation: 'Translation', symetrieAxiale: 'Symétrie axiale', symetrieCentrale: 'Symétrie centrale',
    rotation: 'Rotation', homothetie: 'Homothétie'
  };

  var PRENOMS = ['Léa', 'Noah', 'Elif', 'Luca', 'Amélie', 'Yanis', 'Sara', 'Mattia', 'Inès',
    'Gabriel', 'Aline', 'Kevin', 'Zoé', 'Nathan', 'Maëlle', 'Dario', 'Chloé', 'Arben',
    'Lou', 'Timéo', 'Jade', 'Ilyas', 'Emma', 'Loris'];
  /** « de Léa », « d'Inès ». */
  function de(nom) { return /^[AEIOUYÉÈaeiouéè]/.test(nom) ? 'd\'' + nom : 'de ' + nom; }

  function val(x) { return F.depuis(x); }
  /** Nombre -> texte (virgule, apostrophe des milliers). */
  function tn(x) { var f = val(x); return f.estDecimale() ? Maths.formaterNombre(f) : Maths.formaterFraction(f); }
  function echapper(t) { return Maths.html.echapper(t); }
  function hm(t) { return '<span class="maths">' + echapper(t) + '</span>'; }
  /** « 35° » */
  function deg(x) { return tn(x) + '°'; }
  function etape(n, texte, calcul) { return { titre: 'ÉTAPE ' + n, texte: texte, calcul: calcul || '' }; }
  /** Première lettre en majuscule. */
  function maj(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* =====================================================================
   * Vérification
   * ===================================================================== */
  function illisible(m) { return { juste: false, statut: 'illisible', message: m }; }
  function faux(m) { return { juste: false, statut: 'faux', message: m }; }
  function juste(m) { return { juste: true, statut: 'juste', message: m || '' }; }
  function nettoyer(t) { return String(t === undefined || t === null ? '' : t).trim(); }

  function lireNombre(texte) {
    var arbre = Maths.analyser(texte);
    if (Maths.lettres(arbre).length) throw new Maths.ErreurSaisie('Écris seulement un nombre.', 0);
    return Maths.evaluer(arbre);
  }
  /** Retire l'unité recopiée par l'élève (« 35° », « 4 cm »). */
  function sansUnite(texte, unite) {
    texte = texte.replace(/\s*°\s*$/, '');
    if (unite && unite !== '°' && texte.slice(-unite.length) === unite && /[\d)\s]$/.test(texte.slice(0, -unite.length))) return texte.slice(0, -unite.length).trim();
    return texte;
  }
  function lecture(fn) {
    try { return { v: fn() }; } catch (e) {
      if (e instanceof Maths.ErreurSaisie) return { erreur: illisible(e.message) };
      if (e instanceof Maths.ErreurCalcul) return { erreur: illisible('Ce calcul est impossible. Vérifie ta saisie.') };
      throw e;
    }
  }

  function verifierNombre(q, brut) {
    var texte = sansUnite(nettoyer(brut), q.suffixe);
    if (texte === '') return illisible('Écris ta réponse dans le champ.');
    var l = lecture(function () { return lireNombre(texte); });
    if (l.erreur) return l.erreur;
    var att = val(q.reponse.valeur), v = l.v, tol = q.reponse.tolerance || 0;
    if (Math.abs(v.valeur() - att.valeur()) <= tol + 1e-9) return juste(tol && !v.egal(att) ? 'La mesure exacte est ' + tn(att) + (q.suffixe || '') + ' ; ta lecture est assez précise.' : '');
    for (var i = 0; i < q.pieges.length; i++) if (Math.abs(v.valeur() - val(q.pieges[i].valeur).valeur()) <= tol + 1e-9) return faux(q.pieges[i].message);
    return faux(q.reponse.messageFaux || 'Ce n\'est pas le bon résultat.');
  }

  function verifierChoix(q, brut) {
    var i = parseInt(nettoyer(brut), 10);
    if (!(i >= 0 && i < q.choix.length)) return illisible('Choisis une réponse.');
    var c = q.choix[i];
    return c.juste ? juste(c.message) : faux(c.message);
  }

  /** Cocher toutes les bonnes réponses : le message vise la première erreur. */
  function verifierMulti(q, brut) {
    var t = nettoyer(brut);
    var coches = t === '' ? [] : t.split(',').map(function (x) { return parseInt(x, 10); });
    if (!coches.length) return illisible('Coche au moins une case.');
    var fauxCoche = coches.filter(function (i) { return !q.choix[i].juste; });
    var oublis = q.choix.map(function (c, i) { return c.juste && coches.indexOf(i) < 0 ? i : -1; }).filter(function (i) { return i >= 0; });
    if (!fauxCoche.length && !oublis.length) return juste();
    if (fauxCoche.length) return faux(q.choix[fauxCoche[0]].message || 'Une case cochée ne convient pas.');
    return faux('Il manque ' + (oublis.length > 1 ? oublis.length + ' propriétés justes' : 'une propriété juste') + ' : ' + (q.choix[oublis[0]].message || 'relis chaque proposition.'));
  }

  /** Remettre des étapes dans l'ordre : on nomme la première étape mal placée. */
  function verifierOrdre(q, brut) {
    var t = nettoyer(brut);
    var o = t === '' ? [] : t.split(',').map(function (x) { return parseInt(x, 10); });
    var att = q.reponse.ordre;
    if (o.length !== att.length) return illisible('Range toutes les étapes.');
    var equivalents = q.reponse.equivalents || [];
    if (o.join(',') === att.join(',') || equivalents.some(function (e) { return e.join(',') === o.join(','); })) return juste();
    for (var k = 0; k < o.length; k++) {
      if (o[k] !== att[k]) {
        var msg = (q.reponse.messages || {})[o[k]];
        return faux('L\'étape ' + (k + 1) + ' n\'est pas à sa place' + (msg ? ' : ' + msg : '.'));
      }
    }
    return faux('L\'ordre n\'est pas le bon.');
  }

  function verifier(q, texte) {
    switch (q.reponse.type) {
      case 'nombre': return verifierNombre(q, texte);
      case 'choix': return verifierChoix(q, texte);
      case 'multi': return verifierMulti(q, texte);
      case 'ordre': return verifierOrdre(q, texte);
    }
    throw new Error('Type de réponse inconnu : ' + q.reponse.type);
  }

  /** Réponses justes et fausses (tests et aperçu). */
  function exemples(q) {
    var j = [], f = [];
    if (q.reponse.type === 'nombre') {
      var v = val(q.reponse.valeur), tol = q.reponse.tolerance || 0;
      j.push(tn(v));
      if (q.suffixe) j.push(tn(v) + (q.suffixe === '°' ? '°' : ' ' + q.suffixe));
      q.pieges.forEach(function (p) { f.push(tn(p.valeur)); });
      f.push(tn(v.plus(tol + 10)), tn(v.plus(tol + 1)));
    } else if (q.reponse.type === 'choix') {
      q.choix.forEach(function (c, i) { (c.juste ? j : f).push(String(i)); });
    } else if (q.reponse.type === 'multi') {
      var bons = [], mauvais = [];
      q.choix.forEach(function (c, i) { (c.juste ? bons : mauvais).push(i); });
      j.push(bons.join(','));
      if (mauvais.length) f.push(bons.concat([mauvais[0]]).sort().join(','));
      if (bons.length > 1) f.push(bons.slice(1).join(','));
      else if (mauvais.length) f.push(String(mauvais[0]));
    } else {
      var o = q.reponse.ordre;
      j.push(o.join(','));
      f.push(o.slice().reverse().join(','));
      var e = o.slice(); var x = e[0]; e[0] = e[1]; e[1] = x; f.push(e.join(','));
    }
    return { justes: j, faux: f };
  }

  var CLAVIER = ['7', '8', '9', 'effacer', '4', '5', '6', ',', '1', '2', '3', '0', 'valider'];

  function finaliser(q) {
    q.pieges = q.pieges || [];
    q.mode = q.reponse.type === 'nombre' ? 'nombre' : q.reponse.type;
    if (q.reponse.type === 'nombre') {
      var tol = q.reponse.tolerance || 0;
      // un piège égal à la bonne réponse (à la tolérance près), ou deux pièges égaux, ne servent jamais
      q.pieges = q.pieges.filter(function (p, i, t) {
        return Math.abs(val(p.valeur).valeur() - val(q.reponse.valeur).valeur()) > tol + 1e-9 &&
          !t.slice(0, i).some(function (o) { return val(o.valeur).egal(val(p.valeur)); });
      });
      q.attenduHtml = hm(tn(q.reponse.valeur) + (q.suffixe ? (q.suffixe === '°' ? '°' : NBSP + q.suffixe) : ''));
    }
    if (q.reponse.type === 'multi') q.attenduHtml = q.choix.filter(function (c) { return c.juste; }).map(function (c) { return c.h; }).join(' ; ');
    if (q.reponse.type === 'ordre') q.attenduHtml = q.reponse.ordre.map(function (i, k) { return (k + 1) + '. ' + q.etapesOrdre[i]; }).join('<br>');
    q.clavier = q.clavier || CLAVIER;
    q.etapes = q.etapes || [];
    if (q.etapes.length === 1) q.etapes[0].titre = '';
    q.verifier = function (t) { return verifier(q, t); };
    q.exemples = function () { return exemples(q); };
    return q;
  }

  /* =====================================================================
   * Constructeurs de questions fréquentes
   * ===================================================================== */
  /** Choix mélangés : bonne = { h, message }, autres = [{ h, message }]. */
  function choixMelanges(alea, bonne, autres) {
    var c = [{ h: bonne.h, juste: true, message: bonne.message || '' }].concat(autres.map(function (a) { return { h: a.h, juste: false, message: a.message }; }));
    return alea.melanger(c);
  }

  /**
   * Vrai ou faux avec justification : 4 choix (2 « Vrai, car … », 2 « Faux, car … »).
   * d : { vrai, raison (la bonne justification), fausseRaison (justification du verdict faux, fausse),
   *       contre (contre-exemple ou raison du verdict opposé, fausse quand vrai), autre (raison fausse du bon verdict) }
   * Seule la paire verdict juste + raison juste est correcte.
   */
  function choixVraiFaux(alea, d) {
    var bonV = d.vrai ? 'Vrai' : 'Faux', mauvV = d.vrai ? 'Faux' : 'Vrai';
    return alea.melanger([
      { h: '<b>' + bonV + '</b>, car ' + d.raison, juste: true, message: d.messageJuste || '' },
      { h: '<b>' + bonV + '</b>, car ' + d.autre, juste: false, message: 'Le verdict est juste, mais pas la justification : ' + d.pourquoiAutre },
      { h: '<b>' + mauvV + '</b>, car ' + d.contre, juste: false, message: d.pourquoiContre },
      { h: '<b>' + mauvV + '</b>, car ' + d.fausseRaison, juste: false, message: d.pourquoiFausse }
    ]);
  }

  /* =====================================================================
   * Exemples de référence de l'enseignante (exercices cités dans les objectifs) :
   * ils ne sont jamais reproduits ; seule leur empreinte est gardée, pour les
   * exclure du tirage. Les questions générées ici ne recopient aucun énoncé.
   * ===================================================================== */
  function empreinte(texte) {
    var h = 2166136261;
    for (var i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }
  // triangles des exercices de construction du livre de 9e (noms et deux premières longueurs)
  var EMPREINTES = ['7f6094b1', '8ba2720a'];
  function ressembleReference(q) {
    var c = q.controle || {};
    return (c.empreintes || []).some(function (t) { return EMPREINTES.indexOf(empreinte(t)) >= 0; });
  }

  return {
    Maths: Maths, F: F, NBSP: NBSP, RUBRIQUES: RUBRIQUES, PRENOMS: PRENOMS, de: de,
    val: val, tn: tn, hm: hm, deg: deg, echapper: echapper, etape: etape, maj: maj,
    finaliser: finaliser, verifier: verifier, choixMelanges: choixMelanges, choixVraiFaux: choixVraiFaux,
    empreinte: empreinte, ressembleReference: ressembleReference
  };
});
