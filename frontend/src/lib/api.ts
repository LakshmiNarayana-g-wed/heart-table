import axios from "axios";

export const API_BASE =
  (typeof import.meta !== "undefined" && (import.meta as { env?: Record<string, string> }).env?.VITE_API_URL) ||
  "http://localhost:5000/api";

const TOKEN_KEY = "ch_token";

export const tokenStore = {
  get: () => (typeof window === "undefined" ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

export const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const t = tokenStore.get();
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) tokenStore.clear();
    return Promise.reject(err);
  },
);

// ---- Types matching the Express backend
export type ApiUser = { id: string; name: string; email: string; isAdmin: boolean };
export type ApiMenuItem = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  signature?: boolean;
};
export type ApiCartLine = { menu: ApiMenuItem; qty: number };
export type ApiCart = { items: ApiCartLine[] };
export type ApiOrderStatus = "Preparing" | "Out for delivery" | "Delivered";
export type ApiOrder = {
  _id: string;
  user: string | { _id: string; email: string; name: string };
  items: { menu: ApiMenuItem; qty: number; price: number }[];
  total: number;
  status: ApiOrderStatus;
  createdAt: string;
};

// ---- Endpoints
export const Auth = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<{ token: string; user: ApiUser }>("/auth/register", data).then((r) => r.data),
  login: (data: { email: string; password: string }) =>
    api.post<{ token: string; user: ApiUser }>("/auth/login", data).then((r) => r.data),
  me: () => api.get<{ user: ApiUser }>("/auth/me").then((r) => r.data.user),
};

export const Menu = {
  list: () => api.get<ApiMenuItem[]>("/menu").then((r) => r.data),
  create: (data: Omit<ApiMenuItem, "_id">) =>
    api.post<ApiMenuItem>("/menu", data).then((r) => r.data),
  remove: (id: string) => api.delete(`/menu/${id}`).then((r) => r.data),
};

export const Cart = {
  get: () => api.get<ApiCart>("/cart").then((r) => r.data),
  add: (menuId: string) => api.post<ApiCart>("/cart/add", { menuId }).then((r) => r.data),
  decrement: (menuId: string) =>
    api.post<ApiCart>("/cart/decrement", { menuId }).then((r) => r.data),
  remove: (menuId: string) =>
    api.post<ApiCart>("/cart/remove", { menuId }).then((r) => r.data),
  clear: () => api.post<ApiCart>("/cart/clear").then((r) => r.data),
};

export const Orders = {
  list: () => api.get<ApiOrder[]>("/order").then((r) => r.data),
  listAll: () => api.get<ApiOrder[]>("/order/all").then((r) => r.data),
  place: () => api.post<ApiOrder>("/order").then((r) => r.data),
  advance: (id: string) =>
    api.patch<ApiOrder>(`/order/${id}/advance`).then((r) => r.data),
};
