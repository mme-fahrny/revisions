/*
 * Tests de l'appli « Surfaces, solides et mesures » (logique seulement, sans navigateur).
 * Lancer :  node tests/mesures.test.js
 *
 * Pour chaque module prêt, année, niveau et difficulté : au moins 500 questions tirées
 * avec une graine fixe. Les réponses sont recalculées par une méthode indépendante de
 * l'appli (table d'unités et calculs écrits ici). On vérifie aussi le décalage de
 * difficulté du niveau 2, les bornes, la vérification des réponses, les vrai/faux
 * (les deux verdicts pour chaque modèle), la position des erreurs et les textes.
 */
'use strict';
var path = require('path');
var Mesures = require(path.join(__dirname, '..', 'mesures', 'js', 'catalogue.js'));
var O = Mesures.Outils, F = O.F;

var reussis = 0, echecs = 0, messages = {};
function verifierQue(cond, cle, detail) {
  if (cond) { reussis++; return; }
  echecs++;
  if (!messages[cle]) messages[cle] = { n: 0, exemple: detail };
  messages[cle].n++;
}
function brut(h) { return String(h || '').replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&#39;/g, '\'').replace(/&amp;/g, '&'); }

/* ---------- recalcul indépendant : valeur de 1 unité, en unités de base ---------- */
var U = { km: '1000', hm: '100', dam: '10', m: '1', dm: '1/10', cm: '1/100', mm: '1/1000',
  'km²': '1000000', 'hm²': '10000', ha: '10000', 'dam²': '100', a: '100', 'm²': '1', 'dm²': '1/100', 'cm²': '1/10000', 'mm²': '1/1000000',
  'm³': '1000', 'dm³': '1', 'cm³': '1/1000', 'mm³': '1/1000000', hl: '100', dal: '10', l: '1', dl: '1/10', cl: '1/100', ml: '1/1000',
  t: '1000000', q: '100000', kg: '1000', hg: '100', dag: '10', g: '1', dg: '1/10', cg: '1/100', mg: '1/1000',
  j: '86400', h: '3600', min: '60', s: '1', jours: '86400' };
function f(x) { return F.depuis(x); }
function base(v, u) { if (!U[u]) throw new Error('unité inconnue : ' + u); return f(v).fois(f(U[u])); }
function vers(v, de, a) { return base(v, de).divise(f(U[a])); }

/* Problèmes à réponse numérique : [identifiant, données…] -> réponse. */
var PB = {
  ruban: function (L, c) { return base(L, 'm').divise(base(c, 'cm')); },
  tour: function (t, n) { return vers(t * n, 'm', 'km'); },
  pas: function (d, p) { return base(d, 'km').divise(base(p, 'cm')); },
  carte: function (e, c) { return vers(f(c).fois(e), 'cm', 'km'); },
  etagere: function (L, n, e) { return base(L, 'm').moins(base(n * e, 'mm')).divise(f(U.cm)); },
  affiches: function (A, a) { return base(A, 'm²').divise(base(a, 'dm²')); },
  carreaux: function (A, c) { return base(A, 'm²').divise(base(c, 'cm²')); },
  terrain: function (a, p) { return base(a, 'a').fois(p); },
  vigne: function (ha, k) { return vers(base(ha, 'ha').fois(f(k)), 'kg', 't'); },
  parcelles: function (T, p, n) { return base(T, 'ha').moins(base(p, 'a')).divise(n).divise(f(U.a)); },
  verres: function (L, v, u) { return base(L, 'l').divise(base(v, u)); },
  arrosoirs: function (V, a) { return base(V, 'm³').divise(base(a, 'l')); },
  bouteilles: function (h, b) { return base(h, 'hl').divise(base(b, 'dl')); },
  orage: function (m, A) { return f(A).fois(base(m, 'mm')).fois(1000); },
  robinet: function (g, s, h) { return vers(f(h * 3600).divise(s).fois(g).divise(100), 'ml', 'l'); },
  bassin: function (V, x, y) { return base(V, 'm³').moins(base(x, 'hl')).moins(base(y, 'dm³')); },
  pains: function (M, m) { return base(M, 'kg').divise(m); },
  graines: function (g, j) { return vers(g * j, 'g', 'kg'); },
  raclette: function (g, p, x) { return vers(g * p, 'g', 'kg').fois(x); },
  ascenseur: function (T, m, s) { return Math.floor(base(T, 't').moins(base(m, 'kg')).divise(base(s, 'kg')).valeur() + 1e-9); },
  sechage: function (k, p, s) { return f(k * 1000 - k * p).divise(s); },
  musique: function (n, m) { return vers(n * m, 'min', 'h'); }
};
/* Problèmes dont la réponse est une durée ou une heure : -> secondes. */
var PBD = {
  seances: function (n, m) { return n * m * 60; },
  facade: function (n, d) { return n * d * 36; },
  decor: function (s, p) { return s * 60 * (100 - p) / 100; },
  montre: function (r, j, h) { return ((h + j) * 3600 - r * j) % 86400; },
  car: function (a, d) { return (a + d) * 60; },
  rando: function (a, b, c, d) { return (a + b + c + d) * 60; },
  marche: function (a, b, p) { return (b - a - p) * 60; },
  lecture: function (a, b, c, d, e) { return (a + b + c - d - e) * 60; }
};

function controler(q) {
  var c = q.controle, cle = q.objectif + ' ' + q.modele + ' (' + c.type + ')', det = brut(q.enonce);
  function rep(x) { verifierQue(q.reponse.type === 'nombre' && f(q.reponse.valeur).egal(f(x)), cle + ' : réponse fausse', det + ' -> ' + O.tn(q.reponse.valeur)); }
  function dur(s) { verifierQue(q.reponse.type === 'duree' && Math.abs(q.reponse.secondes - s) < 1e-6, cle + ' : durée fausse', det + ' -> ' + q.reponse.secondes + ' / ' + s); }
  function choix(bon) { q.choix.forEach(function (x, i) { verifierQue(!!x.juste === !!bon(i), cle + ' : choix mal corrigé', det + ' | ' + brut(x.h)); }); }
  switch (c.type) {
    case 'conversion': rep(vers(c.v, c.de, c.vers)); return;
    case 'somme': rep(c.termes.reduce(function (s, t) { return s.plus(vers(t[0], t[1], c.vers)); }, f(0))); return;
    case 'complement': rep(vers(c.total[0], c.total[1], c.vers).moins(vers(c.a[0], c.a[1], c.vers))); return;
    case 'vf': verifierQue(c.vrai === base(c.v, c.de).egal(base(c.affirme, c.vers)), cle + ' : verdict faux', det); verdict(q, c.vrai); return;
    case 'vfTemps': verifierQue(c.vrai === (Math.abs(c.gauche - c.droite) < 1e-6), cle + ' : verdict faux', det); verdict(q, c.vrai); return;
    case 'erreurConv': choix(function (i) { var l = c.lignes[i]; return !base(l[0], l[1]).egal(base(l[2], l[3])); }); return;
    case 'erreurSomme':
      var l1 = !base(c.lignes[0][0], c.lignes[0][1]).egal(base(c.lignes[0][2], c.vers)), l2 = !base(c.lignes[1][0], c.lignes[1][1]).egal(base(c.lignes[1][2], c.vers));
      var deja = c.termes.filter(function (t) { return t[1] === c.vers; })[0];
      var l3 = !f(c.total).egal(f(c.lignes[0][2]).plus(f(c.lignes[1][2])).plus(f(deja[0])));
      verifierQue(l1 + l2 + l3 === 1, cle + ' : pas exactement une erreur', det);
      choix(function (i) { return [l1, l2, l3][i]; }); return;
    case 'erreurLignes':
      choix(function (i) { var m = c.lignes[i].replace(/\u00a0/g, ' ').split(' = '); return Math.abs(duree(m[0]) - duree(m[1])) > 1e-6; }); return;
    case 'erreurTempsPas':
      var tot = f(c.unit).fois(c.T), e0 = f(c.ecrit[0]), frac = e0.moins(Math.floor(e0.valeur() + 1e-9));
      var t1 = !tot.egal(e0), t2 = !frac.fois(60).egal(f(c.ecrit[1])), t3 = c.fin[0] !== Math.floor(e0.valeur() + 1e-9);
      verifierQue(t1 + t2 + t3 === 1, cle + ' : pas exactement une erreur', det); choix(function (i) { return [t1, t2, t3][i]; }); return;
    case 'erreurAddition':
      var x = c.ecrit, a1 = x[0] !== c.a[1] + c.b[1], a2 = x[1] * 60 + x[2] !== x[0], a3 = x[3] !== c.a[0] + c.b[0] + x[1];
      verifierQue(a1 + a2 + a3 === 1, cle + ' : pas exactement une erreur', det); choix(function (i) { return [a1, a2, a3][i]; }); return;
    case 'comparer':
      var v = c.mesures.map(function (m) { return base(m[0], m[1]); });
      choix(function (i) { return v.every(function (w, k) { return k === i || v[i].compare(w) > 0; }); }); return;
    case 'ranger':
      c.ordres.forEach(function (o, i) { var w = o.l.map(function (m) { return base(m[0], m[1]); }); verifierQue(!!q.choix[i].juste === w.every(function (z, k) { return !k || w[k - 1].compare(z) < 0; }), cle + ' : rangement mal corrigé', det); }); return;
    case 'realiste': choix(function (i) { return base(c.choix[i][0], c.choix[i][1]).egal(base(c.bonne[0], c.bonne[1])); }); return;
    case 'realisteTemps': choix(function (i) { return base(c.choix[i], c.unite).egal(f(c.bonne)); }); return;
    case 'estimer':
      var val = [c.L * c.l * c.h, c.km * 100000 / c.pas, c.bat * 60 * c.heures, c.f * 0.1][c.cas];
      choix(function (i) { var r = f(c.choix[i]).valeur() / val; return r > 0.7 && r < 1.4; }); return;
    case 'probleme': rep(PB[c.donnees[0]].apply(null, c.donnees.slice(1))); return;
    case 'pbDuree': dur(PBD[c.donnees[0]].apply(null, c.donnees.slice(1))); return;
    case 'temps': rep(vers(c.v, c.de, c.vers)); return;
    case 'tempsSomme': rep(c.parts.reduce(function (s, p) { return s.plus(vers(p[0], p[1], c.vers)); }, f(0))); return;
    case 'tempsMixte': case 'tempsTotal': dur(base(c.v, c.de).valeur()); return;
    case 'dureeEntre': dur(((c.b - c.a + 1440) % 1440) * 60); return;
    case 'dureeOp': dur((c.op === '+' ? c.a + c.b : c.op === '-' ? c.a - c.b : c.a * c.b) * 60); return;
    case 'debut': dur((c.b - c.d) * 60); return;
  }
  verifierQue(false, 'contrôle inconnu : ' + c.type, det);
}
function duree(t) { // « 2 h 45 min », « 2,75 h », « 3 jours » -> secondes
  var s = 0, m, re = /([\d',]+) (jours|jour|min|h|s)/g;
  while ((m = re.exec(t))) s += Number(m[1].replace(/'/g, '').replace(',', '.')) * Number(U[m[2] === 'jour' ? 'jours' : m[2]]);
  return s;
}
var verdicts = {}, positions = {};
function verdict(q, vrai) {
  var bonne = q.choix.filter(function (c) { return c.juste; })[0];
  verifierQue(brut(bonne.h).trim().indexOf(vrai ? 'Vrai' : 'Faux') === 0, q.objectif + ' : verdict de la bonne réponse', brut(q.enonce));
  var k = q.objectif + ' ' + q.modele + ' palier ' + q.palier;
  (verdicts[k] = verdicts[k] || {})[vrai] = true;
}

function commun(q, contexte) {
  var cle = q.objectif + ' ' + q.modele, textes = [q.enonce, q.consigne, q.indice, q.verification].concat(q.etapes.map(function (e) { return e.texte + ' ' + e.calcul; }), q.pieges.map(function (p) { return p.message; }), (q.choix || []).map(function (c) { return c.h + ' ' + (c.message || ''); }));
  var tout = brut(textes.join(' \n '));
  verifierQue(q.indice && q.etapes.length && q.rubrique && q.typeTexte && q.modele, cle + ' : champ manquant', contexte);
  verifierQue(!/undefined|NaN|null|\[object/.test(tout), cle + ' : texte cassé', tout);
  verifierQue(!/\d\.\d/.test(tout), cle + ' : point décimal', tout);
  verifierQue(!/(^|[^\d',])\d{4,}/.test(tout), cle + ' : millier sans apostrophe', (tout.match(/.{20}\d{4,}.{10}/) || [''])[0]);
  verifierQue(!/[*×÷]| - |−/.test(tout), cle + ' : signe d\'opération non conforme', tout);
  verifierQue(!/\bil ou elle\b|soixante|\bde [AEIOUÉ][a-zé]+ (calcule|a )/.test(tout), cle + ' : formulation', tout);
  verifierQue(!/\bde (Inès|Amélie|Elif|Aline|Arben|Ilyas|Emma)\b/.test(tout), cle + ' : élision manquante', tout);
  // l'indice ne donne pas la réponse
  if (q.reponse.type === 'nombre' && f(q.reponse.valeur).compare(100) > 0) verifierQue((brut(q.indice).match(/\d[\d',]*/g) || []).indexOf(O.tn(q.reponse.valeur)) < 0, cle + ' : indice qui donne la réponse', brut(q.indice));
  // au premier essai, l'élève voit la rétroaction : elle ne doit pas contenir la solution
  q.pieges.forEach(function (p) {
    var sol = q.reponse.type === 'nombre' ? O.tn(q.reponse.valeur) : brut(q.attenduHtml).trim();
    var dedans = q.reponse.type === 'nombre' ? f(q.reponse.valeur).compare(12) > 0 && (p.message.match(/\d[\d',]*\d/g) || []).indexOf(sol) >= 0 : p.message.indexOf(sol) >= 0;
    verifierQue(!dedans || q.enonce.indexOf(sol) >= 0 || [24, 60, 100, 1000, 10000, 100000].indexOf(Number(q.reponse.valeur)) >= 0, cle + ' : rétroaction qui donne la solution', p.message + ' | ' + sol);
  });
  // réponses
  var ex = q.exemples();
  ex.justes.forEach(function (t) { verifierQue(q.verifier(t).juste, cle + ' : réponse juste refusée', t + ' | ' + brut(q.enonce)); });
  ex.faux.forEach(function (t) { var r = q.verifier(t); verifierQue(!r.juste && r.message, cle + ' : réponse fausse acceptée ou sans rétroaction', t + ' | ' + brut(q.enonce)); });
  ['', '  ', q.choix ? 'x' : '3,,2'].forEach(function (t) { verifierQue(q.verifier(t).statut === 'illisible', cle + ' : saisie illisible non signalée', t); });
  if (q.choix) {
    verifierQue(q.choix.filter(function (c) { return c.juste; }).length === 1, cle + ' : pas exactement une bonne réponse', brut(q.enonce));
    var h = q.choix.map(function (c) { return brut(c.h); });
    verifierQue(h.length >= 3 && h.every(function (x, i) { return h.indexOf(x) === i; }), cle + ' : choix en double ou trop peu', h.join(' | '));
    q.choix.forEach(function (c) { verifierQue(c.juste || c.message, cle + ' : mauvais choix sans rétroaction', brut(c.h)); });
    if (q.type === 'erreur') { q.choix.forEach(function (c, i) { if (c.juste) (positions[cle] = positions[cle] || {})[i] = true; }); }
  } else {
    var m = q.pieges.map(function (p) { return p.message; });
    verifierQue(m.every(function (x, i) { return m.indexOf(x) === i; }), cle + ' : deux réponses fausses avec le même message', brut(q.enonce) + m.join(' | '));
  }
  // bornes
  if (q.reponse.type === 'nombre') {
    var v = f(q.reponse.valeur);
    verifierQue(v.compare(0) > 0 && v.compare(1000000) <= 0 && O.nbDecimales(v) <= 3, cle + ' : résultat hors bornes', brut(q.enonce) + ' -> ' + O.tn(v));
  } else if (q.reponse.type === 'duree') {
    verifierQue(q.reponse.secondes > 0 && q.reponse.secondes < 86400 * 2 && Number.isInteger(q.reponse.secondes), cle + ' : durée hors bornes', brut(q.enonce));
  }
  // exclusions de la 9e et exemples de référence
  if (q.objectif.indexOf('A9') === 0) verifierQue(!/km³|dam³|· 10[⁰-⁹]/.test(tout), cle + ' : hors programme en 9e', tout);
  verifierQue(!O.ressembleReference(q), cle + ' : exemple de référence', brut(q.enonce));
}

/* ---------- 1. séries : modules, années, niveaux, difficultés ---------- */
Mesures.MODULES.filter(function (m) { return m.pret; }).forEach(function (mod) {
  verifierQue(mod.paliers && mod.paliers.length === 5, 'paliers décrits', mod.id);
  [9, 10, 11].forEach(function (annee) {
    [1, 2].forEach(function (niveau) {
      var profil = { annee: annee, niveau: niveau };
      var dispo = Mesures.objectifsPour(mod.id, profil);
      if (!dispo.length) return;
      dispo.forEach(function (d) { verifierQue(d.objectif.annee <= annee && d.objectif.niveaux.indexOf(niveau) >= 0, 'objectif hors du profil', d.objectif.id); });
      for (var d = 1; d <= 4; d++) {
        for (var s = 0; s < 50; s++) {
          var serie = Mesures.creerSerie({ module: mod.id, profil: profil, difficulte: d, objectifs: dispo.map(function (x) { return x.objectif.id; }), graine: 1000 * annee + 100 * niveau + 10 * d + s * 7919 });
          verifierQue(serie.length === 10, 'série de 10', serie.length);
          var en = serie.map(function (q) { return q.enonce + (q.choix || []).map(function (c) { return c.h; }).sort().join(''); });
          verifierQue(en.every(function (x, i) { return en.indexOf(x) === i; }), 'question en double dans une série', annee + ' N' + niveau + ' D' + d);
          serie.forEach(function (q) {
            // décalage : le niveau 2 commence au palier 2 et va jusqu'au palier 5
            verifierQue(q.palier === d + (niveau === 2 ? 1 : 0), 'décalage du niveau 2', q.objectif + ' N' + niveau + ' D' + d + ' : palier ' + q.palier);
            commun(q, annee + ' N' + niveau + ' D' + d); controler(q);
          });
        }
      }
    });
  });
});
verifierQue(Mesures.palier(1, 1) === 1 && Mesures.palier(4, 1) === 4 && Mesures.palier(1, 2) === 2 && Mesures.palier(4, 2) === 5, 'paliers des deux niveaux', '');

/* ---------- 2. chaque modèle, à chaque palier ---------- */
Mesures.objectifs.forEach(function (o) {
  o.niveaux.forEach(function (niveau) {
    for (var d = 1; d <= 4; d++) {
      var ms = Mesures.modelesDe(o, Mesures.palier(d, niveau));
      verifierQue(ms.length > 0, 'aucun modèle', o.id + ' ' + d);
      ms.forEach(function (m) {
        var alea = new O.Maths.Alea(77 + d);
        for (var i = 0; i < 80; i++) { var q = Mesures.creerDepuis(o, m, alea, d, { annee: o.annee, niveau: niveau }); commun(q, 'N' + niveau + ' D' + d); controler(q); }
      });
    }
  });
});
Object.keys(verdicts).forEach(function (k) { verifierQue(verdicts[k].true && verdicts[k].false, 'vrai/faux : un seul verdict possible', k); });
Object.keys(positions).forEach(function (k) { verifierQue(Object.keys(positions[k]).length === 3, 'repère l\'erreur : position toujours la même', k); });

/* ---------- 3. vérification des réponses, cas par cas ---------- */
var q1 = O.finaliser({ type: 'directe', enonce: '', indice: '', suffixe: 'cm²', reponse: { type: 'nombre', valeur: 3500, relation: '1 dm² = 100 cm²' }, pieges: [{ valeur: 350, message: 'un seul rang' }] });
['3500', '3\'500', '3 500', '3500 cm²', '3500 cm2', '7000:2', '3500,0'].forEach(function (t) { verifierQue(q1.verifier(t).juste, 'écriture acceptée', t); });
verifierQue(q1.verifier('350').message === 'un seul rang', 'erreur nommée', '');
verifierQue(/virgule/.test(q1.verifier('35').message), 'erreur de virgule nommée', '');
var q2 = O.finaliser({ type: 'directe', enonce: '', indice: '', reponse: { type: 'duree', unites: ['h', 'min'], secondes: 5400 }, pieges: [{ champs: [1, 50], message: 'centièmes' }] });
verifierQue(q2.verifier('1;30').juste, 'durée juste', '');
verifierQue(q2.verifier('1;50').message === 'centièmes', 'durée : erreur nommée', '');
verifierQue(q2.verifier('0;90').statut === 'forme' && q2.verifier('1,5;').statut === 'forme', 'durée : forme signalée', '');
verifierQue(!q2.verifier('1;30,5').juste, 'durée fausse', '');
var q3 = O.finaliser({ type: 'directe', enonce: '', indice: '', reponse: { type: 'duree', unites: ['h', 'min'], secondes: 2400 }, pieges: [] });
verifierQue(q3.verifier(';40').juste && q3.verifier('0;40').juste, 'champ des heures vide accepté', '');

Object.keys(messages).forEach(function (k) { console.error('ÉCHEC  ' + k + '  (' + messages[k].n + ' fois)\n       ' + String(messages[k].exemple).slice(0, 400)); });
console.log(reussis + ' test(s) réussi(s), ' + echecs + ' échec(s).');
process.exitCode = echecs ? 1 : 0;
