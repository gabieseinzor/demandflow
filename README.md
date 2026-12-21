# DemandFlow

Application web interne de gestion des demandes d'approvisionnement pour une PME. Projet fil rouge du titre **Concepteur Développeur d'Applications (CDA)**, ADRAR Toulouse, 2026-2027.

## Le problème

Dans beaucoup de petites entreprises, les demandes de matériel et de fournitures passent par des e-mails et des tableurs. Résultat : des demandes perdues, aucune visibilité pour l'employé et aucune trace des validations.

## La solution

DemandFlow rassemble ces demandes dans un circuit de validation suivi de bout en bout : l'employé crée sa demande, son chef de service la vise, le validateur la valide puis la traite, et l'employé confirme la réception.

### Les rôles

| Rôle | Ce qu'il fait |
|---|---|
| Employé | Crée ses demandes, suit leur avancement, annule une demande tant qu'elle est « Soumise », confirme la réception |
| Chef de service | Vise ou rejette (avec motif) les demandes de son service |
| Validateur | Valide les demandes visées, les traite (commentaire obligatoire) ou les rejette (motif obligatoire) |
| Administrateur | Crée les comptes et les services, attribue les rôles, désactive un compte (sans jamais le supprimer) |

### Le circuit d'une demande

`Soumise` → `Visée` → `Validée` → `Traitée` → `Livrée`

Une demande peut aussi être `Rejetée` (par le chef de service ou le validateur, avec un motif) ou `Annulée` (par l'employé, tant qu'elle est « Soumise »). `Livrée`, `Rejetée` et `Annulée` sont des états finaux.

## Aperçu

### Liste « Mes demandes »

![Liste Mes demandes](docs/images/ecran-mes-demandes.png)

### Connexion

![Page de connexion](docs/images/ecran-connexion.png)

### Circuit d'une demande

![Circuit d'une demande](docs/images/circuit-demande.png)

## État d'avancement

| Partie | État |
|---|---|
| Front, parcours employé (Connexion, Nouvelle demande, Mes demandes, Détail) | Réalisé, sur données simulées |
| Tests et audit du front | Réalisés (voir plus bas) |
| Base de données PostgreSQL et migrations Flyway | Réalisées |
| Back-end Spring Boot (JWT, API) | En cours |
| Rôles chef de service, validateur, administrateur | À venir |

## Stack technique

- **Front** : React, Vite, Tailwind CSS, daisyUI
- **Back** : Java 21, Spring Boot, Spring Security, JWT, BCrypt
- **Base de données** : PostgreSQL 17 (Docker), migrations Flyway
- **Tests et qualité** : Vitest, Testing Library, ESLint, Lighthouse, `npm audit`
- **Outils** : Git et GitHub, Figma, StarUML, IntelliJ, VS Code

## Lancer le front

Le front fonctionne seul : l'API est simulée dans `frontend/src/api/client.js`, aucun back-end n'est nécessaire.

```bash
cd frontend
npm install
npm run dev
```

L'application est disponible sur http://localhost:5173.

Comptes de test (le mot de passe est libre, mais non vide) :

- `gabrielle@demandflow.test` : service Informatique, 7 demandes
- `benjamin@demandflow.test` : service Comptabilité, 1 demande

Les écrans sont conçus pour un poste de travail (1024 px et plus) et une tablette (768 px et plus). La version mobile n'est pas prévue.

## Tests et qualité du front

```bash
npm test          # 27 tests Vitest
npm run lint      # ESLint
npm run build     # build de production
npm audit         # vulnérabilités des dépendances
```

Résultats de l'audit du 21/12/2026 : 27 tests réussis, lint et build sans erreur, 0 vulnérabilité après correction (8 avant), accessibilité Lighthouse de 100/100 sur la connexion et sur « Mes demandes » après correction. Le détail est dans `docs/audit-front.md` et le plan de test dans `docs/plan-de-test-front.md`.

## Structure du dépôt

```
demandflow/
├── backend/     API Spring Boot
├── database/    Scripts et documentation de la base de données
├── docs/        Documentation, plan de test, audit, captures
└── frontend/    Application React
```

## Sécurité

Aucun secret n'est versionné. Les informations sensibles du back-end (accès à la base, secret JWT) passent par des variables d'environnement (`DB_USER`, `DB_PASSWORD`, `JWT_SECRET`).

## Auteure

Gabrielle Kibouka Seinzor, étudiante CDA à l'ADRAR Toulouse.
