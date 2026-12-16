
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../lib/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const res = await api.get("/auth/getme");
      setUser(res.data);
      return res.data;
    } catch (error) {
      console.log(error);
      return null;
    }
  };

  useEffect(() => {
    const getMe = async () => {
      try {
        await refreshUser();
      } finally {
        setIsAuthLoading(false);
      }
    };

    getMe();
  }, []);

  const value = {
    user,
    setUser,
    refreshUser,
    isAuthLoading,
    isAuthenticated: Boolean(user),
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
