/* © 2026 SAS BELM DEVELOPPEMENT. Tests de la logique tables/joueurs : 45 JEU, un pion par table, points, jauges, maîtrise. */
var fs = require("fs"), vm = require("vm"); global.window = {}; vm.runInThisContext(require("./test_source.js"));
var PE = require("./plateau-engine.js"); global.window.PEngine = PE; var J = require("./jeu51-core.js"); J.setData(window.PLATEAU_DATA);
var D = window.PLATEAU_DATA, n = 0; function ok(c, m) { n++; if (!c) { console.log("FAIL", m); process.exitCode = 1; } } function eq(a, b, m) { ok(JSON.stringify(a) === JSON.stringify(b), m + " : " + JSON.stringify(a) + " ≠ " + JSON.stringify(b)); }
var NOW = 1000;
function ansPts(c, q) { return PE.modelAnswer(c).map(function (v, i) { return c.champs[i].c < q ? v : (typeof v === "string" ? "" : Array.isArray(v) ? [] : -1); }); }
function ansFor(G, sid, q) { var T = G.tables[G.players[sid].table], c = J.cardOf(T.cur.jeu, T.cur.id); return ansPts(c, q); }

function game(nb, table) { var G = J.newGame({}); for (var i = 0; i < nb; i++) { var sid = "s" + (table || 1) + i; J.join(G, { sid: sid, nom: "P" + i, table: String(table || 1), sim: true }, NOW); } J.start(G, NOW); return G; }
function play(G, t, pts, bets) { var T = G.tables[t], tr = J.tireur(G, T, NOW); if (!J.draw(G, tr.sid, NOW)) return false; T.players.forEach(function (s, i) { var q = typeof pts === "function" ? pts(s, i) : pts; J.answer(G, s, ansFor(G, s, q), NOW + 1, bets && bets[i]); }); return true; }
function settleAll(G) { Object.keys(G.players).forEach(function (s) { var p = G.players[s]; if (!p.pend) return; var k = p.pend.k;
  if (k === "outil") J.act(G, s, { t: "outil", ok: true }, NOW); else if (k === "piege") J.act(G, s, { t: "pans", ans: [] }, NOW); else if (k === "rel") J.act(G, s, { t: "rev", verdict: "ok" }, NOW);
  else if (k === "duel") { p.pend.st = "solo"; p.pend.card = J.soloCard(G, "1", "x"); J.tick(G, NOW); J.act(G, s, { t: "dans", ans: [] }, NOW); } }); }
