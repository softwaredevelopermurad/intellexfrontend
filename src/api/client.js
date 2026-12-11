import axios from "axios";

const TOKEN_KEY = "intellex_token";

// Token həm httpOnly cookie-də (backend yazır), həm də burada saxlanır
export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY)),
};

export const API_URL = import.meta.env.VITE_API_URL || "";

const client = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

// Cavabın yalnız data hissəsini qaytar; xətanı backend mesajı ilə ver
client.interceptors.response.use(
  (res) => res.data,
  (err) => {
    const status = err.response?.status;
    const message =
      err.response?.data?.message ||
      (err.code === "ECONNABORTED" ? "Server cavab vermir" : "Şəbəkə xətası. İnterneti yoxlayın");
    const error = new Error(message);
    error.status = status;
    // Sessiya bitibsə (login sorğusu istisna)
    if (status === 401 && !err.config?.url?.includes("/auth/login") && onUnauthorized) onUnauthorized();
    return Promise.reject(error);
  }
);

export default client;