import { Navigate, Outlet } from "react-router";
import useAuth from "../hooks/useAuth";

// gardien des pages privées : pas d'utilisateur connecté = retour vers /login
function ProtectedRoute() {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}

export default ProtectedRoute;