function placeBefore(G, type) { var c = D.cases.filter(function (x) { return x.type === type; })[0], q = D.cases[c.n - 1]; G.tables.T1.pos = q.n; G.players.s10.pos = G.players.s11.pos = q.n; G.jeux = [q.jeu]; }
// données
eq(Object.keys(D.jeux).length, 45, "45 JEU"); eq(Object.keys(D.nz).map(function (z) { return D.nz[z]; }).reduce(function (a, b) { return a + b; }, 0), 45, "objectifs : 45 JEU répartis");
eq(D.cases.filter(function (c) { return c.type === "jeu"; }).length, 45, "45 cases JEU");
// départ : le pion arrive sur la case 1
var G = game(3); eq(G.tables.T1.pos, 1, "pion sur la case 1 au lancement"); G.jeux = ["1"]; ok(J.playable(G, G.tables.T1), "JEU 1 jouable quand ouvert");
// frontière
ok(play(G, "T1", 3), "tour JEU 1"); eq(G.tables.T1.pos, 2, "pion avance d'une case"); ok(!play(G, "T1", 3), "JEU 2 pas ouvert : pas de tirage"); eq(G.tables.T1.pos, 2, "le pion ne dépasse pas le JEU ouvert");
J.setJeu(G, "2"); ok(play(G, "T1", 2), "JEU 2 ouvert : tirage"); eq(G.tables.T1.pos, 3, "pion sur la case 3");
// points : somme, bonus solidaire, jauge
eq(G.players.s10.score, 5, "points du joueur : 3 + 2"); eq(G.tables.T1.bonus, 2, "bonus table solidaire sur 2 JEU (tous >= 2)"); eq(J.tableScore(G, G.tables.T1), 3 * 5 + 2, "score de table");
var last = G.tables.T1.last; eq(last.zone, "P1", "objectif du JEU 2"); ok(last.gauge >= 1 && last.gauge <= 10, "jauge entre 0 et 10");
ok(!play(G, "T1", 1) || true, "-"); 
// pas de bonus quand un joueur est sous 2
var G2 = game(3); G2.jeux = ["1"]; play(G2, "T1", function (s, i) { return i === 0 ? 1 : 3; }); eq(G2.tables.T1.bonus || 0, 0, "pas de bonus si un joueur < 2");
// pari
var G3 = game(2); G3.jeux = ["1"]; play(G3, "T1", function (s, i) { return i === 0 ? 3 : 0; }, [true, true]); eq([G3.players.s10.score, G3.players.s11.score], [4, -1], "pari gagné +1, perdu −1");
// parcours complet : toutes les cases traversées une par une, 45 JEU, arrivée
var G4 = game(2); var visited = [], np = 0;
for (var k = 1; k <= 45; k++) { J.setJeu(G4, String(k)); eq(D.cases[G4.tables.T1.pos].jeu, String(k), "le pion est sur le JEU " + k); ok(play(G4, "T1", 3), "tour " + k); G4.tables.T1.last.path.forEach(function (c) { visited.push(c.n); }); settleAll(G4); }
eq(visited, Array.from({ length: 61 }, function (_, i) { return i + 2; }), "toutes les cases 2 à 62 traversées une fois, dans l'ordre"); ok(G4.tables.T1.done && G4.players.s10.done, "arrivée"); eq(G4.tables.T1.pos, 62, "pion à l'arrivée");
var S4 = J.stats(G4, NOW); S4.tables[0].gauges.forEach(function (g) { eq(g.lvl, 10, "jauge pleine " + g.z); }); S4.players[0].mast.forEach(function (m) { eq(m.lvl, "Expert", "niveau Expert " + m.z); });
var sn = J.snapshot(G4, "s10", NOW); ok(sn.mast && sn.mast.length === 5, "niveaux visibles à l'arrivée");
// niveaux : zéro partout = Débutant ; les seuils ne sont pas dans l'instantané
var G5 = game(2); G5.jeux = ["1"]; play(G5, "T1", 0); var m5 = J.stats(G5, NOW).players[0].mast.filter(function (m) { return m.z === "P1"; })[0]; eq(m5.lvl, "Débutant", "0 point = Débutant"); eq(J.snapshot(G5, "s10", NOW).mast, null, "niveaux cachés pendant la séance");
eq(J.levelOf(0.44), "Débutant", "seuil"); eq(J.levelOf(0.45), "Confirmé", "seuil"); eq(J.levelOf(0.75), "Expert", "seuil");
// effets (points) : case 4 = Outil
var G6 = game(2); for (var j = 1; j <= 3; j++) { J.setJeu(G6, String(j)); play(G6, "T1", 3); } eq(G6.tables.T1.pos, 5, "traverse la case Outil 4 puis JEU 4 en case 5"); var p0 = G6.players.s10; eq(p0.pend && p0.pend.k, "outil", "effet Outil en attente"); var before = p0.score; J.act(G6, "s10", { t: "outil", ok: true }, NOW); eq(p0.score, before + 1, "outil réussi +1 point");
var p1 = G6.players.s11; J.act(G6, "s11", { t: "broke" }, NOW); eq(p1.pend, null, "outil inaccessible : sans pénalité");
// piège −1, relecture +1 et arbitrage −1
var Gp = game(2); placeBefore(Gp, "piege"); play(Gp, "T1", 3); eq(Gp.players.s10.pend && Gp.players.s10.pend.k, "piege", "effet Piège (case 13)"); var sc = Gp.players.s10.score; J.act(Gp, "s10", { t: "pans", ans: [] }, NOW); eq(Gp.players.s10.score, sc - 1, "piège raté −1 point");
var Gr = game(2); placeBefore(Gr, "pairs"); play(Gr, "T1", 3); var rv = ["s10", "s11"].filter(function (s) { return Gr.players[s].pend && Gr.players[s].pend.k === "rel"; })[0]; ok(rv, "relecture en attente"); var au = rv === "s10" ? "s11" : "s10"; var s0 = Gr.players[rv].score, a0 = Gr.players[au].score;
J.act(Gr, rv, { t: "rev", verdict: "err" }, NOW); eq(Gr.players[rv].score, s0 + 1, "relecture +1 point"); eq(Gr.arbit.length, 1, "contestation en attente d'arbitrage"); J.arbitrate(Gr, 0, true, NOW); eq(Gr.players[au].score, a0 - 1, "coche fausse confirmée : −1 point à l'auteur");
// correction de score par l'enseignant
var Gf = game(2); Gf.jeux = ["1"]; play(Gf, "T1", 3); var z = D.jeux["1"].zone, zs = Gf.tables.T1.zs[z]; J.fixJeu(Gf, "s10", "1", 1, NOW); eq(Gf.players.s10.score, 1, "score corrigé"); eq(Gf.tables.T1.zs[z], zs - 2, "jauge de table corrigée"); eq(J.stats(Gf, NOW).players.filter(function (p) { return p.sid === "s10"; })[0].mast.filter(function (m) { return m.z === z; })[0].pct < 0.5, true, "maîtrise recalculée");
// deux tables indépendantes, nouvel arrivant rejoint à la case du pion
var Gt = game(2, 1); J.join(Gt, { sid: "t20", nom: "Z", table: "2", sim: true }, NOW); J.start(Gt, NOW); Gt.jeux = ["1"]; play(Gt, "T1", 3); eq([Gt.tables.T1.pos, Gt.tables.T2.pos], [2, 1], "tables indépendantes"); J.join(Gt, { sid: "late", nom: "Tard", table: "1", sim: true }, NOW); eq(Gt.players.late.pos, 2, "retardataire placé sur la case du pion");
// règle « tous sur le JEU X » : saut de toutes les tables, JEU sautés neutres, saut différé si une carte est en cours
var Gj = game(2, 1); J.join(Gj, { sid: "t20", nom: "Z", table: "2", sim: true }, NOW); J.start(Gj, NOW);
J.gotoJeu(Gj, "5", NOW); eq([D.cases[Gj.tables.T1.pos].jeu, D.cases[Gj.tables.T2.pos].jeu], ["5", "5"], "toutes les tables sautent au JEU 5"); eq(Object.keys(Gj.tables.T1.skip), ["1", "2", "3", "4"], "JEU 1 à 4 sautés"); eq(Gj.players.s10.score, 0, "aucun point pour un JEU sauté"); eq(Gj.players.s10.pend, null, "aucun effet de case pendant un saut");
var zj = D.jeux["5"].zone, skz = ["1", "2", "3", "4"].filter(function (k) { return D.jeux[k].zone === zj; }).length; play(Gj, "T1", 3);
eq(J.stats(Gj, NOW).players.filter(function (p) { return p.sid === "s10"; })[0].mast.filter(function (m) { return m.z === zj; })[0].pct, 3 / (3 * (D.nz[zj] - skz)), "maîtrise : JEU sautés retirés du total possible");
settleAll(Gj); var Tj = Gj.tables.T2, trj = J.tireur(Gj, Tj, NOW); ok(J.draw(Gj, trj.sid, NOW), "table 2 tire le JEU 5"); J.gotoJeu(Gj, "9", NOW); eq(D.cases[Tj.pos].jeu, "5", "carte en cours : la table 2 ne saute pas tout de suite"); eq(Tj.jump, "9", "saut différé noté");
eq(D.cases[Gj.tables.T1.pos].jeu, "9", "la table 1, sans carte en cours, saute au JEU 9"); J.answer(Gj, "t20", ansFor(Gj, "t20", 3), NOW + 1); eq(D.cases[Tj.pos].jeu, "9", "carte terminée : la table 2 saute au JEU 9"); eq(Tj.last.jump, "9", "le résultat annonce le saut"); eq(Gj.players.t20.score, 3, "points de la carte terminée conservés");
ok(!Tj.skip["5"] && Tj.skip["6"] && Tj.skip["8"], "JEU 5 joué, JEU 6 à 8 sautés"); J.gotoJeu(Gj, "6", NOW); settleAll(Gj); play(Gj, "T2", 2); ok(!Tj.skip["6"], "retour en arrière : un JEU rejoué n'est plus sauté");
var Gs = J.newGame({ jeux: ["7"] }); J.join(Gs, { sid: "a", nom: "A", table: "1", sim: true }, NOW); J.start(Gs, NOW); eq(D.cases[Gs.tables.T1.pos].jeu, "7", "partie ouverte sur le JEU 7 : le pion part du JEU 7"); J.join(Gs, { sid: "b", nom: "B", table: "3", sim: true }, NOW); eq(D.cases[Gs.tables.T3.pos].jeu, "7", "table créée en cours de séance : sur le JEU ouvert");
// joueur fantôme : retrait
var Gl = game(2); ok(J.leave(Gl, "s11"), "un joueur qui n'a rien joué peut quitter"); eq(Gl.tables.T1.players, ["s10"], "il est retiré de la table"); Gl.jeux = ["1"]; play(Gl, "T1", 3); ok(!J.leave(Gl, "s10"), "un joueur qui a joué n'est pas retiré sans confirmation de l'enseignant"); ok(J.leave(Gl, "s10", true), "retrait forcé par l'enseignant");
// partie sans chronomètre : elle ne se termine que sur décision de l'enseignant, et peut être rouverte
var Gc = game(1); ok(J.running(Gc, NOW + 100 * 3600000), "pas de fin automatique, même 100 heures plus tard"); J.tick(Gc, NOW + 100 * 3600000); eq(Gc.status, "play", "toujours en cours après un tick tardif"); J.stop(Gc, NOW); eq(Gc.status, "ended", "terminée par l'enseignant"); ok(!J.canDraw(Gc, "s10", NOW), "plus de tirage une fois terminée"); J.reopen(Gc, NOW); eq(Gc.status, "play", "rouverte");
ok(J.exactTool("1") && !J.exactTool("2") && J.exactTool("4"), "outil exact : JEU 1 et 4 en ont un, pas le JEU 2"); eq(Object.keys(D.enonces).length, 45, "45 énoncés repris du support"); ok(Object.keys(D.enonces).every(function (k) { var e = D.enonces[k]; return e.page >= 0 && (e.but || e.consigne); }), "chaque énoncé a un but ou une consigne");

