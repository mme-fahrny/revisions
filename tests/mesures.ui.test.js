/*
 * Test de l'interface de l'appli « Surfaces, solides et mesures » avec Playwright.
 * Lancer :  node tests/mesures.ui.test.js   (Playwright et Chromium doivent être installés)
 *
 * À 360 px et 1280 px, en thème clair et sombre : une série complète par module prêt
 * (une réponse sur deux fausse, donc avec deuxième essai), « Refaire les questions ratées »,
 * les outils visuels, la page d'aperçu. On vérifie : aucune erreur dans la console, aucun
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


async function repondre(page, mode, ctx) { // mode : 'juste', 'faux' (deux fois) ou 'corrige' (faux puis juste)
  var info = await page.evaluate(function (mode) {
    var q = window.MesuresApp.questionCourante(), ex = q.exemples();
    return { choix: q.mode === 'choix', id: q.objectif, essais: mode === 'juste' ? [ex.justes[0]] : [ex.faux[0], mode === 'corrige' ? ex.justes[0] : ex.faux[1] || ex.faux[0]] };
  }, mode);
  for (var k = 0; k < info.essais.length; k++) {
    if (info.choix) await toucher(page, 'label[for="choix-' + info.essais[k] + '"]');
    else { var p = info.essais[k].split(';'); for (var i = 0; i < p.length; i++) await page.locator('[data-reponse="' + i + '"]').fill(p[i]); }
    await toucher(page, '#verifier');
    if (k === 0 && info.essais.length === 2) {
      verifier(/info/.test(await page.getAttribute('#retour', 'class')) && /deuxième fois/.test(await page.textContent('#retour')), 'deuxième essai non proposé (' + ctx + ' ' + info.id + ')');
      verifier(await page.locator('.correction, .option-juste').count() === 0 && !/attendue/.test(await page.textContent('#retour')), 'solution montrée avant le deuxième essai (' + info.id + ')');
      if (info.choix) verifier(await page.isDisabled('#choix-' + info.essais[0]), 'la réponse fausse reste sélectionnable (' + info.id + ')');
    }
  }
  var bon = mode !== 'faux', texte = await page.textContent('#retour');
  verifier(new RegExp(bon ? 'juste' : 'faux').test(await page.getAttribute('#retour', 'class')), 'verdict inattendu (' + ctx + ' ' + info.id + ' ' + mode + ') : ' + JSON.stringify(info) + ' ' + texte);
  if (mode === 'corrige') verifier(/deuxième essai/.test(texte), 'réussite au deuxième essai non signalée');
  verifier(await page.locator('.correction').count() === 1, 'correction absente (' + info.id + ')');
}

async function manipuler(page, ctx) {
  var v = await page.evaluate(function () { var q = MesuresApp.questionCourante(); return q.visuel ? { t: q.visuel.type, d: q.visuel, res: q.reponse.valeur && q.attenduHtml.replace(/<[^>]*>/g, ''), s: q.reponse.secondes } : null; });
  if (!v) return;
  if (v.t === 'tableau') {
    var bonne = null, n = await page.locator('[data-case]').count();
    for (var c = 0; c < n && bonne === null; c++) { await toucher(page, '[data-case="' + c + '"]'); if (/placé/.test(await page.textContent('.message-outil'))) bonne = c; }
    verifier(bonne !== null, 'tableau : nombre impossible à placer (' + ctx + ')');
    var cible = await page.evaluate(function () { var q = MesuresApp.questionCourante(), e = q.visuel.egales.filter(function (x) { return x.u === q.suffixe; })[0]; return e ? e.e : q.suffixe; });
    await toucher(page, '[data-unite="' + cible + '"]');
    // le nombre lu dans le tableau est la réponse attendue
    var lu = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('.case-tableau'), function (b) { return b.textContent; }).join(''); });
    var att = v.res.replace(/'/g, '').replace(/\u00a0.*/, '');
    verifier(Number(lu.replace(',', '.')) === Number(att.replace(',', '.')), 'tableau : on lit ' + lu + ' au lieu de ' + att + ' (' + ctx + ')');
  } else if (v.t === 'disque') {
    await page.locator('.outil-disque input').fill(String((v.s % 3600) / 3600));
    verifier((await page.getAttribute('.part-disque', 'd')).length > 10, 'disque non colorié (' + ctx + ')');
  } else if (v.t === 'frise') {
    var reste = v.s / 60, pleine = 60 - v.d.debut % 60;
    if (pleine < 60 && pleine <= reste) { await toucher(page, '[data-bond="pleine"]'); reste -= pleine; }
    for (var b of [60, 10, 5, 1]) while (reste >= b) { await toucher(page, '[data-bond="' + b + '"]'); reste -= b; }
    var fin = await page.locator('.arret-frise').last().textContent();
    var att2 = await page.evaluate(function (m) { return MesuresOutils.texteHeure(m); }, v.d.debut + v.s / 60);
    verifier(fin === att2, 'frise : ' + fin + ' au lieu de ' + att2);
  }
  else {
    var regs = await page.evaluate(function () { var q = MesuresApp.questionCourante(), S = MesuresScenes.SCENES[q.visuel.type]; return S ? S.reglages(q.visuel).map(function (r) { return { options: !!r.options, but: r.but }; }) : null; });
    verifier(!!regs, 'outil inconnu : ' + v.t);
    for (var g = 0; regs && g < regs.length; g++) {
      if (regs[g].options) {
        await toucher(page, '.option-scene[data-reglage="' + g + '"][data-valeur="' + regs[g].but + '"]');
        verifier(await page.getAttribute('.option-scene[data-reglage="' + g + '"][data-valeur="' + regs[g].but + '"]', 'aria-pressed') === 'true', 'option non active (' + v.t + ')');
      } else {
        await page.locator('input[data-reglage="' + g + '"]').fill(String(regs[g].but));
        verifier(Math.abs(Number(await page.inputValue('input[data-reglage="' + g + '"]')) - regs[g].but) < 1e-9, 'position utile inaccessible (' + v.t + ' ' + regs[g].but + ')');
      }
    }
    verifier((await page.textContent('.message-outil')).length > 5 && !/NaN|undefined/.test(await page.innerHTML('.question')), 'scène sans message ou figure invalide (' + v.t + ')');
  }
  await pasDeDefilement(page, ctx + ' visuel ' + v.t);
  await capture(page, ctx + '-visuel-' + v.t);
}

