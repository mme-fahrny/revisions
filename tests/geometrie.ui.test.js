/*
 * Test de l'interface de l'appli « Géométrie » avec Playwright.
 * Lancer :  node tests/geometrie.ui.test.js   (Playwright et Chromium doivent être installés)
 *
 * À 360 px et 1280 px, en thème clair et sombre : une série complète par module prêt
 * (des réponses fausses, donc avec deuxième essai), « Refaire les questions ratées »,
 * chaque mode de réponse (choix, cases à cocher, étapes à ranger, nombre) et les figures,
 * la page d'aperçu. On vérifie : aucune erreur dans la console, aucun
 * défilement horizontal, pas de solution avant le deuxième essai.
 * Captures d'écran dans le dossier CAPTURES (variable d'environnement), sinon aucune.
 */
'use strict';
var http = require('http');
var fs = require('fs');
var path = require('path');
var playwright;
try { playwright = require('playwright'); } catch (e) {
  console.log('Playwright n\'est pas installé : test de l\'interface ignoré.');
  process.exit(0);
}

var RACINE = path.join(__dirname, '..');
var CAPTURES = process.env.CAPTURES || '';
var TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8' };

function serveur() {
  return new Promise(function (ok) {
    var s = http.createServer(function (req, res) {
      var url = decodeURIComponent(req.url.split('?')[0]);
      if (url.endsWith('/')) url += 'index.html';
      var f = path.join(RACINE, url);
      if (f.indexOf(RACINE) !== 0 || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
      fs.createReadStream(f).pipe(res);
    });
    s.listen(0, function () { ok(s); });
  });
}

var echecs = 0, reussis = 0;
function verifier(cond, msg) { if (cond) reussis++; else { echecs++; console.error('ÉCHEC  ' + msg); } }
async function capture(page, nom) { if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, nom + '.png'), fullPage: true }); }

async function pasDeDefilement(page, contexte) {
  var d = await page.evaluate(function () {
    return { doc: document.documentElement.scrollWidth, body: document.body.scrollWidth, w: window.innerWidth };
  });
  verifier(d.doc <= d.w + 1 && d.body <= d.w + 1, 'défilement horizontal (' + contexte + ') : ' + JSON.stringify(d));
}

/** Toucher un élément au doigt (événements tactiles simulés par Playwright). */
async function toucher(page, sel) {
  var loc = typeof sel === 'string' ? page.locator(sel).first() : sel;
  await loc.scrollIntoViewIfNeeded();
  await loc.tap();
}


/** Range les étapes affichées dans l'ordre donné, avec les boutons « monter ». */
async function ranger(page, cible) {
  for (var pos = 0; pos < cible.length; pos++) {
    var j = await page.evaluate(function (k) { return window.GeoApp.etat.ordre.indexOf(k); }, cible[pos]);
    for (; j > pos; j--) await toucher(page, '[data-monter="' + j + '"]');
  }
  var o = await page.evaluate(function () { return window.GeoApp.etat.ordre.join(','); });
  verifier(o === cible.join(','), 'rangement des étapes : ' + o + ' au lieu de ' + cible.join(','));
}

async function saisir(page, mode, t) {
  if (mode === 'choix') await toucher(page, 'label[for="choix-' + t + '"]');
  else if (mode === 'multi') {
    var voulues = t.split(',');
    var n = await page.locator('input[name=reponse-multi]').count();
    for (var i = 0; i < n; i++) {
      var coche = await page.isChecked('#multi-' + i);
      if (coche !== (voulues.indexOf(String(i)) >= 0)) await toucher(page, 'label[for="multi-' + i + '"]');
    }
  } else if (mode === 'ordre') await ranger(page, t.split(',').map(Number));
  else await page.locator('[data-reponse="0"]').fill(t);
}