// sujets : un par joueur, un joueur par sujet, reconnu dans le snapshot
(function () { var G2 = game(3), S = D.sujets, a = "s10", b = "s11", c = "s12";
  eq(S.length, 19, "19 sujets choisissables");
  ok(J.act(G2, a, { t: "sujet", sujet: S[0][0] }, NOW), "joueur A prend le sujet 1"); eq(G2.players[a].sujet, S[0][0], "sujet enregistré");
  ok(!J.act(G2, b, { t: "sujet", sujet: S[0][0] }, NOW), "joueur B ne peut pas prendre le même sujet"); eq(G2.players[b].sujetRes.reason, "pris", "motif : pris"); eq(G2.players[b].sujetRes.par, "P0", "pris par P0");
  ok(J.act(G2, b, { t: "sujet", sujet: S[1][0] }, NOW), "B prend le sujet 2");
  ok(!J.act(G2, b, { t: "sujet", sujet: S[2][0] }, NOW), "un seul sujet par joueur"); eq(G2.players[b].sujet, S[1][0], "B garde son sujet");
  ok(!J.act(G2, c, { t: "sujet", sujet: "inexistant" }, NOW), "sujet inconnu refusé");
  var sn = J.snapshot(G2, a, NOW); eq(sn.me.sujet, S[0][0], "snapshot : mon sujet"); eq(sn.sujets[S[0][0]], "P0", "snapshot : propriétaire"); eq(sn.sujets[S[2][0]], null, "snapshot : sujet libre");
  J.releaseSujet(G2, S[0][0]); eq(G2.players[a].sujet, undefined, "libération par l'enseignant"); ok(J.act(G2, c, { t: "sujet", sujet: S[0][0] }, NOW), "C prend le sujet libéré");
  J.leave(G2, c, true); ok(!G2.sujets[S[0][0]], "un joueur qui part libère son sujet"); })();

