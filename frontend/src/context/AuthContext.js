import { createContext } from "react";

// le "tableau d'affichage" partagé : il contiendra l'utilisateur connecté et les fonctions login / logout
export const AuthContext = createContext(null);