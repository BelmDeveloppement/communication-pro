/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
   Test des clés de réponse chiffrées : le public n'a aucune clé ; avec le bon code, la fusion redonne exactement les données complètes ; un mauvais code est refusé. */
require("./test_source.js");
var fs = require("fs"), vm = require("vm"), cp = require("child_process"), os = require("os"), path = require("path"), assert = require("assert");
var tmp = fs.mkdtempSync(path.join(os.tmpdir(), "cles-")), CODE = "TEST-" + Math.random().toString(36).slice(2, 10), n = 0;
cp.execFileSync("python3", ["-c", "import sys; sys.path.insert(0, '../sources-jeu05'); import fabriquer_cles as F; D=F.lire_source('../sources-jeu05/plateau-data.source.js'); pub,sec=F.split_all(D); F.ecrire(pub, F.chiffrer(sec, sys.argv[1]), sys.argv[2])", CODE, tmp]);
function charge(txt) { var c = { window: {} }; vm.runInNewContext(txt, c); return c.window.PLATEAU_DATA; }
var full = charge(fs.readFileSync("../sources-jeu05/plateau-data.source.js", "utf8")), pub = charge(fs.readFileSync(path.join(tmp, "plateau-data.js"), "utf8"));
var CARD = ["ok", "oks", "expl", "modele"], CH = ["ok", "oks", "ex", "why", "bad", "need", "res", "ovl", "soft", "dom", "path", "lo", "hi", "lt", "gte"];
function cartes(D) { var a = []; Object.keys(D.jeux).forEach(function (k) { a = a.concat(D.jeux[k].cartes); }); return a.concat(D.pieges.cartes); }
cartes(pub).forEach(function (c) {
  CARD.forEach(function (k) { assert(!(k in c), "clé publique : " + k); n++; });
  (c.items || []).concat(c.slots || []).forEach(function (x) { assert(!("ok" in x), "ok d'item public"); n++; });
  (c.champs || []).forEach(function (f) { CH.forEach(function (k) { assert(!(k in f), "clé de champ publique : " + k); n++; }); (f.items || []).forEach(function (x) { assert(!("ok" in x)); n++; }); });
});
assert(fs.readFileSync(path.join(tmp, "plateau-data.js"), "utf8").indexOf(CODE) < 0 && fs.readFileSync(path.join(tmp, "plateau-keys.enc.json"), "utf8").indexOf(CODE) < 0, "code en clair"); n++;
global.window = global; global.PLATEAU_DATA = pub; global.TestFinal = require("./test-final.js"); var K = require("./plateau-keys.js");
global.fetch = function () { return Promise.resolve({ ok: true, json: function () { return Promise.resolve(JSON.parse(fs.readFileSync(path.join(tmp, "plateau-keys.enc.json"), "utf8"))); } }); };
K.load("MAUVAIS-CODE").then(function () { assert.fail("mauvais code accepté"); }, function () { n++; })
  .then(function () { assert(!K.ready()); return K.load(CODE); })
  .then(function () { assert(K.ready()); assert.deepStrictEqual(JSON.parse(JSON.stringify(pub)), JSON.parse(JSON.stringify(full))); n++; console.log("clés chiffrées : " + n + " vérifications, tout passe"); fs.rmSync(tmp, { recursive: true }); })
  .catch(function (e) { console.error("ÉCHEC", e.message); process.exit(1); });
