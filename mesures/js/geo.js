/*
 * mesures/js/geo.js — figures et fabrique de questions des modules B à G
 * -----------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : objet global « MesuresGeo ». Node : require.
 *
 * 1. FIGURES : une figure est une liste d'éléments en coordonnées mathématiques (y vers le haut) ;
 *    svg(figure) rend le texte SVG, inséré tel quel dans l'énoncé. Les figures sont donc
 *    toujours dessinées d'après les données de la question.
 * 2. SITUATIONS : un générateur de module décrit UNE situation de calcul T :
 *      { d: données (HTML), fig, quoi: 'l\'aire de ce triangle', q: question (si différente),
 *        s: symbole ('A'), u: unité, f: formule, e: calcul (texte évaluable, avec π et √), arr: arrondi,
 *        r: règle en mots (« on multiplie … »), avant: [[texte, calcul]] étapes préalables, ind: indice, rub,
 *        p: pièges [{ e: calcul faux, m: message, r: règle fausse, f: formule fausse }],
 *        c: contrôle pour les tests }
 *    et la fabrique en tire une application directe, un vrai ou faux avec justification,
 *    ou un « repère l'erreur » (formule, remplacement ou calcul faux).
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'));
  else racine.MesuresGeo = fabrique(racine.MesuresOutils);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O) {
  'use strict';
  var Maths = O.Maths, tn = O.tn, hm = O.hm, NBSP = O.NBSP, etape = O.etape;

  /* =====================================================================
   * Calculs écrits
   * ===================================================================== */
  function lettre(e) { return String(e).replace(/π/g, 'p'); }
  function evalue(e, pi) { return Maths.evaluerApproche(lettre(e), { p: pi || Math.PI }); }
  /** Valeur d'un calcul écrit : { x, x314, exact (Fraction ou null), pi (coefficient ou null) }. */
  function valeurDe(e) {
    var r = { x: evalue(e), x314: evalue(e, 3.14), exact: null, pi: null };
    try {
      if (/π/.test(e)) {
        var un = Maths.evaluer(lettre(e), { p: 1 });
        if (Maths.evaluer(lettre(e), { p: 2 }).egal(un.fois(2)) && O.nbDecimales(un) <= 4) r.pi = un;
        else if (Maths.evaluer(lettre(e), { p: 2 }).egal(un)) r.exact = un;
      } else r.exact = Maths.evaluer(lettre(e));
    } catch (err) { /* racine non parfaite : valeur approchée */ }
    if (r.exact && O.nbDecimales(r.exact) > 3) r.exact = null;
    return r;
  }
  function m(v, u) { return tn(v) + (u ? (u === '°' ? '' : NBSP) + u : ''); }
  /** « 63π cm³ ≈ 197,9 cm³ », « 12 cm² ». */
  function ecrire(v, u, arr) {
    if (v.exact) return m(v.exact, u);
    return (v.pi ? tn(v.pi) + 'π' + (u ? NBSP + u : '') + ' ≈ ' : '≈ ') + m(O.arrondir(v.x, arr), u);
  }
  /** « A = 6 · 4 : 2 = 12 cm² ». */
  function ligne(s, e, u, arr) {
    var v = valeurDe(e), t = ecrire(v, u, arr), nu = v.pi ? tn(v.pi) + 'π' : v.exact ? tn(v.exact) : '';
    if (nu && nu === String(e)) return s + ' = ' + (v.exact ? m(v.exact, u) : ecrire(v, u, arr));
    return s + ' = ' + e + (/^≈/.test(t) ? ' ' : ' = ') + t;
  }

  /* =====================================================================
   * Figures
   * ===================================================================== */
  function moins(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function norme(v) { return Math.sqrt(v[0] * v[0] + v[1] * v[1]) || 1; }
  function unit(v) { var n = norme(v); return [v[0] / n, v[1] / n]; }
  function milieu(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function dist(a, b) { return norme(moins(a, b)); }
  function centre(pts) { var s = [0, 0]; pts.forEach(function (p) { s[0] += p[0] / pts.length; s[1] += p[1] / pts.length; }); return s; }
  function pol(c, r, deg) { var t = deg * Math.PI / 180; return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; }
  /** Points d'un arc de cercle, de l'angle a à l'angle b (degrés). */
  function arc(c, r, a, b) {
    var n = Math.max(6, Math.ceil(Math.abs(b - a) / 5)), t = [];
    for (var i = 0; i <= n; i++) t.push(pol(c, r, a + (b - a) * i / n));
    return t;
  }

  /* éléments : { k: 'poly' | 'ligne' | 'texte' | 'droit' | 'angle' | 'point', … } */
  function poly(pts, c) { return { k: 'poly', pts: pts, c: c || 'plein' }; }
  function trait(a, b, c) { return { k: 'ligne', pts: [a, b], c: c || 'trait' }; }
  function courbe(pts, c) { return { k: 'ligne', pts: pts, c: c || 'trait' }; }
  function texte(p, s, n, c) { return { k: 'texte', p: p, s: s, n: n || [0, 0], c: c || '' }; }
  /** Cote du segment AB ; « loin » : point du côté opposé au texte. */
  function cote(a, b, s, loin) {
    var u = unit(moins(b, a)), n = [-u[1], u[0]], mi = milieu(a, b);
    if (loin && (loin[0] - mi[0]) * n[0] + (loin[1] - mi[1]) * n[1] > 0) n = [-n[0], -n[1]];
    return texte(mi, s, n);
  }
  function droit(p, a, b) { return { k: 'droit', p: p, u: unit(moins(a, p)), v: unit(moins(b, p)) }; }
  /** Angle de sommet p, entre les demi-droites vers a et vers b. */
  function angle(p, a, b, s, ray, c) { return { k: 'angle', p: p, a: a, b: b, s: s, ray: ray || 20, c: c || '' }; }
  function point(p, s, n) { return { k: 'point', p: p, s: s, n: n || [0, 1] }; }
  /** Polygone avec cotes sur les côtés (null = sans cote) ; le côté i va du sommet i au sommet i + 1. */
  function polyCote(pts, cotes, c) {
    var g = centre(pts), r = [poly(pts, c)];
    (cotes || []).forEach(function (s, i) { if (s) r.push(cote(pts[i], pts[(i + 1) % pts.length], s, g)); });
    return r;
  }
  function sommets(pts, noms) {
    var g = centre(pts);
    return pts.map(function (p, i) { return texte(p, noms[i], unit(moins(p, g)), 'nom'); });
  }

  /** Figure -> SVG. opts : { l: largeur maximale, h: hauteur maximale, alt, note }. */
  function svg(els, opts) {
    opts = opts || {};
    var L = opts.l || 250, H = opts.h || 170, M = opts.marge === undefined ? 34 : opts.marge;
    // marge horizontale : place pour les cotes écrites à gauche ou à droite
    var MX = M; if (M >= 20) els.forEach(function (e) { if (e.k === 'texte' && Math.abs(e.n[0]) > 0.5) MX = Math.max(MX, e.s.length * 7.4 + 8); });
    var X = [], Y = [];
    els.forEach(function (e) { (e.pts || (e.p ? [e.p] : [])).forEach(function (p) { X.push(p[0]); Y.push(p[1]); }); });
    if (opts.cadre) { X = [opts.cadre[0], opts.cadre[2]]; Y = [opts.cadre[1], opts.cadre[3]]; }
    var x0 = Math.min.apply(null, X), x1 = Math.max.apply(null, X), y0 = Math.min.apply(null, Y), y1 = Math.max.apply(null, Y);
    var k = Math.min(L / (x1 - x0 || 1), H / (y1 - y0 || 1));
    var larg = (x1 - x0) * k + 2 * MX, haut = (y1 - y0) * k + 2 * M;
    // les cotes ne doivent pas sortir du cadre : largeur minimale
    var plus = Math.max(0, (opts.min || (M ? 170 : 0)) - larg) / 2; larg += 2 * plus;
    function n1(x) { return Math.round(x * 10) / 10; }
    function P(p) { return [n1((p[0] - x0) * k + MX + plus), n1((y1 - p[1]) * k + M)]; }
    function chemin(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + P(p).join(' '); }).join(''); }
    var fonds = '', traits = '', textes = '';
    function txt(q, s, n, c) {
      // décalage : plus grand à l'horizontale pour les textes longs
      var w = s.length * 3.7 + 6, dx = n[0] * w, dy = -n[1] * 14;
      if (!n[0] && !n[1]) dx = dy = 0;
      var x = q[0] + dx, demi = s.length * 3.7;
      if (M) x = Math.max(demi + 1, Math.min(larg - demi - 1, x));
      textes += '<text x="' + n1(x) + '" y="' + n1(q[1] + dy + 4.5) + '"' + (c ? ' class="' + c + '"' : '') + '>' + O.echapper(s) + '</text>';
    }
    els.forEach(function (e) {
      if (e.k === 'poly') fonds += '<path class="g-' + e.c + '" d="' + chemin(e.pts) + 'Z"/>';
      else if (e.k === 'ligne') traits += '<path class="g-' + e.c + '" d="' + chemin(e.pts) + '"/>';
      else if (e.k === 'texte') txt(P(e.p), e.s, e.n, e.c);
      else if (e.k === 'point') { var q = P(e.p); traits += '<circle class="g-point" cx="' + q[0] + '" cy="' + q[1] + '" r="2.6"/>'; if (e.s) txt(q, e.s, e.n, 'nom'); }
      else if (e.k === 'droit') {
        var s = 9, o = P(e.p);
        var a = [n1(o[0] + e.u[0] * s), n1(o[1] - e.u[1] * s)], b = [n1(o[0] + e.v[0] * s), n1(o[1] - e.v[1] * s)];
        traits += '<path class="g-droit" d="M' + a.join(' ') + 'L' + n1(a[0] + b[0] - o[0]) + ' ' + n1(a[1] + b[1] - o[1]) + 'L' + b.join(' ') + '"/>';
      } else if (e.k === 'angle') {
        var c = P(e.p), ta = Math.atan2(e.a[1] - e.p[1], e.a[0] - e.p[0]), tb = Math.atan2(e.b[1] - e.p[1], e.b[0] - e.p[0]);
        var dt = tb - ta; while (dt <= 0) dt += 2 * Math.PI; // sens positif, de a vers b
        var r = e.ray, d = '';
        for (var i = 0; i <= 16; i++) { var t = ta + dt * i / 16; d += (i ? 'L' : 'M') + n1(c[0] + r * Math.cos(t)) + ' ' + n1(c[1] - r * Math.sin(t)); }
        traits += '<path class="g-angle ' + e.c + '" d="' + d + '"/>';
        if (e.s) {
          var tm = ta + dt / 2, dd = r + 7 + e.s.length * 3.2 * Math.abs(Math.cos(tm)) + 5;
          textes += '<text x="' + n1(c[0] + dd * Math.cos(tm)) + '" y="' + n1(c[1] - dd * Math.sin(tm) + 4.5) + '">' + O.echapper(e.s) + '</text>';
        }
      }
    });
    return '<svg class="figure-geo" viewBox="0 0 ' + n1(larg) + ' ' + n1(haut) + '" style="max-width:' + Math.round(larg * (opts.zoom || 1.15)) + 'px" role="img" aria-label="' + O.echapper(opts.alt || 'Figure').replace(/"/g, '') + '">' + fonds + traits + textes + '</svg>' + (opts.note ? '<p class="note-figure">' + opts.note + '</p>' : '');
  }
  /** Textes écrits sur une figure. */
  function textesDe(els) { return els.filter(function (e) { return e.s; }).map(function (e) { return e.s; }); }

  /* =====================================================================
   * Solides (convexes) : sommets, faces ; vue en perspective, arêtes cachées en pointillés
   * ===================================================================== */
  function anneau(n, r, z) { var t = []; for (var i = 0; i < n; i++) { var a = 2 * Math.PI * i / n; t.push([r * Math.cos(a), r * Math.sin(a), z]); } return t; }
  function suite(n, de) { var t = []; for (var i = 0; i < n; i++) t.push(de + i); return t; }
  /** Prisme droit de base donnée (polygone du plan horizontal), de hauteur h. */
  function prisme3(base, h, lisse) {
    var n = base.length, f = [{ s: suite(n, 0).reverse(), base: true }, { s: suite(n, n), base: true }];
    for (var i = 0; i < n; i++) f.push({ s: [i, (i + 1) % n, n + (i + 1) % n, n + i], lisse: !!lisse });
    return { pts: base.map(function (p) { return [p[0], p[1], 0]; }).concat(base.map(function (p) { return [p[0], p[1], h]; })), faces: f };
  }
  function pave3(a, b, c) { return prisme3([[0, 0], [a, 0], [a, b], [0, b]], c); }
  function cylindre3(r, h) { return prisme3(anneau(48, r, 0), h, true); }
  /** Pyramide (ou cône, si lisse) de base donnée et de sommet s. */
  function pyramide3(base, s, lisse) {
    var n = base.length, f = [{ s: suite(n, 0).reverse(), base: true }];
    for (var i = 0; i < n; i++) f.push({ s: [i, (i + 1) % n, n], lisse: !!lisse });
    return { pts: base.map(function (p) { return [p[0], p[1], 0]; }).concat([s]), faces: f };
  }
  function cone3(r, h) { return pyramide3(anneau(48, r, 0), [0, 0, h], true); }
  /** Prisme couché : base dans le plan vertical (x ; z), longueur l vers l'arrière. */
  function prismeCouche3(base, l) {
    var s = prisme3(base, l);
    s.pts = s.pts.map(function (p) { return [p[0], p[2], p[1]]; });
    s.faces.forEach(function (f) { f.s = f.s.slice().reverse(); });
    return s;
  }
  /** Projection : rotation autour de la verticale (lac), puis inclinaison (tan). Retourne [x, y, profondeur]. */
  function projeter(p, lac, inc) {
    var a = lac * Math.PI / 180, b = inc * Math.PI / 180;
    var x = p[0] * Math.cos(a) - p[1] * Math.sin(a), y = p[0] * Math.sin(a) + p[1] * Math.cos(a);
    return [x, p[2] * Math.cos(b) + y * Math.sin(b), y * Math.cos(b) - p[2] * Math.sin(b)];
  }
  /** Éléments de figure pour un solide. opts : { lac, inc, cotes: [{ a: point ou indice, b, s, c, vers }] }. */
  function vue3(sol, opts) {
    opts = opts || {};
    var lac = opts.lac === undefined ? -28 : opts.lac, inc = opts.inc === undefined ? 22 : opts.inc;
    function pr(p) { return projeter(typeof p === 'number' ? sol.pts[p] : p, lac, inc); }
    var Q = sol.pts.map(function (p) { return pr(p); }), els = [], aretes = {};
    sol.faces.forEach(function (f) {
      var s = 0; f.s.forEach(function (i, k) { var a = Q[i], b = Q[f.s[(k + 1) % f.s.length]]; s += a[0] * b[1] - a[1] * b[0]; });
      var devant = s > 1e-9;
      if (devant) els.push(poly(f.s.map(function (i) { return Q[i]; }), f.base ? 'face base' : 'face'));
      f.s.forEach(function (i, k) {
        var j = f.s[(k + 1) % f.s.length], cle = Math.min(i, j) + '-' + Math.max(i, j);
        (aretes[cle] = aretes[cle] || { i: i, j: j, n: 0, lisses: 0 }).n += devant ? 1 : 0;
        if (f.lisse) aretes[cle].lisses++;
      });
    });
    Object.keys(aretes).forEach(function (c) {
      var a = aretes[c];
      if (a.lisses === 2 && a.n !== 1) return; // surface courbe : seulement le contour apparent
      els.push(trait(Q[a.i], Q[a.j], a.n ? 'arete' : 'cache'));
    });
    var g = centre(Q);
    (opts.cotes || []).forEach(function (c) {
      var a = pr(c.a), b = pr(c.b);
      if (c.c) els.push(trait(a, b, c.c));
      if (c.s) els.push(cote(a, b, c.s, c.vers ? pr(c.vers) : g));
    });
    return els;
  }
  function boule3(r, s) {
    var el = [poly(arc([0, 0], r, 0, 360), 'face')], bas = [], ht = [];
    for (var i = 0; i <= 30; i++) { var a = Math.PI * i / 30; bas.push([r * Math.cos(a), -0.3 * r * Math.sin(a)]); ht.push([r * Math.cos(a), 0.3 * r * Math.sin(a)]); }
    el.push(courbe(arc([0, 0], r, 0, 360), 'arete'), courbe(bas, 'arete'), courbe(ht, 'cache'));
    if (s) el.push(trait([0, 0], [r, 0], 'haut'), point([0, 0]), texte([r / 2, 0], s, [0, 1]));
    return el;
  }

  /* =====================================================================
   * Fabrique de questions
   * ===================================================================== */
  function maj(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function figHtml(T) { return !T.fig ? '' : typeof T.fig === 'string' ? T.fig : svg(T.fig, Object.assign({ alt: 'Figure cotée : ' + textesDe(T.fig).join(' ; ') }, T.fo)); }
  function donnees(T) { return (T.d ? '<p>' + T.d + '</p>' : '') + figHtml(T); }
  function arrondi(T) { return T.arr === undefined ? 1 : T.arr; }
  function pieges(T) {
    var n = arrondi(T);
    return (T.p || []).map(function (p) {
      var v = valeurDe(p.e);
      return { valeur: v.exact || O.arrondir(v.x, n), reel: v.x, reel314: v.x314, pi: v.pi, message: p.m, src: p };
    }).filter(function (p) { return p.reel > 0; });
  }
  function reponse(T) {
    var v = valeurDe(T.e), n = arrondi(T);
    if (v.exact) return { type: 'nombre', valeur: v.exact, messageFaux: T.mf };
    return { type: 'approx', valeur: v.x, valeur314: v.x314, arrondi: n, pi: v.pi, messageFaux: T.mf };
  }
  function consigneArrondi(T) {
    var v = valeurDe(T.e);
    if (v.exact) return '';
    return v.pi ? 'Donne la valeur exacte avec π, ou la valeur arrondie ' + O.RANG_ARRONDI[arrondi(T)] + '.' : 'Arrondis ' + O.RANG_ARRONDI[arrondi(T)] + '.';
  }
  function etapesDe(T) {
    var l = [];
    (T.avant || []).forEach(function (a) { l.push([a[0], a[1]]); });
    if (T.et) l = l.concat(T.et);
    else {
      if (T.f) l.push([T.r ? maj(T.r) + '.' : 'Écrire la formule.', T.f]);
      l.push([T.f ? 'Remplacer par les valeurs et calculer.' : (T.r ? maj(T.r) + '.' : 'Calculer.'), ligne(T.s || 'x', T.e, T.u, arrondi(T))]);
    }
    return l.map(function (e, i) { return etape(i + 1, e[0], e[1] ? hm(e[1]) : ''); });
  }
  function indice(T) { return T.ind || (T.f ? 'Demande-toi quelle formule relie les grandeurs données, puis vérifie les unités.' : 'Écris d\'abord ce que tu cherches et ce que tu connais.'); }

  function directe(T, type) {
    var a = consigneArrondi(T);
    return O.finaliser({
      type: type || 'directe', enonce: donnees(T) + '<p><strong>' + (T.q || 'Calcule ' + T.quoi + '.') + '</strong></p>',
      consigne: (T.cs ? T.cs + ' ' : '') + (a ? a : T.u ? 'L\'unité est déjà affichée : écris seulement le nombre.' : 'Écris seulement le nombre.'),
      suffixe: T.u, reponse: reponse(T), pieges: pieges(T), indice: indice(T), etapes: etapesDe(T), verification: T.vf || '', rubrique: T.rub,
      visuel: T.visuel, controle: { type: 'geo', c: T.c }
    });
  }

  /** Pièges utilisables avec une justification en mots. */
  function avecRegle(T) {
    var v = valeurDe(T.e).x;
    return pieges(T).filter(function (p) { return p.src.r && Math.abs(p.reel - v) > 0.02 * v && Math.abs(p.reel - v) > 0.2; });
  }
  function vraifaux(T, alea) {
    var P = alea.melanger(avecRegle(T)), n = arrondi(T);
    if (!P.length || !T.r) return null;
    var p1 = P[0], p2 = P[1] || P[0], vrai = alea.entier(0, 1) === 1, v = valeurDe(T.e), va = vrai ? v : valeurDe(p1.src.e);
    var dit = va.exact ? 'est de ' + m(va.exact, T.u) : 'est d\'environ ' + m(O.arrondir(va.x, n), T.u);
    var bon = ligne(T.s || 'x', T.e, T.u, n);
    function c(verdict, regle, juste, message) { return { h: '<strong>' + (verdict ? 'Vrai' : 'Faux') + '</strong>, car ' + regle + '.', juste: juste, message: message || '' }; }
    var refais = 'Ta règle est la bonne, mais refais le calcul et compare avec l\'affirmation.';
    var ch = [c(vrai, T.r, true), c(!vrai, T.r, false, refais)];
    if (vrai) ch.push(c(true, p2.src.r, false, 'Le verdict est juste, mais pas la justification. ' + p2.message), c(false, p1.src.r, false, p1.message));
    else ch.push(c(true, p1.src.r, false, p1.message), p2 === p1 ? c(false, p1.src.r, false, 'Le verdict est juste, mais pas la justification. ' + p1.message) : c(false, p2.src.r, false, 'Le verdict est juste, mais pas la justification. ' + p2.message));
    return O.finaliser({
      type: 'vraifaux', enonce: '<p>Vrai ou faux ?</p>' + donnees(T) + '<p class="affirmation">« ' + maj(T.quoi) + ' ' + dit + '. »</p>',
      consigne: 'Choisis le verdict avec la bonne justification.', reponse: { type: 'choix' }, choix: alea.melanger(ch), indice: 'Fais ton propre calcul, puis compare avec l\'affirmation. ' + (T.ind || ''),
      etapes: etapesDe(T), verification: 'L\'affirmation est donc ' + (vrai ? 'vraie' : 'fausse') + ' : ' + hm(bon) + '.', rubrique: T.rub,
      controle: { type: 'vfGeo', vrai: vrai, c: T.c, affirme: va.exact ? tn(va.exact) : tn(O.arrondir(va.x, n)), u: T.u, arr: va.exact ? null : n }
    });
  }

  var CONSTANTES = ['2', '3', '4', '180', '360', '90', '100'];
  /** Nombre de l'énoncé mal recopié dans le calcul : { e, de, a }. */
  function malRecopie(T) {
    var dits = ((T.d || '').replace(/<[^>]*>/g, ' ') + ' ' + (T.fig && T.fig.map ? textesDe(T.fig).join(' ') : '') + ' ' + (T.avant || []).map(function (a) { return a[1]; }).join(' ')).match(/\d[\d']*(,\d+)?/g) || [];
    var l = (T.e.match(/\d[\d']*(,\d+)?/g) || []).filter(function (x) { return dits.indexOf(x) >= 0; });
    var x = l.filter(function (y) { return CONSTANTES.indexOf(y) < 0; })[0] || l[0];
    if (!x) return null;
    var y = tn(O.val(x.replace(/'/g, '').replace(',', '.')).plus(1)), fait = false;
    return { e: T.e.replace(/\d[\d']*(,\d+)?/g, function (z) { if (z === x && !fait) { fait = true; return y; } return z; }), de: x, a: y };
  }
  function erreur(T, alea) {
    if (!T.f) return null;
    var P = pieges(T), v = valeurDe(T.e).x, n = arrondi(T), s = T.s || 'x', u = T.u;
    function loin(x) { return Math.abs(x - v) > 0.02 * v && Math.abs(x - v) > 0.2; }
    var formules = P.filter(function (p) { return p.src.f && loin(p.reel); }), valeurs = P.filter(function (p) { return p.src.v && loin(p.reel); });
    if (!formules.length) return null;
    var pos = alea.entier(0, 2), f = T.f, e = T.e, val, expl, mr, p;
    if (pos === 0) { p = alea.choix(formules); f = p.src.f; e = p.src.e; val = valeurDe(e); expl = p.message; }
    else if (pos === 1) {
      mr = malRecopie(T);
      if (valeurs.length && (!mr || alea.entier(0, 1))) { p = alea.choix(valeurs); e = p.src.e; expl = p.message; }
      else if (mr) { e = mr.e; expl = 'La formule est juste, mais une mesure est mal recopiée : il faut écrire ' + mr.de + ', et non ' + mr.a + '.'; }
      else return null;
      val = valeurDe(e);
      if (!loin(val.x)) return null;
    } else {
      var car = /(\d[\d']*(?:,\d+)?)²/.exec(e), e3 = car && car[1] !== '2' && !/√/.test(e) ? e.replace(car[0], '(' + car[1] + '·2)') : null;
      if (e3 && !(valeurDe(e3).x > 0.05)) e3 = null;
      if (e3) { val = valeurDe(e3); expl = car[1] + '² se calcule ' + car[1] + ' · ' + car[1] + ', et non ' + car[1] + ' · 2.'; }
      else { val = valeurDe(T.e + (alea.entier(0, 1) || v < 12 ? '+' : '–') + alea.choix(v > 60 ? [10, 20] : [2, 3])); expl = 'La formule et les valeurs sont justes, mais le résultat du calcul est faux.'; }
      if (!loin(val.x)) return null;
    }
    var nom = alea.choix(O.PRENOMS), L = [f, s + ' = ' + e, s + (val.exact ? ' = ' : ' ≈ ') + (val.exact ? m(val.exact, u) : m(O.arrondir(val.x, n), u))];
    var MSG = ['La formule est la bonne. Contrôle les lignes suivantes.', pos === 0 ? 'Les valeurs sont bien placées dans la formule écrite. Mais cette formule convient-elle ?' : 'Les valeurs sont bien remplacées. Refais le calcul.', 'Le calcul est juste à partir de la ligne précédente. L\'erreur est plus haut.'];
    return O.finaliser({
      type: 'erreur', enonce: donnees(T) + '<p>' + nom + ' calcule ' + T.quoi + (T.avant && T.avant.length ? '' : '') + '. Une seule ligne contient une erreur.</p>', consigne: 'Touche la ligne fausse. Une ligne qui suit correctement la précédente est considérée comme juste.',
      reponse: { type: 'choix' }, choix: L.map(function (l, i) { return { h: 'Ligne ' + (i + 1) + ' : ' + hm(l), juste: i === pos, message: i === pos ? '' : MSG[i] }; }),
      indice: 'Contrôle dans l\'ordre : la formule, les valeurs, puis le calcul.',
      etapes: [etape(1, 'Repérer l\'erreur : ligne ' + (pos + 1) + '. ' + expl, '')].concat(etapesDe(T).map(function (x, i) { x.titre = 'ÉTAPE ' + (i + 2); return x; })), rubrique: T.rub,
      controle: { type: 'erreurGeo', pos: pos, formules: [f, T.f], exprs: [e, T.e], val: val.exact ? tn(val.exact) : tn(O.arrondir(val.x, n)), arr: val.exact ? null : n, c: T.c, u: u }
    });
  }

  /** Question à choix. bons / faux : [{ h, m }] ; un seul bon. */
  function choix(alea, o) {
    return O.finaliser({
      type: o.type || 'choix', enonce: o.enonce, consigne: o.consigne || 'Choisis la bonne réponse.', reponse: { type: 'choix' },
      choix: (o.fixe ? function (x) { return x; } : function (x) { return alea.melanger(x); })([{ h: o.bon, juste: true, message: '' }].concat(o.faux.map(function (f) { return { h: f[0], juste: false, message: f[1] }; }))),
      indice: o.ind, etapes: (o.et || []).map(function (e, i) { return etape(i + 1, e[0], e[1] ? hm(e[1]) : ''); }), verification: o.vf || '', rubrique: o.rub, visuel: o.visuel, controle: o.c
    });
  }
  /** Vrai ou faux tiré d'une banque : { a: affirmation, v: vrai ?, j: bonne justification, w: justifications fausses [même verdict, autre verdict, autre verdict], p: palier min, x: palier max }. */
  function banque(liste, rub) {
    return function (alea, p) {
      var vrai = alea.entier(0, 1) === 1;
      var l = liste.filter(function (b) { return (b.p || 1) <= p && (b.x || 5) >= p && b.v === vrai; });
      var b = alea.choix(l);
      function h(v, j) { return '<strong>' + (v ? 'Vrai' : 'Faux') + '</strong>, car ' + j + '.'; }
      return choix(alea, { type: 'vraifaux', enonce: '<p>Vrai ou faux ?</p>' + (b.fig ? svg(b.fig(), b.fo) : '') + '<p class="affirmation">« ' + b.a + ' »</p>', consigne: 'Choisis le verdict avec la bonne justification.',
        bon: h(b.v, b.j), faux: [[h(b.v, b.w[0]), 'Le verdict est juste, mais pas la justification.'], [h(!b.v, b.w[1]), b.m || 'Reprends la définition ou la propriété, puis cherche un exemple.']].concat(b.w[2] ? [[h(!b.v, b.w[2]), b.m || 'Reprends la définition ou la propriété, puis cherche un exemple.']] : []),
        ind: b.ind || 'Fais un croquis et reprends la définition.', et: [[maj(b.j) + '.', '']], vf: 'L\'affirmation est donc ' + (b.v ? 'vraie' : 'fausse') + '.', rub: b.rub || rub, c: { type: 'banque', v: b.v } });
    };
  }

  /** Répète la fabrication jusqu'à une situation utilisable. */
  function jusqua(gen, fab) {
    return function (alea, p, ctx) {
      for (var k = 0; k < 300; k++) { var T = gen(alea, p, ctx), q = T && fab(T, alea); if (q) return q; }
      throw new Error('situation introuvable');
    };
  }
  /** Modèles tirés d'un générateur de situations. o : { nom, pb: générateur de problèmes, sansVF, sansErr, plus: [modèles] }. */
  function modeles(gen, o) {
    o = o || {};
    var l = [{ type: 'directe', nom: o.nom || 'Calculer', gen: function (alea, p, ctx) { return directe(gen(alea, p, ctx)); } }];
    if (!o.sansVF) l.push({ type: 'vraifaux', nom: 'Vrai ou faux', gen: jusqua(gen, vraifaux) });
    if (!o.sansErr) l.push({ type: 'erreur', nom: 'Repère l\'erreur', gen: jusqua(gen, erreur) });
    if (o.pb) l.push({ type: 'probleme', nom: 'Problème', gen: function (alea, p, ctx) { return directe(o.pb(alea, p, ctx), 'probleme'); } });
    return l.concat(o.plus || []);
  }
  /** Tire un des cas du palier p : table { 1: [fn, …], 2: … } ; un palier absent reprend le précédent. */
  function parPalier(table) {
    return function (alea, p, ctx) { var q = p; while (!table[q]) q--; return alea.choix(table[q])(alea, p, ctx); };
  }

  return {
    evalue: evalue, valeurDe: valeurDe, m: m, ligne: ligne, ecrire: ecrire, maj: maj,
    pol: pol, arc: arc, dist: dist, milieu: milieu, centre: centre, unit: unit, moins: moins,
    poly: poly, trait: trait, courbe: courbe, texte: texte, cote: cote, droit: droit, angle: angle, point: point, polyCote: polyCote, sommets: sommets, svg: svg,
    prisme3: prisme3, prismeCouche3: prismeCouche3, pave3: pave3, cylindre3: cylindre3, pyramide3: pyramide3, cone3: cone3, boule3: boule3, projeter: projeter, vue3: vue3,
    directe: directe, vraifaux: vraifaux, erreur: erreur, choix: choix, banque: banque, modeles: modeles, parPalier: parPalier
  };
});
