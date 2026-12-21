# Plan de test #003 : parcours employé (front) DemandFlow

| | |
|---|---|
| Projet | DemandFlow |
| Responsable | Gabrielle Kibouka Seinzor |
| Version | #003 |
| Date | 21/12/2026 |
| Statut | En cours de relecture |

Suivi détaillé des essais : Google Sheet « Plan de tests - DemandFlow », onglet #003. Ce fichier est la version du plan qui vit avec le code.

## 1. Périmètre

**Fonctionnel** : parcours « l'employé fait une demande et la suit », côté front (user stories A1, A4, B1, B2, B3, D4).
- Connexion (`/login`) : identifiants valides et invalides, champs vides, déconnexion, accès refusé aux pages protégées sans session
- Nouvelle demande (`/new-request`) : formulaire contrôlé (désignation, quantité, justification), messages d'erreur, confirmation avec la référence
- Mes demandes (`/my-requests`) : tableau, filtres Tous / En cours / Terminées, badges des 7 statuts, états chargement / erreur / vide
- Détail et suivi (`/my-requests/:id`) : fiche, suivi par étapes, historique, motif du refus, commentaire de traitement, demande introuvable
- Isolation : un employé ne voit que ses propres demandes

**Non fonctionnel**
- Accessibilité (RGAA) : clavier, libellés, contrastes, statuts lisibles sans la couleur, erreurs annoncées
- Affichage : desktop (≥ 1024 px) et tablette (≥ 768 px)
- Qualité du code : lint, build, audit des dépendances, aucun secret dans le code

## 2. Introduction

Ce plan vérifie que le front du parcours employé fonctionne comme le cahier des charges et les maquettes le prévoient, et qu'il est utilisable par tous, y compris au clavier. Il couvre les écrans réalisés (lots 0 à 4) et complète les plans #001 (authentification) et #002 (règles métier), qui portent sur le back-end.

Les données sont simulées par `src/api/client.js` : le front est testé indépendamment du serveur. Les mêmes scénarios seront rejoués avec l'API réelle dès que le back-end sera raccordé.

## 3. Hors-périmètre