async function serie(page, module, ctx) {
  await toucher(page, '[data-module="' + module + '"]');
  await page.waitForSelector('#commencer');
  await pasDeDefilement(page, ctx + ' réglages');
  await capture(page, ctx + '-' + module + '-reglages');
  await toucher(page, 'text=Tout cocher');
  await toucher(page, '#commencer');
  var modes = ['juste', 'corrige', 'faux'], justes = 0, comptees = 0, justesComptees = 0;
  for (var i = 0; i < 10; i++) {
    await page.waitForSelector('#verifier');
    await pasDeDefilement(page, ctx + ' question ' + (i + 1));
    await manipuler(page, ctx);
    var compte = await page.evaluate(function () { return MesuresApp.questionCourante().compte !== false; });
    await repondre(page, modes[i % 3], ctx);
    if (compte) comptees++;
    if (modes[i % 3] !== 'faux') { justes++; if (compte) justesComptees++; }
    await pasDeDefilement(page, ctx + ' correction ' + (i + 1));
    if (i < 3) await capture(page, ctx + '-' + module + '-q' + (i + 1));
    await toucher(page, '#suivant');
  }
  await page.waitForSelector('.table-bilan');
  verifier((await page.textContent('.score')).trim().indexOf(justesComptees + ' / ' + comptees) === 0, 'score : ' + await page.textContent('.score'));
  await pasDeDefilement(page, ctx + ' bilan');
  await capture(page, ctx + '-' + module + '-bilan');
  await toucher(page, '#refaire');
  for (var k = 0; k < 10 - justes; k++) { await page.waitForSelector('#verifier'); await repondre(page, 'juste', ctx + ' refaire'); await toucher(page, '#suivant'); }
  await page.waitForSelector('.table-bilan');
  await toucher(page, '#autres-modules');
}

/** Toutes les questions à outil visuel du module, à chaque difficulté. */
async function visuels(page, ctx, niveau, annee) {
  var n = await page.evaluate(function (c) {
    var niveau = c[0];
    var A = window.Mesures, al = new Maths.Alea(4321), qs = [];
    A.objectifs.filter(function (o) { return o.annee === c[1] && o.niveaux.indexOf(niveau) >= 0; }).forEach(function (o) {
      [1, 2, 3, 4].forEach(function (d) { A.modelesDe(o, A.palier(d, niveau)).filter(function (m) { return m.type === 'visuel'; }).forEach(function (m) { qs.push(A.creerDepuis(o, m, al, d, { niveau: niveau })); }); });
    });
    if (qs.length) MesuresApp.demarrerSerie(qs); return qs.length;
  }, [niveau, annee]);
  if (!n) return;
  for (var i = 0; i < n; i++) {
    await page.waitForSelector('#verifier');
    await manipuler(page, ctx);
    await repondre(page, 'juste', ctx + ' visuel');
    await toucher(page, '#suivant');
  }
  await page.waitForSelector('.table-bilan');
  await toucher(page, '#autres-modules');
}