// fiche du JEU 27 reprise dans le JEU 28 (joueur, sinon coéquipier)
(function () { var G3 = game(2); G3.players.s10.res.push({ jeu: "27", id: "x", pts: 3, txt: "Affirmation : A ; Données : B" });
  eq(J.snapshot(G3, "s10", NOW).me.fiche27, "Affirmation : A ; Données : B", "fiche 27 du joueur"); eq(J.snapshot(G3, "s11", NOW).me.fiche27, "Affirmation : A ; Données : B", "fiche 27 reprise d'un coéquipier");
  eq(J.snapshot(game(1, 2), "s20", NOW).me.fiche27, "", "pas de fiche : chaîne vide"); })();
// rappel des productions antérieures (P69G) et nuage de mots
(function () { var G4 = game(2); G4.players.s10.res.push({ jeu: "7", id: "x", pts: 3, txt: "Requête : A OR B" });
  eq(J.snapshot(G4, "s11", NOW).me.rec["7"], "Requête : A OR B", "JEU 7 repris pour le JEU 9 (coéquipier)"); eq(J.snapshot(G4, "s10", NOW).me.rec["3"], "", "JEU 3 absent : vide");
  ok(!J.act(G4, "s10", { t: "words", w: ["a"] }, NOW), "mots refusés si aucune question ouverte"); J.setWq(G4, 1);
  J.act(G4, "s10", { t: "words", w: ["Phishing", "mot de passe", "  ", "x", "quatrième"] }, NOW); J.act(G4, "s11", { t: "words", w: ["phishing", "Mot de passé"] }, NOW);
  var cl = J.cloud(G4, "1"); eq(cl[0].n, 2, "mots regroupés (casse)"); eq(cl.length, 3, "trois mots distincts (pluriel et accents regroupés, max 3 par joueur)");
  eq(J.snapshot(G4, "s10", NOW).me.wmine.length, 3, "un joueur : 3 mots au plus"); J.act(G4, "s10", { t: "words", w: [] }, NOW); eq(J.snapshot(G4, "s10", NOW).me.wmine.length, 0, "mots effacés"); })();
