/*
 * geometrie/js/module-b.js — Module B : solides (représentations)
 * ---------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoModuleB ». Node : require.
 * Même forme que module-a.js : générateurs (alea, p, ctx), p = palier de 1 à 5.
 *
 * Seulement ce que l'appli « Surfaces, solides et mesures » (mesures/, module D) ne fait pas :
 * noms des solides, faces/arêtes/sommets, développements du cube, aires et volumes y sont déjà.
 * Ici : perspective cavalière (arêtes cachées), vues d'un assemblage de cubes, repérage
 * (x ; y ; z), développements du pavé droit et du prisme droit, solide obtenu par pliage (11e).
 *
 * Conventions (aide-mémoire, perspective cavalière) : face avant sans déformation, arêtes
 * fuyantes inclinées de 30° ou 45°, réduites de moitié ; arêtes cachées en pointillé.
 * Pavé ABCDEFGH : ABCD face avant (A en bas à gauche, sens inverse des aiguilles d'une montre),
 * EFGH face arrière, E derrière A, F derrière B, etc.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./figures.js'), require('./module-a.js'));
  else racine.GeoModuleB = fabrique(racine.GeoOutils, racine.GeoFigures, racine.GeoModuleA);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G, A) {
  'use strict';

  var R = O.RUBRIQUES, hm = O.hm, tn = O.tn, etape = O.etape, NB = O.NBSP;
  var X = A.aides, Q = X.Q, n2 = X.n2, genVF = X.genVF;

  /* =====================================================================
   * Perspective cavalière d'un polyèdre convexe
   * vue = { angle: 45 ou 30, s: +1 (fuyantes vers la droite) ou -1, v: +1 (vu de dessus) ou -1 }
   * ===================================================================== */
  var K = 0.5;
  function projeter(p, vue) {
    var a = vue.angle * Math.PI / 180;
    return [p[0] + K * p[1] * Math.cos(a) * vue.s, p[2] + K * p[1] * Math.sin(a) * vue.v];
  }
  function moins(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vect(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function scal(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

  /** Pavé a × b × c (largeur, profondeur, hauteur). */
  function pave(a, b, c) {
    return {
      nom: 'pavé droit', noms: 'ABCDEFGH'.split(''),
      sommets: [[0, 0, 0], [a, 0, 0], [a, 0, c], [0, 0, c], [0, b, 0], [a, b, 0], [a, b, c], [0, b, c]],
      faces: [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]]
    };
  }
  /** Prisme droit à base triangulaire : triangle ABC à l'avant, DEF à l'arrière. */
  function prismeTri(a, t, h, b) {
    return {
      nom: 'prisme droit', noms: 'ABCDEF'.split(''),
      sommets: [[0, 0, 0], [a, 0, 0], [t, 0, h], [0, b, 0], [a, b, 0], [t, b, h]],
      faces: [[0, 1, 2], [3, 4, 5], [0, 1, 4, 3], [1, 2, 5, 4], [2, 0, 3, 5]]
    };
  }
  function aretes(sol) {
    var vu = {}, l = [];
    sol.faces.forEach(function (f) {
      f.forEach(function (i, k) {
        var j = f[(k + 1) % f.length], cle = Math.min(i, j) + '-' + Math.max(i, j);
        if (!vu[cle]) { vu[cle] = true; l.push([Math.min(i, j), Math.max(i, j)]); }
      });
    });
    return l;
  }
  /** Faces vues : normale extérieure tournée vers l'observateur. */
  function facesVisibles(sol, vue) {
    var a = vue.angle * Math.PI / 180, w = [K * Math.cos(a) * vue.s, -1, K * Math.sin(a) * vue.v];
    var g = [0, 0, 0];
    sol.sommets.forEach(function (p) { for (var k = 0; k < 3; k++) g[k] += p[k] / sol.sommets.length; });
    return sol.faces.map(function (f) {
      var p0 = sol.sommets[f[0]], n = vect(moins(sol.sommets[f[1]], p0), moins(sol.sommets[f[2]], p0));
      if (scal(n, moins(p0, g)) < 0) n = [-n[0], -n[1], -n[2]];
      return scal(n, w) > 1e-9;
    });
  }
  /** Arêtes cachées : les deux faces qui se rejoignent sur l'arête sont cachées. */
  function aretesCachees(sol, vue) {
    var vis = facesVisibles(sol, vue);
    return aretes(sol).filter(function (e) {
      return !sol.faces.some(function (f, k) { return vis[k] && f.indexOf(e[0]) >= 0 && f.indexOf(e[1]) >= 0; });
    });
  }
  function nomArete(sol, e) { return '[' + sol.noms[e[0]] + sol.noms[e[1]] + ']'; }
  /** Dessin : pointilles = liste d'arêtes dessinées en pointillé (null = les vraies arêtes cachées). */
  function dessinerSolide(sol, vue, pointilles, titre) {
    var enPointille = pointilles || aretesCachees(sol, vue), pts = {};
    sol.sommets.forEach(function (p, i) { pts[sol.noms[i]] = projeter(p, vue); });
    var segs = aretes(sol).map(function (e) {
      var pt = enPointille.some(function (c) { return c[0] === e[0] && c[1] === e[1]; });
      return [sol.noms[e[0]], sol.noms[e[1]], pt ? { pointille: true } : {}];
    });
    return G.dessin({ points: pts, segments: segs, etiquettes: sol.noms, titre: titre || 'Solide en perspective cavalière' });
  }
  function vueAuHasard(alea, p) {
    if (p <= 1) return { angle: 45, s: 1, v: 1 };
    return { angle: alea.choix([30, 45]), s: alea.signe(), v: p >= 3 && alea.suivant() < 0.35 ? -1 : 1 };
  }
  function solideAuHasard(alea, p) {
    if (p >= 4 && alea.suivant() < 0.5) {
      var a = alea.entier(3, 5), t = alea.choix([0, a / 2, a]);
      return prismeTri(a, t, alea.entier(2, 4), alea.entier(3, 5));
    }
    var c = p <= 1 && alea.suivant() < 0.4 ? alea.entier(3, 5) : 0;
    return c ? Object.assign(pave(c, c, c), { nom: 'cube' }) : pave(alea.entier(3, 6), alea.entier(2, 5), alea.entier(2, 4));
  }
  function texteVue(vue) {
    return 'arêtes fuyantes vers la ' + (vue.s > 0 ? 'droite' : 'gauche') + (vue.v > 0 ? ' et vers le haut' : ' et vers le bas : on voit le solide par-dessous');
  }

  /* ---------- 9e : arêtes cachées ---------- */
  function genAretesCachees(alea, p, ctx) {
    var sol = solideAuHasard(alea, p), vue = vueAuHasard(alea, p);
    var cachees = aretesCachees(sol, vue), toutes = aretes(sol);
    var visibles = alea.melanger(toutes.filter(function (e) { return !cachees.some(function (c) { return c[0] === e[0] && c[1] === e[1]; }); }));
    var montrees = alea.melanger(cachees.concat(visibles.slice(0, 6 - cachees.length)));
    var art = sol.nom === 'cube' ? 'ce cube' : sol.nom === 'pavé droit' ? 'ce pavé droit' : 'ce prisme droit';
    return Q({
      type: 'choix', enonce: '<p>On a dessiné ' + art + ' en perspective cavalière (' + texteVue(vue) + '), mais toutes ses arêtes sont en traits pleins.</p>',
      figure: dessinerSolide(sol, vue, [], 'Solide en perspective, toutes les arêtes en traits pleins'),
      consigne: 'Coche <b>toutes</b> les arêtes qui devraient être dessinées en pointillé.', reponse: { type: 'multi' },
      choix: montrees.map(function (e) {
        var c = cachees.some(function (x) { return x[0] === e[0] && x[1] === e[1]; });
        return { h: nomArete(sol, e), juste: c, message: c ? 'L\'arête ' + nomArete(sol, e) + ' est derrière le solide : elle est cachée.' : 'L\'arête ' + nomArete(sol, e) + ' est sur une face que l\'on voit : elle reste en trait plein.' };
      }),
      indice: 'Repère les faces que l\'on voit : la face avant, ' + (vue.v > 0 ? 'celle du dessus' : 'celle du dessous') + ' et celle de ' + (vue.s > 0 ? 'droite' : 'gauche') + '. Une arête qui n\'est sur aucune de ces faces est cachée.',
      etapes: [etape(1, 'On voit la face avant, la face ' + (vue.v > 0 ? 'du dessus' : 'du dessous') + ' et ' + (sol.faces.length === 6 ? 'la face de ' + (vue.s > 0 ? 'droite' : 'gauche') : 'les faces tournées vers ' + (vue.s > 0 ? 'la droite' : 'la gauche')) + '.'),
        etape(2, 'Les arêtes qui ne touchent aucune face visible sont cachées : ' + cachees.map(function (e) { return nomArete(sol, e); }).join(', ') + '.')],
      rubrique: R.perspective, controle: { type: 'cachees', solide: sol, vue: vue, montrees: montrees }
    });
  }

  /* ---------- 9e : repère l'erreur dans un dessin ---------- */
  function genErreurPerspective(alea, p, ctx) {
    var sol = solideAuHasard(alea, p + 1), vue = vueAuHasard(alea, p + 1);
    var cachees = aretesCachees(sol, vue), toutes = aretes(sol);
    var estCachee = function (e) { return cachees.some(function (c) { return c[0] === e[0] && c[1] === e[1]; }); };
    var dessinees = cachees.slice(), faute;
    if (alea.suivant() < 0.5) { faute = alea.choix(cachees); dessinees = cachees.filter(function (e) { return e !== faute; }); } // faute vient de cachees : même objet
    else { faute = alea.choix(toutes.filter(function (e) { return !estCachee(e); })); dessinees = cachees.concat([faute]); }
    var autres = alea.melanger(toutes.filter(function (e) { return e[0] !== faute[0] || e[1] !== faute[1]; })).slice(0, 3);
    var fauteCachee = estCachee(faute);
    return Q({
      type: 'erreur', enonce: '<p>Voici un dessin en perspective cavalière (' + texteVue(vue) + '). Une seule arête est mal dessinée.</p>',
      figure: dessinerSolide(sol, vue, dessinees, 'Solide en perspective avec une erreur'),
      consigne: 'Quelle arête est mal dessinée ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: nomArete(sol, faute) }, autres.map(function (e) {
        return { h: nomArete(sol, e), message: 'L\'arête ' + nomArete(sol, e) + ' est bien dessinée : elle est ' + (estCachee(e) ? 'cachée et en pointillé.' : 'visible et en trait plein.') };
      })),
      indice: 'Pour chaque arête en pointillé, demande-toi si elle est vraiment derrière le solide ; puis cherche une arête cachée qui serait restée en trait plein.',
      etapes: [etape(1, 'Arêtes cachées : ' + cachees.map(function (e) { return nomArete(sol, e); }).join(', ') + '.'),
        etape(2, 'L\'arête ' + nomArete(sol, faute) + (fauteCachee ? ' est cachée : elle devrait être en pointillé.' : ' est visible : elle devrait être en trait plein.'))],
      rubrique: R.perspective, controle: { type: 'erreurPerspective', solide: sol, vue: vue, faute: faute, dessinees: dessinees }
    });
  }

  /* ---------- vrai ou faux : représentations ---------- */
  var VF_PERSP = [
    { p: 1, a: 'En perspective cavalière, les arêtes fuyantes sont tracées en oblique.', vrai: true, raison: 'elles sont inclinées, généralement de 30° ou de 45°, vers la droite ou vers la gauche.', autre: 'elles sont tracées à la verticale.', pourquoiAutre: 'les verticales représentent la hauteur ; les fuyantes représentent la profondeur, en oblique.', contre: 'toutes les arêtes d\'un pavé sont horizontales ou verticales.', pourquoiContre: 'sur le solide, oui ; sur le dessin, la profondeur est montrée en oblique.', fausseRaison: 'elles sont tracées en pointillé.', pourquoiFausse: 'seules les arêtes cachées sont en pointillé.', r: R.perspective },
    { p: 1, a: 'Sur un dessin en perspective cavalière d\'un pavé droit, on voit toujours toutes ses faces en entier.', vrai: false, raison: 'certaines faces sont derrière le solide : leurs arêtes cachées sont dessinées en pointillé.', autre: 'on ne voit qu\'une seule face.', pourquoiAutre: 'on en voit trois : la face avant, une face de côté et la face du dessus (ou du dessous).', contre: 'le dessin montre les six faces.', pourquoiContre: 'il les montre, mais trois sont cachées, avec des arêtes en pointillé.', fausseRaison: 'on voit toujours la face arrière en entier.', pourquoiFausse: 'la face arrière est cachée par le reste du solide.', r: R.perspective },
    { p: 1, a: 'En perspective cavalière, les arêtes cachées sont dessinées en traits pleins.', vrai: false, raison: 'on les dessine en pointillé, pour montrer qu\'elles sont derrière le solide.', autre: 'on ne les dessine pas du tout.', pourquoiAutre: 'on les dessine, mais en pointillé.', contre: 'toutes les arêtes d\'un solide existent, donc on les dessine de la même façon.', pourquoiContre: 'elles existent, mais les arêtes cachées se dessinent en pointillé.', fausseRaison: 'les arêtes cachées sont toujours les arêtes de la face avant.', pourquoiFausse: 'la face avant est entièrement visible.', r: R.perspective },
    { p: 1, a: 'En perspective cavalière, la face avant est dessinée sans déformation.', vrai: true, raison: 'ses longueurs et ses angles sont ceux du solide (à l\'échelle choisie).', autre: 'toutes les faces sont dessinées sans déformation.', pourquoiAutre: 'seules la face avant et celle de l\'arrière le sont ; les autres faces sont déformées.', contre: 'les arêtes de la face avant sont réduites de moitié.', pourquoiContre: 'ce sont les arêtes fuyantes qui sont réduites, pas celles de la face avant.', fausseRaison: 'la face avant est toujours un carré.', pourquoiFausse: 'pour un pavé droit, la face avant peut être un rectangle.', r: R.perspective },
    { p: 2, a: 'Sur un dessin d\'un cube en perspective cavalière, toutes les faces sont des carrés.', vrai: false, raison: 'seules la face avant et la face arrière sont dessinées en carrés ; les autres deviennent des parallélogrammes.', autre: 'aucune face n\'est un carré.', pourquoiAutre: 'la face avant est dessinée sans déformation : c\'est un carré.', contre: 'les faces d\'un cube sont des carrés.', pourquoiContre: 'sur le solide, oui ; sur le dessin, les faces fuyantes sont déformées.', fausseRaison: 'toutes les faces deviennent des losanges.', pourquoiFausse: 'les arêtes fuyantes sont réduites : les faces de côté sont des parallélogrammes, pas des losanges.', r: R.perspective },
    { p: 2, a: 'Deux arêtes parallèles du solide restent parallèles sur le dessin en perspective cavalière.', vrai: true, raison: 'les arêtes fuyantes sont toutes tracées avec la même inclinaison, et les autres gardent leur direction.', autre: 'elles se rejoignent en un point de fuite.', pourquoiAutre: 'les points de fuite, c\'est la perspective artistique, pas la cavalière.', contre: 'les arêtes fuyantes sont raccourcies, donc elles changent de direction.', pourquoiContre: 'elles sont raccourcies, mais toutes inclinées du même angle : elles restent parallèles.', fausseRaison: 'elles deviennent perpendiculaires.', pourquoiFausse: 'rien ne change leur direction l\'une par rapport à l\'autre.', r: R.perspective },
    { p: 3, a: 'Sur un dessin en perspective cavalière, un angle droit du solide est toujours dessiné droit.', vrai: false, raison: 'entre une arête de la face avant et une arête fuyante, l\'angle dessiné mesure 30°, 45°, 135° ou 150°.', autre: 'aucun angle droit n\'est dessiné droit.', pourquoiAutre: 'les angles droits de la face avant restent droits.', contre: 'les faces d\'un pavé droit sont des rectangles.', pourquoiContre: 'sur le solide, oui ; sur le dessin, les faces fuyantes sont des parallélogrammes.', fausseRaison: 'les arêtes fuyantes sont toujours verticales.', pourquoiFausse: 'elles sont inclinées de 30° ou de 45°.', r: R.perspective },
    { p: 3, a: 'En perspective cavalière, les arêtes fuyantes sont dessinées plus courtes que dans la réalité.', vrai: true, raison: 'leurs longueurs sont généralement réduites de moitié ou d\'un tiers, pour donner l\'impression de profondeur.', autre: 'elles sont dessinées deux fois plus longues.', pourquoiAutre: 'elles sont réduites, pas agrandies.', contre: 'un dessin doit respecter toutes les longueurs.', pourquoiContre: 'en perspective cavalière, seules la face avant et la face arrière gardent leurs longueurs.', fausseRaison: 'toutes les arêtes sont réduites de moitié.', pourquoiFausse: 'les arêtes de la face avant ne sont pas réduites.', r: R.perspective },
    { p: 4, a: 'En perspective isométrique, les trois dimensions sont dessinées à la même échelle.', vrai: true, raison: 'c\'est ce qui la distingue de la perspective cavalière, où les fuyantes sont réduites.', autre: 'les arêtes verticales sont réduites de moitié.', pourquoiAutre: 'en perspective isométrique, rien n\'est réduit, et les verticales restent verticales.', contre: 'les arêtes horizontales fuient avec une inclinaison de 30°, donc elles sont raccourcies.', pourquoiContre: 'elles sont inclinées, mais gardent la même échelle.', fausseRaison: 'elle utilise des points de fuite.', pourquoiFausse: 'les points de fuite sont ceux de la perspective artistique.', r: R.perspective },
    { p: 5, a: 'Un cube dessiné en perspective cavalière, vu par-dessous, a des arêtes cachées sur sa face du dessus.', vrai: true, raison: 'vu par-dessous, on voit la face du dessous : la face du dessus est cachée, et ses arêtes de l\'arrière aussi.', autre: 'vu par-dessous, toutes les arêtes sont visibles.', pourquoiAutre: 'comme toujours en perspective cavalière, trois arêtes sont cachées.', contre: 'la face du dessus est toujours visible.', pourquoiContre: 'elle ne l\'est que si on regarde le cube par-dessus.', fausseRaison: 'ce sont les arêtes de la face avant qui sont cachées.', pourquoiFausse: 'la face avant est toujours visible.', r: R.perspective }
  ];

  /* ---------- 10e : ordre des étapes pour dessiner un pavé ---------- */
  function genOrdrePave(alea, p, ctx) {
    var a = alea.entier(3, 6), b = alea.entier(2, 6), c = alea.entier(2, 4), ang = alea.choix([30, 45]);
    var t = [
      'Dessiner la face avant ABCD, un rectangle de ' + a + NB + 'cm sur ' + c + NB + 'cm, sans déformation.',
      'Depuis chaque sommet de la face avant, tracer une arête fuyante inclinée de ' + ang + '° et longue de ' + tn(b / 2) + NB + 'cm.',
      'Relier les extrémités des arêtes fuyantes pour obtenir la face arrière EFGH.',
      'Repasser en pointillé les trois arêtes cachées.'
    ];
    var aff = X.melangerEtapes(alea, 4), ordre = [0, 1, 2, 3].map(function (k) { return aff.indexOf(k); });
    var pq = ['on commence par la face avant, dessinée sans déformation.', 'les arêtes fuyantes partent des sommets de la face avant.', 'la face arrière relie les extrémités des arêtes fuyantes.', 'on ne sait quelles arêtes sont cachées qu\'une fois tout le pavé dessiné.'];
    var msgs = {}; pq.forEach(function (m, k) { msgs[aff.indexOf(k)] = m; });
    return Q({
      type: 'ordre', enonce: '<p>On veut dessiner en perspective cavalière un pavé droit de ' + a + NB + 'cm de largeur, ' + b + NB + 'cm de profondeur et ' + c + NB + 'cm de hauteur. Les arêtes fuyantes sont réduites de moitié.</p>',
      consigne: 'Remets les étapes dans l\'ordre.', reponse: { type: 'ordre', ordre: ordre, messages: msgs },
      etapesOrdre: aff.map(function (k) { return O.echapper(t[k]); }),
      indice: 'La face avant d\'abord, les pointillés à la fin.',
      etapes: [etape(1, 'Face avant sans déformation, puis les fuyantes (profondeur ' + b + NB + 'cm réduite de moitié : ' + tn(b / 2) + NB + 'cm), puis la face arrière, et enfin les arêtes cachées en pointillé.')],
      rubrique: R.perspective, controle: { type: 'ordre', modele: 'pave', b: b }
    });
  }
  /** Longueur dessinée d'une arête fuyante. */
  function genFuyante(alea, p, ctx) {
    var b = alea.choix([4, 5, 6, 7, 8, 9, 10, 12]), red = p >= 3 ? alea.choix([2, 3]) : 2;
    if (red === 3) b = alea.choix([3, 6, 9, 12]);
    var a = alea.entier(3, 7), c = alea.entier(2, 5), v = b / red;
    return Q({
      type: 'directe', enonce: '<p>Un pavé droit mesure ' + a + NB + 'cm de largeur, ' + b + NB + 'cm de profondeur et ' + c + NB + 'cm de hauteur. On le dessine en perspective cavalière, face avant ' + a + NB + 'cm sur ' + c + NB + 'cm, arêtes fuyantes réduites ' + (red === 2 ? 'de moitié' : 'd\'un tiers') + '.</p>',
      consigne: 'Quelle est la longueur, sur le dessin, d\'une arête fuyante ? Écris seulement le nombre.', reponse: { type: 'nombre', valeur: v }, suffixe: 'cm',
      pieges: [{ valeur: b, message: 'C\'est la longueur réelle de la profondeur : sur le dessin, les arêtes fuyantes sont réduites.' }, { valeur: a / red, message: 'Les arêtes fuyantes représentent la profondeur (' + b + NB + 'cm), pas la largeur.' }, { valeur: c / red, message: 'Les arêtes fuyantes représentent la profondeur (' + b + NB + 'cm), pas la hauteur.' }, { valeur: b * red, message: 'Réduire, c\'est diviser, pas multiplier.' }],
      indice: 'Les arêtes fuyantes représentent la profondeur. « Réduite ' + (red === 2 ? 'de moitié' : 'd\'un tiers') + ' » : on divise par ' + red + '.',
      etapes: [etape(1, 'Les arêtes fuyantes représentent la profondeur : ' + b + NB + 'cm.', hm(b + ' : ' + red + ' = ' + tn(v)))],
      rubrique: R.perspective, controle: { type: 'fuyante', b: b, red: red }
    });
  }

  /* =====================================================================
   * Vues d'un assemblage de cubes (10e)
   * h[r][c] : nombre de cubes empilés ; r = rangée (0 = devant), c = colonne (0 = gauche)
   * ===================================================================== */
  function hauteurs(alea, p) {
    var R0 = p <= 1 ? 2 : p <= 3 ? alea.entier(2, 3) : 3, C0 = p <= 1 ? 2 : 3, hmax = p <= 2 ? 2 : 3;
    for (;;) {
      var h = [];
      for (var r = 0; r < R0; r++) { h.push([]); for (var c = 0; c < C0; c++) h[r].push(alea.suivant() < 0.2 && r > 0 ? 0 : alea.entier(1, hmax)); }
      var lignes = h.every(function (l) { return l.some(function (x) { return x > 0; }); });
      var colonnes = h[0].every(function (x, c) { return h.some(function (l) { return l[c] > 0; }); });
      if (lignes && colonnes) return h;
    }
  }
  /** Vues : tableaux de lignes (du haut vers le bas) de 0/1. */
  function vueDessus(h) { return h.slice().reverse().map(function (l) { return l.map(function (x) { return x > 0 ? 1 : 0; }); }); }
  function colonnes(hs) { var m = Math.max.apply(null, hs), g = []; for (var z = m; z >= 1; z--) g.push(hs.map(function (x) { return x >= z ? 1 : 0; })); return g; }
  function vueFace(h) { return colonnes(h[0].map(function (x, c) { return Math.max.apply(null, h.map(function (l) { return l[c]; })); })); }
  function vueDroite(h) { return colonnes(h.map(function (l) { return Math.max.apply(null, l); })); }
  function vueGauche(h) { return miroir(vueDroite(h)); }
  function miroir(g) { return g.map(function (l) { return l.slice().reverse(); }); }
  function cleGrille(g) { return g.map(function (l) { return l.join(''); }).join('/'); }
  function dessinGrille(g, titre) {
    var pts = {}, polys = [], k = 0;
    g.forEach(function (l, i) {
      l.forEach(function (x, j) {
        if (!x) return;
        var y = g.length - i, nm = ['_a', '_b', '_c', '_d'].map(function (s) { return s + k; });
        pts[nm[0]] = [j, y - 1]; pts[nm[1]] = [j + 1, y - 1]; pts[nm[2]] = [j + 1, y]; pts[nm[3]] = [j, y];
        polys.push({ sommets: nm, classe: 'fig-case' }); k++;
      });
    });
    pts._o = [0, 0]; pts._m = [Math.max(3, g[0].length), Math.max(3, g.length)];
    return G.dessin({ points: pts, polygones: polys, etiquettes: [], largeur: 150, hauteur: 120, titre: titre });
  }
  /** Assemblage dessiné en perspective cavalière (fuyantes vers la droite et le haut), cubes dessinés de l'arrière vers l'avant. */
  function dessinAssemblage(h, marque) {
    var vue = { angle: 45, s: 1, v: 1 }, pts = {}, polys = [], k = 0;
    function face(coins, classe) {
      var nm = coins.map(function (c, i) { var n = '_' + k + '_' + i; pts[n] = projeter(c, vue); return n; });
      polys.push({ sommets: nm, classe: classe }); k++;
    }
    for (var r = h.length - 1; r >= 0; r--) {
      for (var z = 0; z < 4; z++) {
        for (var c = 0; c < h[r].length; c++) {
          if (z >= h[r][c]) continue;
          var x = c, y = r, m = marque && marque[0] === c && marque[1] === r && marque[2] === z ? ' fig-cube-marque' : '';
          face([[x, y, z], [x + 1, y, z], [x + 1, y, z + 1], [x, y, z + 1]], 'fig-cube-avant' + m);
          face([[x, y, z + 1], [x + 1, y, z + 1], [x + 1, y + 1, z + 1], [x, y + 1, z + 1]], 'fig-cube-dessus' + m);
          face([[x + 1, y, z], [x + 1, y + 1, z], [x + 1, y + 1, z + 1], [x + 1, y, z + 1]], 'fig-cube-cote' + m);
        }
      }
    }
    return { points: pts, polygones: polys, etiquettes: [], titre: 'Assemblage de cubes en perspective' };
  }
  var NOMS_VUES = { dessus: 'vue de dessus', face: 'vue de face', droite: 'vue de droite' };
  function genVues(alea, p, ctx) {
    var h, cible = p <= 1 ? alea.choix(['dessus', 'face']) : alea.choix(['dessus', 'face', 'droite']), bonne, cand;
    for (var essai = 0; essai < 50; essai++) {
      h = hauteurs(alea, p);
      var V = { dessus: vueDessus(h), face: vueFace(h), droite: vueDroite(h) };
      bonne = V[cible];
      cand = [];
      Object.keys(V).forEach(function (k) { if (k !== cible) cand.push({ g: V[k], m: 'C\'est la ' + NOMS_VUES[k] + '.' }); });
      cand.push({ g: miroir(bonne), m: 'Ce dessin est retourné de gauche à droite : regarde bien de quel côté sont les cubes.' });
      if (cible === 'droite') cand.push({ g: vueGauche(h), m: 'C\'est ce que l\'on voit depuis la gauche : de la droite, les cubes de devant sont à gauche du dessin.' });
      var mod = bonne.map(function (l) { return l.slice(); }), i = alea.entier(0, mod.length - 1), j = alea.entier(0, mod[0].length - 1);
      mod[i][j] = 1 - mod[i][j];
      cand.push({ g: mod, m: 'Il y a une case de trop ou de moins : compte les cubes de chaque colonne.' });
      var vus = {}; vus[cleGrille(bonne)] = true;
      cand = alea.melanger(cand).filter(function (x) {
        var k = cleGrille(x.g);
        if (vus[k] || x.g.every(function (l) { return l.every(function (v) { return !v; }); })) return false;
        vus[k] = true; return true;
      });
      if (cand.length >= 3) break;
    }
    var options = alea.melanger([{ g: bonne, juste: true, m: '' }].concat(cand.slice(0, 3)));
    var lettres = 'ABCD';
    return Q({
      type: 'directe', enonce: '<p>Cet assemblage de cubes est posé sur une table. On le regarde de face, c\'est-à-dire depuis le devant.</p>',
      figure: G.dessin(dessinAssemblage(h)),
      consigne: 'Quel dessin est la <b>' + NOMS_VUES[cible] + '</b> de cet assemblage ?', reponse: { type: 'choix' },
      choix: options.map(function (o, k) { return { h: '<span class="nom-dessin">Dessin ' + lettres[k] + '</span>' + dessinGrille(o.g, 'Dessin ' + lettres[k]), juste: !!o.juste, message: o.m }; }),
      indice: cible === 'dessus' ? 'De dessus, on voit une case pour chaque pile, quelle que soit sa hauteur ; les rangées de devant sont en bas du dessin.' : cible === 'face' ? 'De face, chaque colonne montre la pile la plus haute de cette colonne.' : 'De droite, la rangée de devant est à gauche du dessin ; chaque rangée montre sa pile la plus haute.',
      etapes: [etape(1, cible === 'dessus' ? 'Vue de dessus : une case par pile.' : cible === 'face' ? 'Vue de face : pour chaque colonne, la hauteur de la pile la plus haute (de gauche à droite : ' + h[0].map(function (x, c) { return Math.max.apply(null, h.map(function (l) { return l[c]; })); }).join(', ') + ').' : 'Vue de droite : pour chaque rangée, la pile la plus haute (de l\'avant vers l\'arrière : ' + h.map(function (l) { return Math.max.apply(null, l); }).join(', ') + ').'),
        etape(2, 'C\'est le dessin ' + lettres[options.indexOf(options.filter(function (o) { return o.juste; })[0])] + '.')],
      rubrique: R.vues, controle: { type: 'vues', h: h, cible: cible, grilles: options.map(function (o) { return o.g; }) }
    });
  }

  /* ---------- 10e : repérage d'un cube (x ; y ; z) ---------- */
  function genCoordonnees(alea, p, ctx) {
    var nx = alea.entier(3, 4), ny = alea.entier(2, 3), nz = alea.entier(2, 3), h = [];
    for (var r = 0; r < ny; r++) { h.push([]); for (var c = 0; c < nx; c++) h[r].push(nz); }
    // cube marqué sur une face visible : devant (y = 1), dessus (z = nz) ou à droite (x = nx)
    var cote = alea.choix(p <= 3 ? ['avant', 'dessus'] : ['avant', 'dessus', 'droite']), x, y, z;
    if (cote === 'avant') { x = alea.entier(1, nx); y = 1; z = alea.entier(1, nz); }
    else if (cote === 'dessus') { x = alea.entier(1, nx); y = alea.entier(1, ny); z = nz; }
    else { x = nx; y = alea.entier(1, ny); z = alea.entier(1, nz); }
    var def = dessinAssemblage(h, [x - 1, y - 1, z - 1]);
    // petit trièdre à gauche du pavé : sens de x, y et z (il ne traverse pas les cubes)
    var vu = { angle: 45, s: 1, v: 1 };
    def.points._O = projeter([-2.2, 0, 0], vu); def.points._X = projeter([-1, 0, 0], vu);
    def.points._Y = projeter([-2.2, 2, 0], vu); def.points._Z = projeter([-2.2, 0, 1.2], vu);
    def.segments = [['_O', '_X'], ['_O', '_Y'], ['_O', '_Z']];
    def.textes = [{ x: def.points._X[0] + 0.25, y: def.points._X[1] - 0.15, t: 'x' }, { x: def.points._Y[0] + 0.2, y: def.points._Y[1] + 0.2, t: 'y' }, { x: def.points._Z[0], y: def.points._Z[1] + 0.3, t: 'z' }];
    def.titre = 'Pavé formé de petits cubes, un cube coloré, axes x, y et z';
    var t = function (a, b, c) { return '(' + a + ' ; ' + b + ' ; ' + c + ')'; };
    var bonne = t(x, y, z), vus = {}; vus[bonne] = true;
    var cands = [{ h: t(y, x, z), m: 'Tu as échangé x et y : x compte les cubes vers la droite, y vers l\'arrière.' },
      { h: t(x, z, y), m: 'Tu as échangé y et z : z compte les étages, vers le haut.' },
      { h: t(z, y, x), m: 'L\'ordre est toujours (x ; y ; z) : vers la droite, vers l\'arrière, vers le haut.' },
      { h: t(x - 1, y - 1, z - 1), m: 'Le cube du coin en bas, à gauche et devant a les coordonnées (1 ; 1 ; 1) : on compte les cubes à partir de 1.' },
      { h: t(x + 1, y, z), m: 'Compte de nouveau les cubes vers la droite (x), en partant de 1.' }, { h: t(x, y, z + 1), m: 'Compte de nouveau les étages (z), en partant de 1.' },
      { h: t(x, y + 1, z), m: 'Compte de nouveau les rangées vers l\'arrière (y).' }].filter(function (c) {
      if (vus[c.h] || /\(0|; 0/.test(c.h)) return false; vus[c.h] = true; return true;
    });
    return Q({
      type: p >= 4 ? 'probleme' : 'directe',
      enonce: '<p>Ce pavé est formé de petits cubes. Chaque petit cube est repéré par ses coordonnées (x ; y ; z) : x compte les cubes vers la droite, y vers l\'arrière, z vers le haut. Le cube du coin en bas, à gauche et devant a les coordonnées (1 ; 1 ; 1).</p>',
      figure: G.dessin(def),
      consigne: 'Quelles sont les coordonnées du cube coloré ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: bonne }, alea.melanger(cands).slice(0, 3).map(function (c) { return { h: c.h, message: c.m }; })),
      indice: 'Compte d\'abord vers la droite (x), puis vers l\'arrière (y), puis les étages (z), en partant du cube du coin en bas, à gauche et devant.',
      etapes: [etape(1, 'Vers la droite : x = ' + x + ' ; vers l\'arrière : y = ' + y + ' ; vers le haut : z = ' + z + '.', hm(bonne))],
      rubrique: R.vues, controle: { type: 'coordonnees', x: x, y: y, z: z, taille: [nx, ny, nz] }
    });
  }

  /* =====================================================================
   * Développement d'un pavé droit (9e, 10e) — le cube est dans mesures/
   * Bande de 4 faces latérales (hauteur c), largeurs dans l'ordre l ; deux faces a × b
   * collées en haut ou en bas d'une face latérale de largeur a.
   * ===================================================================== */
  function patron(def) {
    // def : { bande: [w1..w4], c, caps: [{ i (face latérale), haut: bool, w, hgt }] }
    var pts = {}, polys = [], x = 0, k = 0, xs = [];
    function rect(x0, y0, w, h) { var nm = ['a', 'b', 'c', 'd'].map(function (s) { return '_' + s + k; }); pts[nm[0]] = [x0, y0]; pts[nm[1]] = [x0 + w, y0]; pts[nm[2]] = [x0 + w, y0 + h]; pts[nm[3]] = [x0, y0 + h]; polys.push(nm); k++; }
    def.bande.forEach(function (w) { xs.push(x); rect(x, 0, w, def.c); x += w; });
    def.caps.forEach(function (cp) { rect(xs[cp.i], cp.haut ? def.c : -cp.hgt, cp.w, cp.hgt); });
    // même échelle pour tous les dessins proposés : cadre commun
    pts._m1 = def.cadre[0]; pts._m2 = def.cadre[1];
    return G.dessin({ points: pts, polygones: polys, etiquettes: [], largeur: 220, hauteur: 160, titre: 'Développement' });
  }
  function patronValide(a, b, c, def) {
    if (def.bande.length + def.caps.length !== 6) return false;
    var alterne = def.bande.every(function (w, i) { return w !== def.bande[(i + 1) % 4] || a === b; });
    var dims = def.bande.slice().sort().join() === [a, a, b, b].sort().join();
    var capsOk = def.caps.length === 2 && def.caps.every(function (cp) { return cp.w === def.bande[cp.i] && ((cp.w === a && cp.hgt === b) || (cp.w === b && cp.hgt === a)); });
    var cotes = def.caps.length === 2 && def.caps[0].haut !== def.caps[1].haut;
    return alterne && dims && capsOk && cotes;
  }
  function genPatronPave(alea, p, ctx) {
    var a, b, c;
    do { a = alea.entier(2, 4); b = alea.entier(1, 3); c = alea.entier(2, 3); } while (a === b);
    var bande = alea.choix([[a, b, a, b], [b, a, b, a]]), ia = bande.indexOf(a), ia2 = bande.lastIndexOf(a);
    var juste = { bande: bande, c: c, caps: [{ i: ia, haut: true, w: a, hgt: b }, { i: alea.choix([ia, ia2]), haut: false, w: a, hgt: b }] };
    var faux = [
      { d: { bande: bande, c: c, caps: [{ i: ia, haut: true, w: a, hgt: b }, { i: ia2, haut: true, w: a, hgt: b }] }, m: 'Les deux faces de ' + a + NB + 'cm sur ' + b + NB + 'cm sont du même côté de la bande : en pliant, elles se superposent et il manque une face.' },
      { d: { bande: [a, a, b, b], c: c, caps: [{ i: 0, haut: true, w: a, hgt: b }, { i: 1, haut: false, w: a, hgt: b }] }, m: 'Autour du pavé, les faces latérales doivent alterner : ' + a + NB + 'cm, ' + b + NB + 'cm, ' + a + NB + 'cm, ' + b + NB + 'cm.' },
      { hauteur: true, d: { bande: bande, c: c, caps: [{ i: ia, haut: true, w: a, hgt: c }, { i: ia, haut: false, w: a, hgt: c }] }, m: 'Le dessus et le dessous mesurent ' + a + NB + 'cm sur ' + b + NB + 'cm : leur côté collé à la bande doit être suivi d\'un côté de ' + b + NB + 'cm, la profondeur du pavé.' },
      { d: { bande: bande, c: c, caps: [{ i: ia, haut: true, w: a, hgt: b }] }, m: 'Il n\'y a que 5 faces : un pavé droit en a 6.' }
    ].filter(function (f) { return !patronValide(a, b, c, f.d) && !(f.hauteur && c === b); });
    var options = alea.melanger([{ d: juste, juste: true, m: '' }].concat(alea.melanger(faux).slice(0, 3)));
    var m = Math.max(a, b, c), cadre = [[0, -m], [2 * (a + b), c + m]];
    options.forEach(function (o) { o.d.cadre = cadre; });
    return Q({
      type: 'directe', enonce: '<p>On veut construire un pavé droit de ' + a + NB + 'cm de largeur, ' + b + NB + 'cm de profondeur et ' + c + NB + 'cm de hauteur.</p><p class="petit">Les quatre dessins sont à la même échelle.</p>',
      consigne: 'Quel dessin est un développement de ce pavé ?', reponse: { type: 'choix' },
      choix: options.map(function (o, k) { return { h: '<span class="nom-dessin">Dessin ' + 'ABCD'[k] + '</span>' + patron(o.d), juste: !!o.juste, message: o.m }; }),
      indice: 'Un développement de pavé droit a 6 faces, égales deux à deux. Plie-le dans ta tête : chaque face doit trouver sa place, sans se superposer à une autre.',
      etapes: [etape(1, '6 faces : deux de ' + a + ' sur ' + b + ', deux de ' + a + ' sur ' + c + ', deux de ' + b + ' sur ' + c + ' (en cm).'), etape(2, 'Les quatre faces latérales alternent autour du pavé ; le dessus et le dessous sont de part et d\'autre de la bande.')],
      rubrique: R.developpement, controle: { type: 'patronPave', a: a, b: b, c: c, options: options.map(function (o) { return o.d; }) }
    });
  }
  /** Longueur dans un développement de pavé ou de prisme droit (D2+). */
  function genLongueurPatron(alea, p, ctx) {
    var prisme = n2(ctx) && p >= 3 && alea.suivant() < 0.5 || ctx.annee >= 10 && p >= 4 && alea.suivant() < 0.5;
    if (prisme) {
      var cotes = alea.choix([[3, 4, 5], [5, 5, 6], [4, 4, 4], [6, 8, 10], [5, 12, 13]]), hp = alea.entier(4, 9), per = cotes[0] + cotes[1] + cotes[2];
      return Q({
        type: 'probleme', enonce: '<p>Un prisme droit a pour bases deux triangles de côtés ' + cotes.join(NB + 'cm, ').replace(/, ([^,]*)$/, ' et $1') + NB + 'cm. Sa hauteur mesure ' + hp + NB + 'cm. Dans son développement, les trois faces latérales sont dessinées côte à côte et forment un seul grand rectangle.</p>',
        consigne: 'Quelle est la longueur de ce grand rectangle ? Écris seulement le nombre.', reponse: { type: 'nombre', valeur: per }, suffixe: 'cm',
        pieges: [{ valeur: hp, message: 'La hauteur du prisme est la largeur du grand rectangle, pas sa longueur.' }, { valeur: 3 * hp, message: 'Les faces latérales sont collées par leurs côtés de ' + hp + NB + 'cm : la longueur, ce sont les côtés du triangle mis bout à bout.' }, { valeur: cotes[0] * cotes[1], message: 'On ne multiplie pas : on met les trois côtés du triangle bout à bout.' }],
        indice: 'Chaque face latérale est un rectangle collé à un côté du triangle. Mises côte à côte, leurs largeurs sont les côtés du triangle.',
        etapes: [etape(1, 'La longueur du grand rectangle est le périmètre du triangle de base.', hm(cotes.join(' + ') + ' = ' + per))],
        rubrique: R.developpement, controle: { type: 'longueurPatron', cas: 'prisme', cotes: cotes, h: hp }
      });
    }
    var a = alea.entier(3, 8), b = alea.entier(2, 6), c = alea.entier(2, 5), cas = p <= 2 ? 'bande' : alea.choix(['bande', 'croix']);
    var v = cas === 'bande' ? 2 * (a + b) : c + 2 * b;
    return Q({
      type: p >= 4 ? 'probleme' : 'directe',
      enonce: '<p>Un pavé droit mesure ' + a + NB + 'cm de largeur, ' + b + NB + 'cm de profondeur et ' + c + NB + 'cm de hauteur. Dans son développement, les quatre faces latérales (hauteur ' + c + NB + 'cm) sont dessinées côte à côte' + (cas === 'croix' ? ' ; le dessus et le dessous sont collés en haut et en bas de la même face de ' + a + NB + 'cm de largeur' : '') + '.</p>',
      consigne: cas === 'bande' ? 'Quelle est la longueur totale de la bande des quatre faces latérales ? Écris seulement le nombre.' : 'Quelle est la hauteur totale du développement, du bas du dessous au haut du dessus ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: v }, suffixe: 'cm',
      pieges: cas === 'bande' ? [{ valeur: a + b, message: 'Il y a quatre faces latérales : deux de ' + a + NB + 'cm et deux de ' + b + NB + 'cm.' }, { valeur: 4 * a, message: 'Les faces latérales n\'ont pas toutes la même largeur : elles alternent ' + a + NB + 'cm et ' + b + NB + 'cm.' }, { valeur: 2 * (a + c), message: 'La bande fait le tour du pavé : largeur et profondeur, pas la hauteur.' }]
        : [{ valeur: c + 2 * a, message: 'Le dessus et le dessous dépassent de la profondeur du pavé (' + b + NB + 'cm), pas de sa largeur.' }, { valeur: c + b, message: 'Il y a deux faces collées : le dessus et le dessous.' }, { valeur: 2 * c + b, message: 'Une seule face latérale dans la hauteur, plus le dessus et le dessous.' }],
      indice: cas === 'bande' ? 'Fais le tour du pavé : devant, côté, derrière, autre côté.' : 'Au-dessus et au-dessous de la face latérale, on colle deux faces dont l\'autre côté est la profondeur.',
      etapes: [etape(1, cas === 'bande' ? 'Les faces latérales mesurent ' + a + ', ' + b + ', ' + a + ' et ' + b + NB + 'cm de largeur.' : 'Dessous (' + b + NB + 'cm), face latérale (' + c + NB + 'cm), dessus (' + b + NB + 'cm).', hm(cas === 'bande' ? a + ' + ' + b + ' + ' + a + ' + ' + b + ' = ' + v : b + ' + ' + c + ' + ' + b + ' = ' + v))],
      rubrique: R.developpement, controle: { type: 'longueurPatron', cas: cas, a: a, b: b, c: c }
    });
  }

  /* =====================================================================
   * 11e : quel solide obtient-on avec ce développement ?
   * ===================================================================== */
  var SOLIDES = {
    cube: 'Cube', pave: 'Pavé droit', prisme: 'Prisme droit à base triangulaire', pyramideCarree: 'Pyramide à base carrée',
    tetraedre: 'Pyramide à base triangulaire', cylindre: 'Cylindre', cone: 'Cône'
  };
  var DESCR = {
    cube: 'six carrés', pave: 'six rectangles, égaux deux à deux', prisme: 'deux triangles et trois rectangles', pyramideCarree: 'un carré et quatre triangles',
    tetraedre: 'quatre triangles', cylindre: 'un rectangle et deux disques', cone: 'un secteur de disque et un disque'
  };
  var UN = { cube: 'un cube', pave: 'un pavé droit', prisme: 'un prisme droit à base triangulaire', pyramideCarree: 'une pyramide à base carrée', tetraedre: 'une pyramide à base triangulaire', cylindre: 'un cylindre', cone: 'un cône' };
  function dessinPatronSolide(type, alea) {
    var pts = {}, polys = [], cercles = [], arcs = [], k = 0, segs = [];
    function poly(l) { var nm = l.map(function (p) { var n = '_' + (k++); pts[n] = p; return n; }); polys.push(nm); }
    function carre(x, y, w, h) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
    var s3 = Math.sqrt(3);
    if (type === 'cube' || type === 'pave') {
      var w = type === 'cube' ? 2 : alea.entier(4, 6) / 2, d = type === 'cube' ? 2 : alea.entier(2, 3) / 2, h = type === 'cube' ? 2 : alea.entier(5, 8) / 2;
      [0, w, w + d, 2 * w + d].forEach(function (x, i) { carre(x, 0, i % 2 ? d : w, h); });
      // dessus et dessous : de part et d'autre de la bande, sur l'une ou l'autre face de largeur w
      carre(alea.choix([0, w + d]), h, w, d); carre(alea.choix([0, w + d]), -d, w, d);
    } else if (type === 'prisme') {
      var lc = 2, hh = alea.entier(4, 8) / 2;
      [0, 1, 2].forEach(function (i) { carre(i * lc, 0, lc, hh); });
      poly([[lc, hh], [2 * lc, hh], [1.5 * lc, hh + lc * s3 / 2]]);
      poly([[lc, 0], [2 * lc, 0], [1.5 * lc, -lc * s3 / 2]]);
    } else if (type === 'pyramideCarree') {
      var ht = alea.entier(3, 5) / 2;
      carre(0, 0, 2, 2);
      poly([[0, 2], [2, 2], [1, 2 + ht]]); poly([[0, 0], [2, 0], [1, -ht]]); poly([[0, 0], [0, 2], [-ht, 1]]); poly([[2, 0], [2, 2], [2 + ht, 1]]);
    } else if (type === 'tetraedre') {
      poly([[0, 0], [2, 0], [1, s3]]); poly([[2, 0], [4, 0], [3, s3]]); poly([[1, s3], [3, s3], [2, 0]]); poly([[1, s3], [3, s3], [2, 2 * s3]]);
    } else if (type === 'cylindre') {
      var hc = alea.entier(4, 8) / 2, xc = alea.choix([1, 3.14, 5.28]);
      carre(0, 0, 6.28, hc); pts._c1 = [xc, hc + 1]; pts._c2 = [alea.choix([1, 3.14, 5.28]), -1]; cercles.push({ centre: '_c1', rayon: 1 }, { centre: '_c2', rayon: 1 });
    } else {
      pts._s = [0, 3]; var ang = alea.choix([100, 120, 150]), r = 3;
      var a0 = -90 - ang / 2, a1 = -90 + ang / 2;
      pts._p = [r * Math.cos(a0 * Math.PI / 180), 3 + r * Math.sin(a0 * Math.PI / 180)]; pts._q = [r * Math.cos(a1 * Math.PI / 180), 3 + r * Math.sin(a1 * Math.PI / 180)];
      segs.push(['_s', '_p'], ['_s', '_q']); arcs.push({ centre: '_s', rayon: r, de: a0, a: a1 });
      var rb = r * ang / 360; pts._b = [0, 3 - r - rb]; cercles.push({ centre: '_b', rayon: rb });
    }
    return G.dessin({ points: pts, polygones: polys, cercles: cercles, arcsCercle: arcs, segments: segs, etiquettes: [], titre: 'Développement d\'un solide' });
  }
  var CONFUSIONS = {
    cube: ['pave', 'pyramideCarree', 'prisme'], pave: ['cube', 'prisme', 'pyramideCarree'], prisme: ['tetraedre', 'pave', 'pyramideCarree'],
    pyramideCarree: ['tetraedre', 'cube', 'prisme'], tetraedre: ['pyramideCarree', 'prisme', 'cone'], cylindre: ['cone', 'prisme', 'pave'], cone: ['cylindre', 'pyramideCarree', 'tetraedre']
  };
  function genSolidePatron(alea, p, ctx) {
    var liste = p <= 2 ? ['cube', 'pave', 'prisme', 'pyramideCarree', 'cylindre'] : ['prisme', 'pyramideCarree', 'tetraedre', 'cylindre', 'cone'];
    var type = alea.choix(liste);
    return Q({
      type: 'directe', enonce: '<p>On découpe ce développement, puis on le plie.</p>',
      figure: dessinPatronSolide(type, alea),
      consigne: 'Quel solide obtient-on ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: SOLIDES[type] }, CONFUSIONS[type].map(function (t) { return { h: SOLIDES[t], message: 'Le développement d\'' + UN[t] + ' est formé de ' + DESCR[t] + '. Compte de nouveau les faces et regarde leur forme.' }; })),
      indice: 'Compte les faces et regarde leur forme : combien de bases ? Les faces latérales sont-elles des rectangles ou des triangles ?',
      etapes: [etape(1, 'Le développement est formé de ' + DESCR[type] + '.'), etape(2, 'C\'est le développement d\'' + UN[type] + '.')],
      rubrique: R.developpement, controle: { type: 'solidePatron', solide: type }
    });
  }
  var VF_PATRONS = [
    { p: 1, a: 'Le développement d\'un pavé droit est formé de six rectangles.', vrai: true, raison: 'un pavé droit a six faces rectangulaires, égales deux à deux.', autre: 'il est formé de quatre rectangles.', pourquoiAutre: 'il faut aussi le dessus et le dessous : six faces.', contre: 'il contient des triangles.', pourquoiContre: 'toutes les faces d\'un pavé droit sont des rectangles.', fausseRaison: 'les six rectangles sont tous pareils.', pourquoiFausse: 'ils sont égaux deux à deux ; ils ne sont tous pareils que pour un cube.', r: R.developpement },
    { p: 1, a: 'Le développement d\'un prisme droit à base triangulaire contient deux triangles.', vrai: true, raison: 'ce sont ses deux bases ; les trois faces latérales sont des rectangles.', autre: 'il contient trois triangles, un par côté.', pourquoiAutre: 'les faces latérales sont des rectangles ; seules les deux bases sont des triangles.', contre: 'une base triangulaire suffit, comme pour une pyramide.', pourquoiContre: 'un prisme a deux bases, une pyramide une seule.', fausseRaison: 'il contient quatre triangles.', pourquoiFausse: 'quatre triangles, c\'est une pyramide à base triangulaire.', r: R.developpement },
    { p: 1, a: 'Le développement d\'une pyramide à base carrée contient quatre triangles.', vrai: true, raison: 'les quatre faces latérales sont des triangles qui se rejoignent au sommet ; la base est un carré.', autre: 'il contient deux carrés.', pourquoiAutre: 'une pyramide n\'a qu\'une base.', contre: 'il contient quatre rectangles, comme un pavé.', pourquoiContre: 'les faces latérales d\'une pyramide sont des triangles.', fausseRaison: 'il contient cinq triangles.', pourquoiFausse: 'la base est un carré : quatre triangles seulement.', r: R.developpement },
    { p: 1, a: 'Le développement d\'un cylindre contient deux disques et un rectangle.', vrai: true, raison: 'les deux bases sont des disques, et la surface latérale déroulée est un rectangle.', autre: 'il contient deux rectangles.', pourquoiAutre: 'il n\'y a qu\'une surface latérale : un seul rectangle.', contre: 'la surface latérale d\'un cylindre est courbe, elle ne peut pas être un rectangle.', pourquoiContre: 'déroulée à plat, elle devient un rectangle.', fausseRaison: 'il contient un secteur de disque.', pourquoiFausse: 'c\'est le cas du cône, pas du cylindre.', r: R.developpement },
    { p: 2, a: 'Le développement d\'une pyramide contient deux bases.', vrai: false, raison: 'une pyramide n\'a qu\'une base ; les autres faces sont des triangles qui se rejoignent au sommet.', autre: 'une pyramide n\'a pas de base.', pourquoiAutre: 'elle a une base, un polygone.', contre: 'comme un prisme, elle a une base en haut et une en bas.', pourquoiContre: 'c\'est le prisme qui a deux bases ; la pyramide se termine par un sommet.', fausseRaison: 'ses faces latérales sont des rectangles.', pourquoiFausse: 'ce sont des triangles.', r: R.developpement },
    { p: 3, a: 'Le développement d\'un cône contient un secteur de disque.', vrai: true, raison: 'la surface latérale du cône, déroulée à plat, est un secteur de disque ; la base est un disque.', autre: 'il contient un rectangle.', pourquoiAutre: 'le rectangle, c\'est la surface latérale du cylindre.', contre: 'le développement d\'un cône contient deux disques.', pourquoiContre: 'un seul disque : la base. La surface latérale est un secteur.', fausseRaison: 'un cône n\'a pas de développement.', pourquoiFausse: 'on peut construire un cône en papier : son développement est un secteur et un disque.', r: R.developpement },
    { p: 4, a: 'Un prisme droit à base hexagonale a un développement formé de 8 faces.', vrai: true, raison: '2 bases hexagonales et 6 faces latérales rectangulaires : 8 faces.', autre: 'il a 6 faces, une par côté de l\'hexagone.', pourquoiAutre: 'il faut ajouter les deux bases.', contre: 'il y a 12 faces, deux par côté de l\'hexagone.', pourquoiContre: 'une seule face latérale par côté de l\'hexagone.', fausseRaison: 'les faces latérales sont des triangles.', pourquoiFausse: 'dans un prisme droit, ce sont des rectangles.', r: R.developpement }
  ];

  /* =====================================================================
   * Objectifs du module B
   * ===================================================================== */
  var objectifs = [
    { id: 'B9-perspective', module: 'B', annee: 9, theme: 'Perspective', niveaux: [1, 2], titre: 'Représenter des solides en perspective cavalière (arêtes visibles et cachées)',
      modeles: [
        { nom: 'Arêtes cachées', type: 'choix', gen: genAretesCachees },
        { nom: 'Vrai ou faux sur la perspective', type: 'vraifaux', gen: function (a, p, c) { return genVF(VF_PERSP, a, p, c, 'perspective'); } },
        { nom: 'Arête mal dessinée', type: 'erreur', pMin: 2, gen: genErreurPerspective }] },
    { id: 'B9-developpement', module: 'B', annee: 9, theme: 'Développements', niveaux: [1, 2], titre: 'Développement d\'un pavé droit (N2 : prisme droit) ; le cube est dans l\'appli mesures',
      modeles: [
        { nom: 'Développement d\'un pavé', type: 'directe', gen: genPatronPave },
        { nom: 'Longueur dans un développement', type: 'probleme', pMin: 2, gen: genLongueurPatron }] },
    { id: 'B10-perspective', module: 'B', annee: 10, theme: 'Perspective', niveaux: [1, 2], titre: 'Construire la représentation en perspective d\'un pavé droit et d\'un prisme droit',
      modeles: [
        { nom: 'Ordre des étapes (pavé en perspective)', type: 'ordre', gen: genOrdrePave },
        { nom: 'Longueur d\'une arête fuyante', type: 'directe', gen: genFuyante }] },
    { id: 'B10-vues', module: 'B', annee: 10, theme: 'Vues', niveaux: [1, 2], titre: 'Vues de dessus, de face et de droite ; repérage (x ; y ; z)',
      modeles: [
        { nom: 'Quelle vue ?', type: 'directe', gen: genVues },
        { nom: 'Coordonnées d\'un cube', type: 'directe', pMin: 2, gen: genCoordonnees }] },
    { id: 'B11-patrons', module: 'B', annee: 11, theme: 'Développements', niveaux: [1, 2], titre: 'Reconnaître un solide à partir de son développement (cône, cylindre, pyramide, prisme)',
      modeles: [
        { nom: 'Quel solide ?', type: 'directe', gen: genSolidePatron },
        { nom: 'Vrai ou faux sur les développements', type: 'vraifaux', gen: function (a, p, c) { return genVF(VF_PATRONS, a, p, c, 'developpements'); } }] }
  ];

  return { objectifs: objectifs, aretesCachees: aretesCachees, pave: pave, prismeTri: prismeTri, aretes: aretes, patronValide: patronValide, vueDessus: vueDessus, vueFace: vueFace, vueDroite: vueDroite };
});
