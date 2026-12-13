/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés. Créé avec l'aide de Claude (Anthropic), relu par l'auteur.
   Export du test final (règle 34, fiche convention-exports-jeux) : ZIP rangé, fichiers .xlsx préfixés par le numéro du jeu. Pur, testable sous Node. */
(function (root) {
  "use strict";
  var TF = root.TestFinal || (typeof require !== "undefined" ? require("./test-final.js") : null), X = root.ExportXlsx || (typeof require !== "undefined" ? require("./export-xlsx.js") : null);
  var COPY = "© 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.", S = X.ST, NUM = "05", SUJET = "Communication-pro";
  function dec(x) { return { v: Math.round(x * 10) / 10, s: S.dec }; }
  function slug(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "etudiant"; }
  function lettre(i) { return "ABCD".charAt(i); }
  function res(r) { return r.reussi ? "✓ Réussi" : "✗ Échec"; }
  function copyRow(n) { var r = []; for (var i = 0; i < n - 1; i++) r.push(""); return [{ v: COPY, s: S.note }]; }
  /* TS : { seed, ids, st: { sid: { pseudo, nom, prenom, ans, done, res, valide } } } ; bank : banque en clair ; date : AAAA-MM-JJ */
  function build(TS, bank, date) {
    var by = {}; bank.forEach(function (q) { by[q.id] = q; });
    var ids = TS.ids, list = Object.keys(TS.st).map(function (sid) { var e = TS.st[sid], r = TF.corriger(bank, ids, sid, TS.seed, e.ans || {}); return { sid: sid, e: e, r: r }; })
      .sort(function (a, b) { return b.r.note - a.r.note || (a.e.pseudo || "").localeCompare(b.e.pseudo || ""); });
    var noms = {}, files = [];
    list.forEach(function (x, i) { x.rang = i + 1; });
    var n = list.length, moy = n ? list.reduce(function (s, x) { return s + x.r.note; }, 0) / n : 0, nok = list.filter(function (x) { return x.r.reussi; }).length;
    var th = {}; list.forEach(function (x) { Object.keys(x.r.parTheme).forEach(function (t) { var o = th[t] || (th[t] = { ok: 0, ko: 0, nsp: 0 }), p = x.r.parTheme[t]; o.ok += p.ok; o.ko += p.ko; o.nsp += p.nsp; }); });
    var tn = {}; bank.forEach(function (q) { tn[q.theme] = q.themeNom; });
    var syn = [["Indicateur", "Valeur"], ["Jeu", NUM + " · Communication professionnelle de l'ingénieur"], ["Date de la séance", date], ["Questions par test", ids.length], ["Étudiants ayant un test", n],
      ["Tests validés (bouton « Valider le test »)", list.filter(function (x) { return x.e.valide; }).length], ["Moyenne de la classe /20", dec(moy)], ["Réussite (≥ 10/20)", nok + " sur " + n + (n ? " (" + Math.round(100 * nok / n) + " %)" : "")],
      ["Barème", "bonne réponse +1 · mauvaise −1/3 · « Je ne sais pas » 0 · note = 0,4 × (bonnes − mauvaises ÷ 3), plancher 0"], [], copyRow(2)];
    var par = [["Thème", "Intitulé", "Bonnes", "Mauvaises", "Sans réponse", "Taux de bonnes réponses"]];
    Object.keys(th).sort(function (a, b) { return a - b; }).forEach(function (t) { var o = th[t], tot = o.ok + o.ko + o.nsp; par.push([+t, tn[t], o.ok, o.ko, o.nsp, { v: tot ? o.ok / tot : 0, s: S.pct }]); });
    par.push([], copyRow(6));
    files.push({ name: NUM + "_Test-final_Synthese_classe.xlsx", data: X.xlsx([{ name: "Synthèse", rows: syn, widths: [44, 70], filterRows: 9 }, { name: "Par thème", rows: par, widths: [8, 60, 10, 12, 14, 24], filterRows: par.length - 2 }]) });
    var cl = [["Rang", "Pseudo", "Nom", "Prénom", "Bonnes", "Mauvaises", "Sans réponse", "Note /20", "Résultat", "Test validé"]];
    list.forEach(function (x) { cl.push([x.rang, x.e.pseudo, x.e.nom || "", x.e.prenom || "", x.r.bonnes, x.r.mauvaises, x.r.sans, dec(x.r.note), res(x.r), x.e.valide ? "✓ oui" : "✗ non (corrigé à la clôture)"]); });
    var nf = cl.length - 1; cl.push([], copyRow(10));
    files.push({ name: NUM + "_Test-final_Classement.xlsx", data: X.xlsx([{ name: "Classement", rows: cl, widths: [8, 20, 20, 20, 10, 12, 14, 12, 14, 28], filterRows: nf, freezeCols: 2 }]) });
    list.forEach(function (x) {
      var base = slug((x.e.nom || "") + "-" + (x.e.prenom || "") + (x.e.nom || x.e.prenom ? "" : x.e.pseudo)), k = base; for (var c = 2; noms[k]; c++) k = base + "-" + c; noms[k] = 1;
      var rows = [["N°", "Thème", "Difficulté", "Question", "A", "B", "C", "D", "Réponse de l'étudiant", "Bonne réponse", "Résultat", "Explication", "Source"]];
      x.r.det.forEach(function (d) {
        var rep = d.rep === -1 ? "Je ne sais pas (0 point)" : lettre(d.rep) + ". " + d.opts[d.rep], bon = lettre(d.bonne) + ". " + d.opts[d.bonne], st = d.st === "ok" ? "✓ Juste (+1)" : d.st === "ko" ? "✗ Faux (−1/3)" : "● Sans réponse (0)";
        rows.push([{ v: d.n, s: S.wrap }, { v: d.th + " · " + d.themeNom, s: S.wrap }, { v: ["", "facile", "moyen", "difficile"][d.diff], s: S.wrap }, { v: d.q, s: S.wrap }, { v: d.opts[0], s: S.wrap }, { v: d.opts[1], s: S.wrap }, { v: d.opts[2], s: S.wrap }, { v: d.opts[3], s: S.wrap }, { v: rep, s: S.wrap }, { v: bon, s: S.wrap }, { v: st, s: S.wrap }, { v: d.expl, s: S.wrap }, { v: d.src, s: S.wrap }]);
      });
      var nq = rows.length - 1; rows.push([], copyRow(13));
      var head = [["Étudiant", (x.e.prenom || "") + " " + (x.e.nom || "") + " (pseudo : " + x.e.pseudo + ")"], ["Note /20", dec(x.r.note)], ["Résultat", res(x.r)], ["Bonnes · mauvaises · sans réponse", x.r.bonnes + " · " + x.r.mauvaises + " · " + x.r.sans], ["Rang", x.rang + " sur " + n], [], copyRow(2)];
      files.push({ name: "Detail_etudiants/" + NUM + "_Detail_" + k + ".xlsx", data: X.xlsx([{ name: "Résumé", rows: head, header: 0, widths: [36, 60] }, { name: "Détail", rows: rows, widths: [6, 26, 11, 50, 30, 30, 30, 30, 34, 34, 18, 60, 40], filterRows: nq, freezeCols: 1 }]) });
    });
    return { name: NUM + "_" + SUJET + "_Test-final_" + date + ".zip", data: X.zip(files), files: files.map(function (f) { return f.name; }), list: list };
  }
  var api = { build: build, slug: slug, NUM: NUM };
  if (typeof module !== "undefined") module.exports = api; else root.TestFinalExport = api;
})(typeof window !== "undefined" ? window : this);
