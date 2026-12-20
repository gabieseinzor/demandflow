/**
 * @file labels.js
 * @description Textes affichés à l'écran pour les codes techniques de l'application.
 *
 * Le code garde des noms en anglais (SUBMITTED, EMPLOYEE...) et l'interface
 * affiche du français (Soumise, Employé...). Ce fichier est le seul endroit
 * à modifier pour changer un libellé.
 *
 * Exports :
 *  - statusLabels       → libellé de chaque statut d'une demande (7 statuts)
 *  - inProgressStatuses → statuts "En cours" (filtre de la page Mes demandes)
 *  - finishedStatuses   → statuts "Terminées" (états finaux)
 *  - roleLabels         → libellé de chaque rôle (affiché dans le Header)
 */

// statut -> texte affiché, utilisé par StatusBadge

export const statusLabels = {
  SUBMITTED: "Soumise",
  ENDORSED: "Visée",
  VALIDATED: "Validée",
  PROCESSED: "Traitée",
  DELIVERED: "Livrée",
  REJECTED: "Rejetée",
  CANCELLED: "Annulée",
};

// la demande suit encore son chemin
export const inProgressStatuses = [
  "SUBMITTED",
  "ENDORSED",
  "VALIDATED",
  "PROCESSED",
];

// états finaux : la demande ne change plus
export const finishedStatuses = ["DELIVERED", "REJECTED", "CANCELLED"];

// rôle -> texte affiché, utilisé par le Header
export const roleLabels = {
  EMPLOYEE: "Employé",
  DEPARTMENT_HEAD: "Chef de service",
  VALIDATOR: "Validateur",
  ADMIN: "Administrateur",
};

// action de l'historique -> texte affiché (suivi d'une demande rejetée ou annulée)
export const historyLabels = {
  CREATED: "Demande créée",
  MODIFIED: "Demande modifiée",
  ENDORSED: "Demande visée",
  VALIDATED: "Demande validée",
  PROCESSED: "Demande traitée",
  DELIVERED: "Demande livrée",
  REJECTED: "Demande rejetée",
  CANCELLED: "Demande annulée",
};