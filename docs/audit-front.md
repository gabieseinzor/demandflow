# Audit du front DemandFlow : parcours employé

- **Auteure** : Gabrielle Kibouka Seinzor
- **Date** : 21/12/2026
- **Dépôt et branche** : https://github.com/gabieseinzor/demandflow, branche `feat/request-detail` (fusionnée dans `main`, PR #12 et #13)
- **Version testée** : commit `825a526` (dernier commit de code de la branche ; les commits suivants ne modifient que la documentation)
- **Pages testées** : `/login`, `/new-request`, `/my-requests`, `/my-requests/:id`
- **Plan de test** : `docs/plan-de-test-front.md`

## 1. Contexte

### Comment lancer l'application et les tests ?

Depuis le dossier `frontend/` :

```
npm install
npm run dev        # application sur http://localhost:5173
npm test           # tests Vitest (27 tests)
npm run lint       # ESLint
npm run build      # build de production
npm audit          # vulnérabilités des dépendances
```

Les tests Cypress (à ajouter) se lanceront avec `npx cypress open` ou `npx cypress run`, l'application étant démarrée avec `npm run dev`.

### Quelles données faut-il préparer ?

Les données sont fictives et simulées par `src/api/client.js` : deux employés (Gabrielle, 7 demandes ; Benjamin, 1 demande) et leur historique, dans `src/data/`. Aucun serveur ni base n'est nécessaire. Les comptes de test sont `gabrielle@demandflow.test` (7 demandes) et `benjamin@demandflow.test` (1 demande). Le mot de passe est libre, mais non vide. Pour repartir des données de départ, exécuter `localStorage.clear()` dans la console du navigateur, puis se reconnecter.

## 2. Bilan

Tests automatisés (Vitest, 27 tests : `client.js`, `labels.js`, `StatusBadge`), lancés deux fois : avant puis après les correctifs de l'audit.

| Passage | Réussis | Échoués | Bloqués | Non exécutés | Preuve |
|---|---|---|---|---|---|
| Premier lancement (13:11, avant correctifs) | 27 | 0 | 0 | 0 | `docs/captures-tests/02-tests-vitest-verts.png` |
| Relance (13:23, après `npm audit fix`) | 27 | 0 | 0 | 0 | `docs/captures-tests/06-verification-apres-audit.png` |

Les résultats changent-ils entre les deux passages ? Non : 27 tests réussis les deux fois. La mise à jour des dépendances n'a rien cassé.

