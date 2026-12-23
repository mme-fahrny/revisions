/*
 * geometrie/js/module-c.js — Module C : transformations du plan
 * -------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoModuleC ». Node : require.
 * Même forme que module-a.js : générateurs (alea, p, ctx), p = palier de 1 à 5.
 *
 * Pas de feuille d'objectifs : le thème arrive en fin d'année et n'est pas évalué. Les objectifs
 * suivent les livres (9e et 10e : isométries ; 11e : homothéties) et l'aide-mémoire (définitions,
 * propriétés conservées, sens de rotation : angle positif = sens inverse des aiguilles d'une montre).
 * Communs aux deux niveaux. Le calcul de longueurs et d'aires avec le rapport d'homothétie est
 * dans l'appli « Surfaces, solides et mesures ».
 *
 * Tout se passe sur un quadrillage (coordonnées entières) : une construction ne se fait pas à l'écran,
 * on la remplace par « quel point est l'image ? » et « quelle transformation ? ».
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./figures.js'), require('./module-a.js'));
  else racine.GeoModuleC = fabrique(racine.GeoOutils, racine.GeoFigures, racine.GeoModuleA);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G, A) {
  'use strict';

  var R = O.RUBRIQUES, etape = O.etape;
  var X = A.aides, Q = X.Q, genVF = X.genVF;
  var L = 10, H = 8; // quadrillage de 0 à L et de 0 à H

  /* =====================================================================
   * Transformations (sur des points [x, y])
   * t = { type: 'translation', v: [a, b] } | { type: 'axiale', axe: { sorte: 'v'|'h'|'d1'|'d2', c } }
   *   | { type: 'centrale', o: [x, y] } | { type: 'rotation', o, angle: 90 | -90 } | { type: 'homothetie', o, k }
   * Axes : v → x = c ; h → y = c ; d1 → y = x + c ; d2 → y = –x + c.
   * ===================================================================== */
  function image(t, p) {
    var x = p[0], y = p[1];
    switch (t.type) {
      case 'translation': return [x + t.v[0], y + t.v[1]];
      case 'axiale':
        var c = t.axe.c;
        return t.axe.sorte === 'v' ? [2 * c - x, y] : t.axe.sorte === 'h' ? [x, 2 * c - y] : t.axe.sorte === 'd1' ? [y - c, x + c] : [c - y, c - x];
      case 'centrale': return [2 * t.o[0] - x, 2 * t.o[1] - y];
      case 'rotation':
        var dx = x - t.o[0], dy = y - t.o[1];
        return t.angle === 90 ? [t.o[0] - dy, t.o[1] + dx] : [t.o[0] + dy, t.o[1] - dx];
      case 'homothetie': return [t.o[0] + t.k * (x - t.o[0]), t.o[1] + t.k * (y - t.o[1])];
    }
    throw new Error('transformation inconnue');
  }
  function imageFig(t, f) { return f.map(function (p) { return image(t, p); }); }
  function dedans(f) { return f.every(function (p) { return p[0] >= 0 && p[0] <= L && p[1] >= 0 && p[1] <= H && Math.round(p[0]) === p[0] && Math.round(p[1]) === p[1]; }); }
  function cle(f) { return f.map(function (p) { return p[0] + ',' + p[1]; }).sort().join(' '); }
  function memeFigure(f, g) { return cle(f) === cle(g); }
  function memePoint(a, b) { return a[0] === b[0] && a[1] === b[1]; }

  /* Figures sans symétrie (sinon deux transformations différentes donneraient la même image). */
  var MODELES = [
    [[0, 0], [3, 0], [0, 2]],
    [[0, 0], [2, 0], [3, 2], [1, 3]],
    [[0, 0], [1, 0], [1, 2], [2, 2], [2, 3], [0, 3]],
    [[0, 0], [3, 0], [3, 1], [1, 1], [1, 2], [0, 2]],
    [[0, 0], [2, 0], [2, 1], [1, 3]],
    [[0, 0], [3, 1], [1, 2]]
  ];
  function figureAuHasard(alea) {
    var m = alea.choix(MODELES), q = alea.entier(0, 3), miroir = alea.suivant() < 0.5;
    var f = m.map(function (p) {
      var x = p[0], y = p[1];
      if (miroir) x = -x;
      for (var i = 0; i < q; i++) { var t = x; x = -y; y = t; }
      return [x, y];
    });
    var mx = Math.min.apply(null, f.map(function (p) { return p[0]; })), my = Math.min.apply(null, f.map(function (p) { return p[1]; }));
    return f.map(function (p) { return [p[0] - mx, p[1] - my]; });
  }
  function placer(f, dx, dy) { return f.map(function (p) { return [p[0] + dx, p[1] + dy]; }); }
  function boite(f) {
    var xs = f.map(function (p) { return p[0]; }), ys = f.map(function (p) { return p[1]; });
    return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
  }
  function separees(f, g) { var a = boite(f), b = boite(g); return a[2] < b[0] || b[2] < a[0] || a[3] < b[1] || b[3] < a[1]; }

  /* ---------- tirage d'une transformation ---------- */
  var NOMS_FAMILLE = { translation: 'Une translation', axiale: 'Une symétrie axiale', centrale: 'Une symétrie centrale', rotation: 'Une rotation d\'un quart de tour' };
  function tirer(alea, type, p) {
    switch (type) {
      case 'translation':
        var v; do { v = [alea.entier(-5, 5), alea.entier(-4, 4)]; } while (Math.abs(v[0]) + Math.abs(v[1]) < 3 || (p <= 1 && v[0] * v[1] !== 0 && alea.suivant() < 0.6));
        return { type: 'translation', v: v };
      case 'axiale':
        var sorte = p <= 2 ? alea.choix(['v', 'h']) : alea.choix(['v', 'h', 'd1', 'd2']);
        return { type: 'axiale', axe: { sorte: sorte, c: sorte === 'v' ? alea.entier(3, 7) : sorte === 'h' ? alea.entier(3, 5) : sorte === 'd1' ? alea.entier(-3, 3) : alea.entier(7, 11) } };
      case 'centrale': return { type: 'centrale', o: [alea.entier(3, 7), alea.entier(3, 5)] };
      case 'rotation': return { type: 'rotation', o: [alea.entier(3, 7), alea.entier(3, 5)], angle: alea.choix([90, -90]) };
    }
  }
  /** Une figure f et son image, toutes deux dans le quadrillage et séparées. */
  function figureEtImage(alea, t) {
    for (var e = 0; e < 300; e++) {
      var f = placer(figureAuHasard(alea), alea.entier(0, L - 3), alea.entier(0, H - 3));
      var g = imageFig(t, f);
      if (dedans(f) && dedans(g) && separees(f, g) && (!t.o || (separees([t.o], f) && separees([t.o], g)))) return { f: f, g: g };
    }
    return null;
  }

  /* ---------- dessin ---------- */
  function grille() {
    return { points: { _coin0: [0, 0], _coin1: [L, H] }, grille: [L, H], segments: [], polygones: [], droites: [], visibles: [], etiquettes: [], textes: [], largeur: 340, hauteur: 280 };
  }
  function centre(f) { return [f.reduce(function (s, p) { return s + p[0]; }, 0) / f.length, f.reduce(function (s, p) { return s + p[1]; }, 0) / f.length]; }
  function ajouterFigure(def, f, nom, classe) {
    var noms = f.map(function (p, i) { var n = '_' + nom + i; def.points[n] = p; return n; });
    def.polygones.push({ sommets: noms, classe: classe });
    var c = centre(f);
    def.textes.push({ x: c[0], y: c[1] - 0.15, t: nom === 'f' ? 'f' : 'f′' });
  }
  /** Éléments de la transformation : axe d, centre O, vecteur v. */
  /** Bouts de l'axe sur le bord du quadrillage. */
  function boutsAxe(a) {
    if (a.sorte === 'v') return [[a.c, 0], [a.c, H]];
    if (a.sorte === 'h') return [[0, a.c], [L, a.c]];
    var pts = [], pente = a.sorte === 'd1' ? 1 : -1;
    [0, L].forEach(function (x) { var y = pente * x + a.c; if (y >= 0 && y <= H) pts.push([x, y]); });
    [0, H].forEach(function (y) { var x = (y - a.c) / pente; if (x > 0 && x < L) pts.push([x, y]); });
    pts.sort(function (u, v) { return u[0] - v[0]; });
    return [pts[0], pts[pts.length - 1]];
  }
  function ajouterElements(def, t, nomAxe, eviter) {
    if (t.type === 'axiale') {
      var b = boutsAxe(t.axe), n = nomAxe || 'd';
      def.points['_' + n + '1'] = b[0]; def.points['_' + n + '2'] = b[1];
      def.segments.push(['_' + n + '1', '_' + n + '2', { classe: 'fig-axe' }]);
      var fin = b[1][1] >= b[0][1] ? b[1] : b[0]; // nom près du bout le plus haut
      def.textes.push({ x: fin[0] + (fin[0] >= L ? -0.4 : 0.4), y: fin[1] - 0.6, t: n });
    }
    if (t.type === 'centrale' || t.type === 'rotation' || t.type === 'homothetie') {
      def.points.O = t.o; def.visibles.push('O'); def.etiquettes.push('O');
    }
    if (t.type === 'translation') {
      // vecteur placé loin des figures (eviter : liste de figures), sinon dans un coin
      var x0 = t.v[0] >= 0 ? 0 : -t.v[0], y0 = t.v[1] >= 0 ? 0 : -t.v[1];
      if (eviter) {
        var places = [];
        for (var xx = 0; xx <= L; xx++) for (var yy = 0; yy <= H; yy++) {
          var seg = [[xx, yy], [xx + t.v[0], yy + t.v[1]]];
          if (dedans(seg) && eviter.every(function (f) { return separees(seg, f); })) places.push([xx, yy]);
        }
        if (places.length) { x0 = places[0][0]; y0 = places[0][1]; }
      }
      def.points._v1 = [x0, y0]; def.points._v2 = [x0 + t.v[0], y0 + t.v[1]];
      def.segments.push(['_v1', '_v2', { fleche: true, classe: 'fig-vecteur' }]);
      def.textes.push({ x: x0 + t.v[0] / 2 + 0.35, y: y0 + t.v[1] / 2 + 0.35, t: 'v' });
    }
  }
  function texteTransfo(t, nomAxe) {
    switch (t.type) {
      case 'translation': return 'la translation de vecteur v';
      case 'axiale': return 'la symétrie d\'axe ' + (nomAxe || 'd');
      case 'centrale': return 'la symétrie de centre O';
      case 'rotation': return 'la rotation de centre O et d\'angle ' + (t.angle > 0 ? '+90°' : '–90°');
      case 'homothetie': return 'l\'homothétie de centre O et de rapport ' + O.tn(t.k).replace('-', '–');
    }
  }
  var SENS = { 90: 'dans le sens inverse des aiguilles d\'une montre', '-90': 'dans le sens des aiguilles d\'une montre' };

  /* =====================================================================
   * 9e : reconnaître l'isométrie qui transforme f en f′
   * ===================================================================== */
  var MESSAGES_FAMILLE = {
    translation: 'Avec une translation, la figure glisse sans tourner ni se retourner : f′ aurait la même position que f.',
    axiale: 'Avec une symétrie axiale, la figure se retourne comme dans un miroir : l\'ordre des sommets changerait de sens.',
    centrale: 'Avec une symétrie centrale, la figure fait un demi-tour : elle serait « tête en bas ».',
    rotation: 'Avec un quart de tour, les côtés horizontaux deviendraient verticaux.'
  };
  function nomComplet(t) { return O.maj(texteTransfo(t)); }
  function genReconnaitre(alea, p, ctx) {
    var types = p <= 1 ? ['translation', 'axiale'] : ['translation', 'axiale', 'centrale', 'rotation'];
    var t, fg, type;
    do { type = alea.choix(types); t = tirer(alea, type, p); fg = figureEtImage(alea, t); } while (!fg);
    var def = grille();
    ajouterFigure(def, fg.f, 'f', ''); ajouterFigure(def, fg.g, 'g', 'fig-image');
    var details = p >= 3, choix, cand = null;
    if (!details) {
      choix = O.choixMelanges(alea, { h: NOMS_FAMILLE[type] }, Object.keys(NOMS_FAMILLE).filter(function (k) { return k !== type; }).map(function (k) {
        return { h: NOMS_FAMILLE[k], message: MESSAGES_FAMILLE[k] };
      }));
    } else {
      // on dessine un vecteur v, un axe d et un centre O ; une seule de ces transformations envoie f sur f′
      var o = t.o;
      for (var eo = 0; !o && eo < 100; eo++) { var oo = [alea.entier(2, 8), alea.entier(2, 6)]; if (separees([oo], fg.f) && separees([oo], fg.g)) o = oo; }
      if (!o) return genReconnaitre(alea, p, ctx);
      cand = [
        t.type === 'translation' ? t : tirer(alea, 'translation', p),
        t.type === 'axiale' ? t : tirer(alea, 'axiale', p),
        { type: 'centrale', o: o },
        { type: 'rotation', o: o, angle: 90 }, { type: 'rotation', o: o, angle: -90 }
      ];
      if (cand.some(function (c) { return c !== t && c.type === t.type && JSON.stringify(c) === JSON.stringify(t); })) return genReconnaitre(alea, p, ctx);
      if (cand.some(function (c) { return JSON.stringify(c) !== JSON.stringify(t) && memeFigure(imageFig(c, fg.f), fg.g); })) return genReconnaitre(alea, p, ctx);
      ajouterElements(def, cand[0], null, [fg.f, fg.g]); ajouterElements(def, cand[1]); ajouterElements(def, cand[2]);
      var autres = alea.melanger(cand.filter(function (c) { return JSON.stringify(c) !== JSON.stringify(t); })).slice(0, 3);
      choix = O.choixMelanges(alea, { h: nomComplet(t) }, autres.map(function (c) {
        var m = c.type === 'rotation' && t.type === 'rotation' ? 'Regarde le sens : f′ a tourné ' + SENS[t.angle] + '. Un angle positif tourne dans le sens inverse des aiguilles d\'une montre.'
          : c.type === t.type ? 'Ce n\'est pas le bon élément : vérifie avec un sommet de f et son image.' : MESSAGES_FAMILLE[c.type];
        return { h: nomComplet(c), message: m };
      }));
    }
    return Q({
      type: 'directe', enonce: '<p>La figure f′ est l\'image de la figure f par une isométrie.</p>',
      figure: G.dessin(Object.assign(def, { titre: 'Figure f et son image f′ sur un quadrillage' })),
      consigne: 'Quelle transformation fait passer de f à f′ ?', reponse: { type: 'choix' }, choix: choix,
      indice: 'Suis les sommets dans l\'ordre, sur f puis sur f′ : tournent-ils dans le même sens ? f′ a-t-elle tourné ?' + (details ? ' Vérifie ensuite avec un sommet et son image.' : ''),
      etapes: [etape(1, type === 'translation' ? 'f′ a glissé sans tourner ni se retourner : c\'est une translation.' : type === 'axiale' ? 'f′ est retournée comme dans un miroir (les sommets tournent dans l\'autre sens) : c\'est une symétrie axiale.' : type === 'centrale' ? 'f′ a fait un demi-tour : c\'est une symétrie centrale.' : 'f′ a fait un quart de tour ' + SENS[t.angle] + ' : c\'est une rotation d\'angle ' + (t.angle > 0 ? '+90°' : '–90°') + '.')]
        .concat(details ? [etape(2, 'C\'est ' + texteTransfo(t) + '.')] : []),
      rubrique: R[type === 'axiale' ? 'symetrieAxiale' : type === 'centrale' ? 'symetrieCentrale' : type], controle: { type: 'reconnaitre', f: fg.f, g: fg.g, transfo: t, candidats: cand }
    });
  }

  /* =====================================================================
   * 9e : quel point est l'image de A ?   (10e : après deux isométries ; 11e : homothétie)
   * ===================================================================== */
  function pieges(t) {
    function par(u) { return function (A) { return image(u, A); }; }
    switch (t.type) {
      case 'translation': return [{ f: par({ type: 'translation', v: [-t.v[0], -t.v[1]] }), m: 'Tu as suivi le vecteur dans le mauvais sens : il va de son origine vers la pointe de la flèche.' }, { f: par({ type: 'translation', v: [t.v[1], t.v[0]] }), m: 'Tu as échangé les déplacements horizontal et vertical.' }, { f: par({ type: 'translation', v: [t.v[0], 0] }), m: 'Il manque le déplacement vertical.' }, { f: par({ type: 'translation', v: [0, t.v[1]] }), m: 'Il manque le déplacement horizontal.' }];
      case 'axiale':
        var a = t.axe, autre = a.sorte === 'v' ? { sorte: 'h', c: 4 } : a.sorte === 'h' ? { sorte: 'v', c: 5 } : { sorte: a.sorte === 'd1' ? 'd2' : 'd1', c: a.sorte === 'd1' ? 8 : 0 };
        return [{ f: par({ type: 'axiale', axe: autre }), m: 'Ce point serait le symétrique par rapport à une autre droite.' },
          { f: function (A) { var i = image(t, A); return [(A[0] + i[0]) / 2, (A[1] + i[1]) / 2]; }, m: 'Ce point est sur l\'axe : le symétrique est de l\'autre côté, à la même distance que A.' },
          { f: function (A) { var i = image(t, A); return [2 * i[0] - A[0], 2 * i[1] - A[1]]; }, m: 'Le symétrique est à la même distance de l\'axe que A, pas au triple.' }];
      case 'centrale': return [{ f: par({ type: 'axiale', axe: { sorte: 'v', c: t.o[0] } }), m: 'C\'est le symétrique par rapport à la droite verticale qui passe par O, pas par rapport au point O.' }, { f: par({ type: 'axiale', axe: { sorte: 'h', c: t.o[1] } }), m: 'C\'est le symétrique par rapport à la droite horizontale qui passe par O, pas par rapport au point O.' }, { f: par({ type: 'rotation', o: t.o, angle: 90 }), m: 'Ce n\'est qu\'un quart de tour : la symétrie centrale est un demi-tour.' }, { f: par({ type: 'rotation', o: t.o, angle: -90 }), m: 'Ce n\'est qu\'un quart de tour : la symétrie centrale est un demi-tour.' }];
      case 'rotation': return [{ f: par({ type: 'rotation', o: t.o, angle: -t.angle }), m: 'Tu as tourné dans le mauvais sens : ' + (t.angle > 0 ? '+90°, c\'est le sens inverse des aiguilles d\'une montre.' : '–90°, c\'est le sens des aiguilles d\'une montre.') }, { f: par({ type: 'centrale', o: t.o }), m: 'Tu as fait un demi-tour : la rotation est d\'un quart de tour.' }, { f: par({ type: 'axiale', axe: { sorte: 'v', c: t.o[0] } }), m: 'Ce point est le symétrique par rapport à une droite : il faut tourner d\'un quart de tour autour de O.' }];
      case 'homothetie': return [{ f: par({ type: 'homothetie', o: t.o, k: -t.k }), m: t.k > 0 ? 'k est positif : A′ est du même côté de O que A.' : 'k est négatif : A′ est de l\'autre côté de O.' }, { f: par({ type: 'homothetie', o: t.o, k: 1 / t.k }), m: 'Tu as divisé par ' + O.tn(Math.abs(t.k)) + ' au lieu de multiplier : OA′ = ' + O.tn(Math.abs(t.k)) + ' · OA.' }, { f: par({ type: 'homothetie', o: t.o, k: t.k > 0 ? t.k + 1 : t.k - 1 }), m: 'Mesure OA′ à partir de O, pas à partir de A.' }];
    }
  }
  function ok(p) { return p[0] >= 0 && p[0] <= L && p[1] >= 0 && p[1] <= H && Math.round(p[0]) === p[0] && Math.round(p[1]) === p[1]; }

  /** Choix de points sur le quadrillage : bonne réponse + pièges, lettres au hasard. */
  function questionPoint(alea, p, t, enonce, consigne, etapesTexte, rubrique, nomPieges, deux) {
    for (var essai = 0; essai < 300; essai++) {
      var A0 = [alea.entier(1, L - 1), alea.entier(1, H - 1)];
      var bon = deux ? image(deux[1], image(deux[0], A0)) : image(t, A0);
      if (!ok(bon) || memePoint(bon, A0) || (t.o && memePoint(A0, t.o)) || (deux && memePoint(image(deux[0], A0), A0))) continue;
      var cand = (deux ? nomPieges : pieges(t)).map(function (pg) { return { p: pg.f(A0), m: pg.m }; })
        .filter(function (c) { return ok(c.p) && !memePoint(c.p, bon) && !memePoint(c.p, A0) && !(t.o && memePoint(c.p, t.o)); });
      var marques = [A0].concat(t.o ? [t.o] : []).concat([bon]);
      function loin(q) { return marques.every(function (m) { return Math.max(Math.abs(m[0] - q[0]), Math.abs(m[1] - q[1])) >= 2; }); }
      if (Math.max(Math.abs(bon[0] - A0[0]), Math.abs(bon[1] - A0[1])) < 2 || (t.o && Math.max(Math.abs(bon[0] - t.o[0]), Math.abs(bon[1] - t.o[1])) < 1)) continue;
      var vus = {}; cand = cand.filter(function (c) { var k = c.p.join(); if (vus[k] || !loin(c.p)) return false; vus[k] = true; marques.push(c.p); return true; });
      if (cand.length < 1) continue;
      var essaiR = 0;
      while (cand.length < 3) {
        var r = [bon[0] + alea.entier(-2, 2), bon[1] + alea.entier(-2, 2)];
        if (ok(r) && loin(r)) { vus[r.join()] = true; marques.push(r); cand.push({ p: r, m: 'Recompte les carreaux : ce point ne correspond pas à la transformation.' }); }
        if (++essaiR > 200) break;
      }
      if (cand.length < 3) continue;
      cand = cand.slice(0, 3);
      var lettres = alea.melanger(['B', 'C', 'D', 'E']);
      var tous = alea.melanger([{ p: bon, juste: true, m: '' }].concat(cand));
      var def = grille(), eviter = marques.map(function (m) { return [m]; });
      ajouterElements(def, t, null, eviter);
      if (deux) { ajouterElements(def, deux[0], 'd', eviter); }
      def.points.A = A0; def.visibles.push('A'); def.etiquettes.push('A');
      tous.forEach(function (c, i) { c.nom = lettres[i]; def.points[c.nom] = c.p; def.visibles.push(c.nom); def.etiquettes.push(c.nom); });
      def.titre = 'Point A, points ' + lettres.slice().sort().join(', ') + ' sur un quadrillage';
      return Q({
        type: 'directe', enonce: enonce, figure: G.dessin(def), consigne: consigne, reponse: { type: 'choix' },
        choix: tous.slice().sort(function (a, b) { return a.nom < b.nom ? -1 : 1; }).map(function (c) { return { h: 'Le point ' + c.nom, juste: !!c.juste, message: c.m }; }),
        indice: etapesTexte.indice, etapes: [etape(1, etapesTexte.texte)],
        rubrique: rubrique, controle: { type: 'imagePoint', a: A0, transfo: t, deux: deux || null, points: tous.map(function (c) { return { nom: c.nom, p: c.p }; }) }
      });
    }
    return null;
  }
  var INDICES = {
    translation: 'Compte les carreaux du vecteur v (horizontalement, puis verticalement) et fais le même déplacement depuis A.',
    axiale: 'Le symétrique est de l\'autre côté de l\'axe, à la même distance, sur la perpendiculaire à l\'axe qui passe par A.',
    centrale: 'O est le milieu du segment AA′ : va de A à O, puis continue autant de l\'autre côté.',
    rotation: 'OA′ = OA et l\'angle AOA′ mesure 90°. Un angle positif tourne dans le sens inverse des aiguilles d\'une montre.',
    homothetie: 'Les points O, A et A′ sont alignés. Si k > 0, A′ est du même côté que A ; si k < 0, de l\'autre côté. OA′ = |k| · OA.'
  };
  function genImagePoint(alea, p, ctx) {
    var types = p <= 1 ? ['translation', 'axiale'] : p === 2 ? ['translation', 'axiale', 'centrale'] : ['axiale', 'centrale', 'rotation', 'translation'];
    var type = alea.choix(types), t = tirer(alea, type, p);
    return questionPoint(alea, p, t, '<p>On applique ' + texteTransfo(t) + (t.type === 'rotation' ? ' (' + SENS[t.angle] + ')' : '') + ' au point A.</p>',
      'Quel point est l\'image de A ?', { indice: INDICES[type], texte: 'Par ' + texteTransfo(t) + ', ' + INDICES[type].charAt(0).toLowerCase() + INDICES[type].slice(1) }, R[type === 'axiale' ? 'symetrieAxiale' : type === 'centrale' ? 'symetrieCentrale' : type]);
  }

  /* ---------- 10e : deux isométries à la suite ---------- */
  function genDeuxIsometries(alea, p, ctx) {
    var t1 = tirer(alea, 'axiale', 2), t2 = tirer(alea, alea.choix(['translation', 'centrale']), 2);
    if (t2.type === 'centrale') t2.o = [alea.entier(3, 7), alea.entier(2, 6)];
    var pg = [
      { f: function (a) { return image(t1, a); }, m: 'Tu as fait seulement la première transformation.' },
      { f: function (a) { return image(t2, a); }, m: 'Tu as fait seulement la deuxième transformation.' },
      { f: function (a) { return image(t1, image(t2, a)); }, m: 'L\'ordre compte : d\'abord ' + texteTransfo(t1) + ', puis ' + texteTransfo(t2) + '.' }
    ];
    return questionPoint(alea, p, t2, '<p>On applique au point A d\'abord ' + texteTransfo(t1) + ', puis ' + texteTransfo(t2) + ' au point obtenu.</p>',
      'Quel point obtient-on à la fin ?', { indice: 'Fais une transformation après l\'autre : place l\'image intermédiaire de A, puis transforme-la à son tour.', texte: 'D\'abord ' + texteTransfo(t1) + ' (image intermédiaire), puis ' + texteTransfo(t2) + ' appliquée à ce point.' }, R.isometrie, pg, [t1, t2]);
  }

  /* ---------- 11e : homothéties ---------- */
  function rapportAuHasard(alea, p) {
    return p <= 1 ? alea.choix([2, 3]) : p === 2 ? alea.choix([2, 3, 0.5]) : p === 3 ? alea.choix([-1, -2, 2, 0.5]) : alea.choix([-2, -0.5, 3, 0.5, -1]);
  }
  function genImageHomothetie(alea, p, ctx) {
    var k = rapportAuHasard(alea, p), t = { type: 'homothetie', o: [alea.entier(3, 7), alea.entier(2, 6)], k: k };
    return questionPoint(alea, p, t, '<p>On applique ' + texteTransfo(t) + ' au point A.</p>', 'Quel point est l\'image de A ?',
      { indice: INDICES.homothetie, texte: 'O, A et A′ sont alignés ; OA′ = ' + O.tn(Math.abs(k)) + ' · OA, ' + (k > 0 ? 'du même côté de O que A.' : 'de l\'autre côté de O.') }, R.homothetie);
  }
  function genRapport(alea, p, ctx) {
    var k, o, a, img;
    for (;;) {
      k = alea.choix(p <= 1 ? [2, 3] : p === 2 ? [2, 3, 0.5] : [-2, -0.5, 3, 0.5, -3, 2]); o = [alea.entier(3, 7), alea.entier(2, 6)];
      a = [o[0] + alea.entier(-3, 3), o[1] + alea.entier(-2, 2)];
      img = [o[0] + k * (a[0] - o[0]), o[1] + k * (a[1] - o[1])];
      if (!memePoint(a, o) && ok(a) && ok(img) && !memePoint(img, a)) break;
    }
    var def = grille();
    def.points.O = o; def.points.A = a; def.points['A′'] = img; def.visibles.push('O', 'A', 'A′'); def.etiquettes.push('O', 'A', 'A′');
    def.titre = 'Points O, A et A′ sur un quadrillage';
    var t = function (x) { return O.tn(x).replace('-', '–'); };
    var vus = {}; vus[t(k)] = true;
    var autres = [{ v: -k, m: k > 0 ? 'A et A′ sont du même côté de O : k est positif.' : 'A et A′ sont de part et d\'autre de O : k est négatif.' }, { v: Math.abs(k) === 3 ? 2 * k : 1 / k, m: Math.abs(k) === 3 ? 'Compte les carreaux de O à A′, en partant bien de O.' : 'k compare OA′ à OA, et pas l\'inverse : OA′ = k · OA.' }, { v: Math.abs(k) === 3 ? -2 * k : -1 / k, m: 'k compare OA′ à OA, et pas l\'inverse ; regarde aussi de quel côté de O est A′.' }, { v: k + (k > 0 ? 1 : -1), m: 'Compte les carreaux de O à A′, pas de A à A′.' }]
      .filter(function (x) { var s = t(x.v); if (vus[s]) return false; vus[s] = true; return true; }).slice(0, 3);
    return Q({
      type: 'directe', enonce: '<p>Le point A′ est l\'image du point A par une homothétie de centre O.</p>', figure: G.dessin(def),
      consigne: 'Quel est le rapport k de cette homothétie ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: 'k = ' + t(k) }, autres.map(function (x) { return { h: 'k = ' + t(x.v), message: x.m }; })),
      indice: 'Compare OA′ et OA en comptant les carreaux depuis O, puis regarde si A′ est du même côté de O que A.',
      etapes: [etape(1, 'OA′ = ' + O.tn(Math.abs(k)) + ' · OA et A′ est ' + (k > 0 ? 'du même côté de O que A : k est positif.' : 'de l\'autre côté de O : k est négatif.'), O.hm('k = ' + t(k)))],
      rubrique: R.homothetie, controle: { type: 'rapport', o: o, a: a, img: img, k: k }
    });
  }

  /* =====================================================================
   * 10e : propriétés conservées (tableau de l'aide-mémoire)
   * ===================================================================== */
  var PROPRIETES = ['les longueurs', 'la mesure des angles', 'le parallélisme', 'l\'orientation', 'les directions', 'le sens des vecteurs'];
  var CONSERVE = { // index des propriétés conservées
    translation: [0, 1, 2, 3, 4, 5], axiale: [0, 1, 2], centrale: [0, 1, 2, 3, 4], rotation: [0, 1, 2, 3]
  };
  var NOMS_T = { translation: 'une translation', axiale: 'une symétrie axiale', centrale: 'une symétrie centrale', rotation: 'une rotation de 90°' };
  var POURQUOI = {
    3: { axiale: 'une symétrie axiale retourne la figure, comme un miroir : l\'ordre des sommets change de sens.' },
    4: { axiale: 'l\'image d\'une droite n\'est en général pas parallèle à cette droite.', rotation: 'après un quart de tour, une droite horizontale devient verticale.' },
    5: { axiale: 'le vecteur image n\'a en général ni la même direction ni le même sens.', centrale: 'après un demi-tour, chaque vecteur a la même direction mais le sens contraire.', rotation: 'après un quart de tour, les vecteurs changent de direction.' }
  };
  function genProprietes(alea, p, ctx) {
    var type = alea.choix(p <= 2 ? ['axiale', 'centrale', 'rotation'] : ['axiale', 'centrale', 'rotation', 'translation']);
    var ordre = alea.melanger([0, 1, 2, 3, 4, 5]).slice(0, p <= 1 ? 4 : 6);
    if (ordre.every(function (i) { return CONSERVE[type].indexOf(i) >= 0; }) && type !== 'translation') ordre[0] = [3, 4, 5].filter(function (i) { return CONSERVE[type].indexOf(i) < 0 && ordre.indexOf(i) < 0; })[0];
    return Q({
      type: 'choix', enonce: '<p>On transforme une figure par ' + NOMS_T[type] + '.</p>',
      consigne: 'Coche <b>tout</b> ce que ' + NOMS_T[type] + ' conserve.', reponse: { type: 'multi' },
      choix: ordre.map(function (i) {
        var j = CONSERVE[type].indexOf(i) >= 0;
        return { h: O.maj(PROPRIETES[i]), juste: j, message: j ? O.maj(NOMS_T[type]) + ' conserve ' + PROPRIETES[i] + '.' : O.maj(NOMS_T[type]) + ' ne conserve pas ' + PROPRIETES[i] + ' : ' + ((POURQUOI[i] || {})[type] || 'vérifie dans l\'aide-mémoire.') };
      }),
      indice: 'Toute isométrie conserve les longueurs, les angles et le parallélisme. Pour le reste, imagine la figure qui glisse, se retourne ou tourne.',
      etapes: [etape(1, O.maj(NOMS_T[type]) + ' conserve : ' + CONSERVE[type].map(function (i) { return PROPRIETES[i]; }).join(', ') + '.')],
      rubrique: R.isometrie, controle: { type: 'conserve', transfo: type, montrees: ordre }
    });
  }

  /* ---------- vrai ou faux ---------- */
  var VF_ISO = [
    { p: 1, a: 'Une translation fait glisser une figure sans la faire tourner.', vrai: true, raison: 'chaque point se déplace selon le même vecteur : même direction, même sens, même longueur.', autre: 'elle retourne la figure comme un miroir.', pourquoiAutre: 'c\'est la symétrie axiale qui retourne la figure.', contre: 'la figure tourne d\'un quart de tour.', pourquoiContre: 'c\'est une rotation qui fait tourner la figure.', fausseRaison: 'les points se déplacent dans des directions différentes.', pourquoiFausse: 'tous les points se déplacent selon le même vecteur.', r: R.translation },
    { p: 1, a: 'Une figure et son image par une symétrie axiale ont les mêmes dimensions.', vrai: true, raison: 'la symétrie axiale conserve les longueurs : c\'est une isométrie.', autre: 'l\'image est toujours deux fois plus grande.', pourquoiAutre: 'c\'est une homothétie de rapport 2 qui agrandit ; la symétrie conserve les longueurs.', contre: 'l\'image est retournée, donc ses dimensions changent.', pourquoiContre: 'retournée, oui, mais avec les mêmes longueurs.', fausseRaison: 'l\'image est plus petite.', pourquoiFausse: 'une isométrie ne réduit pas.', r: R.symetrieAxiale },
    { p: 1, a: 'Par une symétrie axiale, un point de l\'axe est son propre image.', vrai: true, raison: 'il est à une distance nulle de l\'axe : son symétrique est lui-même.', autre: 'son image est le point le plus éloigné de l\'axe.', pourquoiAutre: 'le symétrique est à la même distance de l\'axe : ici 0.', contre: 'tous les points bougent avec une symétrie.', pourquoiContre: 'les points de l\'axe ne bougent pas.', fausseRaison: 'il disparaît.', pourquoiFausse: 'il a une image : lui-même.', r: R.symetrieAxiale },
    { p: 1, a: 'Une translation retourne la figure, comme un miroir.', vrai: false, raison: 'une translation fait seulement glisser la figure ; c\'est la symétrie axiale qui la retourne.', autre: 'elle fait tourner la figure d\'un quart de tour.', pourquoiAutre: 'c\'est une rotation qui fait tourner la figure.', contre: 'la figure image est plus grande.', pourquoiContre: 'une translation conserve les longueurs.', fausseRaison: 'elle change la forme de la figure.', pourquoiFausse: 'la forme et les dimensions restent les mêmes.', r: R.translation },
    { p: 2, a: 'Le centre O d\'une symétrie centrale est le milieu du segment qui joint un point A et son image A′.', vrai: true, raison: 'A′ est de l\'autre côté de O, à la même distance que A : OA = OA′.', autre: 'O est sur la droite AA′, mais pas forcément au milieu.', pourquoiAutre: 'il est exactement au milieu : OA = OA′.', contre: 'O peut être n\'importe où.', pourquoiContre: 'O, A et A′ sont alignés et OA = OA′.', fausseRaison: 'O est sur la médiatrice de AA′, mais pas sur le segment.', pourquoiFausse: 'O est sur le segment AA′, en son milieu.', r: R.symetrieCentrale },
    { p: 2, a: 'Une symétrie axiale conserve l\'orientation.', vrai: false, raison: 'elle retourne la figure : si on suit les sommets dans l\'ordre, on tourne dans l\'autre sens sur l\'image.', autre: 'elle ne conserve pas les longueurs.', pourquoiAutre: 'elle conserve les longueurs ; c\'est l\'orientation qu\'elle ne conserve pas.', contre: 'c\'est une isométrie, et une isométrie conserve tout.', pourquoiContre: 'une isométrie conserve les longueurs, pas forcément l\'orientation.', fausseRaison: 'elle change la mesure des angles.', pourquoiFausse: 'elle conserve la mesure des angles.', r: R.symetrieAxiale },
    { p: 3, a: 'Une rotation d\'angle +90° tourne dans le sens des aiguilles d\'une montre.', vrai: false, raison: 'un angle positif tourne dans le sens inverse des aiguilles d\'une montre.', autre: 'une rotation tourne toujours dans le sens des aiguilles d\'une montre.', pourquoiAutre: 'le signe de l\'angle donne le sens : – pour le sens des aiguilles d\'une montre.', contre: 'les aiguilles d\'une montre donnent le sens positif.', pourquoiContre: 'c\'est l\'inverse : le sens positif est contraire à celui des aiguilles.', fausseRaison: 'une rotation de +90° est un demi-tour.', pourquoiFausse: '+90°, c\'est un quart de tour.', r: R.rotation },
    { p: 3, a: 'Une symétrie centrale est une rotation de 180°.', vrai: true, raison: 'faire un demi-tour autour de O envoie chaque point A de l\'autre côté de O, à la même distance.', autre: 'c\'est une rotation de 90°.', pourquoiAutre: '90°, c\'est un quart de tour ; la symétrie centrale est un demi-tour.', contre: 'une symétrie retourne toujours la figure, une rotation non.', pourquoiContre: 'c\'est la symétrie axiale qui retourne la figure ; la symétrie centrale la fait tourner.', fausseRaison: 'c\'est une symétrie axiale.', pourquoiFausse: 'une symétrie axiale ne conserve pas l\'orientation ; la symétrie centrale, si.', r: R.symetrieCentrale },
    { p: 4, a: 'Une rotation de 90° conserve les directions.', vrai: false, raison: 'après un quart de tour, une droite horizontale devient verticale.', autre: 'elle ne conserve pas les longueurs.', pourquoiAutre: 'elle conserve les longueurs : c\'est une isométrie.', contre: 'c\'est une isométrie, donc elle conserve les directions.', pourquoiContre: 'une isométrie conserve les longueurs, pas forcément les directions.', fausseRaison: 'elle ne conserve pas le parallélisme.', pourquoiFausse: 'elle conserve le parallélisme.', r: R.rotation },
    { p: 5, a: 'Une symétrie centrale conserve le sens des vecteurs.', vrai: false, raison: 'après un demi-tour, chaque vecteur garde sa direction mais change de sens.', autre: 'elle ne conserve pas les directions.', pourquoiAutre: 'elle conserve les directions ; c\'est le sens qui change.', contre: 'elle conserve les directions, donc aussi le sens.', pourquoiContre: 'même direction ne veut pas dire même sens.', fausseRaison: 'elle ne conserve pas l\'orientation.', pourquoiFausse: 'elle conserve l\'orientation.', r: R.symetrieCentrale }
  ];
  var VF_HOMO = [
    { p: 1, a: 'Une homothétie conserve les longueurs.', vrai: false, raison: 'si k est différent de 1 et de –1, les longueurs sont multipliées par k (ou par –k si k est négatif).', autre: 'elle ne conserve pas la mesure des angles.', pourquoiAutre: 'elle conserve la mesure des angles ; ce sont les longueurs qui changent.', contre: 'l\'image a la même forme que la figure.', pourquoiContre: 'même forme, oui, mais pas les mêmes dimensions.', fausseRaison: 'elle ne conserve pas le parallélisme.', pourquoiFausse: 'elle conserve le parallélisme.', r: R.homothetie },
    { p: 1, a: 'Le centre O d\'une homothétie est son propre image.', vrai: true, raison: 'O, M et M′ sont alignés et OM′ = k · OM : si M = O, alors M′ = O. C\'est un point fixe.', autre: 'l\'image de O est le point le plus éloigné.', pourquoiAutre: 'OO′ = k · 0 = 0 : O ne bouge pas.', contre: 'tous les points bougent avec une homothétie.', pourquoiContre: 'tous sauf le centre O.', fausseRaison: 'O est sur la figure.', pourquoiFausse: 'O peut être n\'importe où ; il reste fixe dans tous les cas.', r: R.homothetie },
    { p: 1, a: 'Par une homothétie de rapport 2, l\'image d\'un segment de 3 cm mesure 6 cm.', vrai: true, raison: 'les longueurs sont multipliées par 2 : 2 · 3 = 6 cm.', autre: 'l\'image mesure 5 cm.', pourquoiAutre: 'on multiplie par 2, on n\'ajoute pas 2.', contre: 'une homothétie conserve les longueurs.', pourquoiContre: 'elle multiplie les longueurs par k (ici 2).', fausseRaison: 'l\'image mesure 1,5 cm.', pourquoiFausse: 'avec k = 2, l\'image est deux fois plus grande, pas plus petite.', r: R.homothetie },
    { p: 2, a: 'Une homothétie conserve la mesure des angles.', vrai: true, raison: 'c\'est une de ses propriétés : la figure image a la même forme.', autre: 'elle conserve aussi les longueurs.', pourquoiAutre: 'elle ne les conserve pas si k est différent de 1 et de –1.', contre: 'quand on agrandit une figure, ses angles grandissent aussi.', pourquoiContre: 'les côtés grandissent, mais les angles gardent leur mesure.', fausseRaison: 'les angles sont multipliés par k.', pourquoiFausse: 'seules les longueurs sont multipliées.', r: R.homothetie },
    { p: 3, a: 'Par une homothétie de rapport k négatif, un point et son image sont du même côté du centre.', vrai: false, raison: 'si k < 0, les vecteurs OM et OM′ sont de sens contraire : M′ est de l\'autre côté de O.', autre: 'le point et son image sont confondus.', pourquoiAutre: 'seul le centre O est son propre image.', contre: 'les points O, M et M′ sont alignés.', pourquoiContre: 'alignés, oui, mais M′ est de l\'autre côté de O.', fausseRaison: 'avec k négatif, l\'image est plus petite.', pourquoiFausse: 'la taille dépend de –k : avec k = –2, l\'image est deux fois plus grande.', r: R.homothetie },
    { p: 4, a: 'L\'homothétie de centre O et de rapport –1 est la symétrie de centre O.', vrai: true, raison: 'OM′ = OM et M′ est de l\'autre côté de O : c\'est exactement la symétrie centrale.', autre: 'c\'est une symétrie axiale.', pourquoiAutre: 'O est un point, pas un axe : c\'est une symétrie centrale.', contre: 'une homothétie change toujours les longueurs.', pourquoiContre: 'avec k = –1, OM′ = OM : les longueurs sont conservées.', fausseRaison: 'l\'image est réduite de moitié.', pourquoiFausse: 'avec k = –1, l\'image a les mêmes dimensions.', r: R.homothetie },
    { p: 5, a: 'Une homothétie de rapport 0,5 agrandit la figure.', vrai: false, raison: 'OM′ = 0,5 · OM : l\'image est une réduction de moitié.', autre: 'elle conserve la figure.', pourquoiAutre: 'les longueurs sont divisées par 2.', contre: 'k est positif, donc la figure grandit.', pourquoiContre: 'le signe de k dit de quel côté est l\'image ; c\'est la taille de k qui dit si elle grandit.', fausseRaison: 'l\'image est de l\'autre côté de O.', pourquoiFausse: 'k est positif : l\'image est du même côté.', r: R.homothetie }
  ];

  /* =====================================================================
   * Objectifs du module C (communs aux deux niveaux)
   * ===================================================================== */
  /** Recommence le tirage tant qu'aucune question ne convient (points hors du quadrillage). */
  function reprise(gen) { return function (a, p, c) { for (var i = 0; i < 200; i++) { var q = gen(a, p, c); if (q) return q; } throw new Error('aucune question trouvée'); }; }

  var objectifs = [
    { id: 'C9-reconnaitre', module: 'C', annee: 9, theme: 'Isométries', niveaux: [1, 2], titre: 'Reconnaître une isométrie : translation, symétrie axiale, symétrie centrale, rotation',
      modeles: [
        { nom: 'Quelle transformation ?', type: 'directe', gen: genReconnaitre },
        { nom: 'Vrai ou faux sur les isométries', type: 'vraifaux', gen: function (a, p, c) { return genVF(VF_ISO, a, p, c, 'isometries'); } }] },
    { id: 'C9-image', module: 'C', annee: 9, theme: 'Isométries', niveaux: [1, 2], titre: 'Image d\'un point par une isométrie (sur quadrillage)',
      modeles: [{ nom: 'Quel point est l\'image ?', type: 'directe', gen: reprise(genImagePoint) }] },
    { id: 'C10-isometries', module: 'C', annee: 10, theme: 'Isométries', niveaux: [1, 2], titre: 'Caractéristiques d\'une isométrie ; position après deux isométries',
      modeles: [
        { nom: 'Ce que la transformation conserve', type: 'choix', gen: genProprietes },
        { nom: 'Deux isométries à la suite', type: 'probleme', pMin: 2, gen: reprise(genDeuxIsometries) }] },
    { id: 'C11-homothetie', module: 'C', annee: 11, theme: 'Homothéties', niveaux: [1, 2], titre: 'Homothéties : image d\'un point, rapport, propriétés',
      modeles: [
        { nom: 'Image par une homothétie', type: 'directe', gen: reprise(genImageHomothetie) },
        { nom: 'Trouver le rapport', type: 'directe', pMin: 2, gen: genRapport },
        { nom: 'Vrai ou faux sur les homothéties', type: 'vraifaux', gen: function (a, p, c) { return genVF(VF_HOMO, a, p, c, 'homotheties'); } }] }
  ];

  return { objectifs: objectifs, image: image, CONSERVE: CONSERVE, PROPRIETES: PROPRIETES };
});
