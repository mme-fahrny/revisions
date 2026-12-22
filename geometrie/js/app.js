/*
 * geometrie/js/app.js — interface de l'appli « Géométrie » (navigateur)
 * ------------------------------------------------------------------
 * Écrans : modules -> réglages (objectifs, difficulté) -> questions -> bilan.
 * La logique (questions, vérification, rétroactions) est dans catalogue.js et les modules.
 * Deuxième chance : après une première réponse fausse, l'élève voit son erreur (jamais la
 * solution) et peut se corriger ; une réponse juste au deuxième essai compte comme juste.
 * Progression : localStorage « revisions.geometrie.progression » (réussites par objectif,
 * aucune donnée personnelle), lu et écrit dans des try/catch.
 */
(function (global) {
  'use strict';

  var A = global.Geo, Profil = global.Profil, Clavier = global.Clavier;
  var CLE_PROGRESSION = 'revisions.geometrie.progression';
  var CLE_REGLAGES = 'revisions.geometrie.reglages';
  var NIVEAUX_DIFFICULTE = { 1: 'Échauffement', 2: 'Standard', 3: 'Costaud', 4: 'Expert' };

  var etat = { ecran: 'modules', module: null, difficulte: 2, choisis: null, serie: [], index: 0, resultats: [], repondu: false, clavier: null, choix: null, ordre: null };

  /* ---------- Outils ---------- */
  function $(sel) { return document.querySelector(sel); }
  function el(nom, attrs, enfants) {
    var n = document.createElement(nom);
    for (var k in attrs || {}) {
      if (k === 'texte') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    }
    (enfants || []).forEach(function (e) { if (e) n.appendChild(typeof e === 'string' ? document.createTextNode(e) : e); });
    return n;
  }
  function lireStockage(cle) { try { var t = global.localStorage.getItem(cle); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function ecrireStockage(cle, v) { try { global.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible : on continue */ } }
  function progression() { return lireStockage(CLE_PROGRESSION) || {}; }
  function enregistrerResultat(objectif, juste) {
    var p = progression();
    var o = p[objectif] || { essais: 0, reussites: 0 };
    o.essais++; if (juste) o.reussites++;
    p[objectif] = o;
    ecrireStockage(CLE_PROGRESSION, p);
  }
  function racine() { return $('#appli'); }
  function vider() {
    if (etat.clavier) { try { etat.clavier.detruire(); } catch (e) { /* rien */ } etat.clavier = null; }
    var r = racine(); r.innerHTML = ''; return r;
  }
  function focusTitre() {
    var h = racine().querySelector('h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    global.scrollTo(0, 0);
  }
  function moduleInfo(id) { return A.MODULES.filter(function (m) { return m.id === id; })[0]; }
  function tactile() { return !!(global.matchMedia && global.matchMedia('(pointer: coarse)').matches); }

  /* ---------- Écran 1 : modules ---------- */
  function ecranModules() {
    etat.ecran = 'modules';
    var r = vider();
    var profil = Profil.get();
    if (!profil) {
      r.appendChild(el('div', { 'class': 'retour info' }, [
        el('p', {}, [el('strong', { texte: 'Choisis d\'abord ton année et ton niveau.' })]),
        el('p', { texte: 'Les questions s\'adaptent à ce choix ; il reste enregistré sur cet appareil seulement.' }),
        el('button', { type: 'button', 'class': 'bouton', texte: 'Choisir mon année et mon niveau', onclick: function () { Profil.ouvrir(); } })
      ]));
      return;
    }
    r.appendChild(el('h2', { texte: 'Choisis un module' }));
    r.appendChild(el('p', { 'class': 'intro', texte: 'Séries de 10 questions, sans calculatrice. Tu as deux essais par question et un indice ; chaque réponse est corrigée étape par étape.' }));
    var p = progression();
    var liste = el('ul', { 'class': 'grille-cartes modules' });
    A.MODULES.forEach(function (m) {
      var dispo = A.objectifsPour(m.id, profil);
      if (!m.pret || !dispo.length) {
        liste.appendChild(el('li', {}, [el('div', { 'class': 'carte-module carte-inactive', 'data-module-inactif': m.id }, [
          el('span', { 'class': 'carte-module-titre', texte: m.id + ' – ' + m.titre }),
          el('span', { 'class': 'carte-module-texte', texte: m.description }),
          el('span', { 'class': 'carte-module-info', texte: profil.annee < m.debut ? 'Au programme à partir de la ' + m.debut + 'e.' : 'En préparation.' })
        ])]));
        return;
      }
      var courants = dispo.filter(function (d) { return d.statut === 'courant'; }).length;
      var essais = 0, reussites = 0;
      dispo.forEach(function (d) { var o = p[d.objectif.id]; if (o) { essais += o.essais; reussites += o.reussites; } });
      liste.appendChild(el('li', {}, [el('button', { type: 'button', 'class': 'carte-module', 'data-module': m.id, onclick: function () { etat.module = m.id; etat.choisis = null; ecranReglages(); } }, [
        el('span', { 'class': 'carte-module-titre', texte: m.id + ' – ' + m.titre }),
        el('span', { 'class': 'carte-module-texte', texte: m.description }),
        el('span', { 'class': 'carte-module-info', texte: (courants ? courants + ' objectif' + (courants > 1 ? 's' : '') + ' de ta ' + profil.annee + 'e' : 'Révision') + ' · ' + dispo.length + ' en tout' + (essais ? ' · ' + reussites + ' / ' + essais + ' réussies jusqu\'ici' : '') })
      ])]));
    });
    r.appendChild(liste);

    // objectifs de géométrie travaillés dans l'autre appli (pas de doublon)
    r.appendChild(el('div', { 'class': 'autre-appli', id: 'autre-appli' }, [
      el('h3', { texte: 'Dans l\'appli « Surfaces, solides et mesures »' }),
      el('p', { texte: 'Certains objectifs de géométrie sont travaillés dans l\'autre appli, pour ne pas les faire deux fois :' }),
      el('ul', {}, A.AILLEURS.map(function (t) { return el('li', { texte: t }); })),
      el('p', {}, [el('a', { href: '../mesures/', texte: 'Ouvrir l\'appli « Surfaces, solides et mesures »' })])
    ]));

    r.appendChild(el('p', { 'class': 'petit', texte: 'Profil actuel : ' + Profil.texte() + '. Les objectifs des années précédentes restent disponibles en révision.' }));
  }

  /* ---------- Écran 2 : réglages ---------- */
  function ecranReglages() {
    etat.ecran = 'reglages';
    var profil = Profil.get();
    if (!profil) { ecranModules(); return; }
    var r = vider();
    var m = moduleInfo(etat.module);
    var dispo = A.objectifsPour(etat.module, profil);
    if (!dispo.length) { ecranModules(); return; }
    var reg = lireStockage(CLE_REGLAGES) || {};
    if (reg.difficulte) etat.difficulte = reg.difficulte;
    var choisis = etat.choisis || A.selectionParDefaut(etat.module, profil);
    var p = progression();
    r.appendChild(el('p', {}, [el('button', { type: 'button', 'class': 'bouton-discret', texte: '← Modules', onclick: ecranModules })]));
    r.appendChild(el('h2', { texte: 'Module ' + m.id + ' – ' + m.titre }));
    var form = el('form', { 'class': 'reglages', novalidate: 'novalidate' });
    [{ statut: 'courant', titre: 'Objectifs de ta ' + profil.annee + 'e (niveau ' + profil.niveau + ')' }, { statut: 'revision', titre: 'Révision des années précédentes' },
      { statut: 'plusLoin', titre: 'Pour aller plus loin (entraînement facultatif, non compté dans le bilan)' }].forEach(function (g) {
      var items = dispo.filter(function (d) { return d.statut === g.statut; });
      if (!items.length) return;
      var fs = el('fieldset', { 'class': 'groupe-objectifs groupe-' + g.statut }, [el('legend', { texte: g.titre })]);
      items.forEach(function (d) {
        var o = d.objectif, idc = 'obj-' + o.id, pr = p[o.id];
        var box = el('input', { type: 'checkbox', id: idc, value: o.id, name: 'objectif' });
        if (choisis.indexOf(o.id) >= 0) box.checked = true;
        fs.appendChild(el('label', { 'for': idc, 'class': 'objectif' }, [box, el('span', { 'class': 'objectif-texte' }, [
          el('span', { 'class': 'objectif-titre', texte: o.titre }),
          el('span', { 'class': 'objectif-info', texte: o.annee + 'e · ' + o.theme + (o.niveaux.length === 1 ? ' · niveau 2' : '') + (pr ? ' · ' + pr.reussites + ' / ' + pr.essais + ' réussies' : '') })
        ])]));
      });
      form.appendChild(fs);
    });
    form.appendChild(el('div', { 'class': 'actions actions-petites' }, [
      el('button', { type: 'button', 'class': 'bouton-discret', texte: 'Tout cocher', onclick: function () { form.querySelectorAll('input[name=objectif]').forEach(function (b) { b.checked = true; }); } }),
      el('button', { type: 'button', 'class': 'bouton-discret', texte: 'Tout décocher', onclick: function () { form.querySelectorAll('input[name=objectif]').forEach(function (b) { b.checked = false; }); } })
    ]));
    var curseur = el('input', { type: 'range', min: '1', max: '4', step: '1', value: String(etat.difficulte), id: 'difficulte', 'aria-describedby': 'difficulte-texte' });
    var texteDiff = el('p', { id: 'difficulte-texte', 'class': 'difficulte-texte' });
    function majDiff() {
      var d = Number(curseur.value);
      texteDiff.textContent = 'Difficulté ' + d + ' sur 4 : ' + NIVEAUX_DIFFICULTE[d] + '. ' + m.paliers[A.palier(d, profil.niveau) - 1];
    }
    curseur.addEventListener('input', majDiff);
    majDiff();
    form.appendChild(el('div', { 'class': 'bloc-difficulte' }, [
      el('label', { 'for': 'difficulte', texte: 'Difficulté' }),
      el('div', { 'class': 'curseur-ligne' }, [el('span', { texte: '1', 'aria-hidden': 'true' }), curseur, el('span', { texte: '4', 'aria-hidden': 'true' })]),
      texteDiff
    ]));
    var message = el('p', { 'class': 'message-erreur', role: 'alert' });
    form.appendChild(message);
    form.appendChild(el('div', { 'class': 'actions' }, [el('button', { type: 'submit', 'class': 'bouton', id: 'commencer', texte: 'Commencer la série de 10 questions' })]));
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ids = Array.prototype.map.call(form.querySelectorAll('input[name=objectif]:checked'), function (b) { return b.value; });
      if (!ids.length) { message.textContent = 'Coche au moins un objectif.'; return; }
      etat.choisis = ids;
      etat.difficulte = Number(curseur.value);
      ecrireStockage(CLE_REGLAGES, { difficulte: etat.difficulte });
      demarrerSerie(A.creerSerie({ module: etat.module, profil: profil, difficulte: etat.difficulte, objectifs: ids }));
    });
    r.appendChild(form);
    focusTitre();
  }

  /* ---------- Écran 3 : questions ---------- */
  function demarrerSerie(questions) {
    etat.serie = questions; etat.index = 0; etat.resultats = [];
    afficherQuestion();
  }

  function afficherQuestion() {
    etat.ecran = 'question';
    etat.repondu = false; etat.choix = null; etat.ordre = null; etat.essai = 0;
    var q = etat.serie[etat.index];
    var r = vider();
    var total = etat.serie.length;
    r.appendChild(el('div', { 'class': 'question-entete' }, [
      el('p', { 'class': 'avancement', texte: 'Question ' + (etat.index + 1) + ' / ' + total }),
      el('div', { 'class': 'barre-avancement', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(etat.index), 'aria-label': 'Avancement de la série' }, [el('span', { style: 'width:' + (100 * etat.index / total) + '%' })])
    ]));
    r.appendChild(el('p', { 'class': 'etiquettes' }, [
      el('span', { 'class': 'etiquette', texte: q.typeTexte }),
      el('span', { 'class': 'etiquette etiquette-objectif', texte: q.objectifTitre }),
      q.statut === 'revision' ? el('span', { 'class': 'etiquette', texte: 'Révision' }) : null,
      q.statut === 'plusLoin' ? el('span', { 'class': 'etiquette etiquette-plus-loin', texte: 'Pour aller plus loin (non compté)' }) : null
    ]));
    var carte = el('section', { 'class': 'question', 'aria-labelledby': 'titre-question' });
    carte.appendChild(el('h2', { id: 'titre-question', 'class': 'visuellement-cache', texte: 'Question ' + (etat.index + 1) }));
    carte.appendChild(el('div', { 'class': 'enonce', html: q.enonce }));
    if (q.figure) carte.appendChild(el('div', { 'class': 'zone-figure', html: q.figure }));
    if (q.consigne) carte.appendChild(el('p', { 'class': 'consigne', html: q.consigne }));
    var zone = el('div', { 'class': 'zone-reponse' });
    carte.appendChild(zone);
    if (q.mode === 'choix') {
      var fs = el('fieldset', { 'class': 'choix-reponses' }, [el('legend', { 'class': 'visuellement-cache', texte: 'Réponses possibles' })]);
      q.choix.forEach(function (c, i) {
        var input = el('input', { type: 'radio', name: 'reponse-choix', id: 'choix-' + i, value: String(i) });
        input.addEventListener('change', function () { etat.choix = i; });
        fs.appendChild(el('label', { 'for': 'choix-' + i, 'class': 'option' }, [input, el('span', { html: c.h })]));
      });
      zone.appendChild(fs);
    } else if (q.mode === 'multi') {
      var fm = el('fieldset', { 'class': 'choix-reponses choix-multiples' }, [el('legend', { 'class': 'visuellement-cache', texte: 'Coche toutes les bonnes réponses' })]);
      q.choix.forEach(function (c, i) {
        fm.appendChild(el('label', { 'for': 'multi-' + i, 'class': 'option' }, [el('input', { type: 'checkbox', name: 'reponse-multi', id: 'multi-' + i, value: String(i) }), el('span', { html: c.h })]));
      });
      zone.appendChild(fm);
    } else if (q.mode === 'ordre') {
      etat.ordre = q.etapesOrdre.map(function (x, i) { return i; });
      etat.listeOrdre = el('ol', { 'class': 'liste-ordre', id: 'liste-ordre', 'aria-label': 'Étapes à ranger' });
      zone.appendChild(etat.listeOrdre);
      dessinerOrdre(q);
    } else {
      // un champ par unité (« h » et « min » pour une durée), un seul clavier qui suit le champ actif
      var unites = q.reponse.unites || [q.suffixe], champs = [];
      var ligne = el('div', { 'class': 'ligne-champ' + (unites.length > 1 ? ' plusieurs-champs' : '') });
      var conteneurClavier = el('div', { 'class': 'conteneur-clavier' });
      unites.forEach(function (u, i) {
        var champ = el('input', { type: 'text', id: i ? 'reponse-' + (i + 1) : 'reponse', 'class': 'champ maths', 'data-reponse': i, 'aria-label': 'Ta réponse' + (u ? ', en ' + u : ''), autocomplete: 'off' });
        champs.push(champ);
        ligne.appendChild(el('span', { 'class': 'champ-unite' }, [champ, u ? el('span', { 'class': 'suffixe', texte: u }) : null]));
      });
      zone.appendChild(ligne);
      zone.appendChild(conteneurClavier);
      var actif = null;
      var brancher = function (champ) {
        if (actif === champ || etat.repondu) return;
        if (etat.clavier) etat.clavier.detruire();
        conteneurClavier.innerHTML = '';
        actif = champ;
        etat.clavier = Clavier.creer({ champ: champ, conteneur: conteneurClavier, disposition: q.clavier, barreOblique: 'fraction', onValider: function () {
          var suivant = champs[champs.indexOf(champ) + 1];
          if (suivant && !suivant.value) { brancher(suivant); suivant.focus({ preventScroll: true }); } else valider();
        } });
      };
      brancher(champs[0]);
      champs.forEach(function (c) { c.addEventListener('focus', function () { brancher(c); }); });
    }
    var retour = el('div', { id: 'retour', 'class': 'retour', role: 'status', 'aria-live': 'polite' });
    var zoneIndice = el('div', { id: 'zone-indice', 'class': 'aide-memoire', hidden: 'hidden' }, [el('p', {}, [el('strong', { texte: 'Indice : ' }), el('span', { html: q.indice })])]);
    carte.appendChild(el('div', { 'class': 'actions', id: 'actions-question' }, [
      el('button', { type: 'button', 'class': 'bouton', id: 'verifier', texte: 'Vérifier', onclick: valider }),
      el('button', { type: 'button', 'class': 'bouton-secondaire', id: 'bouton-indice', texte: 'Afficher un indice', onclick: function () { zoneIndice.hidden = false; this.disabled = true; } })
    ]));
    carte.appendChild(zoneIndice);
    carte.appendChild(retour);
    carte.appendChild(el('div', { id: 'correction' }));
    r.appendChild(carte);
    r.appendChild(el('p', { 'class': 'petit arreter-serie' }, [el('button', { type: 'button', 'class': 'bouton-discret', texte: 'Arrêter la série', onclick: function () { if (etat.resultats.length) ecranBilan(); else ecranReglages(); } })]));
    focusTitre();
    var champFocus = $('#reponse');
    if (champFocus && !tactile()) champFocus.focus({ preventScroll: true });
  }

  /* Étapes à ranger : boutons « monter » et « descendre » (clavier et écran tactile). */
  function dessinerOrdre(q, focus) {
    var liste = etat.listeOrdre;
    liste.innerHTML = '';
    etat.ordre.forEach(function (k, pos) {
      var haut = el('button', { type: 'button', 'class': 'bouton-ordre', 'data-monter': String(pos), 'aria-label': 'Monter l\'étape « ' + texteSimple(q.etapesOrdre[k]) + ' »', texte: '↑', onclick: function () { deplacer(q, pos, -1); } });
      var bas = el('button', { type: 'button', 'class': 'bouton-ordre', 'data-descendre': String(pos), 'aria-label': 'Descendre l\'étape « ' + texteSimple(q.etapesOrdre[k]) + ' »', texte: '↓', onclick: function () { deplacer(q, pos, 1); } });
      if (pos === 0) haut.disabled = true;
      if (pos === etat.ordre.length - 1) bas.disabled = true;
      if (etat.repondu) { haut.disabled = true; bas.disabled = true; }
      liste.appendChild(el('li', { 'class': 'etape-ordre', 'data-etape': String(k) }, [el('span', { 'class': 'etape-ordre-texte', html: q.etapesOrdre[k] }), el('span', { 'class': 'etape-ordre-boutons' }, [haut, bas])]));
    });
    if (focus) {
      var b = liste.querySelector(focus);
      if (b && !b.disabled) b.focus({ preventScroll: true });
    }
  }
  function texteSimple(h) { var d = document.createElement('div'); d.innerHTML = h; return d.textContent; }
  function deplacer(q, pos, sens) {
    var cible = pos + sens;
    if (etat.repondu || cible < 0 || cible >= etat.ordre.length) return;
    var x = etat.ordre[pos]; etat.ordre[pos] = etat.ordre[cible]; etat.ordre[cible] = x;
    dessinerOrdre(q, sens < 0 ? '[data-monter="' + cible + '"]' : '[data-descendre="' + cible + '"]');
  }

  function texteReponse(q) {
    if (q.mode === 'choix') return etat.choix === null ? '' : String(etat.choix);
    if (q.mode === 'multi') return Array.prototype.map.call(racine().querySelectorAll('input[name=reponse-multi]:checked'), function (b) { return b.value; }).join(',');
    if (q.mode === 'ordre') return etat.ordre.join(',');
    return Array.prototype.map.call(racine().querySelectorAll('[data-reponse]'), function (c) { return c.value; }).join(';');
  }

  function valider() {
    if (etat.repondu) return;
    var q = etat.serie[etat.index];
    var retour = $('#retour');
    var res;
    try { res = q.verifier(texteReponse(q)); } catch (e) {
      if (global.console) console.error(e);
      res = { juste: false, statut: 'illisible', message: 'Réponse illisible : vérifie ta saisie.' };
    }
    if (res.statut === 'illisible') {
      retour.className = 'retour info';
      retour.innerHTML = '';
      retour.appendChild(el('p', {}, [el('strong', { texte: 'À corriger : ' }), el('span', { texte: res.message })]));
      return;
    }
    // première réponse fausse : un deuxième essai avant d'afficher la solution
    if (!res.juste && !etat.essai) {
      etat.essai = 1;
      retour.className = 'retour info';
      retour.innerHTML = '';
      retour.appendChild(el('p', {}, [el('strong', { texte: res.statut === 'forme' ? 'Forme non conforme. ' : 'Pas encore. ' }),
        el('span', { texte: (q.mode !== 'choix' && res.message ? res.message + ' ' : '') + 'Cherche ton erreur (tu peux afficher un indice), puis essaie une deuxième fois.' })]));
      if (q.mode === 'choix') {
        var faux1 = racine().querySelectorAll('.choix-reponses .option')[etat.choix];
        if (faux1) { faux1.classList.add('option-fausse'); var in1 = faux1.querySelector('input'); in1.checked = false; in1.disabled = true; }
        etat.choix = null;
      }
      return;
    }
    etat.repondu = true;
    etat.resultats.push({ q: q, juste: res.juste, statut: res.statut, essais: etat.essai + 1 });
    enregistrerResultat(q.compte === false ? q.objectif + ' (plus loin)' : q.objectif, res.juste);
    if (etat.clavier) etat.clavier.element.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    racine().querySelectorAll('[data-reponse]').forEach(function (c) { c.readOnly = true; });
    racine().querySelectorAll('.choix-reponses input').forEach(function (b) { b.disabled = true; });
    if (q.mode === 'ordre') dessinerOrdre(q);
    if (q.mode === 'choix') {
      racine().querySelectorAll('.choix-reponses .option').forEach(function (lab, i) {
        if (q.choix[i].juste) lab.classList.add('option-juste');
        else if (i === etat.choix) lab.classList.add('option-fausse');
        else lab.classList.remove('option-fausse');
      });
    }
    if (q.mode === 'multi') {
      racine().querySelectorAll('.choix-multiples .option').forEach(function (lab, i) {
        var coche = lab.querySelector('input').checked;
        if (q.choix[i].juste) lab.classList.add('option-juste');
        else if (coche) lab.classList.add('option-fausse');
      });
    }
    $('#verifier').hidden = true;
    $('#bouton-indice').hidden = true;
    retour.className = 'retour ' + (res.juste ? 'juste' : 'faux');
    retour.innerHTML = '';
    if (res.juste) retour.appendChild(el('p', {}, [el('strong', { texte: etat.essai ? 'Juste au deuxième essai !' : 'Juste !' }), res.message ? el('span', { texte: ' ' + res.message }) : null]));
    else {
      retour.appendChild(el('p', {}, [el('strong', { texte: res.statut === 'forme' ? 'Forme non conforme. ' : 'Pas tout à fait. ' }), el('span', { texte: res.message })]));
      if (q.attenduHtml && q.mode !== 'choix') retour.appendChild(el('p', {}, [el('span', { texte: q.mode === 'ordre' ? 'Ordre attendu :' : 'Réponse attendue : ' }), q.mode === 'ordre' ? el('br') : null, el('span', { 'class': q.mode === 'nombre' ? 'maths' : '', html: q.attenduHtml })]));
    }
    afficherCorrection(q, !res.juste);
    var suivant = el('button', { type: 'button', 'class': 'bouton', id: 'suivant', texte: etat.index + 1 < etat.serie.length ? 'Question suivante' : 'Voir le bilan', onclick: function () {
      etat.index++;
      if (etat.index < etat.serie.length) afficherQuestion(); else ecranBilan();
    } });
    $('#actions-question').appendChild(suivant);
    suivant.focus({ preventScroll: true });
  }

  function afficherCorrection(q, ouvert) {
    var details = el('details', { 'class': 'correction' });
    if (ouvert) details.open = true;
    details.appendChild(el('summary', { texte: 'Correction détaillée' }));
    var ol = el('ol', { 'class': 'etapes' });
    q.etapes.forEach(function (e) {
      ol.appendChild(el('li', {}, [
        el('span', { 'class': 'etape-titre', texte: e.titre }),
        el('span', { 'class': 'etape-texte', html: e.texte }),
        e.calcul ? el('span', { 'class': 'etape-calcul', html: e.calcul }) : null
      ]));
    });
    details.appendChild(ol);
    if (q.verification) details.appendChild(el('p', { 'class': 'verification', html: q.verification }));
    if (q.rubrique) details.appendChild(el('p', { 'class': 'renvoi', texte: 'Voir l\'aide-mémoire, rubrique « ' + q.rubrique + ' ».' }));
    $('#correction').appendChild(details);
  }

  /* ---------- Écran 4 : bilan ---------- */
  function ecranBilan() {
    etat.ecran = 'bilan';
    var r = vider();
    var comptes = etat.resultats.filter(function (x) { return x.q.compte !== false; });
    var reussis = comptes.filter(function (x) { return x.juste; }).length;
    r.appendChild(el('h2', { texte: 'Bilan de la série' }));
    if (comptes.length) r.appendChild(el('p', { 'class': 'score' }, [el('strong', { texte: reussis + ' / ' + comptes.length }), ' réponse' + (reussis > 1 ? 's' : '') + ' juste' + (reussis > 1 ? 's' : '') + (comptes.length < etat.resultats.length ? ' (sans les questions « Pour aller plus loin »)' : '') + '.']));
    else {
      var libres = etat.resultats.filter(function (x) { return x.juste; }).length;
      r.appendChild(el('p', { 'class': 'score' }, ['Entraînement facultatif « Pour aller plus loin » : ', el('strong', { texte: libres + ' / ' + etat.resultats.length }), ' (non compté dans le bilan).']));
    }
    var parObj = {};
    etat.resultats.forEach(function (x) {
      var k = x.q.objectif;
      if (!parObj[k]) parObj[k] = { titre: x.q.objectifTitre, n: 0, j: 0, compte: x.q.compte !== false };
      parObj[k].n++; if (x.juste) parObj[k].j++;
    });
    var table = el('table', { 'class': 'table-bilan' });
    table.appendChild(el('caption', { texte: 'Réussites par objectif' }));
    table.appendChild(el('thead', {}, [el('tr', {}, [el('th', { scope: 'col', texte: 'Objectif' }), el('th', { scope: 'col', texte: 'Réussites' })])]));
    var tb = el('tbody');
    Object.keys(parObj).forEach(function (k) {
      var o = parObj[k];
      tb.appendChild(el('tr', { 'class': o.j === o.n ? 'bilan-ok' : o.j === 0 ? 'bilan-ko' : 'bilan-moyen' }, [el('td', {}, [o.titre, o.compte ? null : el('span', { 'class': 'etiquette etiquette-plus-loin', texte: 'non compté' })]), el('td', { 'class': 'nombre-bilan', texte: o.j + ' / ' + o.n })]));
    });
    table.appendChild(tb);
    r.appendChild(el('div', { 'class': 'table-defilante' }, [table]));
    var ratees = etat.resultats.filter(function (x) { return !x.juste; }).map(function (x) { return x.q; });
    var conseil = reussis === comptes.length && reussis ? 'Bravo ! Tu peux augmenter la difficulté.' : (ratees.length ? 'Relis la correction des questions ratées, puis refais-les.' : '');
    if (conseil) r.appendChild(el('p', { texte: conseil }));
    var actions = el('div', { 'class': 'actions' });
    if (ratees.length) actions.appendChild(el('button', { type: 'button', 'class': 'bouton', id: 'refaire', texte: 'Refaire les questions ratées (' + ratees.length + ')', onclick: function () { demarrerSerie(ratees); } }));
    actions.appendChild(el('button', { type: 'button', 'class': ratees.length ? 'bouton-secondaire' : 'bouton', id: 'nouvelle', texte: 'Nouvelle série', onclick: function () {
      var profil = Profil.get();
      if (!profil || !etat.module) { ecranModules(); return; }
      demarrerSerie(A.creerSerie({ module: etat.module, profil: profil, difficulte: etat.difficulte, objectifs: etat.choisis }));
    } }));
    actions.appendChild(el('button', { type: 'button', 'class': 'bouton-secondaire', texte: 'Changer les réglages', onclick: ecranReglages }));
    actions.appendChild(el('button', { type: 'button', 'class': 'bouton-discret', id: 'autres-modules', texte: 'Autres modules', onclick: ecranModules }));
    r.appendChild(actions);
    r.appendChild(el('p', { 'class': 'petit', texte: 'Tes résultats restent sur cet appareil (aucun nom, aucun envoi).' }));
    focusTitre();
  }

  /* ---------- Démarrage ---------- */
  function demarrer() {
    ecranModules();
    Profil.onChange(function () {
      if (etat.ecran === 'question' || etat.ecran === 'reglages') {
        etat.choisis = null;
        if (etat.ecran === 'reglages') ecranReglages();
        else {
          ecranModules();
          racine().insertBefore(el('div', { 'class': 'retour info', role: 'status' }, [el('p', { texte: 'Ton année ou ton niveau a changé : choisis à nouveau un module.' })]), racine().firstChild);
        }
      } else if (etat.ecran === 'modules') ecranModules();
    });
  }

  // accès pour les tests automatiques de l'interface (aucune donnée personnelle)
  global.GeoApp = { etat: etat, questionCourante: function () { return etat.serie[etat.index]; }, demarrerSerie: demarrerSerie };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})(window);
