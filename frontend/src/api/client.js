/**
 * @file client.js
 * @description Client API simulé de DemandFlow.
 *
 * Seul point d'accès aux données de l'application : les écrans appellent
 * ces fonctions sans savoir si les données sont fictives ou réelles.
 * Quand le back-end Spring Boot sera prêt, seul ce fichier sera modifié
 * (appels fetch avec le token en Bearer) ; les composants resteront identiques.
 *
 * Fonctionnement actuel :
 *  - les utilisateurs, demandes et historiques de départ viennent de src/data/
 *  - chaque appel attend 400 ms pour simuler un serveur (états de chargement)
 *  - les demandes et historiques modifiés sont mémorisés dans le navigateur (localStorage)
 *  - le token est conservé dans sessionStorage (effacé à la fermeture de l'onglet)
 *
 * Fonctions exportées :
 *  - login(email, password)  → { token, user }
 *  - getRequests()           → demandes de l'utilisateur connecté
 *  - createRequest(data)     → demande créée (statut SUBMITTED)
 *  - getRequest(id)          → détail d'une demande avec son historique
 *  - cancelRequest(id)       → annule une demande SUBMITTED
 *  - confirmDelivery(id)     → confirme la réception d'une demande PROCESSED
 *  - setToken(token) / getToken()
 *
 * Erreurs : ApiError avec le code 400 (données invalides), 401 (non connecté),
 * 404 (demande introuvable) ou 409 (action impossible dans le statut actuel).
 */

import { users } from "../data/users";
import { requests as seedRequests } from "../data/requests";
import { requestHistory as seedHistory } from "../data/requestHistory";

// noms des cases où les données sont mémorisées dans le navigateur
const STORAGE_KEY = "demandflow-fake-requests";
const HISTORY_KEY = "demandflow-fake-history";

// délai d'attente : simule le temps de réponse d'un vrai serveur
function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// erreur personnalisée avec le code correspondant (400, 401, 404, 409)
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// token = le badge de connexion, gardé dans sessionStorage
// il reste après un rechargement de page mais disparaît à la fermeture de l'onglet
let token = sessionStorage.getItem("token");

// enregistre le token à la connexion, ou l'efface à la déconnexion (newToken = null)
export function setToken(newToken) {
  token = newToken;
  if (newToken) {
    sessionStorage.setItem("token", newToken);
  } else {
    sessionStorage.removeItem("token");
  }
}

// renvoie le token actuel (null si personne n'est connecté)
export function getToken() {
  return token;
}

// charge les demandes mémorisées dans le navigateur
// s'il n'y en a pas (ou si le contenu est illisible), on prend les données de départ
function loadRequests() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved); // le texte JSON redevient un tableau
    }
    return seedRequests;
  } catch {
    return seedRequests;
  }
}

// enregistre la liste des demandes dans le navigateur (transformée en texte JSON)
function saveRequests(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// même principe pour l'historique des demandes
function loadHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return seedHistory;
  } catch {
    return seedHistory;
  }
}

function saveHistory(list) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
}

// prochain identifiant = le plus grand identifiant de la liste + 1
function getNextId(list) {
  let maxId = 0;
  for (const item of list) {
    if (item.id > maxId) {
      maxId = item.id;
    }
  }
  return maxId + 1;
}

// ajoute une ligne à l'historique d'une demande
function addHistoryEntry(requestId, action, user, date) {
  const history = loadHistory();
  const entry = {
    id: getNextId(history),
    requestId: requestId,
    action: action,
    actorName: user.firstName + " " + user.lastName,
    createdAt: date,
  };
  // la nouvelle ligne est ajoutée à la fin (les "..." recopient les lignes existantes)
  saveHistory([...history, entry]);
}

// retrouve la personne correspondant au token (le badge)
// si personne ne correspond : erreur 401, comme le ferait le vrai back
function requireUser() {
  const user = users.find((u) => "fake-token-" + u.id === token);
  if (!user) {
    throw new ApiError(401, "Session expirée. Merci de vous reconnecter.");
  }
  return user;
}

// retrouve une demande de l'utilisateur connecté
// une demande inexistante ou appartenant à quelqu'un d'autre donne la même erreur 404
// (on ne révèle pas qu'elle existe)
function findOwnRequest(list, id, user) {
  const request = list.find((r) => r.id === Number(id));
  if (!request || request.requesterId !== user.id) {
    throw new ApiError(404, "Demande introuvable.");
  }
  return request;
}

// assemble le détail d'une demande : la demande + demandeur, service et historique
function buildDetail(request, user) {
  // historique de cette demande, du plus ancien au plus récent
  const history = loadHistory().filter((h) => h.requestId === request.id);
  history.sort((a, b) => {
    if (a.createdAt < b.createdAt) return -1;
    if (a.createdAt > b.createdAt) return 1;
    return 0;
  });

  // les "..." recopient les champs de la demande
  return {
    ...request,
    requesterName: user.firstName + " " + user.lastName,
    departmentName: user.departmentName,
    history: history,
  };
}

