import { useState } from "react";
import { API_BASE_URL, getStoredToken } from "../utils/auth";

export const useServiceInchargeDashboard = (showToast) => {
  const [inchargeJobCards, setInchargeJobCards] = useState([]);
  const [isLoadingInchargeJobCards, setIsLoadingInchargeJobCards] = useState(false);

  const fetchInchargeJobCards = async () => {
    setIsLoadingInchargeJobCards(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/job-cards/my-job-cards`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(
          result?.message || "Unable to fetch job cards."
        );
      }

      setInchargeJobCards(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Failed to load job cards.", "error");
    } finally {
      setIsLoadingInchargeJobCards(false);
    }
  };

  const clearInchargeState = () => {
    setInchargeJobCards([]);
  };

  return {
    inchargeJobCards,
    isLoadingInchargeJobCards,
    fetchInchargeJobCards,
    clearInchargeState,
  };
};
