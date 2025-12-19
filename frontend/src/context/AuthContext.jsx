import React, { createContext, useState, useEffect, useContext } from "react";
import { authAPI } from "../components/services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const { data } = await authAPI.getMe();
        console.log("✅ Auth check - User data:", data);
        setUser(data.user || data);
      } catch (error) {
        console.error("❌ Auth check failed:", error);
        localStorage.removeItem("token");
        setUser(null);
      }
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const { data } = await authAPI.login({ email, password });
      console.log("✅ Login response:", data);

      // Lưu token
      localStorage.setItem("token", data.token);

      // ✅ FIX: Set user ngay lập tức từ response
      const userData = data.user || data.data?.user || data;
      setUser(userData);

      // ✅ THÊM: Gọi lại checkAuth để đảm bảo user được load đầy đủ
      await checkAuth();

      console.log("✅ User state updated:", userData);
      return userData;
    } catch (error) {
      console.error("❌ Login error:", error);
      throw error;
    }
  };

  const register = async (name, email, password) => {
    try {
      const { data } = await authAPI.register({ name, email, password });
      console.log("✅ Register response:", data);

      // Lưu token
      localStorage.setItem("token", data.token);

      // ✅ FIX: Set user ngay lập tức từ response
      const userData = data.user || data.data?.user || data;
      setUser(userData);

      // ✅ THÊM: Gọi lại checkAuth để đảm bảo user được load đầy đủ
      await checkAuth();

      console.log("✅ User state updated:", userData);
      return userData;
    } catch (error) {
      console.error("❌ Register error:", error);
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    console.log("✅ User logged out");
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAdmin: user?.role === "admin",
    checkAuth,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