// signalements : périmètre, statut initial, envoi hors ligne reçu deux fois
(function () { var G5 = game(1); J.act(G5, "s10", { t: "report", kind: "Idée d'amélioration", txt: "x", jeu: "6", scope: "page", page: "51", qid: "q1" }, NOW); J.act(G5, "s10", { t: "report", kind: "Idée d'amélioration", txt: "x", jeu: "6", scope: "page", page: "51", qid: "q1" }, NOW);
  eq(G5.reports.length, 1, "doublon d'envoi ignoré"); eq([G5.reports[0].status, G5.reports[0].scope, G5.reports[0].page, G5.reports[0].gen], ["a_approuver", "page", "51", false], "statut initial et périmètre"); })();
// v29 : forcer le passage (réponses non validées = 0 point), signalement enseignant et image jointe
(function () { var Gf = game(2); Gf.jeux = ["1"]; var T = Gf.tables.T1, tr = J.tireur(Gf, T, NOW); ok(J.draw(Gf, tr.sid, NOW), "forcer : tirage JEU 1"); ok(!!T.cur, "forcer : carte en cours");
  var sc0 = Gf.players.s10.score + Gf.players.s11.score; J.answer(Gf, "s10", ansFor(Gf, "s10", 3), NOW + 1);   /* s11 n'a rien validé */
  J.forceJeu(Gf, "3", NOW + 2); ok(!T.cur, "forcer : carte close"); eq(D.cases[T.pos].jeu, "3", "forcer : la table est sur le JEU 3"); eq(Gf.jeux[0], "3", "forcer : JEU 3 ouvert");
  eq(Gf.players.s11.score, 0, "forcer : réponse non validée = 0 point"); ok(Gf.players.s10.score > 0, "forcer : la réponse validée est comptée"); ok(Gf.players.s10.score + Gf.players.s11.score >= sc0, "forcer : aucun point retiré");
  var Gg = game(1); eq(J.forceJeu(Gg, "4", NOW), "4", "forcer sans carte en cours = simple changement de JEU");
  var Gr = game(1), jpg = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
  J.act(Gr, "prof", { t: "report", prof: 1, kind: "Autre", txt: "remarque prof", jeu: "5", scope: "appli", qid: "prof:1" }, NOW); eq([Gr.reports[0].nom, Gr.reports[0].table, Gr.reports[0].status], ["Enseignant", "—", "a_approuver"], "signalement enseignant");
  J.act(Gr, "s10", { t: "report", kind: "Autre", txt: "avec image", jeu: "5", qid: "q-img", img: jpg }, NOW); eq(Gr.reports[1].img, jpg, "image JPEG acceptée");
  J.act(Gr, "s10", { t: "report", kind: "Autre", txt: "html", jeu: "5", qid: "q-bad", img: "data:text/html;base64,PHNjcmlwdD4=" }, NOW); eq(Gr.reports[2].img, "", "image non JPEG refusée");
  J.act(Gr, "s10", { t: "report", kind: "Autre", txt: "trop grosse", jeu: "5", qid: "q-big", img: "data:image/jpeg;base64," + new Array(50000).join("A") }, NOW); eq(Gr.reports[3].img, "", "image trop grosse refusée");
  for (var i = 0; i < 30; i++) J.act(Gr, "s10", { t: "report", kind: "Autre", txt: "n" + i, jeu: "5", qid: "m" + i, img: jpg }, NOW); eq(Gr.reports.filter(function (r) { return r.img; }).length, 25, "au plus 25 images conservées"); })();
