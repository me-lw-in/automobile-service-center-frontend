import { useState } from "react";
import { API_BASE_URL, getStoredToken } from "../utils/auth";

export const useMechanicDashboard = (showToast) => {
  const [mechanicJobCards, setMechanicJobCards] = useState([]);
  const [isLoadingMechanicJobCards, setIsLoadingMechanicJobCards] = useState(false);
  const [expandedMechanicJobCardId, setExpandedMechanicJobCardId] = useState(null);
  const [mechanicAssignedJobs, setMechanicAssignedJobs] = useState([]);
  const [isLoadingMechanicAssignedJobs, setIsLoadingMechanicAssignedJobs] = useState(false);
  const [mechanicAssignedJobsStatus, setMechanicAssignedJobsStatus] = useState("ALL");
  const [expandedMechanicAssignedJobId, setExpandedMechanicAssignedJobId] = useState(null);
  const [mechanicServicesCatalog, setMechanicServicesCatalog] = useState([]);
  const [mechanicPartsCatalog, setMechanicPartsCatalog] = useState([]);
  const [isLoadingMechanicCatalogs, setIsLoadingMechanicCatalogs] = useState(false);
  const [isAddingMechanicService, setIsAddingMechanicService] = useState(false);
  const [isAddingMechanicPart, setIsAddingMechanicPart] = useState(false);
  const [isUpdatingMechanicProblem, setIsUpdatingMechanicProblem] = useState(false);
  const [isCompletingMechanicJob, setIsCompletingMechanicJob] = useState(false);
  const [isStartJobModalOpen, setIsStartJobModalOpen] = useState(false);
  const [selectedMechanicJobCard, setSelectedMechanicJobCard] = useState(null);
  const [estimatedCompletionTime, setEstimatedCompletionTime] = useState("");
  const [isStartingJob, setIsStartingJob] = useState(false);

  const buildEstimatedMinTime = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 1);
    const tzOffset = d.getTimezoneOffset() * 60000;
    const localISOTime = new Date(d.getTime() - tzOffset).toISOString().slice(0, 16);
    return localISOTime;
  };

  const fetchMechanicJobCards = async () => {
    setIsLoadingMechanicJobCards(true);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/job-cards/mechanic`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(
          result?.message || "Unable to fetch mechanic job cards."
        );
      }

      setMechanicJobCards(Array.isArray(result?.content) ? result.content : []);
    } catch (error) {
      showToast(error.message || "Failed to load job cards.", "error");
    } finally {
      setIsLoadingMechanicJobCards(false);
    }
  };

  const fetchMechanicAssignedJobs = async (status = mechanicAssignedJobsStatus) => {
    setIsLoadingMechanicAssignedJobs(true);
    try {
      const token = getStoredToken();
      const query = new URLSearchParams();
      if (status && status !== "ALL") {
        query.set("status", status);
      }

      const endpoint = `${API_BASE_URL}/job-cards/mechanic/assigned-jobs${
        query.toString() ? `?${query.toString()}` : ""
      }`;
      const response = await fetch(endpoint, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result?.message || "Unable to fetch assigned mechanic jobs."
        );
      }

      setMechanicAssignedJobs(Array.isArray(result?.jobs) ? result.jobs : []);
    } catch (error) {
      showToast(error.message || "Failed to load assigned jobs.", "error");
    } finally {
      setIsLoadingMechanicAssignedJobs(false);
    }
  };

  const fetchMechanicCatalogs = async () => {
    setIsLoadingMechanicCatalogs(true);
    try {
      const token = getStoredToken();
      const headers = {
        "ngrok-skip-browser-warning": "true",
        Authorization: token ? `Bearer ${token}` : "",
      };

      const [servicesResponse, partsResponse] = await Promise.all([
        fetch(`${API_BASE_URL}/services`, { headers }),
        fetch(`${API_BASE_URL}/parts`, { headers }),
      ]);

      const [servicesResult, partsResult] = await Promise.all([
        servicesResponse.json().catch(() => []),
        partsResponse.json().catch(() => []),
      ]);

      if (!servicesResponse.ok) {
        throw new Error(
          servicesResult?.message || "Unable to fetch services catalog."
        );
      }

      if (!partsResponse.ok) {
        throw new Error(partsResult?.message || "Unable to fetch parts catalog.");
      }

      setMechanicServicesCatalog(Array.isArray(servicesResult) ? servicesResult : []);
      setMechanicPartsCatalog(Array.isArray(partsResult) ? partsResult : []);
    } catch (error) {
      showToast(error.message || "Failed to load services and parts.", "error");
    } finally {
      setIsLoadingMechanicCatalogs(false);
    }
  };

  const handleMechanicViewChange = async (nextView) => {
    if (nextView === "newJobs") {
      await fetchMechanicJobCards();
    }

    if (nextView === "myJob") {
      await Promise.all([
        fetchMechanicAssignedJobs(mechanicAssignedJobsStatus),
        fetchMechanicCatalogs(),
      ]);
    }
  };

  const handleToggleMechanicJobCard = (jobCardId) => {
    setExpandedMechanicJobCardId((prev) =>
      prev === jobCardId ? null : jobCardId
    );
  };

  const handleToggleMechanicAssignedJob = (jobCardId) => {
    setExpandedMechanicAssignedJobId((prev) =>
      prev === jobCardId ? null : jobCardId
    );
  };

  const handleMechanicAssignedJobsStatusChange = async (status) => {
    setMechanicAssignedJobsStatus(status);
    setExpandedMechanicAssignedJobId(null);
    await fetchMechanicAssignedJobs(status);
  };

  const handleAddMechanicService = async (jobCardId, serviceId) => {
    if (!jobCardId || !serviceId) {
      showToast("Please choose a valid service.", "error");
      return false;
    }

    setIsAddingMechanicService(true);
    try {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/job-cards/${jobCardId}/services`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({
            serviceId,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to add service to this job.");
      }

      showToast(result?.message || "Service added successfully.", "success");
      await fetchMechanicAssignedJobs(mechanicAssignedJobsStatus);
      return true;
    } catch (error) {
      showToast(error.message || "Unable to add service to this job.", "error");
      return false;
    } finally {
      setIsAddingMechanicService(false);
    }
  };

  const handleAddMechanicPart = async (jobCardId, partId, quantity) => {
    if (!jobCardId || !partId || !quantity) {
      showToast("Please choose a valid part and quantity.", "error");
      return false;
    }

    setIsAddingMechanicPart(true);
    try {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/job-cards/${jobCardId}/parts`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: token ? `Bearer ${token}` : "",
          },
          body: JSON.stringify({
            partId,
            quantity,
          }),
        }
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to add part to this job.");
      }

      showToast(result?.message || "Part added successfully.", "success");
      await fetchMechanicAssignedJobs(mechanicAssignedJobsStatus);
      return true;
    } catch (error) {
      showToast(error.message || "Unable to add part to this job.", "error");
      return false;
    } finally {
      setIsAddingMechanicPart(false);
    }
  };

  const handleResolveMechanicProblem = async (problemId) => {
    if (!problemId) {
      showToast("Problem id is required.", "error");
      return false;
    }

    setIsUpdatingMechanicProblem(true);
    try {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/job-problems/${problemId}/resolve`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "ngrok-skip-browser-warning": "true",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to update problem status.");
      }

      showToast(result?.message || "Problem status updated.", "success");
      await fetchMechanicAssignedJobs(mechanicAssignedJobsStatus);
      return true;
    } catch (error) {
      showToast(
        error.message === "Failed to fetch"
          ? "Unable to reach the resolve endpoint. Please verify the API method/path."
          : error.message || "Unable to update problem status.",
        "error"
      );
      return false;
    } finally {
      setIsUpdatingMechanicProblem(false);
    }
  };

  const handleCompleteMechanicJob = async (jobCardId) => {
    if (!jobCardId) {
      showToast("Job card id is required.", "error");
      return false;
    }

    setIsCompletingMechanicJob(true);
    try {
      const token = getStoredToken();
      const response = await fetch(
        `${API_BASE_URL}/job-cards/${jobCardId}/complete`,
        {
          method: "POST",
          headers: {
            "ngrok-skip-browser-warning": "true",
            Authorization: token ? `Bearer ${token}` : "",
          },
        }
      );

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to complete this job.");
      }

      showToast(result?.message || "Job completed successfully.", "success");
      await fetchMechanicAssignedJobs(mechanicAssignedJobsStatus);
      return true;
    } catch (error) {
      showToast(error.message || "Unable to complete this job.", "error");
      return false;
    } finally {
      setIsCompletingMechanicJob(false);
    }
  };

  const handleOpenStartJobModal = (jobCard) => {
    setSelectedMechanicJobCard(jobCard);
    setEstimatedCompletionTime(buildEstimatedMinTime());
    setIsStartJobModalOpen(true);
  };

  const handleCloseStartJobModal = () => {
    setIsStartJobModalOpen(false);
    setSelectedMechanicJobCard(null);
    setEstimatedCompletionTime("");
  };

  const handleStartJob = async (event) => {
    event.preventDefault();

    if (!selectedMechanicJobCard) {
      showToast("Please choose a job card first.", "error");
      return;
    }

    if (!estimatedCompletionTime) {
      showToast("Estimated completion time is required.", "error");
      return;
    }

    const selectedTime = new Date(estimatedCompletionTime);
    if (Number.isNaN(selectedTime.getTime()) || selectedTime.getTime() <= Date.now()) {
      showToast("Estimated time must be in the future.", "error");
      return;
    }

    setIsStartingJob(true);
    try {
      const token = getStoredToken();
      const jobCardId = selectedMechanicJobCard?.id ?? selectedMechanicJobCard?.jobCardId;
      // Spring Boot LocalDateTime expects 'yyyy-MM-ddTHH:mm:ss' without timezone info
      // The input type="datetime-local" provides 'yyyy-MM-ddTHH:mm'
      // We append ':00' to match the expected format
      const formattedTime = estimatedCompletionTime.length === 16 
        ? `${estimatedCompletionTime}:00` 
        : estimatedCompletionTime;

      const response = await fetch(`${API_BASE_URL}/job-cards/start`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({
          jobCardId,
          estimatedCompletionTime: formattedTime,
        }),
      });

      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result?.message || "Unable to start this job.");
      }

      showToast(result?.message || "Job started successfully.", "success");
      handleCloseStartJobModal();
      await fetchMechanicJobCards();
    } catch (error) {
      showToast(error.message || "Unable to start this job.", "error");
    } finally {
      setIsStartingJob(false);
    }
  };

  const clearMechanicState = () => {
    setMechanicJobCards([]);
    setExpandedMechanicJobCardId(null);
    setMechanicAssignedJobs([]);
    setMechanicAssignedJobsStatus("ALL");
    setExpandedMechanicAssignedJobId(null);
    setMechanicServicesCatalog([]);
    setMechanicPartsCatalog([]);
    setIsStartJobModalOpen(false);
    setSelectedMechanicJobCard(null);
    setEstimatedCompletionTime("");
  };

  return {
    mechanicJobCards,
    isLoadingMechanicJobCards,
    expandedMechanicJobCardId,
    mechanicAssignedJobs,
    isLoadingMechanicAssignedJobs,
    mechanicAssignedJobsStatus,
    expandedMechanicAssignedJobId,
    mechanicServicesCatalog,
    mechanicPartsCatalog,
    isLoadingMechanicCatalogs,
    isAddingMechanicService,
    isAddingMechanicPart,
    isUpdatingMechanicProblem,
    isCompletingMechanicJob,
    isStartJobModalOpen,
    selectedMechanicJobCard,
    estimatedCompletionTime,
    isStartingJob,
    buildEstimatedMinTime,
    handleMechanicViewChange,
    handleToggleMechanicJobCard,
    handleToggleMechanicAssignedJob,
    handleMechanicAssignedJobsStatusChange,
    handleAddMechanicService,
    handleAddMechanicPart,
    handleResolveMechanicProblem,
    handleCompleteMechanicJob,
    handleOpenStartJobModal,
    handleCloseStartJobModal,
    handleStartJob,
    setEstimatedCompletionTime,
    clearMechanicState,
  };
};
