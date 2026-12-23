/*
 * geometrie/js/figures.js — dessin des figures en SVG (texte), sans DOM
 * ----------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoFigures ». Node : require.
 * Les figures sont décrites en coordonnées mathématiques (axe des y vers le haut),
 * puis mises à l'échelle pour tenir dans le cadre. Les couleurs passent par des classes
 * CSS (geometrie.css) : la figure s'adapte au thème clair ou sombre.
 *
 *   GeoFigures.dessin(def) -> '<svg …>…</svg>'
 *   def = {
 *     points: { A: [x, y], … },
 *     etiquettes: ['A', 'B', …]          points dont on écrit le nom (défaut : tous sauf ceux qui commencent par « _ »)
 *     visibles: ['A', …]                 points marqués d'une croix (défaut : aucun)
 *     polygones: [['A','B','C'], …]      contour fermé (classe « fig-poly »)
 *     segments: [['A','B', { pointille, marque: 1|2|3, classe }], …]   marque = petits traits de segments isométriques
 *     droites: [['A','B', { classe, nom }], …]      droite prolongée jusqu'au bord du cadre
 *     demiDroites: [['A','B', { classe }], …]       d'origine A, passant par B
 *     anglesDroits: [['A','B','C'], …]   petit carré en B
 *     arcs (option trait: n = petits traits en travers, angles isométriques): [['A','B','C', { marque: 1|2|3, texte, rentrant }], …]   arc d'angle en B, de BA vers BC (sens direct)
 *     cercles: [{ centre: 'O', rayon: r, classe, pointille }]
 *     arcsCercle: [{ centre: 'O', rayon, de: angle°, a: angle° }]
 *     textes: [{ x, y, t }]
 *     grille: [L, H]                     quadrillage de (0, 0) à (L, H), sous la figure
 *     segments : option fleche (pointe en B, pour un vecteur)
 *     titre: texte alternatif (accessibilité)
 *   }
 *   GeoFigures.rapporteur(def) -> SVG d'un angle posé sur un rapporteur (deux graduations)
 *   Outils de calcul : rot, distance, angleEn (angle en degrés en un sommet), milieu, pied, intersection.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique();
  else racine.GeoFigures = fabrique();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var LARGEUR = 320, HAUTEUR = 220, MARGE = 26;

  /* ---------- géométrie analytique ---------- */
  function rad(a) { return a * Math.PI / 180; }
  function rot(p, angle, centre) {
    var c = centre || [0, 0], a = rad(angle), x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  }
  function distance(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1]); }
  function milieu(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  /** Angle ABC en degrés (0 à 180). */
  function angleEn(a, b, c) {
    var u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    var cos = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(v[0], v[1]));
    return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
  }
  /** Pied de la perpendiculaire issue de p sur la droite (a, b). */
  function pied(p, a, b) {
    var d = [b[0] - a[0], b[1] - a[1]], t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [a[0] + t * d[0], a[1] + t * d[1]];
  }
  /** Intersection des droites (a, b) et (c, d), null si parallèles. */
  function intersection(a, b, c, d) {
    var r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0];
    if (Math.abs(den) < 1e-12) return null;
    var t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den;
    return [a[0] + t * r[0], a[1] + t * r[1]];
  }
  function direction(a, b) { return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; }

  /* ---------- mise à l'échelle ---------- */
  function cadre(def) {
    var pts = Object.keys(def.points).map(function (k) { return def.points[k]; });
    (def.cercles || []).forEach(function (c) {
      var o = def.points[c.centre];
      pts.push([o[0] - c.rayon, o[1] - c.rayon], [o[0] + c.rayon, o[1] + c.rayon]);
    });
    var xs = pts.map(function (p) { return p[0]; }), ys = pts.map(function (p) { return p[1]; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var w = def.largeur || LARGEUR, h = def.hauteur || HAUTEUR;
    var k = Math.min((w - 2 * MARGE) / Math.max(maxX - minX, 1e-6), (h - 2 * MARGE) / Math.max(maxY - minY, 1e-6));
    var ox = (w - k * (maxX - minX)) / 2, oy = (h - k * (maxY - minY)) / 2;
    return {
      w: w, h: h, k: k,
      p: function (q) { return [ox + k * (q[0] - minX), h - (oy + k * (q[1] - minY))]; }
    };
  }
  function n(x) { return Math.round(x * 10) / 10; }
  function pt(c) { return n(c[0]) + ',' + n(c[1]); }
  function echapper(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /** Prolonge le segment (a, b) jusqu'au bord du cadre (coordonnées écran). */
  function prolonger(a, b, w, h) {
    var d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]);
    d = [d[0] / L, d[1] / L];
    var ts = [];
    [[0, 'x'], [w, 'x'], [0, 'y'], [h, 'y']].forEach(function (b2) {
      var i = b2[1] === 'x' ? 0 : 1;
      if (Math.abs(d[i]) > 1e-9) ts.push((b2[0] - a[i]) / d[i]);
    });
    var dedans = ts.filter(function (t) { var x = a[0] + t * d[0], y = a[1] + t * d[1]; return x >= -0.5 && x <= w + 0.5 && y >= -0.5 && y <= h + 0.5; });
    var t1 = Math.min.apply(null, dedans), t2 = Math.max.apply(null, dedans);
    return [[a[0] + t1 * d[0], a[1] + t1 * d[1]], [a[0] + t2 * d[0], a[1] + t2 * d[1]], t1, t2];
  }

  function marqueSegment(a, b, nb) {
    var m = milieu(a, b), d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]);
    var u = [d[0] / L, d[1] / L], v = [-u[1], u[0]], t = '';
    for (var i = 0; i < nb; i++) {
      var o = (i - (nb - 1) / 2) * 4;
      var c = [m[0] + u[0] * o, m[1] + u[1] * o];
      t += '<line class="fig-marque" x1="' + n(c[0] - v[0] * 6 - u[0] * 2) + '" y1="' + n(c[1] - v[1] * 6 - u[1] * 2) + '" x2="' + n(c[0] + v[0] * 6 + u[0] * 2) + '" y2="' + n(c[1] + v[1] * 6 + u[1] * 2) + '"/>';
    }
    return t;
  }

  /**
   * Direction du nom d'un point : loin de tous les traits qui passent par ce point
   * (segments, côtés, droites, demi-droites), et plutôt vers l'extérieur de la figure.
   */
  function placerNom(p, dehors, traits) {
    var dirs = [];
    traits.forEach(function (t) {
      var a = t[0], b = t[1], ab = [b[0] - a[0], b[1] - a[1]], L2 = ab[0] * ab[0] + ab[1] * ab[1];
      if (L2 < 1e-6) return;
      var u = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / L2));
      var pr = [a[0] + u * ab[0], a[1] + u * ab[1]];
      if (Math.hypot(pr[0] - p[0], pr[1] - p[1]) > 1.5) return;
      [a, b].forEach(function (bout) { if (Math.hypot(bout[0] - p[0], bout[1] - p[1]) > 2) dirs.push(Math.atan2(bout[1] - p[1], bout[0] - p[0])); });
    });
    if (!dirs.length) return dehors;
    var meilleur = null, score = -1e9;
    for (var g = 0; g < 360; g += 5) {
      var c = rad(g), ecart = Math.PI;
      dirs.forEach(function (x) { var e = Math.abs(((c - x) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); if (e < ecart) ecart = e; });
      var v = [Math.cos(c), Math.sin(c)], sc = Math.min(ecart, rad(60)) * 100 + 20 * (v[0] * dehors[0] + v[1] * dehors[1]);
      if (sc > score) { score = sc; meilleur = v; }
    }
    return meilleur;
  }

  function dessin(def) {
    var C = cadre(def), P = {}, s = [], traits = []; // traits : [a, b] en coordonnées écran, pour placer les noms
    function trait(a, b) { traits.push([a, b]); }
    Object.keys(def.points).forEach(function (k) { P[k] = C.p(def.points[k]); });
    s.push('<svg xmlns="http://www.w3.org/2000/svg" class="figure-geo" viewBox="0 0 ' + C.w + ' ' + C.h + '" role="img" aria-label="' + echapper(def.titre || 'Figure') + '">');
    if (def.grille) { // quadrillage sous la figure, de (0, 0) à (L, H)
      for (var gx = 0; gx <= def.grille[0]; gx++) { var g1 = C.p([gx, 0]), g2 = C.p([gx, def.grille[1]]); s.push('<line class="fig-grille" x1="' + n(g1[0]) + '" y1="' + n(g1[1]) + '" x2="' + n(g2[0]) + '" y2="' + n(g2[1]) + '"/>'); }
      for (var gy = 0; gy <= def.grille[1]; gy++) { var g3 = C.p([0, gy]), g4 = C.p([def.grille[0], gy]); s.push('<line class="fig-grille" x1="' + n(g3[0]) + '" y1="' + n(g3[1]) + '" x2="' + n(g4[0]) + '" y2="' + n(g4[1]) + '"/>'); }
    }
    (def.cercles || []).forEach(function (c) {
      s.push('<circle class="fig-cercle' + (c.classe ? ' ' + c.classe : '') + (c.pointille ? ' fig-pointille' : '') + '" cx="' + n(P[c.centre][0]) + '" cy="' + n(P[c.centre][1]) + '" r="' + n(c.rayon * C.k) + '"/>');
    });
    (def.arcsCercle || []).forEach(function (c) {
      var o = P[c.centre], r = c.rayon * C.k;
      var a1 = [o[0] + r * Math.cos(rad(c.de)), o[1] - r * Math.sin(rad(c.de))], a2 = [o[0] + r * Math.cos(rad(c.a)), o[1] - r * Math.sin(rad(c.a))];
      var grand = ((c.a - c.de + 360) % 360) > 180 ? 1 : 0;
      s.push('<path class="fig-arc-cercle' + (c.classe ? ' ' + c.classe : '') + '" d="M' + pt(a1) + ' A' + n(r) + ',' + n(r) + ' 0 ' + grand + ' 0 ' + pt(a2) + '"/>');
    });
    (def.polygones || []).forEach(function (pg) {
      var liste = pg.sommets || pg;
      s.push('<polygon class="fig-poly' + (pg.classe ? ' ' + pg.classe : '') + '" points="' + liste.map(function (k) { return pt(P[k]); }).join(' ') + '"/>');
      liste.forEach(function (k, i) { trait(P[k], P[liste[(i + 1) % liste.length]]); });
    });
    (def.droites || []).forEach(function (d) {
      var e = prolonger(P[d[0]], P[d[1]], C.w, C.h), o = d[2] || {};
      s.push('<line class="fig-droite' + (o.classe ? ' ' + o.classe : '') + (o.pointille ? ' fig-pointille' : '') + '" x1="' + n(e[0][0]) + '" y1="' + n(e[0][1]) + '" x2="' + n(e[1][0]) + '" y2="' + n(e[1][1]) + '"/>');
      if (o.nom) {
        // nom de la droite près d'un bout (o.nomDebut : l'autre bout), décalé perpendiculairement au trait
        var bout = o.nomDebut ? 0 : 1, autre = 1 - bout;
        var q = [e[bout][0] + (e[autre][0] - e[bout][0]) * 0.07, e[bout][1] + (e[autre][1] - e[bout][1]) * 0.07];
        var dd = [e[1][0] - e[0][0], e[1][1] - e[0][1]], ld = Math.hypot(dd[0], dd[1]), perp = [dd[1] / ld, -dd[0] / ld];
        if (perp[1] > 0 || (perp[1] === 0 && perp[0] < 0)) perp = [-perp[0], -perp[1]]; // plutôt au-dessus du trait
        s.push('<text class="fig-nom-droite" text-anchor="middle" x="' + n(q[0] + perp[0] * 12) + '" y="' + n(q[1] + perp[1] * 12 + 5) + '">' + echapper(o.nom) + '</text>');
      }
      trait(e[0], e[1]);
    });
    (def.demiDroites || []).forEach(function (d) {
      var e = prolonger(P[d[0]], P[d[1]], C.w, C.h), o = d[2] || {}, fin = e[3] > 0 ? e[1] : e[0];
      s.push('<line class="fig-droite' + (o.classe ? ' ' + o.classe : '') + '" x1="' + pt(P[d[0]]).replace(',', '" y1="') + '" x2="' + n(fin[0]) + '" y2="' + n(fin[1]) + '"/>');
      trait(P[d[0]], fin);
    });
    (def.segments || []).forEach(function (sg) {
      var o = sg[2] || {}, a = P[sg[0]], b = P[sg[1]];
      s.push('<line class="fig-segment' + (o.classe ? ' ' + o.classe : '') + (o.pointille ? ' fig-pointille' : '') + '" x1="' + n(a[0]) + '" y1="' + n(a[1]) + '" x2="' + n(b[0]) + '" y2="' + n(b[1]) + '"/>');
      if (!/fig-grille/.test(o.classe || '')) trait(a, b); // la grille ne gêne pas le placement des noms
      if (o.marque) s.push(marqueSegment(a, b, o.marque));
      if (o.fleche) { // pointe de flèche en b (vecteur)
        var df = [b[0] - a[0], b[1] - a[1]], lf = Math.hypot(df[0], df[1]), uf = [df[0] / lf, df[1] / lf], nf = [-uf[1], uf[0]];
        s.push('<path class="fig-fleche' + (o.classe ? ' ' + o.classe : '') + '" d="M' + pt(b) + ' L' + pt([b[0] - uf[0] * 11 + nf[0] * 5, b[1] - uf[1] * 11 + nf[1] * 5]) + ' L' + pt([b[0] - uf[0] * 11 - nf[0] * 5, b[1] - uf[1] * 11 - nf[1] * 5]) + ' Z"/>');
      }
      if (o.texte) {
        var m = milieu(a, b), d2 = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d2[0], d2[1]), v = [d2[1] / L, -d2[0] / L];
        if (o.cote === -1) v = [-v[0], -v[1]];
        s.push('<text class="fig-cote" text-anchor="middle" x="' + n(m[0] + v[0] * 13) + '" y="' + n(m[1] + v[1] * 13 + 4) + '">' + echapper(o.texte) + '</text>');
      }
    });
    (def.marques || []).forEach(function (mq) { s.push(marqueSegment(P[mq[0]], P[mq[1]], mq[2] || 1)); });
    (def.anglesDroits || []).forEach(function (ad) {
      var a = P[ad[0]], b = P[ad[1]], c = P[ad[2]], t = 9;
      var u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      u = [u[0] / lu * t, u[1] / lu * t]; v = [v[0] / lv * t, v[1] / lv * t];
      s.push('<path class="fig-angle-droit" d="M' + pt([b[0] + u[0], b[1] + u[1]]) + ' L' + pt([b[0] + u[0] + v[0], b[1] + u[1] + v[1]]) + ' L' + pt([b[0] + v[0], b[1] + v[1]]) + '"/>');
    });
    (def.arcs || []).forEach(function (ar) {
      var a = P[ar[0]], b = P[ar[1]], c = P[ar[2]], o = ar[3] || {};
      // angles écran : y vers le bas, donc on inverse
      var d1 = Math.atan2(-(a[1] - b[1]), a[0] - b[0]) * 180 / Math.PI, d2 = Math.atan2(-(c[1] - b[1]), c[0] - b[0]) * 180 / Math.PI;
      var balayage = ((d2 - d1) % 360 + 360) % 360;
      if (!o.rentrant && balayage > 180) { var tmp = d1; d1 = d2; d2 = tmp; balayage = 360 - balayage; }
      var nb = o.marque || 1;
      for (var i = 0; i < nb; i++) {
        var r = (o.rayon || 18) + i * 4;
        var p1 = [b[0] + r * Math.cos(rad(d1)), b[1] - r * Math.sin(rad(d1))], p2 = [b[0] + r * Math.cos(rad(d2)), b[1] - r * Math.sin(rad(d2))];
        s.push('<path class="fig-arc' + (o.classe ? ' ' + o.classe : '') + '" d="M' + pt(p1) + ' A' + r + ',' + r + ' 0 ' + (balayage > 180 ? 1 : 0) + ' 0 ' + pt(p2) + '"/>');
      }
      // petits traits en travers de l'arc : codage des angles isométriques
      for (var t = 0; t < (o.trait || 0); t++) {
        var at = d1 + balayage / 2 + (t - ((o.trait || 0) - 1) / 2) * 7, r0 = (o.rayon || 18) - 5, r1 = (o.rayon || 18) + 5;
        s.push('<line class="fig-marque" x1="' + n(b[0] + r0 * Math.cos(rad(at))) + '" y1="' + n(b[1] - r0 * Math.sin(rad(at))) + '" x2="' + n(b[0] + r1 * Math.cos(rad(at))) + '" y2="' + n(b[1] - r1 * Math.sin(rad(at))) + '"/>');
      }
      if (o.texte) {
        var mil = d1 + balayage / 2, rt = (o.rayon || 18) + (nb - 1) * 4 + 13;
        s.push('<text class="fig-texte-angle" text-anchor="middle" x="' + n(b[0] + rt * Math.cos(rad(mil))) + '" y="' + n(b[1] - rt * Math.sin(rad(mil)) + 4) + '">' + echapper(o.texte) + '</text>');
      }
    });
    (def.visibles || []).forEach(function (k) {
      var p = P[k];
      s.push('<path class="fig-point" d="M' + n(p[0] - 3.5) + ',' + n(p[1] - 3.5) + ' l7,7 M' + n(p[0] + 3.5) + ',' + n(p[1] - 3.5) + ' l-7,7"/>');
    });
    // noms des points, poussés à l'extérieur de la figure (centre = moyenne des points nommés)
    var noms = def.etiquettes || Object.keys(def.points).filter(function (k) { return k.charAt(0) !== '_'; });
    var centre = [0, 0];
    noms.forEach(function (k) { centre[0] += P[k][0] / noms.length; centre[1] += P[k][1] / noms.length; });
    noms.forEach(function (k) {
      var p = P[k], d = [p[0] - centre[0], p[1] - centre[1]], L = Math.hypot(d[0], d[1]);
      var dec = (def.decalages || {})[k];
      if (dec) d = [Math.cos(rad(dec)), -Math.sin(rad(dec))];
      else d = placerNom(p, L < 1e-6 ? [0, -1] : [d[0] / L, d[1] / L], traits);
      s.push('<text class="fig-nom" text-anchor="middle" x="' + n(p[0] + d[0] * 13) + '" y="' + n(p[1] + d[1] * 13 + 5) + '">' + echapper(k) + '</text>');
    });
    (def.textes || []).forEach(function (t) {
      var p = C.p([t.x, t.y]);
      s.push('<text class="fig-texte" text-anchor="middle" x="' + n(p[0]) + '" y="' + n(p[1]) + '">' + echapper(t.t) + '</text>');
    });
    s.push('</svg>');
    return s.join('');
  }

  /**
   * Angle posé sur un rapporteur à double graduation.
   * def = { mesure (degrés, 0 à 180), depart: 0 (côté sur le 0° de droite) ou 180 (côté sur le 0° de gauche), nom: ['A','O','B'] }
   * Graduation extérieure : 0° à droite ; graduation intérieure : 0° à gauche.
   */
  function rapporteur(def) {
    var w = 320, h = 200, o = [160, 170], R = 130, s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" class="figure-geo rapporteur" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Angle posé sur un rapporteur">');
    s.push('<path class="rap-fond" d="M' + (o[0] - R) + ',' + o[1] + ' A' + R + ',' + R + ' 0 0 1 ' + (o[0] + R) + ',' + o[1] + ' Z"/>');
    for (var a = 0; a <= 180; a++) {
      var long = a % 10 === 0 ? 12 : a % 5 === 0 ? 8 : 4, c = Math.cos(rad(a)), sn = Math.sin(rad(a));
      s.push('<line class="rap-trait" x1="' + n(o[0] + R * c) + '" y1="' + n(o[1] - R * sn) + '" x2="' + n(o[0] + (R - long) * c) + '" y2="' + n(o[1] - (R - long) * sn) + '"/>');
      if (a % 10 === 0) {
        s.push('<text class="rap-ext" text-anchor="middle" x="' + n(o[0] + (R - 21) * c) + '" y="' + n(o[1] - (R - 21) * sn + 3) + '">' + a + '</text>');
        s.push('<text class="rap-int" text-anchor="middle" x="' + n(o[0] + (R - 37) * c) + '" y="' + n(o[1] - (R - 37) * sn + 3) + '">' + (180 - a) + '</text>');
      }
    }
    s.push('<line class="rap-trait" x1="' + (o[0] - R) + '" y1="' + o[1] + '" x2="' + (o[0] + R) + '" y2="' + o[1] + '"/>');
    // côtés de l'angle (dépassent le rapporteur)
    var dep = def.depart === 180 ? 180 : 0, fin = def.depart === 180 ? 180 - def.mesure : def.mesure, L = R + 18;
    var p1 = [o[0] + L * Math.cos(rad(dep)), o[1] - L * Math.sin(rad(dep))], p2 = [o[0] + L * Math.cos(rad(fin)), o[1] - L * Math.sin(rad(fin))];
    s.push('<line class="rap-cote" x1="' + o[0] + '" y1="' + o[1] + '" x2="' + n(p1[0]) + '" y2="' + n(p1[1]) + '"/>');
    s.push('<line class="rap-cote" x1="' + o[0] + '" y1="' + o[1] + '" x2="' + n(p2[0]) + '" y2="' + n(p2[1]) + '"/>');
    var nm = def.nom || ['A', 'O', 'B'];
    s.push('<text class="fig-nom" text-anchor="middle" x="' + n(p1[0] + (dep === 0 ? -6 : 6)) + '" y="' + n(p1[1] + 16) + '">' + nm[0] + '</text>');
    s.push('<text class="fig-nom" text-anchor="middle" x="' + o[0] + '" y="' + (o[1] + 18) + '">' + nm[1] + '</text>');
    s.push('<text class="fig-nom" text-anchor="middle" x="' + n(p2[0] + 10 * Math.cos(rad(fin))) + '" y="' + n(p2[1] - 10 * Math.sin(rad(fin)) + 4) + '">' + nm[2] + '</text>');
    s.push('<circle class="rap-centre" cx="' + o[0] + '" cy="' + o[1] + '" r="2.5"/>');
    s.push('</svg>');
    return s.join('');
  }

  return {
    dessin: dessin, rapporteur: rapporteur,
    rot: rot, distance: distance, milieu: milieu, angleEn: angleEn, pied: pied, intersection: intersection, direction: direction
  };
});