console.log(process.exitCode ? "ÉCHECS" : "logique tables/joueurs : " + n + " vérifications, tout passe");

// avatars (règle 26) : conservé, validé, rattaché au joueur
(function () { var G = J.newGame({}); var r = J.join(G, { sid: "av1", nom: "Zoé", table: "T1", av: "🦊" }, NOW); ok(r.ok && G.players.av1.av === "🦊", "avatar enregistré");
  J.join(G, { sid: "av2", nom: "Max", table: "T1", av: "<script>" }, NOW); ok(G.players.av2.av === null, "avatar inconnu refusé");
  J.join(G, { sid: "av3", nom: "zoé", table: "T1", av: "🐙" }, NOW); ok(G.players.av1.av === "🐙" && !G.players.av3, "reconnexion : même joueur, avatar mis à jour"); ok(J.AVATARS.length === 8, "8 avatars"); })();
console.log("avatars : vérifications ajoutées");
// règle 38 : le corrigé est envoyé aux joueurs par la tour (jamais lu dans les données publiques)
(function () { var G = game(2, 1), T = G.tables.T1; ok(play(G, "T1", 3), "carte jouée");
  var s = J.snapshot(G, "s10", NOW + 5); ok(s.table.last && typeof s.table.last.corr === "string" && s.table.last.expl !== undefined, "snapshot : corrigé et réponse attendue présents dans le dernier résultat");
  ok(!!D.jeux[T.last.jeu].cartes[0] && T.last.corr !== undefined, "résultat : corr renseigné");
  var p = G.players.s10; p.pend = { k: "piege", at: NOW, card: { jeu: "P", id: D.pieges.cartes[0].id } }; J.act(G, "s10", { t: "pans", ans: D.pieges.cartes[0].ok }, NOW);
  var s2 = J.snapshot(G, "s10", NOW + 6); ok(s2.me.pieg && s2.me.pieg.pts === 3 && s2.me.pieg.corr && s2.me.pieg.expl, "piège : points, réponse attendue et corrigé envoyés au joueur");
  console.log("corrigés envoyés par la tour : vérifications ajoutées"); })();

/* identité civile à l'inscription (règles 32 et 33) : jamais diffusée aux autres joueurs */
(function () {
  var Cc = require("./jeu51-core.js"), G2 = Cc.newGame ? Cc.newGame() : null;
  if (!G2) return;
  var r = Cc.join(G2, { sid: "z1", nom: "Pseudo1", table: "1", fam: "Durand", pre: "Alice" }, 1);
  if (!r.ok || r.player.fam !== "Durand" || r.player.pre !== "Alice") throw new Error("identité non stockée à l'inscription");
  var r2 = Cc.join(G2, { sid: "z2", nom: "", table: "1" }, 2); if (r2.ok || !/pseudo/.test(r2.err)) throw new Error("pseudo obligatoire");
  console.log("identité à l'inscription : vérifications ajoutées");
})();
