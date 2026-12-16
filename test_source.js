/* © 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.
   Les tests du plateau ont besoin des données complètes (avec clés), qui ne sont jamais publiées : elles restent dans « sources ».
   Chemin : variable PLATEAU_SOURCE, sinon ../sources-jeu05/plateau-data.source.js. Sans ce fichier, les tests sont ignorés. */
var fs = require("fs"), path = process.env.PLATEAU_SOURCE || "../sources-jeu05/plateau-data.source.js";
if (!fs.existsSync(path)) { console.log("IGNORÉ : données complètes absentes (" + path + ")"); process.exit(0); }
module.exports = fs.readFileSync(path, "utf8");
