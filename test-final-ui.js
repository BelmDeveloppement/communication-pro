/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés. Créé avec l'aide de Claude (Anthropic), relu par l'auteur.
   Test final noté (règle 33) : écran joueur, panneau de la tour de contrôle, projection. S'appuie sur test-final.js (moteur) et test-final-export.js (export).
   Palette de l'auteur (règle 9) : bleu #56B4E9, orange #FF8A3D, jaune #F0E442 ; toujours un mot ou un symbole en plus de la couleur. */
(function () {
  "use strict";
  var TF = window.TestFinal, EX = window.TestFinalExport, BLEU = "#56B4E9", ORANGE = "#FF8A3D", JAUNE = "#F0E442", NAVY = "#1F2A5C";
  function copy() { return "© 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés."; }
  function today() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }

  /* ================= Côté joueur ================= */
  function player(o) {
    var h = o.h, LSget = o.LSget, LSset = o.LSset, send = o.send, me = o.me, box = h("div", { class: "jx-tf" }), st = { seed: null, vue: null, ans: {}, ident: null, done: false, res: null, cur: 0, ph: "off", asked: 0 }, lastKey = "", ready = false;
  function K() { return "tf-p-" + me.code + "-" + me.sid + "-" + st.seed; }
    function load() { var s = LSget(K()); if (s) { st.ans = s.ans || {}; st.ident = s.ident || null; st.done = !!s.done; st.res = s.res || null; st.cur = s.cur || 0; st.vue = s.vue || null; } }
    function save() { LSset(K(), { ans: st.ans, ident: st.ident, done: st.done, res: st.res, cur: st.cur, vue: st.vue }); }
    function takes(tf) { return !!tf && tf.ph && tf.ph !== "off"; }
    function ask() { if (Date.now() - st.asked < 2500) return; st.asked = Date.now(); send({ t: "tfget" }); }
    function onmsg(m) {
      if (m.t === "tfv") { if (m.seed !== st.seed) return true; if (m.vue) st.vue = m.vue; var a = m.ans || {}; Object.keys(a).forEach(function (k) { if (st.ans[k] === undefined) st.ans[k] = a[k]; }); if (m.ident) st.ident = m.ident; if (m.done) { st.done = true; st.res = m.res; } save(); draw(true); return true; }
      if (m.t === "tfres") { st.done = true; st.res = m.res; save(); draw(true); return true; }
      if (m.t === "tfok") { return true; }
      return false;
    }
    function mount(body, snap) {
      var tf = snap.tf; if (tf.seed !== st.seed) { st = { seed: tf.seed, vue: null, ans: {}, ident: null, done: false, res: null, cur: 0, ph: tf.ph, asked: 0 }; load(); lastKey = ""; }
      st.ph = tf.ph; if (tf.done && !st.done) { st.done = true; }
      if (box.parentNode !== body) { body.innerHTML = ""; body.appendChild(box); lastKey = ""; }
      draw(false); return true;
    }
    function draw(force) {
      var need = (st.ph === "test" || st.ph === "clos") && !st.vue; if (need) ask();
      var k = [st.ph, st.seed, !!st.vue, st.done, !!st.ident].join("|"); if (!force && k === lastKey) return; lastKey = k; box.innerHTML = ""; view();
    }
    function pano(titre, ...rest) { return h("div", { class: "card", style: "border:2px solid " + BLEU }, h("h2", {}, titre), ...rest); }
    function view() {
      if (st.done) return box.appendChild(resultat());
      if (st.ph === "prep") return box.appendChild(pano("Test final : préparation", h("p", {}, "● Le test final va bientôt commencer. Gardez cette page ouverte."), h("p", { class: "meta" }, "Un seul appareil suffit : ordinateur d'abord, téléphone en secours.")));
      if (st.ph === "clos") return box.appendChild(pano("Test final : clos", h("p", {}, "Le test est clos. Vos réponses enregistrées ont été prises en compte."), h("p", { class: "meta" }, "Votre note vous sera communiquée par l'enseignant.")));
      if (!st.vue) return box.appendChild(pano("Test final", h("p", {}, "● Chargement de vos questions… Si rien ne s'affiche, attendez quelques secondes : l'enseignant doit avoir déverrouillé la banque.")));
      if (!st.ident) return box.appendChild(identite());
      question();
    }
    function identite() {
      var nom = h("input", { placeholder: "Nom de famille", maxlength: 40, autocomplete: "family-name" }), pre = h("input", { placeholder: "Prénom", maxlength: 40, autocomplete: "given-name" }), msg = h("p", { class: "meta", style: "color:" + NAVY + ";font-weight:700" });
      return pano("Test final noté", h("p", {}, "Avant de commencer, saisissez votre identité civile. Elle sert uniquement à l'enseignant pour la note : elle n'est jamais affichée aux autres joueurs ni projetée."),
        h("p", {}, "Nom :"), nom, h("p", {}, "Prénom :"), pre, msg,
        h("button", { class: "ok", onclick: function () { var a = nom.value.trim(), b = pre.value.trim(); if (!a || !b) { msg.textContent = "▲ Renseignez les deux champs."; return; } st.ident = { nom: a, prenom: b }; save(); send({ t: "tfid", nom: a, prenom: b }); lastKey = ""; draw(true); } }, "Valider mon identité et commencer"),
        h("p", { class: "meta" }, "Test individuel, à votre rythme, sans minuteur. Chaque question : 4 réponses possibles dont une seule juste, ou « Je ne sais pas » (0 point). Bonne réponse : +1 point ; mauvaise : −1/3 de point. Vous pouvez revenir sur vos réponses jusqu'au bouton « Valider le test », qui est définitif. Seuil de réussite : 10/20."));
    }
    function nbRep() { return st.vue.filter(function (q) { return st.ans[q.id] !== undefined; }).length; }
    var pushT = null;
    function pushAns() { clearTimeout(pushT); pushT = setTimeout(function () { send({ t: "tfp", ans: st.ans }); }, 400); }
    function question() {
      var V = st.vue, c = Math.min(Math.max(0, st.cur), V.length - 1), q = V[c], wrap = h("div", {});
      var grid = h("div", { style: "display:flex;flex-wrap:wrap;gap:4px;margin:8px 0" });
      V.forEach(function (x, i) { var r = st.ans[x.id] !== undefined; grid.appendChild(h("button", { class: "sec", title: "Question " + (i + 1) + (r ? " : répondue" : " : sans réponse"), style: "min-width:44px;padding:4px 6px;font-size:13px;" + (i === c ? "outline:3px solid " + NAVY + ";" : "") + (r ? "background:" + BLEU + ";color:#0b1d33;border:1px solid " + NAVY + ";" : "background:#fff;color:#0b1d33;border:1px solid #8A93A8;"), onclick: function () { go(i); } }, (r ? "● " : "○ ") + (i + 1))); });
      var opts = h("div", {}); var L = ["A", "B", "C", "D"];
      q.opts.forEach(function (t, i) { var sel = st.ans[q.id] === i; opts.appendChild(h("button", { class: "sec", style: "display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;white-space:normal;border:2px solid " + (sel ? NAVY : "#8A93A8") + ";background:" + (sel ? BLEU : "#fff") + ";color:#0b1d33;font-weight:" + (sel ? 700 : 400), onclick: function () { pick(q, i); } }, (sel ? "● " : "○ ") + L[i] + ". " + t)); });
      var idk = st.ans[q.id] === -1; opts.appendChild(h("button", { class: "sec", style: "display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border:2px dashed " + (idk ? NAVY : "#8A93A8") + ";background:" + (idk ? JAUNE : "#fff") + ";color:#0b1d33;font-weight:" + (idk ? 700 : 400), onclick: function () { pick(q, -1); } }, (idk ? "● " : "○ ") + "Je ne sais pas (0 point)"));
      wrap.appendChild(h("div", { class: "card", style: "border:2px solid " + BLEU }, h("div", { style: "display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap" }, h("b", {}, "Test final · Question " + (c + 1) + " sur " + V.length), h("span", { class: "meta" }, "● " + nbRep() + " répondues · ○ " + (V.length - nbRep()) + " sans réponse")), h("p", { style: "font-size:1.1em;margin:10px 0" }, q.q), opts,
        h("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:6px" }, h("button", { class: "sec", disabled: c === 0 ? "disabled" : null, onclick: function () { go(c - 1); } }, "← Précédente"), h("button", { class: "sec", disabled: c === V.length - 1 ? "disabled" : null, onclick: function () { go(c + 1); } }, "Suivante →"))));
      wrap.appendChild(h("div", { class: "card" }, h("b", {}, "Aller à une question"), grid, h("p", { class: "meta" }, "Vous pouvez modifier une réponse tant que vous n'avez pas validé le test.")));
      wrap.appendChild(h("div", { class: "card", style: "border:2px solid " + ORANGE }, h("b", {}, "▲ Valider le test (définitif)"), h("p", { class: "meta" }, "Après validation, vous ne pourrez plus modifier vos réponses."), h("button", { class: "ok", onclick: function () { valider(); } }, "Valider le test")));
      wrap.appendChild(h("p", { class: "meta" }, copy())); box.innerHTML = ""; box.appendChild(wrap);
    }
    function go(i) { st.cur = Math.max(0, Math.min(st.vue.length - 1, i)); save(); box.innerHTML = ""; question(); try { window.scrollTo(0, 0); } catch (e) {} }
    function pick(q, i) { st.ans[q.id] = i; save(); pushAns(); box.innerHTML = ""; question(); }
    function valider() {
      var vide = st.vue.length - nbRep(), msg = "Valider définitivement le test ?" + (vide ? "\n\n▲ " + vide + " question(s) sans réponse compteront 0 point." : "") + "\n\nVous ne pourrez plus modifier vos réponses.";
      if (!confirm(msg)) return; send({ t: "tfsub", ans: st.ans }); box.innerHTML = ""; box.appendChild(pano("Test final", h("p", {}, "● Envoi de votre test à l'enseignant…"))); lastKey = "";
      var n = 0, t = setInterval(function () { n++; if (st.done || n > 30) { clearInterval(t); return; } send({ t: "tfsub", ans: st.ans }); }, 3000);
    }
    function resultat() {
      var r = st.res || {}, ok = r.note >= TF.SEUIL;
      return pano("Test final : validé ✓", h("p", { style: "font-size:1.4em" }, h("b", {}, "Note : " + TF.noteTxt(r.note || 0) + " / 20"), "  ·  ", ok ? "✓ Réussi" : "✗ Échec"), h("p", {}, "✓ " + r.bonnes + " bonnes · ✗ " + r.mauvaises + " mauvaises · ● " + r.sans + " sans réponse"), h("p", { class: "meta" }, "Seuil de réussite : 10/20. Barème : +1 par bonne réponse, −1/3 par mauvaise, 0 pour « Je ne sais pas ». La correction détaillée est commentée en séance."), h("p", { class: "meta" }, copy()));
    }
    return { takes: takes, mount: mount, onmsg: onmsg };
  }

  /* ================= Tour de contrôle ================= */
  function tower(o) {
    var h = o.h, G = o.G, LSget = o.LSget, LSset = o.LSset, send = o.send, touch = o.touch, KEY = "tf-tdc-" + G.code, bank = null, bankMsg = "Banque verrouillée : saisissez la clé de la banque ou importez le fichier.", loading = false;
    var TS = LSget(KEY) || { ph: "off", seed: null, ids: [], st: {} };
    function save() { LSset(KEY, TS); publish(); }
    function pseudo(real) { var p = G.players[real]; return p ? p.nom : "?"; }
    function avatar(real) { var p = G.players[real]; return p && p.av ? p.av : ""; }
    function pub(real) { var e = TS.st[real]; return { ph: TS.ph, seed: TS.seed, n: TS.ids.length, done: !!(e && e.done) }; }
    /* données publiques : jamais de nom ni de prénom (règle 33) */
    function publish() {
      var ls = Object.keys(TS.st).map(function (s) { return TS.st[s]; }), nd = ls.filter(function (e) { return e.done; }).length;
      var rk = TS.ph === "clos" ? ls.map(function (e) { return { pseudo: e.pseudo, av: e.av || "", note: e.res ? e.res.note : 0 }; }).sort(function (a, b) { return b.note - a.note; }) : [];
      G.tfpub = TS.ph === "off" ? null : { ph: TS.ph, nb: ls.length, done: nd, rank: rk };
    }
    function unlock(pass) { loading = true; bankMsg = "● Déverrouillage…"; touch(); return fetch("banque-test.enc.json?v=" + Date.now()).then(function (r) { if (!r.ok) throw new Error("fichier introuvable"); return r.json(); }).then(function (p) { return TF.dechiffrer(p, pass.trim()); })
      .then(function (b) { bank = b; bankMsg = "✓ Banque déverrouillée : " + b.length + " questions."; }, function (e) { bank = null; bankMsg = "✗ Clé refusée ou fichier illisible (" + (e && e.message || e) + ")."; }).then(function () { loading = false; touch(); }); }
    if (window.J51_CODE) setTimeout(function () { if (!bank) unlock(window.J51_CODE); }, 0);   /* lien enseignant : déverrouillage automatique */
    function importFile(f) { var r = new FileReader(); r.onload = function () { try { var b = JSON.parse(r.result); if (!Array.isArray(b) || b.length < 100 || !b[0].opts) throw new Error("format"); bank = b; bankMsg = "✓ Banque importée : " + b.length + " questions."; } catch (e) { bank = null; bankMsg = "✗ Fichier non reconnu."; } touch(); }; r.readAsText(f); }
    function prepare() { if (!bank) return; TS = { ph: "prep", seed: Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), ids: TF.tirage(bank, "x" + Date.now() + Math.random()), st: TS.st && TS.ph === "off" ? {} : {}, date: today() }; save(); touch(); }
    function open() { if (!bank) { bankMsg = "▲ Déverrouillez d'abord la banque."; return touch(); } if (TS.ph === "off" || TS.ph === "clos") prepare(); TS.ph = "test"; save(); touch(); }
    function close() { if (TS.ph !== "test" && TS.ph !== "prep") return; TS.ph = "clos"; if (bank) Object.keys(TS.st).forEach(function (s) { gradeIf(s); }); save(); touch(); }
    function gradeIf(s) { var e = TS.st[s]; if (!e || e.done || !bank) return; e.res = sum(TF.corriger(bank, TS.ids, s, TS.seed, e.ans || {})); e.done = true; e.valide = false; }
    function sum(r) { return { note: r.note, bonnes: r.bonnes, mauvaises: r.mauvaises, sans: r.sans }; }
    function ent(real) { return TS.st[real] || (TS.st[real] = { pseudo: pseudo(real), nom: "", prenom: "", ans: {}, n: 0, done: false, valide: false, res: null }); }
    function onmsg(m, real) {
      if (!/^tf/.test(m.t || "")) return false;
      if (TS.ph === "off" && m.t === "tfget") { send(m.sid, { t: "tfv", seed: null }); return true; }
      if (TS.ph === "off") return true; var e = ent(real); e.pseudo = pseudo(real); e.av = avatar(real);
      if (m.t === "tfget") { if (!e.nom && G.players[real] && G.players[real].fam && G.players[real].pre) { e.nom = G.players[real].fam; e.prenom = G.players[real].pre; save(); } if (!bank) { send(m.sid, { t: "tfv", seed: TS.seed, wait: true }); return true; } send(m.sid, { t: "tfv", seed: TS.seed, vue: TS.ph === "prep" ? null : TF.vue(bank, TS.ids, real, TS.seed), ans: e.ans, ident: e.nom ? { nom: e.nom, prenom: e.prenom } : null, done: e.done, res: e.res }); return true; }
      if (m.t === "tfid") { e.nom = String(m.nom || "").slice(0, 40); e.prenom = String(m.prenom || "").slice(0, 40); save(); send(m.sid, { t: "tfok" }); touch(); return true; }
      if (e.done) { if (m.t === "tfsub") send(m.sid, { t: "tfres", res: e.res }); return true; }
      if (m.t === "tfp" && TS.ph === "test") { e.ans = cleanAns(m.ans); e.n = Object.keys(e.ans).length; save(); touch(); return true; }
      if (m.t === "tfsub" && bank) { e.ans = cleanAns(m.ans); e.n = Object.keys(e.ans).length; e.res = sum(TF.corriger(bank, TS.ids, real, TS.seed, e.ans)); e.done = true; e.valide = true; save(); send(m.sid, { t: "tfres", res: e.res }); touch(); return true; }
      return true;
    }
    function cleanAns(a) { var o2 = {}; Object.keys(a || {}).forEach(function (k) { var v = a[k]; if (TS.ids.indexOf(+k) >= 0 && (v === -1 || v === 0 || v === 1 || v === 2 || v === 3)) o2[k] = v; }); return o2; }
    /* signal du PowerPoint : étiquette ROUTE_JEU = TEST (page des règles : ouvre le test) ou TEST:c (page des résultats : le clôt) */
    function onSignal(k) {
      if (k === "TEST") { if (TS.ph === "test") return "Page « Test final » : le test est déjà ouvert."; if (!bank) return "▲ Page « Test final » reçue, mais la banque est verrouillée : ouvrez l'onglet « Test final » de la tour."; open(); return "Test final ouvert par le PowerPoint."; }
      if (k === "TEST:c") { if (TS.ph !== "test") return "Page « Résultats » reçue : aucun test en cours."; close(); return "Test final clos par le PowerPoint : classement affiché."; }
      return null;
    }
    function resetAll() {
      var n = Object.keys(TS.st).length; if (!n) { TS = { ph: "off", seed: null, ids: [], st: {} }; save(); return true; }
      if (!TS.exported && !confirm("▲ Le test final n'a pas été exporté. Les réponses et notes de " + n + " étudiant(s) seront effacées définitivement.\n\nEffacer sans exporter ?")) return false;
      TS = { ph: "off", seed: null, ids: [], st: {} }; save(); return true;
    }
    function exportZip() { if (!bank) { bankMsg = "▲ Banque verrouillée : l'export a besoin d'elle pour la correction."; return touch(); } Object.keys(TS.st).forEach(function (s) { if (TS.ph === "clos") gradeIf(s); });
      var r = EX.build(TS, bank, TS.date || today()); var a = h("a", { href: URL.createObjectURL(new Blob([r.data], { type: "application/zip" })), download: r.name }); document.body.appendChild(a); a.click(); a.remove(); TS.exported = Date.now(); save(); touch(); }
    function reset() {
      var n = Object.keys(TS.st).length; if (n && !TS.exported && !confirm("▲ Le test n'a pas été exporté. Les réponses et notes de " + n + " étudiant(s) seront effacées définitivement de ce navigateur.\n\nEffacer sans exporter ?")) return;
      if (n && TS.exported && !confirm("Effacer les données du test final de ce navigateur ?")) return; TS = { ph: "off", seed: null, ids: [], st: {} }; save(); touch();
    }
    /* panneau enseignant : élément persistant (les champs saisis ne sont pas détruits à chaque rafraîchissement) */
    var root = h("div", { class: "card" }), top = h("div", {}), lst = h("div", {}), passEl = null;
    root.appendChild(top); root.appendChild(lst);
    function buildTop() {
      top.innerHTML = ""; var pass = h("input", { type: "password", placeholder: "Clé de la banque (voir le document enseignant)", style: "max-width:380px", value: passEl ? passEl.value : "" }); passEl = pass;
      top.appendChild(h("h3", {}, "Test final noté · 50 questions tirées d'une banque de " + (bank ? bank.length : 600)));
      top.appendChild(h("p", { class: "meta" }, bankMsg));
      top.appendChild(h("div", { class: "jx-ctl" }, pass, h("button", { class: "sec", disabled: loading ? "disabled" : null, onclick: function () { unlock(pass.value); } }, "Déverrouiller la banque"), h("span", { class: "meta" }, " ou "), h("input", { type: "file", accept: ".json", onchange: function () { if (this.files[0]) importFile(this.files[0]); } })));
      var ph = { off: "○ pas de test", prep: "● préparé : les joueurs attendent", test: "● test en cours", clos: "✓ test clos, classement affiché" }[TS.ph];
      top.appendChild(h("p", {}, h("b", {}, "État : "), ph + (TS.seed ? " · tirage n° " + TS.seed.slice(-5) : "")));
      top.appendChild(h("div", { class: "jx-ctl" },
        h("button", { class: "sec", disabled: bank ? null : "disabled", onclick: prepare }, "Tirer 50 questions"),
        h("button", { class: "ok", disabled: bank ? null : "disabled", onclick: open }, "Ouvrir le test"),
        h("button", { class: "r", disabled: TS.ph === "test" || TS.ph === "prep" ? null : "disabled", onclick: function () { if (confirm("Clore le test ? Les tests non validés seront corrigés avec les réponses déjà enregistrées, et le classement sera projeté.")) close(); } }, "Clore et afficher le classement"),
        h("button", { class: "sec", disabled: Object.keys(TS.st).length ? null : "disabled", onclick: exportZip }, "Exporter (ZIP)"),
        h("button", { class: "sec", onclick: reset }, "Nouvelle partie du test")));
      top.appendChild(h("p", { class: "meta" }, "Données conservées dans ce navigateur uniquement (ni relais, ni serveur). Le PowerPoint ouvre le test (page « Règles ») et le clôt (page « Résultats ») si la banque est déverrouillée. Ne projetez pas cet onglet."));
    }
    var topKey = "";
    function update() {
      var k = [bank ? 1 : 0, bankMsg, TS.ph, TS.seed, loading, Object.keys(TS.st).length].join("|"); if (k !== topKey) { topKey = k; buildTop(); }
      lst.innerHTML = ""; var sids = Object.keys(TS.st); if (!sids.length) return lst.appendChild(h("p", { class: "meta" }, "Aucun étudiant n'a encore ouvert le test."));
      var tot = TS.ids.length || 50, rows = sids.map(function (s) { var e = TS.st[s]; return { e: e, n: e.done ? tot : Math.min(e.n || 0, tot) }; }).sort(function (a, b) { return (b.e.done - a.e.done) || (a.e.pseudo || "").localeCompare(b.e.pseudo || ""); });
      lst.appendChild(h("table", {}, h("tr", {}, ["Pseudo", "Nom", "Prénom", "État", "Réponses", "Note /20"].map(function (c) { return h("th", {}, c); })), rows.map(function (x) { var e = x.e;
        return h("tr", {}, h("td", {}, e.pseudo || ""), h("td", {}, e.nom || "…"), h("td", {}, e.prenom || "…"), h("td", {}, e.done ? "✓ terminé" + (e.valide ? "" : " (clôture)") : "● en cours"), h("td", {}, x.n + " / " + tot), h("td", {}, e.done && e.res ? TF.noteTxt(e.res.note) + " " + (e.res.note >= TF.SEUIL ? "✓" : "✗") : "…")); })));
    }
    publish();
    return { resetAll: resetAll, onmsg: onmsg, pub: pub, panel: function () { update(); return root; }, update: update, onSignal: onSignal, phase: function () { return TS.ph; }, sig: function () { return TS.ph + Object.keys(TS.st).length; } };
  }

  /* ================= Projection ================= */
  function projection(h, p) {
    var box = h("div", { class: "jx-card", style: "padding:20px;border:3px solid " + BLEU }), nd = p.done, nb = Math.max(1, p.nb);
    if (p.ph !== "clos") {
      box.appendChild(h("h2", { style: "font-size:2em;color:#fff" }, "Test final en cours")); box.appendChild(h("p", { style: "font-size:1.6em" }, "✓ " + p.done + " terminé(s) sur " + p.nb + " · ● " + (p.nb - p.done) + " en cours"));
      box.appendChild(h("div", { style: "height:28px;background:#E6ECF5;border:2px solid " + NAVY + ";border-radius:14px;overflow:hidden" }, h("div", { style: "height:100%;width:" + Math.round(100 * nd / nb) + "%;background:" + BLEU })));
      box.appendChild(h("p", { class: "meta" }, "Chacun travaille à son rythme, sans minuteur. Les résultats seront affichés à la clôture."));
    } else {
      box.appendChild(h("h2", { style: "font-size:2em;color:#fff" }, "Test final : classement"));
      p.rank.slice(0, 20).forEach(function (r, i) { var ok = r.note >= TF.SEUIL; box.appendChild(h("div", { style: "display:flex;align-items:center;gap:10px;margin:6px 0;font-size:1.3em" }, h("b", { style: "width:46px" }, "#" + (i + 1)), h("span", { style: "width:230px;overflow:hidden;text-overflow:ellipsis" }, (r.av ? r.av + " " : "") + r.pseudo), h("div", { style: "flex:1;height:26px;background:#E6ECF5;border:1px solid #8A93A8;border-radius:13px;overflow:hidden" }, h("div", { style: "height:100%;width:" + Math.round(100 * r.note / 20) + "%;background:" + (ok ? BLEU : ORANGE) })), h("b", { style: "width:150px" }, TF.noteTxt(r.note) + " / 20 " + (ok ? "✓" : "✗")))); });
      box.appendChild(h("p", { class: "meta" }, "Seuil de réussite : 10/20 · ✓ réussi · ✗ échec"));
    }
    box.appendChild(h("p", { class: "meta" }, copy())); return box;
  }
  window.TFUI = { player: player, tower: tower, projection: projection };
})();