(async function () {
  var s = await serveur(), url = 'http://localhost:' + s.address().port + '/mesures/';
  var navigateur = await playwright.chromium.launch();
  var configs = [
    { largeur: 360, theme: 'light', profil: { annee: 9, niveau: 1 }, mobile: true },
    { largeur: 360, theme: 'dark', profil: { annee: 10, niveau: 2 }, mobile: true },
    { largeur: 1280, theme: 'light', profil: { annee: 10, niveau: 1 } },
    { largeur: 1280, theme: 'dark', profil: { annee: 9, niveau: 2 } },
    { largeur: 360, theme: 'light', profil: { annee: 11, niveau: 1 }, mobile: true },
    { largeur: 1280, theme: 'dark', profil: { annee: 11, niveau: 2 } }
  ];
  await Promise.all(configs.map(async function (cf) { // en parallèle : six fenêtres indépendantes
    var ctx = cf.largeur + 'px-' + cf.theme + '-' + cf.profil.annee + 'e';
    var contexte = await navigateur.newContext({ viewport: { width: cf.largeur, height: 800 }, colorScheme: cf.theme, hasTouch: true, isMobile: !!cf.mobile });
    await contexte.addInitScript(function (p) { try { localStorage.setItem('revisions.profil', JSON.stringify(p)); } catch (e) { /* rien */ } }, cf.profil);
    var page = await contexte.newPage(), erreurs = []; page.setDefaultTimeout(10000);
    page.on('console', function (m) { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.text()); });
    page.on('pageerror', function (e) { erreurs.push('exception : ' + e.message); });
    await page.goto(url);
    await page.waitForSelector('[data-module="A"]');
    await pasDeDefilement(page, ctx + ' accueil');
    await capture(page, ctx + '-accueil');
    verifier(!/En préparation/.test(await page.textContent('body')), 'module encore annoncé comme non prêt');
    if (cf.profil.annee === 9) { await toucher(page, '[data-module="A"]'); verifier(await page.locator('#obj-A10-vol').count() === 0, 'objectif de 10e proposé en 9e'); await toucher(page, 'text=← Modules'); }
    var mods = await page.evaluate(function () { return Array.prototype.map.call(document.querySelectorAll('[data-module]'), function (b) { return b.getAttribute('data-module'); }); });
    if (cf.profil.annee === 11) verifier(mods.join('') === 'ABCDEFG', 'modules proposés en 11e : ' + mods);
    for (var mo of mods) await serie(page, mo, ctx);
    await visuels(page, ctx, cf.profil.niveau, cf.profil.annee);
    verifier(await page.evaluate(function () { return !!localStorage.getItem('revisions.mesures.progression'); }), 'progression non enregistrée');
    // clavier à l'écran : il écrit dans le champ actif
    await page.evaluate(function () { var A = Mesures, o = A.parId['A9-tps']; MesuresApp.demarrerSerie([A.creerDepuis(o, o.modeles[1], new Maths.Alea(5), 2, { niveau: 1 })]); });
    await toucher(page, '[data-reponse="0"]'); await toucher(page, '.clavier button:has-text("4")');
    await toucher(page, '[data-reponse="1"]'); await toucher(page, '.clavier button:has-text("7")');
    verifier(await page.inputValue('#reponse') === '4' && await page.inputValue('#reponse-2') === '7', 'clavier : mauvais champ (' + ctx + ')');
    // bouton π : l'écriture exacte est acceptée
    await page.evaluate(function () { var A = Mesures, al = new Maths.Alea(7), q = null; A.objectifs.forEach(function (o) { o.modeles.forEach(function (m) { for (var i = 0; i < 5 && !q && o.annee === 10; i++) { var x = A.creerDepuis(o, m, al, 2, { niveau: 2 }); if (x && x.reponse.type === 'approx' && x.reponse.pi) q = x; } }); }); MesuresApp.demarrerSerie([q]); });
    await toucher(page, '[data-reponse="0"]'); await toucher(page, '.bouton-pi');
    verifier(await page.inputValue('#reponse') === 'π', 'bouton π sans effet (' + ctx + ')');
    // aperçu de l'enseignante
    await page.goto(url + 'apercu.html');
    for (var nv of ['Niveau 1', 'Niveau 2']) for (var d = 1; d <= 4; d++) {
      await page.click('[data-groupe="niveau"] button:has-text("' + nv + '")');
      await page.click('[data-groupe="difficulte"] button:has-text("' + d + '")');
      verifier(await page.locator('.q-apercu').count() > 30 && await page.locator('.erreur-apercu').count() === 0, 'aperçu incomplet ' + nv + ' ' + d);
      await pasDeDefilement(page, ctx + ' aperçu ' + nv + ' ' + d);
    }
    verifier(erreurs.length === 0, 'erreurs console (' + ctx + ') : ' + erreurs.join(' | '));
    await contexte.close();
  }));
  await navigateur.close(); s.close();
  console.log(reussis + ' test(s) réussi(s), ' + echecs + ' échec(s).');
  process.exitCode = echecs ? 1 : 0;
})().catch(function (e) { console.error(e); process.exit(1); });
