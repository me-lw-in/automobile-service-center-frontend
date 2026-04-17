import { useState } from "react";
import { API_BASE_URL, getStoredToken } from "../utils/auth";

export const useUserCreation = (showToast) => {
  const [createUserData, setCreateUserData] = useState({
    name: "",
    phone: "",
    roleName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isCreatingUser, setIsCreatingUser] = useState(false);

  const handleCreateUserChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;
    setCreateUserData((prev) => ({ ...prev, [name]: nextValue }));
  };

  const handleCreateUserSubmit = async (event) => {
    event.preventDefault();

    const name = createUserData.name.trim();
    const phone = createUserData.phone.trim();
    const roleName = createUserData.roleName.trim();
    const email = createUserData.email.trim();
    const password = createUserData.password;
    const confirmPassword = createUserData.confirmPassword;

    if (!name) {
      showToast("Name is required.", "error");
      return false;
    }
    if (name.length < 2 || name.length > 50) {
      showToast("Name must be between 2 and 50 characters.", "error");
      return false;
    }
    if (!phone) {
      showToast("Phone is required.", "error");
      return false;
    }
    if (!/^\d{10}$/.test(phone)) {
      showToast("Phone must be 10 digits.", "error");
      return false;
    }
    if (!roleName) {
      showToast("Role is required.", "error");
      return false;
    }
    if (!email) {
      showToast("Email is required.", "error");
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      showToast("Invalid email format.", "error");
      return false;
    }
    if (!password.trim()) {
      showToast("Password is required.", "error");
      return false;
    }
    if (password.length < 6 || password.length > 100) {
      showToast("Password must be between 6 and 100 characters.", "error");
      return false;
    }
    if (!confirmPassword.trim()) {
      showToast("Confirm password is required.", "error");
      return false;
    }
    if (password !== confirmPassword) {
      showToast("Password and confirm password must match.", "error");
      return false;
    }

    setIsCreatingUser(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          name,
          phone,
          roleName,
          email,
          password,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to create user.");
      }

      setCreateUserData({
        name: "",
        phone: "",
        roleName: "",
        email: "",
        password: "",
        confirmPassword: "",
      });
      showToast(result?.message || "User created successfully.", "success");
      return true;
    } catch (error) {
      showToast(error.message || "Unable to create user.", "error");
      return false;
    } finally {
      setIsCreatingUser(false);
    }
  };

  return {
    createUserData,
    isCreatingUser,
    handleCreateUserChange,
    handleCreateUserSubmit,
  };
};
