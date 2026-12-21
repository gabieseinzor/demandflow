import { useState } from "react";
import { AuthContext } from "./AuthContext";
import { login as apiLogin, setToken, getToken } from "../api/client";

// au chargement de la page, on retrouve l'utilisateur sauvegardé (s'il y a un token)
function readSavedUser() {
  const saved = sessionStorage.getItem("user");
  if (saved && getToken()) {
    return JSON.parse(saved);
  }
  return null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSavedUser);

  // connexion : appelle le client API, puis mémorise l'utilisateur
  async function login(email, password) {
    const result = await apiLogin(email, password);
    sessionStorage.setItem("user", JSON.stringify(result.user));
    setUser(result.user);
  }

  // déconnexion : on oublie le token et l'utilisateur
  function logout() {
    setToken(null);
    sessionStorage.removeItem("user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}