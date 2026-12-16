# Communication professionnelle · TransLor

© 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés. Créé avec l'aide de Claude (Anthropic), relu par l'auteur.

Application du cours « Communication professionnelle de l'ingénieur » (10 h 30) : énoncés, minuteurs, corrections détaillées, Jeu 20 (quiz de 54 questions), Jeu 21 (crise « Mardi 6 h 50 »), quiz final.

Publication : GitHub Pages, branche main, dossier racine. Adresse : https://belmdeveloppement.github.io/communication-pro/
Routes des QR codes : `#/ex/EX1` à `#/ex/EX24`, `#/f/F0` à `#/f/F9`, `#/jeu20`, `#/jeu21`, `#/quiz-final`.
Ne pas renommer le dépôt ni le compte : les QR codes du PowerPoint casseraient.

Les jeux utilisent une connexion directe entre téléphones (PeerJS, WebRTC) : le serveur public de mise en relation de PeerJS est nécessaire au démarrage. Cas fictif : chiffres inventés.

## Plateau « La route de l'état de l'art » (45 Questions, mode synchrone)
Pages : `#/plateau` (accueil), `#/plateau/regles`, `#/j` (joueurs, code ROUTES), `#/tour?c=<code de la tour>` (tour de contrôle enseignant : le code est dans le lien du document enseignant, jamais dans le dépôt), `#/test` (mode test sur les 45 jeux), `#/outils-test` (test des 16 outils depuis le réseau de la salle). Un seul plateau 80 × 60 cm pour toute la classe.
63 cases : 45 cases Question dans l'ordre du cours, 15 cases à effet (Aléa, Outil, Piège, Duel, Relecture), mi-parcours case 31, arrivée case 62. Un pion par table. Quand l'enseignant ouvre une Question (bouton de la tour ou diapositive du PowerPoint), toutes les tables passent sur cette Question ; une table au milieu d'une carte la termine d'abord ; une Question non joué est sauté (ni point, ni pénalité, retiré du total possible des jauges). Points : 0 à 3 par Question, pari ±1, effets en points, bonus « table solidaire ». Cinq jauges de maîtrise (10 jetons) et niveau Débutant / Confirmé / Expert par objectif (table et joueur), seuils cachés. Tour de contrôle : classement des tables, classement individuel (enseignant), arbitrage des relectures, correction des points par Question.
Lecture obligatoire : document commun (10 s) avant le premier jeu, fiche du jeu (8 s) quand on y arrive ; personne ne tire tant qu'un joueur connecté de la table n'a pas lu. Aide outil à trois niveaux par outil, bouton « Cet outil ne marche pas » (tour passé sans pénalité), désactivation d'un outil depuis la tour. Les guides des outils sont rédigés sans test en direct : à vérifier.
Tests : `node test_plateau.js` (contenu, notation, équilibrage des réponses, ordre des items) et `node test_j51.js` (règles).
PDF à imprimer : `Plateau_80x60.pdf` (plateau unique 80 × 60 cm, fond perdu 5 mm). La fiche enseignant (corrigés) n'est pas publiée ici.

## Liaison PowerPoint et corrigés (12 novembre 2026)
Liaison : les diapositives d'énoncé des Questions (support v25) et les 4 questions du nuage de mots portent l'étiquette `ROUTE_JEU` (n° de la Question ; 101 à 104 pour le nuage de mots). Sous Windows, le complément commun `JeuxLive.ppam` (installé une fois par PC, voir la convention JeuxLive du projet) envoie `Question|n|diapo` au relais Cloudflare (`POST /pub?room=<clé>&t=diapos`, voie principale) puis à ntfy.sh (secours seulement). La tour (onglet « Liaison PowerPoint », vue enseignant) écoute le relais par WebSocket (`/ps`, sujet `diapos`, salle = clé de liaison sans tirets) et ntfy en parallèle ; elle ignore les signaux de plus de 30 minutes ; modes automatique, avec confirmation, désactivé ; retour en arrière jamais automatique. Secours : « Je suis à la Question n° ». Seuls le n° de la Question et celui de la diapositive transitent. Module à fusionner dans le complément : `JeuxLivePlateau.bas` (`EnvoyerPlateau`, `TesterPlateau`, `ConfigurerCle`). Non essayé sous PowerPoint : essai `TesterPlateau` à faire. RouteJeu.bas / clsRoute.cls sont abandonnés.
Corrigés : onglet « Corrigé de la Question ouverte » de la vue enseignant (réponses attendues et explications de chaque carte), absent de la vue projetée.

