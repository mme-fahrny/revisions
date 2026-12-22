/*
 * mesures/js/module-e.js — module E : Thalès et figures semblables (11e)
 * -----------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : « MesuresModuleE ». Node : require.
 * Situations décrites dans la forme attendue par geo.js. p = palier de calibrage (1 à 5).
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./geo.js'));
  else racine.MesuresModuleE = fabrique(racine.MesuresOutils, racine.MesuresGeo);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G) {
  'use strict';
  var tn = O.tn, R = O.RUBRIQUES, m = G.m, parPalier = G.parPalier;
  function M(v, u) { return O.hm(m(v, u)); }
  function C(f, d, eg, k) { return { t: [[k || 1, '', f, d]], eg: eg || 'R' }; }
  function unite(alea) { return alea.choix(['cm', 'cm', 'dm', 'm']); }
  /** Rapport p/q et multiples : longueurs exactes. */
  function rapport(alea) { return alea.choix([[1, 2], [1, 3], [2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [1, 4]]); }
  function mult(alea, a, b, sauf) { var x; do x = alea.entier(a, b); while (sauf && sauf.indexOf(x) >= 0); return x; }

  /* ---------- figures ---------- */
  function figT(k, papillon) {
    var A = [3, 6], B = [0, 0], Cc = [9, 0]; k = Math.max(0.3, Math.min(0.78, k));
    if (papillon) { A = [3, 0]; B = [0, -5]; Cc = [8, -5]; k = -k; }
    function p(X) { return [A[0] + k * (X[0] - A[0]), A[1] + k * (X[1] - A[1])]; }
    var P = p(B), N = p(Cc);
    if (papillon) return [G.poly([A, B, Cc], 'pale'), G.poly([A, P, N]), G.texte(A, 'A', [-1.2, 0], 'nom'), G.texte(B, 'B', [-1, -0.4], 'nom'), G.texte(Cc, 'C', [1, -0.4], 'nom'), G.texte(P, 'M', [1, 0.5], 'nom'), G.texte(N, 'N', [-1, 0.5], 'nom')];
    return [G.poly([A, B, Cc], 'pale'), G.poly([A, P, N]), G.texte(A, 'A', [0, 1], 'nom'), G.texte(B, 'B', [-1, -0.4], 'nom'), G.texte(Cc, 'C', [1, -0.4], 'nom'), G.texte(P, 'M', [-1, 0.2], 'nom'), G.texte(N, 'N', [1, 0.2], 'nom')];
  }
  var NE = { h: 140, note: 'MN est parallèle à BC. Figure non à l\'échelle.' };

  /* =====================================================================
   * Calculer avec le théorème de Thalès
   * ===================================================================== */
  function donneesT(l, u) { return l.map(function (x) { return x[0] + ' = ' + M(x[1], u); }).join(' ; ') + '.'; }
  var IND = 'Écris les trois rapports égaux : petit triangle sur grand triangle.';
  function base(alea) { var r = rapport(alea), a = mult(alea, 2, 5), b = mult(alea, 2, 5, [a]); return { p: r[0], q: r[1], AM: r[0] * a, AB: r[1] * a, MN: r[0] * b, BC: r[1] * b, k: r[0] / r[1], u: unite(alea) }; }
  function cMN(alea) {
    var t = base(alea), u = t.u;
    return { d: donneesT([['AM', t.AM], ['AB', t.AB], ['BC', t.BC]], u), quoi: 'la longueur MN', fig: figT(t.k), fo: NE, s: 'MN', u: u, avant: [['Écrire les rapports égaux.', 'MN/BC = AM/AB']], f: 'MN = (BC · AM) : AB', e: '(' + t.BC + ' · ' + t.AM + ') : ' + t.AB, r: 'on multiplie BC par le rapport de AM à AB', rub: R.thales, ind: IND,
      p: [{ e: '(' + t.BC + ' · ' + t.AB + ') : ' + t.AM, m: 'Tu as inversé le rapport : MN doit être plus court que BC.', r: 'on multiplie BC par le rapport de AB à AM', f: 'MN = (BC · AB) : AM' }, { e: t.BC + ' – ' + (t.AB - t.AM), m: 'On utilise des rapports, et non des différences.', r: 'on enlève à BC la différence entre AB et AM', f: 'MN = BC – (AB – AM)' }, { e: '(' + t.AM + ' · ' + t.AB + ') : ' + t.BC, m: 'MN et BC doivent être dans le même rapport : ils vont ensemble.', r: 'on multiplie AM et AB, puis on divise par BC', f: 'MN = (AM · AB) : BC' }],
      c: C('mn', { am: m(t.AM, u), ab: m(t.AB, u), bc: m(t.BC, u) }) };
  }
  function cBC(alea) {
    var t = base(alea), u = t.u;
    return { d: donneesT([['AM', t.AM], ['AB', t.AB], ['MN', t.MN]], u), quoi: 'la longueur BC', fig: figT(t.k), fo: NE, s: 'BC', u: u, avant: [['Écrire les rapports égaux.', 'BC/MN = AB/AM']], f: 'BC = (MN · AB) : AM', e: '(' + t.MN + ' · ' + t.AB + ') : ' + t.AM, r: 'on multiplie MN par le rapport de AB à AM', rub: R.thales, ind: IND,
      p: [{ e: '(' + t.MN + ' · ' + t.AM + ') : ' + t.AB, m: 'Tu as inversé le rapport : BC doit être plus long que MN.', r: 'on multiplie MN par le rapport de AM à AB', f: 'BC = (MN · AM) : AB' }, { e: t.MN + ' + ' + (t.AB - t.AM), m: 'On utilise des rapports, et non des différences.', r: 'on ajoute à MN la différence entre AB et AM', f: 'BC = MN + (AB – AM)' }], c: C('mn', { am: m(t.AM, u), ab: m(t.AB, u), bc: 'R' }, m(t.MN, u)) };
  }
  function cAC(alea) {
    var t = base(alea), u = t.u;
    return { d: donneesT([['AM', t.AM], ['AB', t.AB], ['AN', t.MN]], u), quoi: 'la longueur AC', fig: figT(t.k), fo: NE, s: 'AC', u: u, avant: [['Écrire les rapports égaux.', 'AC/AN = AB/AM']], f: 'AC = (AN · AB) : AM', e: '(' + t.MN + ' · ' + t.AB + ') : ' + t.AM, r: 'on multiplie AN par le rapport de AB à AM', rub: R.thales, ind: IND,
      p: [{ e: '(' + t.MN + ' · ' + t.AM + ') : ' + t.AB, m: 'Tu as inversé le rapport : AC doit être plus long que AN.', r: 'on multiplie AN par le rapport de AM à AB', f: 'AC = (AN · AM) : AB' }, { e: t.MN + ' + ' + (t.AB - t.AM), m: 'On utilise des rapports, et non des différences.', r: 'on ajoute à AN la différence entre AB et AM', f: 'AC = AN + (AB – AM)' }], c: C('an', { am: m(t.AM, u), ab: m(t.AB, u), ac: 'R' }, m(t.MN, u)) };
  }
  function cDec(alea) { // longueurs quelconques, réponse arrondie
    var u = unite(alea), AB, AM, BC; do { AB = alea.entier(60, 120) / 10; AM = alea.entier(20, 55) / 10; BC = alea.entier(50, 140) / 10; } while (Math.abs(BC - AB) < 1);
    return { d: donneesT([['AM', AM], ['AB', AB], ['BC', BC]], u), quoi: 'la longueur MN', fig: figT(AM / AB), fo: NE, s: 'MN', u: u, arr: 1, avant: [['Écrire les rapports égaux.', 'MN/BC = AM/AB']], f: 'MN = (BC · AM) : AB', e: '(' + tn(BC) + ' · ' + tn(AM) + ') : ' + tn(AB), r: 'on multiplie BC par le rapport de AM à AB', rub: R.thales, ind: IND, p: [{ e: '(' + tn(BC) + ' · ' + tn(AB) + ') : ' + tn(AM), m: 'Tu as inversé le rapport : MN doit être plus court que BC.', r: 'on multiplie BC par le rapport de AB à AM', f: 'MN = (BC · AB) : AM' }, { e: '(' + tn(AM) + ' · ' + tn(AB) + ') : ' + tn(BC), m: 'MN et BC doivent être dans le même rapport : ils vont ensemble.', r: 'on multiplie AM et AB, puis on divise par BC', f: 'MN = (AM · AB) : BC' }], c: C('mn', { am: m(AM, u), ab: m(AB, u), bc: m(BC, u) }) };
  }
  function cSomme(alea) {
    var t = base(alea), u = t.u, MB = t.AB - t.AM; if (MB === t.AM) return cSomme(alea);
    return { d: donneesT([['AM', t.AM], ['MB', MB], ['BC', t.BC]], u), quoi: 'la longueur MN', fig: figT(t.k), fo: NE, s: 'MN', u: u, arr: 1, avant: [['Calculer le côté entier AB.', 'AB = ' + t.AM + ' + ' + MB + ' = ' + m(t.AB, u)], ['Écrire les rapports égaux.', 'MN/BC = AM/AB']], f: 'MN = (BC · AM) : AB', e: '(' + t.BC + ' · ' + t.AM + ') : ' + t.AB, r: 'on calcule AB, puis on multiplie BC par le rapport de AM à AB', rub: R.thales, ind: 'MB n\'est pas un côté du grand triangle.',
      p: [{ e: '(' + t.BC + ' · ' + t.AM + ') : ' + MB, m: 'Le rapport compare AM au côté entier AB, et non à MB.', r: 'on multiplie BC par le rapport de AM à MB', f: 'MN = (BC · AM) : MB' }, { e: '(' + t.BC + ' · ' + MB + ') : ' + t.AB, m: 'Le petit triangle a pour côté AM, et non MB.', r: 'on calcule AB, puis on multiplie BC par le rapport de MB à AB', f: 'MN = (BC · MB) : AB' }], c: C('mn', { am: m(t.AM, u), mb: m(MB, u), bc: m(t.BC, u) }) };
  }
  function cNC(alea) {
    var t = base(alea), u = t.u, NC = t.BC - t.MN; if (NC === t.MN) return cNC(alea);
    return { d: donneesT([['AM', t.AM], ['AB', t.AB], ['AC', t.BC]], u), quoi: 'la longueur NC', fig: figT(t.k), fo: NE, s: 'NC', u: u, avant: [['Calculer AN avec les rapports égaux.', 'AN = (' + t.BC + ' · ' + t.AM + ') : ' + t.AB + ' = ' + m(t.MN, u)]], f: 'NC = AC – AN', e: t.BC + ' – (' + t.BC + ' · ' + t.AM + ') : ' + t.AB, r: 'on calcule AN avec les rapports égaux, puis on le soustrait de AC', rub: R.thales, ind: 'NC est une partie du côté AC. Commence par AN.', p: [{ e: '(' + t.BC + ' · ' + t.AM + ') : ' + t.AB, m: 'C\'est la longueur AN. Continue jusqu\'à NC.', r: 'on multiplie AC par le rapport de AM à AB', f: 'NC = (AC · AM) : AB' }, { e: '(' + t.BC + ' · ' + t.AB + ') : ' + t.AM, m: 'Tu as inversé le rapport. NC doit être plus court que AC.', r: 'on multiplie AC par le rapport de AB à AM', f: 'NC = (AC · AB) : AM' }], c: C('nc', { am: m(t.AM, u), ab: m(t.AB, u), ac: m(t.BC, u) }) };
  }
  function cMB(alea) {
    var t = base(alea), u = t.u, MB = t.AB - t.AM; if (MB === t.AM) return cMB(alea);
    return { d: donneesT([['AM', t.AM], ['MN', t.MN], ['BC', t.BC]], u), quoi: 'la longueur MB', fig: figT(t.k), fo: NE, s: 'MB', u: u, avant: [['Calculer AB avec les rapports égaux.', 'AB = (' + t.AM + ' · ' + t.BC + ') : ' + t.MN + ' = ' + m(t.AB, u)]], f: 'MB = AB – AM', e: '(' + t.AM + ' · ' + t.BC + ') : ' + t.MN + ' – ' + t.AM, r: 'on calcule AB avec les rapports égaux, puis on soustrait AM', rub: R.thales, ind: 'Cherche d\'abord le côté entier AB.', p: [{ e: '(' + t.AM + ' · ' + t.BC + ') : ' + t.MN, m: 'C\'est la longueur AB. Enlève encore AM.', r: 'on multiplie AM par le rapport de BC à MN', f: 'MB = (AM · BC) : MN' }, { e: t.BC + ' – ' + t.MN, m: 'On utilise des rapports, et non des différences.', r: 'on calcule la différence entre BC et MN', f: 'MB = BC – MN' }], c: C('mn', { am: m(t.AM, u), mb: 'R', bc: m(t.BC, u) }, m(t.MN, u)) };
  }
  function cPap(alea) {
    var t = base(alea), u = t.u;
    return { d: 'Les droites BM et CN se coupent en A. ' + donneesT([['AM', t.AM], ['AB', t.AB], ['MN', t.MN]], u), quoi: 'la longueur BC', fig: figT(t.k, true), fo: NE, s: 'BC', u: u, avant: [['Les deux triangles AMN et ABC ont leurs côtés dans le même rapport.', 'BC/MN = AB/AM']], f: 'BC = (MN · AB) : AM', e: '(' + t.MN + ' · ' + t.AB + ') : ' + t.AM, r: 'on multiplie MN par le rapport de AB à AM', rub: R.thales, ind: 'Repère les deux triangles de sommet A et leurs côtés correspondants.', p: [{ e: '(' + t.MN + ' · ' + t.AM + ') : ' + t.AB, m: 'Tu as inversé le rapport : AB est plus long que AM, donc BC est plus long que MN.', r: 'on multiplie MN par le rapport de AM à AB', f: 'BC = (MN · AM) : AB' }, { e: '(' + t.MN + ' · ' + (t.AB + t.AM) + ') : ' + t.AM, m: 'Ici, le côté du grand triangle est AB, et non BM.', r: 'on multiplie MN par le rapport de BM à AM', f: 'BC = (MN · BM) : AM' }], c: C('mn', { am: m(t.AM, u), ab: m(t.AB, u), bc: 'R' }, m(t.MN, u)) };
  }
  function cPeri(alea) {
    var t = base(alea), u = t.u, AC, AN; AC = t.q * mult(alea, 2, 5); while (AC >= t.AB + t.BC || AC <= Math.abs(t.AB - t.BC)) { t = base(alea); AC = t.q * mult(alea, 2, 5); } u = t.u; AN = AC * t.p / t.q; var P = t.AB + t.BC + AC, MB = t.AB - t.AM;
    return { d: donneesT([['AM', t.AM], ['MB', MB], ['BC', t.BC], ['AC', AC]], u), quoi: 'le périmètre du trapèze MBCN', fig: figT(t.k), fo: NE, s: 'p', u: u, avant: [['Calculer AB.', 'AB = ' + t.AM + ' + ' + MB + ' = ' + m(t.AB, u)], ['Calculer MN et AN avec les rapports égaux.', 'MN = ' + m(t.MN, u) + ' ; AN = ' + m(AN, u)], ['Calculer NC.', 'NC = ' + AC + ' – ' + AN + ' = ' + m(AC - AN, u)]], f: 'p = MB + BC + CN + NM', e: MB + ' + ' + t.BC + ' + ' + (AC - AN) + ' + ' + t.MN, r: 'on calcule MN et NC avec les rapports égaux, puis on additionne les quatre côtés', rub: R.thales, ind: 'Quels côtés du trapèze manquent ?', p: [{ e: String(P), m: 'C\'est le périmètre du triangle ABC.', r: 'on additionne les trois côtés du triangle ABC', f: 'p = AB + BC + AC' }, { e: MB + ' + ' + t.BC + ' + ' + AC + ' + ' + t.MN, m: 'Le côté du trapèze est NC, et non AC tout entier.', r: 'on additionne MB, BC, AC et MN', f: 'p = MB + BC + CA + NM' }], c: C('periTrap', { am: m(t.AM, u), mb: m(MB, u), bc: m(t.BC, u), ac: m(AC, u) }) };
  }
  var genCal = parPalier({ 1: [cMN, cBC], 2: [cAC, cDec, cBC], 3: [cSomme, cNC], 4: [cMB, cPap, cNC], 5: [cPeri, cMB, cPap] });
  function genEgalite(alea, p) {
    var L = alea.choix([['AM', 'AB'], ['AN', 'AC']]), pap = p >= 4 && alea.entier(0, 1), B = 'MN/BC = ' + L[0] + '/' + L[1], autre = L[0] === 'AM' ? 'MB' : 'NC';
    return G.choix(alea, { enonce: '<p>MN est parallèle à BC.</p>' + G.svg(figT(0.5, pap), { h: 140 }) + '<p><strong>Quelle égalité est juste ?</strong></p>', bon: O.hm(B), faux: [[O.hm('MN/BC = ' + L[1] + '/' + L[0]), 'Garde le même ordre des deux côtés : petit triangle sur grand triangle.'], [O.hm('MN/BC = ' + L[0] + '/' + autre), autre + ' n\'est pas un côté du grand triangle.'], [O.hm('MN/' + L[0] + ' = ' + L[1] + '/BC'), 'Vérifie avec un petit triangle deux fois plus petit que le grand.']], ind: IND, et: [['Les côtés correspondants sont dans le même rapport.', 'AM/AB = AN/AC = MN/BC']], rub: R.thales, c: { type: 'thales' } });
  }
  function genVis(alea, p) {
    var k = alea.choix([0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), q = { 0.25: 4, 0.4: 5, 0.5: 2, 0.6: 5, 0.75: 4, 0.8: 5 }[k], u = unite(alea), a = q * mult(alea, 2, 5), b = q * mult(alea, 2, 5, [a / q]), AM = Math.round(a * k), MN = Math.round(b * k), inv = p >= 3;
    var T = inv ? { d: 'MN est parallèle à BC. ' + donneesT([['AB', a], ['BC', b], ['MN', MN]], u), quoi: 'la longueur AM', s: 'AM', u: u, avant: [['Rapport de réduction.', MN + ' : ' + b + ' = ' + tn(k)]], f: 'AM = AB · (MN : BC)', e: a + ' · (' + MN + ' : ' + b + ')', c: C('mn', { am: 'R', ab: m(a, u), bc: m(b, u) }, m(MN, u)), p: [{ e: a + ' · (' + b + ' : ' + MN + ')', m: 'Tu as inversé le rapport : AM doit être plus court que AB.' }] }
      : { d: 'MN est parallèle à BC. ' + donneesT([['AM', AM], ['AB', a], ['BC', b]], u), quoi: 'la longueur MN', s: 'MN', u: u, avant: [['Rapport de réduction.', AM + ' : ' + a + ' = ' + tn(k)]], f: 'MN = BC · (AM : AB)', e: b + ' · (' + AM + ' : ' + a + ')', c: C('mn', { am: m(AM, u), ab: m(a, u), bc: m(b, u) }), p: [{ e: b + ' · (' + a + ' : ' + AM + ')', m: 'Tu as inversé le rapport : MN doit être plus court que BC.' }] };
    T.rub = R.thales; T.ind = 'Place la parallèle au bon rapport, puis utilise ce rapport.'; T.visuel = { type: 'thales', k: k, ab: a, bc: b, u: u }; return G.directe(T, 'visuel');
  }
  var BANQUE = [
    { a: 'Si MN est parallèle à BC et AM : AB = 0,5, alors MN est la moitié de BC.', v: true, j: 'les trois rapports sont égaux', w: ['MN et BC ont toujours la même longueur', 'M est plus près de B que de A', 'le rapport 0,5 vaut seulement pour AM et AB'] },
    { a: 'On peut utiliser les rapports égaux même si MN n\'est pas parallèle à BC.', v: false, j: 'il faut des droites parallèles pour que les triangles aient la même forme', w: ['il faut un triangle rectangle', 'les rapports sont égaux dans tous les triangles', 'seule la position de A compte'] },
    { a: 'Si MN est parallèle à BC, alors AM : MB = MN : BC.', v: false, j: 'le rapport MN : BC est égal à AM : AB', w: ['le rapport MN : BC est égal à MB : AB', 'MB est un côté du grand triangle', 'M partage le côté AB'] },
    { a: 'Si M est le milieu de AB et que MN est parallèle à BC, alors N est le milieu de AC.', v: true, j: 'AN : AC = AM : AB, donc AN est la moitié de AC', w: ['un triangle a trois côtés égaux', 'N peut se trouver n\'importe où sur AC', 'il faut encore que le triangle soit isocèle'] },
    { a: 'Quand toutes les longueurs d\'un triangle sont multipliées par 3, ses angles sont aussi multipliés par 3.', v: false, j: 'les angles ne changent pas dans un agrandissement', w: ['les angles sont multipliés par 9', 'toutes les mesures sont multipliées par 3', 'le triangle devient plus grand'] },
    { a: 'Quand toutes les longueurs d\'un triangle sont multipliées par 3, son aire est multipliée par 9.', v: true, j: 'la base et la hauteur sont chacune multipliées par 3', w: ['un triangle a trois côtés', 'l\'aire est multipliée par 3, comme les longueurs', 'l\'aire est multipliée par 6'], p: 3 }
  ];

  /* =====================================================================
   * Problèmes de Thalès
   * ===================================================================== */
  function figOmbre(k) { return [G.trait([-0.5, 0], [10.5, 0], 'cotation'), G.poly([[0, 0], [10, 0], [10, 5]], 'pale'), G.trait([10, 0], [10, 5], 'fort'), G.trait([10 * k, 0], [10 * k, 5 * k], 'fort2'), G.droit([10, 0], [9, 0], [10, 1]), G.droit([10 * k, 0], [0, 0], [10 * k, 1])]; }
  function ombre(alea) {
    var b = alea.choix([1, 1.2, 1.5, 1.6, 2]), o = alea.choix([0.8, 1, 2, 2.5]), n = alea.entier(4, 11), O2 = O.val(o).fois(n), quoi = alea.choix([['Un arbre', 'l\'arbre', 'de l\'arbre'], ['Un clocher', 'le clocher', 'du clocher'], ['Un mât', 'le mât', 'du mât']]);
    if (o === b) o = 0.8, O2 = O.val(o).fois(n);
    return { d: 'Un bâton vertical de ' + M(b, 'm') + ' a une ombre de ' + M(o, 'm') + '. Au même moment, ' + quoi[1] + ' a une ombre de ' + M(O2, 'm') + ' sur le sol horizontal.', q: 'Quelle est la hauteur ' + quoi[2] + ' ?', quoi: 'la hauteur ' + quoi[2], s: 'h', u: 'm', avant: [['Les rayons du soleil sont parallèles : hauteurs et ombres sont dans le même rapport.', 'h : ' + tn(b) + ' = ' + tn(O2) + ' : ' + tn(o)]], e: tn(b) + ' · ' + tn(O2) + ' : ' + tn(o), f: 'h = hauteur du bâton · (grande ombre : petite ombre)', rub: R.thales, ind: 'Combien de fois la grande ombre est-elle plus longue que la petite ?', p: [{ e: tn(o) + ' · ' + tn(O2) + ' : ' + tn(b), m: 'Compare les hauteurs entre elles et les ombres entre elles.' }, { e: tn(O2) + ' + ' + tn(b) + ' – ' + tn(o), m: 'On utilise des rapports, et non des différences.' }], c: C('mn', { am: m(o, 'm'), ab: m(O2, 'm'), bc: 'R' }, m(b, 'm')) };
  }
  function viseur(alea) {
    var b = alea.choix([1, 1.5, 2]), x = alea.entier(2, 4), n = alea.entier(4, 9), D = x * n;
    return { d: 'Au ras du sol, on aligne le haut d\'un piquet vertical de ' + M(b, 'm') + ' avec le sommet d\'un immeuble. L\'œil se trouve à ' + M(x, 'm') + ' du piquet. Le piquet se trouve à ' + M(D - x, 'm') + ' de l\'immeuble.', q: 'Quelle est la hauteur de l\'immeuble ?', quoi: 'la hauteur de l\'immeuble', fig: figOmbre(0.25), fo: { h: 110, note: 'Figure non à l\'échelle.' }, s: 'h', u: 'm', avant: [['Distance de l\'œil à l\'immeuble.', x + ' + ' + (D - x) + ' = ' + m(D, 'm')], ['Écrire les rapports égaux.', 'h : ' + tn(b) + ' = ' + D + ' : ' + x]], f: 'h = hauteur du piquet · (grande distance : petite distance)', e: tn(b) + ' · ' + D + ' : ' + x, rub: R.thales, ind: 'Les deux triangles ont le même sommet : l\'œil.', p: [{ e: tn(b) + ' · ' + (D - x) + ' : ' + x, m: 'La base du grand triangle part de l\'œil, et non du piquet.' }, { e: tn(b) + ' · ' + x + ' : ' + D, m: 'Tu as inversé le rapport : l\'immeuble est plus haut que le piquet.' }], c: C('mn', { am: m(x, 'm'), mb: m(D - x, 'm'), bc: 'R' }, m(b, 'm')) };
  }
  function riviere(alea) {
    var a = alea.entier(3, 8), r = alea.choix([2, 3, 4, 5]), c = alea.entier(4, 9), b = c * r, x = a * (r - 1);
    return { d: 'Pour mesurer une rivière sans la traverser, on repère un arbre A sur l\'autre rive. On plante M au bord de l\'eau, puis B plus loin de la rivière, dans l\'alignement de A et M. N et C sont alignés avec A, et MN est parallèle à BC. On mesure MB = ' + M(x, 'm') + ', MN = ' + M(c, 'm') + ' et BC = ' + M(b, 'm') + '.', q: 'Quelle est la largeur AM de la rivière ?', quoi: 'la largeur AM', fig: figT(0.5), fo: { h: 140, note: 'Figure non à l\'échelle.' }, s: 'AM', u: 'm', avant: [['Écrire les rapports égaux.', 'AM : (AM + ' + x + ') = ' + c + ' : ' + b], ['BC est ' + r + ' fois plus long que MN, donc AB aussi par rapport à AM.', 'AB = ' + r + ' · AM'], ['MB est donc la différence.', 'MB = ' + (r - 1 === 1 ? '' : (r - 1) + ' · ') + 'AM']], f: 'AM = (MB · MN) : (BC – MN)', e: '(' + x + ' · ' + c + ') : (' + b + ' – ' + c + ')', rub: R.thales, ind: 'Compare BC et MN : combien de fois AB est-il plus long que AM ?', p: [{ e: '(' + x + ' · ' + c + ') : ' + b, m: 'MB n\'est pas le côté entier AB.' }, { e: x + ' + ' + (b - c), m: 'On utilise des rapports, et non des différences.' }], c: C('mn', { am: 'R', mb: m(x, 'm'), bc: m(b, 'm') }, m(c, 'm')) };
  }
  function oeil(alea) {
    var y = alea.choix([1.5, 1.6, 1.7]), x = alea.entier(1, 3), n = alea.entier(5, 12), D = x * n, pe = alea.choix([2, 2.2, 2.5]), dif = O.val(pe).moins(y), h = dif.fois(n).plus(y);
    return { d: 'Une personne regarde par-dessus un piquet vertical de ' + M(pe, 'm') + ' et voit son sommet aligné avec celui d\'une tour. Ses yeux sont à ' + M(y, 'm') + ' du sol. Elle se trouve à ' + M(x, 'm') + ' du piquet et à ' + M(D, 'm') + ' de la tour.', q: 'Quelle est la hauteur de la tour ?', quoi: 'la hauteur de la tour', s: 'h', u: 'm', avant: [['Hauteur du piquet au-dessus des yeux.', tn(pe) + ' – ' + tn(y) + ' = ' + m(dif, 'm')], ['Hauteur de la tour au-dessus des yeux.', tn(dif) + ' · ' + D + ' : ' + x + ' = ' + m(dif.fois(n), 'm')]], f: 'h = partie au-dessus des yeux + hauteur des yeux', e: tn(dif) + ' · ' + D + ' : ' + x + ' + ' + tn(y), rub: R.thales, ind: 'Trace une ligne horizontale à la hauteur des yeux.', p: [{ e: tn(dif) + ' · ' + D + ' : ' + x, m: 'Ajoute encore la hauteur des yeux.' }, { e: tn(pe) + ' · ' + D + ' : ' + x, m: 'Le petit triangle commence à la hauteur des yeux, et non au sol.' }], c: { t: [[1, '', 'mn', { am: 1, ab: n, bc: 'R*1' }], [-1 / n + '', 'val', '', { v: m(y, 'm') }]], eg: m(dif, 'm') } };
  }
  function aireT(alea) {
    var t = base(alea), u = t.u, h = alea.entier(2, 5) * 2 * t.q, S = t.BC * h / 2, s = S * t.p * t.p / (t.q * t.q);
    return { d: 'L\'aire du triangle ABC est de ' + M(S, u + '²') + '. ' + donneesT([['AM', t.AM], ['AB', t.AB]], u), quoi: 'l\'aire du triangle AMN', fig: figT(t.k), fo: NE, s: 'A', u: u + '²', avant: [['Rapport des longueurs.', 'k = ' + t.AM + ' : ' + t.AB], ['La base et la hauteur sont toutes les deux réduites dans ce rapport.', 'rapport des aires = k²']], f: 'A = A(ABC) · k²', e: tn(S) + ' · ' + t.AM + '² : ' + t.AB + '²', rub: R.thales, ind: 'L\'aire dépend de la base et de la hauteur : les deux changent.', p: [{ e: tn(S) + ' · ' + t.AM + ' : ' + t.AB, m: 'Ce rapport vaut pour les longueurs. Pour les aires, il faut son carré.' }], c: C('aireAMN', { am: m(t.AM, u), ab: m(t.AB, u), S: m(S, u + '²') }) };
  }
  function parcelle(alea) { // aire donnée -> longueur
    var t = base(alea), h = alea.entier(1, 3) * 2 * t.q, bc = t.BC * 5, S = bc * h / 2 * 5, H = h * 5;
    return { d: 'Un terrain triangulaire ABC a une aire de ' + M(S, 'm²') + '. Son côté BC mesure ' + M(bc, 'm') + '. Un chemin MN, parallèle à BC, passe à ' + M(O.val(H * t.p).divise(t.q), 'm') + ' du sommet A.', q: 'Quelle est la longueur MN du chemin ?', quoi: 'la longueur du chemin', fig: figT(t.k), fo: { h: 140, note: 'Figure non à l\'échelle.' }, s: 'MN', u: 'm', avant: [['Hauteur du triangle ABC.', '2 · ' + tn(S) + ' : ' + bc + ' = ' + m(H, 'm')], ['Les hauteurs et les bases sont dans le même rapport.', 'MN : ' + bc + ' = ' + tn(O.val(H * t.p).divise(t.q)) + ' : ' + H]], f: 'MN = BC · (petite hauteur : grande hauteur)', e: bc + ' · ' + tn(O.val(H * t.p).divise(t.q)) + ' : ' + H, rub: R.thales, ind: 'L\'aire permet de trouver la hauteur du terrain.', p: [{ e: bc + ' · ' + tn(O.val(H * t.p).divise(t.q)) + ' : ' + H / 2, m: 'Pour trouver la hauteur d\'un triangle, on double d\'abord l\'aire.' }], c: { t: [['1/' + 2 * S, '', 'produit', { l: [m(bc, 'm'), m(bc, 'm'), m(O.val(H * t.p).divise(t.q), 'm')] }]], eg: 'R' } };
  }
  var genPb = parPalier({ 1: [ombre], 2: [ombre, viseur], 3: [viseur, aireT], 4: [oeil, aireT], 5: [parcelle, riviere, oeil] });

  /* =====================================================================
   * Triangles semblables (niveau 2)
   * ===================================================================== */
  function triangle(alea) { var a, b, c; do { a = alea.entier(3, 7); b = alea.entier(a + 1, 9); c = alea.entier(b + 1, 12); } while (c >= a + b); return [a, b, c]; }
  function figDeux(t, k, n1, n2) {
    function T(l, x, f) { var X = (l[2] * l[2] + l[0] * l[0] - l[1] * l[1]) / (2 * l[2]), Y = Math.sqrt(l[0] * l[0] - X * X); return [[x, 0], [x + l[2] * f, 0], [x + X * f, Y * f]]; }
    var A = T(t, 0, 1), f = k > 1 ? 1.5 : 0.65, B = T(t, t[2] * 1.5, f), r = [];
    [[A, n1], [B, n2]].forEach(function (z) { r = r.concat(G.polyCote(z[0], [z[1][2], z[1][1], z[1][0]])); });
    return r;
  }
  var AIDE_SEM = 'Range les côtés de chaque triangle du plus court au plus long.';
  function semCote(alea) {
    var t = triangle(alea), u = unite(alea), k = alea.choix([1.5, 2, 2.5, 3]), i = alea.entier(0, 2), j = (i + 1) % 3, K = O.val(k), n2 = [null, null, null]; n2[j] = m(K.fois(t[j]), u); n2[i] = '?';
    return { d: 'Ces deux triangles sont semblables.', q: 'Calcule la longueur marquée d\'un « ? ».', quoi: 'la longueur inconnue', fig: figDeux(t, k, t.map(function (x) { return m(x, u); }), n2), fo: { h: 130, l: 280, note: 'Figure non à l\'échelle.' }, s: 'x', u: u, avant: [['Coefficient d\'agrandissement.', tn(K.fois(t[j])) + ' : ' + t[j] + ' = ' + tn(k)]], f: 'x = côté correspondant · k', e: t[i] + ' · ' + tn(k), r: 'on multiplie le côté correspondant par le coefficient d\'agrandissement', rub: R.semblables, ind: AIDE_SEM, p: [{ e: t[i] + ' + ' + tn(K.fois(t[j]).moins(t[j])), m: 'Dans un agrandissement, on multiplie les longueurs. On n\'ajoute pas la même longueur partout.', r: 'on ajoute la même longueur à chaque côté', f: 'x = côté correspondant + différence' }, { e: t[3 - i - j] + ' · ' + tn(k), m: 'Ce n\'est pas le côté correspondant.', r: 'on multiplie un autre côté par le coefficient d\'agrandissement', v: 1 }], c: { t: [[k + '', 'val', '', { v: m(t[i], u) }]], eg: 'R' } };
  }
  function semVerif(alea, p) {
    var t = triangle(alea), k = alea.choix(p >= 4 ? [1.2, 1.5, 2.5, 0.8] : [2, 3, 1.5]), oui = alea.entier(0, 1), u = unite(alea), b = t.map(function (x) { return O.val(x).fois(O.val(k)); });
    if (!oui) { var i = alea.entier(0, 2); b[i] = b[i].plus(alea.choix([0.5, 1])); if (b[2].valeur() >= b[0].valeur() + b[1].valeur()) return semVerif(alea, p); }
    var melA = alea.melanger(t), melB = alea.melanger(b), rap = t.map(function (x, i) { return O.arrondir(b[i].valeur() / x, 2); });
    return G.choix(alea, { fixe: false, enonce: '<p>Triangle 1 : ' + melA.map(function (x) { return M(x, u); }).join(' ; ') + '.</p><p>Triangle 2 : ' + melB.map(function (x) { return M(x, u); }).join(' ; ') + '.</p><p><strong>Ces triangles sont-ils semblables ?</strong></p>', bon: oui ? 'Oui, car les trois rapports de côtés correspondants sont égaux.' : 'Non, car les trois rapports de côtés correspondants ne sont pas tous égaux.', faux: oui ? [['Non, car leurs côtés n\'ont pas les mêmes longueurs.', 'Des triangles semblables ont la même forme, mais pas forcément la même taille.'], ['Non, car les trois rapports ne sont pas tous égaux.', 'Range d\'abord les côtés du plus court au plus long, puis recalcule les rapports.']] : [['Oui, car les trois rapports de côtés correspondants sont égaux.', 'Calcule les trois rapports, et pas seulement deux.'], ['Oui, car ce sont deux triangles.', 'Deux triangles quelconques n\'ont pas la même forme.']], ind: AIDE_SEM, et: [['Ranger les côtés.', t.map(function (x) { return tn(x); }).join(' ; ') + ' et ' + b.map(function (x) { return tn(x); }).join(' ; ')], ['Calculer les rapports.', rap.map(function (x, i) { return tn(b[i]) + ' : ' + t[i] + (O.val(x).fois(t[i]).egal(b[i]) ? ' = ' : ' ≈ ') + tn(x); }).join(' ; ')]], rub: R.semblables, c: { type: 'semblables', a: melA, b: melB.map(function (x) { return x.valeur(); }) } });
  }
  function semAngles(alea) {
    var a = alea.entier(4, 8) * 10, b = alea.entier(3, 6) * 10 + 5, c = 180 - a - b, oui = alea.entier(0, 1), d = oui ? c : c + 5;
    return G.choix(alea, { enonce: '<p>Un premier triangle a deux angles de ' + M(a, '°') + ' et ' + M(b, '°') + '. Un second triangle a deux angles de ' + M(a, '°') + ' et ' + M(d, '°') + '.</p><p><strong>Ces triangles sont-ils semblables ?</strong></p>', bon: oui ? 'Oui, car ils ont les mêmes angles.' : 'Non, car ils n\'ont pas les mêmes angles.', faux: oui ? [['Non, car un seul angle est le même.', 'Calcule le troisième angle de chaque triangle.'], ['On ne peut pas le savoir sans les longueurs.', 'Les angles suffisent pour reconnaître des triangles semblables.']] : [['Oui, car ils ont un angle de même mesure.', 'Un seul angle ne suffit pas. Calcule le troisième angle de chaque triangle.'], ['On ne peut pas le savoir sans les longueurs.', 'Les angles suffisent pour reconnaître des triangles semblables.']], ind: 'Calcule le troisième angle de chaque triangle.', et: [['Troisième angle du premier triangle.', '180° – ' + a + '° – ' + b + '° = ' + c + '°'], ['Troisième angle du second triangle.', '180° – ' + a + '° – ' + d + '° = ' + (180 - a - d) + '°']], rub: R.semblables, c: { type: 'semAngles', a: [a, b], b: [a, d] } });
  }
  function semAire(alea) {
    var u = unite(alea), k = alea.choix([1.5, 2, 2.5, 3, 4]), a = alea.entier(3, 8) * 2, S = alea.entier(4, 20) * 4, K = O.val(k);
    return { d: 'Deux triangles sont semblables. Un côté du premier mesure ' + M(a, u) + ', et le côté correspondant du second ' + M(K.fois(a), u) + '. Le premier a une aire de ' + M(S, u + '²') + '.', quoi: 'l\'aire du second triangle', s: 'A', u: u + '²', avant: [['Coefficient d\'agrandissement.', tn(K.fois(a)) + ' : ' + a + ' = ' + tn(k)]], f: 'A = A₁ · k²', e: S + ' · ' + tn(k) + '²', r: 'on multiplie l\'aire par le carré du coefficient', rub: R.semblables, ind: 'La base et la hauteur sont toutes les deux agrandies.', p: [{ e: S + ' · ' + tn(k), m: 'Ce coefficient vaut pour les longueurs. Pour les aires, on utilise son carré.', r: 'on multiplie l\'aire par le coefficient', f: 'A = A₁ · k' }, { e: S + ' · ' + tn(k) + ' · 2', m: 'k² signifie k · k.', r: 'on multiplie l\'aire par le double du coefficient', f: 'A = A₁ · 2 · k' }].slice(0, k === 2 ? 1 : 2), c: C('aireAMN', { ab: m(a, u), am: m(K.fois(a), u), S: m(S, u + '²') }) };
  }
  function semHauteur(alea) {
    var t = alea.choix([[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30]]), u = unite(alea), a = t[0], b = t[1], c = t[2], P = [[0, 0], [c, 0], [a * a / c, a * b / c]], H = [a * a / c, 0];
    return { d: 'Le triangle ABC est rectangle en C. CH est la hauteur issue de C. Les triangles ABC et CBH sont semblables.', quoi: 'la longueur CH', fig: [G.poly(P), G.trait(P[2], H, 'haut'), G.droit(H, P[0], P[2]), G.droit(P[2], P[0], P[1]), G.cote(P[0], P[2], m(a, u), P[1]), G.cote(P[1], P[2], m(b, u), P[0]), G.cote(P[0], P[1], m(c, u), P[2]), G.texte(P[0], 'B', [-1, -0.5], 'nom'), G.texte(P[1], 'A', [1, -0.5], 'nom'), G.texte(P[2], 'C', [0, 1], 'nom'), G.texte(H, 'H', [0.9, 0.7], 'nom')], s: 'CH', u: u, avant: [['Écrire des côtés correspondants dans le même rapport.', 'CH/AC = BC/AB']], f: 'CH = (AC · BC) : AB', e: '(' + b + ' · ' + a + ') : ' + c, r: 'on multiplie les deux côtés de l\'angle droit, puis on divise par l\'hypoténuse', rub: R.semblables, ind: 'Dans le triangle CBH, l\'hypoténuse est BC.', p: [{ e: '(' + b + ' · ' + a + ') : 2', m: 'C\'est l\'aire du triangle ABC.', r: 'on multiplie les deux côtés de l\'angle droit, puis on divise par 2', f: 'CH = (AC · BC) : 2' }, { e: '(' + c + ' · ' + a + ') : ' + b, m: 'Les côtés ne correspondent pas : AC et CH sont en face du même angle B.', r: 'on multiplie l\'hypoténuse et le petit côté, puis on divise par l\'autre côté', f: 'CH = (AB · BC) : AC' }], c: { t: [[1, '', 'hauteurRect', { a: m(a, u), b: m(b, u) }]], eg: 'R' } };
  }
  function semInverse(alea) {
    var u = unite(alea), k = alea.choix([1.5, 2, 3, 4, 5]), a = alea.entier(3, 9) * 2, S = alea.entier(3, 12) * 4, K = O.val(k), S2 = K.fois(K).fois(S);
    return { d: 'Deux triangles semblables ont des aires de ' + M(S, u + '²') + ' et ' + M(S2, u + '²') + '. Un côté du plus petit mesure ' + M(a, u) + '.', quoi: 'la longueur du côté correspondant', s: 'x', u: u, avant: [['Rapport des aires.', tn(S2) + ' : ' + S + ' = ' + tn(K.fois(K))], ['Coefficient d\'agrandissement.', '√' + (k % 1 ? '(' + tn(K.fois(K)) + ')' : tn(K.fois(K))) + ' = ' + tn(k)]], f: 'x = côté · √(rapport des aires)', e: a + ' · √(' + tn(S2) + ' : ' + S + ')', r: 'on prend la racine carrée du rapport des aires, puis on multiplie le côté', rub: R.semblables, ind: 'Le rapport des aires est le carré du coefficient.', p: [{ e: a + ' · ' + tn(S2) + ' : ' + S, m: 'Le rapport des aires n\'est pas celui des longueurs : prends sa racine carrée.', r: 'on multiplie le côté par le rapport des aires', f: 'x = côté · rapport des aires' }], c: C('aireAMN', { ab: m(a, u), am: 'R', S: m(S, u + '²') }, m(S2, u + '²')) };
  }
  var genSem = parPalier({ 2: [semCote], 3: [semCote, semAire], 4: [semAire, semHauteur], 5: [semInverse, semHauteur] });

  /* =====================================================================
   * Homothétie (niveau 2)
   * ===================================================================== */
  var QUATRE = [[[1, 1], [3, 1], [2, 2]], [[1, 0], [3, 1], [1, 2]], [[2, 0], [3, 2], [1, 2]], [[1, 1], [3, 0], [3, 2]]];
  function homRap(alea) {
    var k = alea.choix([0.5, 1.5, 2, 2.5, 3]), a = alea.entier(3, 9) * 2, u = unite(alea), i = O.val(k).fois(a);
    return { d: 'Une homothétie de rapport positif transforme un segment de ' + M(a, u) + ' en un segment de ' + M(i, u) + '.', quoi: 'le rapport de cette homothétie', s: 'k', f: 'k = image : départ', e: tn(i) + ' : ' + a, r: 'on divise la longueur de l\'image par la longueur de départ', rub: R.homothetie, ind: 'Par quel nombre multiplie-t-on la longueur de départ ?', p: [{ e: a + ' : ' + tn(i), m: 'Tu as inversé le rapport : divise l\'image par le départ.', r: 'on divise la longueur de départ par celle de l\'image', f: 'k = départ : image' }, { e: Math.abs(i.valeur() - a) + '', m: 'Le rapport est un quotient, et non une différence.', r: 'on calcule la différence des deux longueurs', f: 'k = image – départ' }], c: C('quotient', { n: m(i, u), d: m(a, u) }) };
  }
  function homDist(alea) {
    var k = alea.choix([1.5, 2, 3, 4]), a = alea.entier(2, 7) * 2, u = unite(alea);
    return { d: 'Une homothétie de centre O et de rapport ' + M(k) + ' envoie A sur A\'. On sait que OA = ' + M(a, u) + '.', quoi: 'la distance AA\'', s: 'AA\'', u: u, avant: [['Distance du centre à l\'image.', 'OA\' = ' + tn(k) + ' · ' + a + ' = ' + m(O.val(k).fois(a), u)]], f: 'AA\' = OA\' – OA', e: tn(k) + ' · ' + a + ' – ' + a, r: 'on calcule OA\', puis on soustrait OA', rub: R.homothetie, ind: 'O, A et A\' sont alignés. Fais un croquis.', p: [{ e: tn(k) + ' · ' + a, m: 'C\'est la distance OA\'. On demande AA\'.', r: 'on multiplie OA par le rapport', f: 'AA\' = k · OA' }, { e: tn(k) + ' · ' + a + ' + ' + a, m: 'Le rapport est positif : A et A\' sont du même côté de O.', r: 'on calcule OA\', puis on ajoute OA', f: 'AA\' = OA\' + OA' }], c: C('quotDiff', { a: m(a, u), k: k }) };
  }
  function homNeg(alea) {
    var k = alea.choix([1, 1.5, 2, 3]), a = alea.entier(2, 7) * 2, u = unite(alea);
    return { d: 'Une homothétie de centre O et de rapport ' + O.hm('–' + tn(k)) + ' envoie A sur A\'. On sait que OA = ' + M(a, u) + '.', quoi: 'la distance AA\'', s: 'AA\'', u: u, avant: [['Distance du centre à l\'image.', 'OA\' = ' + tn(k) + ' · ' + a + ' = ' + m(O.val(k).fois(a), u)]], f: 'AA\' = OA + OA\'', e: a + ' + ' + tn(k) + ' · ' + a, r: 'on calcule OA\', puis on ajoute OA, car O est entre A et A\'', rub: R.homothetie, ind: 'Le rapport est négatif : de quel côté de O se trouve A\' ?', p: [{ e: tn(k) + ' · ' + a, m: 'C\'est la distance OA\'. On demande AA\'.', r: 'on multiplie OA par le rapport, sans son signe', f: 'AA\' = OA\'' }, { e: tn(k) + ' · ' + a + ' – ' + a, m: 'Le rapport est négatif : A et A\' sont de part et d\'autre de O.', r: 'on calcule OA\', puis on soustrait OA', f: 'AA\' = OA\' – OA' }], c: C('quotDiff', { a: m(a, u), k: -k }) };
  }
  function homAire(alea) {
    var k = alea.choix([0.5, 1.5, 2, 3, 4]), u = unite(alea), S = alea.entier(3, 15) * 4, neg = alea.entier(0, 1);
    return { d: 'Une homothétie de rapport ' + O.hm((neg ? '–' : '') + tn(k)) + ' transforme une figure de ' + M(S, u + '²') + '.', quoi: 'l\'aire de l\'image', s: 'A\'', u: u + '²', f: 'A\' = A · k²', e: S + ' · ' + tn(k) + '²', r: 'on multiplie l\'aire par le carré du rapport', rub: R.homothetie, ind: 'Les longueurs sont multipliées par k. Et les aires ?', p: [{ e: S + ' · ' + tn(k), m: 'Ce rapport vaut pour les longueurs. Pour les aires, on utilise son carré.', r: 'on multiplie l\'aire par le rapport', f: 'A\' = A · k' }], c: C('aireAMN', { ab: 1, am: k, S: m(S, u + '²') }) };
  }
  function homInv(alea) {
    var k = alea.choix([0.5, 1.5, 2.5, 3, 4]), K = O.val(k), u = unite(alea), S = alea.entier(3, 15) * 4, P = alea.entier(6, 20) * 2, S2 = K.fois(K).fois(S);
    return { d: 'Une homothétie transforme une figure de ' + M(S, u + '²') + ' et de ' + M(P, u) + ' de périmètre en une figure de ' + M(S2, u + '²') + '.', quoi: 'le périmètre de l\'image', s: 'p\'', u: u, avant: [['Rapport des aires.', tn(S2) + ' : ' + S + ' = ' + tn(K.fois(K))]], f: 'p\' = p · √(A\' : A)', e: P + ' · √(' + tn(S2) + ' : ' + S + ')', r: 'on prend la racine carrée du rapport des aires, puis on multiplie le périmètre', rub: R.homothetie, ind: 'Trouve d\'abord le rapport des longueurs.', p: [{ e: P + ' · ' + tn(S2) + ' : ' + S, m: 'Le périmètre est une longueur : utilise la racine carrée du rapport des aires.', r: 'on multiplie le périmètre par le rapport des aires', f: 'p\' = p · (A\' : A)' }], c: C('aireAMN', { ab: m(P, u), am: 'R', S: m(S, u + '²') }, m(S2, u + '²')) };
  }
  var genHom = parPalier({ 2: [homRap], 3: [homDist, homRap], 4: [homNeg, homAire], 5: [homInv, homNeg] });
  function homVis(alea, p) {
    var P = alea.choix(QUATRE), k = alea.choix(p <= 2 ? [1.5, 2, 2.5, 3, 0.5] : [-1, -2, -1.5, 0.5, 2.5, -0.5]), i = alea.entier(0, P.length - 1), A = P[i], K = O.val(k), N = 'ABC'[i];
    function co(x, y) { return '(' + tn(x).replace('-', '–') + ' ; ' + tn(y).replace('-', '–') + ')'; }
    var x = K.fois(A[0]), y = K.fois(A[1]), bon = co(x, y), F = [[co(O.val(0).moins(x), O.val(0).moins(y)), 'Vérifie le signe du rapport : l\'image est-elle du même côté de O ?'], [co(O.val(A[0]).plus(K), O.val(A[1]).plus(K)), 'On multiplie les coordonnées par le rapport. On ne l\'ajoute pas.'], [co(y, x), 'Tu as échangé les deux coordonnées.'], [co(O.val(A[0]), y), 'Les deux coordonnées sont multipliées par le rapport.'], [co(x, O.val(A[1])), 'Les deux coordonnées sont multipliées par le rapport.']], vus = {}; vus[bon] = 1;
    F = F.filter(function (f) { if (vus[f[0]]) return false; vus[f[0]] = 1; return true; }).slice(0, 3);
    return G.choix(alea, { type: 'visuel', enonce: '<p>Le triangle ABC est transformé par une homothétie de centre O(0 ; 0) et de rapport ' + O.hm(tn(k).replace('-', '–')) + '. Le point ' + N + ' a pour coordonnées ' + O.hm(co(A[0], A[1])) + '.</p><p><strong>Quelles sont les coordonnées de l\'image de ' + N + ' ?</strong></p>', bon: bon, faux: F, ind: 'Règle le rapport, puis lis la position de l\'image.', et: [['Multiplier chaque coordonnée par le rapport.', bon]], rub: R.homothetie, visuel: { type: 'homothetie', k: k, p: P }, c: { type: 'listeVrai', vrais: [bon] } });
  }
  var BHOM = [
    { a: 'Une homothétie de rapport 3 multiplie toutes les longueurs par 3.', v: true, j: 'le rapport est le quotient d\'une longueur image par la longueur de départ', w: ['elle ajoute 3 à toutes les longueurs', 'elle multiplie les longueurs par 9', 'elle ne change que la position de la figure'] },
    { a: 'Une homothétie de rapport –2 réduit la figure.', v: false, j: 'les longueurs sont multipliées par 2 ; le signe place l\'image de l\'autre côté du centre', w: ['un rapport négatif n\'existe pas', '–2 est plus petit que 1', 'les longueurs diminuent de 2'], m: 'Le signe indique le côté du centre, et non la taille.' },
    { a: 'Une homothétie de rapport 0,5 donne une figure plus petite.', v: true, j: 'les longueurs sont divisées par 2', w: ['le rapport est négatif', 'le rapport est positif, donc la figure est agrandie', 'la figure garde la même taille'] },
    { a: 'Une homothétie change les angles de la figure.', v: false, j: 'la figure garde la même forme', w: ['la figure garde la même taille', 'les angles sont multipliés par le rapport', 'l\'image est plus grande'] },
    { a: 'Un segment et son image par une homothétie sont parallèles.', v: true, j: 'une homothétie conserve la direction des droites', w: ['ils ont la même longueur', 'ils se coupent au centre', 'cela dépend du rapport'], m: 'Un croquis avec un centre et un rapport de 2 aide à le voir.' },
    { a: 'Une homothétie de rapport –1 correspond à une symétrie centrale.', v: true, j: 'chaque point passe de l\'autre côté du centre, à la même distance', w: ['la figure se réduit de 1', 'la figure disparaît, car –1 est négatif', 'c\'est une symétrie axiale'], p: 3 },
    { a: 'Une homothétie de rapport 4 multiplie les aires par 8.', v: false, j: 'les aires sont multipliées par 4², soit 16', w: ['les aires sont multipliées par 4', '4 · 2 = 8', 'une aire a deux dimensions, donc on double le rapport'], p: 3 }
  ];

  var N12 = [1, 2], T = 'GM 11.4';
  return { objectifs: [
    { id: 'E11-cal', module: 'E', annee: 11, niveaux: N12, theme: T, titre: 'Calculer une longueur avec le théorème de Thalès', modeles: G.modeles(genCal, { plus: [{ type: 'choix', nom: 'Écrire les rapports', gen: genEgalite, pMax: 4 }, { type: 'visuel', nom: 'Parallèle à déplacer', gen: genVis }, { type: 'vraifaux', nom: 'Vrai ou faux : propriétés', gen: G.banque(BANQUE, R.thales) }] }) },
    { id: 'E11-pb', module: 'E', annee: 11, niveaux: N12, theme: T, titre: 'Résoudre des problèmes avec le théorème de Thalès', modeles: [{ type: 'probleme', nom: 'Problème', gen: function (a, p, c) { return G.directe(genPb(a, p, c), 'probleme'); } }] },
    { id: 'E11-sem', module: 'E', annee: 11, niveaux: [2], theme: T, titre: 'Reconnaître et utiliser des triangles semblables', modeles: G.modeles(genSem, { plus: [{ type: 'choix', nom: 'Semblables ou non', gen: function (a, p) { return p <= 3 && a.entier(0, 1) ? semAngles(a) : semVerif(a, p); } }] }) },
    { id: 'E11-hom', module: 'E', annee: 11, niveaux: [2], theme: T, titre: 'Utiliser le rapport d\'une homothétie', modeles: G.modeles(genHom, { plus: [{ type: 'visuel', nom: 'Homothétie à régler', gen: homVis }, { type: 'vraifaux', nom: 'Vrai ou faux : propriétés', gen: G.banque(BHOM, R.homothetie) }] }) }
  ] };
});
