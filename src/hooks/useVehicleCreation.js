import { useState } from "react";
import { API_BASE_URL, getStoredToken } from "../utils/auth";

export const useVehicleCreation = (showToast) => {
  const [vehicleData, setVehicleData] = useState({
    vehicleNumber: "",
    ownerId: "",
    modelId: "",
  });
  const [isCreatingVehicle, setIsCreatingVehicle] = useState(false);

  const handleVehicleChange = (event) => {
    const { name, value } = event.target;
    const nextValue =
      name === "vehicleNumber" ? value.toUpperCase() : value.replace(/[^\d]/g, "");

    setVehicleData((prev) => ({
      ...prev,
      [name]: nextValue,
    }));
  };

  const handleCreateVehicleSubmit = async (event) => {
    event.preventDefault();

    const vehicleNumber = vehicleData.vehicleNumber.trim().toUpperCase();
    const ownerId = vehicleData.ownerId.trim();
    const modelId = vehicleData.modelId.trim();

    if (!vehicleNumber) {
      showToast("Vehicle number is required.", "error");
      return false;
    }

    if (!ownerId) {
      showToast("Owner ID is required.", "error");
      return false;
    }

    if (!modelId) {
      showToast("Model ID is required.", "error");
      return false;
    }

    setIsCreatingVehicle(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/vehicles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          vehicleNumber,
          ownerId: Number(ownerId),
          modelId: Number(modelId),
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to register vehicle.");
      }

      setVehicleData({
        vehicleNumber: "",
        ownerId: "",
        modelId: "",
      });
      showToast(result?.message || "Vehicle registered successfully.", "success");
      return true;
    } catch (error) {
      showToast(error.message || "Unable to register vehicle.", "error");
      return false;
    } finally {
      setIsCreatingVehicle(false);
    }
  };

  return {
    vehicleData,
    setVehicleData,
    isCreatingVehicle,
    handleVehicleChange,
    handleCreateVehicleSubmit,
  };
};
