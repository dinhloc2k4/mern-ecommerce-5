// frontend/src/utils/AdminRoute.jsx (ĐÃ SỬA LỖI)

import React from "react";
// THÊM Outlet
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Xóa nhận props 'children'
const AdminRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
                <div className="text-xl">Loading...</div>     {" "}
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to="/" replace />; // Thêm replace để tránh lỗi lịch sử
  } // 💡 SỬA: Thay thế 'children' bằng Outlet

  return <Outlet />;
};

export default AdminRoute;
