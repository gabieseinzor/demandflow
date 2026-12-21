import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";

// raccourci pour lire le tableau d'affichage depuis n'importe quel composant
function useAuth() {
  return useContext(AuthContext);
}

export default useAuth;