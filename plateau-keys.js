/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
   Clés de réponse du plateau (jeu 5) : chargées chiffrées, déchiffrées dans la tour de contrôle seulement avec le code de la tour.
   Les joueurs et la projection n'ont jamais les clés : ils reçoivent le corrigé de la tour une fois la Question close. */
(function (root) {
  "use strict";
  var ready = false;
  /* Fusionne le arbre creux des clés dans les données publiques (tableaux : par position ; objets : par nom). */
  function merge(t, s) {
    if (s == null) return t;
    if (Array.isArray(s)) { s.forEach(function (x, i) { if (x != null && t && t[i] != null) merge(t[i], x); }); return t; }
    Object.keys(s).forEach(function (k) {
      var v = s[k];
      if (v && typeof v === "object" && t[k] && typeof t[k] === "object") merge(t[k], v); else t[k] = v;
    });
    return t;
  }
  function apply(D, sec) {
    Object.keys(sec.jeux || {}).forEach(function (k) { if (D.jeux[k]) merge(D.jeux[k].cartes, sec.jeux[k]); });
    if (sec.pieges) merge(D.pieges.cartes, sec.pieges);
    return D;
  }
  function load(code) {
    var TF = root.TestFinal; if (!TF || !root.fetch) return Promise.reject(new Error("moteur absent"));
    return root.fetch("plateau-keys.enc.json?v=" + Date.now()).then(function (r) { if (!r.ok) throw new Error("fichier des clés introuvable"); return r.json(); })
      .then(function (p) { return TF.dechiffrer(p, String(code || "").trim()); })
      .then(function (sec) { apply(root.PLATEAU_DATA, sec); ready = true; return true; });
  }
  root.J51Keys = { merge: merge, apply: apply, load: load, ready: function () { return ready; } };
  if (typeof module !== "undefined" && module.exports) module.exports = root.J51Keys;
})(typeof window !== "undefined" ? window : globalThis);
