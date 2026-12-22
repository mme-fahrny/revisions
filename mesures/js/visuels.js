/*
 * mesures/js/visuels.js — outils visuels manipulables (navigateur seulement)
 * ---------------------------------------------------------------------------
 *   MesuresVisuels.creer(def) -> { element }
 *
 *   def.type :
 *     'tableau'  tableau de conversion : { unites, rangs (colonnes par unité), valeur, unite, egales: [{ u, e }] }
 *                l'élève place le chiffre des unités, puis choisit l'unité demandée
 *     'disque'   disque des minutes : l'élève colorie une partie décimale de l'heure
 *     (autres)   scènes des modules B à G : voir scenes.js
 *     'frise'    frise du temps : { debut (minutes) }, l'élève avance par bonds
 * Aucun outil n'écrit la réponse : l'élève la lit, puis la note dans le champ.
 * Tous les contrôles sont des boutons ou des curseurs (toucher, souris, clavier).
 */
(function (global) {
  'use strict';

  var O = global.MesuresOutils;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var compteur = 0;

  function el(nom, attrs, enfants) {
    var n = document.createElement(nom);
    for (var k in attrs || {}) {
      if (k === 'texte') n.textContent = attrs[k];
      else if (k === 'html') n.innerHTML = attrs[k];
      else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) n.setAttribute(k, attrs[k]);
    }
    (enfants || []).forEach(function (e) { if (e) n.appendChild(typeof e === 'string' ? document.createTextNode(e) : e); });
    return n;
  }
  function svg(nom, attrs) {
    var n = document.createElementNS(SVGNS, nom);
    for (var k in attrs || {}) { if (k === 'texte') n.textContent = attrs[k]; else n.setAttribute(k, attrs[k]); }
    return n;
  }

  /* =====================================================================
   * Tableau de conversion
   * ===================================================================== */
  function tableau(def) {
    var r = def.rangs, n = def.unites.length * r;
    var parties = def.valeur.replace(/'/g, '').split(','), ent = parties[0], dec = parties[1] || '';
    function vraie(u) { var e = (def.egales || []).filter(function (x) { return x.u === u; })[0]; return e ? e.e : u; }
    var bonne = def.unites.indexOf(vraie(def.unite)) * r + r - 1; // colonne du chiffre des unités
    var chiffre = ent[ent.length - 1];
    var etat = { place: false, cible: null };

    var racine = el('div', { 'class': 'outil outil-tableau' });
    if ((def.egales || []).length) racine.appendChild(el('p', { 'class': 'rappel-outil', texte: 'Rappel : ' + def.egales.map(function (x) { return '1 ' + x.u + ' = 1 ' + x.e; }).join(' ; ') + '.' }));
    var table = el('table', { 'class': 'tableau-conversion rangs-' + r });
    racine.appendChild(el('div', { 'class': 'table-defilante' }, [table]));
    var message = el('p', { 'class': 'message-outil', 'aria-live': 'polite' });
    racine.appendChild(message);
    racine.appendChild(el('div', { 'class': 'actions actions-outil' }, [
      el('button', { type: 'button', 'class': 'bouton-discret', 'data-action': 'recommencer', texte: 'Vider le tableau', onclick: function () { etat = { place: false, cible: null }; dire('Touche la case où placer le chiffre des unités, ' + chiffre + ', de ' + def.valeur + '.', ''); dessiner(); } })
    ]));
    function dire(t, classe) { message.textContent = t; message.className = 'message-outil ' + classe; }

    function contenu(c) {
      if (!etat.place) return '';
      var k = c - bonne; // 0 = unités, négatif = dizaines…, positif = dixièmes…
      var ch = k <= 0 ? ent[ent.length - 1 + k] : dec[k - 1];
      if (ch !== undefined) return ch;
      if (etat.cible === null) return '';
      var premier = bonne - ent.length + 1, dernier = bonne + dec.length;
      return (c >= etat.cible && c < premier) || (c > dernier && c <= etat.cible) ? '0' : '';
    }
    function poser(c) {
      if (c === bonne) { etat.place = true; dire('Nombre placé. Touche maintenant l\'unité demandée, en haut du tableau.', 'juste'); }
      else if (Math.floor(c / r) === Math.floor(bonne / r)) dire('Bonne unité, mais chaque unité occupe ' + r + ' colonnes : le chiffre des unités se place dans celle de droite.', 'faux');
      else dire('Le nombre est donné en ' + def.unite + ' : c\'est dans cette colonne que se place le chiffre des unités.', 'faux');
      dessiner();
    }
    function viser(i) {
      if (!etat.place) { dire('Place d\'abord le nombre dans le tableau.', 'faux'); return; }
      etat.cible = i * r + r - 1;
      dire('La virgule est maintenant dans la colonne ' + def.unites[i] + '. Lis le nombre, puis écris-le dans le champ.', 'info');
      dessiner();
    }
    function dessiner() {
      table.innerHTML = '';
      var tete = el('tr');
      def.unites.forEach(function (u, i) {
        tete.appendChild(el('th', { scope: 'colgroup', colspan: r }, [el('button', { type: 'button', 'class': 'unite-tableau', 'data-unite': u, 'aria-pressed': String(etat.cible === i * r + r - 1), texte: u, onclick: function () { viser(i); } })]));
      });
      table.appendChild(el('thead', {}, [tete]));
      var ligne = el('tr'), virgule = etat.place ? (etat.cible === null ? bonne : etat.cible) : -1;
      for (var c = 0; c < n; c++) (function (col) {
        var t = contenu(col), suite = false;
        for (var k = col + 1; k < n; k++) if (contenu(k) !== '') suite = true;
        var vir = col === virgule && suite;
        ligne.appendChild(el('td', { 'class': (col % r === r - 1 ? 'fin-unite' : '') + (vir ? ' avec-virgule' : '') }, [
          el('button', { type: 'button', 'class': 'case-tableau', 'data-case': col, 'aria-label': 'Colonne ' + (r > 1 ? (col % r + 1) + ' de ' : '') + def.unites[Math.floor(col / r)] + (t ? ' : ' + t + (vir ? ' virgule' : '') : ', vide'), html: '<span>' + t + '</span>' + (vir ? '<span class="virgule-tableau">,</span>' : ''), onclick: function () { poser(col); } })
        ]));
      })(c);
      table.appendChild(el('tbody', {}, [ligne]));
    }
    dire('Touche la case où placer le chiffre des unités, ' + chiffre + ', de ' + def.valeur + '.', '');
    dessiner();
    return { element: racine };
  }

  /* =====================================================================
   * Disque des minutes
   * ===================================================================== */
  function disque() {
    var id = 'disque-' + (++compteur), R = 92, C = 130;
    var racine = el('div', { 'class': 'outil outil-disque' });
    var s = svg('svg', { viewBox: '0 0 260 260', role: 'img', 'aria-label': 'Disque gradué de 0 à 60 minutes', 'class': 'svg-disque' });
    function pt(m, ray) { var a = m / 60 * 2 * Math.PI; return [C + ray * Math.sin(a), C - ray * Math.cos(a)]; }
    s.appendChild(svg('circle', { cx: C, cy: C, r: R, 'class': 'fond-disque' }));
    var part = svg('path', { 'class': 'part-disque', d: '' }), plein = svg('circle', { cx: C, cy: C, r: R, 'class': 'part-disque', visibility: 'hidden' });
    s.appendChild(part); s.appendChild(plein);
    for (var m = 0; m < 60; m++) {
      var g = m % 5 === 0, a = pt(m, R), b = pt(m, g ? R - 12 : R - 6);
      s.appendChild(svg('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'class': g ? 'grande-graduation' : 'petite-graduation' }));
      if (g) { var t = pt(m, R + 17); s.appendChild(svg('text', { x: t[0], y: t[1] + 5, 'class': 'texte-disque', texte: m === 0 ? '60' : String(m) })); }
    }
    s.appendChild(svg('circle', { cx: C, cy: C, r: 3, 'class': 'centre-disque' }));
    var sortie = el('output', { 'class': 'valeur-disque', 'for': id });
    var curseur = el('input', { type: 'range', min: '0', max: '1', step: '0.05', value: '0', id: id });
    function maj() {
      var v = Math.round(Number(curseur.value) * 100) / 100, f = pt(v * 60, R);
      sortie.textContent = 'Partie colorée : ' + O.Maths.formaterNombre(v) + ' h';
      plein.setAttribute('visibility', v >= 1 ? 'visible' : 'hidden');
      part.setAttribute('d', v > 0 && v < 1 ? 'M' + C + ' ' + C + 'L' + C + ' ' + (C - R) + 'A' + R + ' ' + R + ' 0 ' + (v > 0.5 ? 1 : 0) + ' 1 ' + f[0].toFixed(2) + ' ' + f[1].toFixed(2) + 'Z' : '');
    }
    curseur.addEventListener('input', maj);
    racine.appendChild(el('div', { 'class': 'cadre-disque' }, [s]));
    racine.appendChild(el('label', { 'for': id, 'class': 'etiquette-champ', texte: 'Partie de l\'heure à colorier' }));
    racine.appendChild(curseur);
    racine.appendChild(sortie);
    maj();
    return { element: racine };
  }

  /* =====================================================================
   * Frise du temps
   * ===================================================================== */
  function frise(def) {
    var bonds = [];
    var racine = el('div', { 'class': 'outil outil-frise' });
    var piste = el('ol', { 'class': 'piste-frise', 'aria-label': 'Bonds effectués', 'aria-live': 'polite' });
    var boutons = el('div', { 'class': 'boutons-frise' });
    function heure() { return def.debut + bonds.reduce(function (a, b) { return a + b; }, 0); }
    function texteBond(b) { return '+ ' + (b % 60 === 0 ? b / 60 + ' h' : b + ' min'); }
    function ajouter(b) { if (bonds.length < 24) { bonds.push(b); dessiner(); } }
    var pleine = el('button', { type: 'button', 'class': 'bouton-secondaire', 'data-bond': 'pleine', texte: 'Jusqu\'à l\'heure pleine', onclick: function () { ajouter(60 - heure() % 60); } });
    boutons.appendChild(pleine);
    [60, 10, 5, 1].forEach(function (b) { boutons.appendChild(el('button', { type: 'button', 'class': 'bouton-secondaire', 'data-bond': b, texte: texteBond(b), onclick: function () { ajouter(b); } })); });
    var annuler = el('button', { type: 'button', 'class': 'bouton-discret', 'data-bond': 'annuler', texte: 'Annuler le dernier bond', onclick: function () { bonds.pop(); dessiner(); } });
    boutons.appendChild(annuler);
    function dessiner() {
      piste.innerHTML = '';
      piste.appendChild(el('li', { 'class': 'arret-frise', texte: O.texteHeure(def.debut) }));
      var h = def.debut;
      // les petits bonds identiques qui se suivent sont regroupés
      var groupes = [];
      bonds.forEach(function (b) { var d = groupes[groupes.length - 1]; if (d && d.b === b) d.n++; else groupes.push({ b: b, n: 1 }); });
      groupes.forEach(function (g) {
        h += g.b * g.n;
        piste.appendChild(el('li', { 'class': 'bond-frise', texte: texteBond(g.b * g.n) }));
        piste.appendChild(el('li', { 'class': 'arret-frise', texte: O.texteHeure(h) }));
      });
      pleine.disabled = heure() % 60 === 0;
      annuler.disabled = !bonds.length;
    }
    racine.appendChild(piste);
    racine.appendChild(boutons);
    dessiner();
    return { element: racine };
  }

  /* =====================================================================
   * Scènes des modules B à G (voir scenes.js) : un dessin et ses réglages
   * ===================================================================== */
  function scene(def) {
    var S = global.MesuresScenes.SCENES[def.type], regl = S.reglages(def), v = regl.map(function (r) { return r.val; });
    var racine = el('div', { 'class': 'outil outil-scene' }), dessin = el('div', { 'class': 'dessin-scene' });
    var message = el('p', { 'class': 'message-outil', 'aria-live': 'polite' });
    racine.appendChild(dessin);
    regl.forEach(function (r, i) {
      var id = 'reglage-' + (++compteur);
      if (r.options) {
        var g = el('div', { 'class': 'boutons-frise', role: 'group', 'aria-label': r.nom });
        r.options.forEach(function (t, k) { g.appendChild(el('button', { type: 'button', 'class': 'bouton-secondaire option-scene', 'data-reglage': i, 'data-valeur': k, 'aria-pressed': String(k === r.val), texte: t, onclick: function () { v[i] = k; Array.prototype.forEach.call(g.children, function (b, j) { b.setAttribute('aria-pressed', String(j === k)); }); maj(); } })); });
        racine.appendChild(g);
        return;
      }
      var sortie = el('output', { 'class': 'valeur-scene', 'for': id, texte: r.dit(r.val) });
      racine.appendChild(el('label', { 'for': id, 'class': 'etiquette-champ' }, [r.nom + (r.dit(r.val) ? ' : ' : ''), sortie]));
      var c = el('input', { type: 'range', id: id, min: r.min, max: r.max, step: r.pas, value: r.val, 'data-reglage': i });
      c.addEventListener('input', function () { v[i] = Math.round(Number(c.value) * 1000) / 1000; sortie.textContent = r.dit(v[i]); maj(); });
      racine.appendChild(c);
    });
    racine.appendChild(message);
    function maj() {
      var d = S.dessin(def, v);
      dessin.innerHTML = global.MesuresGeo.svg(d.els, Object.assign({ alt: 'Figure à manipuler' }, d.opts));
      message.textContent = d.texte; message.className = 'message-outil ' + d.classe;
    }
    maj();
    return { element: racine };
  }

  global.MesuresVisuels = {
    creer: function (def) {
      if (global.MesuresScenes.SCENES[def.type]) return scene(def);
      switch (def.type) {
        case 'tableau': return tableau(def);
        case 'disque': return disque(def);
        case 'frise': return frise(def);
      }
      throw new Error('Outil visuel inconnu : ' + def.type);
    }
  };
})(window);