async function repondre(page, mode, ctx) { // mode : 'juste', 'faux' (deux fois) ou 'corrige' (faux puis juste)
  var info = await page.evaluate(function (mode) {
    var q = window.GeoApp.questionCourante(), ex = q.exemples();
    return { mode: q.mode, id: q.objectif, essais: mode === 'juste' ? [ex.justes[0]] : [ex.faux[0], mode === 'corrige' ? ex.justes[0] : ex.faux[1] || ex.faux[0]] };
  }, mode);
  for (var k = 0; k < info.essais.length; k++) {
    await saisir(page, info.mode, info.essais[k]);
    await toucher(page, '#verifier');
    if (k === 0 && info.essais.length === 2) {
      verifier(/info/.test(await page.getAttribute('#retour', 'class')) && /deuxième fois/.test(await page.textContent('#retour')), 'deuxième essai non proposé (' + ctx + ' ' + info.id + ')');
      verifier(await page.locator('.correction, .option-juste').count() === 0 && !/attendu/.test(await page.textContent('#retour')), 'solution montrée avant le deuxième essai (' + info.id + ')');
      if (info.mode === 'choix') verifier(await page.isDisabled('#choix-' + info.essais[0]), 'la réponse fausse reste sélectionnable (' + info.id + ')');
    }
  }
  var bon = mode !== 'faux', texte = await page.textContent('#retour');
  verifier(new RegExp(bon ? 'juste' : 'faux').test(await page.getAttribute('#retour', 'class')), 'verdict inattendu (' + ctx + ' ' + info.id + ' ' + mode + ') : ' + JSON.stringify(info) + ' ' + texte);
  if (mode === 'corrige') verifier(/deuxième essai/.test(texte), 'réussite au deuxième essai non signalée');
  verifier(await page.locator('.correction').count() === 1, 'correction absente (' + info.id + ')');
  if (info.mode === 'ordre') verifier(await page.locator('.bouton-ordre:not([disabled])').count() === 0, 'étapes encore déplaçables après la correction');
}

async function figure(page, ctx) {
  var a = await page.evaluate(function () { return !!window.GeoApp.questionCourante().figure; });
  if (a) {
    var b = await page.locator('.zone-figure svg.figure-geo').boundingBox();
    verifier(b && b.width > 150 && b.height > 80, 'figure absente ou trop petite (' + ctx + ') ' + JSON.stringify(b));
  }
}

async function serie(page, module, ctx) {
  await toucher(page, '[data-module="' + module + '"]');
  await page.waitForSelector('#commencer');
  await pasDeDefilement(page, ctx + ' réglages');
  await capture(page, ctx + '-' + module + '-reglages');
  await toucher(page, 'text=Tout cocher');
  await toucher(page, '#commencer');
  var modes = ['juste', 'corrige', 'faux'], justes = 0;
  for (var i = 0; i < 10; i++) {
    await page.waitForSelector('#verifier');
    await pasDeDefilement(page, ctx + ' question ' + (i + 1));
    await figure(page, ctx);
    await repondre(page, modes[i % 3], ctx);
    if (modes[i % 3] !== 'faux') justes++;
    await pasDeDefilement(page, ctx + ' correction ' + (i + 1));
    if (i < 3) await capture(page, ctx + '-' + module + '-q' + (i + 1));
    await toucher(page, '#suivant');
  }
  await page.waitForSelector('.table-bilan');
  verifier((await page.textContent('.score')).trim().indexOf(justes + ' / 10') === 0, 'score : ' + await page.textContent('.score'));
  await pasDeDefilement(page, ctx + ' bilan');
  await capture(page, ctx + '-' + module + '-bilan');
  await toucher(page, '#refaire');
  for (var k = 0; k < 10 - justes; k++) { await page.waitForSelector('#verifier'); await repondre(page, 'juste', ctx + ' refaire'); await toucher(page, '#suivant'); }
  await page.waitForSelector('.table-bilan');
  await toucher(page, '#autres-modules');
}

/** Un exemple de chaque modèle du module (tous les modes de réponse, toutes les figures), avec deuxième essai. */
async function tousLesModeles(page, ctx, niveau) {
  var n = await page.evaluate(function (niveau) {
    var A = window.Geo, al = new Maths.Alea(4321), qs = [];
    A.objectifs.filter(function (o) { return o.niveaux.indexOf(niveau) >= 0; }).forEach(function (o) {
      var d = niveau === 2 ? 4 : 3;
      A.modelesDe(o, A.palier(d, niveau)).forEach(function (m) { var q = A.creerDepuis(o, m, al, d, { niveau: niveau }); q.compte = true; qs.push(q); });
    });
    GeoApp.demarrerSerie(qs); return qs.length;
  }, niveau);
  for (var i = 0; i < n; i++) {
    await page.waitForSelector('#verifier');
    await figure(page, ctx);
    await pasDeDefilement(page, ctx + ' modèle ' + (i + 1));
    await repondre(page, i % 2 ? 'corrige' : 'juste', ctx + ' modèle');
    await pasDeDefilement(page, ctx + ' modèle corrigé ' + (i + 1));
    await toucher(page, '#suivant');
  }
  await page.waitForSelector('.table-bilan');
  await toucher(page, '#autres-modules');
  return n;
}

