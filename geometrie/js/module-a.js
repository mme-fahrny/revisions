/*
 * geometrie/js/module-a.js — Module A : figures planes (9e, 10e, 11e)
 * --------------------------------------------------------------------
 * Logique pure. Navigateur : objet global « GeoModuleA ». Node : require.
 *
 * Chaque générateur reçoit (alea, p, ctx) ; p est le PALIER, de 1 à 5 :
 *   niveau 1 : palier = difficulté (1 à 4) ; niveau 2 : palier = difficulté + 1 (2 à 5).
 *   D1 figure codée dans sa position habituelle, une propriété ;
 *   D2 figure tournée, deux propriétés, inclusions simples (vrai ou faux) ;
 *   D3 description en mots sans figure, cas moins habituels (hauteur extérieure, mesures limites) ;
 *   D4 trois propriétés à combiner, contre-exemple, étape fausse d'un programme de construction ;
 *   D5 (niveau 2) déduction en chaîne, lieux combinés, points de concours, justification « Si… alors… ».
 * ctx.niveau sert au vocabulaire : ce qui est en vert dans les objectifs n'apparaît qu'au niveau 2.
 * Répartition avec l'appli mesures/ : ici les objectifs dont les exercices sont dans la partie
 * « Espace » (bleue) du livre ; les aires, périmètres et volumes restent dans mesures/.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('./outils.js'), require('./figures.js'), require('./formes.js'));
  else racine.GeoModuleA = fabrique(racine.GeoOutils, racine.GeoFigures, racine.GeoFormes);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (O, G, Fo) {
  'use strict';

  var R = O.RUBRIQUES, hm = O.hm, deg = O.deg, tn = O.tn, etape = O.etape, NB = O.NBSP;

  function Q(q) { return O.finaliser(q); }
  function n2(ctx) { return ctx && ctx.niveau === 2; }
  function copie(o) { var r = {}; for (var k in o) r[k] = o[k]; return r; }
  function dessiner(forme, extra) {
    var d = copie(forme.codage);
    for (var k in extra || {}) d[k] = extra[k];
    return G.dessin(d);
  }
  function infosHtml(infos) { return infos.length ? '<p class="infos-figure">' + infos.map(O.echapper).join(' ') + '</p>' : ''; }
  /** Mesure d'angle « jolie » entre min et max, multiple de pas. */
  function mesure(alea, min, max, pas) { return pas * alea.entier(Math.ceil(min / pas), Math.floor(max / pas)); }

  /* =====================================================================
   * 9e – Objets géométriques : droite, demi-droite, segment ; parallèles,
   * perpendiculaires (N2 : sécantes)
   * ===================================================================== */
  var OBJETS = {
    segment: { nom: 'le segment', def: 'une portion de droite limitée par deux points, ses extrémités', r: R.segment },
    droite: { nom: 'la droite', def: 'une ligne droite sans début ni fin', r: R.droite },
    demi: { nom: 'la demi-droite', def: 'une portion de droite limitée par un seul point, son origine', r: R.demiDroite }
  };
  function genObjet(alea, p, ctx) {
    var a = alea.choix(['A', 'E', 'K', 'M', 'R']), b = String.fromCharCode(a.charCodeAt(0) + 1);
    var type = alea.choix(['segment', 'droite', 'demi']);
    var ang = p >= 2 ? alea.entier(15, 75) * alea.signe() : 0;
    var A = [0, 0], B = G.rot([4, 0], ang), pts = {}; pts[a] = A; pts[b] = B;
    // points supplémentaires invisibles pour que le cadre laisse voir la droite dépasser
    pts._1 = G.rot([-1.5, 0], ang); pts._2 = G.rot([5.5, 0], ang); pts._3 = [0, 2.2]; pts._4 = [0, -2.2];
    var def = { points: pts, visibles: [a, b], etiquettes: [a, b], titre: 'Objet géométrique passant par ' + a + ' et ' + b };
    if (type === 'segment') def.segments = [[a, b]];
    else if (type === 'droite') def.droites = [[a, b]];
    else def.demiDroites = [[a, b]];
    var noms = { segment: 'le segment ' + a + b, droite: 'la droite ' + a + b, demi: 'la demi-droite ' + a + b + ', d\'origine ' + a };
    var msg = {
      segment: 'Un segment s\'arrête à ses deux extrémités. Ici, le trait ' + (type === 'droite' ? 'continue des deux côtés.' : 'continue après ' + b + '.'),
      droite: 'Une droite n\'a ni début ni fin. Ici, le trait s\'arrête ' + (type === 'segment' ? 'en ' + a + ' et en ' + b + '.' : 'en ' + a + '.'),
      demi: 'Une demi-droite s\'arrête d\'un seul côté, en son origine. Ici, le trait ' + (type === 'segment' ? 's\'arrête des deux côtés.' : 'ne s\'arrête nulle part.')
    };
    var autres = ['segment', 'droite', 'demi'].filter(function (t) { return t !== type; }).map(function (t) { return { h: O.maj(noms[t]), message: msg[t] }; });
    if (p >= 3) autres.push({ h: 'La demi-droite ' + b + a + ', d\'origine ' + b, message: type === 'demi' ? 'L\'origine est le point où le trait s\'arrête : ici, c\'est ' + a + ', pas ' + b + '.' : msg.demi });
    return Q({
      type: 'directe', enonce: '<p>Observe la figure.</p>', figure: G.dessin(def),
      consigne: 'Comment s\'appelle l\'objet tracé ?',
      reponse: { type: 'choix' }, choix: O.choixMelanges(alea, { h: O.maj(noms[type]) }, autres),
      indice: 'Regarde où le trait s\'arrête : aux deux points, à un seul, ou nulle part.',
      etapes: [etape(1, 'Le trait ' + (type === 'segment' ? 's\'arrête en ' + a + ' et en ' + b : type === 'droite' ? 'continue des deux côtés, sans s\'arrêter' : 's\'arrête en ' + a + ' et continue après ' + b) + '.'),
        etape(2, O.maj(OBJETS[type].nom) + ' est ' + OBJETS[type].def + '. C\'est donc ' + noms[type] + '.')],
      rubrique: OBJETS[type].r, controle: { type: 'objet', objet: type }
    });
  }

  /** Position relative de deux droites : parallèles, perpendiculaires (N2 : sécantes non perpendiculaires). */
  function genPosition(alea, p, ctx) {
    var cas = alea.choix(n2(ctx) ? ['par', 'perp', 'sec'] : ['par', 'perp', 'perp', 'par']);
    var base = p >= 2 ? alea.entier(10, 80) * alea.signe() : 0;
    var d1 = [G.rot([-3, 0], base), G.rot([3, 0], base)], d2, ecart = alea.entier(12, 20) / 10;
    if (cas === 'par') d2 = [G.rot([-3, ecart], base), G.rot([3, ecart], base)];
    else {
      var a = cas === 'perp' ? 90 : alea.choix([40, 55, 125, 140]);
      var c = G.rot([alea.entier(-10, 10) / 10, 0], base);
      d2 = [G.rot([c[0] - 2.5, c[1]], base + a, c), G.rot([c[0] + 2.5, c[1]], base + a, c)];
    }
    var pts = { _a: d1[0], _b: d1[1], _c: d2[0], _d: d2[1] };
    var def = { points: pts, etiquettes: [], droites: [['_a', '_b', { nom: 'd' }], ['_c', '_d', { nom: 'e' }]], titre: 'Deux droites d et e' };
    if (cas === 'perp') { var I = G.intersection(d1[0], d1[1], d2[0], d2[1]); pts._i = I; def.anglesDroits = [['_b', '_i', '_d']]; }
    var noms = { par: 'Les droites d et e sont parallèles.', perp: 'Les droites d et e sont perpendiculaires.', sec: 'Les droites d et e sont sécantes, mais pas perpendiculaires.' };
    var choix = [
      { h: noms.par, juste: cas === 'par', message: cas === 'par' ? '' : 'Prolonge-les : les droites d et e se coupent. Des droites parallèles ne se coupent jamais.' },
      { h: noms.perp, juste: cas === 'perp', message: cas === 'perp' ? '' : (cas === 'par' ? 'Des droites perpendiculaires se coupent en formant un angle droit. Ici, elles ne se coupent pas.' : 'Elles se coupent, mais aucun angle droit n\'est codé : un angle droit se signale par un petit carré.') }
    ];
    if (n2(ctx)) choix.push({ h: noms.sec, juste: cas === 'sec', message: cas === 'sec' ? '' : (cas === 'par' ? 'Des droites sécantes ont un point commun. Ici, elles n\'en ont pas.' : 'Elles sont bien sécantes, mais le petit carré indique un angle droit : le mot le plus précis est « perpendiculaires ».') });
    else choix.push({ h: 'Les droites d et e ne sont ni parallèles ni perpendiculaires.', juste: false, message: cas === 'par' ? 'Ces droites ne se coupent pas, même prolongées : elles sont parallèles.' : 'Le petit carré indique un angle droit : elles sont perpendiculaires.' });
    return Q({
      type: 'directe', enonce: '<p>Observe les droites d et e.</p>', figure: G.dessin(def),
      consigne: 'Quelle phrase est juste ?', reponse: { type: 'choix' }, choix: alea.melanger(choix),
      indice: cas === 'perp' ? 'Cherche si un angle droit est codé.' : 'Imagine les droites prolongées : se coupent-elles ?',
      etapes: [etape(1, cas === 'par' ? 'Même prolongées, les droites d et e ne se coupent pas.' : 'Les droites d et e se coupent en un point.'),
        etape(2, cas === 'par' ? 'Elles sont donc parallèles.' : cas === 'perp' ? 'Le petit carré indique un angle droit : elles sont perpendiculaires.' : 'Aucun angle droit n\'est codé : elles sont sécantes, sans être perpendiculaires.')],
      rubrique: cas === 'par' ? R.paralleles : cas === 'perp' ? R.perpendiculaires : R.secantes, controle: { type: 'position', cas: cas }
    });
  }

  /* Vrai ou faux sur les droites (verdict tantôt vrai, tantôt faux). */
  var VF_DROITES = [
    { p: 2, a: 'Un segment a deux extrémités.', vrai: true, raison: 'un segment est limité par deux points.', autre: 'on peut le prolonger des deux côtés.', pourquoiAutre: 'c\'est une droite qu\'on prolonge sans fin ; un segment s\'arrête.', contre: 'seule une droite a des extrémités.', pourquoiContre: 'une droite n\'a ni début ni fin, donc pas d\'extrémités.', fausseRaison: 'un segment n\'a qu\'une origine.', pourquoiFausse: 'c\'est la demi-droite qui a une seule origine.', r: R.segment },
    { p: 2, a: 'Une demi-droite a une longueur que l\'on peut mesurer.', vrai: false, raison: 'elle ne s\'arrête pas d\'un côté : seul le segment a une longueur.', autre: 'elle n\'a pas d\'origine.', pourquoiAutre: 'une demi-droite a bien une origine ; elle ne s\'arrête simplement pas de l\'autre côté.', contre: 'elle est limitée par un point.', pourquoiContre: 'un seul point la limite : de l\'autre côté, elle continue sans fin.', fausseRaison: 'elle a deux extrémités.', pourquoiFausse: 'deux extrémités, c\'est le segment.', r: R.demiDroite },
    { p: 3, a: 'Par deux points distincts, il passe une seule droite.', vrai: true, raison: 'deux points suffisent à fixer une droite.', autre: 'une droite contient seulement deux points.', pourquoiAutre: 'une droite contient une infinité de points.', contre: 'on peut tracer plusieurs droites qui passent par ces deux points.', pourquoiContre: 'essaie : une deuxième droite par les mêmes deux points serait confondue avec la première.', fausseRaison: 'il en passe une infinité.', pourquoiFausse: 'une infinité de droites passent par UN point, mais une seule par deux points.', r: R.droite },
    { p: 3, a: 'Deux droites perpendiculaires à une même droite sont parallèles entre elles.', vrai: true, raison: 'elles ont la même direction, perpendiculaire à la troisième.', autre: 'elles se coupent à angle droit.', pourquoiAutre: 'si elles se coupaient, elles ne seraient pas parallèles.', contre: 'elles sont perpendiculaires entre elles.', pourquoiContre: 'trace-les : les deux droites ne se coupent pas, elles sont parallèles.', fausseRaison: 'elles se coupent sur la troisième droite.', pourquoiFausse: 'chacune coupe la troisième droite en un point différent, et elles ne se coupent pas entre elles.', r: R.proprietesDroites },
    { p: 4, a: 'Si deux droites sont parallèles, toute droite perpendiculaire à l\'une est perpendiculaire à l\'autre.', vrai: true, raison: 'deux droites parallèles ont la même direction.', autre: 'les deux droites se coupent.', pourquoiAutre: 'des droites parallèles ne se coupent pas.', contre: 'la perpendiculaire ne coupe qu\'une des deux droites.', pourquoiContre: 'une droite qui coupe l\'une de deux parallèles coupe aussi l\'autre.', fausseRaison: 'elle est parallèle à l\'autre.', pourquoiFausse: 'elle coupe l\'autre droite, et à angle droit.', r: R.proprietesDroites },
    { p: 4, a: 'Deux droites qui ne se coupent pas sur la feuille sont toujours parallèles.', vrai: false, raison: 'elles peuvent se couper plus loin, si on les prolonge.', autre: 'deux droites se coupent toujours.', pourquoiAutre: 'deux droites parallèles ne se coupent jamais.', contre: 'des droites qui ne se coupent pas sont parallèles.', pourquoiContre: 'sur la feuille, on ne voit qu\'une partie des droites : il faut savoir si elles se coupent une fois prolongées.', fausseRaison: 'elles sont perpendiculaires.', pourquoiFausse: 'des droites perpendiculaires se coupent.', r: R.paralleles }
  ];
  var VF_DROITES_N2 = [
    { p: 3, a: 'Deux droites perpendiculaires sont sécantes.', vrai: true, raison: 'elles se coupent en un point, en formant un angle droit.', autre: 'elles ne se coupent pas.', pourquoiAutre: 'des droites perpendiculaires se coupent.', contre: 'sécantes veut dire « qui se coupent sans angle droit ».', pourquoiContre: 'sécantes veut dire « qui ont un seul point commun » : les perpendiculaires en font partie.', fausseRaison: 'des droites sécantes ne forment jamais d\'angle droit.', pourquoiFausse: 'des droites perpendiculaires sont des sécantes particulières.', r: R.secantes },
    { p: 4, a: 'Deux droites sécantes sont toujours perpendiculaires.', vrai: false, raison: 'elles peuvent se couper sans former d\'angle droit, par exemple à 40°.', autre: 'des droites sécantes ne se coupent pas.', pourquoiAutre: 'des droites sécantes ont un point commun.', contre: 'elles se coupent.', pourquoiContre: 'se couper ne suffit pas : il faut aussi un angle droit.', fausseRaison: 'elles sont parallèles.', pourquoiFausse: 'des droites sécantes se coupent, donc ne sont pas parallèles.', r: R.secantes }
  ];
  function genVF(liste, alea, p, ctx, theme) {
    var dispo = liste.filter(function (x) { return x.p <= p; });
    var d = alea.choix(dispo);
    return Q({
      type: 'vraifaux', enonce: '<p>Vrai ou faux ? Choisis le verdict et sa justification.</p><p class="affirmation">« ' + O.echapper(d.a) + ' »</p>',
      consigne: 'Choisis la réponse juste.', reponse: { type: 'choix' },
      choix: O.choixVraiFaux(alea, d),
      indice: d.indice || (d.vrai ? 'Cherche la propriété de l\'aide-mémoire qui correspond.' : 'Essaie de trouver un exemple où l\'affirmation ne marche pas.'),
      etapes: [etape(1, 'L\'affirmation est ' + (d.vrai ? 'vraie' : 'fausse') + ' : ' + d.raison)],
      rubrique: d.r, controle: { type: 'vf', vrai: d.vrai, theme: theme }
    });
  }

  /* =====================================================================
   * 9e – Cercle : centre, rayon, diamètre, circonférence (N2 : arc de cercle)
   * ===================================================================== */
  function genCercleNom(alea, p, ctx) {
    var cas = alea.choix(n2(ctx) ? ['rayon', 'diametre', 'arc', 'centre'] : ['rayon', 'diametre', 'centre']);
    var a = p >= 2 ? alea.entier(0, 359) : alea.choix([0, 30, 150]);
    var pts = { O: [0, 0], A: G.rot([2, 0], a), B: G.rot([-2, 0], a), _h: [0, 2.6], _b: [0, -2.6], _g: [-2.6, 0], _d: [2.6, 0] };
    var def = { points: pts, cercles: [{ centre: 'O', rayon: 2 }], visibles: ['O'], etiquettes: ['O'], titre: 'Cercle de centre O' };
    var bonne, enonce;
    if (cas === 'rayon') { def.segments = [['O', 'A', { classe: 'fig-accent' }]]; def.etiquettes = ['O', 'A']; bonne = 'Un rayon'; enonce = 'Le segment OA est en couleur.'; }
    else if (cas === 'diametre') { def.segments = [['A', 'B', { classe: 'fig-accent' }]]; def.etiquettes = ['O', 'A', 'B']; bonne = 'Un diamètre'; enonce = 'Le segment AB est en couleur.'; }
    else if (cas === 'arc') { pts.C = G.rot([2, 0], a + 70); def.arcsCercle = [{ centre: 'O', rayon: 2, de: a, a: a + 70, classe: 'fig-accent' }]; def.etiquettes = ['O', 'A', 'C']; def.visibles = ['O', 'A', 'C']; bonne = 'Un arc de cercle'; enonce = 'La partie du cercle entre A et C est en couleur.'; }
    else { def.visibles = ['O']; def.etiquettes = ['O']; bonne = 'Le centre du cercle'; enonce = 'Le point O est marqué.'; }
    var tous = { rayon: 'Un rayon', diametre: 'Un diamètre', arc: 'Un arc de cercle', centre: 'Le centre du cercle', circ: 'La circonférence' };
    var msgs = {
      rayon: 'Un rayon joint le centre à un point du cercle.' + (cas === 'diametre' ? ' Ici, le segment traverse tout le cercle en passant par O : c\'est deux rayons bout à bout.' : ''),
      diametre: 'Un diamètre traverse le cercle en passant par son centre, d\'un point du cercle à un autre.' + (cas === 'rayon' ? ' Ici, le segment s\'arrête au centre.' : ''),
      arc: 'Un arc de cercle est une partie du cercle lui-même (une ligne courbe), pas un segment.',
      centre: 'Le centre est le point situé à égale distance de tous les points du cercle.',
      circ: 'La circonférence est la longueur du cercle tout entier.'
    };
    var autres = Object.keys(tous).filter(function (k) { return k !== cas && (k !== 'arc' || n2(ctx)); }).map(function (k) { return { h: tous[k], message: msgs[k] }; });
    return Q({
      type: 'directe', enonce: '<p>' + enonce + '</p>', figure: G.dessin(def), consigne: 'Comment s\'appelle ' + (cas === 'centre' ? 'le point O' : cas === 'arc' ? 'cette partie du cercle' : 'ce segment') + ' ?',
      reponse: { type: 'choix' }, choix: O.choixMelanges(alea, { h: bonne }, alea.melanger(autres).slice(0, 3)),
      indice: cas === 'centre' ? 'Ce point est à la même distance de tous les points du cercle.' : 'Regarde si l\'objet en couleur passe par le centre O, et où il s\'arrête.',
      etapes: [etape(1, msgs[cas] + ' La réponse est : ' + bonne.toLowerCase() + '.')],
      rubrique: cas === 'arc' ? R.arc : R.cercle, controle: { type: 'cercleNom', cas: cas }
    });
  }

  function genCercleMesure(alea, p, ctx) {
    var r = p <= 2 ? alea.entier(2, 9) : alea.entier(13, 49) / 10;
    var sens = alea.choix(['rayonVersDiam', 'diamVersRayon']);
    if (p >= 4) return genCerclesRectangle(alea, p, ctx);
    var donne = sens === 'rayonVersDiam' ? r : 2 * r, cherche = sens === 'rayonVersDiam' ? 2 * r : r;
    var nomD = sens === 'rayonVersDiam' ? 'rayon' : 'diamètre', nomC = sens === 'rayonVersDiam' ? 'diamètre' : 'rayon';
    var enonce = p >= 3 ? '<p>Les points A et B sont sur un cercle de centre O, et O est le milieu du segment AB. ' + (sens === 'rayonVersDiam' ? 'OA = ' : 'AB = ') + tn(donne) + NB + 'cm.</p>'
      : '<p>Un cercle a un ' + nomD + ' de ' + tn(donne) + NB + 'cm.</p>';
    return Q({
      type: p >= 3 ? 'probleme' : 'directe', enonce: enonce,
      consigne: p >= 3 ? 'Quelle est la longueur ' + (sens === 'rayonVersDiam' ? 'du segment AB' : 'du rayon du cercle') + ' ? Écris seulement le nombre.' : 'Quel est son ' + nomC + ' ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: cherche }, suffixe: 'cm',
      pieges: [{ valeur: donne, message: 'Tu as recopié la mesure donnée. Le diamètre vaut deux rayons.' },
        { valeur: sens === 'rayonVersDiam' ? r / 2 : 4 * r, message: sens === 'rayonVersDiam' ? 'Tu as divisé par 2 : c\'est le diamètre qui vaut le double du rayon, pas l\'inverse.' : 'Tu as multiplié par 2 : le rayon est la moitié du diamètre.' }],
      indice: p >= 3 ? 'Si O est le milieu de AB et que A et B sont sur le cercle, AB est un diamètre.' : 'Le diamètre vaut deux rayons.',
      etapes: (p >= 3 ? [etape(1, 'A et B sont sur le cercle et le segment AB passe par le centre O : AB est un diamètre, OA est un rayon.')] : []).concat([
        etape(p >= 3 ? 2 : 1, sens === 'rayonVersDiam' ? 'Le diamètre vaut deux rayons.' : 'Le rayon est la moitié du diamètre.', hm(sens === 'rayonVersDiam' ? '2 · ' + tn(r) + ' = ' + tn(2 * r) : tn(2 * r) + ' : 2 = ' + tn(r)))]),
      verification: 'Vérification : ' + hm(tn(r) + ' + ' + tn(r) + ' = ' + tn(2 * r)) + ', le diamètre fait bien deux rayons.',
      rubrique: R.cercle, controle: { type: 'cercleMesure', r: r, cherche: sens === 'rayonVersDiam' ? 'diametre' : 'rayon' }
    });
  }
  /** D4-D5 : cercles de même rayon alignés dans un rectangle, qui touchent ses côtés. */
  function genCerclesRectangle(alea, p, ctx) {
    var k = p >= 5 ? alea.entier(3, 4) : 2, r = alea.entier(15, 45) / 10, cherche = alea.choix(['longueur', 'largeur']);
    if (p >= 5) cherche = alea.choix(['longueur', 'rayon']);
    var pts = { A: [0, 0], B: [2 * r * k, 0], C: [2 * r * k, 2 * r], D: [0, 2 * r] }, cercles = [];
    for (var i = 0; i < k; i++) { pts['_o' + i] = [r + 2 * i * r, r]; cercles.push({ centre: '_o' + i, rayon: r }); }
    var def = { points: pts, polygones: [['A', 'B', 'C', 'D']], cercles: cercles, etiquettes: ['A', 'B', 'C', 'D'], anglesDroits: [['D', 'A', 'B']], titre: k + ' cercles dans un rectangle' };
    var L = 2 * r * k, l = 2 * r, valeur, donne, piege;
    if (cherche === 'longueur') { valeur = L; donne = 'Chaque cercle a un rayon de ' + tn(r) + NB + 'cm.'; piege = [{ valeur: r * k, message: 'Tu as additionné des rayons : la longueur du rectangle est faite de diamètres, un par cercle.' }, { valeur: 2 * r, message: 'Ça, c\'est la largeur du rectangle (un seul diamètre).' }]; }
    else if (cherche === 'largeur') { valeur = l; donne = 'Chaque cercle a un rayon de ' + tn(r) + NB + 'cm.'; piege = [{ valeur: r, message: 'La largeur va d\'un côté à l\'autre du cercle : c\'est un diamètre, pas un rayon.' }, { valeur: L, message: 'Ça, c\'est la longueur du rectangle.' }]; }
    else { valeur = r; donne = 'Le rectangle mesure ' + tn(L) + NB + 'cm de long.'; piege = [{ valeur: L / k, message: 'Tu as trouvé le diamètre d\'un cercle. Le rayon en est la moitié.' }, { valeur: L / 2, message: 'Compte les cercles : la longueur contient ' + k + ' diamètres.' }]; }
    return Q({
      type: 'probleme', enonce: '<p>' + k + ' cercles de même rayon sont placés côte à côte dans le rectangle ABCD. Ils touchent les côtés du rectangle et se touchent entre eux. ' + donne + '</p>',
      figure: G.dessin(def),
      consigne: 'Quelle est ' + (cherche === 'rayon' ? 'le rayon d\'un cercle' : 'la ' + cherche + ' du rectangle') + ' ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: valeur }, suffixe: 'cm', pieges: piege,
      indice: 'Combien de diamètres de cercle faut-il mettre bout à bout pour faire la ' + (cherche === 'largeur' ? 'largeur' : 'longueur') + ' ?',
      etapes: [etape(1, 'Le diamètre d\'un cercle vaut deux rayons.' + (cherche === 'rayon' ? '' : ' Ici : ' + hm('2 · ' + tn(r) + ' = ' + tn(2 * r)) + ' cm.')),
        etape(2, cherche === 'largeur' ? 'La largeur du rectangle vaut un diamètre.' : 'La longueur du rectangle vaut ' + k + ' diamètres.',
          hm(cherche === 'longueur' ? k + ' · ' + tn(2 * r) + ' = ' + tn(L) : cherche === 'largeur' ? tn(l) : tn(L) + ' : ' + k + ' = ' + tn(2 * r) + ' ; ' + tn(2 * r) + ' : 2 = ' + tn(r)))],
      rubrique: R.cercle, controle: { type: 'cerclesRectangle', k: k, r: r, cherche: cherche }
    });
  }

  /* =====================================================================
   * 9e – Nature d'un angle (N2 : rentrant, plein) ; mesurer au rapporteur
   * ===================================================================== */
  var NATURES = { aigu: 'Un angle aigu', droit: 'Un angle droit', obtus: 'Un angle obtus', plat: 'Un angle plat', rentrant: 'Un angle rentrant', plein: 'Un angle plein' };
  var DEFS_ANGLES = { aigu: 'entre 0° et 90°', droit: '90°', obtus: 'entre 90° et 180°', plat: '180°', rentrant: 'entre 180° et 360°', plein: '360°' };
  function natureDe(m) { return m < 90 ? 'aigu' : m === 90 ? 'droit' : m < 180 ? 'obtus' : m === 180 ? 'plat' : m < 360 ? 'rentrant' : 'plein'; }
  function genNatureAngle(alea, p, ctx) {
    var natures = n2(ctx) ? ['aigu', 'droit', 'obtus', 'plat', 'rentrant', 'plein'] : ['aigu', 'droit', 'obtus', 'plat'];
    var nat = alea.choix(natures), m;
    if (p <= 2) m = { aigu: mesure(alea, 25, 70, 5), droit: 90, obtus: mesure(alea, 110, 160, 5), plat: 180, rentrant: mesure(alea, 220, 320, 10), plein: 360 }[nat];
    else m = { aigu: alea.choix([mesure(alea, 80, 89, 1), mesure(alea, 1, 15, 1)]), droit: 90, obtus: alea.choix([mesure(alea, 91, 99, 1), mesure(alea, 170, 179, 1)]), plat: 180, rentrant: alea.choix([mesure(alea, 181, 195, 1), mesure(alea, 340, 359, 1)]), plein: 360 }[nat];
    var avecFigure = p <= 2 && nat !== 'plein';
    var def;
    if (avecFigure) {
      var b = p >= 2 ? alea.entier(0, 359) : 0;
      var pts = { O: [0, 0], A: G.rot([3, 0], b), B: G.rot([3, 0], b + m), _1: [-3, -3], _2: [3, 3] };
      def = { points: pts, demiDroites: [['O', 'A'], ['O', 'B']], arcs: [['A', 'O', 'B', { rentrant: m > 180, rayon: 22 }]], etiquettes: ['O', 'A', 'B'], titre: 'Angle AOB' };
      if (m === 90) { def.anglesDroits = [['A', 'O', 'B']]; def.arcs = []; }
    }
    var autres = natures.filter(function (x) { return x !== nat; }).map(function (x) {
      return { h: NATURES[x], message: 'Un angle ' + (x === 'aigu' ? 'aigu' : x) + ' mesure ' + DEFS_ANGLES[x] + (avecFigure ? '.' : ' ; ici, l\'angle mesure ' + deg(m) + '.') };
    });
    return Q({
      type: 'directe',
      enonce: avecFigure ? '<p>Observe l\'angle AOB' + (nat === 'rentrant' ? ' marqué par l\'arc' : '') + '.</p>' : '<p>Un angle mesure ' + hm(deg(m)) + '.</p>',
      figure: avecFigure ? G.dessin(def) : '',
      consigne: 'De quel angle s\'agit-il ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: NATURES[nat] }, alea.melanger(autres).slice(0, 3)),
      indice: 'Compare la mesure avec 90°' + (n2(ctx) ? ', 180° et 360°.' : ' et 180°.'),
      etapes: [etape(1, avecFigure ? (m === 90 ? 'Le petit carré indique un angle droit.' : 'L\'angle ' + (m < 90 ? 'est plus petit qu\'un angle droit.' : m < 180 ? 'est plus grand qu\'un angle droit, mais plus petit qu\'un angle plat.' : m === 180 ? 'forme une ligne droite.' : 'est plus grand qu\'un angle plat.')) : 'Comparons : ' + hm(compare(m)) + '.'),
        etape(2, 'Un angle ' + (nat === 'aigu' ? 'aigu' : nat) + ' mesure ' + DEFS_ANGLES[nat] + '. C\'est donc ' + NATURES[nat].toLowerCase() + '.')],
      rubrique: R.classementAngles, controle: { type: 'natureAngle', m: m, nature: nat }
    });
  }
  function compare(m) {
    if (m < 90) return '0° < ' + deg(m) + ' < 90°';
    if (m === 90 || m === 180 || m === 360) return deg(m);
    if (m < 180) return '90° < ' + deg(m) + ' < 180°';
    return '180° < ' + deg(m) + ' < 360°';
  }

  function genRapporteur(alea, p, ctx) {
    var m, depart = p === 1 ? 0 : alea.choix([0, 180]);
    if (p === 1) do { m = mesure(alea, 20, 160, 10); } while (m === 90);
    else if (p === 2) do { m = mesure(alea, 15, 165, 5); } while (m % 10 === 0 || m === 90);
    else do { m = alea.entier(12, 168); } while (m % 5 === 0);
    var rentrant = p >= 5 && n2(ctx);
    var cote = depart === 0 ? 'extérieure' : 'intérieure';
    var valeur = rentrant ? 360 - m : m;
    return Q({
      type: 'visuel',
      enonce: '<p>Le rapporteur est posé sur l\'angle ' + (rentrant ? 'AOB. Il mesure l\'angle saillant (le plus petit des deux angles).' : 'AOB.') + '</p>',
      figure: G.rapporteur({ mesure: m, depart: depart }),
      consigne: rentrant ? 'Quelle est la mesure de l\'angle rentrant AOB ? Écris seulement le nombre.' : 'Quelle est la mesure de l\'angle AOB ? Écris seulement le nombre (à 2° près).',
      reponse: { type: 'nombre', valeur: valeur, tolerance: 2 }, suffixe: '°',
      pieges: [{ valeur: 180 - m, message: 'Tu as lu la mauvaise graduation. Le côté OA est sur le 0° de la graduation ' + cote + ' : c\'est sur celle-là qu\'il faut lire. Vérifie avec le type d\'angle (aigu ou obtus).' }]
        .concat(rentrant ? [{ valeur: m, message: 'C\'est la mesure de l\'angle saillant. L\'angle rentrant est l\'autre angle, qui complète le tour : 360° moins cette mesure.' }, { valeur: 180 + m, message: 'Un tour complet mesure 360°, pas 180° : enlève la mesure de l\'angle saillant à 360°.' }] : []),
      indice: 'Le côté OA passe par le 0° d\'une des deux graduations : lis sur celle-là. L\'angle est-il aigu ou obtus ?',
      etapes: [etape(1, 'À vue d\'œil, l\'angle saillant est ' + (m < 90 ? 'aigu' : 'obtus') + ' : sa mesure est ' + (m < 90 ? 'plus petite' : 'plus grande') + ' que 90°.'),
        etape(2, 'Le côté OA est sur le 0° de la graduation ' + cote + '. Sur cette graduation, le côté OB indique ' + deg(m) + '.', hm('angle saillant = ' + deg(m)))]
        .concat(rentrant ? [etape(3, 'L\'angle rentrant complète le tour de 360°.', hm('360° – ' + deg(m) + ' = ' + deg(360 - m)))] : []),
      verification: 'Vérification : ' + (rentrant ? deg(360 - m) + ' est bien compris entre 180° et 360°.' : deg(m) + ' est bien un angle ' + (m < 90 ? 'aigu' : 'obtus') + ', comme prévu à vue d\'œil.'),
      rubrique: R.rapporteur, controle: { type: 'rapporteur', m: m, rentrant: rentrant }
    });
  }

  var VF_ANGLES = [
    { p: 1, a: 'Un angle aigu peut mesurer 95°.', vrai: false, raison: 'un angle aigu mesure moins de 90° ; 95° est un angle obtus.', autre: 'un angle aigu mesure plus de 180°.', pourquoiAutre: 'un angle aigu mesure entre 0° et 90°.', contre: '95° est proche de 90°.', pourquoiContre: 'proche ne suffit pas : au-delà de 90°, l\'angle est obtus.', fausseRaison: 'un angle aigu mesure toujours 45°.', pourquoiFausse: 'un angle aigu peut mesurer n\'importe quelle valeur entre 0° et 90°.', r: R.classementAngles },
    { p: 1, a: 'Un angle plat mesure 180°.', vrai: true, raison: 'ses deux côtés forment une ligne droite, soit deux angles droits.', autre: 'il mesure 0°.', pourquoiAutre: 'un angle de 0° est un angle nul.', contre: 'un angle plat mesure 90°.', pourquoiContre: '90°, c\'est l\'angle droit.', fausseRaison: 'un angle plat mesure 360°.', pourquoiFausse: '360°, c\'est un tour complet.', r: R.classementAngles },
    { p: 2, a: 'Un angle obtus est plus grand qu\'un angle droit.', vrai: true, raison: 'un angle obtus mesure plus de 90°.', autre: 'un angle obtus mesure plus de 180°.', pourquoiAutre: 'un angle obtus mesure entre 90° et 180°.', contre: 'un angle obtus mesure moins de 90°.', pourquoiContre: 'c\'est l\'angle aigu qui mesure moins de 90°.', fausseRaison: 'un angle droit est le plus grand des angles.', pourquoiFausse: 'un angle plat (180°) est plus grand qu\'un angle droit.', r: R.classementAngles },
    { p: 3, a: 'La somme de deux angles aigus est toujours un angle aigu.', vrai: false, raison: 'par exemple 50° + 60° = 110°, qui est un angle obtus.', autre: 'la somme de deux angles est toujours un angle droit.', pourquoiAutre: 'la somme dépend des angles : 20° + 30° = 50°.', contre: 'deux angles plus petits que 90° donnent un angle plus petit que 90°.', pourquoiContre: 'contre-exemple : 50° + 60° = 110°, plus grand que 90°.', fausseRaison: 'la somme de deux angles aigus est toujours obtuse.', pourquoiFausse: '20° + 30° = 50°, qui est aigu : la somme n\'est pas toujours obtuse.', r: R.classementAngles },
    { p: 3, a: 'Le double d\'un angle aigu est toujours un angle obtus.', vrai: false, raison: 'par exemple, le double de 30° est 60°, qui est aigu.', autre: 'le double d\'un angle est toujours plat.', pourquoiAutre: 'le double de 30° est 60°, pas 180°.', contre: 'doubler un angle le rend plus grand que 90°.', pourquoiContre: 'contre-exemple : 2 · 30° = 60°, plus petit que 90°.', fausseRaison: 'le double d\'un angle aigu est toujours droit.', pourquoiFausse: 'seul le double de 45° est droit.', r: R.classementAngles },
    { p: 4, a: 'La moitié d\'un angle obtus est toujours un angle aigu.', vrai: true, raison: 'un angle obtus mesure moins de 180°, donc sa moitié mesure moins de 90°.', autre: 'la moitié d\'un angle est toujours de 45°.', pourquoiAutre: 'la moitié de 120° est 60°.', contre: 'la moitié de 170° est obtuse.', pourquoiContre: 'la moitié de 170° est 85°, un angle aigu.', fausseRaison: 'la moitié d\'un angle obtus est un angle droit.', pourquoiFausse: 'seule la moitié de 180° vaut 90°, et 180° n\'est pas un angle obtus.', r: R.classementAngles }
  ];
  var VF_ANGLES_N2 = [
    { p: 3, a: 'Un angle rentrant est plus grand qu\'un angle plat.', vrai: true, raison: 'un angle rentrant mesure entre 180° et 360°.', autre: 'un angle rentrant mesure 360°.', pourquoiAutre: '360°, c\'est l\'angle plein.', contre: 'un angle rentrant est un angle obtus.', pourquoiContre: 'un angle obtus mesure moins de 180° ; un angle rentrant, plus de 180°.', fausseRaison: 'un angle plat est le plus grand des angles.', pourquoiFausse: 'un angle plein (360°) est plus grand.', r: R.classementAngles },
    { p: 5, a: 'Quand deux demi-droites ont la même origine, elles forment un angle saillant et un angle rentrant, sauf si elles forment un angle plat.', vrai: true, raison: 'les deux angles complètent un tour de 360° ; si l\'un est plus petit que 180°, l\'autre est plus grand.', autre: 'les deux angles mesurent toujours 180°.', pourquoiAutre: 'c\'est seulement le cas de l\'angle plat.', contre: 'deux demi-droites forment un seul angle.', pourquoiContre: 'elles partagent le plan en deux angles, qui font ensemble 360°.', fausseRaison: 'les deux angles sont toujours aigus.', pourquoiFausse: 'les deux angles font 360° ensemble : ils ne peuvent pas être aigus tous les deux.', r: R.classementAngles }
  ];

  /* =====================================================================
   * Triangles et quadrilatères : nommer (le nom le plus précis)
   * ===================================================================== */
  var T_9 = ['equilateral', 'isocele', 'rectangle', 'rectangleIsocele', 'quelconque'];
  var Q_9 = ['carre', 'rectangleQ', 'losange', 'parallelogramme', 'trapeze', 'quelconqueQ'];
  var Q_10 = ['carre', 'rectangleQ', 'losange', 'parallelogramme', 'trapeze', 'trapezeIsocele', 'trapezeRectangle', 'cerfVolant', 'ferDeLance', 'quelconqueQ'];

  /** Message pour un nom faux, d'après les propriétés caractéristiques. */
  function messageNom(vrai, choisi, estTriangle) {
    var nv = Fo.NOMS[vrai], nc = Fo.NOMS[choisi];
    if (Fo.estAussi(vrai, choisi)) return 'C\'est vrai, c\'est aussi un ' + nc + ', mais ce n\'est pas le nom le plus précis : il a ' + Fo.CARACTERISTIQUE[vrai] + '.';
    if (Fo.estAussi(choisi, vrai)) return 'Un ' + nc + ' a ' + Fo.CARACTERISTIQUE[choisi] + '. Ici, on sait seulement que la figure a ' + Fo.CARACTERISTIQUE[vrai] + ' : rien ne permet d\'aller plus loin.';
    if (choisi === 'quelconque' || choisi === 'quelconqueQ') return 'Ce n\'est pas un ' + nc + ' : il a ' + Fo.CARACTERISTIQUE[vrai] + '.';
    return 'Un ' + nc + ' a ' + Fo.CARACTERISTIQUE[choisi] + '. Ce n\'est pas ce que montrent les informations' + (vrai.indexOf('quelconque') === 0 ? '.' : ' : ici, la figure a ' + Fo.CARACTERISTIQUE[vrai] + '.');
  }

  function genNommerFigure(liste, estTriangle) {
    return function (alea, p, ctx) {
      var type = alea.choix(liste);
      var f = estTriangle ? Fo.triangle(type, alea, { tourner: p >= 2 }) : Fo.quadrilatere(type, alea, { tourner: p >= 2 });
      var autres = liste.filter(function (t) { return Fo.proposable(type, t); });
      // d'abord les noms qui piègent (noms plus généraux, ou proches), puis les autres
      var pieges = autres.filter(function (t) { return Fo.estAussi(type, t); });
      var reste = alea.melanger(autres.filter(function (t) { return pieges.indexOf(t) < 0; }));
      var choisis = pieges.concat(reste).slice(0, estTriangle ? 4 : 4);
      var nomFig = estTriangle ? 'le triangle ' + f.nom : 'le quadrilatère ' + f.nom;
      return Q({
        type: 'directe',
        enonce: '<p>Observe ' + nomFig + '. Les segments marqués du même nombre de traits ont la même longueur ; le petit carré indique un angle droit.</p>' + infosHtml(f.infos),
        figure: dessiner(f, { titre: O.maj(nomFig) }),
        consigne: 'Quel est le nom le plus précis de cette figure ?', reponse: { type: 'choix' },
        choix: O.choixMelanges(alea, { h: O.maj(Fo.NOMS[type]) }, choisis.map(function (t) { return { h: O.maj(Fo.NOMS[t]), message: messageNom(type, t, estTriangle) }; })),
        indice: 'Ne te fie pas à l\'aspect : lis seulement ce qui est codé ou écrit (longueurs égales, angles droits, côtés parallèles).',
        etapes: [etape(1, 'Informations : ' + resume(f, estTriangle) + '.'),
          etape(2, 'Un ' + Fo.NOMS[type] + ' a ' + Fo.CARACTERISTIQUE[type] + '. ' + (Fo.INCLUS[type] ? 'C\'est aussi un ' + Fo.INCLUS[type].map(function (t) { return Fo.NOMS[t]; }).join(', un ') + ', mais « ' + Fo.NOMS[type] + ' » est le nom le plus précis.' : 'C\'est le nom qui convient.'))],
        rubrique: estTriangle ? R.trianglesParticuliers : R.quadrilateresParticuliers, controle: { type: 'nommer', forme: type, infos: f.infos.length, cotes: f.cotes, angles: f.angles }
      });
    };
  }
  function resume(f, estTriangle) {
    var t = [];
    var groupes = {};
    f.codage.segments.forEach(function (s) { var m = s[2].marque; if (m) (groupes[m] = groupes[m] || []).push(s[0] + s[1]); });
    Object.keys(groupes).forEach(function (k) { t.push(groupes[k].join(' = ')); });
    if (f.codage.anglesDroits.length) t.push(f.codage.anglesDroits.length === 1 ? 'un angle droit en ' + f.codage.anglesDroits[0][1] : f.codage.anglesDroits.length + ' angles droits');
    f.infos.forEach(function (i) { t.push(i.replace(/\.$/, '').replace(/^L/, 'l')); });
    return t.length ? t.join(' ; ') : 'aucun côté de même longueur, aucun angle droit' + (estTriangle ? '' : ', aucun côté parallèle');
  }

  /* Description en mots (D3+) : « Un triangle a … ». */
  var DESCRIPTIONS_T = [
    { type: 'equilateral', t: 'Un triangle a trois côtés de même longueur.' },
    { type: 'equilateral', t: 'Un triangle a trois angles de 60°.', p: 3 },
    { type: 'isocele', t: 'Un triangle a deux côtés de 6 cm et un côté de 4 cm.' },
    { type: 'isocele', t: 'Un triangle a deux angles de 70° et un angle de 40°.' },
    { type: 'rectangle', t: 'Un triangle a des angles de 90°, 35° et 55°.' },
    { type: 'rectangleIsocele', t: 'Un triangle a un angle droit et deux côtés de même longueur.' },
    { type: 'rectangleIsocele', t: 'Un triangle a des angles de 45°, 45° et 90°.' },
    { type: 'quelconque', t: 'Un triangle a des côtés de 4 cm, 5 cm et 6 cm, et aucun angle droit.' },
    { type: 'isocele', t: 'Un triangle a deux angles de 30° et un angle de 120°.', p: 4 },
    { type: 'equilateral', t: 'Un triangle a deux côtés de même longueur et un angle de 60° entre eux.', p: 5, n2: true, pourquoi: 'Les deux angles à la base sont égaux et valent (180° – 60°) : 2 = 60°. Les trois angles mesurent 60° : le triangle est équilatéral.' },
    { type: 'equilateral', t: 'Un triangle a deux angles de 60°.', p: 4, pourquoi: 'Le troisième angle vaut 180° – 60° – 60° = 60°. Trois angles de 60° : le triangle est équilatéral.' },
    { type: 'rectangleIsocele', t: 'Un triangle rectangle a un angle de 45°.', p: 4, pourquoi: 'Le troisième angle vaut 180° – 90° – 45° = 45° : deux angles égaux, donc le triangle est aussi isocèle.' }
  ];
  var DESCRIPTIONS_Q = [
    { type: 'carre', t: 'Un quadrilatère a quatre angles droits et quatre côtés de même longueur.' },
    { type: 'rectangleQ', t: 'Un quadrilatère a quatre angles droits et des côtés de 3 cm et 5 cm.' },
    { type: 'losange', t: 'Un quadrilatère a quatre côtés de 4 cm et aucun angle droit.' },
    { type: 'parallelogramme', t: 'Un quadrilatère a deux paires de côtés parallèles, des côtés de 3 cm et de 5 cm, et aucun angle droit.' },
    { type: 'trapeze', t: 'Un quadrilatère a une seule paire de côtés parallèles, de longueurs 3 cm et 6 cm.' },
    { type: 'losange', t: 'Un quadrilatère a des diagonales perpendiculaires qui se coupent en leur milieu, de longueurs 4 cm et 6 cm.', p: 4 },
    { type: 'rectangleQ', t: 'Un quadrilatère a des diagonales de même longueur, de 5 cm, qui se coupent en leur milieu, et deux côtés consécutifs de 3 cm et 4 cm.', p: 4 },
    { type: 'carre', t: 'Un quadrilatère a des diagonales de même longueur, perpendiculaires, qui se coupent en leur milieu.', p: 5, n2: true, pourquoi: 'Diagonales qui se coupent en leur milieu : parallélogramme. De même longueur : rectangle. Perpendiculaires : losange. Rectangle et losange à la fois : carré.' },
    { type: 'rectangleQ', t: 'Un parallélogramme a un angle droit.', p: 5, n2: true, pourquoi: 'Dans un parallélogramme, les angles opposés sont égaux et deux angles consécutifs font 180° : un angle droit entraîne quatre angles droits. C\'est un rectangle (on ne sait rien des côtés).' },
    { type: 'losange', t: 'Un parallélogramme a deux côtés consécutifs de même longueur.', p: 5, n2: true, pourquoi: 'Les côtés opposés d\'un parallélogramme sont de même longueur : si deux côtés consécutifs le sont aussi, les quatre côtés sont égaux. C\'est un losange.' }
  ];
  var DESC_Q10 = [
    { type: 'cerfVolant', t: 'Un quadrilatère convexe a deux paires de côtés consécutifs de même longueur : 3 cm, 3 cm, 5 cm et 5 cm.' },
    { type: 'trapezeIsocele', t: 'Un quadrilatère a une seule paire de côtés parallèles, et ses deux autres côtés ont la même longueur.' },
    { type: 'trapezeRectangle', t: 'Un quadrilatère a une seule paire de côtés parallèles et deux angles droits.' },
    { type: 'ferDeLance', t: 'Un quadrilatère non convexe a deux paires de côtés consécutifs de même longueur.' }
  ];
  function genDecrire(estTriangle, avec10) {
    return function (alea, p, ctx) {
      var liste = (estTriangle ? DESCRIPTIONS_T : DESCRIPTIONS_Q.concat(avec10 ? DESC_Q10 : [])).filter(function (d) { return (d.p || 2) <= p && (!d.n2 || n2(ctx)); });
      // en D5 (niveau 2), on privilégie les descriptions qui demandent une déduction
      if (p >= 5) { var ded = liste.filter(function (d) { return d.pourquoi; }); if (ded.length && alea.suivant() < 0.7) liste = ded; }
      var d = alea.choix(liste);
      var noms = estTriangle ? T_9 : (avec10 ? Q_10 : Q_9);
      var autres = noms.filter(function (t) { return Fo.proposable(d.type, t); });
      var pieges = autres.filter(function (t) { return Fo.estAussi(d.type, t); });
      var choisis = pieges.concat(alea.melanger(autres.filter(function (t) { return pieges.indexOf(t) < 0; }))).slice(0, 4);
      return Q({
        type: 'directe', enonce: '<p class="affirmation">' + O.echapper(d.t) + '</p>',
        consigne: 'Quel est le nom le plus précis de cette figure ?', reponse: { type: 'choix' },
        choix: O.choixMelanges(alea, { h: O.maj(Fo.NOMS[d.type]) }, choisis.map(function (t) { return { h: O.maj(Fo.NOMS[t]), message: messageNom(d.type, t, estTriangle) }; })),
        indice: d.pourquoi ? 'Déduis d\'abord ce qui n\'est pas écrit (un angle, une longueur), puis nomme la figure.' : 'Fais un croquis rapide et code les informations.',
        etapes: (d.pourquoi ? [etape(1, d.pourquoi)] : []).concat([etape(d.pourquoi ? 2 : 1, 'Un ' + Fo.NOMS[d.type] + ' a ' + Fo.CARACTERISTIQUE[d.type] + '. C\'est le nom le plus précis.')]),
        rubrique: estTriangle ? R.trianglesParticuliers : R.quadrilateresParticuliers, controle: { type: 'decrire', forme: d.type, texte: d.t }
      });
    };
  }

  var VF_TRIANGLES = [
    { p: 2, a: 'Un triangle équilatéral est aussi un triangle isocèle.', vrai: true, raison: 'un triangle isocèle a au moins deux côtés de même longueur ; l\'équilatéral en a trois.', autre: 'un triangle équilatéral a un angle droit.', pourquoiAutre: 'ses trois angles mesurent 60°.', contre: 'un triangle isocèle a exactement deux côtés de même longueur.', pourquoiContre: 'l\'aide-mémoire dit « au moins deux côtés » : l\'équilatéral convient.', fausseRaison: 'un triangle équilatéral n\'a aucun axe de symétrie.', pourquoiFausse: 'il en a trois.', r: R.trianglesParticuliers },
    { p: 2, a: 'Un triangle rectangle peut être isocèle.', vrai: true, raison: 'par exemple, un triangle avec un angle droit et deux côtés de l\'angle droit de 3 cm.', autre: 'tous les triangles rectangles sont isocèles.', pourquoiAutre: 'un triangle rectangle avec des côtés de 3 cm et 4 cm autour de l\'angle droit n\'est pas isocèle.', contre: 'un triangle ne peut pas avoir deux noms.', pourquoiContre: 'le triangle rectangle isocèle existe : il a un angle droit et deux côtés de même longueur.', fausseRaison: 'un angle droit empêche d\'avoir deux côtés de même longueur.', pourquoiFausse: 'contre-exemple : la moitié d\'un carré, coupé par sa diagonale.', r: R.trianglesParticuliers },
    { p: 3, a: 'Un triangle rectangle peut être équilatéral.', vrai: false, raison: 'les trois angles d\'un triangle équilatéral mesurent 60° : aucun ne peut être droit.', autre: 'un triangle rectangle n\'a pas de côtés.', pourquoiAutre: 'tout triangle a trois côtés.', contre: 'il suffit que ses trois côtés soient de même longueur.', pourquoiContre: 'si les trois côtés sont égaux, les trois angles mesurent 60°, jamais 90°.', fausseRaison: 'tous les triangles équilatéraux ont un angle droit.', pourquoiFausse: 'leurs angles mesurent 60°.', r: R.trianglesParticuliers },
    { p: 3, a: 'Un triangle isocèle est toujours équilatéral.', vrai: false, raison: 'par exemple, un triangle de côtés 5 cm, 5 cm et 3 cm est isocèle sans être équilatéral.', autre: 'un triangle isocèle n\'a aucun côté de même longueur.', pourquoiAutre: 'il en a au moins deux.', contre: 'il a deux côtés de même longueur, donc trois.', pourquoiContre: 'deux côtés égaux n\'obligent pas le troisième à l\'être : 5 cm, 5 cm, 3 cm.', fausseRaison: 'un triangle isocèle a toujours un angle droit.', pourquoiFausse: 'un triangle isocèle peut n\'avoir aucun angle droit.', r: R.classementTriangles },
    { p: 3, a: 'Un triangle peut avoir deux angles droits.', vrai: false, raison: 'deux angles droits font déjà 180° : il ne resterait rien pour le troisième angle.', autre: 'un triangle n\'a que deux angles.', pourquoiAutre: 'un triangle a trois angles.', contre: 'un rectangle a bien quatre angles droits.', pourquoiContre: 'le rectangle est un quadrilatère (somme 360°) ; dans un triangle, la somme est 180°.', fausseRaison: 'un triangle a toujours un angle droit.', pourquoiFausse: 'beaucoup de triangles n\'ont pas d\'angle droit.', r: R.sommeTriangle },
    { p: 4, a: 'Un triangle peut avoir deux angles obtus.', vrai: false, raison: 'deux angles obtus font plus de 180° : c\'est trop pour un triangle.', autre: 'un triangle a toujours un angle obtus.', pourquoiAutre: 'un triangle équilatéral n\'en a aucun.', contre: 'par exemple, des angles de 100° et 95°.', pourquoiContre: '100° + 95° = 195°, plus que les 180° d\'un triangle.', fausseRaison: 'un angle obtus mesure moins de 90°.', pourquoiFausse: 'un angle obtus mesure entre 90° et 180°.', r: R.sommeTriangle },
    { p: 4, a: 'Un triangle isocèle a toujours au moins un axe de symétrie.', vrai: true, raison: 'la médiatrice de sa base est un axe de symétrie.', autre: 'il a toujours trois axes de symétrie.', pourquoiAutre: 'seul l\'équilatéral en a trois.', contre: 'un triangle isocèle n\'a pas d\'axe de symétrie.', pourquoiContre: 'plie-le selon la médiatrice de sa base : les deux moitiés se superposent.', fausseRaison: 'seuls les triangles rectangles ont un axe de symétrie.', pourquoiFausse: 'un triangle rectangle non isocèle n\'en a aucun.', r: R.trianglesParticuliers }
  ];
  var VF_QUADRI = [
    { p: 2, a: 'Un carré est un losange.', vrai: true, raison: 'un losange a quatre côtés de même longueur, et le carré aussi.', autre: 'un carré a quatre angles droits.', pourquoiAutre: 'c\'est vrai, mais ce n\'est pas ce qui fait un losange : il faut quatre côtés de même longueur.', contre: 'un losange n\'a pas d\'angle droit.', pourquoiContre: 'un losange peut avoir des angles droits : c\'est alors un carré.', fausseRaison: 'un carré n\'a pas ses quatre côtés de même longueur.', pourquoiFausse: 'un carré a quatre côtés de même longueur.', r: R.classementQuadrilateres },
    { p: 2, a: 'Un rectangle est un carré.', vrai: false, raison: 'un rectangle de 3 cm sur 5 cm n\'a pas quatre côtés de même longueur.', autre: 'un rectangle n\'a pas d\'angle droit.', pourquoiAutre: 'un rectangle a quatre angles droits.', contre: 'il a quatre angles droits, comme le carré.', pourquoiContre: 'les angles droits ne suffisent pas : un carré a aussi quatre côtés de même longueur.', fausseRaison: 'un rectangle a trois côtés.', pourquoiFausse: 'un rectangle a quatre côtés.', r: R.classementQuadrilateres },
    { p: 3, a: 'Un parallélogramme est un trapèze.', vrai: true, raison: 'un trapèze a au moins une paire de côtés parallèles, et le parallélogramme en a deux.', autre: 'un parallélogramme a quatre angles droits.', pourquoiAutre: 'un parallélogramme quelconque n\'a pas d\'angle droit.', contre: 'un trapèze a une seule paire de côtés parallèles.', pourquoiContre: 'l\'aide-mémoire dit « au moins une paire » : le parallélogramme convient.', fausseRaison: 'un parallélogramme n\'a aucun côté parallèle.', pourquoiFausse: 'il a deux paires de côtés parallèles.', r: R.classementQuadrilateres },
    { p: 3, a: 'Un losange est un rectangle.', vrai: false, raison: 'un losange peut n\'avoir aucun angle droit.', autre: 'un losange a quatre angles droits.', pourquoiAutre: 'un losange qui n\'est pas un carré n\'a pas d\'angle droit.', contre: 'ses côtés opposés sont parallèles, comme dans le rectangle.', pourquoiContre: 'ça en fait un parallélogramme, pas un rectangle : il faut quatre angles droits.', fausseRaison: 'un losange n\'a pas de côtés parallèles.', pourquoiFausse: 'ses côtés opposés sont parallèles.', r: R.classementQuadrilateres },
    { p: 4, a: 'Un quadrilatère qui a quatre côtés de même longueur est un carré.', vrai: false, raison: 'il peut s\'agir d\'un losange sans angle droit.', autre: 'un carré a deux côtés de même longueur.', pourquoiAutre: 'un carré en a quatre.', contre: 'quatre côtés de même longueur, c\'est la définition du carré.', pourquoiContre: 'c\'est la définition du losange ; le carré a en plus quatre angles droits.', fausseRaison: 'un tel quadrilatère n\'existe pas.', pourquoiFausse: 'le losange existe.', r: R.quadrilateresParticuliers },
    { p: 4, a: 'Un quadrilatère dont les diagonales se coupent en leur milieu est un parallélogramme.', vrai: true, raison: 'c\'est une propriété caractéristique du parallélogramme.', autre: 'ses diagonales sont perpendiculaires.', pourquoiAutre: 'rien ne dit qu\'elles sont perpendiculaires.', contre: 'il faut aussi des diagonales de même longueur.', pourquoiContre: 'des diagonales de même longueur donneraient un rectangle ; pour un parallélogramme, il suffit qu\'elles se coupent en leur milieu.', fausseRaison: 'c\'est toujours un carré.', pourquoiFausse: 'un parallélogramme quelconque a des diagonales de longueurs différentes.', r: R.quadrilateresParticuliers }
  ];

  /* Cocher toutes les propriétés justes (D3+). */
  function genProprietes(avec10) {
    return function (alea, p, ctx) {
      var types = avec10 ? ['carre', 'rectangleQ', 'losange', 'parallelogramme', 'trapezeIsocele', 'cerfVolant'] : ['carre', 'rectangleQ', 'losange', 'parallelogramme'];
      var type = alea.choix(types);
      var props = alea.melanger(Fo.PROPRIETES.filter(function (x) { return avec10 || x.t.indexOf('diagonale qui est aussi') < 0; }));
      var vraies = props.filter(function (x) { return x.oui.indexOf(type) >= 0; }), fausses = props.filter(function (x) { return x.oui.indexOf(type) < 0; });
      var nv = Math.min(vraies.length, alea.entier(2, 3)), nf = 5 - nv;
      var choisies = alea.melanger(vraies.slice(0, nv).concat(fausses.slice(0, nf)));
      var nom = Fo.NOMS[type];
      return Q({
        type: 'choix', enonce: '<p>Voici des propriétés de quadrilatères.</p>',
        consigne: 'Coche <b>toutes</b> les propriétés de tous les ' + nom.replace(/^(.*)$/, '$1') + 's' + (nom.indexOf(' ') > 0 ? '' : '') + '.',
        reponse: { type: 'multi' },
        choix: choisies.map(function (x) {
          var j = x.oui.indexOf(type) >= 0;
          return { h: 'Il a ' + x.t + '.', juste: j, message: j ? 'Un ' + nom + ' a bien ' + x.t + '.' : 'Un ' + nom + ' n\'a pas toujours ' + x.t + ' : vérifie dans le tableau des quadrilatères particuliers.' };
        }),
        indice: 'Pense à un ' + nom + ' bien dessiné, puis vérifie chaque propriété. Les propriétés du ' + (Fo.INCLUS[type] ? Fo.NOMS[Fo.INCLUS[type][0]] : 'quadrilatère') + ' sont aussi les siennes.',
        etapes: [etape(1, 'Propriétés justes : ' + choisies.filter(function (x) { return x.oui.indexOf(type) >= 0; }).map(function (x) { return x.t; }).join(' ; ') + '.'),
          etape(2, 'Les autres propriétés ne sont pas vraies pour tous les ' + nom + 's.')],
        rubrique: R.quadrilateresParticuliers, controle: { type: 'proprietes', forme: type, props: choisies.map(function (x) { return x.t; }) }
      });
    };
  }

  /* =====================================================================
   * 9e – Somme des angles d'un triangle (180°) et d'un quadrilatère (360°)
   * ===================================================================== */
  function genSommeAngles(alea, p, ctx) {
    if (p >= 5) return genCarreEquilateral(alea, p, ctx);
    var cas = p === 1 ? 'triangle' : p === 2 ? alea.choix(['quadri', 'rectangle']) : p === 3 ? alea.choix(['isoSommet', 'isoBase']) : alea.choix(['exterieur', 'trapezeRect', 'parallelo']);
    var noms, a, b, c, d, valeur, enonce, etapes, pieges = [], figure = '', ask, angles, tri, f;
    if (cas === 'triangle' || cas === 'rectangle') {
      noms = alea.choix(['ABC', 'DEF', 'KLM', 'RST']).split('');
      a = cas === 'rectangle' ? 90 : mesure(alea, 30, 100, 5); b = mesure(alea, 25, 175 - a - 20, 5); c = 180 - a - b;
      angles = [a, b, c];
      enonce = '<p>Dans le triangle ' + noms.join('') + ', ' + (cas === 'rectangle' ? 'l\'angle en ' + noms[0] + ' est droit' : 'l\'angle en ' + noms[0] + ' mesure ' + deg(a)) + ' et l\'angle en ' + noms[1] + ' mesure ' + deg(b) + '.</p>';
      ask = 'Quelle est la mesure de l\'angle en ' + noms[2] + ' ?'; valeur = c;
      pieges = [{ valeur: 360 - a - b, message: 'Tu as utilisé 360°, la somme des angles d\'un quadrilatère. Pour un triangle, c\'est 180°.' }, { valeur: a + b, message: 'Tu as additionné les deux angles connus. Il faut ensuite soustraire ce total de 180°.' }, { valeur: 180 - a, message: 'Tu as soustrait un seul des deux angles connus.' }];
      etapes = [etape(1, 'La somme des angles d\'un triangle est 180°.'), etape(2, 'On soustrait les deux angles connus.', hm('180° – (' + deg(a) + ' + ' + deg(b) + ') = 180° – ' + deg(a + b) + ' = ' + deg(c)))];
      figure = figureAngles(noms, angles, alea, p, [true, true, false], cas === 'rectangle' ? 0 : -1);
    } else if (cas === 'quadri') {
      noms = alea.choix(['ABCD', 'EFGH', 'KLMN', 'PQRS']).split('');
      do { a = mesure(alea, 60, 130, 5); b = mesure(alea, 60, 130, 5); c = mesure(alea, 60, 130, 5); d = 360 - a - b - c; } while (d < 50 || d > 140 || [a, b, c].indexOf(90) >= 0);
      angles = [a, b, c, d];
      enonce = '<p>Dans le quadrilatère ' + noms.join('') + ', les angles en ' + noms[0] + ', ' + noms[1] + ' et ' + noms[2] + ' mesurent ' + deg(a) + ', ' + deg(b) + ' et ' + deg(c) + '.</p>';
      ask = 'Quelle est la mesure de l\'angle en ' + noms[3] + ' ?'; valeur = d;
      pieges = [{ valeur: 180 - a - b - c, message: 'Tu as utilisé 180°, la somme des angles d\'un triangle. Pour un quadrilatère, c\'est 360°.' }, { valeur: a + b + c, message: 'Tu as additionné les trois angles connus. Il faut ensuite soustraire ce total de 360°.' }];
      etapes = [etape(1, 'La somme des angles d\'un quadrilatère est 360°.'), etape(2, 'On soustrait les trois angles connus.', hm('360° – (' + deg(a) + ' + ' + deg(b) + ' + ' + deg(c) + ') = 360° – ' + deg(a + b + c) + ' = ' + deg(d)))];
      figure = figureQuadriAngles(noms, angles, alea, p);
    } else if (cas === 'isoSommet' || cas === 'isoBase') {
      noms = alea.choix(['ABC', 'DEF', 'KLM', 'RST']).split('');
      var s; do { s = mesure(alea, 20, 140, cas === 'isoSommet' ? 10 : 2); } while (s === 60 || s === 90);
      var base = (180 - s) / 2;
      enonce = '<p>Le triangle ' + noms.join('') + ' est isocèle en ' + noms[2] + ' (' + noms[2] + noms[0] + ' = ' + noms[2] + noms[1] + '). ' +
        (cas === 'isoSommet' ? 'L\'angle en ' + noms[2] + ' mesure ' + deg(s) + '.' : 'L\'angle en ' + noms[0] + ' mesure ' + deg(base) + '.') + '</p>';
      ask = cas === 'isoSommet' ? 'Quelle est la mesure de l\'angle en ' + noms[0] + ' ?' : 'Quelle est la mesure de l\'angle en ' + noms[2] + ' ?';
      valeur = cas === 'isoSommet' ? base : s;
      pieges = cas === 'isoSommet' ? [{ valeur: 180 - s, message: 'Tu as trouvé la somme des deux angles à la base. Ils sont égaux : divise encore par 2.' }, { valeur: s, message: 'L\'angle au sommet ' + noms[2] + ' n\'est pas égal aux angles à la base : ce sont les angles en ' + noms[0] + ' et ' + noms[1] + ' qui sont égaux.' }]
        : [{ valeur: 180 - base, message: 'Tu n\'as soustrait qu\'un angle à la base. Dans un triangle isocèle en ' + noms[2] + ', les angles en ' + noms[0] + ' et ' + noms[1] + ' sont égaux : il y en a deux à soustraire.' }, { valeur: base, message: 'L\'angle en ' + noms[2] + ' n\'est pas égal aux angles à la base.' }];
      etapes = [etape(1, 'Le triangle est isocèle en ' + noms[2] + ' : les angles à la base, en ' + noms[0] + ' et en ' + noms[1] + ', sont égaux.'),
        cas === 'isoSommet' ? etape(2, 'Les deux angles à la base se partagent ce qui reste de 180°.', hm('(180° – ' + deg(s) + ') : 2 = ' + deg(180 - s) + ' : 2 = ' + deg(base)))
          : etape(2, 'On soustrait les deux angles à la base de 180°.', hm('180° – 2 · ' + deg(base) + ' = 180° – ' + deg(2 * base) + ' = ' + deg(s)))];
      tri = Fo.triangle('isocele', alea, { tourner: p >= 2, noms: noms.join('') });
    } else if (cas === 'exterieur') {
      noms = alea.choix(['ABC', 'DEF', 'KLM', 'RST']).split('');
      do { a = mesure(alea, 40, 80, 5); var ext = mesure(alea, 100, 150, 5); c = 180 - ext; b = 180 - a - c; } while (b < 25);
      enonce = '<p>Dans le triangle ' + noms.join('') + ', l\'angle en ' + noms[0] + ' mesure ' + deg(a) + '. Le côté ' + noms[1] + noms[2] + ' est prolongé au-delà de ' + noms[2] + ' jusqu\'au point X : l\'angle ' + noms[1] + noms[2] + 'X est plat, et l\'angle ' + noms[0] + noms[2] + 'X mesure ' + deg(180 - c) + '.</p>';
      ask = 'Quelle est la mesure de l\'angle en ' + noms[1] + ' du triangle ?'; valeur = b;
      pieges = [{ valeur: 180 - a - (180 - c), message: 'L\'angle ' + noms[0] + noms[2] + 'X est à l\'extérieur du triangle. Calcule d\'abord l\'angle en ' + noms[2] + ' du triangle : 180° – ' + deg(180 - c) + '.' }, { valeur: c, message: 'Tu as trouvé l\'angle en ' + noms[2] + '. Il reste à calculer celui en ' + noms[1] + '.' }, { valeur: 180 - a, message: 'Il faut aussi soustraire l\'angle en ' + noms[2] + '.' }];
      etapes = [etape(1, 'Les angles en ' + noms[2] + ' (intérieur et extérieur) forment un angle plat.', hm('180° – ' + deg(180 - c) + ' = ' + deg(c))),
        etape(2, 'La somme des angles du triangle est 180°.', hm('180° – (' + deg(a) + ' + ' + deg(c) + ') = ' + deg(b)))];
      figure = figureExterieur(noms, a, b, c, alea, p);
    } else if (cas === 'trapezeRect') {
      noms = alea.choix(['ABCD', 'EFGH', 'KLMN', 'PQRS']).split('');
      c = mesure(alea, 50, 130, 5); while (c === 90) c = mesure(alea, 50, 130, 5);
      d = 180 - c;
      enonce = '<p>Le quadrilatère ' + noms.join('') + ' a deux angles droits, en ' + noms[0] + ' et en ' + noms[3] + '. L\'angle en ' + noms[1] + ' mesure ' + deg(c) + '.</p>';
      ask = 'Quelle est la mesure de l\'angle en ' + noms[2] + ' ?'; valeur = d;
      pieges = [{ valeur: 360 - c, message: 'N\'oublie pas les deux angles droits : il faut aussi les soustraire de 360°.' }, { valeur: 270 - c, message: 'Il y a deux angles droits, pas un seul.' }, { valeur: c, message: 'Les angles en ' + noms[1] + ' et ' + noms[2] + ' ne sont pas égaux : calcule avec la somme 360°.' }];
      etapes = [etape(1, 'La somme des angles d\'un quadrilatère est 360°.'), etape(2, 'On soustrait les deux angles droits et l\'angle connu.', hm('360° – (90° + 90° + ' + deg(c) + ') = ' + deg(d)))];
      figure = figureQuadriAngles([noms[0], noms[1], noms[2], noms[3]], [90, c, d, 90], alea, p, [0, 3]);
    } else {
      noms = alea.choix(['ABCD', 'EFGH', 'KLMN', 'PQRS']).split('');
      a = mesure(alea, 50, 80, 5); b = 180 - a;
      enonce = '<p>' + noms.join('') + ' est un parallélogramme. L\'angle en ' + noms[0] + ' mesure ' + deg(a) + '.</p>';
      var quel = alea.choix([1, 2]);
      ask = 'Quelle est la mesure de l\'angle en ' + noms[quel] + ' ?'; valeur = quel === 2 ? a : b;
      pieges = quel === 2 ? [{ valeur: b, message: 'Les angles en ' + noms[0] + ' et ' + noms[2] + ' sont opposés : dans un parallélogramme, ils sont égaux.' }, { valeur: 360 - a, message: 'Il y a quatre angles dans un parallélogramme, pas deux.' }]
        : [{ valeur: a, message: 'Les angles en ' + noms[0] + ' et ' + noms[1] + ' sont consécutifs, pas opposés : ils ne sont pas égaux.' }, { valeur: 360 - 3 * a, message: 'Seuls les angles opposés sont égaux : ' + noms[0] + ' et ' + noms[2] + ', ' + noms[1] + ' et ' + noms[3] + '.' }];
      etapes = [etape(1, 'Dans un parallélogramme, les angles opposés sont égaux : l\'angle en ' + noms[2] + ' mesure aussi ' + deg(a) + '.'),
        etape(2, 'Les angles en ' + noms[1] + ' et ' + noms[3] + ' sont égaux, et la somme des quatre angles vaut 360°.', hm('(360° – 2 · ' + deg(a) + ') : 2 = ' + deg(b)))];
      if (quel === 2) etapes = [etapes[0]];
      f = Fo.quadrilatere('parallelogramme', alea, { tourner: p >= 2, noms: noms.join('') });
    }
    if (tri) figure = dessiner(tri, { titre: 'Triangle ' + noms.join('') });
    if (f) figure = dessiner(f, { titre: 'Parallélogramme ' + noms.join('') });
    return Q({
      type: p >= 4 ? 'probleme' : 'directe', enonce: enonce + (figure ? '<p class="petit">La figure n\'est pas en vraie grandeur : utilise les mesures données.</p>' : ''), figure: figure,
      consigne: ask + ' Écris seulement le nombre.', reponse: { type: 'nombre', valeur: valeur }, suffixe: '°', pieges: pieges,
      indice: cas === 'quadri' || cas === 'trapezeRect' ? 'La somme des angles d\'un quadrilatère est 360°.' : cas === 'parallelo' ? 'Dans un parallélogramme, les angles opposés sont égaux.' : cas.indexOf('iso') === 0 ? 'Dans un triangle isocèle, les deux angles à la base sont égaux.' : cas === 'exterieur' ? 'Un angle plat mesure 180° : commence par l\'angle en ' + noms[2] + ' du triangle.' : 'La somme des angles d\'un triangle est 180°.',
      etapes: etapes, verification: 'Vérification : on additionne tous les angles et on doit retrouver ' + (cas === 'quadri' || cas === 'trapezeRect' || cas === 'parallelo' ? '360°.' : '180°.'),
      rubrique: cas === 'quadri' || cas === 'trapezeRect' || cas === 'parallelo' ? R.quadrilatere : R.sommeTriangle, controle: { type: 'somme', cas: cas, valeur: valeur, donnees: [a, b, c, d] }
    });
  }
  /** Triangle dessiné à partir de ses angles (mesures écrites sur la figure). */
  function figureAngles(noms, an, alea, p, montrer, droit) {
    var A = [0, 0], B = [4, 0], ang = an[0] * Math.PI / 180, bng = an[1] * Math.PI / 180;
    var C = G.intersection(A, [Math.cos(ang), Math.sin(ang)], B, [4 - Math.cos(bng), Math.sin(bng)]);
    var pts = {}, rotA = p >= 2 ? alea.entier(0, 359) : 0;
    [A, B, C].forEach(function (q, i) { pts[noms[i]] = G.rot(q, rotA); });
    var arcs = [];
    if (montrer[0] && droit !== 0) arcs.push([noms[1], noms[0], noms[2], { texte: deg(an[0]) }]);
    if (montrer[1]) arcs.push([noms[2], noms[1], noms[0], { texte: deg(an[1]) }]);
    arcs.push([noms[0], noms[2], noms[1], { texte: '?' }]);
    return G.dessin({ points: pts, polygones: [noms], arcs: arcs, anglesDroits: droit === 0 ? [[noms[1], noms[0], noms[2]]] : [], titre: 'Triangle ' + noms.join('') });
  }
  function figureQuadriAngles(noms, an, alea, p, droits) {
    // quadrilatère convexe construit à partir de ses angles (côté AB horizontal, AD puis DC)
    var A = [0, 0], B = [4.5, 0];
    var dA = an[0], dB = 180 - an[1];
    var D = G.rot([2.4, 0], dA), Cpt = G.intersection(B, G.rot([5.5, 0], dB, B), D, G.rot([D[0] + 1, D[1]], dA + an[3] - 180, D));
    if (!Cpt || G.distance(Cpt, A) > 12) Cpt = [B[0] + 2 * Math.cos(dB * Math.PI / 180), B[1] + 2 * Math.sin(dB * Math.PI / 180)];
    var pts = {}, r = p >= 2 ? alea.entier(0, 359) : 0;
    [A, B, Cpt, D].forEach(function (q, i) { pts[noms[i]] = G.rot(q, r); });
    var arcs = [], ad = [];
    noms.forEach(function (nm, i) {
      var prev = noms[(i + 3) % 4], next = noms[(i + 1) % 4];
      if (droits && droits.indexOf(i) >= 0) ad.push([next, nm, prev]);
      else arcs.push([next, nm, prev, { texte: i === noms.length - 1 && !droits ? '?' : (droits && i === 2 ? '?' : deg(an[i])) }]);
    });
    return G.dessin({ points: pts, polygones: [noms], arcs: arcs, anglesDroits: ad, titre: 'Quadrilatère ' + noms.join('') });
  }
  function figureExterieur(noms, a, b, c, alea, p) {
    var A = [0, 0], B = [4, 0];
    var C = G.intersection(A, [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], B, [4 - Math.cos(b * Math.PI / 180), Math.sin(b * Math.PI / 180)]);
    var X = [C[0] + (C[0] - B[0]) * 0.6, C[1] + (C[1] - B[1]) * 0.6];
    var pts = {}; pts[noms[0]] = A; pts[noms[1]] = B; pts[noms[2]] = C; pts.X = X;
    return G.dessin({ points: pts, polygones: [noms], segments: [[noms[2], 'X']], arcs: [[noms[1], noms[0], noms[2], { texte: deg(a) }], [noms[0], noms[1], noms[2], { texte: '?' }], ['X', noms[2], noms[0], { texte: deg(180 - c) }]], titre: 'Triangle ' + noms.join('') + ' et prolongement' });
  }

  /** D5 (N2) : carré ABCD et triangle équilatéral ABE à l'intérieur ; angles à déduire. */
  function genCarreEquilateral(alea, p, ctx) {
    var noms = alea.choix(['ABCD', 'EFGH', 'KLMN', 'PQRS']).split(''), E = alea.choix(['X', 'Y', 'Z', 'T']);
    if (noms.indexOf(E) >= 0) E = 'W';
    var cherche = alea.choix(['DAE', 'ADE', 'DEC']);
    var A = noms[0], B = noms[1], C = noms[2], D = noms[3];
    var val = { DAE: 30, ADE: 75, DEC: 150 }[cherche];
    var nomAngle = { DAE: D + A + E, ADE: A + D + E, DEC: D + E + C }[cherche];
    var pts = {}; pts[A] = [0, 0]; pts[B] = [4, 0]; pts[C] = [4, 4]; pts[D] = [0, 4]; pts[E] = [2, 2 * Math.sqrt(3)];
    var figure = G.dessin({ points: pts, polygones: [[A, B, C, D]], segments: [[A, E, { marque: 1 }], [B, E, { marque: 1 }], [D, E], [C, E]], marques: [[A, B, 1]], anglesDroits: [[B, A, D]], titre: 'Carré ' + noms.join('') + ' et triangle équilatéral' });
    var etapes = [etape(1, 'ABE est équilatéral : l\'angle ' + B + A + E + ' mesure 60°. Donc ' + hm('angle ' + D + A + E + ' = 90° – 60° = 30°') + '.')];
    if (cherche !== 'DAE') etapes.push(etape(2, A + D + ' = ' + A + B + ' (côtés du carré) et ' + A + E + ' = ' + A + B + ' (côtés du triangle équilatéral) : le triangle ' + A + D + E + ' est isocèle en ' + A + '.', hm('angle ' + A + D + E + ' = (180° – 30°) : 2 = 75°')));
    if (cherche === 'DEC') etapes.push(etape(3, 'De même, l\'angle ' + B + E + C + ' mesure 75°. Autour du point ' + E + ', les angles font un tour complet.', hm('angle ' + D + E + C + ' = 360° – 60° – 75° – 75° = 150°')));
    return Q({
      type: 'probleme',
      enonce: '<p>' + noms.join('') + ' est un carré. Le point ' + E + ' est à l\'intérieur du carré, et le triangle ' + A + B + E + ' est équilatéral.</p>', figure: figure,
      consigne: 'Quelle est la mesure de l\'angle ' + nomAngle + ' ? Écris seulement le nombre.',
      reponse: { type: 'nombre', valeur: val }, suffixe: '°',
      pieges: cherche === 'DAE' ? [{ valeur: 60, message: 'L\'angle de 60° est ' + B + A + E + ', dans le triangle. L\'angle ' + nomAngle + ' est ce qui reste de l\'angle droit en ' + A + '.' }]
        : cherche === 'ADE' ? [{ valeur: 30, message: '30°, c\'est l\'angle ' + D + A + E + '. Le triangle ' + A + D + E + ' est isocèle en ' + A + ' : calcule ses angles à la base.' }, { valeur: 60, message: 'Le triangle ' + A + D + E + ' n\'est pas équilatéral : seuls ' + A + D + ' et ' + A + E + ' sont égaux.' }, { valeur: 150, message: 'Il faut encore partager ce reste entre les deux angles à la base : divise par 2.' }]
          : [{ valeur: 90, message: 'Les angles autour du point ' + E + ' font 360° : 60° + 75° + 75° + l\'angle cherché.' }, { valeur: 120, message: 'Les angles ' + A + E + D + ' et ' + B + E + C + ' mesurent 75°, pas 60°.' }],
      indice: 'Commence par l\'angle ' + D + A + E + ', puis cherche un triangle isocèle.',
      etapes: etapes, verification: cherche === 'ADE' ? 'Vérification : 30° + 75° + 75° = 180°.' : cherche === 'DEC' ? 'Vérification : dans le triangle ' + D + E + C + ', les angles en ' + D + ' et ' + C + ' valent 90° – 75° = 15° ; 150° + 15° + 15° = 180°.' : '',
      rubrique: R.sommeTriangle, controle: { type: 'carreEquilateral', cherche: cherche, valeur: val }
    });
  }

  /* =====================================================================
   * 9e – Droites remarquables d'un triangle
   * (N1 : hauteur, médiatrice, bissectrice, cercles inscrit et circonscrit ;
   *  N2 en plus : médiane, centre de gravité, orthocentre)
   * ===================================================================== */
  /* Noms de triangles sans M ni H, lettres réservées au milieu et au pied de la hauteur. */
  var SANS_MH = ['ABC', 'DEF', 'PQR', 'RST', 'XYZ', 'EFG', 'IJK'];
  var DROITES = {
    hauteur: { nom: 'une hauteur', def: 'passe par un sommet et est perpendiculaire au côté opposé', r: R.hauteurs },
    mediatrice: { nom: 'une médiatrice', def: 'est perpendiculaire à un côté et le coupe en son milieu', r: R.circonscrit },
    bissectrice: { nom: 'une bissectrice', def: 'partage un angle en deux angles de même mesure', r: R.inscrit },
    mediane: { nom: 'une médiane', def: 'passe par un sommet et par le milieu du côté opposé', r: R.medianes }
  };
  function genDroiteRemarquable(alea, p, ctx) {
    var types = n2(ctx) ? ['hauteur', 'mediatrice', 'bissectrice', 'mediane'] : ['hauteur', 'mediatrice', 'bissectrice'];
    var type = alea.choix(types);
    var obtus = p >= 3 && type === 'hauteur' && alea.suivant() < 0.6;
    var f = Fo.triangle(obtus ? 'obtus' : 'quelconque', alea, { tourner: p >= 2, noms: alea.choix(SANS_MH) });
    var nm = f.noms, P = f.points, A = nm[0], B = nm[1], C = nm[2];
    // la droite part du sommet C (hauteur, bissectrice, médiane) ou porte sur le côté AB (médiatrice)
    var sommet = C, extra = { points: copie(P), droites: [], segments: f.codage.segments.slice(), anglesDroits: [], arcs: [], marques: [], etiquettes: nm.slice(), titre: 'Triangle ' + f.nom + ' et une droite' };
    if (obtus) { sommet = B; } // hauteur issue de B, qui tombe hors du côté AC… (A est obtus)
    var H;
    if (type === 'hauteur') {
      var s1 = obtus ? A : A, s2 = obtus ? C : B, from = obtus ? B : C;
      if (obtus) { s1 = C; s2 = A; from = B; } // côté CA prolongé au-delà de A (angle obtus en A)
      H = G.pied(P[from], P[s1], P[s2]); extra.points.H = H; extra.etiquettes.push('H');
      extra.droites.push([from, 'H', { classe: 'fig-accent' }]);
      extra.anglesDroits.push([s1, 'H', from]);
      if (obtus) extra.segments.push([s2, 'H', { pointille: true }]);
      sommet = from;
    } else if (type === 'mediatrice') {
      var M = G.milieu(P[A], P[B]); extra.points.M = M; extra.points._n = G.rot(P[B], 90, M);
      extra.droites.push(['M', '_n', { classe: 'fig-accent' }]); extra.anglesDroits.push([B, 'M', '_n']);
      extra.segments = extra.segments.filter(function (s) { return !(s[0] === A && s[1] === B); });
      extra.segments.push([A, 'M', { marque: 2 }], ['M', B, { marque: 2 }]); extra.etiquettes.push('M');
    } else if (type === 'bissectrice') {
      var u = [P[A][0] - P[C][0], P[A][1] - P[C][1]], v = [P[B][0] - P[C][0], P[B][1] - P[C][1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1]);
      extra.points._d = [P[C][0] + u[0] / lu + v[0] / lv, P[C][1] + u[1] / lu + v[1] / lv];
      extra.droites.push([C, '_d', { classe: 'fig-accent' }]);
      extra.arcs.push([A, C, '_d', { rayon: 30, trait: 1 }], ['_d', C, B, { rayon: 30, trait: 1 }]);
    } else {
      var Mm = G.milieu(P[A], P[B]); extra.points.M = Mm; extra.etiquettes.push('M');
      extra.droites.push([C, 'M', { classe: 'fig-accent' }]);
      extra.segments = extra.segments.filter(function (s) { return !(s[0] === A && s[1] === B); });
      extra.segments.push([A, 'M', { marque: 2 }], ['M', B, { marque: 2 }]);
    }
    extra.segments = extra.segments.map(function (s) { return [s[0], s[1], { pointille: s[2] && s[2].pointille }]; }).concat(type === 'mediatrice' || type === 'mediane' ? [[A, 'M', { marque: 2 }], ['M', B, { marque: 2 }]] : []);
    var figure = G.dessin(extra);
    var autres = types.filter(function (t) { return t !== type; }).map(function (t) {
      var raison = {
        hauteur: type === 'mediatrice' ? 'Une hauteur passe par un sommet ; cette droite ne passe par aucun sommet.' : 'Une hauteur est perpendiculaire au côté opposé : aucun angle droit n\'est codé ici.',
        mediatrice: type === 'hauteur' ? 'Une médiatrice coupe le côté en son milieu ; ici, rien n\'indique que H est le milieu.' : 'Une médiatrice est perpendiculaire à un côté : aucun angle droit n\'est codé ici.',
        bissectrice: 'Une bissectrice partage un angle en deux angles de même mesure : aucun angle n\'est codé ainsi ici.',
        mediane: type === 'mediatrice' ? 'Une médiane passe par un sommet ; cette droite ne passe par aucun sommet.' : type === 'hauteur' ? 'Une médiane passe par le milieu du côté opposé : ici, rien n\'indique un milieu.' : 'Une médiane passe par le milieu du côté opposé : aucun milieu n\'est codé ici.'
      }[t];
      return { h: O.maj(DROITES[t].nom), message: raison };
    });
    var sur = type === 'mediatrice' ? 'du côté ' + A + B : type === 'hauteur' ? 'issue de ' + sommet : type === 'bissectrice' ? 'de l\'angle en ' + C : 'issue de ' + C;
    return Q({
      type: 'directe', enonce: '<p>Une droite est tracée en couleur dans le triangle ' + f.nom + '.' + (obtus ? ' Le côté ' + nm[2] + nm[0] + ' est prolongé en pointillé.' : '') + '</p>', figure: figure,
      consigne: 'Comment s\'appelle cette droite ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: O.maj(DROITES[type].nom) }, autres),
      indice: 'Regarde ce qui est codé : un angle droit, des segments de même longueur, des angles de même mesure ? Et la droite passe-t-elle par un sommet ?',
      etapes: [etape(1, 'Codage : ' + { hauteur: 'la droite passe par ' + sommet + ' et fait un angle droit avec le côté opposé' + (obtus ? ' (prolongé : la hauteur est à l\'extérieur du triangle)' : ''), mediatrice: 'la droite coupe ' + A + B + ' en son milieu M, à angle droit, sans passer par un sommet', bissectrice: 'la droite partage l\'angle en ' + C + ' en deux angles de même mesure', mediane: 'la droite passe par ' + C + ' et par M, milieu du côté ' + A + B }[type] + '.'),
        etape(2, 'Une droite qui ' + DROITES[type].def + ' est ' + DROITES[type].nom + '. C\'est ' + DROITES[type].nom + ' ' + sur + '.')],
      rubrique: DROITES[type].r, controle: { type: 'droiteRemarquable', droite: type, obtus: obtus }
    });
  }

  /** Points de concours et centres (D2+). */
  function genCentres(alea, p, ctx) {
    var cas = [
      { q: 'Le centre du cercle circonscrit à un triangle est le point d\'intersection des…', bonne: 'médiatrices', r: R.circonscrit, pourquoi: 'Chaque point de la médiatrice d\'un côté est à égale distance des deux sommets de ce côté. Le point commun aux trois médiatrices est à égale distance des trois sommets : c\'est le centre du cercle qui passe par les trois sommets.' },
      { q: 'Le centre du cercle inscrit dans un triangle est le point d\'intersection des…', bonne: 'bissectrices', r: R.inscrit, pourquoi: 'Chaque point de la bissectrice d\'un angle est à égale distance des deux côtés de l\'angle. Le point commun aux trois bissectrices est à égale distance des trois côtés : c\'est le centre du cercle qui touche les trois côtés.' }
    ];
    if (n2(ctx)) cas.push(
      { q: 'L\'orthocentre d\'un triangle est le point d\'intersection des…', bonne: 'hauteurs', r: R.hauteurs, pourquoi: 'Par définition, l\'orthocentre est le point commun aux trois hauteurs.' },
      { q: 'Le centre de gravité d\'un triangle est le point d\'intersection des…', bonne: 'médianes', r: R.medianes, pourquoi: 'Par définition, le centre de gravité est le point commun aux trois médianes.' });
    var d = alea.choix(cas);
    var tous = n2(ctx) ? ['médiatrices', 'bissectrices', 'hauteurs', 'médianes'] : ['médiatrices', 'bissectrices', 'hauteurs'];
    var msg = { médiatrices: 'Les médiatrices se coupent au centre du cercle circonscrit (qui passe par les trois sommets).', bissectrices: 'Les bissectrices se coupent au centre du cercle inscrit (qui touche les trois côtés).', hauteurs: n2(ctx) ? 'Les hauteurs se coupent en un point appelé orthocentre.' : 'Les hauteurs se coupent en un même point, mais ce n\'est le centre d\'aucun de ces deux cercles.', médianes: 'Les médianes se coupent au centre de gravité.' };
    return Q({
      type: 'directe', enonce: '<p class="affirmation">' + d.q + '</p>', consigne: 'Complète la phrase.', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: 'trois ' + d.bonne }, tous.filter(function (t) { return t !== d.bonne; }).map(function (t) { return { h: 'trois ' + t, message: msg[t] }; })),
      indice: d.bonne === 'médiatrices' || d.bonne === 'bissectrices' ? 'Le centre du cercle doit être à égale distance des ' + (d.bonne === 'médiatrices' ? 'trois sommets' : 'trois côtés') + '.' : 'Le nom du point rappelle la droite : ortho = droit (angle droit) ; gravité = équilibre au milieu.',
      etapes: [etape(1, d.pourquoi)], rubrique: d.r, controle: { type: 'centres', bonne: d.bonne }
    });
  }

  var VF_DROITES_T = [
    { p: 3, a: 'Une hauteur d\'un triangle est toujours à l\'intérieur du triangle.', vrai: false, raison: 'dans un triangle qui a un angle obtus, deux hauteurs sont à l\'extérieur.', autre: 'une hauteur ne passe jamais par un sommet.', pourquoiAutre: 'une hauteur passe toujours par un sommet.', contre: 'elle part d\'un sommet, donc elle traverse le triangle.', pourquoiContre: 'si l\'angle est obtus, le pied de la hauteur tombe sur le prolongement du côté opposé, hors du triangle.', fausseRaison: 'une hauteur est toujours à l\'extérieur.', pourquoiFausse: 'dans un triangle équilatéral, les trois hauteurs sont à l\'intérieur.', r: R.hauteurs },
    { p: 3, a: 'La médiatrice d\'un côté d\'un triangle passe toujours par le sommet opposé.', vrai: false, raison: 'elle passe par le milieu du côté, à angle droit, mais en général pas par le sommet opposé.', autre: 'la médiatrice ne coupe pas le côté.', pourquoiAutre: 'elle coupe le côté en son milieu.', contre: 'elle passe par le milieu du côté, donc par le sommet opposé.', pourquoiContre: 'elle passe par le milieu du côté, mais en général pas par le sommet opposé : seulement si le triangle est isocèle en ce sommet.', fausseRaison: 'elle est parallèle au côté.', pourquoiFausse: 'elle est perpendiculaire au côté.', r: R.mediatrice },
    { p: 4, a: 'Le centre du cercle circonscrit à un triangle est toujours à l\'intérieur du triangle.', vrai: false, raison: 'si le triangle a un angle obtus, les médiatrices se coupent à l\'extérieur du triangle.', autre: 'un triangle n\'a pas de cercle circonscrit.', pourquoiAutre: 'tout triangle a un cercle circonscrit.', contre: 'le cercle passe par les trois sommets, donc son centre est dans le triangle.', pourquoiContre: 'l\'aide-mémoire précise : les médiatrices se coupent à l\'extérieur du triangle lorsqu\'un des angles est obtus.', fausseRaison: 'il est toujours sur un côté.', pourquoiFausse: 'il n\'est sur un côté que dans un cas particulier.', r: R.circonscrit },
    { p: 4, a: 'Chaque point de la bissectrice d\'un angle est à la même distance des deux côtés de l\'angle.', vrai: true, raison: 'c\'est une propriété de la bissectrice (aide-mémoire).', autre: 'la bissectrice est perpendiculaire aux côtés.', pourquoiAutre: 'la bissectrice partage l\'angle en deux ; elle n\'est pas perpendiculaire aux côtés.', contre: 'seul le sommet de l\'angle est à égale distance des côtés.', pourquoiContre: 'tous les points de la bissectrice sont à égale distance des côtés : c\'est pour cela que le centre du cercle inscrit est sur les bissectrices.', fausseRaison: 'ce sont les points de la médiatrice qui ont cette propriété.', pourquoiFausse: 'les points de la médiatrice d\'un segment sont à égale distance des extrémités du segment, pas des côtés d\'un angle.', r: R.bissectrice }
  ];
  var VF_DROITES_T_N2 = [
    { p: 4, a: 'Dans un triangle isocèle, la hauteur issue du sommet principal est aussi une médiane.', vrai: true, raison: 'c\'est l\'axe de symétrie : il passe par le sommet et par le milieu de la base, à angle droit.', autre: 'dans tout triangle, les hauteurs sont des médianes.', pourquoiAutre: 'dans un triangle quelconque, le pied de la hauteur n\'est pas le milieu du côté.', contre: 'une hauteur et une médiane ne sont jamais confondues.', pourquoiContre: 'dans un triangle isocèle, l\'axe de symétrie est à la fois hauteur, médiane, médiatrice et bissectrice.', fausseRaison: 'un triangle isocèle n\'a pas de médiane.', pourquoiFausse: 'tout triangle a trois médianes.', r: R.medianes },
    { p: 5, a: 'Dans un triangle rectangle, l\'orthocentre est le sommet de l\'angle droit.', vrai: true, raison: 'les deux côtés de l\'angle droit sont des hauteurs : elles se coupent au sommet de l\'angle droit.', autre: 'l\'orthocentre est toujours le milieu de l\'hypoténuse.', pourquoiAutre: 'c\'est le point de concours des hauteurs, pas des médiatrices.', contre: 'l\'orthocentre est toujours à l\'intérieur du triangle.', pourquoiContre: 'dans un triangle rectangle, il est sur un sommet ; dans un triangle obtus, il est à l\'extérieur.', fausseRaison: 'un triangle rectangle n\'a pas de hauteur.', pourquoiFausse: 'tout triangle a trois hauteurs.', r: R.hauteurs }
  ];

  /** « Repère l'erreur » (D5, N2) : une droite mal nommée par un élève fictif. */
  function genErreurDroite(alea, p, ctx) {
    var nom = alea.choix(O.PRENOMS), cas = alea.choix(['mediatriceMediane', 'medianeHauteur', 'hauteurMediatrice']);
    var f = Fo.triangle('quelconque', alea, { tourner: true, noms: alea.choix(SANS_MH) }), nm = f.noms, P = f.points, A = nm[0], B = nm[1], C = nm[2];
    var def = { points: copie(P), polygones: [nm], droites: [], anglesDroits: [], segments: [], etiquettes: nm.slice(), titre: 'Triangle ' + f.nom };
    var affirmation, erreur, bonne;
    if (cas === 'mediatriceMediane') {
      var M = G.milieu(P[A], P[B]); def.points.M = M; def.points._n = G.rot(P[B], 90, M); def.etiquettes.push('M');
      def.droites.push(['M', '_n', { classe: 'fig-accent' }]); def.anglesDroits.push([B, 'M', '_n']); def.segments.push([A, 'M', { marque: 1 }], ['M', B, { marque: 1 }]);
      affirmation = 'La droite en couleur est la médiane issue de ' + C + ', car elle passe par le milieu de ' + A + B + '.';
      erreur = 'Elle ne passe pas par le sommet ' + C + ' : c\'est la médiatrice du côté ' + A + B + '.'; bonne = 'la médiatrice du côté ' + A + B;
    } else if (cas === 'medianeHauteur') {
      var M2 = G.milieu(P[A], P[B]); def.points.M = M2; def.etiquettes.push('M');
      def.droites.push([C, 'M', { classe: 'fig-accent' }]); def.segments.push([A, 'M', { marque: 1 }], ['M', B, { marque: 1 }]);
      affirmation = 'La droite en couleur est la hauteur issue de ' + C + ', car elle part du sommet ' + C + '.';
      erreur = 'Aucun angle droit n\'est codé ; elle passe par le milieu M de ' + A + B + ' : c\'est la médiane issue de ' + C + '.'; bonne = 'la médiane issue de ' + C;
    } else {
      var H = G.pied(P[C], P[A], P[B]); def.points.H = H; def.etiquettes.push('H');
      def.droites.push([C, 'H', { classe: 'fig-accent' }]); def.anglesDroits.push([B, 'H', C]);
      affirmation = 'La droite en couleur est la médiatrice de ' + A + B + ', car elle est perpendiculaire à ' + A + B + '.';
      erreur = 'Rien n\'indique que H est le milieu de ' + A + B + ', et la droite passe par le sommet ' + C + ' : c\'est la hauteur issue de ' + C + '.'; bonne = 'la hauteur issue de ' + C;
    }
    return Q({
      type: 'erreur', enonce: '<p>' + nom + ' affirme : « ' + affirmation + ' »</p>', figure: G.dessin(def),
      consigne: 'Cette affirmation est-elle juste ?',
      reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: 'Non. ' + erreur }, [
        { h: 'Oui, sa justification suffit.', message: 'La justification ne regarde qu\'une propriété. ' + erreur },
        { h: 'Non : c\'est une bissectrice.', message: 'Aucun angle n\'est partagé en deux angles codés de même mesure.' },
        { h: 'Non : cette droite n\'a pas de nom particulier.', message: 'Elle en a un : c\'est ' + bonne + '.' }
      ]),
      indice: 'Vérifie les deux conditions de la définition : passe-t-elle par un sommet ? par un milieu ? fait-elle un angle droit ?',
      etapes: [etape(1, 'La justification de ' + nom + ' ne vérifie qu\'une partie de la définition.'), etape(2, erreur)],
      rubrique: cas === 'hauteurMediatrice' ? R.hauteurs : cas === 'mediatriceMediane' ? R.mediatrice : R.medianes, controle: { type: 'erreurDroite', cas: cas }
    });
  }

  /* =====================================================================
   * 9e N2 – Lieux géométriques, distance d'un point à une droite
   * ===================================================================== */
  var LIEUX = [
    { d: 'les points situés à 3 cm du point A', bonne: 'le cercle de centre A et de rayon 3 cm', r: R.cercle, autres: [['le disque de centre A et de rayon 3 cm', 'Le disque contient aussi les points à moins de 3 cm de A. On cherche les points à exactement 3 cm.'], ['la médiatrice d\'un segment de 3 cm', 'La médiatrice donne les points à égale distance de deux points.'], ['une droite à 3 cm de A', 'Sur une droite, les points ne sont pas tous à la même distance de A.']] },
    { d: 'les points situés à égale distance des points A et B', bonne: 'la médiatrice du segment AB', r: R.mediatrice, autres: [['le milieu du segment AB', 'Le milieu convient, mais il n\'est pas le seul : tous les points de la médiatrice conviennent.'], ['la droite AB', 'Sur la droite AB, seul le milieu est à égale distance de A et de B.'], ['le cercle de diamètre AB', 'Un point du cercle peut être bien plus près de A que de B.']] },
    { d: 'les points situés à 2 cm de la droite d', bonne: 'deux droites parallèles à d, à 2 cm de part et d\'autre de d', r: R.distanceParalleles, autres: [['une droite parallèle à d, à 2 cm de d', 'Il y a aussi des points à 2 cm de l\'autre côté de d.'], ['une droite perpendiculaire à d', 'Sur une perpendiculaire, les points s\'éloignent de d.'], ['un cercle de rayon 2 cm', 'Un cercle donne les points à 2 cm d\'un point, pas d\'une droite.']] },
    { d: 'les points situés à égale distance des deux côtés de l\'angle xOy', bonne: 'la bissectrice de l\'angle xOy', r: R.bissectrice, autres: [['la médiatrice de l\'angle xOy', 'Une médiatrice se trace pour un segment, pas pour un angle.'], ['le cercle de centre O', 'Sur ce cercle, un point peut être bien plus près d\'un côté que de l\'autre.'], ['la hauteur issue de O', 'On parle de hauteur dans un triangle ; ici, on cherche ce qui partage l\'angle en deux.']] },
    { d: 'les points situés à égale distance de deux droites parallèles d et e', bonne: 'la droite parallèle à d et à e, située au milieu entre elles', r: R.distanceParalleles, autres: [['deux droites parallèles à d et e', 'Une seule droite est exactement au milieu.'], ['la perpendiculaire commune à d et e', 'Sur cette perpendiculaire, seul un point est au milieu.'], ['la bissectrice des droites d et e', 'Des droites parallèles ne forment pas d\'angle.']] }
  ];
  function genLieu(alea, p, ctx) {
    var d = alea.choix(LIEUX);
    return Q({
      type: 'directe', enonce: '<p>On cherche ' + d.d + '.</p>', consigne: 'Quel est ce lieu géométrique ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: O.maj(d.bonne) }, d.autres.map(function (a) { return { h: O.maj(a[0]), message: a[1] }; })),
      indice: 'Place plusieurs points qui conviennent sur un croquis : quelle figure forment-ils ?',
      etapes: [etape(1, 'L\'ensemble de ' + d.d + ' est ' + d.bonne + '.')], rubrique: d.r, controle: { type: 'lieu', bonne: d.bonne }
    });
  }
  /** D5 (N2) : nombre de points qui vérifient deux conditions (intersection de deux lieux). */
  function genDeuxLieux(alea, p, ctx) {
    var cas = alea.choix(['cercleMediatrice', 'deuxCercles', 'cercleParalleles']), ab, r, nb, enonce, etapes, pieges;
    if (cas === 'cercleMediatrice') {
      ab = 2 * alea.entier(3, 6); r = alea.choix([ab / 2 - alea.entier(1, 2), ab / 2, ab / 2 + alea.entier(1, 3)]);
      nb = r > ab / 2 ? 2 : r === ab / 2 ? 1 : 0;
      enonce = '<p>Le segment AB mesure ' + ab + NB + 'cm. Combien de points sont à la fois à ' + r + NB + 'cm de A et à égale distance de A et de B ?</p>';
      etapes = [etape(1, 'Les points à égale distance de A et de B forment la médiatrice de AB ; elle passe par le milieu de AB, à ' + (ab / 2) + NB + 'cm de A.'),
        etape(2, 'Les points à ' + r + NB + 'cm de A forment le cercle de centre A et de rayon ' + r + NB + 'cm.'),
        etape(3, r > ab / 2 ? 'Le rayon (' + r + ' cm) est plus grand que ' + (ab / 2) + ' cm : le cercle coupe la médiatrice en 2 points.' : r === ab / 2 ? 'Le rayon vaut exactement ' + (ab / 2) + ' cm : le cercle touche la médiatrice en un seul point, le milieu de AB.' : 'Le rayon (' + r + ' cm) est plus petit que ' + (ab / 2) + ' cm : le cercle n\'atteint pas la médiatrice. Aucun point ne convient.')];
    } else if (cas === 'deuxCercles') {
      r = alea.entier(2, 5); ab = alea.choix([2 * r - alea.entier(1, 2), 2 * r, 2 * r + alea.entier(1, 2)]);
      nb = ab < 2 * r ? 2 : ab === 2 * r ? 1 : 0;
      enonce = '<p>Le segment AB mesure ' + ab + NB + 'cm. Combien de points sont à la fois à ' + r + NB + 'cm de A et à ' + r + NB + 'cm de B ?</p>';
      etapes = [etape(1, 'Ces points sont sur le cercle de centre A et sur le cercle de centre B, tous deux de rayon ' + r + NB + 'cm.'),
        etape(2, 'Deux rayons mis bout à bout font ' + (2 * r) + NB + 'cm. ' + (ab < 2 * r ? 'C\'est plus que AB : les cercles se coupent en 2 points.' : ab === 2 * r ? 'C\'est exactement AB : les cercles se touchent en un seul point, le milieu de AB.' : 'C\'est moins que AB : les cercles ne se rencontrent pas. Aucun point ne convient.'))];
    } else {
      var dist = alea.entier(2, 4); r = alea.choix([dist - 1, dist, dist + alea.entier(1, 2)]);
      nb = r > dist ? 4 : r === dist ? 2 : 0;
      enonce = '<p>Le point A est sur la droite d. Combien de points sont à la fois à ' + dist + NB + 'cm de la droite d et à ' + r + NB + 'cm de A ?</p>';
      etapes = [etape(1, 'Les points à ' + dist + NB + 'cm de d forment deux droites parallèles à d, une de chaque côté.'),
        etape(2, 'Les points à ' + r + NB + 'cm de A forment un cercle de centre A, qui est sur d.'),
        etape(3, r > dist ? 'Le rayon est plus grand que ' + dist + ' cm : le cercle coupe chacune des deux parallèles en 2 points, soit 4 points.' : r === dist ? 'Le rayon vaut exactement ' + dist + ' cm : le cercle touche chaque parallèle en un point, soit 2 points.' : 'Le rayon est plus petit que ' + dist + ' cm : le cercle n\'atteint pas les parallèles. Aucun point ne convient.')];
    }
    pieges = [{ valeur: nb === 2 ? 1 : 2, message: cas === 'cercleParalleles' ? 'N\'oublie pas qu\'il y a deux parallèles, une de chaque côté de d.' : 'Fais un croquis à l\'échelle : compare le rayon avec la distance utile.' }];
    if (cas === 'cercleParalleles' && nb === 4) pieges.push({ valeur: 2, message: 'Le cercle coupe CHACUNE des deux parallèles en deux points.' });
    if (nb === 0) pieges.push({ valeur: 1, message: 'Compare bien les longueurs : le cercle n\'atteint même pas l\'autre lieu.' });
    return Q({
      type: 'probleme', enonce: enonce, consigne: 'Écris le nombre de points (0 s\'il n\'y en a aucun).',
      reponse: { type: 'nombre', valeur: nb }, pieges: pieges,
      indice: 'Chaque condition donne un lieu géométrique. Trace les deux lieux sur un croquis et compte leurs points communs.',
      etapes: etapes, rubrique: cas === 'cercleMediatrice' ? R.mediatrice : cas === 'deuxCercles' ? R.cercle : R.distanceParalleles,
      controle: { type: 'deuxLieux', cas: cas, ab: ab, r: r, dist: dist, nb: nb }
    });
  }
  function genDistance(alea, p, ctx) {
    var pts = { A: [1.2, 2.4], _1: [-2, 0], _2: [4.5, 0], H: [1.2, 0], K: [3.4, 0], L: [-0.8, 0] };
    var def = { points: pts, droites: [['_1', '_2', { nom: 'd' }]], segments: [['A', 'H', { classe: 'fig-accent' }], ['A', 'K'], ['A', 'L']], anglesDroits: [['_2', 'H', 'A']], visibles: ['A', 'H', 'K', 'L'], etiquettes: ['A', 'H', 'K', 'L'], titre: 'Point A et droite d' };
    return Q({
      type: 'directe', enonce: '<p>Le point A n\'est pas sur la droite d. Les points H, K et L sont sur d.</p>', figure: G.dessin(def),
      consigne: 'Quelle longueur est la distance du point A à la droite d ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: 'La longueur AH' }, [
        { h: 'La longueur AK', message: 'AK n\'est pas perpendiculaire à d : ce n\'est pas le plus court chemin.' },
        { h: 'La longueur AL', message: 'AL n\'est pas perpendiculaire à d : ce n\'est pas le plus court chemin.' },
        { h: 'La plus grande des trois longueurs', message: 'La distance est le plus COURT chemin de A à la droite.' }]),
      indice: 'La distance d\'un point à une droite est le plus court chemin : il se mesure sur la perpendiculaire.',
      etapes: [etape(1, 'Le segment AH est perpendiculaire à d (angle droit codé en H) : c\'est le plus court chemin de A à d. La distance de A à d est AH.')],
      rubrique: R.distancePointDroite, controle: { type: 'distance' }
    });
  }

  /* =====================================================================
   * 9e – Programme de construction : ordre des étapes, étape fausse,
   * figure obtenue (N2 : reporter un angle au compas)
   * ===================================================================== */
  /** Trois longueurs qui forment un vrai triangle (inégalité triangulaire stricte). */
  function triangleValide(c) { return c[0] < c[1] + c[2] && c[1] < c[0] + c[2] && c[2] < c[0] + c[1]; }
  /** Mélange des étapes, jamais déjà dans le bon ordre. */
  function melangerEtapes(alea, n) { var a; do { a = alea.melanger(Array.apply(null, Array(n)).map(function (x, i) { return i; })); } while (a.every(function (x, i) { return x === i; })); return a; }
  function genOrdreTriangle(alea, p, ctx) {
    var c; do { c = [alea.entier(4, 8), alea.entier(3, 7), alea.entier(3, 7)]; } while (!triangleValide(c) || c[1] === c[2]);
    var nm = alea.choix(['ABC', 'DEF', 'KLM', 'RST']).split(''), A = nm[0], B = nm[1], C = nm[2];
    var etapesT = [
      'Tracer le segment ' + A + B + ' de ' + c[0] + NB + 'cm.',
      'Tracer un arc de cercle de centre ' + A + ' et de rayon ' + c[2] + NB + 'cm.',
      'Tracer un arc de cercle de centre ' + B + ' et de rayon ' + c[1] + NB + 'cm.',
      'Nommer ' + C + ' un point d\'intersection des deux arcs.',
      'Tracer les segments ' + A + C + ' et ' + B + C + '.'
    ];
    var affiche;
    do { affiche = melangerEtapes(alea, 5); } while (affiche[0] === 0 && affiche[1] === 2 && affiche[2] === 1 && affiche[3] === 3);
    var ordre = [0, 1, 2, 3, 4].map(function (k) { return affiche.indexOf(k); });
    var eq = [ordre.slice()]; var t = eq[0][1]; eq[0][1] = eq[0][2]; eq[0][2] = t;
    var msgs = {}; msgs[affiche.indexOf(3)] = 'on ne peut nommer ' + C + ' qu\'une fois les deux arcs tracés.'; msgs[affiche.indexOf(4)] = 'on trace les côtés ' + A + C + ' et ' + B + C + ' quand le point ' + C + ' est placé.';
    msgs[affiche.indexOf(1)] = 'les arcs de centre ' + A + ' et ' + B + ' se tracent quand le segment ' + A + B + ' existe.'; msgs[affiche.indexOf(2)] = msgs[affiche.indexOf(1)];
    msgs[affiche.indexOf(0)] = 'on commence par le segment ' + A + B + ', qui porte les centres des deux arcs.';
    return Q({
      type: 'ordre', enonce: '<p>On veut construire le triangle ' + nm.join('') + ' tel que ' + A + B + ' = ' + c[0] + NB + 'cm, ' + B + C + ' = ' + c[1] + NB + 'cm et ' + A + C + ' = ' + c[2] + NB + 'cm, à la règle et au compas.</p>',
      consigne: 'Remets les étapes de construction dans l\'ordre.', reponse: { type: 'ordre', ordre: ordre, equivalents: eq, messages: msgs },
      etapesOrdre: affiche.map(function (k) { return O.echapper(etapesT[k]); }),
      indice: 'Fais un croquis : que faut-il déjà avoir tracé pour pouvoir placer le point ' + C + ' ?',
      etapes: [etape(1, 'On trace d\'abord le côté ' + A + B + ' : ses extrémités servent de centres.'), etape(2, 'Le point ' + C + ' est à ' + c[2] + ' cm de ' + A + ' et à ' + c[1] + ' cm de ' + B + ' : il est sur les deux arcs (l\'ordre des deux arcs n\'a pas d\'importance).'), etape(3, 'On nomme ' + C + ', puis on trace les deux autres côtés.')],
      rubrique: R.triangle, controle: { type: 'ordre', modele: 'triangle', c: c, noms: nm.join(''), empreintes: [nm.join('') + '|' + c[0] + '|' + c[1]] }
    });
  }
  function genOrdreReport(alea, p, ctx) {
    var etapesT = [
      'Tracer un arc de cercle de centre O ; il coupe le côté Ox en A et le côté Oy en B.',
      'Avec le même écartement, tracer un arc de cercle de centre Oʹ ; il coupe la demi-droite Oʹxʹ en Aʹ.',
      'Prendre avec le compas l\'écartement AB.',
      'Tracer un arc de cercle de centre Aʹ et de rayon AB ; il coupe le premier arc en Bʹ.',
      'Tracer la demi-droite OʹBʹ.'
    ];
    var affiche = melangerEtapes(alea, 5);
    var ordre = [0, 1, 2, 3, 4].map(function (k) { return affiche.indexOf(k); });
    var msgs = {}; msgs[affiche.indexOf(0)] = 'tout commence par l\'arc de centre O, qui donne A et B.'; msgs[affiche.indexOf(1)] = 'on reporte d\'abord le rayon du premier arc autour de Oʹ.';
    msgs[affiche.indexOf(2)] = 'on prend l\'écartement AB une fois les points A et B obtenus.'; msgs[affiche.indexOf(3)] = 'le point Bʹ s\'obtient en reportant AB depuis Aʹ, sur l\'arc de centre Oʹ.'; msgs[affiche.indexOf(4)] = 'la demi-droite OʹBʹ se trace en dernier, quand Bʹ est placé.';
    return Q({
      type: 'ordre', enonce: '<p>On veut reporter l\'angle xOy sur la demi-droite Oʹxʹ, avec une règle non graduée et un compas seulement (sans rapporteur).</p>',
      consigne: 'Remets les étapes dans l\'ordre.', reponse: { type: 'ordre', ordre: ordre, messages: msgs },
      etapesOrdre: affiche.map(function (k) { return O.echapper(etapesT[k]); }),
      indice: 'On reporte deux longueurs : d\'abord le rayon d\'un arc, puis l\'écartement entre les deux points de cet arc.',
      etapes: [etape(1, 'L\'arc de centre O donne deux points, A et B, sur les côtés de l\'angle.'), etape(2, 'On reproduit le même arc autour de Oʹ, puis on y reporte l\'écartement AB depuis Aʹ : on obtient Bʹ.'), etape(3, 'L\'angle xʹOʹBʹ a la même mesure que l\'angle xOy.')],
      rubrique: R.angle, controle: { type: 'ordre', modele: 'report' }
    });
  }
  function genEtapeFausse(alea, p, ctx) {
    var c; do { c = [alea.entier(5, 8), alea.entier(3, 6), alea.entier(3, 6)]; } while (!triangleValide(c) || c[1] === c[2] || c[0] === c[1] || c[0] === c[2]);
    var nm = alea.choix(['ABC', 'DEF', 'KLM', 'RST']).split(''), A = nm[0], B = nm[1], C = nm[2];
    var lignes = [
      'Tracer le segment ' + A + B + ' de ' + c[0] + NB + 'cm.',
      'Tracer un arc de cercle de centre ' + A + ' et de rayon ' + c[2] + NB + 'cm.',
      'Tracer un arc de cercle de centre ' + B + ' et de rayon ' + c[1] + NB + 'cm.',
      'Nommer ' + C + ' un point d\'intersection des deux arcs, puis tracer ' + A + C + ' et ' + B + C + '.'
    ];
    var faute = alea.entier(0, 3), corrige = lignes[faute], explication;
    if (faute === 0) { lignes[0] = 'Tracer le segment ' + A + B + ' de ' + c[1] + NB + 'cm.'; explication = 'Le segment ' + A + B + ' doit mesurer ' + c[0] + ' cm, pas ' + c[1] + ' cm.'; }
    else if (faute === 1) { lignes[1] = 'Tracer un arc de cercle de centre ' + A + ' et de rayon ' + c[1] + NB + 'cm.'; explication = 'Le point ' + C + ' est à ' + c[2] + ' cm de ' + A + ' (' + A + C + ' = ' + c[2] + ' cm) : le rayon de l\'arc de centre ' + A + ' doit être ' + c[2] + ' cm.'; }
    else if (faute === 2) { lignes[2] = 'Tracer un arc de cercle de centre ' + A + ' et de rayon ' + c[1] + NB + 'cm.'; explication = 'Le deuxième arc doit avoir pour centre ' + B + ' : c\'est la distance ' + B + C + ' qui vaut ' + c[1] + ' cm.'; }
    else { lignes[3] = 'Nommer ' + C + ' le milieu du segment ' + A + B + ', puis tracer ' + A + C + ' et ' + B + C + '.'; explication = 'Le point ' + C + ' n\'est pas sur ' + A + B + ' : c\'est un point d\'intersection des deux arcs.'; }
    return Q({
      type: 'erreur', enonce: '<p>Voici un programme pour construire le triangle ' + nm.join('') + ' tel que ' + A + B + ' = ' + c[0] + NB + 'cm, ' + B + C + ' = ' + c[1] + NB + 'cm et ' + A + C + ' = ' + c[2] + NB + 'cm. Une étape est fausse.</p><ol class="programme">' + lignes.map(function (l) { return '<li>' + O.echapper(l) + '</li>'; }).join('') + '</ol>',
      consigne: 'Quelle étape est fausse ?', reponse: { type: 'choix' },
      choix: [0, 1, 2, 3].map(function (i) { return { h: 'L\'étape ' + (i + 1), juste: i === faute, message: i === faute ? '' : 'L\'étape ' + (i + 1) + ' est juste. Vérifie chaque centre et chaque rayon avec les longueurs données.' }; }),
      indice: 'Pour chaque arc, demande-toi : de quel point C doit-il être à cette distance ?',
      etapes: [etape(1, 'L\'étape ' + (faute + 1) + ' est fausse. ' + explication), etape(2, 'Il fallait écrire : « ' + O.echapper(corrige) + ' »')],
      rubrique: R.triangle, controle: { type: 'etapeFausse', faute: faute, c: c, noms: nm.join(''), empreintes: [nm.join('') + '|' + c[0] + '|' + c[1]] }
    });
  }
  /** D4-D5 : quelle figure obtient-on ? (diagonales construites sur une médiatrice) */
  function genFigureObtenue(alea, p, ctx) {
    var ab = 2 * alea.entier(2, 4), cas = alea.choix(['carre', 'losange', 'losange', 'rectangleQ']), x, enonce, nom;
    if (cas === 'rectangleQ') {
      var l = alea.entier(2, 5); if (l === ab) l++;
      enonce = 'Trace un segment AB de ' + ab + NB + 'cm. Trace la perpendiculaire à AB passant par A, et place sur elle le point D tel que AD = ' + l + NB + 'cm. Trace la parallèle à AB passant par D et la perpendiculaire à AB passant par B ; elles se coupent en C.';
      nom = 'ABCD';
    } else {
      x = cas === 'carre' ? ab / 2 : alea.choix([ab / 2 + 1, ab / 2 + 2, ab / 2 - 1]);
      enonce = 'Trace un segment AB de ' + ab + NB + 'cm et sa médiatrice d ; elle coupe AB en M. Place sur d les points C et D, de part et d\'autre de AB, tels que MC = MD = ' + x + NB + 'cm.';
      nom = 'ACBD';
    }
    var noms = Q_9.filter(function (t) { return t !== 'quelconqueQ' && t !== cas; });
    var why = cas === 'rectangleQ' ? 'Les angles en A et en B sont droits par construction, et la parallèle donne un angle droit en D, donc aussi en C : quatre angles droits. Comme AB = ' + ab + ' cm et AD = ' + l + ' cm, les côtés ne sont pas tous égaux : c\'est un rectangle.'
      : 'Les diagonales AB et CD se coupent en leur milieu M et sont perpendiculaires (d est la médiatrice de AB) : c\'est un losange. ' + (cas === 'carre' ? 'De plus, CD = 2 · ' + x + ' = ' + (2 * x) + ' cm = AB : les diagonales ont la même longueur, c\'est un carré.' : 'Mais CD = 2 · ' + tn(x) + ' = ' + tn(2 * x) + ' cm, différent de AB = ' + ab + ' cm : ce n\'est pas un carré.');
    return Q({
      type: 'probleme', enonce: '<p>' + O.echapper(enonce) + '</p>', consigne: 'Quel est le nom le plus précis du quadrilatère ' + nom + ' ?', reponse: { type: 'choix' },
      choix: O.choixMelanges(alea, { h: O.maj(Fo.NOMS[cas]) }, noms.slice(0, 4).map(function (t) { return { h: O.maj(Fo.NOMS[t]), message: messageNom(cas, t, false) }; })),
      indice: 'Fais un croquis à main levée et code ce que tu sais (angles droits, milieux, longueurs égales).',
      etapes: [etape(1, why)], rubrique: R.quadrilateresParticuliers, controle: { type: 'figureObtenue', forme: cas, ab: ab, x: x }
    });
  }

  /* =====================================================================
   * Objectifs de 9e
   * ===================================================================== */
  var objectifs9 = [
    { id: 'A9-objets', module: 'A', annee: 9, theme: 'Droites', niveaux: [1, 2], titre: 'Nommer droites, demi-droites, segments ; droites parallèles et perpendiculaires',
      modeles: [
        { nom: 'Quel objet ?', type: 'directe', gen: genObjet },
        { nom: 'Position de deux droites', type: 'directe', gen: genPosition },
        { nom: 'Vrai ou faux sur les droites', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_DROITES.concat(n2(c) ? VF_DROITES_N2 : []), a, p, c, 'droites'); } }] },
    { id: 'A9-cercle', module: 'A', annee: 9, theme: 'Cercle', niveaux: [1, 2], titre: 'Cercle : centre, rayon, diamètre, circonférence (N2 : arc de cercle)',
      modeles: [
        { nom: 'Nommer une partie du cercle', type: 'directe', gen: genCercleNom },
        { nom: 'Rayon et diamètre', type: 'directe', gen: genCercleMesure }] },
    { id: 'A9-angles', module: 'A', annee: 9, theme: 'Angles', niveaux: [1, 2], titre: 'Angles aigus, droits, obtus, plats (N2 : rentrants, pleins)',
      modeles: [
        { nom: 'Nature d\'un angle', type: 'directe', gen: genNatureAngle },
        { nom: 'Vrai ou faux sur les angles', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_ANGLES.concat(n2(c) ? VF_ANGLES_N2 : []), a, p, c, 'angles'); } }] },
    { id: 'A9-rapporteur', module: 'A', annee: 9, theme: 'Angles', niveaux: [1, 2], titre: 'Mesurer un angle avec un rapporteur',
      modeles: [{ nom: 'Lire un rapporteur', type: 'visuel', gen: genRapporteur }] },
    { id: 'A9-triangles', module: 'A', annee: 9, theme: 'Triangles', niveaux: [1, 2], titre: 'Reconnaître et nommer les triangles, connaître leurs propriétés',
      modeles: [
        { nom: 'Nommer un triangle codé', type: 'directe', gen: genNommerFigure(T_9, true) },
        { nom: 'Triangle décrit en mots', type: 'directe', pMin: 3, gen: genDecrire(true) },
        { nom: 'Vrai ou faux sur les triangles', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_TRIANGLES, a, p, c, 'triangles'); } }] },
    { id: 'A9-quadri', module: 'A', annee: 9, theme: 'Quadrilatères', niveaux: [1, 2], titre: 'Reconnaître et nommer les quadrilatères, connaître leurs propriétés',
      modeles: [
        { nom: 'Nommer un quadrilatère codé', type: 'directe', gen: genNommerFigure(Q_9, false) },
        { nom: 'Quadrilatère décrit en mots', type: 'directe', pMin: 3, gen: genDecrire(false, false) },
        { nom: 'Vrai ou faux sur les quadrilatères', type: 'vraifaux', pMin: 2, gen: function (a, p, c) { return genVF(VF_QUADRI, a, p, c, 'quadrilateres'); } },
        { nom: 'Cocher les propriétés', type: 'choix', pMin: 3, gen: genProprietes(false) }] },
    { id: 'A9-somme', module: 'A', annee: 9, theme: 'Angles', niveaux: [1, 2], titre: 'Somme des angles d\'un triangle (180°) et d\'un quadrilatère (360°)',
      modeles: [{ nom: 'Angle manquant', type: 'directe', gen: genSommeAngles }] },
    { id: 'A9-droites', module: 'A', annee: 9, theme: 'Droites remarquables', niveaux: [1, 2], titre: 'Hauteurs, médiatrices, bissectrices, cercles inscrit et circonscrit (N2 : médianes, centre de gravité, orthocentre)',
      modeles: [
        { nom: 'Nommer la droite tracée', type: 'directe', gen: genDroiteRemarquable },
        { nom: 'Points de concours', type: 'directe', pMin: 2, gen: genCentres },
        { nom: 'Vrai ou faux sur les droites remarquables', type: 'vraifaux', pMin: 3, gen: function (a, p, c) { return genVF(VF_DROITES_T.concat(n2(c) ? VF_DROITES_T_N2 : []), a, p, c, 'droitesTriangle'); } },
        { nom: 'Repère l\'erreur', type: 'erreur', pMin: 5, gen: genErreurDroite }] },
    { id: 'A9-lieux', module: 'A', annee: 9, theme: 'Lieux géométriques', niveaux: [2], titre: 'Lieux géométriques ; distance d\'un point à une droite',
      modeles: [
        { nom: 'Quel lieu géométrique ?', type: 'directe', gen: genLieu },
        { nom: 'Distance d\'un point à une droite', type: 'directe', pMax: 3, gen: genDistance },
        { nom: 'Deux conditions à la fois', type: 'probleme', pMin: 4, gen: genDeuxLieux }] },
    { id: 'A9-construction', module: 'A', annee: 9, theme: 'Constructions', niveaux: [1, 2], titre: 'Suivre et vérifier un programme de construction',
      modeles: [
        { nom: 'Ordre des étapes (triangle)', type: 'ordre', gen: genOrdreTriangle },
        { nom: 'Étape fausse', type: 'erreur', pMin: 3, gen: genEtapeFausse },
        { nom: 'Figure obtenue', type: 'probleme', pMin: 4, gen: genFigureObtenue }] },
    { id: 'A9-report', module: 'A', annee: 9, theme: 'Constructions', niveaux: [2], titre: 'Reporter un angle à la règle et au compas',
      modeles: [{ nom: 'Ordre des étapes (report d\'angle)', type: 'ordre', gen: genOrdreReport }] }
  ];

  return {
    objectifs: objectifs9,
    // pour les autres fichiers du module A (10e, 11e) et pour les tests
    aides: { Q: Q, n2: n2, copie: copie, dessiner: dessiner, infosHtml: infosHtml, mesure: mesure, genVF: genVF, messageNom: messageNom,
      genNommerFigure: genNommerFigure, melangerEtapes: melangerEtapes, genDecrire: genDecrire, genProprietes: genProprietes, Q_10: Q_10, natureDe: natureDe }
  };
});