// change le statut d'une demande de l'utilisateur connecté
// seulement si elle est dans le statut de départ attendu (règle métier)
// le nom de l'action de l'historique est le même que le nouveau statut
function changeStatus(id, fromStatus, toStatus, errorMessage) {
  const user = requireUser();
  const list = loadRequests();
  const request = findOwnRequest(list, id, user);

  // transition interdite : erreur 409 (conflit avec l'état actuel)
  if (request.status !== fromStatus) {
    throw new ApiError(409, errorMessage);
  }

  const now = new Date().toISOString();
  const updatedRequest = { ...request, status: toStatus, updatedAt: now };

  // on remplace la demande modifiée dans la liste, sans toucher aux autres
  const newList = list.map((r) => {
    if (r.id === request.id) {
      return updatedRequest;
    }
    return r;
  });
  saveRequests(newList);
  addHistoryEntry(request.id, toStatus, user, now);

  return buildDetail(updatedRequest, user);
}

// connexion d'un utilisateur
// le mot de passe doit seulement être rempli : on n'écrit jamais de mot de passe dans le code
// c'est le vrai back qui le vérifiera plus tard
export async function login(email, password) {
  await delay();

  // on enlève les espaces et on met en minuscules avant de chercher l'e-mail
  const cleanEmail = email.trim().toLowerCase();
  const user = users.find((u) => u.email === cleanEmail);

  // même message si l'e-mail est inconnu ou si le mot de passe est vide
  // pour ne pas révéler quels e-mails existent
  if (!user || !password) {
    throw new ApiError(401, "Adresse e-mail ou mot de passe incorrect.");
  }

  // le compte existe : on fabrique le token, on l'enregistre et on le retourne
  const newToken = "fake-token-" + user.id;
  setToken(newToken);
  return { token: newToken, user };
}

// récupère uniquement les demandes de l'utilisateur connecté
// de la plus récente à la plus ancienne
export async function getRequests() {
  await delay();
  const user = requireUser();

  // on garde seulement les demandes de cet utilisateur
  const myRequests = loadRequests().filter((r) => r.requesterId === user.id);

  // tri par date de création : la plus récente en premier
  myRequests.sort((a, b) => {
    if (a.createdAt < b.createdAt) return 1;
    if (a.createdAt > b.createdAt) return -1;
    return 0;
  });

  return myRequests;
}

// crée une demande pour l'utilisateur connecté et la retourne
export async function createRequest({ title, quantity, justification }) {
  await delay();
  const user = requireUser();

  // vérification des données (comme le fera le vrai back) :
  // titre rempli, justification remplie, quantité supérieure à 0
  const quantityNumber = Number(quantity);
  if (!title || title.trim() === "") {
    throw new ApiError(400, "Les informations de la demande sont invalides.");
  }
  if (!justification || justification.trim() === "") {
    throw new ApiError(400, "Les informations de la demande sont invalides.");
  }
  if (isNaN(quantityNumber) || quantityNumber <= 0) {
    throw new ApiError(400, "Les informations de la demande sont invalides.");
  }

  const list = loadRequests();
  const id = getNextId(list);

  // référence au format DM-AAAA-NNNN, par exemple DM-2026-0018
  // padStart(4, "0") complète avec des zéros devant pour avoir 4 chiffres
  const year = new Date().getFullYear();
  const number = String(id).padStart(4, "0");
  const now = new Date().toISOString();

  // une nouvelle demande est toujours "Soumise" (SUBMITTED)
  // le demandeur est l'utilisateur connecté, jamais une valeur envoyée par l'écran
  const created = {
    id: id,
    reference: "DM-" + year + "-" + number,
    title: title.trim(),
    quantity: quantityNumber,
    justification: justification.trim(),
    status: "SUBMITTED",
    requesterId: user.id,
    processingComment: null,
    rejectionReason: null,
    createdAt: now,
    updatedAt: now,
  };

  // la nouvelle demande est placée en premier, puis toute la liste existante
  saveRequests([created, ...list]);

  // première ligne de l'historique : la demande vient d'être créée
  addHistoryEntry(id, "CREATED", user, now);
  return created;
}

// détail d'une demande de l'utilisateur connecté, avec son historique
export async function getRequest(id) {
  await delay();
  const user = requireUser();
  const request = findOwnRequest(loadRequests(), id, user);
  return buildDetail(request, user);
}

// annulation par l'employé : seulement tant que la demande est "Soumise"
export async function cancelRequest(id) {
  await delay();
  return changeStatus(
    id,
    "SUBMITTED",
    "CANCELLED",
    "Cette demande ne peut plus être annulée.",
  );
}

// confirmation de réception par l'employé : seulement si la demande est "Traitée"
export async function confirmDelivery(id) {
  await delay();
  return changeStatus(
    id,
    "PROCESSED",
    "DELIVERED",
    "La réception de cette demande ne peut pas être confirmée.",
  );
}
