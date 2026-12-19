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
 *  - les utilisateurs et les demandes de départ viennent de src/data/
 *  - chaque appel attend 400 ms pour simuler un serveur (états de chargement)
 *  - les demandes créées sont mémorisées dans le navigateur (localStorage)
 *  - le token est conservé dans sessionStorage (effacé à la fermeture de l'onglet)
 *
 * Fonctions exportées :
 *  - login(email, password)  → { token, user }
 *  - getRequests()           → demandes de l'utilisateur connecté
 *  - createRequest(data)     → demande créée (statut SUBMITTED)
 *  - setToken(token) / getToken()
 *
 * Erreurs : ApiError avec le code 400 (données invalides)
 * ou 401 (non connecté ou identifiants incorrects).
 */

import { users } from "../data/users";
import { requests as seedRequests } from "../data/requests";

// nom de la case où les demandes sont mémorisées dans le navigateur
const STORAGE_KEY = "demandflow-fake-requests";

// délai d'attente : simule le temps de réponse d'un vrai serveur
// renvoie une promesse qui se termine après "ms" millisecondes
function delay(ms = 400) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// erreur personnalisée avec le code correspondant : 400 (données invalides) ou 401 (non connecté)
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// token = le badge de connexion
// il est gardé dans sessionStorage : il reste après un rechargement de page mais disparaît à la fermeture de l'onglet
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
// ainsi les demandes créées restent après un rechargement de page
function saveRequests(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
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

  const allRequests = loadRequests();

  // on garde seulement les demandes de cet utilisateur
  const myRequests = allRequests.filter((r) => r.requesterId === user.id);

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

  // nouvel identifiant = le plus grand identifiant existant + 1
  let maxId = 0;
  for (const r of list) {
    if (r.id > maxId) {
      maxId = r.id;
    }
  }
  const id = maxId + 1;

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
  return created;
}