Tests du plan (44 cas, suivi dans le Google Sheet, onglet #003) : 24 réussis, 1 échoué (DEM-05, quantité décimale), 19 à faire (clavier, zoom, affichage desktop et tablette, axe, secrets, et quelques cas manuels restants). Trois défauts corrigés puis retestés (dépendances vulnérables, zone `main`, contraste des badges) ; un défaut confirmé non corrigé (quantité décimale).

Contrôles qualité :

| Contrôle | Résultat | Preuve |
|---|---|---|
| `npm test` | 27 tests réussis sur 3 fichiers (avant et après correctifs) | `docs/captures-tests/02-...`, `06-...` |
| `npm run lint` | Aucune erreur (avant et après correctifs) | `docs/captures-tests/03-lint-et-build.png`, `06-...` |
| `npm run build` | Build réussi, 2039 modules (avant et après correctifs) | `docs/captures-tests/03-lint-et-build.png`, `06-...` |
| `npm audit` | 8 vulnérabilités avant (2 critiques, 2 élevées, 4 modérées), 0 après `npm audit fix` | `docs/captures-tests/04-audit-avant.png`, `05-audit-apres.png` |
| Lighthouse Accessibilité (Desktop) | Connexion : 98 puis 100. Mes demandes : 96 puis 100. Les 2 autres pages (Nouvelle demande, Détail) : [à compléter] | `docs/captures-tests/07-...` à `12-...` |

## 3. Problèmes confirmés

Un problème n'est « confirmé » qu'après reproduction. Aucun de ces défauts ne vient d'une erreur de test : ils sont dans l'application ou ses dépendances. Ils sont tous corrigés, sans toucher à la logique métier.

### 3.1 Dépendances vulnérables

- **Étapes pour le reproduire** : 1. Dans `frontend/`, lancer `npm audit`.
- **Résultat attendu** : 0 vulnérabilité.
- **Résultat obtenu** : 8 vulnérabilités (2 critiques : `vite` et `cross-spawn` ; 2 élevées : `react-router` et `zod` ; 4 modérées dont `semver` et `minimatch`).
- **Preuve** : `docs/captures-tests/04-audit-avant.png`
- **Impact** : risque de sécurité, notamment sur le serveur de développement de `vite` (exécution de code à distance si le serveur est exposé sur le réseau).
- **Correction** : `npm audit fix` (15 paquets mis à jour). Relance de `npm audit` : 0 vulnérabilité (`05-audit-apres.png`). Relance de `npm test`, `npm run lint` et `npm run build` : tout reste vert (`06-verification-apres-audit.png`).

### 3.2 Page de connexion sans zone `main`

- **Étapes pour le reproduire** : 1. Ouvrir `/login`. 2. Lancer Lighthouse (Accessibility, Desktop).
- **Résultat attendu** : score 100, la page contient une zone de contenu principal.
- **Résultat obtenu** : 98. Échec « Document does not have a main landmark ».
- **Preuve** : `docs/captures-tests/07-lighthouse-connexion-avant.png`
- **Impact** : un lecteur d'écran ne peut pas aller directement au contenu principal.
- **Correction** : élément racine de `LoginPage.jsx` remplacé par `<main>`. Relance : 100 (`08-lighthouse-connexion-apres.png`).

### 3.3 Contraste insuffisant des badges de statut

- **Étapes pour le reproduire** : 1. Se connecter. 2. Ouvrir `/my-requests`. 3. Lancer Lighthouse (Accessibility, Desktop).
- **Résultat attendu** : score 100, ratio de contraste d'au moins 4,5:1.
- **Résultat obtenu** : 96. Échec sur les badges Visée (3,6:1), Soumise (4,3:1), Rejetée (4,35:1) et Annulée (4,23:1).
- **Preuve** : `docs/captures-tests/09-lighthouse-mes-demandes-avant.png`, `10-contraste-elements.png`
- **Impact** : statuts difficiles à lire pour les personnes malvoyantes.
- **Correction** : 4 variables de couleur assombries dans `index.css` (`--color-attention`, `--color-information`, `--color-erreur`, `--color-neutre`), nouveaux ratios d'environ 5,7 à 5,9:1. Relance : 100 (`12-lighthouse-mes-demandes-apres.png`).

### 3.4 Quantité décimale acceptée

- **Étapes pour le reproduire** : 1. Se connecter avec `gabrielle@demandflow.test`. 2. Ouvrir `/new-request`. 3. Saisir une désignation, la quantité `1,5` et une utilité. 4. Valider.
- **Résultat attendu** : refus avec un message (une quantité de fournitures est un nombre entier).
- **Résultat obtenu** : la demande DM-2026-0018 est créée et apparaît dans la liste avec la quantité 1.5.
- **Preuve** : `docs/captures-tests/16-quantite-decimale-saisie.png`, `17-quantite-decimale-enregistree.png`
- **Impact** : donnée incohérente enregistrée ; le dictionnaire de données dit seulement « quantity > 0 », la règle « entier » n'a jamais été écrite.
- **Cause** : le formulaire a `noValidate` et ne contrôle que `Number(quantity) <= 0` ; `createRequest` dans `client.js` fait de même.
- **Correction proposée** : ajouter `Number.isInteger(quantity)` dans `NewRequest.jsx` et dans `client.js`, avec le message « La quantité doit être un nombre entier. », un test Vitest, et la règle dans le dictionnaire. Non appliquée à ce jour : prévue.

### Pistes restantes

1. Lien entre message d'erreur et champ (`aria-describedby`, `aria-invalid`, cas ACC-06) : confirmé par relecture du code (les `<p role="alert">` ne sont pas reliés aux champs, `InputField` ne porte aucun attribut `aria-*`). Correction prévue dans `InputField.jsx`, `NewRequest.jsx` et `Login.jsx`.
2. Libellé « Utilité de la demande » à l'écran et champ `justification` dans le code : ce n'est pas un défaut, le nom technique (dictionnaire) et le libellé affiché (cahier des charges, Figma) sont volontairement différents. À noter dans le dictionnaire de données.

## 4. Conclusion

- **Qu'est-ce qui fonctionne d'après les tests ?** la logique de l'API simulée (connexion, création, liste triée, détail, isolation des demandes par utilisateur) est couverte par 27 tests automatisés tous verts ; les parcours à l'écran sont validés par les tests manuels du plan
- **Quels problèmes faut-il traiter en premier et pourquoi ?** Les dépendances vulnérables d'abord (sécurité), corrigées ; puis l'accessibilité (contraste et zone `main`), corrigée. Reste à corriger : la quantité décimale acceptée (défaut confirmé, règle « entier » à écrire) et le lien entre erreurs et champs (`aria-describedby`).
- **Qu'est-ce qui n'a pas été vérifié ?** Le back-end réel (JWT, API, base PostgreSQL), les rôles chef de service, validateur et administrateur, les actions « Annuler » et « J'ai bien reçu » (non implémentées), les lecteurs d'écran (NVDA, VoiceOver) et Firefox.
- **Choix de périmètre, non une lacune** : le mobile est écarté dès le cadrage. L'application présente beaucoup d'informations (tableau de suivi, historique), pensées pour un poste de travail (1024 px et plus) et une tablette (768 px et plus).
- **Avis sur les trois fonctionnalités** :
  - **Connexion : convaincante pour la démonstration, à valider avec le vrai back-end.** Les erreurs sont bien gérées : un e-mail inconnu et un mot de passe vide renvoient le même message, afin de ne pas révéler quels comptes existent. Les pages protégées redirigent vers la connexion et la page obtient 100/100 en accessibilité. Limite : l'authentification est simulée (tout mot de passe non vide est accepté) et le jeton est conservé dans le navigateur. La sécurité réelle (BCrypt, JWT) ne pourra être jugée qu'avec le back-end.
  - **Création : fonctionnelle, avec deux points à corriger.** Les champs vides et les quantités nulles ou négatives sont refusés avec un message par champ, et les données sont validées deux fois (dans le formulaire, puis dans la couche d'accès aux données). À corriger : la quantité décimale est acceptée alors qu'une quantité doit être entière (défaut confirmé avec la demande DM-2026-0018), et les messages d'erreur ne sont pas reliés à leur champ (`aria-describedby`).
  - **Consultation : la partie la plus solide.** Les 7 statuts, les filtres « En cours » et « Terminées », le suivi par étapes et l'historique fonctionnent. L'isolation des demandes entre utilisateurs est vérifiée par des tests automatisés, et la correction du contraste des badges a fait passer le score d'accessibilité de 96 à 100. Reste à rejouer à l'écran l'isolation avec le compte de Benjamin (LIS-08, DET-07).

Limite principale : le front est testé sur des données simulées. La vraie sécurité (mot de passe, jeton, droits) ne peut être validée qu'avec le back-end.
