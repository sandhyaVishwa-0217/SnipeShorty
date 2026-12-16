import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../context/AuthContext.jsx";
import Loader from "../Loader/Loader.jsx";

export const PublicRoute = () => {
  const { isAuthenticated, isAuthLoading } = useAuth();

  if (isAuthLoading) {
    return <Loader/>
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};