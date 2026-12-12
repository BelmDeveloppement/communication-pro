/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés. Créé avec l'aide de Claude (Anthropic), relu par l'auteur.
   Test final noté (règle 33) : tirage de 50 questions dans une banque de 600, mélange par étudiant, correction, barème.
   Pur, sans DOM, testable sous Node. La banque en clair n'existe que dans le navigateur de la tour de contrôle (déchiffrée à l'ouverture). */
(function (root) {
  "use strict";
  var N = 50, SEUIL = 10, IDK = -1;
  /* générateur pseudo-aléatoire déterministe (mulberry32) à partir d'une graine texte */
  function hash(s) { var h = 1779033703 ^ s.length; for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return h >>> 0; }
  function rng(seed) { var a = hash(String(seed)); return function () { a |= 0; a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function shuffle(arr, r) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* Tirage : réparti sur les thèmes (±1) et équilibré en difficulté, différent à chaque séance (graine). Retourne la liste des id. */
  function tirage(bank, seed, n) {
    n = n || N; var r = rng("tirage|" + seed), th = {}, i, k;
    bank.forEach(function (q) { (th[q.theme] = th[q.theme] || []).push(q); });
    var ids = Object.keys(th).sort(function (a, b) { return a - b; }), nt = ids.length;
    var base = Math.floor(n / nt), extra = n - base * nt, quota = {};
    ids.forEach(function (t) { quota[t] = base; });
    shuffle(ids, r).slice(0, extra).forEach(function (t) { quota[t]++; });
    /* mix de difficulté visé : proportion de la banque */
    var dc = { 1: 0, 2: 0, 3: 0 }; bank.forEach(function (q) { dc[q.diff]++; });
    var want = { 1: Math.round(n * dc[1] / bank.length), 3: Math.round(n * dc[3] / bank.length) }; want[2] = n - want[1] - want[3];
    var got = { 1: 0, 2: 0, 3: 0 }, pick = [];
    shuffle(ids, r).forEach(function (t) {
      var pool = shuffle(th[t], r);
      for (k = 0; k < quota[t]; k++) {
        var best = null;
        [1, 2, 3].forEach(function (d) { var has = pool.some(function (q) { return q.diff === d; }); if (!has) return; var def = want[d] - got[d]; if (best === null || def > best.def) best = { d: d, def: def }; });
        var ix = 0; for (i = 0; i < pool.length; i++) if (pool[i].diff === best.d) { ix = i; break; }
        var q = pool.splice(ix, 1)[0]; got[q.diff]++; pick.push(q.id);
      }
    });
    return shuffle(pick, r);
  }

  /* Vue d'un étudiant : questions (ordre mélangé) et réponses (ordre mélangé) SANS la clé. Réponse « Je ne sais pas » = index -1. */
  function permOptions(qid, sid, seed) { return shuffle([0, 1, 2, 3], rng("opts|" + seed + "|" + sid + "|" + qid)); }
  function ordre(ids, sid, seed) { return shuffle(ids, rng("ordre|" + seed + "|" + sid)); }
  function vue(bank, ids, sid, seed) {
    var by = {}; bank.forEach(function (q) { by[q.id] = q; });
    return ordre(ids, sid, seed).map(function (id, k) {
      var q = by[id], p = permOptions(id, sid, seed);
      return { n: k + 1, id: id, th: q.theme, q: q.q, opts: p.map(function (j) { return q.opts[j]; }) };
    });
  }
  /* Correction côté tour : answers = { id: indexAffiché (0..3) | -1 | absent }. */
  function corriger(bank, ids, sid, seed, answers) {
    var by = {}; bank.forEach(function (q) { by[q.id] = q; });
    var b = 0, m = 0, s = 0, det = [], parTheme = {};
    ordre(ids, sid, seed).forEach(function (id, k) {
      var q = by[id], p = permOptions(id, sid, seed), a = answers ? answers[id] : undefined, rep = (a === undefined || a === null) ? IDK : a;
      var bon = p.indexOf(q.ok), st = rep === IDK ? "nsp" : (rep === bon ? "ok" : "ko");
      if (st === "ok") b++; else if (st === "ko") m++; else s++;
      var pt = parceTheme(parTheme, q.theme, st);
      det.push({ n: k + 1, id: id, th: q.theme, themeNom: q.themeNom, diff: q.diff, q: q.q, opts: p.map(function (j) { return q.opts[j]; }), bonne: bon, rep: rep, st: st, expl: q.expl, src: q.src });
    });
    return { bonnes: b, mauvaises: m, sans: s, note: note(b, m), reussi: note(b, m) >= SEUIL, det: det, parTheme: parTheme };
  }
  function parceTheme(pt, t, st) { var o = pt[t] || (pt[t] = { ok: 0, ko: 0, nsp: 0 }); o[st]++; return o; }
  /* Barème : note sur 20 = 0,4 × (bonnes − mauvaises ÷ 3), plancher à 0. */
  function note(bonnes, mauvaises) { return Math.max(0, 0.4 * (bonnes - mauvaises / 3)); }
  function noteTxt(x) { return (Math.round(x * 10) / 10).toFixed(1).replace(".", ","); }
  function verdict(x) { return x >= SEUIL ? "Réussi ✓" : "Échec ✗"; }

  /* Chiffrement de la banque (AES-GCM, clé dérivée par PBKDF2) : la banque en clair n'est jamais publiée. */
  function subtle() { return (root.crypto && root.crypto.subtle) || (typeof require !== "undefined" ? require("crypto").webcrypto.subtle : null); }
  function b64(u8) { var s = ""; for (var i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return (typeof btoa !== "undefined" ? btoa(s) : Buffer.from(s, "binary").toString("base64")); }
  function unb64(s) { var b = typeof atob !== "undefined" ? atob(s) : Buffer.from(s, "base64").toString("binary"), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function cle(pass, salt, usage) { var S = subtle(); return S.importKey("raw", new TextEncoder().encode(pass), "PBKDF2", false, ["deriveKey"]).then(function (k) { return S.deriveKey({ name: "PBKDF2", salt: salt, iterations: 250000, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, usage); }); }
  function chiffrer(bank, pass, rnd) {
    var S = subtle(), cr = root.crypto || require("crypto").webcrypto, salt = cr.getRandomValues(new Uint8Array(16)), iv = cr.getRandomValues(new Uint8Array(12));
    return cle(pass, salt, ["encrypt"]).then(function (k) { return S.encrypt({ name: "AES-GCM", iv: iv }, k, new TextEncoder().encode(JSON.stringify(bank))); })
      .then(function (ct) { return { v: 1, alg: "AES-GCM/PBKDF2-SHA256-250000", n: bank.length, salt: b64(salt), iv: b64(iv), ct: b64(new Uint8Array(ct)) }; });
  }
  function dechiffrer(pack, pass) {
    var S = subtle(); return cle(pass, unb64(pack.salt), ["decrypt"]).then(function (k) { return S.decrypt({ name: "AES-GCM", iv: unb64(pack.iv) }, k, unb64(pack.ct)); })
      .then(function (pt) { return JSON.parse(new TextDecoder().decode(pt)); });
  }
  var api = { N: N, SEUIL: SEUIL, IDK: IDK, rng: rng, shuffle: shuffle, tirage: tirage, vue: vue, ordre: ordre, permOptions: permOptions, corriger: corriger, note: note, noteTxt: noteTxt, verdict: verdict, chiffrer: chiffrer, dechiffrer: dechiffrer };
  if (typeof module !== "undefined") module.exports = api; else root.TestFinal = api;
})(typeof window !== "undefined" ? window : this);
