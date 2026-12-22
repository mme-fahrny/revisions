/*
 * mesures/js/outils.js — outils communs de l'appli « Surfaces, solides et mesures »
 * ---------------------------------------------------------------------------------
 * Logique pure (sans DOM). Navigateur : objet global « MesuresOutils ». Node : require.
 * Dépend de assets/maths.js.
 *
 * Une question :
 *   { type, enonce (HTML), consigne (HTML), indice (HTML),
 *     reponse: { type: 'nombre', valeur } | { type: 'duree', unites: ['h', 'min'], secondes } | { type: 'choix' },
 *     mode: 'choix' (si choix), choix: [{ h, juste, message }],
 *     suffixe (unité affichée à côté du champ), etapes: [{ titre, texte, calcul }],
 *     verification (HTML), rubrique, visuel,
 *     pieges: [{ valeur | champs, message }]   réponses fausses reconnues,
 *     controle (données pour le recalcul indépendant des tests) }
 *   finaliser() ajoute verifier(texte) et exemples().
 * Les messages de rétroaction sont du texte simple (pas de HTML).
 * Une réponse à plusieurs champs (durée) est transmise sous la forme « 1;30 ».
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = fabrique(require('../../assets/maths.js'));
  else racine.MesuresOutils = fabrique(racine.Maths);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Maths) {
  'use strict';

  var F = Maths.Fraction;
  var NBSP = '\u00a0';

  /* Rubriques de l'aide-mémoire (édition 2024) : intitulés relevés dans la table des matières. */
  var RUBRIQUES = {
    longueur: 'Convertir les unités de longueur',
    aire: 'Convertir les unités d\'aire',
    volume: 'Convertir les unités de volume',
    capacite: 'Unités de volume et de capacité',
    volcap: 'Convertir les unités de volume en unités de capacité et inversement',
    masse: 'Unités de masse',
    temps: 'Convertir les unités de temps',
    unitesTemps: 'Unités de temps'
  };

  var PRENOMS = ['Léa', 'Noah', 'Elif', 'Luca', 'Amélie', 'Yanis', 'Sara', 'Mattia', 'Inès',
    'Gabriel', 'Aline', 'Kevin', 'Zoé', 'Nathan', 'Maëlle', 'Dario', 'Chloé', 'Arben',
    'Lou', 'Timéo', 'Jade', 'Ilyas', 'Emma', 'Loris'];
  /** « de Léa », « d'Inès ». */
  function de(nom) { return /^[AEIOUYÉÈaeiouéè]/.test(nom) ? 'd\'' + nom : 'de ' + nom; }

  /* =====================================================================
   * Nombres
   * ===================================================================== */
  function val(x) { return F.depuis(x); }
  function p10(n) { return new F(10).puissance(n); }
  /** Nombre -> texte (virgule, apostrophe des milliers). */
  function tn(x) { var f = val(x); return f.estDecimale() ? Maths.formaterNombre(f) : Maths.formaterFraction(f); }
  function echapper(t) { return Maths.html.echapper(t); }
  function hm(t) { return '<span class="maths">' + echapper(t) + '</span>'; }
  /** Nombre de décimales de l'écriture décimale. */
  function nbDecimales(x) {
    var f = val(x), n = 0;
    while (n < 12 && !f.fois(p10(n)).estEntier()) n++;
    return n;
  }
  function etape(n, texte, calcul) { return { titre: 'ÉTAPE ' + n, texte: texte, calcul: calcul || '' }; }

  /* =====================================================================
   * Unités : grandeur et puissance de dix par rapport à l'unité de base
   * (m, m², dm³ = l, l, g). Le temps est traité à part, en secondes.
   * ===================================================================== */
  var UNITES = {
    'km': { g: 'longueur', e: 3 }, 'hm': { g: 'longueur', e: 2 }, 'dam': { g: 'longueur', e: 1 }, 'm': { g: 'longueur', e: 0 },
    'dm': { g: 'longueur', e: -1 }, 'cm': { g: 'longueur', e: -2 }, 'mm': { g: 'longueur', e: -3 },
    'km²': { g: 'aire', e: 6 }, 'hm²': { g: 'aire', e: 4 }, 'dam²': { g: 'aire', e: 2 }, 'm²': { g: 'aire', e: 0 },
    'dm²': { g: 'aire', e: -2 }, 'cm²': { g: 'aire', e: -4 }, 'mm²': { g: 'aire', e: -6 },
    'ha': { g: 'aire', e: 4, egale: 'hm²' }, 'a': { g: 'aire', e: 2, egale: 'dam²' },
    'dam³': { g: 'volume', e: 6 }, 'm³': { g: 'volume', e: 3 }, 'dm³': { g: 'volume', e: 0 }, 'cm³': { g: 'volume', e: -3 }, 'mm³': { g: 'volume', e: -6 },
    'hl': { g: 'capacite', e: 2 }, 'dal': { g: 'capacite', e: 1 }, 'l': { g: 'capacite', e: 0 }, 'dl': { g: 'capacite', e: -1 }, 'cl': { g: 'capacite', e: -2 }, 'ml': { g: 'capacite', e: -3 },
    't': { g: 'masse', e: 6 }, 'q': { g: 'masse', e: 5 }, 'kg': { g: 'masse', e: 3 }, 'hg': { g: 'masse', e: 2 }, 'dag': { g: 'masse', e: 1 }, 'g': { g: 'masse', e: 0 },
    'dg': { g: 'masse', e: -1 }, 'cg': { g: 'masse', e: -2 }, 'mg': { g: 'masse', e: -3 }
  };
  /** Suite des unités dans le tableau de conversion, de la plus grande à la plus petite. */
  var SUITES = {
    longueur: ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'],
    aire: ['km²', 'hm²', 'dam²', 'm²', 'dm²', 'cm²', 'mm²'],
    volume: ['dam³', 'm³', 'dm³', 'cm³', 'mm³'],
    capacite: ['hl', 'dal', 'l', 'dl', 'cl', 'ml'],
    masse: ['kg', 'hg', 'dag', 'g', 'dg', 'cg', 'mg']
  };
  /** Nombre de rangs (colonnes) par unité. */
  var RANGS = { longueur: 1, aire: 2, volume: 3, capacite: 1, masse: 1 };
  var NOMS_GRANDEURS = { longueur: 'les longueurs', aire: 'les aires', volume: 'les volumes', capacite: 'les capacités', masse: 'les masses' };

  function convertir(v, u1, u2) { return val(v).fois(p10(UNITES[u1].e - UNITES[u2].e)); }
  function mes(v, u) { return tn(v) + NBSP + u; }
  /** « 1 m² = 10'000 cm² » (la plus grande unité à gauche). */
  function relation(u1, u2) {
    var n = UNITES[u1].e - UNITES[u2].e;
    return n >= 0 ? mes(1, u1) + ' = ' + mes(p10(n), u2) : mes(1, u2) + ' = ' + mes(p10(-n), u1);
  }

  /* =====================================================================
   * Durées
   * ===================================================================== */
  var SECONDES = { 'j': 86400, 'h': 3600, 'min': 60, 's': 1 };
  /** 5400 -> « 1 h 30 min ». */
  function texteDuree(s) {
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60, t = [];
    if (h) t.push(h + NBSP + 'h');
    if (m || (h && r)) t.push(m + NBSP + 'min');
    if (r) t.push(r + NBSP + 's');
    return t.length ? t.join(NBSP) : '0' + NBSP + 'min';
  }
  /** Heure de la journée en minutes -> « 8 h 05 ». */
  function texteHeure(min) {
    min = ((min % 1440) + 1440) % 1440;
    var m = min % 60;
    return Math.floor(min / 60) + NBSP + 'h' + NBSP + (m < 10 ? '0' : '') + m;
  }
  function decomposer(secondes, unites) {
    var reste = secondes;
    return unites.map(function (u, i) {
      if (i === unites.length - 1) return reste / SECONDES[u];
      var n = Math.floor(reste / SECONDES[u]); reste -= n * SECONDES[u]; return n;
    });
  }
  function texteChamps(ch, unites) { return ch.map(function (c, i) { return tn(c) + NBSP + unites[i]; }).join(NBSP); }

  /* =====================================================================
   * Vérification
   * ===================================================================== */
  function illisible(m) { return { juste: false, statut: 'illisible', message: m }; }
  function faux(m) { return { juste: false, statut: 'faux', message: m }; }
  function juste(m) { return { juste: true, statut: 'juste', message: m || '' }; }
  function nettoyer(t) { return String(t === undefined || t === null ? '' : t).trim(); }

  function lireNombre(texte) {
    var arbre = Maths.analyser(texte);
    if (Maths.lettres(arbre).length) throw new Maths.ErreurSaisie('Écris seulement un nombre : l\'unité est déjà affichée.', 0);
    return Maths.evaluer(arbre);
  }
  /** Retire l'unité attendue si l'élève l'a recopiée (« 350 cm »). */
  function sansUnite(texte, unite) {
    if (!unite) return texte;
    var formes = [unite, unite.replace('²', '2').replace('³', '3'), unite.replace('²', '^2').replace('³', '^3')];
    for (var i = 0; i < formes.length; i++) {
      if (texte.length > formes[i].length && texte.slice(-formes[i].length) === formes[i]) {
        var reste = texte.slice(0, -formes[i].length);
        if (/[\d)\s]$/.test(reste)) return reste.trim();
      }
    }
    return texte;
  }
  function lecture(fn) {
    try { return { v: fn() }; } catch (e) {
      if (e instanceof Maths.ErreurSaisie) return { erreur: illisible(e.message) };
      if (e instanceof Maths.ErreurCalcul) return { erreur: illisible('Ce calcul est impossible. Vérifie ta saisie.') };
      throw e;
    }
  }
  /** Exposant k si x = 10^k (k non nul), sinon 0. */
  function puissanceDeDix(x) {
    for (var k = 1; k <= 9; k++) { if (x.egal(p10(k))) return k; if (x.egal(p10(-k))) return -k; }
    return 0;
  }

  function verifierNombre(q, brut) {
    var texte = sansUnite(nettoyer(brut), q.suffixe);
    if (texte === '') return illisible('Écris ta réponse dans le champ.');
    var l = lecture(function () { return lireNombre(texte); });
    if (l.erreur) return l.erreur;
    var att = val(q.reponse.valeur), v = l.v;
    if (v.egal(att)) return juste();
    for (var i = 0; i < q.pieges.length; i++) if (v.egal(val(q.pieges[i].valeur))) return faux(q.pieges[i].message);
    if (q.reponse.relation && !v.estZero() && puissanceDeDix(v.divise(att))) return faux('Tes chiffres sont justes, mais la virgule est mal placée. Repars de la relation ' + q.reponse.relation + '.');
    if (Math.abs(v.valeur() - att.valeur()) <= Math.abs(att.valeur()) * 0.01) return faux('Tu es tout près : donne la valeur exacte, sans arrondir.');
    return faux(q.reponse.messageFaux || 'Ce n\'est pas le bon résultat.');
  }

  function verifierDuree(q, brut) {
    var u = q.reponse.unites, parties = nettoyer(brut).split(';').map(nettoyer);
    if (!parties.some(function (p) { return p !== ''; })) return illisible('Remplis les champs.');
    var l = lecture(function () { return u.map(function (x, i) { return parties[i] ? lireNombre(sansUnite(parties[i], x)) : val(0); }); });
    if (l.erreur) return l.erreur;
    var att = decomposer(q.reponse.secondes, u);
    if (l.v.every(function (v, i) { return v.egal(att[i]); })) return juste();
    for (var i = 0; i < q.pieges.length; i++) {
      var ch = q.pieges[i].champs;
      if (l.v.every(function (v, k) { return v.egal(ch[k]); })) return faux(q.pieges[i].message);
    }
    var total = l.v.reduce(function (s, v, k) { return s.plus(v.fois(SECONDES[u[k]])); }, val(0));
    if (total.egal(q.reponse.secondes)) return { juste: false, statut: 'forme', message: 'La valeur est juste, mais pas l\'écriture : utilise des nombres entiers, avec moins de 60 ' + u.slice(1).join(' et moins de 60 ') + '.' };
    return faux(q.reponse.messageFaux || 'Ce n\'est pas la bonne durée. Rappel : 1 h = 60 min, et non 100 min.');
  }

  function verifierChoix(q, brut) {
    var i = parseInt(nettoyer(brut), 10);
    if (!(i >= 0 && i < q.choix.length)) return illisible('Choisis une réponse.');
    var c = q.choix[i];
    return c.juste ? juste(c.message) : faux(c.message);
  }

  function verifier(q, texte) {
    switch (q.reponse.type) {
      case 'nombre': return verifierNombre(q, texte);
      case 'duree': return verifierDuree(q, texte);
      case 'choix': return verifierChoix(q, texte);
    }
    throw new Error('Type de réponse inconnu : ' + q.reponse.type);
  }

  /** Réponses justes et fausses (tests et aperçu). */
  function exemples(q) {
    var j = [], f = [];
    if (q.reponse.type === 'nombre') {
      j.push(tn(q.reponse.valeur), val(q.reponse.valeur).toString());
      if (q.suffixe) j.push(tn(q.reponse.valeur) + ' ' + q.suffixe);
      f.push(tn(val(q.reponse.valeur).plus(1)), tn(val(q.reponse.valeur).fois(10)));
      q.pieges.forEach(function (p) { f.push(tn(p.valeur)); });
    } else if (q.reponse.type === 'duree') {
      var d = decomposer(q.reponse.secondes, q.reponse.unites);
      j.push(d.join(';'));
      f.push(d.map(function (x, i) { return i === d.length - 1 ? x + 1 : x; }).join(';'));
      q.pieges.forEach(function (p) { f.push(p.champs.map(function (c) { return tn(c); }).join(';')); });
    } else q.choix.forEach(function (c, i) { (c.juste ? j : f).push(String(i)); });
    return { justes: j, faux: f };
  }

  var CLAVIER = ['7', '8', '9', '(', ')', 'effacer', '4', '5', '6', '·', ':', 'fraction', '1', '2', '3', '+', '–', '0', ',', 'valider'];

  function finaliser(q) {
    q.pieges = q.pieges || [];
    if (q.reponse.type === 'choix') q.mode = 'choix';
    if (q.reponse.type === 'nombre') {
      // un piège égal à la bonne réponse, ou deux pièges égaux, ne servent jamais
      q.pieges = q.pieges.filter(function (p, i, t) {
        return !val(p.valeur).egal(val(q.reponse.valeur)) && !t.slice(0, i).some(function (o) { return val(o.valeur).egal(val(p.valeur)); });
      });
      q.attenduHtml = hm(tn(q.reponse.valeur) + (q.suffixe ? NBSP + q.suffixe : ''));
    } else if (q.reponse.type === 'duree') {
      var d = decomposer(q.reponse.secondes, q.reponse.unites).join(';');
      q.pieges = q.pieges.filter(function (p, i, t) {
        var c = p.champs.join(';');
        return c !== d && !t.slice(0, i).some(function (o) { return o.champs.join(';') === c; });
      });
      q.attenduHtml = hm(q.heure ? texteHeure(q.reponse.secondes / 60) : q.reponse.secondes < 3600 && q.reponse.unites[0] === 'h' ? texteDuree(q.reponse.secondes) : texteChamps(decomposer(q.reponse.secondes, q.reponse.unites), q.reponse.unites));
    }
    q.clavier = q.clavier || CLAVIER;
    q.etapes = q.etapes || [];
    if (q.etapes.length === 1) q.etapes[0].titre = '';
    q.verifier = function (t) { return verifier(q, t); };
    q.exemples = function () { return exemples(q); };
    return q;
  }

  /* =====================================================================
   * Exemples de référence de l'enseignante (non publics) : seule leur
   * empreinte est gardée, pour les exclure du tirage.
   * ===================================================================== */
  function empreinte(texte) {
    var h = 2166136261;
    for (var i = 0; i < texte.length; i++) { h ^= texte.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0).toString(16);
  }
  var EMPREINTES = ['3fa75286', '90859f4c'];
  function ressembleReference(q) {
    var c = q.controle || {};
    return (c.empreintes || []).some(function (t) { return EMPREINTES.indexOf(empreinte(t)) >= 0; });
  }

  return {
    Maths: Maths, F: F, NBSP: NBSP, RUBRIQUES: RUBRIQUES, PRENOMS: PRENOMS, de: de,
    val: val, p10: p10, tn: tn, hm: hm, echapper: echapper, nbDecimales: nbDecimales, etape: etape,
    UNITES: UNITES, SUITES: SUITES, RANGS: RANGS, NOMS_GRANDEURS: NOMS_GRANDEURS,
    convertir: convertir, mes: mes, relation: relation,
    SECONDES: SECONDES, texteDuree: texteDuree, texteHeure: texteHeure, decomposer: decomposer, texteChamps: texteChamps,
    finaliser: finaliser, verifier: verifier, empreinte: empreinte, ressembleReference: ressembleReference
  };
});
