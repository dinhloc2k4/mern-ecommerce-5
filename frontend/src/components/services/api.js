import axios from "axios";

const API_URL = "http://localhost:5000/api";

// Tạo axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor để tự động thêm token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ===== AUTH API =====
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
};

// ===== PRODUCT API =====
export const productAPI = {
  getAll: (params) => api.get("/products", { params }),
  getById: (id) => api.get(`/products/id/${id}`),
  getBySlug: (categorySlug, productSlug) =>
    api.get(`/products/${categorySlug}/${productSlug}`),
  getRelated: (productId) => api.get(`/products/related/${productId}`),
  getTopSelling: () => api.get("/products/top-selling"),
  getBestSellers: () => api.get("/products/best-sellers"),
  create: (data) => api.post("/products", data),
  update: (id, data) => api.put(`/products/id/${id}`, data),
  delete: (id) => api.delete(`/products/id/${id}`),
};

// ===== ORDER API =====
export const orderAPI = {
  create: (data) => api.post("/orders", data),
  getMyOrders: () => api.get("/orders/myorders"),
  getById: (id) => api.get(`/orders/${id}`),
  getAllOrders: () => api.get("/orders/admin/all"),
  getAll: () => api.get("/orders"),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  markAsReviewed: (id) => api.put(`/orders/${id}/reviewed`),
};

// ===== REVIEW API =====
export const reviewAPI = {
  create: (data) => api.post("/reviews", data),
  getByProduct: (productId, params) =>
    api.get(`/reviews/product/${productId}`, { params }),
  getStats: (productId) => api.get(`/reviews/product/${productId}/stats`),
  hasPurchased: (productId) =>
    api.get(`/reviews/product/${productId}/has-purchased`),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
  updateStatus: (id, status) => api.put(`/reviews/${id}/status`, { status }),
  getAll: (params) => api.get("/reviews/admin/all", { params }),
};

// ===== CONTACT API =====
export const contactAPI = {
  create: (data) => api.post("/contacts", data),
  getMyContacts: () => api.get("/contacts/my-contacts"),
  getById: (id) => api.get(`/contacts/${id}`),
  getAll: (params) => api.get("/contacts/admin/all", { params }),
  updateStatus: (id, data) => api.put(`/contacts/${id}/status`, data),
  respond: (id, message) => api.post(`/contacts/${id}/respond`, { message }),
  delete: (id) => api.delete(`/contacts/${id}`),
  getStats: () => api.get("/contacts/admin/stats"),
};

// ===== USER API =====
export const userAPI = {
  getAll: () => api.get("/users"),
  getById: (id) => api.get(`/users/${id}`),
  getMyProfile: () => api.get("/users/profile/me"),
  updateMyProfile: (data) => api.put("/users/profile/me", data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  toggleFavorite: (productId) => api.post("/users/favorites", { productId }),

  getFavorites: () => api.get("/users/favorites"),
};

// ===== CATEGORY API =====
export const categoryAPI = {
  getAll: () => api.get("/categories"),
  getById: (id) => api.get(`/categories/${id}`),
  getBySlug: (slug) => api.get(`/categories/slug/${slug}`),
  create: (data) => api.post("/categories", data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// ===== BRAND API =====
export const brandAPI = {
  getAll: () => api.get("/brands"),
  getById: (id) => api.get(`/brands/${id}`),
  create: (data) => api.post("/brands", data),
  update: (id, data) => api.put(`/brands/${id}`, data),
  delete: (id) => api.delete(`/brands/${id}`),
};
// Admin API
export const adminAPI = {
  getStats: () => api.get("/admin/stats"),
};
export default api;
