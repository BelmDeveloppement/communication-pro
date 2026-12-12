/* © 2026 SAS BELM DEVELOPPEMENT. Tests du moteur du test final (règle 33). */
var fs = require("fs"), TF = require("./test-final.js"), n = 0;
function ok(c, m) { n++; if (!c) { console.log("FAIL", m); process.exitCode = 1; } }
var bank = JSON.parse(fs.readFileSync(process.argv[2] || "/home/claude/w/out/bank600.json", "utf8"));
ok(bank.length === 600, "600 questions");
var ids = TF.tirage(bank, "s1"), by = {}; bank.forEach(function (q) { by[q.id] = q; });
ok(ids.length === 50 && new Set(ids).size === 50, "50 questions distinctes");
var pt = {}; ids.forEach(function (i) { pt[by[i].theme] = (pt[by[i].theme] || 0) + 1; });
var vals = Object.keys(pt).map(function (k) { return pt[k]; }); ok(Object.keys(pt).length === 12 && Math.max.apply(0, vals) - Math.min.apply(0, vals) <= 1, "thèmes ±1 " + JSON.stringify(pt));
var dd = { 1: 0, 2: 0, 3: 0 }; ids.forEach(function (i) { dd[by[i].diff]++; }); ok(dd[1] >= 5 && dd[3] >= 12 && dd[2] >= 20, "difficulté équilibrée " + JSON.stringify(dd));
ok(JSON.stringify(TF.tirage(bank, "s1")) === JSON.stringify(ids), "tirage déterministe pour une même graine");
var diff = 0; for (var s = 2; s < 12; s++) if (JSON.stringify(TF.tirage(bank, "s" + s)) !== JSON.stringify(ids)) diff++; ok(diff === 10, "tirage différent à chaque séance");
var v1 = TF.vue(bank, ids, "A", "s1"), v2 = TF.vue(bank, ids, "B", "s1");
ok(JSON.stringify(v1.map(function (x) { return x.id; })) !== JSON.stringify(v2.map(function (x) { return x.id; })), "ordre des questions mélangé par étudiant");
ok(JSON.stringify(v1.map(function (x) { return x.id; }).sort()) === JSON.stringify(v2.map(function (x) { return x.id; }).sort()), "même test pour tous");
ok(JSON.stringify(v1).indexOf('"ok"') < 0 && JSON.stringify(v1).indexOf("expl") < 0, "clé des réponses absente de la vue");
// correction : on répond avec la bonne réponse affichée
function rep(vue, f) { var a = {}; vue.forEach(function (q, k) { a[q.id] = f(q, k); }); return a; }
function bonneIdx(sid, q) { return TF.permOptions(q.id, sid, "s1").indexOf(by[q.id].ok); }
var all = TF.corriger(bank, ids, "A", "s1", rep(v1, function (q) { return bonneIdx("A", q); }));
ok(all.bonnes === 50 && all.mauvaises === 0 && Math.abs(all.note - 20) < 1e-9 && all.reussi, "50 bonnes = 20/20");
ok(all.det.every(function (d) { return d.opts[d.bonne] === by[d.id].opts[by[d.id].ok]; }), "bonne réponse retrouvée après mélange");
var none = TF.corriger(bank, ids, "A", "s1", {}); ok(none.sans === 50 && none.note === 0 && !none.reussi, "aucune réponse = 0");
var wrong = TF.corriger(bank, ids, "A", "s1", rep(v1, function (q) { return (bonneIdx("A", q) + 1) % 4; })); ok(wrong.mauvaises === 50 && wrong.note === 0, "tout faux : plancher à 0");
var mix = TF.corriger(bank, ids, "A", "s1", rep(v1, function (q, k) { return k < 30 ? bonneIdx("A", q) : k < 36 ? (bonneIdx("A", q) + 1) % 4 : -1; }));
ok(mix.bonnes === 30 && mix.mauvaises === 6 && mix.sans === 14, "décompte 30/6/14"); ok(Math.abs(mix.note - 0.4 * (30 - 2)) < 1e-9, "note = 0,4 × (30 − 6/3) = 11,2"); ok(TF.noteTxt(mix.note) === "11,2", "une décimale");
ok(TF.note(25, 0) === 10 && TF.verdict(10) === "Réussi ✓" && TF.verdict(9.9) === "Échec ✗", "seuil 10/20");
ok(TF.note(3, 30) === 0 && Math.abs(TF.note(12, 24) - 1.6) < 1e-9, "plancher à 0 ; 12 bonnes et 24 fausses = 1,6");
// position de la bonne réponse après mélange : répartition raisonnable
var cnt = [0, 0, 0, 0]; for (var j = 0; j < 40; j++) TF.vue(bank, ids, "E" + j, "s1").forEach(function (q) { cnt[bonneIdx("E" + j, q)]++; }); ok(Math.min.apply(0, cnt) > 400, "bonne réponse répartie après mélange " + cnt);
// chiffrement
TF.chiffrer(bank, "phrase de test").then(function (p) {
  ok(JSON.stringify(p).indexOf("Source") < 0 && p.ct.length > 1000, "banque chiffrée illisible");
  return TF.dechiffrer(p, "phrase de test").then(function (b) { ok(b.length === 600 && b[5].q === bank[5].q, "déchiffrement exact"); return TF.dechiffrer(p, "mauvaise").then(function () { ok(false, "mauvaise clé refusée"); }, function () { ok(true, "mauvaise clé refusée"); }); });
}).then(function () { console.log(n + " vérifications du test final" + (process.exitCode ? " : ÉCHEC" : " : OK")); });
// export
var EX = require("./test-final-export.js"), TS = { seed: "s1", ids: ids, st: {} };
function ent(sid, pseudo, nom, prenom, f, valide) { var v = TF.vue(bank, ids, sid, "s1"), a = {}; v.forEach(function (q, k) { var bi = TF.permOptions(q.id, sid, "s1").indexOf(by[q.id].ok); a[q.id] = f(bi, k); }); TS.st[sid] = { pseudo: pseudo, nom: nom, prenom: prenom, ans: a, valide: valide }; }
ent("A", "Léa", "Dupont", "Léa", function (b) { return b; }, true); ent("B", "Tom", "Martin", "Tom", function (b, k) { return k < 20 ? b : (b + 1) % 4; }, true); ent("C", "Ana", "Dupont", "Léa", function (b, k) { return k < 5 ? b : -1; }, false);
var ex = EX.build(TS, bank, "2026-12-12"); ok(/^05_Communication-pro_Test-final_2026-12-12\.zip$/.test(ex.name), "nom du ZIP " + ex.name); ok(ex.files.length === 5 && ex.files.every(function (f) { return /^(Detail_etudiants\/)?05_/.test(f); }), "fichiers préfixés par le numéro du jeu : " + ex.files.join(", "));
ok(ex.list[0].e.pseudo === "Léa" && ex.list[0].rang === 1, "classement trié par note");
fs.writeFileSync("/tmp/export-test.zip", ex.data);
