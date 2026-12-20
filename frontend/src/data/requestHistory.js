// historique des demandes de départ

// le vrai back renverra le nom de la personne via actorId ; ici on le met directement (actorName)
export const requestHistory = [
  { id: 1, requestId: 10, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-18T09:24:00" },

  { id: 2, requestId: 11, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-18T10:02:00" },
  { id: 3, requestId: 11, action: "ENDORSED", actorName: "Sophie Durand", createdAt: "2026-09-18T14:10:00" },

  { id: 4, requestId: 12, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-17T08:45:00" },
  { id: 5, requestId: 12, action: "ENDORSED", actorName: "Sophie Durand", createdAt: "2026-09-17T11:00:00" },
  { id: 6, requestId: 12, action: "VALIDATED", actorName: "Marc Lefèvre", createdAt: "2026-09-18T09:00:00" },

  { id: 7, requestId: 13, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-16T11:30:00" },
  { id: 8, requestId: 13, action: "REJECTED", actorName: "Sophie Durand", createdAt: "2026-09-17T09:15:00" },

  { id: 9, requestId: 14, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-15T15:20:00" },
  { id: 10, requestId: 14, action: "ENDORSED", actorName: "Sophie Durand", createdAt: "2026-09-16T09:00:00" },
  { id: 11, requestId: 14, action: "VALIDATED", actorName: "Marc Lefèvre", createdAt: "2026-09-17T10:00:00" },
  { id: 12, requestId: 14, action: "PROCESSED", actorName: "Marc Lefèvre", createdAt: "2026-09-18T11:00:00" },

  { id: 13, requestId: 15, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-10T09:00:00" },
  { id: 14, requestId: 15, action: "ENDORSED", actorName: "Sophie Durand", createdAt: "2026-09-10T11:00:00" },
  { id: 15, requestId: 15, action: "VALIDATED", actorName: "Marc Lefèvre", createdAt: "2026-09-11T09:30:00" },
  { id: 16, requestId: 15, action: "PROCESSED", actorName: "Marc Lefèvre", createdAt: "2026-09-12T14:00:00" },
  { id: 17, requestId: 15, action: "DELIVERED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-14T16:40:00" },

  { id: 18, requestId: 16, action: "CREATED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-09T09:24:00" },
  { id: 19, requestId: 16, action: "CANCELLED", actorName: "Gabrielle Seinzor", createdAt: "2026-09-09T10:00:00" },

  { id: 20, requestId: 17, action: "CREATED", actorName: "Benjamin Roux", createdAt: "2026-09-18T13:00:00" },
];