Corrections du 12 novembre 2026 (soir) : compteur de lecture qui ne repart plus, joueur attaché à une seule partie (message si deux tours répondent), « Quitter la partie » revient au formulaire, bouton « Retirer » pour un joueur hors ligne (onglet Joueurs).

Version du 12 novembre 2026 (nuit) : la partie n'est plus chronométrée (« Démarrer la partie », « Terminer la partie », « Rouvrir la partie ») ; vocabulaire limité à « partie » et « Question » ; l'écran joueur affiche l'énoncé de chaque Question, extrait du support (`enonces` dans `plateau-data.js`) ; bouton « Aide outil » seulement pour l'outil rattaché à la Question ; mise (pari) retirée des cartes déclaratives.

Version du 13 novembre 2026 (support v21) : choix du sujet dans l'application (bouton « Choisir mon sujet », un sujet par personne, attribué au premier qui l'appuie, onglet « Sujets (n/19) » de la tour avec « Libérer ») ; la Question 28 recopie la fiche de Toulmin de la Question 27 ; la Question 20 s'appuie sur des cas réels (Pentagone 2023, pape en doudoune, requin sur l'autoroute) ; correction de la Question 19 (la signature prouve qui a signé et que le fichier n'a pas changé) ; lien « syllabus ECUE-S7-1-2 » dans le but de chaque Question ; pages du support renumérotées (262 diapositives). Tests : saisies 901, plateau 2506, tables/joueurs 190.

## Test final noté (v30, lot 2)
Fin de séance : test individuel de 50 questions tirées d'une banque de 600 (12 thèmes, ± 1 question par thème, difficulté équilibrée, tirage différent à chaque séance). Barème : bonne réponse +1, mauvaise −1/3, « Je ne sais pas » 0 ; note sur 20 = 0,4 × (bonnes − mauvaises ÷ 3), plancher 0 ; seuil 10/20. Questions et réponses mélangées par étudiant, sans minuteur, retour possible jusqu'au bouton « Valider le test » (définitif).
- `test-final.js` : tirage, mélange, correction, barème, chiffrement de la banque (AES-GCM, clé PBKDF2). `test-final-export.js` + `export-xlsx.js` : ZIP et classeurs .xlsx (convention-exports-jeux). `test-final-ui.js` : écran joueur, onglet « Test final » de la tour, classement projeté. `pages-v29.js` : correspondance page → étiquette `ROUTE_JEU` (plan B de synchro).
- La banque n'est publiée que chiffrée (`banque-test.enc.json`) ; la clé est dans le document enseignant (confidentiel, hors dépôt). La banque en clair n'est jamais dans ce dépôt. Les notes, noms et prénoms restent dans le navigateur de la tour (jamais sur le relais) ; nom et prénom ne sont ni diffusés aux joueurs ni projetés.
- PowerPoint : la page « Règles » (étiquette `ROUTE_JEU` = `TEST`) ouvre le test, la page « Résultats » (`TEST:c`) le clôt et projette le classement.
- Tests : `node test_final.js [banque.json]`.

© 2026 SAS BELM DEVELOPPEMENT. Tous droits réservés.

## Clés de réponse chiffrées (règle 38, jeu 5)

`plateau-data.js` est public : énoncés et propositions, sans clé de réponse, sans corrigé. Les clés, corrigés et explications sont dans `plateau-keys.enc.json` (AES-GCM, clé dérivée du code de la tour par PBKDF2). La tour les déverrouille avec le code du lien enseignant ; les joueurs reçoivent le corrigé de la tour une fois la Question close.
Les scripts de fabrication (`fabriquer_cles.py`, `doc_enseignant.py`) et les données complètes (`plateau-data.source.js`) restent dans le dossier « sources » et ne sont jamais publiés. Les tests du plateau lisent les données complètes dans `../sources-jeu05/` (variable `PLATEAU_SOURCE`) et sont ignorés si elles sont absentes.
