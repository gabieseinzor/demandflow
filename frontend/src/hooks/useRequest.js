import { useEffect, useState } from "react";
import { getRequest } from "../api/client";
import useAuth from "./useAuth";

// charge UNE demande (avec son historique) à partir de son identifiant
function useRequest(id) {
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { logout } = useAuth();

  useEffect(() => {
    async function loadRequest() {
      try {
        const data = await getRequest(id);
        setRequest(data);
      } catch (err) {
        // session expirée : on se déconnecte, ProtectedRoute renvoie vers /login
        if (err.status === 401) {
          logout();
          return;
        }
        setError(err.message);
      }
      setIsLoading(false);
    }

    loadRequest();
  }, [id, logout]);

  // setRequest permet à la page de remplacer la demande après une action (étape 8)
  return { request, setRequest, isLoading, error };
}

export default useRequest;