(async function () {
  var s = await serveur(), url = 'http://localhost:' + s.address().port + '/geometrie/';
  var navigateur = await playwright.chromium.launch();
  var configs = [
    { largeur: 360, theme: 'light', profil: { annee: 9, niveau: 1 }, mobile: true },
    { largeur: 360, theme: 'dark', profil: { annee: 11, niveau: 2 }, mobile: true },
    { largeur: 1280, theme: 'light', profil: { annee: 10, niveau: 1 } },
    { largeur: 1280, theme: 'dark', profil: { annee: 9, niveau: 2 } }
  ];
  await Promise.all(configs.map(async function (cf) { // en parallèle : quatre fenêtres indépendantes
    var ctx = cf.largeur + 'px-' + cf.theme;
    var contexte = await navigateur.newContext({ viewport: { width: cf.largeur, height: 800 }, colorScheme: cf.theme, hasTouch: true, isMobile: !!cf.mobile });
    await contexte.addInitScript(function (p) { try { localStorage.setItem('revisions.profil', JSON.stringify(p)); } catch (e) { /* rien */ } }, cf.profil);
    var page = await contexte.newPage(), erreurs = [];
    page.on('console', function (m) { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.text()); });
    page.on('pageerror', function (e) { erreurs.push('exception : ' + e.message); });
    await page.goto(url);
    await page.waitForSelector('[data-module="A"]');
    await pasDeDefilement(page, ctx + ' accueil');
    await capture(page, ctx + '-accueil');
    verifier(await page.locator('[data-module-inactif]').count() === 0, 'module non prêt proposé');
    if (cf.profil.annee === 9) { await toucher(page, '[data-module="A"]'); verifier(await page.locator('#obj-A10-polygones').count() === 0, 'objectif de 10e proposé en 9e'); verifier((await page.locator('#obj-A9-lieux').count() === 1) === (cf.profil.niveau === 2), 'objectif de niveau 2 mal proposé'); await toucher(page, 'text=← Modules'); }
    await serie(page, 'A', ctx);
    await serie(page, 'B', ctx);
    await serie(page, 'C', ctx);
    verifier(await page.locator('#autre-appli li').count() >= 4, 'objectifs de l\'autre appli non signalés (' + ctx + ')');
    verifier(await tousLesModeles(page, ctx, cf.profil.niveau) > 15, 'trop peu de modèles testés');
    verifier(await page.evaluate(function () { return !!localStorage.getItem('revisions.geometrie.progression'); }), 'progression non enregistrée');
    // clavier à l'écran : il écrit dans le champ actif
    await page.evaluate(function () { var A = Geo, o = A.parId['A9-rapporteur']; GeoApp.demarrerSerie([A.creerDepuis(o, o.modeles[0], new Maths.Alea(5), 1, { niveau: 1 })]); });
    await toucher(page, '[data-reponse="0"]'); await toucher(page, '.clavier button:has-text("4")'); await toucher(page, '.clavier button:has-text("5")');
    verifier(await page.inputValue('#reponse') === '45', 'clavier à l\'écran (' + ctx + ')');
    // aperçu de l'enseignante
    await page.goto(url + 'apercu.html');
    for (var md of ['A – ', 'B – ', 'C – ']) for (var nv of ['Niveau 1', 'Niveau 2']) for (var d = 1; d <= 4; d++) {
      await page.click('[data-groupe="module"] button:has-text("' + md + '")');
      await page.click('[data-groupe="niveau"] button:has-text("' + nv + '")');
      await page.click('[data-groupe="difficulte"] button:has-text("' + d + '")');
      verifier(await page.locator('.q-apercu').count() >= (md === 'A – ' ? 12 : md === 'B – ' ? 5 : 4) && await page.locator('.erreur-apercu').count() === 0, 'aperçu incomplet ' + md + nv + ' ' + d);
      await pasDeDefilement(page, ctx + ' aperçu ' + nv + ' ' + d);
    }
    verifier(erreurs.length === 0, 'erreurs console (' + ctx + ') : ' + erreurs.join(' | '));
    await contexte.close();
  }));
  await navigateur.close(); s.close();
  console.log(reussis + ' test(s) réussi(s), ' + echecs + ' échec(s).');
  process.exitCode = echecs ? 1 : 0;
})().catch(function (e) { console.error(e); process.exit(1); });
