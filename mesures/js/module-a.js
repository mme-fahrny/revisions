/*
 * mesures/js/module-a.js — Module A : unités et conversions (9e, 10e)
 * --------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « MesuresModuleA ». Node : require.
 *
 * Chaque générateur reçoit (alea, p, ctx) ; p est le PALIER, de 1 à 5 :
 *   niveau 1 : palier = difficulté (1 à 4) ; niveau 2 : palier = difficulté + 1 (2 à 5).
 *   D1 unités voisines, nombres entiers ; D2 unités éloignées, nombres décimaux ;
 *   D3 ares et hectares, volume et capacité, heures décimales ;
 *   D4 sommes d'unités différentes, durées avec pause, problèmes ;
 *   D5 trois unités enchaînées, comparaisons, données superflues, répartitions.
 *   La 10e commence avec des nombres décimaux dès D1, et volume-capacité dès D2.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'));
  else racine.MesuresModuleA = fabrique(racine.MesuresOutils);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O) {
  'use strict';

  var F = O.F, val = O.val, p10 = O.p10, tn = O.tn, hm = O.hm, mes = O.mes, U = O.UNITES, R = O.RUBRIQUES, etape = O.etape;
  var conv = O.convertir, NB = O.NBSP;

  function Q(q) { return O.finaliser(q); }
  function est10(ctx) { return (ctx && ctx.objectifAnnee || 9) >= 10; }
  function nbUnites(n) { return n + ' unité' + (n > 1 ? 's' : ''); }

  /* =====================================================================
   * Tirage d'une conversion
   * ===================================================================== */
  /* Couples d'unités par grandeur et par palier (chaque couple sert dans les deux sens). */
  var COUPLES = {
    longueur: {
      1: ['m cm', 'm dm', 'cm mm', 'dm cm', 'km m'],
      2: ['m mm', 'hm m', 'dam m', 'dm mm', 'km m', 'm cm', 'km hm'],
      3: ['km dm', 'hm cm', 'dam cm', 'dam mm', 'km dam', 'km cm', 'hm dm']
    },
    aire: {
      1: ['m² dm²', 'dm² cm²', 'cm² mm²'],
      2: ['m² cm²', 'dm² mm²', 'm² dm²', 'dam² m²', 'dm² cm²', 'hm² dam²'],
      3: ['ha m²', 'a m²', 'ha a', 'km² ha', 'ha m²', 'a dm²', 'm² mm²']
    },
    volume: {
      1: ['m³ dm³', 'dm³ cm³', 'l dl', 'l ml', 'hl l', 'l cl', 'cm³ mm³'],
      2: ['m³ cm³', 'dm³ cm³', 'l ml', 'dl ml', 'hl dl', 'dal cl', 'm³ dm³', 'cm³ mm³', 'cl ml'],
      3: ['m³ l', 'dm³ l', 'cm³ ml', 'l cm³', 'cl cm³', 'dl cm³', 'm³ hl', 'dm³ cl', 'hl dm³']
    },
    masse: {
      1: ['kg g', 't kg', 'g mg'],
      2: ['q kg', 'hg g', 'dag g', 'kg g', 't kg', 'g cg', 'kg dag'],
      3: ['t g', 'kg mg', 'q g', 'hg dg', 't q', 'dag mg', 'kg cg']
    }
  };

  function grandeurDe(ctx, defaut) { return ctx && ctx.grandeur || defaut; }
  function melange(u1, u2) { return U[u1].g !== U[u2].g; }

  /** Nombre à 2 ou 3 chiffres significatifs (jamais un multiple de 10), fois 10^s. */
  function chiffres(alea, max) {
    var n;
    do { n = alea.entier(max > 100 && alea.suivant() < 0.5 ? 101 : 11, max); } while (n % 10 === 0);
    return n;
  }

  /** Conversion aléatoire du palier p : { v, de, vers, res, n }. */
  function tirer(alea, g, p, dixieme) {
    var liste = COUPLES[g][Math.min(p, 3)];
    if (dixieme && g === 'volume' && p === 2) liste = liste.concat(COUPLES[g][3], COUPLES[g][3]);
    if (dixieme && g === 'volume' && p >= 4) liste = liste.concat(['m³ cl', 'dal cm³', 'm³ dal']);
    for (;;) {
      var c = alea.choix(liste).split(' ');
      if (alea.suivant() < 0.5) c.reverse();
      var n = U[c[0]].e - U[c[1]].e, v, res;
      if (p === 1 && !dixieme) {
        // nombres entiers des deux côtés
        do { res = alea.entier(2, n === 0 ? 90 : 20); } while (res === 10);
        if (n >= 0) { v = val(res); res = v.fois(p10(n)); } else { res = val(res); v = res.fois(p10(-n)); }
      } else {
        v = val(chiffres(alea, p >= 3 ? 990 : 200)).fois(p10(alea.entier(-3, 3)));
        res = v.fois(p10(n));
        if (p === 1 && v.estEntier() && res.estEntier() && alea.suivant() < 0.7) continue;
      }
      if ([v, res].some(function (x) { return x.compare(new F(1, 1000)) < 0 || x.compare(1000000) > 0 || O.nbDecimales(x) > 3; })) continue;
      if (p === 2 && v.compare(20000) > 0) continue;
      return { v: v, de: c[0], vers: c[1], res: res, n: n };
    }
  }

  /** Suite décimale de l'unité (ha -> hm², a -> dam²) et position. */
  function place(u) {
    var g = U[u].g, eq = U[u].egale || u;
    return { g: g, i: O.SUITES[g].indexOf(eq) };
  }
  /** Phrase sur le nombre de rangs entre deux unités de même grandeur. */
  function phraseRangs(de, vers, avecTotal) {
    var a = place(de), b = place(vers), r = O.RANGS[a.g], k = Math.abs(a.i - b.i);
    if (a.i < 0 || b.i < 0) return 'Utiliser la relation entre ' + de + ' et ' + vers + '.';
    var noms = [U[de].egale ? '1 ' + de + ' = 1 ' + U[de].egale : '', U[vers].egale ? '1 ' + vers + ' = 1 ' + U[vers].egale : ''].filter(Boolean);
    return (noms.length ? noms.join(' et ') + '. ' : '') + 'De ' + (U[de].egale || de) + ' à ' + (U[vers].egale || vers) + ', ' +
      (avecTotal ? 'il y a ' + nbUnites(k) + ' d\'écart et ' + r + ' rang' + (r > 1 ? 's' : '') + ' par unité, soit ' + (k * r) + ' rang' + (k * r > 1 ? 's' : '') + '.' : '');
  }

  /** Étapes de correction d'une conversion. */
  function etapesConv(c) {
    if (melange(c.de, c.vers)) return etapesVolCap(c);
    if (c.n === 0) return [etape(1, 'Les deux unités sont égales : ' + O.relation(c.de, c.vers) + '.', hm(mes(c.v, c.de) + ' = ' + mes(c.res, c.vers)))];
    var fois = c.n > 0, k = tn(p10(Math.abs(c.n)));
    return [
      etape(1, phraseRangs(c.de, c.vers, true), hm(O.relation(c.de, c.vers))),
      etape(2, 'Aller vers une unité plus ' + (fois ? 'petite : multiplier par ' : 'grande : diviser par ') + k + '.',
        hm(mes(c.v, c.de) + ' = ' + tn(c.v) + (fois ? ' · ' : ' : ') + k + NB + c.vers + ' = ' + mes(c.res, c.vers)))
    ];
  }
  /** Volume <-> capacité : passer par 1 dm³ = 1 l (méthode de l'aide-mémoire). */
  function etapesVolCap(c) {
    var deVol = U[c.de].g === 'volume', pivot1 = deVol ? 'dm³' : 'l', pivot2 = deVol ? 'l' : 'dm³';
    var x = conv(c.v, c.de, pivot1), st = [], n = 1;
    if (c.de !== pivot1) st.push(etape(n++, 'Exprimer ' + (deVol ? 'le volume en décimètres cubes' : 'la capacité en litres') + ' (' + O.relation(c.de, pivot1) + ').', hm(mes(c.v, c.de) + ' = ' + mes(x, pivot1))));
    st.push(etape(n++, 'Appliquer l\'égalité 1 l = 1 dm³.', hm(mes(x, pivot1) + ' = ' + mes(x, pivot2))));
    if (c.vers !== pivot2) st.push(etape(n++, 'Exprimer le résultat dans l\'unité demandée (' + O.relation(c.vers, pivot2) + ').', hm(mes(x, pivot2) + ' = ' + mes(c.res, c.vers))));
    return st;
  }
  function verifConv(c) {
    if (c.n === 0) return '';
    var k = tn(p10(Math.abs(c.n)));
    return 'Vérification : on refait le chemin dans l\'autre sens. ' + hm(tn(c.res) + (c.n > 0 ? ' : ' : ' · ') + k + ' = ' + tn(c.v)) + ', on retrouve ' + hm(mes(c.v, c.de)) + '.';
  }

  /** Réponses fausses typiques d'une conversion. */
  function piegesConv(c) {
    var l = [], n = c.n, v = c.v, g1 = U[c.de].g, g2 = U[c.vers].g, rel = O.relation(c.de, c.vers);
    function p(e, m) { l.push({ valeur: v.fois(p10(e)), message: m }); }
    if (melange(c.de, c.vers)) {
      if (n !== 0) p(0, 'Le nombre a été recopié tel quel, mais ' + c.de + ' et ' + c.vers + ' ne sont pas la même unité. L\'égalité à retenir est 1 l = 1 dm³.');
      var vol = g1 === 'volume' ? c.de : c.vers, cap = g1 === 'volume' ? c.vers : c.de;
      if (vol !== 'dm³' && cap !== 'l') p(g1 === 'volume' ? -U[cap].e : U[cap].e, 'Tu as compté 1 l = 1 ' + vol + '. L\'égalité est 1 l = 1 dm³.');
      p(-n, 'Tu es parti dans le mauvais sens : ' + rel + '. Demande-toi si le nombre doit augmenter ou diminuer.');
      p(n + 1, 'Un rang de trop. Passe par 1 l = 1 dm³, puis compte les rangs.');
      p(n - 1, 'Il manque un rang. Passe par 1 l = 1 dm³, puis compte les rangs.');
      return l;
    }
    if (n === 0) return [{ valeur: v.fois(10), message: 'Les deux unités sont égales : ' + rel + '. Le nombre ne change pas.' }];
    p(-n, n > 0 ? 'Tu as divisé au lieu de multiplier : 1 ' + c.vers + ' est plus petit que 1 ' + c.de + ', il en faut donc davantage.'
      : 'Tu as multiplié au lieu de diviser : 1 ' + c.vers + ' est plus grand que 1 ' + c.de + ', il en faut donc moins.');
    var r = O.RANGS[g1];
    if (r > 1) {
      var unRang = 'Tu as compté un seul rang par unité, comme pour des longueurs. ' + (g1 === 'aire' ? 'Pour les aires, il y en a deux : 1 m² = 100 dm².' : 'Pour les volumes, il y en a trois : 1 m³ = 1\'000 dm³.');
      p(n / r, unRang);
      if (r === 3) p(2 * n / 3, 'Tu as compté deux rangs par unité, comme pour des aires. Pour les volumes, il y en a trois : 1 m³ = 1\'000 dm³.');
    }
    if (c.de === 'ha' || c.vers === 'ha') {
      var autre = c.de === 'ha' ? c.vers : c.de;
      if (autre === 'm²') p(n > 0 ? 2 : -2, 'Tu as confondu l\'hectare et l\'are : 1 a = 100 m², mais 1 ha = 10\'000 m².');
    }
    if ((c.de === 'a' || c.vers === 'a') && (c.de === 'm²' || c.vers === 'm²')) p(n > 0 ? 4 : -4, 'Tu as confondu l\'are et l\'hectare : 1 ha = 10\'000 m², mais 1 a = 100 m².');
    p(n > 0 ? n - 1 : n + 1, 'Il manque un rang : ' + rel + '.');
    p(n > 0 ? n + 1 : n - 1, 'Il y a un rang de trop : ' + rel + '.');
    return l;
  }
  function indiceConv(c) {
    if (melange(c.de, c.vers)) return 'Une seule égalité relie les volumes et les capacités : 1 l = 1 dm³. ' + (U[c.de].g === 'volume' ? (c.de === 'dm³' ? 'Ton volume est déjà en dm³.' : 'Exprime d\'abord le volume en dm³.') : (c.de === 'l' ? 'Ta capacité est déjà en litres.' : 'Exprime d\'abord la capacité en litres.'));
    var r = O.RANGS[U[c.de].g], t = '';
    if (c.n === 0) return 'Compare les deux unités : à quelle unité est égal 1 ' + (U[c.de].egale ? c.de : c.vers) + ' ?';
    [c.de, c.vers].forEach(function (u) { if (U[u].egale) t += '1 ' + u + ' = 1 ' + U[u].egale + '. '; });
    if (place(c.de).i < 0 || place(c.vers).i < 0) t += 'Rappel : 1 t = 1\'000 kg et 1 q = 100 kg. ';
    else if (r > 1) t += 'Pour ' + O.NOMS_GRANDEURS[U[c.de].g] + ', il y a ' + r + ' rangs par unité dans le tableau. ';
    return t + '1 ' + c.vers + ' est plus ' + (c.n > 0 ? 'petit' : 'grand') + ' que 1 ' + c.de + ' : le nombre va-t-il augmenter ou diminuer ?';
  }
  function rubriqueConv(u1, u2) {
    if (u2 && melange(u1, u2)) return R.volcap;
    return R[U[u1].g];
  }
  function controleConv(c) {
    return { type: 'conversion', v: c.v.toString(), de: c.de, vers: c.vers, empreintes: [tn(c.v) + '|' + c.de + '|' + c.vers] };
  }
  function consigneNombre(u) { return 'L\'unité est déjà affichée : écris seulement le nombre.'; }

  /* ---------- Application directe ---------- */
  function genConvertir(alea, p, ctx) {
    var c = tirer(alea, grandeurDe(ctx, 'longueur'), p, est10(ctx));
    return Q({
      type: 'directe',
      enonce: '<p>Convertis ' + hm(mes(c.v, c.de)) + ' en ' + hm(c.vers) + '.</p>',
      consigne: consigneNombre(), suffixe: c.vers,
      reponse: { type: 'nombre', valeur: c.res, relation: O.relation(c.de, c.vers) },
      pieges: piegesConv(c), indice: indiceConv(c), etapes: etapesConv(c), verification: verifConv(c),
      rubrique: rubriqueConv(c.de, c.vers), controle: controleConv(c)
    });
  }

  /* ---------- Tableau de conversion (outil visuel) ---------- */
  /** Tous les chiffres du nombre ont une colonne dans le tableau (sans dam³ : hors programme en 9e). */
  function tient(v, u) {
    var g = U[u].g, i = place(u).i, r = O.RANGS[g], dernier = O.SUITES[g].length - 1;
    var chiffresAvant = tn(v).replace(/'/g, '').split(',')[0].length - 1, debut = g === 'volume' ? 1 : 0;
    return chiffresAvant <= (i - debut) * r + r - 1 && O.nbDecimales(v) <= (dernier - i) * r;
  }
  function genTableau(alea, p, ctx) {
    // un tableau = une seule grandeur : pour les volumes et capacités, on reste aux couples du palier 2
    var c, g = grandeurDe(ctx, 'longueur');
    do { c = tirer(alea, g, g === 'volume' ? Math.min(p, 2) : p, est10(ctx)); }
    while (melange(c.de, c.vers) || c.n === 0 || place(c.de).i < 0 || place(c.vers).i < 0 || !tient(c.v, c.de) || !tient(c.res, c.vers));
    var s = O.SUITES[U[c.de].g], i1 = place(c.de).i, i2 = place(c.vers).i;
    // les unités utiles : celles entre les deux, plus celles qu'occupent les chiffres
    var a = Math.min(i1, i2), b = Math.max(i1, i2), r = O.RANGS[U[c.de].g];
    var ent = tn(c.v).replace(/'/g, '').split(',')[0].length, dec = O.nbDecimales(c.v);
    a = Math.max(0, Math.min(a, i1 - Math.ceil((ent - 1) / r)));
    b = Math.min(s.length - 1, Math.max(b, i1 + Math.ceil(dec / r)));
    return Q({
      type: 'visuel',
      enonce: '<p>Convertis ' + hm(mes(c.v, c.de)) + ' en ' + hm(c.vers) + ' à l\'aide du tableau.</p>',
      consigne: 'Place le chiffre des unités dans la bonne case, puis touche l\'unité demandée. ' + consigneNombre(), suffixe: c.vers,
      visuel: { type: 'tableau', grandeur: U[c.de].g, unites: s.slice(a, b + 1), rangs: r, valeur: tn(c.v), unite: c.de, egales: [c.de, c.vers].filter(function (u) { return U[u].egale; }).map(function (u) { return { u: u, e: U[u].egale }; }) },
      reponse: { type: 'nombre', valeur: c.res, relation: O.relation(c.de, c.vers) },
      pieges: piegesConv(c),
      indice: (r > 1 ? 'Chaque unité occupe ' + r + ' colonnes : le chiffre des unités se place dans celle de droite.' : 'Le chiffre des unités de ' + tn(c.v) + ' se place dans la colonne de l\'unité de départ.') + ' La virgule se place ensuite dans la colonne de l\'unité demandée.',
      etapes: etapesConv(c), verification: verifConv(c), rubrique: rubriqueConv(c.de, c.vers), controle: controleConv(c)
    });
  }

  /* ---------- Somme de mesures, complément (D4 et D5) ---------- */
  var FAMILLES = {
    longueur: [['km', 'hm', 'm'], ['m', 'dm', 'cm'], ['m', 'cm', 'mm'], ['km', 'dam', 'm']],
    aire: [['m²', 'dm²', 'cm²'], ['ha', 'a', 'm²'], ['dm²', 'cm²', 'mm²']],
    volume: [['l', 'dl', 'cl'], ['hl', 'l', 'dl'], ['m³', 'dm³', 'l'], ['dm³', 'cl', 'cm³'], ['l', 'cl', 'ml']],
    masse: [['kg', 'hg', 'g'], ['t', 'q', 'kg'], ['kg', 'dag', 'g'], ['g', 'cg', 'mg']]
  };
  /** Termes de grandeurs comparables dans des unités différentes ; vers : l'une des unités. */
  function tirerTermes(alea, g, nb) {
    for (;;) {
      var fam = alea.choix(FAMILLES[g]), us = alea.melanger(fam).slice(0, nb);
      us.sort(function (a, b) { return U[b].e - U[a].e; });
      var vers = alea.choix(us), base = us[us.length - 1];
      var t = us.map(function (u) {
        var e = U[us[0]].e - U[u].e;
        var v = val(alea.entier(12, 95)).fois(p10(e - 1 - alea.entier(0, Math.min(1, e))));
        return { v: v, u: u };
      });
      if (t.some(function (x) { return O.nbDecimales(x.v) > 1 || x.v.compare(100000) > 0 || x.v.compare(1) < 0; })) continue;
      var tot = t.reduce(function (s, x) { return s.plus(conv(x.v, x.u, vers)); }, val(0));
      if (O.nbDecimales(tot) > 3 || tot.compare(1000000) > 0) continue;
      return { termes: t, vers: vers, total: tot, base: base };
    }
  }
  function genSomme(alea, p, ctx) {
    var g = grandeurDe(ctx, 'longueur'), s = tirerTermes(alea, g, p >= 5 ? 3 : 2);
    var brut = s.termes.reduce(function (a, x) { return a.plus(x.v); }, val(0));
    var pieges = [{ valeur: brut, message: 'Tu as additionné les nombres sans tenir compte des unités. Convertis d\'abord toutes les mesures en ' + s.vers + '.' }];
    s.termes.forEach(function (x) {
      if (x.u === s.vers) return;
      var n = U[x.u].e - U[s.vers].e, juste = conv(x.v, x.u, s.vers), r = O.RANGS[U[x.u].g];
      if (n !== 0) pieges.push({ valeur: s.total.moins(juste).plus(x.v.fois(p10(-n))), message: 'La conversion de ' + mes(x.v, x.u) + ' est partie dans le mauvais sens : ' + O.relation(x.u, s.vers) + '.' });
      if (r > 1 && !melange(x.u, s.vers) && n !== 0) pieges.push({ valeur: s.total.moins(juste).plus(x.v.fois(p10(n / r))), message: 'La conversion de ' + mes(x.v, x.u) + ' est fausse : ' + O.relation(x.u, s.vers) + '.' });
    });
    var ecrit = s.termes.map(function (x) { return mes(x.v, x.u); }).join(' + ');
    var convertis = s.termes.map(function (x) { return mes(conv(x.v, x.u, s.vers), s.vers); });
    return Q({
      type: 'directe',
      enonce: '<p>Calcule cette somme en ' + hm(s.vers) + ' :</p><p class="calcul">' + hm(ecrit) + '</p>',
      consigne: consigneNombre(), suffixe: s.vers,
      reponse: { type: 'nombre', valeur: s.total, messageFaux: 'Ce n\'est pas la bonne somme. Contrôle la conversion de chaque mesure en ' + s.vers + ', puis l\'addition.' },
      pieges: pieges,
      indice: 'On n\'additionne que des mesures exprimées dans la même unité. Laquelle de ces mesures est déjà en ' + s.vers + ' ?',
      etapes: [
        etape(1, 'Convertir chaque mesure en ' + s.vers + '.', s.termes.filter(function (x) { return x.u !== s.vers; }).map(function (x) { return '<span class="ligne">' + hm(mes(x.v, x.u) + ' = ' + mes(conv(x.v, x.u, s.vers), s.vers)) + '</span>'; }).join('')),
        etape(2, 'Additionner.', hm(convertis.join(' + ') + ' = ' + mes(s.total, s.vers)))
      ],
      rubrique: rubriqueConv(s.termes[0].u, s.termes.filter(function (x) { return melange(x.u, s.termes[0].u); }).map(function (x) { return x.u; })[0]),
      controle: { type: 'somme', termes: s.termes.map(function (x) { return [x.v.toString(), x.u]; }), vers: s.vers }
    });
  }
  function genComplement(alea, p, ctx) {
    var g = grandeurDe(ctx, 'longueur'), s, a, b, tot, vers, rest;
    do {
      s = tirerTermes(alea, g, 3); tot = s.termes[0]; a = s.termes[1]; vers = s.termes[2].u;
      rest = conv(tot.v, tot.u, vers).moins(conv(a.v, a.u, vers));
    } while (rest.signe() <= 0 || O.nbDecimales(rest) > 1 || rest.compare(100000) > 0);
    var T = conv(tot.v, tot.u, vers), A = conv(a.v, a.u, vers), r = O.RANGS[U[a.u].g];
    var pieges = [
      { valeur: T.plus(A), message: 'Tu as additionné. On cherche ce qui manque à ' + mes(a.v, a.u) + ' pour obtenir ' + mes(tot.v, tot.u) + ' : c\'est une soustraction.' },
      { valeur: T, message: 'Tu as seulement converti ' + mes(tot.v, tot.u) + '. Il faut encore soustraire ' + mes(a.v, a.u) + '.' }
    ];
    if (r > 1 && !melange(a.u, vers) && !melange(tot.u, vers)) pieges.push({ valeur: tot.v.fois(p10((U[tot.u].e - U[vers].e) / r)).moins(a.v.fois(p10((U[a.u].e - U[vers].e) / r))), message: 'Tu as compté un seul rang par unité. ' + O.relation(tot.u, vers) + ' et ' + O.relation(a.u, vers) + '.' });
    pieges = pieges.filter(function (x) { return x.valeur.signe() > 0; });
    b = mes(tot.v, tot.u) + ' = ' + mes(a.v, a.u) + ' + ? ' + vers;
    return Q({
      type: 'directe',
      enonce: '<p>Trouve le nombre qui manque dans cette égalité :</p><p class="calcul">' + hm(b) + '</p>',
      consigne: consigneNombre(), suffixe: vers,
      reponse: { type: 'nombre', valeur: rest, messageFaux: 'Ce n\'est pas le bon nombre. Convertis les deux mesures connues en ' + vers + ', puis calcule leur différence.' },
      pieges: pieges,
      indice: 'Exprime les deux mesures connues en ' + vers + ' avant de calculer.',
      etapes: [
        etape(1, 'Convertir les deux mesures connues en ' + vers + '.', '<span class="ligne">' + hm(mes(tot.v, tot.u) + ' = ' + mes(T, vers)) + '</span><span class="ligne">' + hm(mes(a.v, a.u) + ' = ' + mes(A, vers)) + '</span>'),
        etape(2, 'Soustraire.', hm(tn(T) + ' – ' + tn(A) + ' = ' + tn(rest)))
      ],
      verification: 'Vérification : ' + hm(mes(A, vers) + ' + ' + mes(rest, vers) + ' = ' + mes(T, vers)) + '.',
      rubrique: rubriqueConv(tot.u, melange(tot.u, vers) ? vers : melange(tot.u, a.u) ? a.u : null),
      controle: { type: 'complement', total: [tot.v.toString(), tot.u], a: [a.v.toString(), a.u], vers: vers }
    });
  }

  /* ---------- Vrai ou faux avec justification ---------- */
  function options(alea, bonne, autres) {
    return alea.melanger([bonne].concat(autres).filter(Boolean)).map(function (o) { return o; });
  }
  function genConvVF(alea, p, ctx) {
    var c, k = 0;
    do { c = tirer(alea, grandeurDe(ctx, 'longueur'), p, est10(ctx)); k++; } while (c.n === 0 || (Math.abs(c.n) === 1 && k < 60 && alea.suivant() < 0.6));
    var r = melange(c.de, c.vers) ? 0 : O.RANGS[U[c.de].g];
    var n = Math.abs(c.n), s = c.n > 0 ? 1 : -1, grand = c.n > 0 ? c.de : c.vers, petit = c.n > 0 ? c.vers : c.de;
    var nFaux = r === 2 ? n / 2 : r === 3 ? n / 3 : (n === 1 ? 2 : n - 1);
    var res = c.res, fauxRes = c.v.fois(p10(s * nFaux)), vrai = alea.suivant() < 0.5;
    var relJ = mes(1, grand) + ' = ' + mes(p10(n), petit), relF = mes(1, grand) + ' = ' + mes(p10(nFaux), petit);
    var sensFaux = 'pour passer de ' + c.de + ' à ' + c.vers + ', il faut ' + (s > 0 ? 'diviser' : 'multiplier') + ' : ' + c.vers + ' est une unité plus ' + (s > 0 ? 'petite' : 'grande');
    var pourquoi = 'La relation juste est ' + relJ + '.' + (r > 1 ? ' Pour ' + O.NOMS_GRANDEURS[U[c.de].g] + ', il y a ' + r + ' rangs par unité.' : r === 0 ? ' Elle vient de 1 l = 1 dm³.' : '');
    var mSens = 'Vers une unité plus ' + (s > 0 ? 'petite, il en faut davantage : on multiplie.' : 'grande, il en faut moins : on divise.');
    var bonne, autres;
    if (vrai) {
      bonne = { h: '<strong>Vrai</strong>, car ' + hm(relJ) + '.', juste: true };
      autres = [
        { h: '<strong>Vrai</strong>, car ' + hm(relF) + '.', message: 'Le verdict est bon, mais pas la justification. ' + pourquoi },
        { h: '<strong>Faux</strong>, car ' + hm(relF) + ' : la réponse serait ' + hm(mes(fauxRes, c.vers)) + '.', message: pourquoi },
        { h: '<strong>Faux</strong>, car ' + sensFaux + '.', message: mSens }
      ];
    } else {
      bonne = { h: '<strong>Faux</strong>, car ' + hm(relJ) + ' : la réponse serait ' + hm(mes(res, c.vers)) + '.', juste: true };
      autres = [
        { h: '<strong>Vrai</strong>, car ' + hm(relF) + '.', message: pourquoi },
        { h: '<strong>Vrai</strong>, car vers une unité plus ' + (s > 0 ? 'petite, on multiplie' : 'grande, on divise') + '.', message: 'Le sens est juste, mais pas le nombre de rangs. ' + pourquoi },
        { h: '<strong>Faux</strong>, car ' + sensFaux + '.', message: 'Le verdict est bon, mais pas la justification. ' + mSens }
      ];
    }
    return Q({
      type: 'vraifaux',
      enonce: '<p>Vrai ou faux ?</p><p class="affirmation">' + hm(mes(c.v, c.de) + ' = ' + mes(vrai ? res : fauxRes, c.vers)) + '</p>',
      consigne: 'Choisis le verdict avec la bonne justification.',
      reponse: { type: 'choix' }, choix: options(alea, bonne, autres),
      indice: indiceConv(c),
      etapes: etapesConv(c).concat([{ titre: 'CONCLUSION', texte: vrai ? 'L\'affirmation est vraie.' : 'L\'affirmation est fausse.', calcul: vrai ? '' : hm(mes(c.v, c.de) + ' = ' + mes(res, c.vers)) + ', et non ' + hm(mes(fauxRes, c.vers)) }]),
      rubrique: rubriqueConv(c.de, c.vers),
      controle: { type: 'vf', vrai: vrai, v: c.v.toString(), de: c.de, vers: c.vers, affirme: (vrai ? res : fauxRes).toString() }
    });
  }

  /* ---------- Repère l'erreur ---------- */
  function lignesHtml(l) { return '<ol class="calcul-eleve">' + l.map(function (t) { return '<li>' + hm(t) + '</li>'; }).join('') + '</ol>'; }
  function choixLignes(n, bonne, messages) {
    var t = [];
    for (var i = 0; i < n; i++) t.push({ h: 'La ligne ' + (i + 1), juste: i === bonne, message: messages[i] });
    return t;
  }
  function genConvErreur(alea, p, ctx) {
    var g = grandeurDe(ctx, 'longueur'), nom = alea.choix(O.PRENOMS), pos, i;
    if (p <= 3) {
      // trois conversions indépendantes, une seule est fausse
      pos = alea.entier(0, 2);
      var cs = [], vus = {};
      while (cs.length < 3) {
        var c = tirer(alea, g, p, est10(ctx));
        if (c.n === 0 || vus[c.de + c.vers]) continue;
        vus[c.de + c.vers] = 1; cs.push(c);
      }
      var f = cs[pos], r = melange(f.de, f.vers) ? 0 : O.RANGS[U[f.de].g], s = f.n > 0 ? 1 : -1, n = Math.abs(f.n);
      var sens = alea.suivant() < 0.35 && f.v.fois(p10(-f.n)).compare(new F(1, 1000)) >= 0 && O.nbDecimales(f.v.fois(p10(-f.n))) <= 4;
      var nF = sens ? -n : r === 2 ? n / 2 : r === 3 ? n / 3 : (n === 1 ? 2 : n - 1);
      var valF = f.v.fois(p10(s * nF));
      var lignes = cs.map(function (x, j) { return mes(x.v, x.de) + ' = ' + mes(j === pos ? valF : x.res, x.vers); });
      var expl = sens ? (s > 0 ? 'il fallait multiplier, car ' + f.vers + ' est une unité plus petite' : 'il fallait diviser, car ' + f.vers + ' est une unité plus grande') : O.relation(f.de, f.vers);
      return Q({
        type: 'erreur',
        enonce: '<p>Voici trois conversions ' + O.de(nom) + '. <strong>Une seule est fausse.</strong></p>' + lignesHtml(lignes),
        consigne: 'À quelle ligne se trouve l\'erreur ?',
        reponse: { type: 'choix' },
        choix: choixLignes(3, pos, cs.map(function (x, j) { return j === pos ? 'La bonne égalité est ' + mes(x.v, x.de) + ' = ' + mes(x.res, x.vers) + ' : ' + expl + '.' : 'Cette ligne est juste : ' + O.relation(x.de, x.vers) + '.'; })),
        indice: 'Contrôle chaque ligne en deux temps : le nombre doit-il augmenter ou diminuer ? Et de combien de rangs ?',
        etapes: cs.map(function (x, j) { return { titre: 'LIGNE ' + (j + 1), texte: j === pos ? 'Fausse : ' + expl + '.' : 'Juste : ' + O.relation(x.de, x.vers) + '.', calcul: hm(mes(x.v, x.de) + ' = ' + mes(x.res, x.vers)) }; }),
        rubrique: rubriqueConv(f.de, f.vers),
        controle: { type: 'erreurConv', pos: pos, lignes: cs.map(function (x, j) { return [x.v.toString(), x.de, (j === pos ? valF : x.res).toString(), x.vers]; }) }
      });
    }
    // une somme en plusieurs lignes, erreur au début, au milieu ou à la fin
    var so, k = 0, t;
    do { so = tirerTermes(alea, g, 3); t = so.termes; k++; } while (t.some(function (x) { return x.u !== so.vers && U[x.u].e === U[so.vers].e; }));
    var conv3 = t.filter(function (x) { return x.u !== so.vers; }), deja = t.filter(function (x) { return x.u === so.vers; })[0];
    pos = alea.entier(0, 2);
    var bons = conv3.map(function (x) { return conv(x.v, x.u, so.vers); }), ecrits = bons.slice();
    if (pos < 2) {
      var x0 = conv3[pos], n0 = U[x0.u].e - U[so.vers].e, r0 = melange(x0.u, so.vers) ? 1 : O.RANGS[U[x0.u].g];
      ecrits[pos] = x0.v.fois(p10(r0 > 1 ? n0 / r0 : (n0 > 0 ? (n0 === 1 ? 2 : n0 - 1) : (n0 === -1 ? -2 : n0 + 1))));
    }
    var sommeEcrite = ecrits[0].plus(ecrits[1]).plus(deja.v), sommeFausse = sommeEcrite;
    if (pos === 2) sommeFausse = ecrits[0].plus(ecrits[1]); // la mesure déjà dans la bonne unité est oubliée
    var L = [mes(conv3[0].v, conv3[0].u) + ' = ' + mes(ecrits[0], so.vers), mes(conv3[1].v, conv3[1].u) + ' = ' + mes(ecrits[1], so.vers), 'Total : ' + mes(sommeFausse, so.vers)];
    var msg = [0, 1].map(function (j) { return j === pos ? 'La bonne égalité est ' + mes(conv3[j].v, conv3[j].u) + ' = ' + mes(bons[j], so.vers) + ' : ' + O.relation(conv3[j].u, so.vers) + '.' : 'Cette conversion est juste : ' + O.relation(conv3[j].u, so.vers) + '.'; });
    msg.push(pos === 2 ? 'Les deux conversions sont justes, mais ' + mes(deja.v, deja.u) + ' manque dans le total.' : 'L\'addition est correcte à partir des lignes précédentes : l\'erreur vient de plus haut.');
    return Q({
      type: 'erreur',
      enonce: '<p>' + nom + ' calcule en ' + hm(so.vers) + ' la somme ' + hm(t.map(function (x) { return mes(x.v, x.u); }).join(' + ')) + '. <strong>Il y a une seule erreur</strong> ; la suite est calculée à partir de cette erreur.</p>' + lignesHtml(L),
      consigne: 'À quelle ligne se trouve l\'erreur ?',
      reponse: { type: 'choix' }, choix: choixLignes(3, pos, msg),
      indice: 'Contrôle les conversions une par une, puis vérifie que le total contient bien les trois mesures.',
      etapes: [0, 1].map(function (j) { return { titre: 'LIGNE ' + (j + 1), texte: (j === pos ? 'Fausse : ' : 'Juste : ') + O.relation(conv3[j].u, so.vers) + '.', calcul: hm(mes(conv3[j].v, conv3[j].u) + ' = ' + mes(bons[j], so.vers)) }; })
        .concat([{ titre: 'LIGNE 3', texte: pos === 2 ? 'Fausse : il manque ' + mes(deja.v, deja.u) + '.' : 'Le total corrigé.', calcul: hm(tn(bons[0]) + ' + ' + tn(bons[1]) + ' + ' + tn(deja.v) + ' = ' + mes(so.total, so.vers)) }]),
      rubrique: rubriqueConv(conv3[0].u, melange(conv3[0].u, so.vers) ? so.vers : null),
      controle: { type: 'erreurSomme', pos: pos, termes: t.map(function (x) { return [x.v.toString(), x.u]; }), vers: so.vers, lignes: [[conv3[0].v.toString(), conv3[0].u, ecrits[0].toString()], [conv3[1].v.toString(), conv3[1].u, ecrits[1].toString()]], total: sommeFausse.toString() }
    });
  }

  /* ---------- Comparer et ranger ---------- */
  function genComparer(alea, p, ctx) {
    var g = grandeurDe(ctx, 'longueur'), nb = p >= 4 ? 4 : 3, unites, base, vals, m, k;
    for (;;) {
      unites = alea.melanger(alea.choix(FAMILLES[g]));
      if (nb === 4) unites = unites.concat([alea.choix(unites)]);
      base = unites.slice().sort(function (a, b) { return U[a].e - U[b].e; })[0];
      var b0 = chiffres(alea, 95); // mesures aux chiffres proches : il faut vraiment convertir
      m = unites.map(function (u) {
        var e = U[unites[0]].e - U[u].e;
        return { u: u, v: val(b0 + alea.entier(-8, 8)).fois(p10(e - 1 + alea.choix([0, 0, 0, 1, -1]))) };
      });
      vals = m.map(function (x) { return conv(x.v, x.u, base); });
      if (m.some(function (x) { return O.nbDecimales(x.v) > 3 || x.v.compare(new F(1, 100)) < 0 || x.v.compare(100000) > 0; })) continue;
      if (vals.some(function (v, i) { return vals.some(function (w, j) { return j > i && v.egal(w); }); })) continue;
      // le plus grand nombre écrit ne doit pas être la plus grande mesure
      var maxN = 0, maxV = 0;
      m.forEach(function (x, i) { if (x.v.compare(m[maxN].v) > 0) maxN = i; if (vals[i].compare(vals[maxV]) > 0) maxV = i; });
      if (maxN === maxV) continue;
      break;
    }
    var croissant = m.map(function (x, i) { return i; }).sort(function (a, b) { return vals[a].compare(vals[b]); });
    var detail = m.map(function (x, i) { return '<span class="ligne">' + hm(mes(x.v, x.u) + (x.u === base ? '' : ' = ' + mes(vals[i], base))) + '</span>'; }).join('');
    var noms = { longueur: 'longueur', aire: 'aire', volume: 'volume ou capacité', masse: 'masse' };
    var adj = g === 'volume' ? 'Quelle est la mesure la plus grande ?' : 'Quelle est la plus grande ' + noms[g] + ' ?';
    if (p < 5) {
      return Q({
        type: 'choix', enonce: '<p>' + adj + '</p>',
        consigne: 'Les nombres seuls ne suffisent pas : regarde aussi les unités.',
        reponse: { type: 'choix' },
        choix: m.map(function (x, i) { return { h: hm(mes(x.v, x.u)), juste: i === maxV, message: i === maxV ? '' : (x.u === base ? mes(x.v, x.u) + ' n\'est pas la plus grande mesure. Exprime les autres en ' + base + ' pour comparer.' : mes(x.v, x.u) + ' = ' + mes(vals[i], base) + '. Exprime aussi les autres mesures en ' + base + '.') }; }),
        indice: 'Exprime toutes les mesures dans la même unité, par exemple en ' + base + '.',
        etapes: [etape(1, 'Tout exprimer en ' + base + '.', detail), etape(2, 'Comparer.', hm(mes(m[maxV].v, m[maxV].u)) + ' est la plus grande mesure.')],
        rubrique: rubriqueConv(m[0].u, m.filter(function (x) { return melange(x.u, m[0].u); }).map(function (x) { return x.u; })[0]),
        controle: { type: 'comparer', mesures: m.map(function (x) { return [x.v.toString(), x.u]; }), bonne: maxV }
      });
    }
    function ordre(l) { return l.map(function (i) { return mes(m[i].v, m[i].u); }).join(' < '); }
    var parNombres = m.map(function (x, i) { return i; }).sort(function (a, b) { return m[a].v.compare(m[b].v); });
    var ordres = [croissant.slice()], ecrits = [ordre(croissant)];
    var ajoute = function (l) { var t = ordre(l); if (ecrits.indexOf(t) < 0) { ecrits.push(t); ordres.push(l); return true; } return false; };
    ajoute(parNombres); ajoute(croissant.slice().reverse());
    for (k = 0; ordres.length < 4 && k < 50; k++) { var l2 = croissant.slice(), i2 = alea.entier(0, l2.length - 2), z = l2[i2]; l2[i2] = l2[i2 + 1]; l2[i2 + 1] = z; ajoute(l2); }
    var o4 = ordres.map(function (l, i) {
      return { h: hm(ordre(l)), juste: i === 0, ordre: l, message: i === 0 ? '' : ordre(l) === ordre(parNombres) ? 'Tu as rangé les nombres sans regarder les unités.' : ordre(l) === ordre(croissant.slice().reverse()) ? 'C\'est l\'ordre décroissant : le signe « < » se lit « est plus petit que ».' : 'Deux mesures sont échangées. Exprime tout en ' + base + ' pour les comparer.' };
    });
    o4 = alea.melanger(o4);
    return Q({
      type: 'choix', enonce: '<p>Quelle liste est rangée dans l\'<strong>ordre croissant</strong> (de la plus petite à la plus grande mesure) ?</p>',
      reponse: { type: 'choix' }, choix: o4,
      indice: 'Exprime les quatre mesures dans la même unité, par exemple en ' + base + '.',
      etapes: [etape(1, 'Tout exprimer en ' + base + '.', detail), etape(2, 'Ranger de la plus petite à la plus grande.', hm(ordre(croissant)))],
      rubrique: rubriqueConv(m[0].u, m.filter(function (x) { return melange(x.u, m[0].u); }).map(function (x) { return x.u; })[0]),
      controle: { type: 'ranger', ordres: o4.map(function (o) { return { juste: o.juste, l: o.ordre.map(function (i) { return [m[i].v.toString(), m[i].u]; }) }; }) }
    });
  }

  /* =====================================================================
   * Ordres de grandeur : objets de la vie courante (valeurs habituelles)
   * [objet, valeur, unité habituelle]
   * ===================================================================== */
  var OBJETS = {
    longueur: [['La hauteur d\'une porte de chambre', 2, 'm'], ['La longueur d\'un crayon neuf', 18, 'cm'], ['La longueur d\'un bus', 12, 'm'], ['L\'épaisseur d\'une pièce de monnaie', 2, 'mm'],
      ['La distance entre La Chaux-de-Fonds et Neuchâtel par la route', 22, 'km'], ['La hauteur d\'une chaise (assise)', 45, 'cm'], ['La largeur d\'un ongle', 1, 'cm'], ['La longueur d\'une salle de classe', 9, 'm'], ['La hauteur d\'un immeuble de cinq étages', 16, 'm']],
    aire: [['L\'aire d\'une feuille A4', 6, 'dm²'], ['L\'aire d\'une carte de bibliothèque', 46, 'cm²'], ['L\'aire du sol d\'une salle de classe', 70, 'm²'], ['L\'aire du lac de Neuchâtel', 218, 'km²'],
      ['L\'aire d\'un ongle', 1, 'cm²'], ['L\'aire d\'une place de parc pour voiture', 12, 'm²'], ['L\'aire d\'un appartement de quatre pièces', 95, 'm²'], ['L\'aire de l\'écran d\'un téléphone', 1, 'dm²']],
    volume: [['La contenance d\'une cuillère à soupe', 15, 'ml'], ['La contenance d\'une baignoire', 180, 'l'], ['Le volume d\'une salle de classe', 200, 'm³'], ['La contenance d\'un seau de ménage', 10, 'l'],
      ['Le volume d\'un dé à jouer', 4, 'cm³'], ['La contenance d\'une grande bouteille de sirop', 1, 'l'], ['Le volume intérieur d\'un frigo', 250, 'dm³'], ['La contenance d\'une tasse à thé', 25, 'cl']],
    masse: [['La masse d\'une pomme', 150, 'g'], ['La masse d\'un vélo de ville', 15, 'kg'], ['La masse d\'une petite voiture', 1, 't'], ['La masse d\'une feuille A4', 5, 'g'],
      ['La masse d\'un sac d\'école rempli', 6, 'kg'], ['La masse d\'un œuf', 60, 'g'], ['La masse d\'un chat adulte', 4, 'kg'], ['La masse d\'une vache', 700, 'kg'], ['La masse d\'un trombone', 1, 'g']],
    temps: [['La durée d\'une chanson', 3, 'min'], ['La durée d\'une récréation', 15, 'min'], ['La durée d\'un film au cinéma', 2, 'h'], ['La durée d\'une période de cours', 45, 'min'], ['Le temps pour se brosser les dents', 2, 'min'], ['La durée d\'un vol de Genève à Londres', 100, 'min'], ['La durée d\'un feu rouge', 40, 's']]
  };
  var UNITES_CHOIX = { longueur: ['mm', 'cm', 'm', 'km'], aire: ['mm²', 'cm²', 'dm²', 'm²', 'km²'], volume: ['cm³', 'dm³', 'm³'], capacite: ['ml', 'cl', 'l', 'hl'], masse: ['mg', 'g', 'kg', 't'], temps: ['s', 'min', 'h', 'jours'] };

  function genRealiste(alea, p, ctx) {
    var g = grandeurDe(ctx, null) || alea.choix(['longueur', 'aire', 'volume', 'masse', 'temps']);
    if (g === 'temps' && p >= 2) return genRealisteTemps(alea, p);
    var ob = alea.choix(OBJETS[g]), nom = ob[0], v = ob[1], u = ob[2];
    if (p === 1) {
      var fam = g === 'temps' ? 'temps' : U[u].g, liste = UNITES_CHOIX[fam].slice(), iu = liste.indexOf(u);
      while (liste.length > 4) liste.splice(iu >= 3 ? 0 : liste.length - 1, 1);
      return Q({
        type: 'choix', enonce: '<p>' + nom + ' : environ ' + hm(tn(v)) + ' …</p>', consigne: 'Quelle unité convient ?',
        reponse: { type: 'choix' },
        choix: liste.map(function (x) {
          var plusPetit = liste.indexOf(x) < liste.indexOf(u);
          return { h: hm(mes(v, x)), juste: x === u, message: x === u ? '' : 'Avec cette unité, la mesure serait beaucoup trop ' + (plusPetit ? 'petite' : 'grande') + '.' };
        }),
        indice: 'Imagine l\'objet ou la situation, puis représente-toi chaque unité : laquelle donne une mesure vraisemblable ?',
        etapes: [etape(1, 'Comparer avec des repères connus : la seule mesure vraisemblable est ' + hm(mes(v, u)) + '.')],
        rubrique: g === 'temps' ? R.unitesTemps : R[U[u].g],
        controle: { type: 'realiste', objet: nom, bonne: [String(v), u], choix: liste.map(function (x) { return [String(v), x]; }) }
      });
    }
    // même objet, unité inhabituelle : il faut convertir pour juger
    var autres = O.SUITES[U[u].g].filter(function (x) { return x !== u && x !== 'dam³' && Math.abs(U[x].e - U[u].e) <= (p >= 4 ? 6 : 3) && conv(v, u, x).compare(new F(1, 1000)) >= 0 && conv(v, u, x).compare(1000000) <= 0 && O.nbDecimales(conv(v, u, x)) <= 3; });
    if (g === 'volume' && p >= 3) autres = autres.concat(Object.keys(U).filter(function (x) { return x !== 'dam³' && melange(x, u) && (U[x].g === 'volume' || U[x].g === 'capacite') && Math.abs(U[x].e - U[u].e) <= 3 && O.nbDecimales(conv(v, u, x)) <= 3 && conv(v, u, x).compare(new F(1, 1000)) >= 0; }));
    if (!autres.length) return genRealiste(alea, p, ctx);
    var w = alea.choix(autres), bon = conv(v, u, w), pas = p >= 4 ? [1, -1, 2] : [2, -1, -2];
    if (O.RANGS[U[u].g] > 1 && p < 4) pas = [2, -2, 4];
    var ch = [{ x: bon, juste: true }].concat(pas.map(function (e) { return { x: bon.fois(p10(e)), e: e }; }).filter(function (o) { return O.nbDecimales(o.x) <= 5; }));
    ch.sort(function (a, b) { return a.x.compare(b.x); });
    return Q({
      type: 'choix', enonce: '<p>' + nom + ' mesure environ…</p>'.replace(/mesure/, /masse|contenance|volume|aire|Le |La |L'/.test(nom) ? 'est d\'' : 'mesure').replace('est d\' environ', 'est d\'environ'),
      consigne: 'Choisis la mesure vraisemblable.', reponse: { type: 'choix' },
      choix: ch.map(function (o) { return { h: hm(mes(o.x, w)), juste: !!o.juste, message: o.juste ? '' : mes(o.x, w) + ' = ' + mes(conv(o.x, w, u), u) + ' : c\'est ' + (o.e > 0 ? 'beaucoup trop.' : 'beaucoup trop peu.') }; }),
      indice: 'Exprime ces mesures dans une unité que tu te représentes bien, par exemple en ' + u + '.',
      etapes: [etape(1, 'Choisir une valeur vraisemblable dans une unité habituelle : environ ' + hm(mes(v, u)) + '.', ''), etape(2, 'Convertir en ' + w + ' (' + O.relation(u, w) + ').', hm(mes(v, u) + ' = ' + mes(bon, w)))],
      rubrique: rubriqueConv(u, w),
      controle: { type: 'realiste', objet: nom, bonne: [String(v), u], choix: ch.map(function (o) { return [o.x.toString(), w]; }) }
    });
  }
  function genRealisteTemps(alea, p) {
    var ob = alea.choix(OBJETS.temps), s = ob[1] * O.SECONDES[ob[2]], u = ob[2] === 'min' && s % 3600 !== 0 && p >= 4 ? 'h' : ob[2] === 's' ? 'min' : 's';
    if (ob[2] === 'h') u = p >= 4 ? 's' : 'min';
    var k = O.SECONDES[u], bon = new F(s, k);
    if (!bon.estDecimale() || O.nbDecimales(bon) > 2) return genRealisteTemps(alea, p);
    var ch = [{ x: bon, juste: true }, { x: bon.fois(10), e: 1 }, { x: bon.divise(10), e: -1 }, { x: bon.fois(100), e: 1 }].filter(function (o) { return O.nbDecimales(o.x) <= 3; });
    ch.sort(function (a, b) { return a.x.compare(b.x); });
    return Q({
      type: 'choix', enonce: '<p>' + ob[0] + ' est d\'environ…</p>', consigne: 'Choisis la mesure vraisemblable.', reponse: { type: 'choix' },
      choix: ch.map(function (o) { return { h: hm(mes(o.x, u)), juste: !!o.juste, message: o.juste ? '' : 'C\'est ' + (o.e > 0 ? 'beaucoup trop long' : 'beaucoup trop court') + '. Exprime cette durée en ' + ob[2] + ' pour t\'en rendre compte.' }; }),
      indice: 'Exprime ces durées dans une unité que tu te représentes bien, par exemple en ' + ob[2] + '. Rappel : 1 h = 60 min et 1 min = 60 s.',
      etapes: [etape(1, 'Choisir une durée vraisemblable : environ ' + hm(mes(ob[1], ob[2])) + '.'), etape(2, 'L\'exprimer en ' + u + '.', hm(mes(ob[1], ob[2]) + ' = ' + mes(bon, u)))],
      rubrique: R.temps,
      controle: { type: 'realisteTemps', bonne: s, unite: u, choix: ch.map(function (o) { return o.x.toString(); }) }
    });
  }
  /** Estimer par un calcul rapide (10e, dès D3). */
  function genEstimer(alea, p) {
    var L = alea.entier(7, 10), l = alea.entier(6, 8), h = 3, cas = alea.entier(0, 3), e, bon, u, dem, st;
    if (cas === 0) { bon = L * l * h; u = 'm³'; e = 'Une salle de classe mesure environ ' + L + ' m sur ' + l + ' m, et ' + h + ' m de haut. Quel volume d\'air contient-elle, à peu près ?'; st = [['Calculer le volume d\'un parallélépipède rectangle.', L + ' · ' + l + ' · ' + h + ' = ' + bon + ' ≈ ' + Math.round(bon / 10) * 10]]; dem = Math.round(bon / 10) * 10; }
    else if (cas === 1) { var pas = alea.choix([60, 65, 70]), km = alea.entier(2, 6); bon = km * 100000 / pas; u = 'pas'; dem = Math.round(bon / 1000) * 1000; e = 'Un pas mesure environ ' + pas + ' cm. Combien de pas fait-on, à peu près, dans une balade de ' + km + ' km ?'; st = [['Convertir la distance en centimètres.', km + ' km = ' + tn(km * 100000) + ' cm'], ['Diviser par la longueur d\'un pas.', tn(km * 100000) + ' : ' + pas + ' ≈ ' + tn(dem)]]; }
    else if (cas === 2) { var bat = alea.choix([60, 70, 75, 80]), hh = alea.choix([1, 2, 24]); bon = bat * 60 * hh; u = 'battements'; dem = bon >= 100000 ? Math.round(bon / 10000) * 10000 : bon >= 10000 ? Math.round(bon / 1000) * 1000 : Math.round(bon / 100) * 100; e = 'Un cœur bat environ ' + bat + ' fois par minute. Combien de fois bat-il, à peu près, en ' + hh + ' h ?'; st = [['Convertir la durée en minutes.', hh + ' h = ' + tn(60 * hh) + ' min'], ['Multiplier par le nombre de battements par minute.', bat + ' · ' + tn(60 * hh) + ' ≈ ' + tn(dem)]]; }
    else { var f = alea.entier(3, 6) * 100, ep = 0.1; bon = f * ep; u = 'mm'; dem = bon; e = 'Une feuille de papier a une épaisseur d\'environ 0,1 mm. Quelle est l\'épaisseur d\'une pile de ' + f + ' feuilles ?'; st = [['Multiplier l\'épaisseur par le nombre de feuilles.', '0,1 · ' + f + ' = ' + tn(bon)]]; }
    var ch = [1, 0.1, 10, 100].map(function (k) { return { x: val(dem).fois(val(k)), k: k }; }).filter(function (o) { return o.x.compare(1) >= 0; }).sort(function (a, b) { return a.x.compare(b.x); });
    return Q({
      type: 'choix', enonce: '<p>' + e + '</p>', consigne: 'Choisis le bon ordre de grandeur.', reponse: { type: 'choix' },
      choix: ch.map(function (o) { return { h: 'environ ' + hm(mes(o.x, u)), juste: o.k === 1, message: o.k === 1 ? '' : 'Il y a ' + (o.k < 1 ? 'trop peu' : 'beaucoup trop') + ' : refais le calcul avec des nombres arrondis et contrôle les unités.' }; }),
      indice: 'Arrondis les nombres, puis calcule. ' + (st.length > 1 ? 'Commence par une conversion.' : ''),
      etapes: st.map(function (x, i) { return etape(i + 1, x[0], hm(x[1])); }), rubrique: cas === 2 ? R.temps : cas === 0 ? R.volume : R.longueur,
      controle: { type: 'estimer', cas: cas, L: L, l: l, h: h, pas: pas, km: km, bat: bat, heures: hh, f: f, choix: ch.map(function (o) { return o.x.toString(); }) }
    });
  }

  /* =====================================================================
   * Problèmes : { min, max } = paliers où le problème est proposé
   * ===================================================================== */
  /**
   * Constructeur commun. d : { texte, question, rep, unite, etapes: [[texte, calcul]], pieges, indice, rub, verif, donnees }
   * donnees = [identifiant, ...nombres] pour le recalcul indépendant des tests.
   */
  function probleme(d) {
    return Q({
      type: 'probleme', enonce: '<p>' + d.texte + '</p><p><strong>' + d.question + '</strong></p>',
      consigne: d.consigne || (d.unite ? consigneNombre() : 'Écris seulement le nombre.'), suffixe: d.unite || '',
      reponse: { type: 'nombre', valeur: d.rep, messageFaux: d.faux || 'Ce n\'est pas le bon résultat. Contrôle tes conversions, puis l\'opération choisie.' },
      pieges: d.pieges, indice: d.indice, etapes: d.etapes.map(function (e, i) { return etape(i + 1, e[0], hm(e[1])); }), verification: d.verif || '',
      rubrique: d.rub, controle: { type: 'probleme', donnees: d.donnees }
    });
  }
  function dv(x) { return val(String(x).replace(',', '.')); }

  var PROBLEMES = {
    longueur: [
      { min: 1, max: 2, gen: function (a, p) {
        var n = a.entier(4, 12), c = a.choix([15, 20, 25, 30, 40]), L = new F(n * c, 100);
        return { texte: 'On coupe un ruban de ' + mes(L, 'm') + ' en morceaux de ' + mes(c, 'cm') + '.', question: 'Combien de morceaux obtient-on ?', rep: n, rub: R.longueur,
          etapes: [['Convertir la longueur du ruban en centimètres.', mes(L, 'm') + ' = ' + mes(n * c, 'cm')], ['Diviser par la longueur d\'un morceau.', tn(n * c) + ' : ' + c + ' = ' + n]],
          verif: 'Vérification : ' + hm(n + ' · ' + c + ' cm = ' + mes(n * c, 'cm')) + '.',
          pieges: [{ valeur: val(L).fois(10).divise(c), message: 'Tu as compté 1 m = 10 cm. Or 1 m = 100 cm.' }, { valeur: val(L).fois(c), message: 'Tu as multiplié. On cherche combien de fois un morceau est contenu dans le ruban : c\'est une division.' }],
          indice: 'Le ruban est en mètres, les morceaux en centimètres : commence par choisir une seule unité.', donnees: ['ruban', L.toString(), c] };
      } },
      { min: 2, max: 4, gen: function (a, p) {
        var t = a.choix([250, 300, 350, 400, 450]), n = a.entier(6, 18), r = new F(t * n, 1000);
        return { texte: 'Un parcours en forêt mesure ' + mes(t, 'm') + '. ' + a.choix(O.PRENOMS) + ' en fait ' + n + ' fois le tour.', question: 'Quelle distance cela fait-il en kilomètres ?', rep: r, unite: 'km', rub: R.longueur,
          etapes: [['Calculer la distance en mètres.', n + ' · ' + t + ' m = ' + mes(n * t, 'm')], ['Convertir en kilomètres (1 km = 1\'000 m).', tn(n * t) + ' : 1\'000 = ' + tn(r)]],
          pieges: [{ valeur: n * t, message: 'C\'est la distance en mètres. Il faut encore la convertir en kilomètres.' }, { valeur: new F(n * t, 100), message: 'Tu as divisé par 100. Or 1 km = 1\'000 m.' }],
          indice: 'Calcule d\'abord la distance totale en mètres.', donnees: ['tour', t, n] };
      } },
      { min: 3, max: 4, gen: function (a) {
        var pas = a.choix([60, 65, 70, 75]), n = a.entier(20, 90) * 100, d = new F(n * pas, 100000);
        return { texte: 'Une balade mesure ' + mes(d, 'km') + '. Un pas mesure ' + mes(pas, 'cm') + '.', question: 'Combien de pas fait-on pendant cette balade ?', rep: n, rub: R.longueur,
          etapes: [['Convertir la distance en centimètres (1 km = 100\'000 cm).', mes(d, 'km') + ' = ' + mes(n * pas, 'cm')], ['Diviser par la longueur d\'un pas.', tn(n * pas) + ' : ' + pas + ' = ' + tn(n)]],
          pieges: [{ valeur: new F(n, 10), message: 'Il manque un rang : 1 km = 100\'000 cm.' }, { valeur: new F(n, 100), message: 'Tu as converti les kilomètres en mètres, mais le pas est en centimètres.' }],
          indice: 'Exprime la distance dans la même unité que le pas.', donnees: ['pas', d.toString(), pas] };
      } },
      { min: 4, max: 5, gen: function (a) {
        var ech = a.choix([25000, 50000]), c = val(a.entier(15, 96)).divise(10), r = c.fois(ech).divise(100000);
        return { texte: 'Sur une carte à l\'échelle 1 : ' + tn(ech) + ', un sentier mesure ' + mes(c, 'cm') + '.', question: 'Quelle est sa longueur réelle en kilomètres ?', rep: r, unite: 'km', rub: R.longueur,
          etapes: [['Multiplier par l\'échelle pour trouver la longueur réelle en centimètres.', tn(c) + ' · ' + tn(ech) + ' = ' + mes(c.fois(ech), 'cm')], ['Convertir en kilomètres (1 km = 100\'000 cm).', tn(c.fois(ech)) + ' : 100\'000 = ' + mes(r, 'km')]],
          pieges: [{ valeur: c.fois(ech).divise(1000), message: 'Tu as divisé par 1\'000 comme si la longueur était en mètres. Elle est en centimètres : 1 km = 100\'000 cm.' }, { valeur: c.fois(ech), message: 'C\'est la longueur réelle en centimètres. Convertis-la en kilomètres.' }, { valeur: r.fois(10), message: 'Il manque un rang : 1 km = 100\'000 cm.' }],
          indice: '1 cm sur la carte représente ' + tn(ech) + ' cm sur le terrain.', donnees: ['carte', ech, c.toString()] };
      } },
      { min: 5, max: 5, gen: function (a) {
        var n = a.entier(8, 15), e = a.choix([18, 22, 24, 26]), libre = a.entier(3, 9), L = new F(n * e + libre * 10, 1000), prix = a.entier(20, 30);
        return { texte: 'Sur une étagère de ' + mes(L, 'm') + ' de long, on range côte à côte ' + n + ' livres identiques. Chacun a une épaisseur de ' + mes(e, 'mm') + ' et une hauteur de ' + prix + ' cm.', question: 'Quelle longueur reste-t-il de libre, en centimètres ?', rep: libre, unite: 'cm', rub: R.longueur,
          etapes: [['Calculer la place occupée ; la hauteur des livres ne sert pas.', n + ' · ' + e + ' mm = ' + mes(n * e, 'mm')], ['Exprimer les deux longueurs en centimètres.', mes(L, 'm') + ' = ' + mes(L.fois(100), 'cm') + ' ; ' + mes(n * e, 'mm') + ' = ' + mes(new F(n * e, 10), 'cm')], ['Soustraire.', tn(L.fois(100)) + ' – ' + tn(new F(n * e, 10)) + ' = ' + libre]],
          pieges: [{ valeur: new F(n * e, 10), message: 'C\'est la longueur occupée par les livres. On demande celle qui reste libre.' }, { valeur: libre * 10, message: 'C\'est la longueur libre en millimètres. Convertis-la en centimètres.' }],
          indice: 'Une des mesures de l\'énoncé ne sert à rien. Laquelle ?', donnees: ['etagere', L.toString(), n, e] };
      } }
    ],
    aire: [
      { min: 1, max: 2, gen: function (a) {
        var n = a.entier(6, 25), f = a.choix([4, 5, 6, 8]), A = new F(n * f, 100);
        return { texte: 'Un panneau d\'affichage a une aire de ' + mes(A, 'm²') + '. Chaque affiche occupe ' + mes(f, 'dm²') + '.', question: 'Combien d\'affiches peut-on placer sans superposition ni espace vide ?', rep: n, rub: R.aire,
          etapes: [['Convertir l\'aire du panneau en dm² (1 m² = 100 dm²).', mes(A, 'm²') + ' = ' + mes(n * f, 'dm²')], ['Diviser par l\'aire d\'une affiche.', tn(n * f) + ' : ' + f + ' = ' + n]],
          verif: 'Vérification : ' + hm(n + ' · ' + f + ' dm² = ' + mes(n * f, 'dm²')) + '.',
          pieges: [{ valeur: A.fois(10).divise(f), message: 'Tu as compté 1 m² = 10 dm². Or 1 m² = 100 dm².' }],
          indice: 'Exprime les deux aires dans la même unité. Combien y a-t-il de dm² dans 1 m² ?', donnees: ['affiches', A.toString(), f] };
      } },
      { min: 2, max: 4, gen: function (a) {
        var c = a.choix([400, 900, 625, 1600, 2500]), n = a.entier(3, 24) * (c === 625 || c === 900 ? 8 : 5), A = new F(n * c, 10000);
        return { texte: 'On recouvre le sol d\'une salle de bain de ' + mes(A, 'm²') + ' avec des carreaux de ' + mes(c, 'cm²') + ' chacun. On néglige les joints et les coupes.', question: 'Combien de carreaux faut-il ?', rep: n, rub: R.aire,
          etapes: [['Convertir l\'aire du sol en cm² (1 m² = 10\'000 cm²).', mes(A, 'm²') + ' = ' + mes(n * c, 'cm²')], ['Diviser par l\'aire d\'un carreau.', tn(n * c) + ' : ' + tn(c) + ' = ' + n]],
          pieges: [{ valeur: new F(n, 100), message: 'Tu as compté 1 m² = 100 cm². Or 1 m² = 10\'000 cm².' }, { valeur: new F(n, 10), message: 'Il manque un rang : 1 m² = 10\'000 cm².' }],
          indice: 'De m² à cm², il y a deux unités d\'écart. Combien de rangs cela fait-il pour des aires ?', donnees: ['carreaux', A.toString(), c] };
      } },
      { min: 3, max: 4, gen: function (a) {
        var ares = val(a.entier(45, 98)).divise(10), prix = a.choix([350, 420, 480, 550, 650]), m2 = ares.fois(100), r = m2.fois(prix);
        return { texte: 'Un terrain à bâtir de ' + mes(ares, 'a') + ' est vendu ' + prix + ' francs le mètre carré.', question: 'Quel est son prix en francs ?', rep: r, unite: 'francs', consigne: 'Écris seulement le nombre de francs.', rub: R.aire,
          etapes: [['Convertir l\'aire en mètres carrés (1 a = 100 m²).', mes(ares, 'a') + ' = ' + mes(m2, 'm²')], ['Multiplier par le prix d\'un mètre carré.', tn(m2) + ' · ' + prix + ' = ' + tn(r)]],
          pieges: [{ valeur: r.divise(100), message: 'Tu as multiplié les ares par le prix du mètre carré. Convertis d\'abord l\'aire en m².' }, { valeur: r.fois(100), message: 'Tu as compté 1 a = 10\'000 m² : c\'est l\'hectare. Un are vaut 100 m².' }, { valeur: r.divise(10), message: 'Tu as compté 1 a = 10 m². Or 1 a = 100 m².' }],
          indice: 'Le prix est donné pour 1 m² : il te faut l\'aire en m². Un are est l\'aire d\'un carré de 10 m de côté.', donnees: ['terrain', ares.toString(), prix] };
      } },
      { min: 3, max: 5, gen: function (a) {
        var ha = val(a.entier(6, 38)).divise(10), k = val(a.entier(5, 9)).divise(10), r = ha.fois(10000).fois(k).divise(1000);
        return { texte: 'Dans une vigne de ' + mes(ha, 'ha') + ', on récolte en moyenne ' + mes(k, 'kg') + ' de raisin par mètre carré.', question: 'Quelle est la masse totale récoltée, en tonnes ?', rep: r, unite: 't', rub: R.aire,
          etapes: [['Convertir l\'aire en mètres carrés (1 ha = 10\'000 m²).', mes(ha, 'ha') + ' = ' + mes(ha.fois(10000), 'm²')], ['Calculer la masse en kilogrammes.', tn(ha.fois(10000)) + ' · ' + tn(k) + ' = ' + mes(r.fois(1000), 'kg')], ['Convertir en tonnes (1 t = 1\'000 kg).', mes(r.fois(1000), 'kg') + ' = ' + mes(r, 't')]],
          pieges: [{ valeur: r.divise(100), message: 'Tu as compté 1 ha = 100 m² : c\'est l\'are. Un hectare vaut 10\'000 m².' }, { valeur: r.fois(1000), message: 'C\'est la masse en kilogrammes. Convertis-la en tonnes.' }, { valeur: r.divise(10), message: 'Tu as compté 1 ha = 1\'000 m². Or 1 ha = 10\'000 m².' }],
          indice: 'Trois unités interviennent : ha, kg par m², t. Commence par l\'aire en m².', donnees: ['vigne', ha.toString(), k.toString()] };
      } },
      { min: 5, max: 5, gen: function (a) {
        var tot = val(a.entier(21, 48)).divise(10), pre = a.entier(60, 180), n = a.choix([4, 5, 8]), m2;
        m2 = tot.fois(100).moins(pre); while (!m2.divise(n).estDecimale() || O.nbDecimales(m2.divise(n)) > 1) { pre++; m2 = tot.fois(100).moins(pre); }
        var r = m2.divise(n);
        return { texte: 'Une commune possède un terrain de ' + mes(tot, 'ha') + '. Une place de jeux en occupe ' + mes(pre, 'a') + '. Le reste est partagé en ' + n + ' parcelles de même aire, vendues 45 francs le mètre carré.', question: 'Quelle est l\'aire d\'une parcelle, en ares ?', rep: r, unite: 'a', rub: R.aire,
          etapes: [['Convertir l\'aire totale en ares (1 ha = 100 a).', mes(tot, 'ha') + ' = ' + mes(tot.fois(100), 'a')], ['Soustraire la place de jeux.', tn(tot.fois(100)) + ' – ' + pre + ' = ' + mes(m2, 'a')], ['Diviser par le nombre de parcelles ; le prix ne sert pas.', tn(m2) + ' : ' + n + ' = ' + mes(r, 'a')]],
          pieges: [{ valeur: tot.fois(100).divise(n), message: 'Tu as oublié de soustraire la place de jeux avant de partager.' }, { valeur: m2, message: 'C\'est l\'aire de toutes les parcelles ensemble. Il faut encore la partager.' }, { valeur: r.fois(100), message: 'C\'est l\'aire d\'une parcelle en m². On la demande en ares.' }],
          indice: 'Une donnée est superflue. Exprime toutes les aires en ares.', donnees: ['parcelles', tot.toString(), pre, n] };
      } }
    ],
    volume: [
      { min: 1, max: 2, gen: function (a) {
        var v = a.choix([2, 2, 25, 3]), u = v === 25 ? 'cl' : 'dl', L = v === 25 ? a.choix([2, 3, 4, 5]) : v === 3 ? a.choix([3, 6, 9]) : a.entier(2, 8), n = val(L).fois(v === 25 ? 100 : 10).divise(v);
        return { texte: 'Pour une fête d\'école, on prépare ' + mes(L, 'l') + ' de sirop. On le sert dans des verres de ' + mes(v, u) + '.', question: 'Combien de verres peut-on remplir ?', rep: n, rub: R.capacite,
          etapes: [['Convertir la quantité de sirop en ' + u + ' (' + O.relation('l', u) + ').', mes(L, 'l') + ' = ' + mes(conv(L, 'l', u), u)], ['Diviser par la contenance d\'un verre.', tn(conv(L, 'l', u)) + ' : ' + v + ' = ' + tn(n)]],
          pieges: [{ valeur: n.fois(u === 'cl' ? new F(1, 10) : 10), message: O.relation('l', u) + ' : contrôle ta conversion.' }, { valeur: val(L * v), message: 'Tu as multiplié sans convertir. On cherche combien de verres sont contenus dans ' + mes(L, 'l') + '.' }],
          indice: 'Exprime la quantité de sirop dans la même unité que le verre.', donnees: ['verres', L, v, u] };
      } },
      { min: 2, max: 4, gen: function (a) {
        var ar = a.choix([8, 10, 12]), n = a.entier(20, 95), V = new F(n * ar, 1000);
        return { texte: 'Une citerne contient ' + mes(V, 'm³') + ' d\'eau de pluie. On arrose le jardin avec un arrosoir de ' + mes(ar, 'l') + '.', question: 'Combien d\'arrosoirs pleins peut-on remplir ?', rep: n, rub: R.volcap,
          etapes: [['Convertir le volume d\'eau en litres (1 m³ = 1\'000 dm³ = 1\'000 l).', mes(V, 'm³') + ' = ' + mes(n * ar, 'l')], ['Diviser par la contenance de l\'arrosoir.', tn(n * ar) + ' : ' + ar + ' = ' + n]],
          pieges: [{ valeur: new F(n, 10), message: 'Tu as compté 1 m³ = 100 l. Or 1 m³ = 1\'000 l.' }, { valeur: new F(n, 100), message: 'Tu as compté 1 m³ = 10 l. Or 1 m³ = 1\'000 l.' }],
          indice: 'Passe par les décimètres cubes : 1 l = 1 dm³.', donnees: ['arrosoirs', V.toString(), ar] };
      } },
      { min: 3, max: 4, gen: function (a) {
        var b = a.choix([5, 7]), u = 'dl', hl = val(a.entier(6, 40) * 7).divise(b === 7 ? 20 : 35), n = hl.fois(1000).divise(b);
        while (!n.estEntier()) { hl = val(a.entier(6, 40)).divise(10).fois(b === 7 ? new F(7, 5) : 1); n = hl.fois(1000).divise(b); }
        return { texte: 'Un fût contient ' + mes(hl, 'hl') + ' de jus de pomme. On le met en bouteilles de ' + mes(b, u) + '.', question: 'Combien de bouteilles peut-on remplir ?', rep: n, rub: R.capacite,
          etapes: [['Convertir la contenance du fût en dl (1 hl = 1\'000 dl).', mes(hl, 'hl') + ' = ' + mes(hl.fois(1000), 'dl')], ['Diviser par la contenance d\'une bouteille.', tn(hl.fois(1000)) + ' : ' + b + ' = ' + tn(n)]],
          pieges: [{ valeur: n.divise(10), message: 'Tu as compté 1 hl = 100 dl. Or 1 hl = 100 l = 1\'000 dl.' }, { valeur: n.fois(10), message: 'Il y a un rang de trop : 1 hl = 100 l = 1\'000 dl.' }],
          indice: '1 hl = 100 l. Et combien de dl dans 1 l ?', donnees: ['bouteilles', hl.toString(), b] };
      } },
      { min: 4, max: 5, gen: function (a) {
        var m = a.choix([5, 8, 12, 15, 25, 32]), A = a.entier(40, 180), r = val(m * A);
        return { texte: 'Pendant un orage, il tombe ' + mes(m, 'mm') + ' d\'eau : une couche d\'eau de ' + mes(m, 'mm') + ' d\'épaisseur recouvrirait le sol. Un toit plat a une aire de ' + mes(A, 'm²') + '.', question: 'Combien de litres d\'eau tombent sur ce toit ?', rep: r, unite: 'l', rub: R.volcap,
          etapes: [['Exprimer l\'aire en dm² et l\'épaisseur en dm.', mes(A, 'm²') + ' = ' + mes(A * 100, 'dm²') + ' ; ' + mes(m, 'mm') + ' = ' + mes(new F(m, 100), 'dm')], ['Calculer le volume d\'eau.', tn(A * 100) + ' · ' + tn(new F(m, 100)) + ' = ' + mes(r, 'dm³')], ['Appliquer 1 dm³ = 1 l.', mes(r, 'dm³') + ' = ' + mes(r, 'l')]],
          pieges: [{ valeur: r.fois(1000), message: 'Tu as multiplié des mètres carrés par des millimètres convertis en mètres, puis compté trop de rangs. Exprime tout en dm.' }, { valeur: r.divise(1000), message: 'C\'est le volume en m³. Convertis-le en litres.' }, { valeur: r.divise(10), message: 'Un rang manque : 1 mm = 0,01 dm et 1 m² = 100 dm².' }],
          indice: 'Un litre est un décimètre cube : exprime toutes les mesures avec des dm et des dm².', donnees: ['orage', m, A] };
      } },
      { min: 5, max: 5, gen: function (a) {
        var g = a.choix([4, 5, 6]), s = a.choix([1, 2]), h = a.choix([12, 24, 8]), n = h * 3600 / s, r = val(n * g).divise(100).divise(1000);
        return { texte: 'Un robinet mal fermé laisse tomber une goutte toutes les ' + (s === 1 ? 'secondes' : s + ' secondes') + '. Le volume d\'une goutte est de ' + mes(new F(g, 100), 'ml') + '.', question: 'Combien de litres d\'eau sont perdus en ' + h + ' h ?', rep: r, unite: 'l', rub: R.capacite,
          etapes: [['Calculer le nombre de gouttes (1 h = 3\'600 s).', h + ' · 3\'600' + (s > 1 ? ' : ' + s : '') + ' = ' + tn(n)], ['Calculer le volume en millilitres.', tn(n) + ' · ' + tn(new F(g, 100)) + ' = ' + mes(val(n * g).divise(100), 'ml')], ['Convertir en litres (1 l = 1\'000 ml).', mes(val(n * g).divise(100), 'ml') + ' = ' + mes(r, 'l')]],
          pieges: [{ valeur: r.fois(1000), message: 'C\'est le volume en millilitres. Convertis-le en litres.' }, { valeur: r.divise(60), message: 'Tu as compté 60 secondes par heure. Or 1 h = 60 min = 3\'600 s.' }].concat(s > 1 ? [{ valeur: r.fois(s), message: 'Tu as compté une goutte par seconde. Il en tombe une toutes les ' + s + ' secondes.' }] : []),
          indice: 'Cherche d\'abord combien de gouttes tombent en ' + h + ' h.', donnees: ['robinet', g, s, h] };
      } },
      { min: 5, max: 5, gen: function (a) {
        var V = val(a.entier(12, 45)).divise(10), x = a.entier(2, 9), y = a.entier(11, 48) * 10, T = V.fois(1000), r = T.moins(x * 100).moins(y); // m³, hl, dm³
        return { texte: 'Un bassin de jardin a un volume de ' + mes(V, 'm³') + '. On y a déjà versé ' + mes(x, 'hl') + ' d\'eau de pluie, puis ' + mes(y, 'dm³') + ' d\'eau du robinet.', question: 'Combien de litres peut-on encore ajouter avant que le bassin déborde ?', rep: r, unite: 'l', rub: R.volcap,
          etapes: [['Exprimer les trois mesures en litres.', mes(V, 'm³') + ' = ' + mes(T, 'l') + ' ; ' + mes(x, 'hl') + ' = ' + mes(x * 100, 'l') + ' ; ' + mes(y, 'dm³') + ' = ' + mes(y, 'l')], ['Soustraire ce qui est déjà versé.', tn(T) + ' – ' + tn(x * 100) + ' – ' + tn(y) + ' = ' + mes(r, 'l')]],
          pieges: [{ valeur: T.moins(x * 10).moins(y), message: 'Tu as compté 1 hl = 10 l. Or 1 hl = 100 l.' }, { valeur: T.moins(x * 100), message: 'Tu as oublié l\'eau du robinet.' }, { valeur: val(x * 100 + y), message: 'C\'est l\'eau déjà versée. On demande ce qu\'on peut encore ajouter.' }],
          indice: 'Trois unités différentes : exprime tout en litres avant de calculer.', donnees: ['bassin', V.toString(), x, y] };
      } }
    ],
    masse: [
      { min: 1, max: 2, gen: function (a) {
        var m = a.choix([50, 60, 80, 125, 250]), n = a.entier(2, 9) * (m === 125 ? 8 : m === 60 ? 5 : 10) / (m === 250 ? 2 : 1), M = new F(n * m, 1000);
        return { texte: 'Avec ' + mes(M, 'kg') + ' de pâte, on forme des petits pains de ' + mes(m, 'g') + ' chacun.', question: 'Combien de petits pains obtient-on ?', rep: n, rub: R.masse,
          etapes: [['Convertir la masse de pâte en grammes (1 kg = 1\'000 g).', mes(M, 'kg') + ' = ' + mes(n * m, 'g')], ['Diviser par la masse d\'un petit pain.', tn(n * m) + ' : ' + m + ' = ' + n]],
          pieges: [{ valeur: new F(n, 10), message: 'Tu as compté 1 kg = 100 g. Or 1 kg = 1\'000 g.' }, { valeur: M.fois(m), message: 'Tu as multiplié sans convertir. On cherche combien de fois ' + m + ' g sont contenus dans ' + mes(M, 'kg') + '.' }],
          indice: 'Exprime la masse de pâte en grammes.', donnees: ['pains', M.toString(), m] };
      } },
      { min: 2, max: 4, gen: function (a) {
        var g = a.choix([12, 15, 18, 25, 35]), j = a.choix([30, 90, 120, 200]), r = new F(g * j, 1000);
        return { texte: 'Un oiseau mange ' + mes(g, 'g') + ' de graines par jour.', question: 'Combien de kilogrammes de graines mange-t-il en ' + j + ' jours ?', rep: r, unite: 'kg', rub: R.masse,
          etapes: [['Calculer la masse en grammes.', j + ' · ' + g + ' = ' + mes(g * j, 'g')], ['Convertir en kilogrammes (1 kg = 1\'000 g).', mes(g * j, 'g') + ' = ' + mes(r, 'kg')]],
          pieges: [{ valeur: g * j, message: 'C\'est la masse en grammes. Convertis-la en kilogrammes.' }, { valeur: new F(g * j, 100), message: 'Tu as divisé par 100. Or 1 kg = 1\'000 g.' }],
          indice: 'Calcule d\'abord la masse en grammes, puis convertis.', donnees: ['graines', g, j] };
      } },
      { min: 3, max: 4, gen: function (a) {
        var pers = a.entier(6, 24), g = a.choix([180, 200, 220, 250]), prix = a.choix([20, 22, 24, 25, 28]), kg = new F(pers * g, 1000), r = kg.fois(prix);
        while (!r.estEntier()) { pers++; kg = new F(pers * g, 1000); r = kg.fois(prix); }
        return { texte: 'Pour une raclette, on compte ' + mes(g, 'g') + ' de fromage par personne. Il y aura ' + pers + ' personnes. Le fromage coûte ' + prix + ' francs le kilogramme.', question: 'Combien coûte le fromage, en francs ?', rep: r, unite: 'francs', consigne: 'Écris seulement le nombre de francs.', rub: R.masse,
          etapes: [['Calculer la masse de fromage.', pers + ' · ' + g + ' = ' + mes(pers * g, 'g')], ['Convertir en kilogrammes.', mes(pers * g, 'g') + ' = ' + mes(kg, 'kg')], ['Multiplier par le prix du kilogramme.', tn(kg) + ' · ' + prix + ' = ' + tn(r)]],
          pieges: [{ valeur: r.fois(1000), message: 'Tu as multiplié des grammes par un prix au kilogramme. Convertis d\'abord la masse en kg.' }, { valeur: r.fois(10), message: 'Tu as compté 1 kg = 100 g. Or 1 kg = 1\'000 g.' }, { valeur: kg, message: 'C\'est la masse de fromage en kg. On demande le prix.' }],
          indice: 'Le prix est donné pour 1 kg : il te faut la masse totale en kg.', donnees: ['raclette', g, pers, prix] };
      } },
      { min: 4, max: 5, gen: function (a) {
        var max = val(a.entier(11, 24)).divise(10), mach = a.entier(18, 42) * 10, sac = a.choix([25, 35, 40]), T = max.fois(1000), libre = T.moins(mach), n = Math.floor(libre.valeur() / sac + 1e-9);
        return { texte: 'Un ascenseur de chantier supporte au maximum ' + mes(max, 't') + '. On y place d\'abord une machine de ' + mes(mach, 'kg') + ', puis des sacs de plâtre de ' + mes(sac, 'kg') + '.', question: 'Combien de sacs peut-on ajouter au maximum ?', rep: n, rub: R.masse,
          etapes: [['Convertir la charge maximale en kilogrammes (1 t = 1\'000 kg).', mes(max, 't') + ' = ' + mes(T, 'kg')], ['Soustraire la masse de la machine.', tn(T) + ' – ' + mach + ' = ' + mes(libre, 'kg')], ['Diviser par la masse d\'un sac et garder un nombre entier de sacs.', n * sac === libre.valeur() ? tn(libre) + ' : ' + sac + ' = ' + n : n + ' · ' + sac + ' = ' + tn(n * sac) + ' ; ' + (n + 1) + ' · ' + sac + ' = ' + tn((n + 1) * sac) + ', c\'est trop']],
          pieges: [{ valeur: n + 1, message: 'Avec un sac de plus, on dépasse la charge maximale : on arrondit vers le bas.' }, { valeur: Math.floor(T.valeur() / sac), message: 'Tu as oublié la masse de la machine.' }].concat(O.nbDecimales(libre.divise(sac)) <= 3 && !libre.divise(sac).estEntier() && libre.divise(sac).estDecimale() ? [{ valeur: libre.divise(sac), message: 'Le calcul est juste, mais on ne charge que des sacs entiers : arrondis vers le bas.' }] : []),
          indice: 'Quelle masse reste disponible une fois la machine placée ? Exprime tout en kg.', donnees: ['ascenseur', max.toString(), mach, sac] };
      } },
      { min: 5, max: 5, gen: function (a) {
        var f = a.entier(6, 15), perte = a.choix([800, 820, 840, 850, 880]), s = a.choix([20, 40, 50]), prix = a.entier(4, 9), g = f * (1000 - perte);
        while (g % s) { f++; g = f * (1000 - perte); }
        return { texte: 'On fait sécher ' + mes(f, 'kg') + ' de rondelles de pommes. En séchant, elles perdent ' + mes(perte, 'g') + ' par kilogramme. On met les rondelles sèches dans des sachets de ' + mes(s, 'g') + ', vendus ' + prix + ' francs pièce.', question: 'Combien de sachets peut-on remplir ?', rep: g / s, rub: R.masse,
          etapes: [['Calculer ce qui reste d\'un kilogramme après le séchage.', '1\'000 g – ' + perte + ' g = ' + mes(1000 - perte, 'g')], ['Calculer la masse de rondelles sèches.', f + ' · ' + (1000 - perte) + ' = ' + mes(g, 'g')], ['Diviser par la masse d\'un sachet ; le prix ne sert pas.', tn(g) + ' : ' + s + ' = ' + tn(g / s)]],
          pieges: [{ valeur: new F(f * perte, s), message: 'Tu as utilisé la masse perdue. Il faut la masse qui reste après le séchage.' }, { valeur: new F(f * 1000, s), message: 'Tu as oublié la perte de masse pendant le séchage.' }, { valeur: new F(f * 1000 - perte, s), message: 'Tu as compté la perte une seule fois. Elle vaut pour chaque kilogramme.' }],
          indice: 'Une donnée est superflue. Que reste-t-il de 1 kg de pommes après le séchage ?', donnees: ['sechage', f, perte, s] };
      } }
    ]
  };
  function genProbleme(alea, p, ctx) {
    var g = grandeurDe(ctx, 'longueur');
    return probleme(alea.choix(PROBLEMES[g].filter(function (x) { return p >= x.min && p <= x.max; })).gen(alea, p, ctx));
  }

  /* =====================================================================
   * Temps : convertir
   * ===================================================================== */
  function hmin(t) { return t < 60 ? mes(t, 'min') : O.texteChamps([Math.floor(t / 60), t % 60], ['h', 'min']); }
  function qDuree(d) { return Q({ type: d.type || 'directe', enonce: d.enonce, heure: !!d.heure || /l\'heure /.test(d.consigne || ''), consigne: d.consigne || 'Remplis les deux champs. Les unités sont déjà affichées.', visuel: d.visuel || null, reponse: { type: 'duree', unites: d.unites || ['h', 'min'], secondes: d.secondes, messageFaux: d.faux }, pieges: d.pieges, indice: d.indice, etapes: d.etapes, verification: d.verif || '', rubrique: d.rub || R.temps, controle: d.controle }); }
  function qTemps(v, de, vers, res, d) {
    return Q({ type: 'directe', enonce: '<p>Convertis ' + hm(typeof v === 'string' ? v : mes(v, de)) + ' en ' + hm(vers) + '.</p>', consigne: consigneNombre(), suffixe: vers,
      reponse: { type: 'nombre', valeur: res, messageFaux: 'Ce n\'est pas le bon résultat. Rappel : 1 h = 60 min et 1 min = 60 s.' },
      pieges: d.pieges, indice: d.indice, etapes: d.etapes, verification: d.verif || '', rubrique: R.temps, controle: d.controle });
  }
  /** Convertir une durée simple d'une unité à l'autre (facteur k = 60, 24, 3600). */
  function tempsSimple(alea, v, de, vers) {
    var k = O.SECONDES[de] / O.SECONDES[vers], fois = k > 1, K = fois ? k : O.SECONDES[vers] / O.SECONDES[de], res = val(v).fois(fois ? K : new F(1, K));
    var nomDe = de === 'j' ? 'jours' : de, nomVers = vers === 'j' ? 'jours' : vers, un = function (u) { return u === 'j' ? '1' + NB + 'jour' : '1' + NB + u; };
    var rel = fois ? un(de) + ' = ' + K + NB + nomVers : un(vers) + ' = ' + K + NB + nomDe;
    return Q({ type: 'directe', enonce: '<p>Convertis ' + hm(tn(v) + NB + nomDe) + ' en ' + hm(nomVers) + '.</p>', consigne: consigneNombre(), suffixe: nomVers,
      reponse: { type: 'nombre', valeur: res, messageFaux: 'Ce n\'est pas le bon résultat. Rappel : ' + rel + '.' },
      pieges: [
        { valeur: val(v).fois(fois ? 100 : new F(1, 100)), message: 'Tu as utilisé 100. Le temps ne suit pas le système décimal : ' + rel + '.' },
        { valeur: val(v).fois(fois ? 10 : new F(1, 10)), message: 'Tu as utilisé 10. Le temps ne suit pas le système décimal : ' + rel + '.' },
        { valeur: val(v).fois(fois ? new F(1, K) : K), message: fois ? 'Tu as divisé au lieu de multiplier : ' + rel + '.' : 'Tu as multiplié au lieu de diviser : ' + rel + '.' }
      ].concat(K === 3600 ? [{ valeur: val(v).fois(fois ? 60 : new F(1, 60)), message: 'Tu t\'es arrêté aux minutes. Entre h et s, il y a deux fois un facteur 60.' }] : []),
      indice: rel + '. ' + 'Le nombre doit-il augmenter ou diminuer ?',
      etapes: [etape(1, 'Utiliser la relation ' + rel + ' : ' + (fois ? 'multiplier' : 'diviser') + ' par ' + tn(K) + '.', hm(tn(v) + (fois ? ' · ' : ' : ') + tn(K) + ' = ' + tn(res)) + ', donc ' + hm(tn(v) + NB + nomDe + ' = ' + tn(res) + NB + nomVers))],
      verification: 'Vérification : ' + hm(tn(res) + (fois ? ' : ' : ' · ') + tn(K) + ' = ' + tn(v)) + '.', rubrique: R.temps,
      controle: { type: 'temps', v: val(v).toString(), de: de, vers: vers } });
  }
  /** Heures décimales -> h et min (ou min -> min et s). */
  function decimalVersMixte(alea, cent, entier, grandU, petitU) {
    // valeur = entier + cent/100
    var v = val(entier).plus(new F(cent, 100)), reste = new F(cent * 60, 100), S = O.SECONDES[grandU], sec = v.fois(S);
    var dec = tn(new F(cent, 100));
    var ch = String(cent % 10 === 0 ? cent / 10 : cent);
    return qDuree({ enonce: '<p>Convertis ' + hm(mes(v, grandU)) + ' en ' + hm(grandU + ' et ' + petitU) + '.</p>', unites: [grandU, petitU], secondes: sec.valeur(),
      pieges: [{ champs: [entier, cent], message: dec + NB + grandU + ' ne fait pas ' + cent + ' ' + petitU + ' : il faut multiplier la partie décimale par 60, et non par 100.' }, { champs: [entier, ch], message: 'Tu as recopié les décimales. La partie décimale, ' + dec + NB + grandU + ', se multiplie par 60.' }],
      indice: 'Garde les ' + (entier ? tn(entier) + ' ' + grandU + ' entières' : 'heures') + ' à part. Il reste ' + dec + NB + grandU + ' : quelle fraction de 60 ' + petitU + ' ?',
      etapes: [etape(1, 'Séparer la partie entière et la partie décimale.', hm(mes(v, grandU) + ' = ' + mes(entier, grandU) + ' + ' + dec + NB + grandU)), etape(2, 'Exprimer la partie décimale en ' + petitU + ' : multiplier par 60.', hm(dec + ' · 60 = ' + mes(reste, petitU))), etape(3, 'Conclure.', hm(mes(v, grandU) + ' = ' + mes(entier, grandU) + ' ' + mes(reste, petitU)))],
      controle: { type: 'tempsMixte', v: v.toString(), de: grandU } });
  }
  function genTempsConvertir(alea, p, ctx) {
    var cas, h, m, s, t;
    if (est10(ctx) && p === 1) p = alea.choix([1, 2]);
    if (p === 1) {
      cas = alea.entier(0, 5);
      if (cas === 0) return tempsSimple(alea, alea.entier(2, 12), 'min', 's');
      if (cas === 1) return tempsSimple(alea, alea.entier(2, 9), 'h', 'min');
      if (cas === 2) return tempsSimple(alea, alea.entier(2, 12) * 60, 's', 'min');
      if (cas === 3) return tempsSimple(alea, alea.entier(2, 9) * 60, 'min', 'h');
      if (cas === 4) return tempsSimple(alea, alea.entier(2, 7), 'j', 'h');
      return tempsSimple(alea, alea.entier(2, 6) * 24, 'h', 'j');
    }
    if (p === 2) {
      cas = alea.entier(0, 3); h = alea.entier(1, 6); m = alea.entier(5, 55);
      var G = cas % 2 ? 'min' : 'h', g = cas % 2 ? 's' : 'min', tot = h * 60 + m;
      if (cas < 2) return qTemps(mes(h, G) + ' ' + mes(m, g), null, g, val(tot), {
        pieges: [{ valeur: h * 100 + m, message: 'Tu as compté 100 ' + g + ' dans 1 ' + G + '. Or 1 ' + G + ' = 60 ' + g + '.' }, { valeur: h * 60, message: 'Tu as oublié d\'ajouter les ' + m + ' ' + g + '.' }, { valeur: h + m, message: 'Tu as additionné des ' + G + ' et des ' + g + '. Convertis d\'abord ' + h + ' ' + G + ' en ' + g + '.' }],
        indice: 'Convertis d\'abord ' + h + ' ' + G + ' en ' + g + ', puis ajoute le reste.',
        etapes: [etape(1, 'Convertir ' + h + ' ' + G + ' en ' + g + ' (1 ' + G + ' = 60 ' + g + ').', hm(h + ' · 60 = ' + mes(h * 60, g))), etape(2, 'Ajouter ' + m + ' ' + g + '.', hm(tn(h * 60) + ' + ' + m + ' = ' + mes(tot, g)))],
        controle: { type: 'tempsSomme', parts: [[h, G], [m, g]], vers: g } });
      return qDuree({ enonce: '<p>Convertis ' + hm(mes(tot, g)) + ' en ' + hm(G + ' et ' + g) + '.</p>', unites: [G, g], secondes: tot * O.SECONDES[g],
        pieges: [{ champs: [Math.floor(tot / 100), tot % 100], message: 'Tu as séparé les centaines. Or 1 ' + G + ' = 60 ' + g + ', et non 100 ' + g + '.' }, { champs: [h + 1, m], message: 'Il y a 1 ' + G + ' de trop : combien de fois 60 dans ' + tot + ' ?' }],
        indice: 'Combien de fois 60 y a-t-il dans ' + tot + ' ? Et combien reste-t-il ?',
        etapes: [etape(1, 'Diviser par 60 : le quotient donne les ' + G + ', le reste les ' + g + '.', hm(tot + ' = ' + h + ' · 60 + ' + m)), etape(2, 'Conclure.', hm(mes(tot, g) + ' = ' + mes(h, G) + ' ' + mes(m, g)))],
        controle: { type: 'tempsTotal', v: tot, de: g } });
    }
    if (p === 3) {
      cas = alea.entier(0, 3);
      if (cas < 2) return decimalVersMixte(alea, alea.choix([10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90]), alea.entier(1, 8), 'h', 'min');
      h = cas === 2 ? 0 : alea.entier(1, 7); m = alea.choix([6, 12, 15, 18, 24, 30, 36, 42, 45, 48, 54]);
      return mixteVersDecimal(h, m);
    }
    if (p === 4) {
      cas = alea.entier(0, 3);
      if (cas === 0) return decimalVersMixte(alea, alea.choix([5, 15, 35, 45, 55, 65, 85, 95]), alea.entier(1, 8), alea.choix(['h', 'min']) === 'h' ? 'h' : 'h', 'min');
      if (cas === 1) return decimalVersMixte(alea, alea.choix([10, 25, 35, 40, 55, 65, 75, 80]), alea.entier(2, 14), 'min', 's');
      if (cas === 2) return mixteVersDecimal(alea.entier(1, 7), alea.choix([3, 9, 21, 27, 33, 39, 51, 57]));
      h = alea.entier(1, 4); m = alea.entier(2, 58); s = alea.entier(1, 59); t = h * 3600 + m * 60 + s;
      return qDuree({ enonce: '<p>Convertis ' + hm(mes(t, 's')) + ' en ' + hm('h, min et s') + '.</p>', consigne: 'Remplis les trois champs.', unites: ['h', 'min', 's'], secondes: t,
        pieges: [{ champs: [0, h * 60 + m, s], message: h * 60 + m + ' min, c\'est plus d\'une heure : continue la conversion.' }],
        indice: 'Convertis d\'abord les secondes en minutes : combien de fois 60 dans ' + tn(t) + ' ?',
        etapes: [etape(1, 'Convertir les secondes en minutes.', hm(tn(t) + ' = ' + (h * 60 + m) + ' · 60 + ' + s)), etape(2, 'Convertir les minutes en heures.', hm((h * 60 + m) + ' = ' + h + ' · 60 + ' + m)), etape(3, 'Conclure.', hm(mes(t, 's') + ' = ' + mes(h, 'h') + ' ' + mes(m, 'min') + ' ' + mes(s, 's')))],
        controle: { type: 'tempsTotal', v: t, de: 's' } });
    }
    // D5 : heures décimales avec secondes, ou trois unités vers les heures décimales
    var cent = alea.entier(3, 97); while (cent % 5 === 0) cent = alea.entier(3, 97);
    h = alea.entier(1, 9); t = h * 3600 + cent * 36; m = Math.floor(cent * 36 / 60); s = cent * 36 % 60;
    var v = new F(t, 3600), mm = new F(cent * 60, 100);
    if (alea.suivant() < 0.5) return qDuree({ enonce: '<p>Convertis ' + hm(mes(v, 'h')) + ' en ' + hm('h, min et s') + '.</p>', consigne: 'Remplis les trois champs.', unites: ['h', 'min', 's'], secondes: t,
      pieges: [{ champs: [h, cent, 0], message: tn(new F(cent, 100)) + ' h ne fait pas ' + cent + ' min : multiplie la partie décimale par 60.' }, { champs: [h, m, mm.moins(m).fois(100).valeur()], message: 'Les heures et les minutes sont justes. Pour les secondes, multiplie la partie décimale des minutes par 60, et non par 100.' }, { champs: [h, m, mm.moins(m).fois(10).valeur()], message: 'Les heures et les minutes sont justes. La partie décimale des minutes se multiplie aussi par 60.' }],
      indice: 'Procède deux fois de la même façon : la partie décimale des heures donne des minutes, puis la partie décimale des minutes donne des secondes.',
      etapes: [etape(1, 'Exprimer la partie décimale des heures en minutes.', hm(tn(new F(cent, 100)) + ' · 60 = ' + mes(mm, 'min'))), etape(2, 'Exprimer la partie décimale des minutes en secondes.', hm(tn(mm.moins(m)) + ' · 60 = ' + mes(s, 's'))), etape(3, 'Conclure.', hm(mes(v, 'h') + ' = ' + mes(h, 'h') + ' ' + mes(m, 'min') + ' ' + mes(s, 's')))],
      controle: { type: 'tempsMixte', v: v.toString(), de: 'h' } });
    return qTemps(mes(h, 'h') + ' ' + mes(m, 'min') + ' ' + mes(s, 's'), null, 'h', v, {
      pieges: [{ valeur: val(h).plus(new F(m, 100)).plus(new F(s, 10000)), message: 'Tu as écrit les minutes et les secondes comme des décimales. Les minutes se divisent par 60, les secondes par 3\'600.' }, { valeur: val(h).plus(new F(m * 60 + s, 6000)), message: 'Contrôle la division par 60 : les secondes et les minutes doivent d\'abord être regroupées.' }],
      indice: 'Exprime toute la durée en secondes, puis divise par le nombre de secondes d\'une heure.',
      etapes: [etape(1, 'Exprimer la durée en secondes.', hm(h + ' · 3\'600 + ' + m + ' · 60 + ' + s + ' = ' + mes(t, 's'))), etape(2, 'Diviser par 3\'600 (1 h = 3\'600 s).', hm(tn(t) + ' : 3\'600 = ' + mes(v, 'h')))],
      controle: { type: 'tempsSomme', parts: [[h, 'h'], [m, 'min'], [s, 's']], vers: 'h' } });
  }
  function mixteVersDecimal(h, m) {
    var v = val(h).plus(new F(m, 60)), ecrit = (h ? mes(h, 'h') + ' ' : '') + mes(m, 'min');
    var pieges = [{ valeur: val(h).plus(new F(m, 100)), message: m + ' min ne font pas ' + tn(new F(m, 100)) + ' h : on divise les minutes par 60, et non par 100.' }];
    if (h) pieges.push({ valeur: val(h * 60 + m), message: 'C\'est la durée en minutes. On la demande en heures, avec un nombre décimal.' });
    return qTemps(ecrit, null, 'h', v, { pieges: pieges, indice: 'Quelle fraction d\'une heure représentent ' + m + ' min ?',
      etapes: [etape(1, 'Exprimer les minutes en fraction d\'heure, puis en nombre décimal.', hm(m + ' : 60 = ' + mes(new F(m, 60), 'h')))].concat(h ? [etape(2, 'Ajouter les heures entières.', hm(h + ' + ' + tn(new F(m, 60)) + ' = ' + mes(v, 'h')))] : []),
      verif: 'Vérification : ' + hm(tn(new F(m, 60)) + ' · 60 = ' + mes(m, 'min')) + '.',
      controle: { type: 'tempsSomme', parts: [[h, 'h'], [m, 'min']], vers: 'h' } });
  }
  /** Disque horaire : lire une fraction d'heure (outil visuel). */
  function genDisque(alea, p) {
    var cent = p <= 1 ? alea.choix([25, 50, 75]) : p === 2 ? alea.choix([10, 20, 30, 40, 60, 70, 80, 90, 25, 75]) : alea.choix([5, 15, 35, 45, 55, 65, 85, 95, 20, 40]);
    var h = p <= 1 ? 0 : alea.entier(p >= 3 ? 1 : 0, 5), v = val(h).plus(new F(cent, 100)), m = cent * 60 / 100, dec = tn(new F(cent, 100));
    var d = decimalVersMixte(alea, cent, h, 'h', 'min');
    return qDuree({ type: 'visuel', enonce: '<p>À l\'aide du disque, exprime ' + hm(mes(v, 'h')) + ' en ' + hm('h et min') + '.</p>', consigne: 'Le disque entier représente 1 h. Déplace le curseur pour colorier la partie décimale, puis lis les minutes sur le bord.' + (h ? '' : ' Écris 0 pour les heures.'), visuel: { type: 'disque' },
      secondes: h * 3600 + m * 60, pieges: d.pieges, indice: 'Colorie ' + dec + ' du disque : combien de minutes la partie colorée couvre-t-elle ?', etapes: d.etapes.slice(h ? 0 : 1).map(function (e, i) { return etape(i + 1, e.texte, e.calcul); }), controle: { type: 'tempsMixte', v: v.toString(), de: 'h' } });
  }

  function genTempsVF(alea, p) {
    var h, m, vrai = alea.suivant() < 0.5, gauche, droite, fausse, relJ, bonne, autres, etapes, c;
    if (p <= 1) {
      h = alea.entier(2, 6); gauche = mes(h, 'h'); droite = mes(h * 60, 'min'); fausse = mes(h * 100, 'min'); relJ = '1 h = 60 min'; c = [h * 3600, h * 60 * 60, h * 100 * 60];
      etapes = [etape(1, 'Multiplier par 60, car 1 h = 60 min.', hm(h + ' · 60 = ' + mes(h * 60, 'min')))];
      autres = ['1 h = 100 min', 'on ajoute 60 au nombre d\'heures'];
    } else {
      var cent = p === 2 ? alea.choix([50, 25, 75, 10, 20]) : alea.choix([30, 40, 15, 35, 45, 60, 70, 80, 90, 5]);
      h = alea.entier(1, 6); m = cent * 60 / 100; var x = val(h).plus(new F(cent, 100)), dec = tn(new F(cent, 100));
      gauche = mes(x, 'h'); droite = hmin(h * 60 + m); fausse = O.texteChamps([h, cent < 60 ? cent : cent / 10 % 10], ['h', 'min']);
      var mF = cent < 60 ? cent : cent / 10 % 10; if (cent % 10 && cent >= 60) { mF = 60 - m; fausse = O.texteChamps([h, mF], ['h', 'min']); }
      relJ = dec + ' h = ' + dec + ' · 60 min = ' + m + ' min'; c = [h * 3600 + m * 60, h * 3600 + m * 60, h * 3600 + mF * 60];
      etapes = [etape(1, 'La partie entière donne ' + h + ' h. Multiplier la partie décimale par 60.', hm(dec + ' · 60 = ' + mes(m, 'min'))), etape(2, 'Conclure.', hm(gauche + ' = ' + droite))];
      autres = [cent % 10 === 0 && cent >= 60 ? 'les décimales donnent directement les minutes' : dec + ' h = ' + (cent < 60 ? cent : mF) + ' min', 'il faut diviser ' + dec + ' par 60'];
    }
    var msg = 'Une heure compte 60 minutes : ' + relJ + '.';
    if (vrai) { bonne = { h: '<strong>Vrai</strong>, car ' + hm(relJ) + '.', juste: true }; autres = [{ h: '<strong>Faux</strong>, car ' + autres[0] + '.', message: msg }, { h: '<strong>Faux</strong>, car ' + autres[1] + '.', message: msg }, { h: '<strong>Vrai</strong>, car 1 h = 100 min.', message: 'Le verdict est bon, mais pas la justification. ' + msg }]; if (p <= 1) autres.splice(0, 1, { h: '<strong>Faux</strong>, car 1 h = 100 min.', message: msg }); }
    else { bonne = { h: '<strong>Faux</strong>, car ' + hm(relJ) + '.', juste: true }; autres = [{ h: '<strong>Vrai</strong>, car ' + autres[0] + '.', message: msg }, { h: '<strong>Faux</strong>, car ' + autres[1] + '.', message: 'Le verdict est bon, mais pas la justification. ' + msg }]; }
    return Q({ type: 'vraifaux', enonce: '<p>Vrai ou faux ?</p><p class="affirmation">' + hm(gauche + ' = ' + (vrai ? droite : fausse)) + '</p>', consigne: 'Choisis le verdict avec la bonne justification.', reponse: { type: 'choix' }, choix: options(alea, bonne, autres), indice: 'Combien de minutes y a-t-il dans une heure ?' + (p > 1 ? ' La partie décimale est une fraction de cette durée.' : ''), etapes: etapes, rubrique: R.temps, controle: { type: 'vfTemps', vrai: vrai, gauche: c[0], droite: vrai ? c[1] : c[2] } });
  }

  function genTempsErreur(alea, p) {
    var nom = alea.choix(O.PRENOMS), pos, L, msg, st;
    if (p <= 2) {
      // trois conversions, une fausse
      pos = alea.entier(0, 2);
      var h = alea.entier(2, 6), a = alea.entier(2, 9), q = alea.choix([[15, 25], [30, 50], [45, 75]]), k = alea.entier(1, 5), b = alea.entier(1, 3), r = alea.entier(5, 35);
      var l = [
        [mes(a, 'min'), mes(a * 60, 's'), mes(a * 100, 's'), '1 min = 60 s'],
        p === 1 ? [mes(h, 'h'), mes(h * 60, 'min'), mes(h * 100, 'min'), '1 h = 60 min'] : [mes(b * 60 + r, 'min'), hmin(b * 60 + r), (b * 60 + r >= 100 ? hmin(60 * Math.floor((b * 60 + r) / 100) + (b * 60 + r) % 100) : hmin(b * 60 + r + 10)), '1 h = 60 min'],
        p === 1 ? [mes(k * 24, 'h'), k + NB + (k > 1 ? 'jours' : 'jour'), (k * 2) + NB + 'jours', '1 jour = 24 h'] : [mes(val(k).plus(new F(q[1], 100)), 'h'), hmin(k * 60 + q[0]), O.texteChamps([k, q[1]], ['h', 'min']), tn(new F(q[1], 100)) + ' h = ' + tn(new F(q[1], 100)) + ' · 60 min']
      ];
      if (b * 60 + r < 100 && p === 2) l[1][2] = hmin(b * 60 + r + 10);
      var ordre = alea.melanger([0, 1, 2]); l = ordre.map(function (i) { return l[i]; });
      L = l.map(function (x, i) { return x[0] + ' = ' + (i === pos ? x[2] : x[1]); });
      msg = l.map(function (x, i) { return i === pos ? 'La bonne égalité est ' + x[0] + ' = ' + x[1] + ', car ' + x[3] + '.' : 'Cette ligne est juste : ' + x[3] + '.'; });
      st = l.map(function (x, i) { return { titre: 'LIGNE ' + (i + 1), texte: (i === pos ? 'Fausse : ' : 'Juste : ') + x[3] + '.', calcul: hm(x[0] + ' = ' + x[1]) }; });
      return Q({ type: 'erreur', enonce: '<p>Voici trois conversions ' + O.de(nom) + '. <strong>Une seule est fausse.</strong></p>' + lignesHtml(L), consigne: 'À quelle ligne se trouve l\'erreur ?', reponse: { type: 'choix' }, choix: choixLignes(3, pos, msg), indice: 'Le temps se compte par 60 (et les jours par 24 h), jamais par 100.', etapes: st, rubrique: R.temps, controle: { type: 'erreurLignes', pos: pos, lignes: L } });
    }
    // conversion d'heures décimales pas à pas : erreur au début, au milieu ou à la fin
    pos = alea.entier(0, 2);
    var H = alea.entier(1, 2), cent = alea.choix([20, 40, 70, 80, 90, 60]), T = alea.entier(2, 5);
    var unit = val(H).plus(new F(cent, 100)), m1 = cent * 60 / 100; // un trajet
    var tot = unit.fois(T), Hh = Math.floor(tot.valeur() + 1e-9), rc = tot.moins(Hh), M = rc.fois(60).valeur();
    if (rc.estZero()) return genTempsErreur(alea, p);
    var ecrit = [tot, rc.fois(60), null], f0 = tot, fr = rc;
    if (pos === 0) { f0 = tot.moins(1); if (f0.compare(1) < 0) f0 = tot.plus(1); ecrit[0] = f0; }
    if (pos === 1) ecrit[1] = rc.fois(100);
    var Hf = Math.floor(f0.valeur() + 1e-9), fin = [Hf, ecrit[1].valeur()];
    if (pos === 2) fin = [Hf + 1, ecrit[1].valeur()];
    L = [T + ' · ' + mes(unit, 'h') + ' = ' + mes(ecrit[0], 'h'), tn(fr) + ' h = ' + mes(ecrit[1], 'min'), 'Durée totale : ' + O.texteChamps(fin, ['h', 'min'])];
    msg = [pos === 0 ? T + ' · ' + tn(unit) + ' = ' + tn(tot) + ', et non ' + tn(f0) + '.' : 'Cette multiplication est juste.', pos === 1 ? 'La partie décimale se multiplie par 60 : ' + tn(rc) + ' · 60 = ' + tn(M) + ' min.' : 'Cette conversion est juste : ' + tn(rc) + ' · 60 = ' + tn(M) + '.', pos === 2 ? 'La partie entière de ' + tn(tot) + ' est ' + Hh + ' : il y a ' + Hh + ' h, et non ' + (Hf + 1) + ' h.' : 'La conclusion suit les lignes précédentes : l\'erreur vient de plus haut.'];
    return Q({ type: 'erreur', enonce: '<p>Un entraînement dure ' + hm(mes(unit, 'h')) + '. ' + nom + ' calcule la durée de ' + T + ' entraînements. <strong>Il y a une seule erreur</strong> ; la suite est calculée à partir de cette erreur.</p>' + lignesHtml(L), consigne: 'À quelle ligne se trouve l\'erreur ?', reponse: { type: 'choix' }, choix: choixLignes(3, pos, msg), indice: 'Contrôle dans l\'ordre : la multiplication, la conversion de la partie décimale, puis la conclusion.',
      etapes: [{ titre: 'LIGNE 1', texte: pos === 0 ? 'Fausse.' : 'Juste.', calcul: hm(T + ' · ' + tn(unit) + ' = ' + mes(tot, 'h')) }, { titre: 'LIGNE 2', texte: (pos === 1 ? 'Fausse' : 'Juste') + ' : la partie décimale se multiplie par 60.', calcul: hm(tn(rc) + ' · 60 = ' + mes(M, 'min')) }, { titre: 'LIGNE 3', texte: pos === 2 ? 'Fausse.' : 'Conclusion correcte :', calcul: hm(mes(tot, 'h') + ' = ' + O.texteChamps([Hh, M], ['h', 'min'])) }], rubrique: R.temps,
      controle: { type: 'erreurTempsPas', pos: pos, T: T, unit: unit.toString(), ecrit: [ecrit[0].toString(), ecrit[1].toString()], fin: fin } });
  }

  function genTempsProbleme(alea, p) {
    var n, m, t, r, cas;
    if (p <= 1) {
      n = alea.entier(3, 9); m = alea.choix([20, 30, 40, 15, 45]); t = n * m; while (t % 60) { n = alea.entier(3, 12); m = alea.choix([20, 30, 40, 15, 45]); t = n * m; }
      return probleme({ texte: 'Un entraînement de musique dure ' + mes(m, 'min') + ' par jour, pendant ' + n + ' jours.', question: 'Combien d\'heures cela fait-il en tout ?', rep: t / 60, unite: 'h', rub: R.temps, etapes: [['Calculer la durée en minutes.', n + ' · ' + m + ' = ' + mes(t, 'min')], ['Convertir en heures (1 h = 60 min).', t + ' : 60 = ' + mes(t / 60, 'h')]],
        pieges: [{ valeur: t, message: 'C\'est la durée en minutes. Convertis-la en heures.' }, { valeur: new F(t, 100), message: 'Tu as divisé par 100. Or 1 h = 60 min.' }], indice: 'Calcule la durée totale en minutes, puis cherche combien de fois 60 min elle contient.', donnees: ['musique', n, m] });
    }
    cas = p === 2 ? 0 : p === 3 ? alea.entier(0, 1) : p === 4 ? alea.entier(1, 2) : alea.entier(2, 3);
    if (cas === 0) {
      n = alea.entier(5, 12); m = alea.choix([25, 35, 45, 50]); t = n * m; while (t % 60 === 0 || t < 100) { n++; t = n * m; }
      return qDuree({ type: 'probleme', enonce: '<p>En un mois, une équipe fait ' + n + ' séances d\'entraînement de ' + mes(m, 'min') + ' chacune.</p><p><strong>Quelle durée cela fait-il en tout, en h et min ?</strong></p>', secondes: t * 60,
        pieges: [{ champs: [Math.floor(t / 100), t % 100], message: 'Tu as séparé les centaines : ' + t + ' min. Or 1 h = 60 min, et non 100 min.' }], indice: 'Calcule d\'abord la durée totale en minutes.', etapes: [etape(1, 'Calculer la durée en minutes.', hm(n + ' · ' + m + ' = ' + mes(t, 'min'))), etape(2, 'Convertir en h et min : combien de fois 60 ?', hm(t + ' = ' + Math.floor(t / 60) + ' · 60 + ' + t % 60 + ', soit ' + hmin(t)))], controle: { type: 'pbDuree', donnees: ['seances', n, m] } });
    }
    if (cas === 1) {
      n = alea.entier(12, 48); var d = alea.choix([15, 20, 25, 30, 35, 40]); r = new F(d * n, 100); while (!r.fois(60).estEntier() || r.estEntier()) { n++; r = new F(d * n, 100); }
      t = r.fois(60).valeur();
      return qDuree({ type: 'probleme', enonce: '<p>Pour peindre 1 m² de façade, il faut compter ' + hm(mes(new F(d, 100), 'h')) + '. La façade mesure ' + hm(mes(n, 'm²')) + '.</p><p><strong>Combien de temps faut-il prévoir, en h et min ?</strong></p>', secondes: t * 60,
        pieges: [{ champs: [Math.floor(r.valeur()), r.moins(Math.floor(r.valeur())).fois(100).valeur()], message: 'Le calcul ' + tn(r) + ' h est juste, mais la partie décimale n\'est pas un nombre de minutes : multiplie-la par 60.' }, { champs: [Math.floor(r.valeur()), r.moins(Math.floor(r.valeur())).fois(10).valeur()], message: 'Le calcul ' + tn(r) + ' h est juste. Multiplie la partie décimale par 60 pour obtenir les minutes.' }],
        indice: 'Calcule d\'abord la durée en heures décimales.', etapes: [etape(1, 'Calculer la durée en heures.', hm(n + ' · ' + tn(new F(d, 100)) + ' = ' + mes(r, 'h'))), etape(2, 'Exprimer la partie décimale en minutes.', hm(tn(r.moins(Math.floor(r.valeur()))) + ' · 60 = ' + mes(t % 60, 'min'))), etape(3, 'Conclure.', hm(mes(r, 'h') + ' = ' + hmin(t)))], controle: { type: 'pbDuree', donnees: ['facade', n, d] } });
    }
    if (cas === 2) {
      var pc = alea.choix([20, 25, 30, 40, 60, 70]), hs = alea.entier(12, 26), ms = alea.choix([15, 20, 30, 45]), sem = hs * 60 + ms; t = sem * (100 - pc) / 100;
      while (t % 1 || t % 60 === 0) { ms = alea.choix([15, 20, 30, 40, 45]); hs = alea.entier(12, 26); sem = hs * 60 + ms; t = sem * (100 - pc) / 100; }
      return qDuree({ type: 'probleme', enonce: '<p>Pour monter le décor d\'un spectacle, il faut compter ' + hm(hmin(sem)) + ' de travail. ' + hm(pc + ' %') + ' de ce travail est déjà fait.</p><p><strong>Combien de temps de travail reste-t-il, en h et min ?</strong></p>', secondes: t * 60,
        pieges: [{ champs: [Math.floor((sem - t) / 60), (sem - t) % 60], message: 'C\'est le temps déjà écoulé (' + pc + ' %). On demande ce qui reste.' }, { champs: [Math.floor(t / 100), t % 100], message: 'Le nombre de minutes est juste, mais 1 h = 60 min, et non 100 min.' }], indice: 'Quel pourcentage du travail reste-t-il ? Exprime toute la durée en minutes avant de calculer.',
        etapes: [etape(1, 'Exprimer la durée en minutes.', hm(hs + ' · 60 + ' + ms + ' = ' + mes(sem, 'min'))), etape(2, 'Calculer le pourcentage restant : 100 % – ' + pc + ' % = ' + (100 - pc) + ' %.', hm(tn(sem) + ' · ' + tn(new F(100 - pc, 100)) + ' = ' + mes(t, 'min'))), etape(3, 'Convertir en h et min.', hm(tn(t) + ' = ' + Math.floor(t / 60) + ' · 60 + ' + t % 60 + ', soit ' + hmin(t)))], controle: { type: 'pbDuree', donnees: ['decor', sem, pc] } });
    }
    // montre qui prend du retard
    var av = alea.choix([5, 10, 15, 20]), jh = alea.choix([24, 36, 48, 72]), h0 = alea.entier(7, 20); r = av * jh; while (r % 60) { av = alea.choix([5, 10, 15, 20]); r = av * jh; }
    var moins = r / 60, bonneHeure = h0 * 60 + jh * 60, fin = (bonneHeure - moins) % 1440;
    return qDuree({ type: 'probleme', heure: true, enonce: '<p>Une ancienne montre prend ' + hm(mes(av, 's')) + ' de retard par heure. On la règle correctement à ' + hm(texteH(h0 * 60)) + '.</p><p><strong>Quelle heure affiche-t-elle exactement ' + jh + ' h plus tard ?</strong></p>', secondes: fin * 60, consigne: 'Écris l\'heure affichée par la montre.',
      pieges: [{ champs: [(h0 + jh) % 24, 0], message: 'C\'est l\'heure juste. La montre a pris du retard pendant ces ' + jh + ' h.' }, { champs: [Math.floor(((bonneHeure + moins) % 1440) / 60), (bonneHeure + moins) % 60], message: 'La montre retarde : elle affiche une heure plus petite que l\'heure juste.' }], indice: 'Calcule d\'abord le retard total en secondes, puis en minutes.',
      etapes: [etape(1, 'Calculer le retard total.', hm(jh + ' · ' + av + ' = ' + mes(r, 's') + ' = ' + mes(moins, 'min'))), etape(2, 'Trouver l\'heure juste, ' + jh + ' h après ' + texteH(h0 * 60) + '.', hm(texteH(bonneHeure))), etape(3, 'Soustraire le retard.', hm(texteH(bonneHeure) + ' – ' + mes(moins, 'min') + ' = ' + texteH(bonneHeure - moins)))], controle: { type: 'pbDuree', donnees: ['montre', av, jh, h0] } });
  }
  function texteH(m) { return O.texteHeure(m); }

  /* =====================================================================
   * Calculer avec des durées et des heures
   * ===================================================================== */
  var ACTIVITES = ['Un film', 'Un match de hockey', 'Un concert', 'Une randonnée', 'Une répétition de théâtre', 'Un tournoi d\'échecs', 'Une visite de musée', 'Un cours de cuisine'];
  function horaire(alea, p) {
    // p = 1 : sans passage d'heure ; p >= 2 : avec
    var h1 = alea.entier(8, 19), m1, m2, dh = alea.entier(1, 3);
    if (p <= 1) { m1 = alea.entier(0, 6) * 5; m2 = m1 + alea.entier(1, 5) * 5; } else { m1 = alea.entier(28, 56); m2 = alea.entier(2, m1 - 8); if (p === 2) { m1 = Math.round(m1 / 5) * 5; m2 = Math.max(5, Math.round(m2 / 5) * 5); if (m2 >= m1) m2 = m1 - 5; } }
    var a = h1 * 60 + m1, b = (h1 + dh) * 60 + m2;
    if (b - a < 20) b += 60;
    return { a: a, b: b, d: b - a };
  }
  function piegesDuree(a, b) {
    var h1 = Math.floor(a / 60), m1 = a % 60, h2 = Math.floor(b / 60), m2 = b % 60, l = [];
    if (m2 < m1) {
      l.push({ champs: [h2 - h1, m1 - m2], message: 'Tu as soustrait les minutes dans le mauvais sens. De ' + texteH(a) + ' à ' + texteH(b) + ', avance d\'abord jusqu\'à l\'heure pleine.' });
      l.push({ champs: [h2 - h1 - 1, 100 + m2 - m1], message: 'Tu as calculé avec des heures de 100 min. Quand on « emprunte » une heure, on ajoute 60 min.' });
      l.push({ champs: [h2 - h1, 60 + m2 - m1], message: 'Les minutes sont justes, mais il faut enlever l\'heure « empruntée ».' });
    } else l.push({ champs: [h2 - h1 + 1, m2 - m1], message: 'Il y a une heure de trop.' });
    return l;
  }
  function etapesDuree(a, b) {
    var m1 = a % 60;
    if (m1 === 0) return [etape(1, 'Soustraire les heures, puis les minutes.', hm(texteH(b) + ' – ' + texteH(a) + ' = ' + hmin(b - a)))];
    if (b % 60 >= m1) return [etape(1, 'Avancer d\'un nombre entier d\'heures.', hm('de ' + texteH(a) + ' à ' + texteH(b - b % 60 + m1) + ' : ' + mes(Math.floor((b - a) / 60), 'h'))), etape(2, 'Ajouter les minutes restantes.', hm(b % 60 + ' – ' + m1 + ' = ' + mes(b % 60 - m1, 'min') + ', donc ' + hmin(b - a)))];
    var hp = a + 60 - m1;
    return [etape(1, 'Aller jusqu\'à l\'heure pleine.', hm('de ' + texteH(a) + ' à ' + texteH(hp) + ' : ' + mes(60 - m1, 'min'))), etape(2, 'Continuer jusqu\'à l\'heure de fin.', hm('de ' + texteH(hp) + ' à ' + texteH(b) + ' : ' + (b - hp >= 60 ? hmin(b - hp) : mes(b - hp, 'min')))), etape(3, 'Additionner.', hm(mes(60 - m1, 'min') + ' + ' + (b - hp >= 60 ? hmin(b - hp) : mes(b - hp, 'min')) + ' = ' + hmin(b - a)))];
  }
  function verifDuree(a, b) { return 'Vérification : ' + hm(texteH(a) + ' + ' + hmin(b - a) + ' = ' + texteH(b)) + '.'; }

  function genDureeEntre(alea, p, visuel) {
    var x = horaire(alea, p), act = alea.choix(ACTIVITES);
    if (p >= 5) { // passage de minuit
      x.a = alea.entier(20, 23) * 60 + alea.entier(3, 57); x.d = alea.entier(4, 9) * 60 + alea.entier(3, 57); x.b = x.a + x.d;
      return qDuree({ type: visuel ? 'visuel' : 'directe', visuel: visuel ? { type: 'frise', debut: x.a } : null, enonce: '<p>Un train de nuit part à ' + hm(texteH(x.a)) + ' et arrive le lendemain à ' + hm(texteH(x.b)) + '.</p><p><strong>Combien de temps dure le voyage ?</strong></p>', secondes: x.d * 60,
        pieges: [{ champs: [Math.floor((x.a - x.b + 1440) / 60), (x.a - x.b + 1440) % 60], message: 'Tu as calculé le temps écoulé dans l\'autre sens. Le voyage passe par minuit : calcule jusqu\'à 24 h, puis ajoute la suite.' }], indice: 'Le voyage passe par minuit : partage-le en deux parties.',
        etapes: [etape(1, 'Aller jusqu\'à minuit.', hm('de ' + texteH(x.a) + ' à 24 h : ' + O.texteDuree((1440 - x.a) * 60))), etape(2, 'Continuer jusqu\'à l\'arrivée.', hm('de 0 h à ' + texteH(x.b) + ' : ' + O.texteDuree((x.b - 1440) * 60))), etape(3, 'Additionner.', hm(O.texteDuree((1440 - x.a) * 60) + ' + ' + O.texteDuree((x.b - 1440) * 60) + ' = ' + O.texteDuree(x.d * 60)))], rub: R.unitesTemps, controle: { type: 'dureeEntre', a: x.a, b: x.b % 1440 } });
    }
    return qDuree({ type: visuel ? 'visuel' : 'directe', visuel: visuel ? { type: 'frise', debut: x.a } : null,
      enonce: '<p>' + act + ' commence à ' + hm(texteH(x.a)) + ' et se termine à ' + hm(texteH(x.b)) + '.</p><p><strong>Quelle est sa durée ?</strong></p>', secondes: x.d * 60,
      consigne: visuel ? 'Avance par bonds sur la frise jusqu\'à l\'heure de fin, et note la longueur de chaque bond. Remplis ensuite les deux champs.' : undefined,
      pieges: piegesDuree(x.a, x.b), indice: x.b % 60 < x.a % 60 ? 'Avance d\'abord jusqu\'à l\'heure pleine suivante, puis jusqu\'à l\'heure de fin.' : 'Avance d\'abord par heures entières, puis ajoute les minutes.', etapes: etapesDuree(x.a, x.b), verif: verifDuree(x.a, x.b), rub: R.unitesTemps, controle: { type: 'dureeEntre', a: x.a, b: x.b } });
  }
  function genDuree(alea, p) {
    var cas = p === 1 ? 0 : p === 2 ? alea.entier(0, 2) : p === 3 ? alea.entier(0, 3) : alea.entier(1, 4);
    if (cas === 0 || (p >= 5 && cas === 1)) return genDureeEntre(alea, p, false);
    var t1 = alea.entier(1, 5) * 60 + alea.entier(26, 57), t2 = alea.entier(1, 3) * 60 + alea.entier(24, 58), r, k;
    if (cas === 1) { // addition
      while (t1 % 60 + t2 % 60 < 60) t2++;
      r = t1 + t2; var sm = t1 % 60 + t2 % 60, sh = Math.floor(t1 / 60) + Math.floor(t2 / 60);
      return qDuree({ enonce: '<p>Calcule :</p><p class="calcul">' + hm(hmin(t1) + ' + ' + hmin(t2)) + '</p>', secondes: r * 60, pieges: [{ champs: [sh, sm - 60], message: 'Tu as oublié de reporter une heure : ' + sm + ' min = 1 h ' + (sm - 60) + ' min.' }].concat(sm >= 100 ? [{ champs: [sh + 1, sm - 100], message: 'Tu as compté 100 min pour une heure : ' + sm + ' min = 1 h ' + (sm - 60) + ' min.' }] : []), indice: 'Additionne séparément les heures et les minutes. Les minutes dépassent 60 : que faut-il faire ?', etapes: [etape(1, 'Additionner les heures et les minutes séparément.', hm(sh + ' h et ' + sm + ' min')), etape(2, 'Convertir : ' + sm + ' min = 1 h ' + (sm - 60) + ' min.', hm(hmin(r)))], rub: R.unitesTemps, controle: { type: 'dureeOp', op: '+', a: t1, b: t2 } });
    }
    if (cas === 2) { // soustraction
      if (t1 < t2) { k = t1; t1 = t2; t2 = k; } while (t1 % 60 >= t2 % 60 || t1 - t2 < 25) { t1 = alea.entier(3, 7) * 60 + alea.entier(2, 40); t2 = alea.entier(1, 2) * 60 + alea.entier(24, 58); }
      r = t1 - t2; var h1 = Math.floor(t1 / 60), m1 = t1 % 60, h2 = Math.floor(t2 / 60), m2 = t2 % 60;
      return qDuree({ enonce: '<p>Calcule :</p><p class="calcul">' + hm(hmin(t1) + ' – ' + hmin(t2)) + '</p>', secondes: r * 60, pieges: [{ champs: [h1 - h2, m2 - m1], message: 'Tu as soustrait les minutes dans le mauvais sens (' + m2 + ' – ' + m1 + '). Échange 1 h contre 60 min avant de soustraire.' }, { champs: [h1 - h2 - 1, 100 + m1 - m2], message: 'Tu as échangé 1 h contre 100 min. Or 1 h = 60 min.' }, { champs: [h1 - h2, 60 + m1 - m2], message: 'Les minutes sont justes, mais il faut enlever l\'heure échangée.' }], indice: 'On ne peut pas enlever ' + m2 + ' min à ' + m1 + ' min : échange 1 h contre 60 min.', etapes: [etape(1, 'Échanger 1 h contre 60 min.', hm(hmin(t1) + ' = ' + O.texteChamps([h1 - 1, m1 + 60], ['h', 'min']))), etape(2, 'Soustraire les heures et les minutes séparément.', hm((h1 - 1) + ' – ' + h2 + ' = ' + (h1 - 1 - h2) + ' et ' + (m1 + 60) + ' – ' + m2 + ' = ' + (m1 + 60 - m2) + ', soit ' + hmin(r)))], verif: 'Vérification : ' + hm(hmin(r) + ' + ' + hmin(t2) + ' = ' + hmin(t1)) + '.', rub: R.unitesTemps, controle: { type: 'dureeOp', op: '-', a: t1, b: t2 } });
    }
    if (cas === 3) { // heure de départ
      var x = horaire(alea, 3);
      return qDuree({ enonce: '<p>' + alea.choix(ACTIVITES) + ' se termine à ' + hm(texteH(x.b)) + ' après avoir duré ' + hm(x.d >= 60 ? hmin(x.d) : mes(x.d, 'min')) + '.</p><p><strong>À quelle heure cela a-t-il commencé ?</strong></p>', consigne: 'Écris l\'heure de début.', secondes: x.a * 60, pieges: [{ champs: [Math.floor((x.b + x.d) / 60) % 24, (x.b + x.d) % 60], message: 'Tu as ajouté la durée. Pour trouver le début, il faut reculer dans le temps.' }, { champs: [Math.floor(x.a / 60) + 1, x.a % 60], message: 'Les minutes sont justes, mais il y a une heure de trop.' }], indice: 'Pars de l\'heure de fin et recule : d\'abord les heures entières, puis les minutes.', etapes: (x.d >= 60 ? [etape(1, 'Reculer des heures entières.', hm(texteH(x.b) + ' – ' + mes(Math.floor(x.d / 60), 'h') + ' = ' + texteH(x.b - 60 * Math.floor(x.d / 60))))] : []).concat([etape(x.d >= 60 ? 2 : 1, 'Reculer des minutes.', hm(texteH(x.b - 60 * Math.floor(x.d / 60)) + ' – ' + mes(x.d % 60, 'min') + ' = ' + texteH(x.a)))]), verif: verifDuree(x.a, x.b), rub: R.unitesTemps, controle: { type: 'debut', b: x.b, d: x.d } });
    }
    // cas 4 : multiplier une durée
    k = alea.entier(3, 8); t1 = alea.entier(1, p >= 5 ? 3 : 2) * 60 + alea.entier(12, 55); r = k * t1; while (r % 60 === 0 || k * (t1 % 60) < 60) { t1++; r = k * t1; }
    var H = Math.floor(t1 / 60), M = t1 % 60;
    return qDuree({ enonce: '<p>Calcule :</p><p class="calcul">' + hm(k + ' · (' + hmin(t1) + ')') + '</p>', secondes: r * 60, pieges: [{ champs: [k * H + Math.floor(k * M / 100), k * M % 100], message: 'Tu as compté 100 min pour une heure. Convertis ' + k * M + ' min en h et min, avec 1 h = 60 min.' }, { champs: [H, k * M % 60], message: 'Il faut multiplier aussi les heures.' }], indice: 'Multiplie séparément les heures et les minutes, puis convertis les minutes.', etapes: [etape(1, 'Multiplier les heures et les minutes séparément.', hm(k + ' · ' + H + ' h = ' + k * H + ' h ; ' + k + ' · ' + M + ' min = ' + k * M + ' min')), etape(2, 'Convertir les minutes et additionner.', hm(k * M + ' min' + (k * M >= 60 ? ' = ' + hmin(k * M) : '') + ', donc ' + hmin(r)))], rub: R.unitesTemps, controle: { type: 'dureeOp', op: '*', a: t1, b: k } });
  }
  function genFrise(alea, p) { return genDureeEntre(alea, Math.min(p, 5), true); }

  function genDureeVF(alea, p) {
    var x = horaire(alea, p), vrai = alea.suivant() < 0.5, act = alea.choix(ACTIVITES), h1 = Math.floor(x.a / 60), m1 = x.a % 60, h2 = Math.floor(x.b / 60), m2 = x.b % 60;
    var passe = m2 < m1, d = x.d, dF = passe ? (h2 - h1) * 60 + (m1 - m2) : d + 60;
    if (dF === d) dF = d + 60;
    var hp = texteH(x.a - m1 + 60), t = function (v) { return v >= 60 ? hmin(v) : mes(v, 'min'); };
    var pourq = passe ? 'de ' + texteH(x.a) + ' à ' + hp + ', il y a ' + (60 - m1) + ' min, puis encore ' + t(d - 60 + m1) : 'de ' + texteH(x.a) + ' à ' + texteH(h2 * 60 + m1) + ', il y a ' + (h2 - h1) + ' h, puis encore ' + (m2 - m1) + ' min';
    var msg = 'Avance pas à pas : ' + pourq + '. Cela fait ' + t(d) + '.';
    var mauvais = passe ? (h2 + ' – ' + h1 + ' = ' + (h2 - h1) + ' et ' + m1 + ' – ' + m2 + ' = ' + (m1 - m2)) : 'de ' + h1 + ' h à ' + h2 + ' h, il y a ' + (h2 - h1 + 1) + ' h';
    var ch = vrai ? [{ h: '<strong>Vrai</strong>, car ' + pourq + '.', juste: true }, { h: '<strong>Faux</strong>, car ' + mauvais + ' : la durée est ' + t(dF) + '.', message: msg }, { h: '<strong>Faux</strong>, car il faut additionner les deux heures.', message: 'On cherche le temps écoulé entre deux heures : c\'est une différence. ' + msg }]
      : [{ h: '<strong>Faux</strong>, car ' + pourq + '.', juste: true }, { h: '<strong>Vrai</strong>, car ' + mauvais + '.', message: msg }, { h: '<strong>Faux</strong>, car il faut additionner les deux heures.', message: 'Le verdict est bon, mais pas la justification : on cherche une différence. ' + msg }];
    return Q({ type: 'vraifaux', enonce: '<p>Vrai ou faux ?</p><p class="affirmation">' + act + ' commence à ' + hm(texteH(x.a)) + ' et finit à ' + hm(texteH(x.b)) + '. Sa durée est de ' + hm(t(vrai ? d : dF)) + '.</p>', consigne: 'Choisis le verdict avec la bonne justification.', reponse: { type: 'choix' }, choix: alea.melanger(ch), indice: passe ? 'Commence par avancer jusqu\'à l\'heure pleine suivante.' : 'Avance par heures entières, puis compte les minutes.', etapes: etapesDuree(x.a, x.b), rubrique: R.unitesTemps, controle: { type: 'vfTemps', vrai: vrai, gauche: (x.b - x.a) * 60, droite: (vrai ? d : dF) * 60 } });
  }

  function genDureeErreur(alea, p) {
    // addition de deux durées ligne par ligne
    var nom = alea.choix(O.PRENOMS), h1 = alea.entier(1, 4), h2 = alea.entier(1, 3), m1 = alea.entier(47, 58), m2 = alea.entier(54, 59), pos = alea.entier(0, 2);
    var s = m1 + m2, sE = pos === 0 ? s - 10 : s, hR = 1, mR = sE - 60;
    if (pos === 1) mR = sE - 100;
    var H = h1 + h2 + hR; if (pos === 2) H = h1 + h2;
    var L = [m1 + ' min + ' + m2 + ' min = ' + sE + ' min', sE + ' min = ' + O.texteChamps([hR, mR], ['h', 'min']), h1 + ' h + ' + h2 + ' h' + (pos === 2 ? '' : ' + 1 h') + ' = ' + H + ' h, donc ' + O.texteChamps([H, mR], ['h', 'min'])];
    var T = (h1 + h2) * 60 + s;
    var msg = [pos === 0 ? m1 + ' + ' + m2 + ' = ' + s + ', et non ' + sE + '.' : 'Cette addition est juste.', pos === 1 ? 'Une heure compte 60 min : ' + s + ' min = 1 h ' + (s - 60) + ' min.' : 'Cette conversion est juste : ' + sE + ' – 60 = ' + mR + '.', pos === 2 ? 'L\'heure obtenue à la ligne 2 a été oubliée : ' + h1 + ' + ' + h2 + ' + 1 = ' + (h1 + h2 + 1) + '.' : 'Cette ligne suit les précédentes : l\'erreur vient de plus haut.'];
    return Q({ type: 'erreur', enonce: '<p>' + nom + ' calcule ' + hm(O.texteChamps([h1, m1], ['h', 'min']) + ' + ' + O.texteChamps([h2, m2], ['h', 'min'])) + '. <strong>Il y a une seule erreur</strong> ; la suite est calculée à partir de cette erreur.</p>' + lignesHtml(L), consigne: 'À quelle ligne se trouve l\'erreur ?', reponse: { type: 'choix' }, choix: choixLignes(3, pos, msg), indice: 'Contrôle l\'addition des minutes, leur conversion, puis l\'addition des heures.',
      etapes: [{ titre: 'LIGNE 1', texte: pos === 0 ? 'Fausse.' : 'Juste.', calcul: hm(m1 + ' + ' + m2 + ' = ' + mes(s, 'min')) }, { titre: 'LIGNE 2', texte: (pos === 1 ? 'Fausse' : 'Juste') + ' : 1 h = 60 min.', calcul: hm(s + ' min = ' + O.texteChamps([1, s - 60], ['h', 'min'])) }, { titre: 'LIGNE 3', texte: pos === 2 ? 'Fausse : il manque 1 h.' : 'Résultat correct :', calcul: hm(hmin(T)) }], rubrique: R.unitesTemps,
      controle: { type: 'erreurAddition', pos: pos, a: [h1, m1], b: [h2, m2], ecrit: [sE, hR, mR, H] } });
  }

  function genDureeProbleme(alea, p) {
    var a, d1, d2, pa, fin, cas = p <= 2 ? 0 : p === 3 ? alea.entier(0, 1) : p === 4 ? alea.entier(1, 2) : alea.entier(2, 3);
    if (p === 4 && cas === 1) cas = alea.choix([1, 2]);
    if (cas === 0) {
      a = alea.entier(8, 17) * 60 + (p === 1 ? alea.entier(1, 5) * 5 : alea.entier(28, 57)); d1 = p === 1 ? alea.entier(1, 3) * 60 + alea.entier(1, 5) * 5 : alea.entier(1, 3) * 60 + alea.entier(34, 57); fin = a + d1;
      return qDuree({ type: 'probleme', enonce: '<p>Un car d\'école part à ' + hm(texteH(a)) + '. Le trajet dure ' + hm(hmin(d1)) + '.</p><p><strong>À quelle heure le car arrive-t-il ?</strong></p>', consigne: 'Écris l\'heure d\'arrivée.', secondes: fin * 60, pieges: a % 60 + d1 % 60 >= 60 ? [{ champs: [Math.floor(a / 60) + Math.floor(d1 / 60), (a + d1) % 60], message: 'Tu as oublié de reporter une heure : les minutes dépassent 60.' }, { champs: [Math.floor(a / 60) + Math.floor(d1 / 60), a % 60 + d1 % 60], message: 'Il y a plus de 60 minutes : convertis-les en h et min.' }] : [{ champs: [Math.floor((a - d1 + 1440) % 1440 / 60), (a - d1 + 1440) % 60], message: 'Tu as soustrait la durée. Le car arrive après son départ.' }], indice: 'Ajoute d\'abord les heures entières à l\'heure de départ, puis les minutes.', etapes: [etape(1, 'Ajouter les heures entières.', hm(texteH(a) + ' + ' + mes(Math.floor(d1 / 60), 'h') + ' = ' + texteH(a + 60 * Math.floor(d1 / 60)))), etape(2, 'Ajouter les minutes.', hm(texteH(a + 60 * Math.floor(d1 / 60)) + ' + ' + mes(d1 % 60, 'min') + ' = ' + texteH(fin)))], verif: '', rub: R.unitesTemps, controle: { type: 'pbDuree', donnees: ['car', a, d1] } });
    }
    if (cas === 1 || cas === 2) {
      a = alea.entier(8, 13) * 60 + alea.entier(5, 55); d1 = alea.entier(1, 2) * 60 + alea.entier(11, 56); pa = alea.entier(17, 48); d2 = alea.entier(0, 1) * 60 + alea.entier(34, 58); fin = a + d1 + pa + d2;
      if (cas === 1) return qDuree({ type: 'probleme', enonce: '<p>Une randonnée commence à ' + hm(texteH(a)) + '. On marche ' + hm(hmin(d1)) + ', on fait une pause de ' + hm(mes(pa, 'min')) + ', puis on marche encore ' + hm(O.texteDuree(d2 * 60)) + '.</p><p><strong>À quelle heure la randonnée se termine-t-elle ?</strong></p>', consigne: 'Écris l\'heure de fin.', secondes: fin * 60, pieges: [{ champs: [Math.floor((fin - pa) / 60), (fin - pa) % 60], message: 'Tu as oublié la pause : elle compte aussi dans l\'horaire.' }, { champs: [Math.floor((d1 + pa + d2) / 60), (d1 + pa + d2) % 60], message: 'C\'est la durée totale. On demande l\'heure de fin.' }], indice: 'Avance étape par étape à partir de l\'heure de départ.', etapes: [etape(1, 'Fin de la première partie.', hm(texteH(a) + ' + ' + hmin(d1) + ' = ' + texteH(a + d1))), etape(2, 'Fin de la pause.', hm(texteH(a + d1) + ' + ' + mes(pa, 'min') + ' = ' + texteH(a + d1 + pa))), etape(3, 'Fin de la randonnée.', hm(texteH(a + d1 + pa) + ' + ' + O.texteDuree(d2 * 60) + ' = ' + texteH(fin)))], rub: R.unitesTemps, controle: { type: 'pbDuree', donnees: ['rando', a, d1, pa, d2] } });
      return qDuree({ type: 'probleme', enonce: '<p>Une randonnée commence à ' + hm(texteH(a)) + ' et se termine à ' + hm(texteH(fin)) + '. On a fait une seule pause, de ' + hm(mes(pa, 'min')) + '.</p><p><strong>Pendant combien de temps a-t-on marché ?</strong></p>', secondes: (d1 + d2) * 60, pieges: [{ champs: [Math.floor((d1 + d2 + pa) / 60), (d1 + d2 + pa) % 60], message: 'Tu as compté la pause dans le temps de marche. Il faut la soustraire.' }, { champs: [Math.floor((d1 + d2 + 2 * pa) / 60), (d1 + d2 + 2 * pa) % 60], message: 'Tu as ajouté la pause. Pendant la pause, on ne marche pas : il faut la soustraire.' }], indice: 'Calcule d\'abord le temps écoulé entre le début et la fin.', etapes: [etape(1, 'Calculer le temps écoulé entre le début et la fin.', hm('de ' + texteH(a) + ' à ' + texteH(fin) + ' : ' + hmin(fin - a))), etape(2, 'Soustraire la pause.', hm(hmin(fin - a) + ' – ' + mes(pa, 'min') + ' = ' + hmin(d1 + d2)))], rub: R.unitesTemps, controle: { type: 'pbDuree', donnees: ['marche', a, fin, pa] } });
    }
    // D5 : durée manquante dans un tableau (même total)
    var noms = alea.melanger(O.PRENOMS).slice(0, 2), A = [0, 1, 2].map(function () { return alea.entier(3, 11) * 10 + alea.choix([0, 5, 25, 35]); }), B = [0, 1].map(function () { return alea.entier(3, 10) * 10 + alea.choix([0, 5, 15, 45]); });
    var tA = A[0] + A[1] + A[2], x = tA - B[0] - B[1]; if (x < 20) { A[2] += 90; tA += 90; x += 90; }
    if (x < 20) { A[1] += 60; tA += 60; x += 60; }
    function c(t) { return O.texteDuree(t * 60); }
    return qDuree({ type: 'probleme', enonce: '<p>' + noms[0] + ' et ' + noms[1] + ' ont le même temps total de lecture sur trois jours.</p><div class="table-defilante"><table class="table-donnees"><thead><tr><th scope="col">Jour</th><th scope="col">' + noms[0] + '</th><th scope="col">' + noms[1] + '</th></tr></thead><tbody><tr><td>Vendredi</td><td>' + c(A[0]) + '</td><td>' + c(B[0]) + '</td></tr><tr><td>Samedi</td><td>' + c(A[1]) + '</td><td>' + c(B[1]) + '</td></tr><tr><td>Dimanche</td><td>' + c(A[2]) + '</td><td>?</td></tr></tbody></table></div><p><strong>Quelle durée manque dans le tableau ?</strong></p>', secondes: x * 60, pieges: [{ champs: [Math.floor(tA / 60), tA % 60], message: 'C\'est le temps total ' + O.de(noms[0]) + '. Il faut encore soustraire les deux durées connues de l\'autre colonne.' }], indice: 'Calcule d\'abord le temps total dans la colonne complète.', etapes: [etape(1, 'Calculer le total ' + O.de(noms[0]) + '.', hm(A.map(c).join(' + ') + ' = ' + c(tA))), etape(2, 'Calculer ce qui est connu pour ' + noms[1] + '.', hm(B.map(c).join(' + ') + ' = ' + c(B[0] + B[1]))), etape(3, 'Soustraire.', hm(c(tA) + ' – ' + c(B[0] + B[1]) + ' = ' + c(x)))], rub: R.unitesTemps, controle: { type: 'pbDuree', donnees: ['lecture'].concat(A, B) } });
  }

  /* =====================================================================
   * Catalogue des objectifs du module A
   * ===================================================================== */
  /** Fixe la ou les grandeurs d'un générateur. */
  function pour(gen, grandeurs) {
    return function (alea, p, ctx) {
      var c = {}; for (var k in ctx || {}) c[k] = ctx[k];
      c.grandeur = alea.choix(grandeurs);
      return gen(alea, p, c);
    };
  }
  function modelesConv(g) {
    return [
      { type: 'directe', nom: 'Convertir', gen: pour(genConvertir, g) },
      { type: 'visuel', nom: 'Tableau de conversion', gen: pour(genTableau, g), pMax: 4 },
      { type: 'directe', nom: 'Somme de mesures', gen: pour(genSomme, g), pMin: 4 },
      { type: 'directe', nom: 'Compléter une égalité', gen: pour(genComplement, g), pMin: 5 },
      { type: 'vraifaux', nom: 'Vrai ou faux', gen: pour(genConvVF, g) },
      { type: 'erreur', nom: 'Repère l\'erreur', gen: pour(genConvErreur, g) },
      { type: 'choix', nom: 'Comparer des mesures', gen: pour(genComparer, g), pMin: 2 },
      { type: 'probleme', nom: 'Problème', gen: pour(genProbleme, g) }
    ];
  }
  var modelesTemps = [
    { type: 'directe', nom: 'Convertir une durée', gen: genTempsConvertir },
    { type: 'visuel', nom: 'Disque des minutes', gen: genDisque, pMax: 4 },
    { type: 'vraifaux', nom: 'Vrai ou faux', gen: genTempsVF },
    { type: 'erreur', nom: 'Repère l\'erreur', gen: genTempsErreur },
    { type: 'probleme', nom: 'Problème', gen: genTempsProbleme }
  ];
  var modelesDuree = [
    { type: 'directe', nom: 'Calculer avec des durées', gen: genDuree },
    { type: 'visuel', nom: 'Frise du temps', gen: genFrise },
    { type: 'vraifaux', nom: 'Vrai ou faux', gen: genDureeVF },
    { type: 'erreur', nom: 'Repère l\'erreur', gen: genDureeErreur, pMin: 2 },
    { type: 'probleme', nom: 'Problème', gen: genDureeProbleme }
  ];

  var objectifs = [
    { id: 'A9-long', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.1', titre: 'Convertir des unités de longueur', modeles: modelesConv(['longueur']) },
    { id: 'A9-aire', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.1', titre: 'Convertir des unités d\'aire (avec l\'are et l\'hectare)', modeles: modelesConv(['aire']) },
    { id: 'A9-vol', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.2', titre: 'Convertir des unités de volume et de capacité', modeles: modelesConv(['volume']) },
    { id: 'A9-mas', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.2', titre: 'Convertir des unités de masse', modeles: modelesConv(['masse']) },
    { id: 'A9-tps', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.2', titre: 'Convertir des unités de temps', modeles: modelesTemps },
    { id: 'A9-dur', module: 'A', annee: 9, niveaux: [1, 2], theme: 'GM 9.2', titre: 'Calculer des durées et des horaires', modeles: modelesDuree },
    { id: 'A10-la', module: 'A', annee: 10, niveaux: [1, 2], theme: 'GM 10.1', titre: 'Convertir des unités de longueur et d\'aire', modeles: modelesConv(['longueur', 'aire']) },
    { id: 'A10-vol', module: 'A', annee: 10, niveaux: [1, 2], theme: 'GM 10.1 et 10.3', titre: 'Convertir des unités de volume et de capacité, passer de l\'une à l\'autre', modeles: modelesConv(['volume']) },
    { id: 'A10-mas', module: 'A', annee: 10, niveaux: [1, 2], theme: 'GM 10.1 et 10.3', titre: 'Convertir des unités de masse', modeles: modelesConv(['masse']) },
    { id: 'A10-tps', module: 'A', annee: 10, niveaux: [1, 2], theme: 'GM 10.3', titre: 'Convertir des unités de temps, calculer des durées', modeles: modelesTemps.concat([{ type: 'directe', nom: 'Calculer avec des durées', gen: genDuree }, { type: 'probleme', nom: 'Problème d\'horaire', gen: genDureeProbleme }]) },
    { id: 'A10-est', module: 'A', annee: 10, niveaux: [1, 2], theme: 'GM 10.1 et 10.3', titre: 'Estimer une grandeur, choisir l\'unité adaptée', modeles: [
      { type: 'choix', nom: 'Mesure vraisemblable', gen: genRealiste },
      { type: 'choix', nom: 'Estimer par un calcul', gen: genEstimer, pMin: 2 }] }
  ];

  return { objectifs: objectifs, tirer: tirer, PROBLEMES: PROBLEMES };
});
