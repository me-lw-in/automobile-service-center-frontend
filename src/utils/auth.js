import { ROLE_LABELS } from "../constants/roles";

const DEFAULT_API_BASE_URL = import.meta.env.DEV
  ? "http://localhost:8080/api"
  : "/api";

export const API_BASE_URL = import.meta.env.VITE_BASE_URL || DEFAULT_API_BASE_URL;

export const normalizeRole = (role) => {
  if (!role) {
    return null;
  }

  const normalized = String(role).trim().toUpperCase();
  return ROLE_LABELS[normalized] ? normalized : null;
};

export const decodeJwtPayload = (token) => {
  try {
    const payloadBase64 = token.split(".")[1];
    if (!payloadBase64) {
      return null;
    }

    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const decoded = atob(padded);
    return JSON.parse(decoded);
  } catch {
    return null;
  }
};

export const getStoredToken = () =>
  localStorage.getItem("authToken") || sessionStorage.getItem("authToken");

export const clearStoredToken = () => {
  localStorage.removeItem("authToken");
  sessionStorage.removeItem("authToken");
};

export const getPathForRole = (role) => `/dashboard/${role.toLowerCase()}`;
