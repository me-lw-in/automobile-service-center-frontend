import { useState, useEffect, useMemo } from "react";
import {
  API_BASE_URL,
  clearStoredToken,
  decodeJwtPayload,
  getPathForRole,
  getStoredToken,
  normalizeRole,
} from "../utils/auth";
import { ROLE_LABELS } from "../constants/roles";

const ROLE_DUMMY_NAMES = {
  SUPER_ADMIN: "Alex Superadmin",
  SERVICE_INCHARGE: "Arun Incharge",
  SERVICE_MANAGER: "Ravi Manager",
  MECHANIC: "Kiran Mechanic",
};

export const useAuth = (showToast, clearMechanicState) => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeRole, setActiveRole] = useState(null);
  const [loggedInUserName, setLoggedInUserName] = useState("");

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    const payload = decodeJwtPayload(token);
    const role = normalizeRole(payload?.role);
    if (!role) {
      clearStoredToken();
      return;
    }

    setActiveRole(role);
    setLoggedInUserName(
      payload?.name ||
        payload?.fullName ||
        payload?.username ||
        payload?.userName ||
        ROLE_DUMMY_NAMES[role] ||
        "Team Member"
    );
    window.history.replaceState({}, "", getPathForRole(role));
  }, []);

  const activeRoleLabel = useMemo(
    () => (activeRole ? ROLE_LABELS[activeRole] : ""),
    [activeRole]
  );

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password.trim()) {
      showToast("Email and password are required.", "error");
      return;
    }

    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      showToast("Please enter a valid email address.", "error");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
        }),
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.message || "Invalid login credentials.");
      }

      const token = result?.accessToken;
      if (!token) {
        throw new Error("Access token not received from login response.");
      }

      const payload = decodeJwtPayload(token);
      const role = normalizeRole(payload?.role);
      if (!role) {
        throw new Error("Unable to identify user role from token.");
      }

      const storage = formData.rememberMe ? localStorage : sessionStorage;
      const secondaryStorage = formData.rememberMe ? sessionStorage : localStorage;
      secondaryStorage.removeItem("authToken");
      storage.setItem("authToken", token);

      setActiveRole(role);
      setLoggedInUserName(
        payload?.name ||
          payload?.fullName ||
          payload?.username ||
          payload?.userName ||
          ROLE_DUMMY_NAMES[role] ||
          "Team Member"
      );
      window.history.pushState({}, "", getPathForRole(role));
      showToast(result?.message || "Login successful.", "success");
      return true; // Indicate success
    } catch (error) {
      showToast(error.message || "Unable to login. Please try again.", "error");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearStoredToken();
    setActiveRole(null);
    setLoggedInUserName("");
    if (clearMechanicState) {
        clearMechanicState();
    }
    setFormData({ email: "", password: "", rememberMe: false });
    window.history.pushState({}, "", "/");
    showToast("Logged out successfully.", "success");
  };

  return {
    formData,
    isSubmitting,
    activeRole,
    loggedInUserName,
    activeRoleLabel,
    handleChange,
    handleSubmit,
    handleLogout,
  };
};
