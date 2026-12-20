import { useEffect, useState } from "react";
import { getRequests } from "../api/client";
import useAuth from "./useAuth";

// charge les demandes de l'utilisateur connecté
// renvoie la liste, l'état de chargement et un éventuel message d'erreur
function useRequests() {
  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const { logout } = useAuth();

  useEffect(() => {
    async function loadRequests() {
      try {
        const data = await getRequests();
        setRequests(data);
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

    loadRequests();
  }, [logout]);

  return { requests, isLoading, error };
}

export default useRequests;