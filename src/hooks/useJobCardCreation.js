import { useState } from "react";
import { API_BASE_URL, getStoredToken } from "../utils/auth";

export const useJobCardCreation = (showToast) => {
  const [isJobCardModalOpen, setIsJobCardModalOpen] = useState(false);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [jobCardData, setJobCardData] = useState({
    vehicleNumber: "",
    serviceTypeId: "",
  });
  const [problems, setProblems] = useState([]);
  const [problemDraft, setProblemDraft] = useState("");
  const [editingProblemIndex, setEditingProblemIndex] = useState(null);
  const [isCreatingJobCard, setIsCreatingJobCard] = useState(false);
  const [isProblemsEditorOpen, setIsProblemsEditorOpen] = useState(false);

  const closeJobCardModal = () => {
    setIsJobCardModalOpen(false);
    setJobCardData({ vehicleNumber: "", serviceTypeId: "" });
    setProblems([]);
    setProblemDraft("");
    setEditingProblemIndex(null);
    setIsProblemsEditorOpen(false);
  };

  const openJobCardModal = async () => {
    setIsJobCardModalOpen(true);
    if (serviceTypes.length > 0) {
      return;
    }

    setIsLoadingServices(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/service-types`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error("Unable to fetch service types.");
      }
      const mapped = (Array.isArray(result) ? result : []).map((item) => ({
        ...item,
        serviceName: item.name || item.serviceName,
      }));
      setServiceTypes(mapped);
    } catch (error) {
      showToast(error.message || "Failed to load services.", "error");
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleJobCardChange = (event) => {
    const { name, value } = event.target;
    const nextValue = name === "vehicleNumber" ? value.toUpperCase() : value;
    setJobCardData((prev) => ({ ...prev, [name]: nextValue }));
  };

  const handleSaveProblem = () => {
    const trimmed = problemDraft.trim();
    if (!trimmed) {
      return;
    }

    if (editingProblemIndex !== null) {
      setProblems((prev) =>
        prev.map((problem, index) => (index === editingProblemIndex ? trimmed : problem))
      );
      setEditingProblemIndex(null);
    } else {
      setProblems((prev) => [...prev, trimmed]);
    }

    setProblemDraft("");
  };

  const handleEditProblem = (index) => {
    setProblemDraft(problems[index]);
    setEditingProblemIndex(index);
  };

  const handleDeleteProblem = (index) => {
    setProblems((prev) => prev.filter((_, itemIndex) => itemIndex !== index));
    if (editingProblemIndex === index) {
      setEditingProblemIndex(null);
      setProblemDraft("");
    }
  };

  const handleCreateJobCard = async (event) => {
    event.preventDefault();

    const vehicleNumber = jobCardData.vehicleNumber.trim().toUpperCase();
    if (!vehicleNumber) {
      showToast("Vehicle number is required.", "error");
      return;
    }

    if (!jobCardData.serviceTypeId) {
      showToast("Please choose a service type.", "error");
      return;
    }

    setIsCreatingJobCard(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/job-cards`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          vehicleNumber,
          serviceTypeId: Number(jobCardData.serviceTypeId),
          problems,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Failed to create job card.");
      }

      showToast("Job card created successfully.", "success");
      closeJobCardModal();
      return true;
    } catch (error) {
      showToast(error.message || "Unable to create job card.", "error");
      return false;
    } finally {
      setIsCreatingJobCard(false);
    }
  };

  return {
    isJobCardModalOpen,
    serviceTypes,
    isLoadingServices,
    jobCardData,
    problems,
    problemDraft,
    editingProblemIndex,
    isCreatingJobCard,
    isProblemsEditorOpen,
    openJobCardModal,
    closeJobCardModal,
    handleJobCardChange,
    handleSaveProblem,
    handleEditProblem,
    handleDeleteProblem,
    handleCreateJobCard,
    setIsProblemsEditorOpen,
    setProblemDraft,
  };
};
