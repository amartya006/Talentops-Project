import { createContext, useContext, useEffect, useMemo, useState } from "react";

import api from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Checks whether the browser already has a valid session.
   */
  const fetchCurrentUser = async () => {
    try {
      const response = await api.get("/auth/me");
      setUser(response.data.user);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  /**
   * Registers a candidate or recruiter.
   */
  const register = async (formData) => {
    const response = await api.post("/auth/register", formData);
    setUser(response.data.user);

    return response.data;
  };

  /**
   * Logs in an existing user.
   */
  const login = async (formData) => {
    const response = await api.post("/auth/login", formData);
    setUser(response.data.user);

    return response.data;
  };

  /**
   * Clears both the backend session cookie and frontend user state.
   */
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  const contextValue = useMemo(
    () => ({
      user,
      loading,
      register,
      login,
      logout,
      fetchCurrentUser,
    }),
    [user, loading],
  );

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
