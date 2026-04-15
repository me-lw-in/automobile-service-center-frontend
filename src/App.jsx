import { useEffect, useMemo, useState } from "react";
import LoginPage from "./components/auth/LoginPage";
import Toast from "./components/common/Toast";
import DashboardPage from "./components/dashboard/DashboardPage";
import JobCardModal from "./components/dashboard/JobCardModal";
import { ROLE_LABELS } from "./constants/roles";
import {
  API_BASE_URL,
  clearStoredToken,
  decodeJwtPayload,
  getPathForRole,
  getStoredToken,
  normalizeRole,
} from "./utils/auth";

function App() {
  const ROLE_DUMMY_NAMES = {
    SUPER_ADMIN: "Alex Superadmin",
    SERVICE_INCHARGE: "Arun Incharge",
    SERVICE_MANAGER: "Ravi Manager",
    MECHANIC: "Kiran Mechanic",
  };
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    message: "",
    type: "error",
  });
  const [activeRole, setActiveRole] = useState(null);
  const [loggedInUserName, setLoggedInUserName] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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
  const [createUserData, setCreateUserData] = useState({
    name: "",
    phone: "",
    roleName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [vehicleData, setVehicleData] = useState({
    vehicleNumber: "",
    ownerId: "",
    modelId: "",
  });
  const [isCreatingVehicle, setIsCreatingVehicle] = useState(false);

  const showToast = (message, type = "error") => {
    setToast({
      visible: true,
      message,
      type,
    });
  };

  useEffect(() => {
    if (!toast.visible) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast.visible, toast.message]);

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
      setIsSidebarOpen(false);
      showToast(result?.message || "Login successful.", "success");
    } catch (error) {
      showToast(error.message || "Unable to login. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    clearStoredToken();
    setActiveRole(null);
    setLoggedInUserName("");
    setIsSidebarOpen(false);
    setFormData({ email: "", password: "", rememberMe: false });
    window.history.pushState({}, "", "/");
    showToast("Logged out successfully.", "success");
  };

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
      const response = await fetch(`${API_BASE_URL}/services`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);
      if (!response.ok) {
        throw new Error("Unable to fetch service types.");
      }
      setServiceTypes(Array.isArray(result) ? result : []);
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
    } catch (error) {
      showToast(error.message || "Unable to create job card.", "error");
    } finally {
      setIsCreatingJobCard(false);
    }
  };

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

  return (
    <>
      <Toast toast={toast} />
      {activeRole ? (
        <>
          <DashboardPage
            activeRole={activeRole}
            activeRoleLabel={activeRoleLabel}
            loggedInUserName={loggedInUserName}
            isSidebarOpen={isSidebarOpen}
            createUserData={createUserData}
            isCreatingUser={isCreatingUser}
            onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
            onCloseSidebar={() => setIsSidebarOpen(false)}
            onChangeCreateUser={handleCreateUserChange}
            onSubmitCreateUser={handleCreateUserSubmit}
            vehicleData={vehicleData}
            isCreatingVehicle={isCreatingVehicle}
            onChangeVehicle={handleVehicleChange}
            onSubmitVehicle={handleCreateVehicleSubmit}
            onOpenJobCardModal={openJobCardModal}
            onLogout={handleLogout}
          />
          <JobCardModal
            isOpen={isJobCardModalOpen}
            jobCardData={jobCardData}
            serviceTypes={serviceTypes}
            isLoadingServices={isLoadingServices}
            problems={problems}
            problemDraft={problemDraft}
            editingProblemIndex={editingProblemIndex}
            isCreatingJobCard={isCreatingJobCard}
            isProblemsEditorOpen={isProblemsEditorOpen}
            onChangeJobCard={handleJobCardChange}
            onToggleProblems={() => setIsProblemsEditorOpen((prev) => !prev)}
            onChangeProblemDraft={setProblemDraft}
            onSaveProblem={handleSaveProblem}
            onEditProblem={handleEditProblem}
            onDeleteProblem={handleDeleteProblem}
            onClose={closeJobCardModal}
            onSubmit={handleCreateJobCard}
          />
        </>
      ) : (
        <LoginPage
          formData={formData}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={handleSubmit}
        />
      )}
    </>
  );
}

export default App;
