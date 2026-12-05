import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const loadUser = async () => {
      try {
        const token = localStorage.getItem("token");

        if (!token) return;

        const { data } = await api.get("/auth/me");

        setUser(data);

      } catch (error) {
        localStorage.removeItem("token");
        setUser(null);

      } finally {
        setLoading(false);
      }
    };

    loadUser();

  }, []);

  const login = async (formData) => {

    const { data } = await api.post(
      "/auth/login",
      formData
    );

    localStorage.setItem("token", data.token);

    setUser(data.user);

    return data;
  };

  const register = async (formData) => {

    const { data } = await api.post(
      "/auth/register",
      formData
    );

    localStorage.setItem("token", data.token);

    setUser(data.user);

    return data;
  };

  const logout = () => {

    localStorage.removeItem("token");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};