- Back-end, API et base PostgreSQL : plans #001 et #002
- Rôles chef de service, validateur et administrateur
- Actions « Annuler la demande » et « J'ai bien reçu » : règles définies, implémentation reportée (perspectives)
- Modification d'une demande, réinitialisation du mot de passe, notifications : hors parcours
- Mobile (< 768 px) : écarté dès le cadrage (beaucoup d'informations à présenter, écrans conçus pour desktop et tablette)
- Lecteurs d'écran (NVDA, VoiceOver) : non testés
- Performance, charge, test d'intrusion

## 4. Environnements

- Local (Windows, VS Code) : front React 19 + Vite, `npm run dev` (http://localhost:5173)
- Données simulées : `src/api/client.js` (délai de 400 ms), demandes en `localStorage`, session en `sessionStorage`. Remise à zéro : `localStorage.clear()` dans la console, puis reconnexion
- Comptes fictifs (rôle EMPLOYEE) : Gabrielle Seinzor (`gabrielle@demandflow.test`, Informatique), Benjamin Roux (`benjamin@demandflow.test`, Comptabilité). Mot de passe : toute valeur non vide en mode simulé, mais l'e-mail doit être l'un de ces deux comptes
- Demandes de Gabrielle : 0010 Soumise, 0011 Visée, 0012 Validée, 0013 Rejetée (avec motif), 0014 Traitée (avec commentaire), 0015 Livrée, 0016 Annulée. Benjamin : 0017 Soumise
- Navigateur : Chrome (Firefox à confirmer) ; écrans simulés avec les outils de développement : 1280 et 1440 px (desktop), 768 et 1024 px (tablette)

## 5. Personnes

- Gabrielle : développeuse, rédactrice du plan et testeuse
- Formateur ADRAR / mentor : relecture du plan et des résultats

## 6. Risques

- Données simulées : latence, erreurs réseau, expiration de session et réponses 401 réelles non couvertes, à rejouer avec l'API
- Droits et isolation simulés dans le front : seul le back-end sécurise réellement (plans #001 et #002)
- Couleurs des statuts : seules Soumise, Validée et Rejetée sont définies dans Figma ; les autres sont des propositions (risque de contraste insuffisant, Visée / Validée proches). Contraste des badges corrigé le 21/12/2026 après audit Lighthouse ; Visée / Validée restent à comparer avec Figma
- État conservé dans `localStorage` : un résultat peut dépendre du test précédent, remise à zéro avant chaque série
- Jeton conservé dans le navigateur : exposition en cas de faille XSS (durée de vie courte, échappement par React)
- Vocabulaire : libellé « utilité » dans le formulaire alors que le dictionnaire de données v1.0 parle de « justification »

## 7. Outils

| Outil | Usage |
|---|---|
| Scénarios manuels | parcours complet dans Chrome, recette |
| Vitest + jsdom | tests unitaires de `client.js` et de `labels.js` |
| React Testing Library | test du composant `StatusBadge` |
| Cypress | parcours de bout en bout (2 scénarios prévus) |
| Lighthouse (Accessibility) et axe DevTools | accessibilité, score par page avant / après correction |
| Clavier seul, zoom 200 %, contrastes | accessibilité manuelle |
| ESLint, Vite build, `npm audit` | qualité du code et des dépendances |
| GitHub Issues | suivi des anomalies |

## 8. Types de tests réalisés (synthèse pour la présentation)

| Type de test | Ce qu'on vérifie | Outil | Cas | État |
|---|---|---|---|---|
| Fonctionnel manuel (bout en bout) | le parcours connexion → nouvelle demande → liste → détail → déconnexion | Chrome | CON, DEM, LIS, DET (29 cas) | 19 OK au 20/12 |
| Unitaire (logique) | connexion, isolation des données, création, validation des champs | Vitest + jsdom | 16 tests | écrits, à exécuter |
| Unitaire (libellés) | les 7 statuts, les groupes « En cours » / « Terminées », les 4 rôles | Vitest | 4 tests | écrits, à exécuter |
| Composant | chaque statut s'affiche en texte (pas seulement en couleur) | Vitest + React Testing Library | 7 tests | écrits, à exécuter |
| Bout en bout automatisé | parcours nominal ; isolation (Benjamin sur `/my-requests/10`) | Cypress | 2 scénarios | prévu |
| Accessibilité | scores, erreurs, clavier, zoom 200 %, contraste, texte alternatif | Lighthouse, axe, manuel | ACC (9 cas) | à faire |
| Affichage | desktop et tablette | outils de développement Chrome | AFF (2 cas) | à faire |
| Qualité statique et sécurité | lint, build, dépendances, aucun secret dans le code | ESLint, Vite, `npm audit` | QUA (4 cas) | lint et build OK au 21/12 ; audit : 8 vulnérabilités à corriger |

**Phrase pour l'oral** : « J'ai testé le parcours employé à trois niveaux : des tests manuels de bout en bout, des tests automatisés Vitest sur la logique et les composants, et un audit d'accessibilité et de qualité du code. Le back-end et les rôles autres que l'employé sont couverts par les plans #001 et #002. »

## 9. Convention de nommage

Un identifiant = un préfixe de trois lettres + un numéro, comme dans le TP (INS-01, TACHE-01, LISTE-01). Les identifiants sont repris dans les titres des tests automatisés.

| Préfixe | Famille |
|---|---|
| CON | Connexion |
| DEM | Nouvelle demande |
| LIS | Liste (Mes demandes) |
| DET | Détail d'une demande |
| ACC | Accessibilité |
| AFF | Affichage (desktop et tablette) |
| QUA | Qualité du code |

Statuts utilisés : **Réussi**, **Échoué**, **Bloqué**, **Non exécuté**. Les tests Vitest ont un nom en français qui décrit le comportement attendu (« refuse un e-mail inconnu (401) »). Les fichiers de test sont à côté du code testé : `client.test.js`, `labels.test.js`, `StatusBadge.test.jsx`.

## 10. Cas de test prioritaires

Les 12 cas ci-dessous sont les plus importants, car ils couvrent les quatre écrans du parcours et les deux risques majeurs : un utilisateur qui accède à ce qu'il ne devrait pas voir (CON-06, LIS-08, DET-07) et une demande invalide enregistrée (DEM-01, DEM-02). Ce sont aussi ceux qui sont automatisés ou à automatiser (Vitest en place, Cypress prévu).

Chaque cas indique : objectif, données nécessaires, actions, résultat attendu, puis, après le test, résultat obtenu et statut.

### [CON-01] Connexion avec des identifiants valides

- **Objectif** : Vérifier qu'un employé connu accède à son espace.
- **Données nécessaires** : Données fictives : Gabrielle, `gabrielle@demandflow.test`, mot de passe non vide (mode simulé). Aucune session ouverte.
- **Actions à réaliser** :
  1. Se rendre sur `/login`
  2. Saisir l'e-mail et un mot de passe
  3. Cliquer sur « Se connecter »
- **Résultat attendu** : Redirection vers Mes demandes (`/my-requests`), session ouverte (token en `sessionStorage`).
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (login valide) ; Cypress (prévu)

### [CON-03] Connexion avec un mot de passe vide

- **Objectif** : Vérifier que le formulaire refuse une connexion sans mot de passe.
- **Données nécessaires** : E-mail valide, mot de passe vide. Aucune session ouverte.
- **Actions à réaliser** :
  1. Se rendre sur `/login`
  2. Saisir seulement l'e-mail
  3. Cliquer sur « Se connecter »
- **Résultat attendu** : Message « Merci de renseigner une adresse mail et un mot de passe pour vous connecter » (annoncé, `role=alert`), aucune connexion.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (mot de passe vide côté API) ; Cypress (prévu)

### [CON-06] Accès à une page protégée sans être connecté

- **Objectif** : Vérifier que les pages privées sont inaccessibles sans session.
- **Données nécessaires** : Aucune session ouverte (nouvel onglet ou après déconnexion).
- **Actions à réaliser** :
  1. Saisir `/my-requests` dans la barre d'adresse
- **Résultat attendu** : Redirection vers `/login`.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Cypress (prévu)

### [DEM-01] Création refusée avec des champs obligatoires vides

- **Objectif** : Vérifier que le formulaire n'envoie rien si les champs obligatoires sont vides.
- **Données nécessaires** : Gabrielle connectée.
- **Actions à réaliser** :
  1. Se rendre sur `/new-request`
  2. Cliquer sur « Envoyer la demande » sans rien saisir
- **Résultat attendu** : Une erreur sous chaque champ (« Merci d'indiquer la désignation. », « La quantité doit être supérieure à 0. », « Merci d'indiquer l'utilité de la demande. »), aucune demande créée.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (titre / justification vides) ; Cypress (prévu)

### [DEM-02] Création refusée avec une quantité à 0 ou négative

- **Objectif** : Vérifier la règle « quantité > 0 » du dictionnaire de données.
- **Données nécessaires** : Gabrielle connectée, désignation et utilité renseignées.
- **Actions à réaliser** :
  1. Saisir la quantité 0 puis valider
  2. Saisir -1 puis valider
- **Résultat attendu** : Erreur « La quantité doit être supérieure à 0. », aucune demande créée.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (quantité 0 ou négative)

### [DEM-03] Création valide d'une demande

- **Objectif** : Vérifier qu'une demande valide est enregistrée et visible.
- **Données nécessaires** : Gabrielle connectée. Désignation « Casque », quantité 2, utilité « Visioconférences ».
- **Actions à réaliser** :
  1. Se rendre sur `/new-request`
  2. Remplir les trois champs
  3. Cliquer sur « Envoyer la demande »
  4. Recharger la page Mes demandes
- **Résultat attendu** : Retour sur Mes demandes avec un message de confirmation et la référence (`DM-AAAA-0018`). La demande est au statut Soumise et reste dans la liste après rechargement.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (création Soumise) ; Cypress (prévu)

### [LIS-01] Les demandes du compte connecté sont affichées

- **Objectif** : Vérifier le contenu de la liste.
- **Données nécessaires** : Gabrielle connectée (7 demandes de départ : 0010 à 0016). Remise à zéro : `localStorage.clear()`.
- **Actions à réaliser** :
  1. Ouvrir `/my-requests`
- **Résultat attendu** : 7 demandes avec référence, désignation et statut en texte.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (7 demandes) ; Cypress (prévu)

### [LIS-03] Le filtre « Terminées » n'affiche que les demandes terminées

- **Objectif** : Vérifier le filtre et les états finaux.
- **Données nécessaires** : Gabrielle connectée (7 demandes).
- **Actions à réaliser** :
  1. Ouvrir `/my-requests`
  2. Choisir « Terminées » dans le filtre
- **Résultat attendu** : 3 demandes : 0013 (Rejetée), 0015 (Livrée), 0016 (Annulée). Aucune demande en cours.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (groupes de statuts) ; Cypress (prévu)

### [LIS-08] Les demandes d'un autre compte ne sont pas affichées

- **Objectif** : Vérifier l'isolation des données entre utilisateurs.
- **Données nécessaires** : Benjamin connecté (une seule demande : 0017).
- **Actions à réaliser** :
  1. Ouvrir `/my-requests`
- **Résultat attendu** : Seule la demande 0017 est visible. Aucune demande de Gabrielle.
- **Résultat obtenu** : à compléter
- **Statut** : Non exécuté
- **Automatisation** : Vitest (1 demande pour Benjamin) ; Cypress (prévu)

### [DET-02] Détail d'une demande rejetée

- **Objectif** : Vérifier l'affichage du motif et du suivi d'une demande rejetée.
- **Données nécessaires** : Gabrielle connectée, demande 0013 (Rejetée, avec motif).
- **Actions à réaliser** :
  1. Ouvrir `/my-requests`
  2. Cliquer sur l'icône œil de la demande 0013
- **Résultat attendu** : Croix rouge sur l'étape de rejet et ligne « Motif du refus » affichée.
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Cypress (prévu)

### [DET-06] Détail d'une demande inexistante

- **Objectif** : Vérifier la gestion d'une demande introuvable.
- **Données nécessaires** : Gabrielle connectée.
- **Actions à réaliser** :
  1. Saisir `/my-requests/999` dans la barre d'adresse
- **Résultat attendu** : Message « Demande introuvable. » et lien « Retour à la liste ».
- **Résultat obtenu** : conforme à l'attendu (essai manuel du 20/12)
- **Statut** : Réussi
- **Automatisation** : Vitest (404) ; Cypress (prévu)

### [DET-07] Détail d'une demande d'un autre utilisateur

- **Objectif** : Vérifier qu'aucune information ne fuite : même réponse qu'une demande inexistante.
- **Données nécessaires** : Benjamin connecté. La demande 10 appartient à Gabrielle.
- **Actions à réaliser** :
  1. Saisir `/my-requests/10` dans la barre d'adresse
- **Résultat attendu** : Même message « Demande introuvable. » que pour une demande inexistante.
- **Résultat obtenu** : à compléter
- **Statut** : Non exécuté
- **Automatisation** : Vitest (404 identique) ; Cypress (prévu)

## 11. Autres cas (annexe)

| ID | Scénario | Résultat attendu | Statut |
|---|---|---|---|
| CON-02 | Connexion : E-mail inconnu | Message d'erreur lisible, annoncé par role="alert" ; aucune connexion | Réussi |
| CON-04 | Connexion : Format d'e-mail invalide | Message « Adresse e-mail ou mot de passe incorrect. », aucune connexion (le formulaire ne contrôle pas le format de l'e-mail : c'est le client API qui refuse) | Non exécuté |
| CON-05 | Connexion : Déconnexion | Session fermée (jeton et utilisateur oubliés), retour sur /login | Réussi |
| CON-07 | Connexion : Retour arrière après déconnexion | La page protégée ne réapparaît pas | Non exécuté |
| DEM-04 | Nouvelle demande : La demande créée apparaît dans la liste | Nouvelle ligne au statut Soumise, avec la référence annoncée à la création | Réussi |
| DEM-05 | Nouvelle demande : Quantité non entière ou non numérique | À vérifier : la règle du dictionnaire est seulement quantité > 0, donc 1,5 est peut-être accepté (défaut ou règle à préciser) | **Échoué** : 1,5 accepté, demande DM-2026-0018 créée avec la quantité 1.5 (défaut confirmé, correction prévue : entier) |
| DEM-06 | Nouvelle demande : Saisie complète au clavier seul | Tous les champs et le bouton sont atteignables, focus visible, erreurs annoncées | Non exécuté |
| LIS-02 | Mes demandes : Filtre « En cours » | 4 demandes : 0010, 0011, 0012, 0014 | Réussi |
| LIS-04 | Mes demandes : Retour au filtre « Tous » | Les 7 demandes réapparaissent | Non exécuté |
| LIS-05 | Mes demandes : Badges de statut | Chaque statut est écrit en toutes lettres, avec un style distinct | Réussi |
| LIS-06 | Mes demandes : Accès au détail | Ouverture de /my-requests/:id de la demande choisie | Réussi |
| LIS-07 | Mes demandes : États chargement, erreur et liste vide | Chargement annoncé (role="status"), erreur annoncée (role="alert"), message pour liste vide | Non exécuté |
| DET-01 | Détail : Demande Soumise (0010) | Fiche complète, étape en cours indiquée dans le suivi | Réussi |
| DET-03 | Détail : Demande Traitée (0014) | Commentaire de traitement affiché | Réussi |
| DET-04 | Détail : Demande Livrée (0015) | Les 5 étapes du suivi sont complétées | Réussi |
| DET-05 | Détail : Demande Annulée (0016) | Statut Annulée affiché, suivi cohérent | Réussi |
| DET-08 | Détail : Historique chronologique | Historique dans l'ordre : qui, quoi, quand | Non exécuté |
| ACC-01 | Accessibilité : Parcours complet au clavier seul | Aucun blocage, ordre de tabulation logique | Non exécuté |
| ACC-02 | Accessibilité : Focus visible | Chaque élément interactif affiche un focus bien visible | Non exécuté |
| ACC-03 | Accessibilité : Zoom à 200 % | Aucune perte d'information ni de fonction, pas de chevauchement | Non exécuté |
| ACC-04 | Accessibilité : Contraste du texte | Ratio d'au moins 4,5:1 pour le texte | Échoué au premier passage (4 badges sous 4,5:1), Réussi après correction |
| ACC-05 | Accessibilité : Statuts lisibles sans la couleur | Le statut reste compréhensible grâce au texte | Non exécuté |
| ACC-06 | Accessibilité : Erreurs de formulaire annoncées | Erreur annoncée (role="alert") et reliée au champ (aria-describedby) | Non exécuté |
| ACC-07 | Accessibilité : Audit Lighthouse (Accessibility) | Score relevé avant et après correction (voir onglet Audit accessibilité) | Partiel : Connexion et Mes demandes faites (100/100 après correction), 2 pages restantes |
| ACC-08 | Accessibilité : Audit axe DevTools | Erreurs relevées, corrigées, puis re-mesurées | Non exécuté |
| ACC-09 | Accessibilité : Alternative textuelle du logo | Texte alternatif « DemandFlow » | Non exécuté |
| AFF-01 | Affichage : Desktop (1280 et 1440 px) | Aucun débordement horizontal, mise en page conforme à Figma | Non exécuté |
| AFF-02 | Affichage : Tablette (768 et 1024 px) | Tableau lisible, menu utilisable, aucune information coupée | Non exécuté |
| QUA-01 | Qualité du code : Lint | Aucune erreur | Réussi |
| QUA-02 | Qualité du code : Build | Build réussi sans erreur | Réussi |
| QUA-03 | Qualité du code : Audit des dépendances | Aucune vulnérabilité critique ou élevée non traitée | Échoué au premier passage (8 vulnérabilités), Réussi après `npm audit fix` (0) |
| QUA-04 | Qualité du code : Aucun secret dans le code | Aucune valeur sensible trouvée | Non exécuté |

Au total : 44 cas, dont 12 prioritaires détaillés ci-dessus et 32 en annexe. Suivi chiffré dans le Google Sheet (onglet #003).

## 12. Tests automatisés Vitest (27 tests)

**`src/api/client.test.js` (16 tests)**
- login : connecte un utilisateur connu et renvoie un token ; refuse un e-mail inconnu (401) ; refuse un mot de passe vide avec le même message que l'e-mail inconnu ; ignore les espaces et les majuscules de l'e-mail
- getRequests : refuse l'accès sans être connecté (401) ; renvoie seulement les demandes de l'utilisateur connecté ; trie de la plus récente à la plus ancienne
- getRequest : renvoie la même erreur 404 pour la demande d'un autre et pour une demande inexistante ; renvoie la demande avec son historique
- createRequest : crée une demande Soumise au nom de l'utilisateur connecté ; écrit la première ligne de l'historique ; refuse 5 cas invalides (titre vide, justification vide, quantité à 0, négative, non numérique)

**`src/labels.test.js` (4 tests)**
- libellé des 7 statuts ; répartition « En cours » / « Terminées » sans doublon ; états finaux (Livrée, Rejetée, Annulée) ; libellé des 4 rôles

**`src/components/ui/StatusBadge.test.jsx` (7 tests)**
- un test par statut : le libellé est affiché en texte

Lancer les tests : `npm test` (dans le dossier `frontend`).

## 13. Résultats et audit

| Contrôle | Outil | Avant | Après | Remarque |
|---|---|---|---|---|
| Tests unitaires | `npm test` | 27 réussis (13:11) | 27 réussis (13:23) | Aucune régression après la mise à jour des dépendances |
| Lint | `npm run lint` | 0 erreur | 0 erreur | |
| Build | `npm run build` | Réussi | Réussi | 2039 modules transformés |
| Dépendances | `npm audit` | 8 vulnérabilités (2 critiques, 2 élevées, 4 modérées) | 0 | `npm audit fix` |
| Accessibilité, Connexion | Lighthouse | 98 | 100 | Ajout de la zone `main` |
| Accessibilité, Nouvelle demande | Lighthouse / axe | [à mesurer] | | |
| Accessibilité, Mes demandes | Lighthouse | 96 | 100 | Contraste des 4 badges (Visée, Soumise, Rejetée, Annulée) |
| Accessibilité, Détail | Lighthouse / axe | [à mesurer] | | |
| Clavier seul, zoom 200 % | manuel | [à faire] | | |

Preuves : captures dans `docs/captures-tests/`. Détail et analyse dans `docs/audit-front.md`.

## 14. Limites

- En mode simulé, tout mot de passe non vide est accepté : ce n'est pas une vraie authentification (JWT et BCrypt sont côté back, plans #001 et #002).
- Les tests JUnit, Postman et la sécurité réelle sont hors périmètre de ce plan : ils sont présentés comme perspectives.
- « Annuler » et « J'ai bien reçu » ne sont pas implémentés : non testés.

## 15. Calendrier

- 20/12/2026 : scénarios manuels des lots 0 à 4
- 21/12/2026 : tests Vitest, audit d'accessibilité, lint et build
- 22 ou 23/12/2026 : oral CDA, présentation du plan et des résultats
- Janvier 2027 : rejeu avec l'API réelle, tests Cypress, actions Annuler / J'ai bien reçu
