/*
 * geometrie/js/apercu.js — aperçu pour l'enseignante
 * -------------------------------------------------
 * Affiche, pour un module, un niveau et une difficulté, UN exemple de chaque modèle
 * de question de chaque objectif, avec la réponse attendue, les rétroactions, l'indice
 * et la correction. Utilise les vrais générateurs (Geo.creerDepuis) : l'aperçu
 * reste donc à jour quand l'appli change. Page non liée depuis l'accueil des élèves.
 */
(function (global) {
  'use strict';
  var A = global.Geo, O = A.Outils, doc = global.document;

  var etat = { module: 'A', niveau: 1, difficulte: 1 };
  var NOMS_ANNEE = { 9: '9e', 10: '10e', 11: '11e' };

  function el(nom, attrs, enfants) {
    var e = doc.createElement(nom);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'texte') e.textContent = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'onclick') e.addEventListener('click', attrs[k]);
      else e.setAttribute(k, attrs[k]);
    });
    (enfants || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    return e;
  }

  function htmlPiege(q, pg) {
    return O.hm(O.tn(pg.valeur) + (q.suffixe ? (q.suffixe === '°' ? '°' : O.NBSP + q.suffixe) : ''));
  }

  /** Une question du modèle m (mêmes règles que dans une série). */
  function tirer(o, m) {
    return A.creerDepuis(o, m, new O.Maths.Alea(), etat.difficulte, { annee: o.annee, niveau: etat.niveau });
  }

  function carte(o, m, numero) {
    var art = el('article', { 'class': 'q-apercu' });
    function remplir() {
      art.textContent = '';
      var q;
      try { q = tirer(o, m); } catch (e) {
        art.appendChild(el('p', { 'class': 'erreur-apercu', texte: 'Erreur du générateur : ' + e.message }));
        return;
      }
      art.appendChild(el('div', { 'class': 'meta-apercu' }, [
        el('span', { 'class': 'no', texte: String(numero) }),
        el('span', { 'class': 'type', texte: q.modele }),
        el('button', { type: 'button', 'class': 'bouton-discret', texte: 'Autre exemple', onclick: remplir })
      ]));
      art.appendChild(el('div', { 'class': 'enonce', html: q.enonce }));
      if (q.figure) art.appendChild(el('div', { 'class': 'zone-figure', html: q.figure }));
      if (q.consigne) art.appendChild(el('p', { 'class': 'consigne', html: q.consigne }));
      if (q.mode === 'choix' || q.mode === 'multi') {
        if (q.mode === 'multi') art.appendChild(el('p', { 'class': 'note-suffixe', texte: 'Cases à cocher : l\'élève doit cocher toutes les propositions justes, et seulement elles.' }));
        var ol = el('ol', { 'class': 'choix-apercu', type: 'A' });
        q.choix.forEach(function (c) {
          ol.appendChild(el('li', { 'class': c.juste ? 'ok' : 'ko' }, [
            el('div', { html: c.h }),
            c.juste ? el('p', { 'class': 'fb ok', html: (q.mode === 'multi' ? 'À cocher' : 'Bonne réponse') + (c.message ? ' : ' + O.echapper(c.message) : '') })
              : (c.message ? el('p', { 'class': 'fb', html: 'Rétroaction : ' + O.echapper(c.message) }) : null)
          ]));
        });
        art.appendChild(ol);
      } else if (q.mode === 'ordre') {
        var oa = el('ol', { 'class': 'choix-apercu', type: 'A' });
        q.etapesOrdre.forEach(function (h) { oa.appendChild(el('li', {}, [el('div', { html: h })])); });
        art.appendChild(el('p', { 'class': 'note-suffixe', texte: 'Étapes telles qu\'elles sont affichées (mélangées) ; l\'élève les range avec des flèches.' }));
        art.appendChild(oa);
        art.appendChild(el('p', { 'class': 'attendu', html: '<b>Ordre attendu</b><br>' + q.attenduHtml }));
      } else {
        art.appendChild(el('p', { 'class': 'attendu', html: '<b>Réponse attendue</b> ' + q.attenduHtml + (q.suffixe ? ' <span class="note-suffixe">(l\'unité « ' + O.echapper(q.suffixe) + ' » est déjà affichée à côté du champ : l\'élève n\'écrit que le nombre)</span>' : '') }));
        var pieges = (q.pieges || []).filter(function (pg) { return pg.message; });
        if (pieges.length) {
          var ul = el('ul', { 'class': 'pieges-apercu' });
          pieges.forEach(function (pg) { ul.appendChild(el('li', { html: '<b>Si l\'élève répond ' + htmlPiege(q, pg) + '</b> : ' + O.echapper(pg.message) })); });
          art.appendChild(ul);
        }
      }
      var det = el('details', {}, [el('summary', { texte: 'Indice, correction et renvoi' })]);
      if (q.indice) det.appendChild(el('p', { html: '<b>Indice</b> : ' + q.indice }));
      var etapes = el('ol', { 'class': 'etapes' });
      (q.etapes || []).forEach(function (e) {
        etapes.appendChild(el('li', {}, [
          el('span', { 'class': 'etape-titre', texte: e.titre + ' ' }),
          el('span', { 'class': 'etape-texte', html: e.texte }),
          e.calcul ? el('div', { 'class': 'etape-calcul', html: e.calcul }) : null
        ]));
      });
      det.appendChild(etapes);
      if (q.verification) det.appendChild(el('p', { 'class': 'verification', html: q.verification }));
      if (q.rubrique) det.appendChild(el('p', { 'class': 'renvoi', texte: 'Voir l\'aide-mémoire, rubrique « ' + q.rubrique + ' ».' }));
      art.appendChild(det);
    }
    remplir();
    return art;
  }

  function afficher() {
    var zone = doc.getElementById('apercu'), sommaire = doc.getElementById('sommaire');
    zone.textContent = ''; sommaire.textContent = '';
    var mod = A.MODULES.filter(function (m) { return m.id === etat.module; })[0];
    doc.getElementById('titre-apercu').textContent = 'Module ' + mod.id + ' – ' + mod.titre + ' · niveau ' + etat.niveau + ' · difficulté ' + etat.difficulte;
    var pal = A.palier(etat.difficulte, etat.niveau);
    doc.getElementById('palier-apercu').textContent = 'Palier D' + pal + ' sur 5 (' + (pal === 1 ? 'niveau 1 seulement' : pal === 5 ? 'niveau 2 seulement' : 'difficulté ' + pal + ' au niveau 1, difficulté ' + (pal - 1) + ' au niveau 2') + ') : ' + mod.paliers[pal - 1];
    var objectifs = A.objectifs.filter(function (o) { return o.module === etat.module && o.niveaux.indexOf(etat.niveau) >= 0; });
    var numero = 0;
    [9, 10, 11].forEach(function (annee) {
      var liste = objectifs.filter(function (o) { return o.annee === annee; });
      if (!liste.length) return;
      sommaire.appendChild(el('a', { href: '#annee-' + annee, texte: NOMS_ANNEE[annee] + ' (' + liste.length + ' objectifs)' }));
      var section = el('section', { id: 'annee-' + annee }, [el('h2', { texte: 'Objectifs de ' + NOMS_ANNEE[annee] })]);
      liste.forEach(function (o) {
        var plusLoin = (o.plusLoin || []).indexOf(etat.niveau) >= 0;
        section.appendChild(el('div', { 'class': 'objectif-apercu' }, [
          el('h3', { texte: o.titre }),
          el('p', { 'class': 'etiquettes' }, [
            el('span', { 'class': 'etiquette', texte: o.id }),
            el('span', { 'class': 'etiquette', texte: o.niveaux.length === 2 ? 'niveaux 1 et 2' : 'niveau ' + o.niveaux[0] + ' seulement' }),
            plusLoin ? el('span', { 'class': 'etiquette etiquette-plus-loin', texte: 'Pour aller plus loin (non compté)' }) : null
          ])
        ]));
        o.modeles.forEach(function (m) {
          var p = A.palier(etat.difficulte, etat.niveau), dec = etat.niveau === 2 ? 1 : 0;
          if ((m.pMin && p < m.pMin) || (m.pMax && p > m.pMax)) {
            section.appendChild(el('p', { 'class': 'absent', texte: 'Modèle « ' + m.nom + ' » : ' + (m.pMin && p < m.pMin ? (m.pMin - dec > 4 ? 'proposé seulement au niveau 2.' : 'proposé seulement dès la difficulté ' + (m.pMin - dec) + '.') : 'proposé seulement jusqu\'à la difficulté ' + (m.pMax - dec) + '.') }));
            return;
          }
          numero++;
          section.appendChild(carte(o, m, numero));
        });
      });
      zone.appendChild(section);
    });
  }

  function boutons(groupe, valeurs) {
    var conteneur = doc.querySelector('[data-groupe="' + groupe + '"]');
    valeurs.forEach(function (v) {
      var b = el('button', { type: 'button', 'aria-pressed': String(etat[groupe] === v.valeur), texte: v.texte, onclick: function () {
        etat[groupe] = v.valeur;
        Array.prototype.forEach.call(conteneur.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        afficher();
      } });
      conteneur.appendChild(b);
    });
  }

  boutons('module', A.MODULES.filter(function (m) { return m.pret; }).map(function (m) { return { valeur: m.id, texte: m.id + ' – ' + m.titre }; }));
  boutons('niveau', [{ valeur: 1, texte: 'Niveau 1' }, { valeur: 2, texte: 'Niveau 2' }]);
  boutons('difficulte', [1, 2, 3, 4].map(function (d) { return { valeur: d, texte: String(d) }; }));
  doc.getElementById('tout-retirer').addEventListener('click', afficher);
  afficher();
})(typeof globalThis !== 'undefined' ? globalThis : this);
