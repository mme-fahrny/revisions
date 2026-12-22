/*
 * mesures/js/scenes.js — scènes manipulables des modules B à G (logique pure, sans DOM)
 * --------------------------------------------------------------------------------------
 * Une scène décrit ses réglages et son dessin ; visuels.js l'affiche.
 *   SCENES[nom].reglages(def) -> [{ nom, min, max, pas, val, but, dit(v) } | { nom, options: [textes], val, but }]
 *   SCENES[nom].dessin(def, valeurs) -> { els, opts, texte, classe }
 * « but » : une position utile pour répondre (sert aux tests ; jamais affichée).
 * Aucune scène n'écrit la réponse de la question.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./geo.js'));
  else racine.MesuresScenes = fabrique(racine.MesuresOutils, racine.MesuresGeo);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G) {
  'use strict';
  var tn = O.tn, m = G.m;
  function quadrillage(x0, y0, x1, y1) {
    var l = [];
    for (var x = x0; x <= x1; x++) l.push(G.trait([x, y0], [x, y1], 'grille'));
    for (var y = y0; y <= y1; y++) l.push(G.trait([x0, y], [x1, y], 'grille'));
    return l;
  }

  /* ---------- hauteur : { b, h, x, para, k (unités par carreau), u } ---------- */
  var hauteur = {
    reglages: function (d) { return [{ nom: 'Pied du segment', min: Math.min(0, d.x) - 1, max: Math.max(d.b, d.x) + 1, pas: 0.5, val: d.x > d.b / 2 ? 0 : d.b, but: d.x, dit: function () { return ''; } }]; },
    dessin: function (d, v) {
      var S = [d.x, d.h], P = [v[0], 0], x0 = Math.min(0, d.x) - 1, x1 = Math.max(d.b, d.x) + (d.para ? d.b : 0) + 1, ok = Math.abs(v[0] - d.x) < 1e-9;
      if (d.para) x1 = Math.max(d.b, d.x + d.b, d.b + 1) + 1;
      var els = quadrillage(x0, 0, x1, d.h + 1).concat([G.poly(d.para ? [[0, 0], [d.b, 0], [d.b + d.x, d.h], S] : [[0, 0], [d.b, 0], S]), G.trait([x0, 0], [x1, 0], 'cache'), G.trait([0, 0], [d.b, 0], 'fort'), G.trait(P, S, ok ? 'fort2' : 'fort1'), G.point(P, '')]);
      if (ok) els.push(G.droit(P, [P[0] + (d.x > d.b / 2 ? -1 : 1), 0], S));
      return { els: els, opts: { cadre: [x0, 0, x1, d.h + 1], marge: 6, l: 320, h: 230, note: 'Un carreau mesure ' + m(d.k, d.u) + ' de côté.' }, texte: ok ? 'Le segment est perpendiculaire à la base : c\'est la hauteur. Compte les carreaux.' : 'Le segment n\'est pas perpendiculaire à la base.', classe: ok ? 'juste' : '' };
    }
  };

  /* ---------- découpage : { fig: éléments, coupes: [[a, b]] } ---------- */
  var decoupage = {
    reglages: function (d) { return [{ nom: 'Façon de découper', options: ['Sans découpe'].concat(d.coupes.map(function (c, i) { return 'Découpe ' + (i + 1); })), val: 0, but: 1 }]; },
    dessin: function (d, v) {
      var c = d.coupes[v[0] - 1];
      return { els: d.fig.concat(c ? [G.trait(c[0], c[1], 'fort2')] : []), opts: {}, texte: c ? 'La figure est partagée en deux parties. Trouve les dimensions de chacune.' : 'Choisis une découpe.', classe: c ? 'info' : '' };
    }
  };

  /* ---------- secteur : { r, u, simple (fractions sans angle), pas, a (angle visé) } ---------- */
  var FRACTIONS = [[0, 'rien'], [90, 'un quart'], [120, 'un tiers'], [180, 'la moitié'], [240, 'deux tiers'], [270, 'trois quarts'], [360, 'le disque entier']];
  var secteur = {
    reglages: function (d) {
      if (d.simple) return [{ nom: 'Partie du disque', options: FRACTIONS.slice(1).map(function (f) { return f[1]; }), val: 5, but: FRACTIONS.map(function (f) { return f[0]; }).indexOf(d.a) - 1 }];
      return [{ nom: 'Angle du secteur', min: 0, max: 360, pas: d.pas || 10, val: 360, but: d.a, dit: function (x) { return x + '°'; } }];
    },
    dessin: function (d, v) {
      var a = d.simple ? FRACTIONS[v[0] + 1][0] : v[0], els = [G.poly(G.arc([0, 0], 1, 0, 360), 'vide')];
      if (a >= 360) els.push(G.poly(G.arc([0, 0], 1, 0, 360))); else if (a > 0) els.push(G.poly([[0, 0]].concat(G.arc([0, 0], 1, 0, a))));
      els.push(G.trait([0, 0], [1, 0], 'fort2'), G.texte([0.5, 0], m(d.r, d.u), [0, -0.9]), G.point([0, 0], ''));
      if (!d.simple && a > 0 && a < 360) els.push(G.angle([0, 0], [1, 0], G.pol([0, 0], 1, a), a + '°', 20));
      return { els: els, opts: { h: 190, l: 190 }, texte: d.simple ? 'Partie colorée : ' + FRACTIONS[v[0] + 1][1] + '. Calcule d\'abord avec le disque entier.' : 'Partie colorée : ' + a + ' degrés sur 360.', classe: 'info' };
    }
  };

  /* ---------- Pythagore : { a, b, u, cherche: 'c' ou 'b', c } ---------- */
  var pythagore = {
    reglages: function (d) {
      return d.cherche === 'c' ? [{ nom: 'Premier côté de l\'angle droit', min: 1, max: 15, pas: 1, val: 3, but: d.a, dit: function (x) { return m(x, d.u); } }, { nom: 'Second côté de l\'angle droit', min: 1, max: 15, pas: 1, val: 3, but: d.b, dit: function (x) { return m(x, d.u); } }]
        : [{ nom: 'Carré à enlever', options: ['Montrer les trois carrés', 'Enlever le carré connu'], val: 0, but: 1 }];
    },
    dessin: function (d, v) {
      var a = d.cherche === 'c' ? v[0] : d.a, b = d.cherche === 'c' ? v[1] : d.b, A = [0, 0], B = [a, 0], C = [0, b];
      var ca = [A, B, [a, -a], [0, -a]], cb = [A, C, [-b, b], [-b, 0]], cc = [B, C, [b, b + a], [a + b, a]], q = d.u + '²';
      var enleve = d.cherche !== 'c' && v[0] === 1;
      var els = [G.poly([A, B, C], 'pale'), G.poly(ca, enleve ? 'trou' : 'plein'), G.poly(cb, 'plein2'), G.poly(cc, 'plein3'), G.droit(A, B, C)];
      function t(p, x) { return G.texte(G.centre(p), x); }
      els.push(t(ca, tn(a * a)), t(cb, d.cherche === 'c' ? tn(b * b) : '?'), t(cc, d.cherche === 'c' ? '?' : tn(d.c * d.c)));
      var L = d.cherche === 'c' ? 15 : null, cadre = L ? null : [-b, -a, a + b, a + b];
      if (L) { var s = Math.max(a, b); cadre = [-s, -s, 2 * s, 2 * s]; }
      return { els: els, opts: { cadre: cadre, marge: 6, l: 260, h: 260 },
        texte: d.cherche === 'c' ? 'Aires des petits carrés : ' + m(a * a, q) + ' et ' + m(b * b, q) + '. Quelle est l\'aire du grand carré, puis son côté ?' : enleve ? 'Le grand carré a la même aire que les deux petits ensemble : enlève l\'aire connue.' : 'Le grand carré est celui de l\'hypoténuse.', classe: 'info' };
    }
  };

  /* ---------- solide à tourner : { sol: [nom, dimensions…], cotes } ---------- */
  function regulier(n, r, dec) { var t = []; for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n + (dec || 0); t.push([r * Math.cos(a), r * Math.sin(a)]); } return t; }
  function solide(s) {
    switch (s[0]) {
      case 'pave': return G.pave3(s[1], s[2], s[3]);
      case 'prisme': return G.prisme3(typeof s[1] === 'number' ? regulier(s[1], s[2]) : s[1], s[3]);
      case 'couche': return G.prismeCouche3(s[1], s[2]);
      case 'cylindre': return G.cylindre3(s[1], s[2]);
      case 'cone': return G.cone3(s[1], s[2]);
      case 'pyramide': return G.pyramide3(typeof s[1] === 'number' ? regulier(s[1], s[2], Math.PI / s[1]) : s[1], s[4] || [0, 0, s[3]]);
    }
    throw new Error('solide inconnu : ' + s[0]);
  }
  var tourner = {
    reglages: function () { return [{ nom: 'Tourner', min: -90, max: 90, pas: 5, val: -30, but: 20, dit: function () { return ''; } }, { nom: 'Incliner', min: 0, max: 80, pas: 5, val: 20, but: 45, dit: function () { return ''; } }]; },
    dessin: function (d, v) {
      var S = solide(d.sol), c = G.centre(S.pts.map(function (p) { return [p[0], p[1]]; })), zm = 0, R = 0;
      S.pts.forEach(function (p) { zm = Math.max(zm, p[2]); });
      S.pts = S.pts.map(function (p) { var q = [p[0] - c[0], p[1] - c[1], p[2] - zm / 2]; R = Math.max(R, Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2])); return q; });
      return { els: G.vue3(S, { lac: v[0], inc: v[1], cotes: d.cotes }), opts: { cadre: [-R, -R, R, R], marge: 14, l: 230, h: 230 }, texte: 'Les arêtes cachées sont en pointillés. Fais tourner le solide pour vérifier.', classe: '' };
    }
  };

  /* ---------- développement qui se plie : { dev: [nom, dimensions…] } ---------- */
  /** Arbre des faces : { pts (à plat), ar: arête commune avec la face parente, an: angle de pliage, enf } */
  function patron(d) {
    var a = d[1], b = d[2], c = d[3];
    if (d[0] === 'pave') return { pts: [[0, 0], [a, 0], [a, b], [0, b]], enf: [
      { pts: [[0, 0], [a, 0], [a, -c], [0, -c]], ar: [[0, 0], [a, 0]], an: 90 }, { pts: [[a, 0], [a, b], [a + c, b], [a + c, 0]], ar: [[a, 0], [a, b]], an: 90 }, { pts: [[0, 0], [0, b], [-c, b], [-c, 0]], ar: [[0, 0], [0, b]], an: 90 },
      { pts: [[0, b], [a, b], [a, b + c], [0, b + c]], ar: [[0, b], [a, b]], an: 90, enf: [{ pts: [[0, b + c], [a, b + c], [a, 2 * b + c], [0, 2 * b + c]], ar: [[0, b + c], [a, b + c]], an: 90 }] }] };
    if (d[0] === 'prisme') { // base : triangle rectangle de côtés a et b ; hauteur c. Face du bas : a × c
      var h = Math.sqrt(a * a + b * b), t = Math.atan2(b, a) * 180 / Math.PI;
      return { pts: [[0, 0], [a, 0], [a, c], [0, c]], enf: [
        { pts: [[0, 0], [0, c], [-b, c], [-b, 0]], ar: [[0, 0], [0, c]], an: 90 }, { pts: [[a, 0], [a, c], [a + h, c], [a + h, 0]], ar: [[a, 0], [a, c]], an: 180 - t },
        { pts: [[0, 0], [a, 0], [0, -b]], ar: [[0, 0], [a, 0]], an: 90 }, { pts: [[0, c], [a, c], [0, c + b]], ar: [[0, c], [a, c]], an: 90 }] };
    }
    // pyramide à base carrée : côté a, hauteur b
    var s = Math.sqrt(a * a / 4 + b * b), g = 180 - Math.atan2(b, a / 2) * 180 / Math.PI, m2 = a / 2;
    return { pts: [[0, 0], [a, 0], [a, a], [0, a]], enf: [{ pts: [[0, 0], [a, 0], [m2, -s]], ar: [[0, 0], [a, 0]], an: g }, { pts: [[a, 0], [a, a], [a + s, m2]], ar: [[a, 0], [a, a]], an: g }, { pts: [[a, a], [0, a], [m2, a + s]], ar: [[a, a], [0, a]], an: g }, { pts: [[0, a], [0, 0], [-s, m2]], ar: [[0, a], [0, 0]], an: g }] };
  }
  function tournerAutour(P, p, q, deg) { // axe pq dans le plan z = 0
    var u = G.unit([q[0] - p[0], q[1] - p[1]]), t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), x = P[0] - p[0], y = P[1] - p[1], z = P[2], k = (u[0] * x + u[1] * y) * (1 - c);
    return [p[0] + x * c + u[1] * z * s + u[0] * k, p[1] + y * c - u[0] * z * s + u[1] * k, z * c + (u[0] * y - u[1] * x) * s];
  }
  /** Faces du patron plié à la fraction t (0 à plat, 1 fermé). */
  function plier(n, t) {
    var l = [n.pts.map(function (p) { return [p[0], p[1], 0]; })];
    (n.enf || []).forEach(function (e) {
      var g = G.centre(e.pts), p = e.ar[0], q = e.ar[1], cote = (q[0] - p[0]) * (g[1] - p[1]) - (q[1] - p[1]) * (g[0] - p[0]), sens = cote > 0 ? 1 : -1;
      plier(e, t).forEach(function (f) { l.push(f.map(function (P) { return tournerAutour(P, p, q, sens * e.an * t); })); });
    });
    return l;
  }
  var pliage = {
    reglages: function () { return [{ nom: 'Plier le développement', min: 0, max: 100, pas: 5, val: 0, but: 100, dit: function (x) { return x === 0 ? 'à plat' : x === 100 ? 'fermé' : x + ' %'; } }]; },
    dessin: function (d, v) {
      var t = v[0] / 100, arbre = patron(d.dev), F = plier(arbre, t), plat = plier(arbre, 0), X = [], Y = [];
      plat.forEach(function (f) { f.forEach(function (p) { X.push(p[0]); Y.push(p[1]); }); });
      var c = [(Math.min.apply(null, X) + Math.max.apply(null, X)) / 2, (Math.min.apply(null, Y) + Math.max.apply(null, Y)) / 2], R = Math.max(Math.max.apply(null, X) - c[0], Math.max.apply(null, Y) - c[1]);
      var P = F.map(function (f) { return f.map(function (p) { return G.projeter([p[0] - c[0], p[1] - c[1], p[2]], -28 * t, 90 - 62 * t); }); });
      function prof(f) { return f.reduce(function (s, p) { return s + p[2]; }, 0) / f.length; }
      P = P.map(function (f, i) { return { f: f, i: i }; }).sort(function (x, y) { return prof(y.f) - prof(x.f); });
      return { els: P.map(function (x) { return G.poly(x.f.map(function (p) { return [p[0], p[1]]; }), x.i === 0 ? 'pli base' : 'pli'); }), opts: { cadre: [-R, -R, R, R], marge: 8, l: 250, h: 250 }, texte: t === 0 ? 'La face plus foncée reste posée sur la table.' : t < 1 ? 'Continue de plier.' : 'Le solide est fermé.', classe: t === 1 ? 'juste' : '' };
    }
  };

  /* ---------- Thalès : { k, ab, bc, u } : la parallèle MN glisse dans le triangle ABC ---------- */
  var thales = {
    reglages: function (d) { return [{ nom: 'Position de la parallèle', min: 0.1, max: 1, pas: 0.05, val: 1, but: d.k, dit: function (x) { return 'AM : AB = ' + tn(Math.round(x * 100) / 100); } }]; },
    dessin: function (d, v) {
      var A = [3, 6], B = [0, 0], C = [9, 0], k = v[0]; function p(X) { return [A[0] + k * (X[0] - A[0]), A[1] + k * (X[1] - A[1])]; }
      var M = p(B), N = p(C);
      return { els: [G.poly([A, B, C], 'pale'), G.poly([A, M, N]), G.trait(M, N, 'fort2'), G.texte(A, 'A', [0, 1], 'nom'), G.texte(B, 'B', [-1, -0.4], 'nom'), G.texte(C, 'C', [1, -0.4], 'nom'), G.texte([4.5, 0], 'BC = ' + m(d.bc, d.u), [0, -1])].concat(k < 0.97 ? [G.texte(M, 'M', [-1, 0.2], 'nom'), G.texte(N, 'N', [1, 0.2], 'nom')] : []), opts: { l: 270, h: 180 }, texte: 'Rapport AM : AB = ' + tn(Math.round(k * 100) / 100) + '. MN et BC sont dans le même rapport.', classe: 'info' };
    }
  };

  /* ---------- homothétie : { k, p: polygone (centre O à l'origine) } ---------- */
  var homothetie = {
    reglages: function (d) { return [{ nom: 'Rapport d\'homothétie', min: -3, max: 3, pas: 0.5, val: 1, but: d.k, dit: function (x) { return tn(x); } }]; },
    dessin: function (d, v) {
      var k = v[0], I = d.p.map(function (q) { return [q[0] * k, q[1] * k]; }), L = ['A', 'B', 'C', 'D'], R = 0;
      d.p.forEach(function (q) { R = Math.max(R, Math.abs(q[0]), Math.abs(q[1])); }); R *= 3;
      var els = quadrillage(-R, -R, R, R);
      d.p.forEach(function (q, i) { els.push(G.trait([-3 * q[0], -3 * q[1]], [3 * q[0], 3 * q[1]], 'cache')); if (k) els.push(G.point(I[i], '')); });
      els.push(G.poly(d.p, 'pale'));
      if (k) els.push(G.poly(I)); els.push(G.point([0, 0], 'O', [1, -0.8]));
      return { els: els.concat(G.sommets(d.p, L)), opts: { cadre: [-R, -R, R, R], marge: 4, l: 290, h: 290 }, texte: k === 0 ? 'Avec un rapport nul, tous les points se placent sur O.' : k < 0 ? 'Rapport négatif : l\'image est de l\'autre côté du centre O.' : Math.abs(k) > 1 ? 'L\'image est agrandie.' : k === 1 ? 'L\'image est confondue avec la figure.' : 'L\'image est réduite.', classe: 'info' };
    }
  };

  /* ---------- angle inscrit : { a: angle au centre, montre: 'centre' | 'inscrit' } ---------- */
  var inscrit = {
    reglages: function (d) { return [{ nom: 'Déplacer M sur le cercle', min: 10, max: 90, pas: 5, val: 75, but: 30, dit: function () { return ''; } }]; },
    dessin: function (d, v) {
      var O0 = [0, 0], g = -90 - d.a / 2, A = G.pol(O0, 1, g), B = G.pol(O0, 1, g + d.a), M = G.pol(O0, 1, g + d.a + (360 - d.a) * v[0] / 100);
      var els = [G.poly(G.arc(O0, 1, 0, 360), 'vide'), G.courbe(G.arc(O0, 1, g, g + d.a), 'fort')];
      if (d.a !== 180) els.push(G.angle(O0, A, G.pol(O0, 1, g + d.a / 2), '', 20, 'un'), G.angle(O0, G.pol(O0, 1, g + d.a / 2), B, '', 25, 'deux'), G.trait(O0, G.pol(O0, 1, g + d.a / 2), 'cache'));
      els.push(G.trait(A, O0, 'fort2'), G.trait(O0, B, 'fort2'), G.trait(A, M, 'fort1'), G.trait(M, B, 'fort1'), G.angle(M, A, B, '', 24, 'un'), G.texte(A, 'A', [-0.7, -0.8], 'nom'), G.texte(B, 'B', [0.7, -0.8], 'nom'), G.point(M, 'M', M), G.point(O0, 'O', [0, 1]));
      return { els: els, opts: { l: 200, h: 200 }, texte: d.a === 180 ? 'AB est un diamètre. Déplace M : l\'angle en M garde toujours la même mesure.' : 'L\'angle inscrit AMB ne change pas quand M se déplace. Il entre exactement deux fois dans l\'angle au centre AOB.', classe: 'info' };
    }
  };

  /* ---------- double graduation : { x: { u, max, pas, but }, y: { u, max, pas }, k: y pour 1 x } ---------- */
  var graduation = {
    reglages: function (d) { return [{ nom: 'Déplacer le repère', min: 0, max: d.x.max, pas: d.x.fin || d.x.pas, val: 0, but: d.x.but, dit: function (x) { return m(x, d.x.u); } }]; },
    dessin: function (d, v) {
      var L = 10, els = [G.trait([0, 1], [L, 1], 'arete'), G.trait([0, 0], [L, 0], 'arete')], X = L / d.x.max, i;
      for (i = 0; i <= d.x.max / d.x.pas + 1e-9; i++) els.push(G.trait([i * d.x.pas * X, 0.92], [i * d.x.pas * X, 1.08], 'arete'), G.texte([i * d.x.pas * X, 1], tn(i * d.x.pas), [0, 1.3]));
      var ym = d.k * d.x.max;
      for (i = 0; i * d.y.pas <= ym + 1e-9; i++) els.push(G.trait([i * d.y.pas / ym * L, -0.08], [i * d.y.pas / ym * L, 0.08], 'arete'), G.texte([i * d.y.pas / ym * L, 0], tn(i * d.y.pas), [0, -1.3]));
      els.push(G.trait([v[0] * X, -0.12], [v[0] * X, 1.12], 'fort1'));
      return { els: els, opts: { cadre: [0, -0.2, L, 1.2], l: 300, h: 60, zoom: 1.2, marge: 26, note: 'En haut : ' + d.x.u + '. En bas : ' + d.y.u + '.' }, texte: 'Repère placé à ' + m(v[0], d.x.u) + '. Lis la valeur correspondante sur la droite du bas.', classe: 'info' };
    }
  };

  return { SCENES: { hauteur: hauteur, decoupage: decoupage, secteur: secteur, pythagore: pythagore, tourner: tourner, pliage: pliage, thales: thales, homothetie: homothetie, inscrit: inscrit, graduation: graduation }, solide: solide, regulier: regulier, patron: patron, plier: plier };
});
