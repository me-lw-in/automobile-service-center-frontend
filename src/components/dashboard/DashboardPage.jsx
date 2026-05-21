import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, getStoredToken } from "../../utils/auth";
import { NAVIGATION_ITEMS, SUPER_ADMIN_NAVIGATION_ITEMS } from "../../constants/roles";
import CreateUserModal from "./CreateUserModal";
import CreateVehicleModal from "./CreateVehicleModal";
import RoleModal from "./RoleModal";
import ModelModal from "./ModelModal";
import PartModal from "./PartModal";
import ServiceModal from "./ServiceModal";
import ServiceTypeModal from "./ServiceTypeModal";

const SERVICE_INCHARGE_NAVIGATION_ITEMS = ["Home", "Job Card"];
const MECHANIC_NAVIGATION_ITEMS = ["Home", "New Jobs", "My Job"];

const ROLE_FILTERS = [
  { label: "Show All", value: "ALL" },
  { label: "Superadmin", value: "SUPER_ADMIN" },
  { label: "Mechanic", value: "MECHANIC" },
  { label: "Service Incharge", value: "SERVICE_INCHARGE" },
  { label: "Service Manager", value: "SERVICE_MANAGER" },
  { label: "Customers", value: "CUSTOMER" },
];


const DASHBOARD_METRICS = [
  { label: "Active vehicles", value: "248", trend: "+12% this week" },
  { label: "Open work orders", value: "36", trend: "8 waiting for parts" },
  { label: "Team utilization", value: "91%", trend: "Across all roles" },
];

const DASHBOARD_ACTIVITY = [
  "Vehicle KA20AB1234 was checked in for service",
  "A new service manager account was added",
  "Workshop throughput improved over the last 7 days",
];

const ROLE_DUMMY_NAMES = {
  SUPER_ADMIN: "Alex Superadmin",
  SERVICE_INCHARGE: "Arun Incharge",
  SERVICE_MANAGER: "Ravi Manager",
  MECHANIC: "Kiran Mechanic",
};



const MECHANIC_MY_JOB_FILTERS = [
  { label: "All", value: "ALL" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Delivered", value: "DELIVERED" },
  { label: "Cancelled", value: "CANCELLED" },
];

function DashboardPage({
  activeRole,
  activeRoleLabel,
  loggedInUserName,
  isSidebarOpen,
  showToast,
  createUserData,
  isCreatingUser,
  vehicleData,
  setVehicleData,
  isCreatingVehicle,
  onToggleSidebar,
  onCloseSidebar,
  onChangeCreateUser,
  onSubmitCreateUser,
  onChangeVehicle,
  onSubmitVehicle,
  onOpenJobCardModal,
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
  onSelectView,
  onToggleMechanicJobCard,
  onToggleMechanicAssignedJob,
  onChangeMechanicAssignedJobsStatus,
  onAddMechanicService,
  onAddMechanicPart,
  onResolveMechanicProblem,
  onCompleteMechanicJob,
  onOpenStartJobModal,
  onShowUnavailableAction,
  onLogout,
  inchargeJobCards = [],
  isLoadingInchargeJobCards = false,
}) {
  const isSuperAdmin = activeRole === "SUPER_ADMIN";
  const isServiceIncharge = activeRole === "SERVICE_INCHARGE";
  const isMechanic = activeRole === "MECHANIC";
  const isServiceManager = activeRole === "SERVICE_MANAGER";

  const totalServiceInchargeCreatedJobCards = inchargeJobCards.length;
  const totalServiceInchargeCompletedJobCards = inchargeJobCards.filter((jobCard) => jobCard.status === "COMPLETED").length;
  const totalServiceInchargeInProgressJobCards = inchargeJobCards.filter((jobCard) => jobCard.status === "IN_PROGRESS").length;
  const totalNewMechanicJobs = Array.isArray(mechanicJobCards) ? mechanicJobCards.length : 0;
  const totalCompletedMechanicServices = Array.isArray(mechanicAssignedJobs)
    ? mechanicAssignedJobs.filter((jobCard) => jobCard.status === "COMPLETED").length
    : 0;

  const getAvatarLetter = () => {
    const name = currentUserName || loggedInUserName || "";
    const trimmed = name.trim();
    if (!trimmed) return "U";
    const firstWord = trimmed.split(/\s+/)[0];
    return firstWord ? firstWord.charAt(0).toUpperCase() : "U";
  };
  const [activeView, setActiveView] = useState("home");
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isModelModalOpen, setIsModelModalOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const usersPerPage = 5;
  const vehiclesPerPage = 5;
  const modelsPerPage = 5;
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [currentUsersPage, setCurrentUsersPage] = useState(1);
  const [currentVehiclesPage, setCurrentVehiclesPage] = useState(1);
  const [resolvedProblems, setResolvedProblems] = useState({});
  const [openedMechanicAssignedJob, setOpenedMechanicAssignedJob] = useState(null);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [isAddPartOpen, setIsAddPartOpen] = useState(false);
  const [selectedCatalogServiceId, setSelectedCatalogServiceId] = useState("");
  const [selectedCatalogPartId, setSelectedCatalogPartId] = useState("");
  const [draftPartQuantity, setDraftPartQuantity] = useState(1);
  const [confirmModalState, setConfirmModalState] = useState(null);
  const [roles, setRoles] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [isDeletingRoleId, setIsDeletingRoleId] = useState(null);
  const [isDeletingUserId, setIsDeletingUserId] = useState(null);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoadingDashboardStats, setIsLoadingDashboardStats] = useState(false);
  const [currentUserName, setCurrentUserName] = useState("");
  const [models, setModels] = useState([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);
  const [isSavingModel, setIsSavingModel] = useState(false);
  const [isDeletingModelId, setIsDeletingModelId] = useState(null);
  const [currentModelsPage, setCurrentModelsPage] = useState(1);
  const [editingModel, setEditingModel] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(false);
  const [isSavingVehicle, setIsSavingVehicle] = useState(false);
  const [isDeletingVehicleId, setIsDeletingVehicleId] = useState(null);
  const [parts, setParts] = useState([]);
  const [isLoadingParts, setIsLoadingParts] = useState(false);
  const [isSavingPart, setIsSavingPart] = useState(false);
  const [isPartModalOpen, setIsPartModalOpen] = useState(false);
  const [currentPartsPage, setCurrentPartsPage] = useState(1);
  const partsPerPage = 5;
  const [editingPart, setEditingPart] = useState(null);
  const [services, setServices] = useState([]);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [isSavingService, setIsSavingService] = useState(false);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [currentServicesPage, setCurrentServicesPage] = useState(1);
  const servicesPerPage = 5;
  const [editingService, setEditingService] = useState(null);
  const [serviceTypes, setServiceTypes] = useState([]);
  const [isLoadingServiceTypes, setIsLoadingServiceTypes] = useState(false);
  const [isSavingServiceType, setIsSavingServiceType] = useState(false);
  const [isServiceTypeModalOpen, setIsServiceTypeModalOpen] = useState(false);
  const [currentServiceTypesPage, setCurrentServiceTypesPage] = useState(1);
  const serviceTypesPerPage = 5;
  const [editingServiceType, setEditingServiceType] = useState(null);
  const [editingVehicle, setEditingVehicle] = useState(null);

  const fetchCurrentUser = async () => {
    const token = getStoredToken();

    try {
      const response = await fetch(`${API_BASE_URL}/users/me`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        return;
      }

      if (result?.name) {
        setCurrentUserName(result.name);
      }
    } catch {
      // Silently fail if unable to fetch
    }
  };

  const fetchDashboardStats = async () => {
    const token = getStoredToken();
    setIsLoadingDashboardStats(true);

    try {
      const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.error || "Unable to load dashboard stats.");
      }

      setDashboardStats(result);
    } catch (error) {
      showToast(error.message || "Unable to load dashboard stats.", "error");
    } finally {
      setIsLoadingDashboardStats(false);
    }
  };

  const fetchRoles = async () => {
    const token = getStoredToken();
    setIsLoadingRoles(true);

    try {
      const response = await fetch(`${API_BASE_URL}/roles`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || "Unable to load roles.");
      }

      setRoles(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load roles.", "error");
    } finally {
      setIsLoadingRoles(false);
    }
  };

  const fetchUsers = async () => {
    const token = getStoredToken();
    setIsLoadingUsers(true);

    try {
      const query = userRoleFilter && userRoleFilter !== "ALL"
        ? `?role=${encodeURIComponent(userRoleFilter)}`
        : "";
      const response = await fetch(`${API_BASE_URL}/users${query}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || "Unable to load users.");
      }

      setUsers(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load users.", "error");
    } finally {
      setIsLoadingUsers(false);
    }
  };

  const fetchVehicles = async () => {
    const token = getStoredToken();
    setIsLoadingVehicles(true);

    try {
      const response = await fetch(`${API_BASE_URL}/vehicles`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || "Unable to load vehicles.");
      }

      setVehicles(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load vehicles.", "error");
    } finally {
      setIsLoadingVehicles(false);
    }
  };

  const fetchParts = async () => {
    const token = getStoredToken();
    setIsLoadingParts(true);

    try {
      const response = await fetch(`${API_BASE_URL}/parts`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || result?.message || "Unable to load parts.");
      }

      setParts(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load parts.", "error");
    } finally {
      setIsLoadingParts(false);
    }
  };

  const fetchServices = async () => {
    const token = getStoredToken();
    setIsLoadingServices(true);

    try {
      const response = await fetch(`${API_BASE_URL}/services`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || result?.message || "Unable to load services.");
      }

      setServices(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load services.", "error");
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleSaveService = async (serviceName, price, serviceId) => {
    const trimmedName = String(serviceName || "").trim();
    if (!trimmedName) {
      showToast("Service name is required.", "error");
      return false;
    }
    if (price < 0) {
      showToast("Price cannot be negative.", "error");
      return false;
    }

    const duplicate = services.find(
      (s) => s.serviceName.toLowerCase() === trimmedName.toLowerCase() && s.id !== serviceId
    );
    if (duplicate) {
      showToast("A service with this name already exists.", "error");
      return false;
    }

    setIsSavingService(true);
    const token = getStoredToken();

    try {
      const method = serviceId ? "PUT" : "POST";
      const endpoint = serviceId ? `${API_BASE_URL}/services/${serviceId}` : `${API_BASE_URL}/services`;
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ serviceName: trimmedName, price }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || result?.message || `Unable to ${serviceId ? "update" : "create"} service.`);
      }

      showToast(serviceId ? "Service updated successfully." : "Service created successfully.", "success");
      setIsServiceModalOpen(false);
      setEditingService(null);
      await fetchServices();
      return true;
    } catch (error) {
      showToast(error.message || `Unable to ${serviceId ? "update" : "create"} service.`, "error");
      return false;
    } finally {
      setIsSavingService(false);
    }
  };

  const fetchServiceTypes = async () => {
    const token = getStoredToken();
    setIsLoadingServiceTypes(true);

    try {
      const response = await fetch(`${API_BASE_URL}/service-types`, {
        headers: {
          "ngrok-skip-browser-warning": "true",
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || result?.message || "Unable to load service types.");
      }

      setServiceTypes(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load service types.", "error");
    } finally {
      setIsLoadingServiceTypes(false);
    }
  };

  const handleSaveServiceType = async (name, description, price, serviceTypeId) => {
    const trimmedName = String(name || "").trim();
    if (!trimmedName) {
      showToast("Service Type name is required.", "error");
      return false;
    }
    if (price < 0) {
      showToast("Price cannot be negative.", "error");
      return false;
    }

    const duplicate = serviceTypes.find(
      (s) => s.name.toLowerCase() === trimmedName.toLowerCase() && s.id !== serviceTypeId
    );
    if (duplicate) {
      showToast("A Service Type with this name already exists.", "error");
      return false;
    }

    setIsSavingServiceType(true);
    const token = getStoredToken();

    try {
      const method = serviceTypeId ? "PUT" : "POST";
      const endpoint = serviceTypeId ? `${API_BASE_URL}/service-types/${serviceTypeId}` : `${API_BASE_URL}/service-types`;
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ name: trimmedName, description, price }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || result?.message || `Unable to ${serviceTypeId ? "update" : "create"} service type.`);
      }

      showToast(serviceTypeId ? "Service Type updated successfully." : "Service Type created successfully.", "success");
      setIsServiceTypeModalOpen(false);
      setEditingServiceType(null);
      await fetchServiceTypes();
      return true;
    } catch (error) {
      showToast(error.message || `Unable to ${serviceTypeId ? "update" : "create"} service type.`, "error");
      return false;
    } finally {
      setIsSavingServiceType(false);
    }
  };

  const handleSavePart = async (name, price, stockQuantity, partId) => {
    const trimmedName = String(name || "").trim();
    if (!trimmedName) {
      showToast("Part name is required.", "error");
      return false;
    }
    if (price < 0) {
      showToast("Price cannot be negative.", "error");
      return false;
    }
    if (stockQuantity < 0) {
      showToast("Stock quantity cannot be negative.", "error");
      return false;
    }

    const duplicate = parts.find(
      (p) => p.name.toLowerCase() === trimmedName.toLowerCase() && p.id !== partId
    );
    if (duplicate) {
      showToast("A part with this name already exists.", "error");
      return false;
    }

    setIsSavingPart(true);
    const token = getStoredToken();

    try {
      const method = partId ? "PUT" : "POST";
      const endpoint = partId ? `${API_BASE_URL}/parts/${partId}` : `${API_BASE_URL}/parts`;
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ name: trimmedName, price, stockQuantity }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || result?.message || `Unable to ${partId ? "update" : "create"} part.`);
      }

      showToast(partId ? "Part updated successfully." : "Part created successfully.", "success");
      setIsPartModalOpen(false);
      setEditingPart(null);
      await fetchParts();
      return true;
    } catch (error) {
      showToast(error.message || `Unable to ${partId ? "update" : "create"} part.`, "error");
      return false;
    } finally {
      setIsSavingPart(false);
    }
  };

  const handleCreateVehicle = async (event) => {
    const success = await onSubmitVehicle(event);
    if (success) {
      await fetchVehicles();
      setEditingVehicle(null);
    }
    return success;
  };

  const handleUpdateVehicle = async (event) => {
    event.preventDefault();
    if (!editingVehicle) {
      return false;
    }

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

    setIsSavingVehicle(true);
    const token = getStoredToken();

    try {
      const response = await fetch(`${API_BASE_URL}/vehicles/${editingVehicle.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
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
        throw new Error(result?.error || "Unable to update vehicle.");
      }

      showToast("Vehicle updated successfully.", "success");
      await fetchVehicles();
      setEditingVehicle(null);
      setVehicleData({ vehicleNumber: "", ownerId: "", modelId: "" });
      return true;
    } catch (error) {
      showToast(error.message || "Unable to update vehicle.", "error");
      return false;
    } finally {
      setIsSavingVehicle(false);
    }
  };

  const handleOpenCreateVehicleModal = () => {
    setEditingVehicle(null);
    setVehicleData({ vehicleNumber: "", ownerId: "", modelId: "" });
    setIsVehicleModalOpen(true);
  };

  const handleOpenEditVehicleModal = (vehicle) => {
    setEditingVehicle(vehicle);
    setVehicleData({
      vehicleNumber: vehicle.vehicleNumber || "",
      ownerId: String(vehicle.ownerId || ""),
      modelId: String(vehicle.modelId || ""),
    });
    setIsVehicleModalOpen(true);
  };

  const handleDeleteVehicle = (id) => {
    setConfirmModalState({
      type: "deleteVehicle",
      id,
      title: "Delete Vehicle",
      message: "Are you sure you want to delete this vehicle? This action cannot be undone.",
    });
  };

  const handleConfirmDeleteVehicle = async () => {
    if (!confirmModalState || confirmModalState.type !== "deleteVehicle") return;

    const token = getStoredToken();
    setIsDeletingVehicleId(confirmModalState.id);

    try {
      const response = await fetch(`${API_BASE_URL}/vehicles/${confirmModalState.id}`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result?.error || "Unable to delete vehicle.");
      }

      showToast("Vehicle deleted successfully.", "success");
      await fetchVehicles();
      setConfirmModalState(null);
    } catch (error) {
      showToast(error.message || "Unable to delete vehicle.", "error");
    } finally {
      setIsDeletingVehicleId(null);
    }
  };

  const handleCreateUser = async (event) => {
    const success = await onSubmitCreateUser(event);
    if (success) {
      await fetchUsers();
    }
    return success;
  };

  const handleDeleteUser = (id) => {
    setConfirmModalState({
      type: "deleteUser",
      id,
      title: "Delete User",
      message: "Are you sure you want to delete this user? This action cannot be undone.",
    });
  };

  const handleConfirmDeleteUser = async () => {
    if (!confirmModalState || confirmModalState.type !== "deleteUser") return;

    const token = getStoredToken();
    setIsDeletingUserId(confirmModalState.id);

    try {
      const response = await fetch(`${API_BASE_URL}/users/${confirmModalState.id}`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result?.error || "Unable to delete user.");
      }

      showToast("User deleted successfully.", "success");
      await fetchUsers();
      setConfirmModalState(null);
    } catch (error) {
      showToast(error.message || "Unable to delete user.", "error");
    } finally {
      setIsDeletingUserId(null);
    }
  };

  const handleCreateRole = async (roleName) => {
    const trimmedRoleName = String(roleName || "").trim();
    if (!trimmedRoleName) {
      showToast("Role name is required.", "error");
      return false;
    }

    setIsSavingRole(true);
    const token = getStoredToken();

    try {
      const response = await fetch(`${API_BASE_URL}/roles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ name: trimmedRoleName }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || "Unable to create role.");
      }

      showToast("Role created successfully.", "success");
      await fetchRoles();
      return true;
    } catch (error) {
      showToast(error.message || "Unable to create role.", "error");
      return false;
    } finally {
      setIsSavingRole(false);
    }
  };


  const handleDeleteRole = (id) => {
    setConfirmModalState({
      type: "deleteRole",
      id,
      title: "Delete Role",
      message: "Are you sure you want to delete this role? This action cannot be undone.",
    });
  };

  const handleConfirmDeleteRole = async () => {
    if (!confirmModalState || confirmModalState.type !== "deleteRole") return;

    const token = getStoredToken();
    setIsDeletingRoleId(confirmModalState.id);

    try {
      const response = await fetch(`${API_BASE_URL}/roles/${confirmModalState.id}`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result?.error || "Unable to delete role.");
      }

      showToast("Role deleted successfully.", "success");
      await fetchRoles();
      setConfirmModalState(null);
    } catch (error) {
      showToast(error.message || "Unable to delete role.", "error");
    } finally {
      setIsDeletingRoleId(null);
    }
  };

  const fetchModels = async () => {
    const token = getStoredToken();
    setIsLoadingModels(true);

    try {
      const response = await fetch(`${API_BASE_URL}/models`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });
      const result = await response.json().catch(() => []);

      if (!response.ok) {
        throw new Error(result?.error || "Unable to load models.");
      }

      setModels(Array.isArray(result) ? result : []);
    } catch (error) {
      showToast(error.message || "Unable to load models.", "error");
    } finally {
      setIsLoadingModels(false);
    }
  };

  const openCreateModelModal = () => {
    setEditingModel(null);
    setIsModelModalOpen(true);
  };

  const openEditModelModal = (model) => {
    setEditingModel(model);
    setIsModelModalOpen(true);
  };

  const closeModelModal = () => {
    setIsModelModalOpen(false);
    setEditingModel(null);
  };

  const handleSaveModel = async (modelName, modelId) => {
    const trimmedModelName = String(modelName || "").trim();
    if (!trimmedModelName) {
      showToast("Model name is required.", "error");
      return false;
    }

    const duplicate = models.find(
      (model) =>
        model.name.toLowerCase() === trimmedModelName.toLowerCase() &&
        model.id !== modelId
    );
    if (duplicate) {
      showToast("A model with this name already exists.", "error");
      return false;
    }

    setIsSavingModel(true);
    const token = getStoredToken();

    try {
      const method = modelId ? "PUT" : "POST";
      const endpoint = modelId ? `${API_BASE_URL}/models/${modelId}` : `${API_BASE_URL}/models`;
      const response = await fetch(endpoint, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify({ name: trimmedModelName }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(result?.error || `Unable to ${modelId ? "update" : "create"} model.`);
      }

      showToast(
        modelId ? "Model updated successfully." : "Model created successfully.",
        "success"
      );
      await fetchModels();
      return true;
    } catch (error) {
      showToast(error.message || `Unable to ${modelId ? "update" : "create"} model.`, "error");
      return false;
    } finally {
      setIsSavingModel(false);
    }
  };

  const handleDeleteModel = (id) => {
    setConfirmModalState({
      type: "deleteModel",
      id,
      title: "Delete Model",
      message: "Are you sure you want to delete this model? This action cannot be undone.",
    });
  };

  const handleConfirmDeleteModel = async () => {
    if (!confirmModalState || confirmModalState.type !== "deleteModel") return;

    const token = getStoredToken();
    setIsDeletingModelId(confirmModalState.id);

    try {
      const response = await fetch(`${API_BASE_URL}/models/${confirmModalState.id}`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result?.error || "Unable to delete model.");
      }

      showToast("Model deleted successfully.", "success");
      await fetchModels();
      setConfirmModalState(null);
    } catch (error) {
      showToast(error.message || "Unable to delete model.", "error");
    } finally {
      setIsDeletingModelId(null);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, []);

  useEffect(() => {
    if (isSuperAdmin) {
      fetchRoles();
      fetchUsers();
    } else {
      setRoles([]);
      setUsers([]);
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    if (isSuperAdmin && activeView === "users") {
      fetchUsers();
    }
  }, [isSuperAdmin, activeView, userRoleFilter]);

  useEffect(() => {
    if (isSuperAdmin && activeView === "models") {
      fetchModels();
    }
  }, [isSuperAdmin, activeView]);

  useEffect(() => {
    if (isSuperAdmin && activeView === "vehicles") {
      fetchVehicles();
      fetchModels();
    }
  }, [isSuperAdmin, activeView]);

  useEffect(() => {
    if ((isSuperAdmin || isServiceManager) && activeView === "home") {
      fetchDashboardStats();
    }
  }, [isSuperAdmin, isServiceManager, activeView]);

  useEffect(() => {
    if ((isSuperAdmin || isServiceManager) && activeView === "parts") {
      fetchParts();
    }
  }, [isSuperAdmin, isServiceManager, activeView]);

  useEffect(() => {
    if ((isSuperAdmin || isServiceManager) && activeView === "services") {
      fetchServices();
    }
  }, [isSuperAdmin, isServiceManager, activeView]);

  useEffect(() => {
    if ((isSuperAdmin || isServiceManager) && activeView === "serviceTypes") {
      fetchServiceTypes();
    }
  }, [isSuperAdmin, isServiceManager, activeView]);

  useEffect(() => {
    setActiveView("home");
    setIsCreateUserModalOpen(false);
    setIsVehicleModalOpen(false);
    setUserRoleFilter("ALL");
    setCurrentUsersPage(1);
    setCurrentVehiclesPage(1);
    setOpenedMechanicAssignedJob(null);
  }, [activeRole]);

  useEffect(() => {
    setOpenedMechanicAssignedJob(null);
  }, [mechanicAssignedJobsStatus]);

  useEffect(() => {
    if (!openedMechanicAssignedJob) {
      return;
    }

    const updatedOpenedJob = mechanicAssignedJobs.find(
      (job) => getMechanicJobCardId(job) === getMechanicJobCardId(openedMechanicAssignedJob)
    );

    if (updatedOpenedJob) {
      setOpenedMechanicAssignedJob(updatedOpenedJob);
    }
  }, [mechanicAssignedJobs, openedMechanicAssignedJob]);

  useEffect(() => {
    setIsAddServiceOpen(false);
    setIsAddPartOpen(false);
    setSelectedCatalogServiceId("");
    setSelectedCatalogPartId("");
    setDraftPartQuantity(1);
    setConfirmModalState(null);
  }, [openedMechanicAssignedJob]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const visibleNavigationItems = isSuperAdmin
    ? SUPER_ADMIN_NAVIGATION_ITEMS
    : isServiceIncharge
      ? SERVICE_INCHARGE_NAVIGATION_ITEMS
      : isMechanic
        ? MECHANIC_NAVIGATION_ITEMS
      : isServiceManager
        ? ["Home", "Parts", "Services", "Service Types"]
      : NAVIGATION_ITEMS;
  const filteredUsers =
    userRoleFilter === "ALL"
      ? users
      : users.filter((user) => user.roleName === userRoleFilter);
  const activeRoleFilterLabel =
    ROLE_FILTERS.find((roleFilter) => roleFilter.value === userRoleFilter)?.label || "Show All";
  const usersHeadingSuffix = activeRoleFilterLabel === "Show All" ? "All Users" : activeRoleFilterLabel;
  const totalUsersPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const pageSafeCurrent = Math.min(currentUsersPage, totalUsersPages);
  const currentUsers = filteredUsers.slice(
    (pageSafeCurrent - 1) * usersPerPage,
    pageSafeCurrent * usersPerPage
  );
  const totalVehiclesPages = Math.max(1, Math.ceil(vehicles.length / vehiclesPerPage));
  const safeCurrentVehiclesPage = Math.min(currentVehiclesPage, totalVehiclesPages);
  const currentVehicles = vehicles.slice(
    (safeCurrentVehiclesPage - 1) * vehiclesPerPage,
    safeCurrentVehiclesPage * vehiclesPerPage
  );
  const totalModelsPages = Math.max(1, Math.ceil(models.length / modelsPerPage));
  const safeCurrentModelsPage = Math.min(currentModelsPage, totalModelsPages);
  const currentModels = models.slice(
    (safeCurrentModelsPage - 1) * modelsPerPage,
    safeCurrentModelsPage * modelsPerPage
  );
  const totalPartsPages = Math.max(1, Math.ceil(parts.length / partsPerPage));
  const safeCurrentPartsPage = Math.min(currentPartsPage, totalPartsPages);
  const currentParts = parts.slice(
    (safeCurrentPartsPage - 1) * partsPerPage,
    safeCurrentPartsPage * partsPerPage
  );
  const totalServicesPages = Math.max(1, Math.ceil(services.length / servicesPerPage));
  const safeCurrentServicesPage = Math.min(currentServicesPage, totalServicesPages);
  const currentServices = services.slice(
    (safeCurrentServicesPage - 1) * servicesPerPage,
    safeCurrentServicesPage * servicesPerPage
  );
  const totalServiceTypesPages = Math.max(1, Math.ceil(serviceTypes.length / serviceTypesPerPage));
  const safeCurrentServiceTypesPage = Math.min(currentServiceTypesPage, totalServiceTypesPages);
  const currentServiceTypes = serviceTypes.slice(
    (safeCurrentServiceTypesPage - 1) * serviceTypesPerPage,
    safeCurrentServiceTypesPage * serviceTypesPerPage
  );
  const sortedRoles = [...roles].sort((a, b) => {
    if (a.name === "SUPER_ADMIN") return -1;
    if (b.name === "SUPER_ADMIN") return 1;
    return a.name.localeCompare(b.name);
  });
  const welcomeName = currentUserName || loggedInUserName || "Team Member";
  const formatRoleName = (roleName) => {
    if (!roleName) return "";
    return roleName
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };
  const formatJobCardValue = (value, fallback = "NA") =>
    value === null || value === undefined || value === "" ? fallback : value;
  const getMechanicJobCardId = (jobCard) =>
    jobCard?.id ?? jobCard?.jobCardId ?? jobCard?.jobCardNumber ?? jobCard?.cardId;
  const getMechanicVehicleLabel = (jobCard) =>
    jobCard?.vehicleModel ??
    jobCard?.vehicleNumber ??
    jobCard?.vehicle?.vehicleNumber ??
    "NA";
  const getMechanicServiceName = (jobCard) =>
    jobCard?.serviceName ??
    jobCard?.serviceType?.serviceName ??
    jobCard?.serviceTypeName ??
    jobCard?.serviceType ??
    "NA";
  const getMechanicJobServices = (jobCard) =>
    Array.isArray(jobCard?.jobServices) ? jobCard.jobServices : [];
  const getMechanicJobParts = (jobCard) =>
    Array.isArray(jobCard?.jobParts) ? jobCard.jobParts : [];
  const getMechanicProblems = (jobCard) => {
    const rawProblems = jobCard?.jobProblems ?? jobCard?.problems;
    if (!Array.isArray(rawProblems)) {
      return [];
    }

    return rawProblems
      .map((problem) =>
        typeof problem === "string"
          ? problem
          : problem?.problems ??
            problem?.description ??
            problem?.problemName ??
            problem?.name ??
            ""
      )
      .filter(Boolean);
  };
  const formatMechanicDateTime = (value) => {
    if (!value) {
      return "NA";
    }

    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) {
      return value;
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };
  const formatMechanicAmount = (value) => {
    if (value === null || value === undefined || value === "") {
      return "NA";
    }

    const amount = Number(value);
    if (Number.isNaN(amount)) {
      return value;
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };
  const getMechanicDisplayServicePrice = (service) => {
    if (service?.price !== null && service?.price !== undefined) {
      return service.price;
    }

    const matchedCatalogService = mechanicServicesCatalog.find(
      (catalogService) =>
        String(catalogService?.id) === String(service?.serviceId ?? service?.id) ||
        (catalogService?.serviceName ?? "").trim().toLowerCase() ===
          (service?.serviceName ?? "").trim().toLowerCase()
    );

    return matchedCatalogService?.price ?? null;
  };
  const getMechanicProblemKey = (jobCardId, problem, index) =>
    `${jobCardId}-${problem?.id ?? index}`;
  const isMechanicProblemResolved = (jobCardId, problem, index) =>
    resolvedProblems[getMechanicProblemKey(jobCardId, problem, index)] ??
    Boolean(problem?.resolved);
  const handleToggleResolvedProblem = async (jobCardId, problem, index) => {
    const wasUpdated = await onResolveMechanicProblem?.(problem?.id);
    if (!wasUpdated) {
      return;
    }

    const key = getMechanicProblemKey(jobCardId, problem, index);
    setResolvedProblems((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? Boolean(problem?.resolved)),
    }));
  };
  const openedMechanicJobId = getMechanicJobCardId(openedMechanicAssignedJob);
  const selectedCatalogService = mechanicServicesCatalog.find(
    (service) => String(service?.id) === selectedCatalogServiceId
  );
  const selectedCatalogPart = mechanicPartsCatalog.find(
    (part) => String(part?.id) === selectedCatalogPartId
  );
  const openedJobServices = getMechanicJobServices(openedMechanicAssignedJob);
  const openedJobParts = getMechanicJobParts(openedMechanicAssignedJob).map((part) => {
    const quantity = Number(part?.quantity) || 1;
    const unitPrice =
      Number(part?.price) ||
      (quantity > 0 ? Number(part?.totalPrice || 0) / quantity : 0);

    return {
      ...part,
      quantity,
      unitPrice,
      totalPrice: unitPrice * quantity,
    };
  });
  const isSelectedServiceDuplicate = openedJobServices.some(
    (service) =>
      String(service?.id) === selectedCatalogServiceId ||
      String(service?.serviceId) === selectedCatalogServiceId ||
      (selectedCatalogService &&
        (service?.serviceName ?? "").trim().toLowerCase() ===
          (selectedCatalogService?.serviceName ?? selectedCatalogService?.name ?? "")
            .trim()
            .toLowerCase())
  );
  const isSelectedPartDuplicate = openedJobParts.some(
    (part) =>
      String(part?.id) === selectedCatalogPartId ||
      String(part?.partId) === selectedCatalogPartId ||
      (selectedCatalogPart &&
        (part?.partName ?? "").trim().toLowerCase() ===
          (selectedCatalogPart?.name ?? "").trim().toLowerCase())
  );
  const openConfirmModal = (type) => {
    if (type === "service") {
      if (!openedMechanicJobId || !selectedCatalogService || isSelectedServiceDuplicate) {
        return;
      }

      setConfirmModalState({
        type: "service",
        title: "Confirm Service",
        message: "If this service is added, it cannot be changed. Are you sure?",
      });
      return;
    }

    if (!openedMechanicJobId || !selectedCatalogPart || isSelectedPartDuplicate) {
      return;
    }

    setConfirmModalState({
      type: "part",
      title: "Confirm Part",
      message: "If this part is added, it cannot be changed. Are you sure?",
    });
  };
  const handleConfirmAdd = async () => {
    if (!confirmModalState || !openedMechanicJobId) {
      return;
    }

    if (confirmModalState.type === "service" && selectedCatalogService) {
      const wasAdded = await onAddMechanicService?.(
        openedMechanicJobId,
        selectedCatalogService.id
      );
      if (wasAdded) {
        setSelectedCatalogServiceId("");
        setIsAddServiceOpen(false);
        setConfirmModalState(null);
      }
      return;
    }

    if (confirmModalState.type === "part" && selectedCatalogPart) {
      const safeQuantity = Math.max(
        1,
        Math.min(draftPartQuantity, Number(selectedCatalogPart.stockQuantity) || 1)
      );
      const wasAdded = await onAddMechanicPart?.(
        openedMechanicJobId,
        selectedCatalogPart.id,
        safeQuantity
      );
      if (wasAdded) {
        setSelectedCatalogPartId("");
        setDraftPartQuantity(1);
        setIsAddPartOpen(false);
        setConfirmModalState(null);
      }
    }
  };
  const hasProblems = Array.isArray(openedMechanicAssignedJob?.jobProblems)
    ? openedMechanicAssignedJob.jobProblems.length > 0
    : false;
  const hasUnresolvedProblems = hasProblems
    ? openedMechanicAssignedJob.jobProblems.some((problem, index) =>
        !isMechanicProblemResolved(openedMechanicJobId, problem, index)
      )
    : false;
  const handleCompleteOpenedJob = async () => {
    if (!openedMechanicJobId || hasUnresolvedProblems) {
      return;
    }

    const wasCompleted = await onCompleteMechanicJob?.(openedMechanicJobId);
    if (!wasCompleted) {
      return;
    }

    setOpenedMechanicAssignedJob(null);
    setActiveView("home");
  };

  const handleSidebarNavigation = async (item) => {
    if (!isSuperAdmin && !isServiceIncharge && !isMechanic && !isServiceManager) {
      onCloseSidebar();
      return;
    }

    const map = {
      Home: "home",
      Users: "users",
      Vehicles: "vehicles",
      Roles: "roles",
      Models: "models",
      "Job Card": "jobCards",
      "New Jobs": "newJobs",
      "My Job": "myJob",
      Parts: "parts",
      Services: "services",
      "Service Types": "serviceTypes",
    };
    const nextView = map[item] || "home";
    setActiveView(nextView);

    if (nextView === "users" && isSuperAdmin) {
      await fetchUsers();
    }
    if (nextView === "models" && isSuperAdmin) {
      await fetchModels();
    }
    if (nextView === "parts" && (isSuperAdmin || isServiceManager)) {
      await fetchParts();
    }
    if (nextView === "services" && (isSuperAdmin || isServiceManager)) {
      await fetchServices();
    }
    if (nextView === "serviceTypes" && (isSuperAdmin || isServiceManager)) {
      await fetchServiceTypes();
    }
    if (onSelectView) {
      await onSelectView(nextView);
    }
    onCloseSidebar();
  };

  return (
    <div className="dashboard-layout">
      <aside className={`dashboard-sidebar ${isSidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <span className="sidebar-brand-mark">AS</span>
          <div>
            <p>Automobile Service Center</p>
            <h2>Control Panel</h2>
          </div>
        </div>
        <nav aria-label="Dashboard navigation">
          {visibleNavigationItems.map((item) => (
            <button
              key={item}
              type="button"
              className={`nav-item ${
                (isSuperAdmin || isServiceIncharge || isMechanic || isServiceManager) &&
                item.toLowerCase().replace(" ", "") === activeView.toLowerCase()
                  ? "active"
                  : ""
              }`}
              onClick={() => handleSidebarNavigation(item)}
            >
              {item}
              {item === "New Jobs" && totalNewMechanicJobs > 0 && (
                <span className="nav-item-badge" aria-label={`${totalNewMechanicJobs} new jobs`}>
                  {totalNewMechanicJobs}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-support">
          <p>Operations are synced for your team workspace.</p>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <button
            type="button"
            className="menu-btn"
            onClick={onToggleSidebar}
            aria-label="Toggle navigation menu"
          >
            <span />
            <span />
            <span />
          </button>
          <div className="dashboard-header-copy">
            {isSuperAdmin ? (
              <>
                <p className="role-tag">Super admin dashboard</p>
                <h1>Welcome, {welcomeName}</h1>
              </>
            ) : (
              <>
                <p className="role-tag">{activeRoleLabel} dashboard</p>
                <h1>Welcome, {welcomeName}</h1>
              </>
            )}
          </div>
          <div className="header-actions">
            <div className="profile-menu-wrap" ref={profileMenuRef}>
              <button
                type="button"
                className="profile-btn"
                aria-label="Open profile menu"
                aria-expanded={isProfileMenuOpen}
                onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              >
                <span className="profile-avatar" aria-hidden="true">
                  {getAvatarLetter()}
                </span>
              </button>
              {isProfileMenuOpen ? (
                <div className="profile-dropdown">
                  <button type="button" className="logout-btn" onClick={onLogout}>
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="dashboard-home">
          {activeView === "serviceTypes" ? (
            <section className="users-panel">
              <div className="users-panel-top">
                <div>
                  <span className="section-badge">Catalog</span>
                  <h3>Workshop Service Types</h3>
                </div>
                <button
                  type="button"
                  className="create-btn users-create-btn"
                  onClick={() => {
                    setEditingServiceType(null);
                    setIsServiceTypeModalOpen(true);
                  }}
                >
                  <span aria-hidden="true">+</span> Add Service Type
                </button>
              </div>

              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Service Type Name</th>
                      <th>Description</th>
                      <th>Price (INR)</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingServiceTypes ? (
                      <tr>
                        <td colSpan={4} className="users-empty">
                          Loading service types...
                        </td>
                      </tr>
                    ) : currentServiceTypes.length > 0 ? (
                      currentServiceTypes.map((type) => (
                        <tr key={type.id}>
                          <td>{type.name}</td>
                          <td>{type.description || "No description"}</td>
                          <td>
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                            }).format(type.price)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => {
                                setEditingServiceType(type);
                                setIsServiceTypeModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="users-empty">
                          No service types found in the catalog.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalServiceTypesPages > 1 && (
                <div className="users-pagination">
                  <button
                    type="button"
                    disabled={currentServiceTypesPage === 1}
                    onClick={() => setCurrentServiceTypesPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </button>
                  <span>
                    Page {safeCurrentServiceTypesPage} of {totalServiceTypesPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentServiceTypesPage === totalServiceTypesPages}
                    onClick={() => setCurrentServiceTypesPage((prev) => Math.min(totalServiceTypesPages, prev + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </section>
          ) : activeView === "services" ? (
            <section className="users-panel">
              <div className="users-panel-top">
                <div>
                  <span className="section-badge">Catalog</span>
                  <h3>Workshop Services</h3>
                </div>
                <button
                  type="button"
                  className="create-btn users-create-btn"
                  onClick={() => {
                    setEditingService(null);
                    setIsServiceModalOpen(true);
                  }}
                >
                  <span aria-hidden="true">+</span> Add Service
                </button>
              </div>

              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Service Name</th>
                      <th>Price (INR)</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingServices ? (
                      <tr>
                        <td colSpan={3} className="users-empty">
                          Loading services...
                        </td>
                      </tr>
                    ) : currentServices.length > 0 ? (
                      currentServices.map((service) => (
                        <tr key={service.id}>
                          <td>{service.serviceName}</td>
                          <td>
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                            }).format(service.price)}
                          </td>
                          <td>
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => {
                                setEditingService(service);
                                setIsServiceModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="users-empty">
                          No services found in the catalog.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalServicesPages > 1 && (
                <div className="users-pagination">
                  <button
                    type="button"
                    disabled={currentServicesPage === 1}
                    onClick={() => setCurrentServicesPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </button>
                  <span>
                    Page {safeCurrentServicesPage} of {totalServicesPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentServicesPage === totalServicesPages}
                    onClick={() => setCurrentServicesPage((prev) => Math.min(totalServicesPages, prev + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </section>
          ) : activeView === "parts" ? (
            <section className="users-panel">
              <div className="users-panel-top">
                <div>
                  <span className="section-badge">Inventory</span>
                  <h3>Spare Parts Catalog</h3>
                </div>
                <button
                  type="button"
                  className="create-btn users-create-btn"
                  onClick={() => {
                    setEditingPart(null);
                    setIsPartModalOpen(true);
                  }}
                >
                  <span aria-hidden="true">+</span> Add Part
                </button>
              </div>

              <div className="users-table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>Part Name</th>
                      <th>Price (INR)</th>
                      <th>Stock Quantity</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingParts ? (
                      <tr>
                        <td colSpan={4} className="users-empty">
                          Loading parts...
                        </td>
                      </tr>
                    ) : currentParts.length > 0 ? (
                      currentParts.map((part) => (
                        <tr key={part.id}>
                          <td>{part.name}</td>
                          <td>
                            {new Intl.NumberFormat("en-IN", {
                              style: "currency",
                              currency: "INR",
                            }).format(part.price)}
                          </td>
                          <td>{part.stockQuantity}</td>
                          <td>
                            <button
                              type="button"
                              className="secondary-btn"
                              onClick={() => {
                                setEditingPart(part);
                                setIsPartModalOpen(true);
                              }}
                            >
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="users-empty">
                          No parts found in the catalog.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {totalPartsPages > 1 && (
                <div className="users-pagination">
                  <button
                    type="button"
                    disabled={currentPartsPage === 1}
                    onClick={() => setCurrentPartsPage((prev) => Math.max(1, prev - 1))}
                  >
                    Previous
                  </button>
                  <span>
                    Page {safeCurrentPartsPage} of {totalPartsPages}
                  </span>
                  <button
                    type="button"
                    disabled={currentPartsPage === totalPartsPages}
                    onClick={() => setCurrentPartsPage((prev) => Math.min(totalPartsPages, prev + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </section>
          ) : isSuperAdmin ? (
            <>
              {activeView === "home" ? (
                <section className="dashboard-overview">
                  <div className="overview-hero">
                    <div>
                      <span className="section-badge">Overview</span>
                      <h3>Workshop operations at a glance</h3>
                      <p>
                        Track vehicles, staff, and service movement from a cleaner control center.
                      </p>
                    </div>
                    <div className="overview-hero-accent" aria-hidden="true" />
                  </div>

                  <div className="metrics-grid">
                    {isLoadingDashboardStats ? (
                      <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Loading stats...</p>
                    ) : dashboardStats ? (
                      <>
                        <article className="metric-card">
                          <span>Total vehicles</span>
                          <strong>{dashboardStats.totalVehicles}</strong>
                          <p>Registered in system</p>
                        </article>
                        <article className="metric-card">
                          <span>Total users</span>
                          <strong>{dashboardStats.totalUsers}</strong>
                          <p>Across all roles</p>
                        </article>
                        <article className="metric-card">
                          <span>Mechanics</span>
                          <strong>{dashboardStats.totalMechanics}</strong>
                          <p>Active technicians</p>
                        </article>
                        <article className="metric-card">
                          <span>Service managers</span>
                          <strong>{dashboardStats.totalServiceManager}</strong>
                          <p>Management staff</p>
                        </article>
                        <article className="metric-card">
                          <span>Service incharge</span>
                          <strong>{dashboardStats.totalServiceIncharge}</strong>
                          <p>Coordination staff</p>
                        </article>
                        <article className="metric-card">
                          <span>Customers</span>
                          <strong>{dashboardStats.totalCustomers}</strong>
                          <p>Registered customers</p>
                        </article>
                      </>
                    ) : (
                      <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Unable to load stats</p>
                    )}
                  </div>

                  <div className="overview-panels">
                    <section className="overview-panel spotlight-panel">
                      <span className="section-badge">Performance</span>
                      <h4>Service floor status</h4>
                      <p>Current service operations and vehicle readiness tracking.</p>
                      {dashboardStats ? (
                        <div className="spotlight-stats">
                          <div>
                            <strong>{dashboardStats.vehiclesInProgress}</strong>
                            <span>Vehicles in progress</span>
                          </div>
                          <div>
                            <strong>{dashboardStats.vehiclesReadyForDelivery}</strong>
                            <span>Ready for delivery</span>
                          </div>
                        </div>
                      ) : (
                        <p style={{ marginTop: "10px" }}>Loading...</p>
                      )}
                    </section>
                  </div>
                </section>
              ) : activeView === "users" ? (
                <section className="users-panel">
                  <div className="users-panel-top">
                    <div>
                      <span className="section-badge">Team</span>
                      <h3>Users - {usersHeadingSuffix}</h3>
                    </div>
                    <button
                      type="button"
                      className="create-btn users-create-btn"
                      onClick={() => setIsCreateUserModalOpen(true)}
                    >
                      <span aria-hidden="true">+</span> Create User
                    </button>
                  </div>

                  <div className="users-controls">
                    <label htmlFor="roleFilter">Show</label>
                    <select
                      id="roleFilter"
                      value={userRoleFilter}
                      onChange={(event) => {
                        setUserRoleFilter(event.target.value);
                        setCurrentUsersPage(1);
                      }}
                    >
                      {ROLE_FILTERS.map((roleFilter) => (
                        <option key={roleFilter.value} value={roleFilter.value}>
                          {roleFilter.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Phone</th>
                          <th>Role</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingUsers ? (
                          <tr>
                            <td colSpan={5} className="users-empty">
                              Loading users...
                            </td>
                          </tr>
                        ) : currentUsers.length > 0 ? (
                          currentUsers.map((user) => (
                            <tr key={user.id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>{user.phone}</td>
                              <td>{formatRoleName(user.roleName)}</td>
                              <td>
                                {user.roleName !== "SUPER_ADMIN" && (
                                  <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => handleDeleteUser(user.id)}
                                    disabled={isDeletingUserId === user.id}
                                  >
                                    {isDeletingUserId === user.id ? "Deleting..." : "Delete"}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={5} className="users-empty">
                              No users found for this filter.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="pagination">
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() => setCurrentUsersPage((prev) => Math.max(1, prev - 1))}
                      disabled={pageSafeCurrent === 1}
                    >
                      Previous
                    </button>
                    <span>
                      Page {pageSafeCurrent} of {totalUsersPages}
                    </span>
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() => setCurrentUsersPage((prev) => Math.min(totalUsersPages, prev + 1))}
                      disabled={pageSafeCurrent === totalUsersPages}
                    >
                      Next
                    </button>
                  </div>
                </section>
              ) : activeView === "roles" ? (
                        <section className="roles-panel">
                  <div className="users-panel-top">
                    <div>
                      <span className="section-badge">Roles</span>
                      <h3>All Roles</h3>
                    </div>
                    <button
                      type="button"
                      className="create-btn users-create-btn"
                      onClick={() => setIsRoleModalOpen(true)}
                    >
                      <span aria-hidden="true">+</span> Create Role
                    </button>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingRoles ? (
                          <tr>
                            <td colSpan={2} className="users-empty">
                              Loading roles...
                            </td>
                          </tr>
                        ) : sortedRoles.length > 0 ? (
                          sortedRoles.map((role) => (
                            <tr key={role.id}>
                              <td>{formatRoleName(role.name)}</td>
                              <td>
                                {role.name !== "SUPER_ADMIN" && (
                                  <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => handleDeleteRole(role.id)}
                                    disabled={isDeletingRoleId === role.id}
                                  >
                                    {isDeletingRoleId === role.id ? "Deleting..." : "Delete"}
                                  </button>
                                )}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={2} className="users-empty">
                              No roles found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : activeView === "vehicles" ? (
                <section className="vehicles-panel">
                  <div className="vehicles-panel-top">
                    <div>
                      <span className="section-badge">Vehicles</span>
                      <h3>All Vehicles</h3>
                    </div>
                    <button
                      type="button"
                      className="create-btn users-create-btn"
                      onClick={handleOpenCreateVehicleModal}
                    >
                      <span aria-hidden="true">+</span> Register Vehicle
                    </button>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Vehicle Number</th>
                          <th>Owner</th>
                          <th>Model</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingVehicles ? (
                          <tr>
                            <td colSpan={4} className="users-empty">
                              Loading vehicles...
                            </td>
                          </tr>
                        ) : currentVehicles.length > 0 ? (
                          currentVehicles.map((vehicle) => (
                            <tr key={vehicle.id}>
                              <td>{vehicle.vehicleNumber}</td>
                              <td>{vehicle.ownerName || vehicle.ownerId}</td>
                              <td>{vehicle.modelName || vehicle.modelId}</td>
                              <td>
                                <button
                                  type="button"
                                  className="secondary-btn"
                                  onClick={() => handleOpenEditVehicleModal(vehicle)}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  className="cancel-btn"
                                  onClick={() => handleDeleteVehicle(vehicle.id)}
                                  disabled={isDeletingVehicleId === vehicle.id}
                                >
                                  {isDeletingVehicleId === vehicle.id ? "Deleting..." : "Delete"}
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="users-empty">
                              No vehicles available right now.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="pagination">
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() => setCurrentVehiclesPage((prev) => Math.max(1, prev - 1))}
                      disabled={safeCurrentVehiclesPage === 1}
                    >
                      Previous
                    </button>
                    <span>
                      Page {safeCurrentVehiclesPage} of {totalVehiclesPages}
                    </span>
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() =>
                        setCurrentVehiclesPage((prev) => Math.min(totalVehiclesPages, prev + 1))
                      }
                      disabled={safeCurrentVehiclesPage === totalVehiclesPages}
                    >
                      Next
                    </button>
                  </div>
                </section>
              ) : activeView === "models" ? (
                <section className="models-panel">
                  <div className="users-panel-top">
                    <div>
                      <span className="section-badge">Catalog</span>
                      <h3>All Models</h3>
                    </div>
                    <button
                      type="button"
                      className="create-btn users-create-btn"
                      onClick={openCreateModelModal}
                    >
                      <span aria-hidden="true">+</span> Create Model
                    </button>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Model Name</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingModels ? (
                          <tr>
                            <td colSpan={2} className="users-empty">
                              Loading models...
                            </td>
                          </tr>
                        ) : currentModels.length > 0 ? (
                          currentModels.map((model) => (
                            <tr key={model.id}>
                              <td>{model.name}</td>
                              <td>
                                <div className="action-button-group">
                                  <button
                                    type="button"
                                    className="secondary-btn"
                                    onClick={() => openEditModelModal(model)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="cancel-btn"
                                    onClick={() => handleDeleteModel(model.id)}
                                    disabled={
                                      isDeletingModelId === model.id || model.hasAssociatedVehicles
                                    }
                                    title={
                                      model.hasAssociatedVehicles
                                        ? "Cannot delete model while it is assigned to vehicles"
                                        : "Delete model"
                                    }
                                  >
                                    {isDeletingModelId === model.id ? "Deleting..." : "Delete"}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={2} className="users-empty">
                              No models found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="pagination">
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() => setCurrentModelsPage((prev) => Math.max(1, prev - 1))}
                      disabled={safeCurrentModelsPage === 1}
                    >
                      Previous
                    </button>
                    <span>
                      Page {safeCurrentModelsPage} of {totalModelsPages}
                    </span>
                    <button
                      type="button"
                      className="page-btn"
                      onClick={() => setCurrentModelsPage((prev) => Math.min(totalModelsPages, prev + 1))}
                      disabled={safeCurrentModelsPage === totalModelsPages}
                    >
                      Next
                    </button>
                  </div>
                </section>
              ) : (
                <section>
                  <span className="section-badge">Overview</span>
                  <h3>Home Page</h3>
                  <p>Welcome, {activeRoleLabel}. This is your dedicated homepage and dashboard space.</p>
                </section>
              )}
            </>
          ) : isServiceIncharge ? (
            <>
              {activeView === "jobCards" ? (
                <section className="job-cards-panel">
                  <div className="job-cards-panel-top">
                    <div>
                      <span className="section-badge">Operations</span>
                      <h3>Job Cards</h3>
                      <p>Track current workshop cards and create new ones when vehicles arrive.</p>
                    </div>
                    <button type="button" className="create-btn users-create-btn" onClick={onOpenJobCardModal}>
                      <span aria-hidden="true">+</span> Create Job Card
                    </button>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Job Card Number</th>
                          <th>Vehicle Number</th>
                          <th>Customer</th>
                          <th>Service Type</th>
                          <th>Price</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingInchargeJobCards ? (
                          <tr>
                            <td colSpan={6} className="users-empty">
                              Loading job cards...
                            </td>
                          </tr>
                        ) : inchargeJobCards.length > 0 ? (
                          inchargeJobCards.map((jobCard) => (
                            <tr key={jobCard.id}>
                              <td>{formatJobCardValue(jobCard.jobCardNumber)}</td>
                              <td>{formatJobCardValue(jobCard.vehicleNumber)}</td>
                              <td>{formatJobCardValue(jobCard.customerName)}</td>
                              <td>{formatJobCardValue(jobCard.serviceType)}</td>
                              <td>{formatJobCardValue(jobCard.price, "null")}</td>
                              <td>
                                <span className={`status-pill ${String(jobCard.status || "").toLowerCase().replace("_", "-")}`}>
                                  {String(formatJobCardValue(jobCard.status)).replace("_", " ")}
                                </span>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={6} className="users-empty">
                              No job cards found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : (
                <section className="dashboard-overview">
                  <div className="overview-hero">
                    <div>
                      <span className="section-badge">{activeRoleLabel}</span>
                      <h3>Your workspace is ready</h3>
                      <p>Review your day, track pending tasks, and keep service work moving smoothly.</p>
                    </div>
                    <div className="overview-hero-accent" aria-hidden="true" />
                  </div>
                  <div className="metrics-grid">
                    <article className="metric-card">
                      <span>Total job cards created</span>
                      <strong>{totalServiceInchargeCreatedJobCards}</strong>
                      <p>Created by you</p>
                    </article>
                    <article className="metric-card">
                      <span>Completed job cards</span>
                      <strong>{totalServiceInchargeCompletedJobCards}</strong>
                      <p>Marked complete</p>
                    </article>
                    <article className="metric-card">
                      <span>In progress job cards</span>
                      <strong>{totalServiceInchargeInProgressJobCards}</strong>
                      <p>Currently in progress</p>
                    </article>
                  </div>
                </section>
              )}
            </>
          ) : isMechanic ? (
            <>
              {activeView === "newJobs" ? (
                <section className="job-cards-panel">
                  <div className="job-cards-panel-top">
                    <div>
                      <span className="section-badge">Mechanic Desk</span>
                      <h3>New Jobs</h3>
                      <p>Review available job cards, inspect service details, and start work with an estimated finish time.</p>
                    </div>
                  </div>

                  <div className="users-table-wrap mechanic-job-cards-table-wrap">
                    <table className="users-table mechanic-job-cards-table">
                      <thead>
                        <tr>
                          <th>Job Card Number</th>
                          <th>Vehicle Model</th>
                          <th>Service Name</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {isLoadingMechanicJobCards ? (
                          <tr>
                            <td colSpan={4} className="users-empty">
                              Loading job cards...
                            </td>
                          </tr>
                        ) : mechanicJobCards.length > 0 ? (
                          mechanicJobCards.flatMap((jobCard) => {
                            const jobCardId = getMechanicJobCardId(jobCard);
                            const isExpanded = expandedMechanicJobCardId === jobCardId;
                            const problems = getMechanicProblems(jobCard);

                            return [
                              <tr key={`${jobCardId}-row`}>
                                <td>{formatJobCardValue(jobCard?.jobCardNumber ?? jobCardId)}</td>
                                <td>{getMechanicVehicleLabel(jobCard)}</td>
                                <td>{getMechanicServiceName(jobCard)}</td>
                                <td>
                                  <button
                                    type="button"
                                    className="page-btn mechanic-job-card-toggle"
                                    onClick={() => onToggleMechanicJobCard(jobCardId)}
                                  >
                                    {isExpanded ? "Hide problems" : "See problems"}
                                  </button>
                                </td>
                              </tr>,
                              ...(isExpanded
                                ? [
                                    <tr key={`${jobCardId}-details`} className="mechanic-job-card-details-row">
                                      <td colSpan={4}>
                                        <div className="mechanic-job-card-details">
                                          {problems.length > 0 ? (
                                            <div className="mechanic-job-card-problems">
                                              <span className="mechanic-job-card-label">Problems</span>
                                              <ul>
                                                {problems.map((problem, index) => (
                                                  <li key={`${jobCardId}-problem-${index}`}>{problem}</li>
                                                ))}
                                              </ul>
                                            </div>
                                          ) : (
                                            <div className="mechanic-job-card-problems">
                                              <span className="mechanic-job-card-label">Problems</span>
                                              <p>No problems reported for this job card.</p>
                                            </div>
                                          )}

                                          <div className="mechanic-job-card-actions">
                                            <button
                                              type="button"
                                              className="create-btn"
                                              onClick={() => onOpenStartJobModal(jobCard)}
                                            >
                                              Start Job
                                            </button>
                                          </div>
                                        </div>
                                      </td>
                                    </tr>,
                                  ]
                                : []),
                            ];
                          })
                        ) : (
                          <tr>
                            <td colSpan={4} className="users-empty">
                              No new vehicle for service right now.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              ) : activeView === "myJob" ? (
                <section className="job-cards-panel">
                  {openedMechanicAssignedJob ? (
                    <div className="mechanic-job-workspace">
                      <div className="job-cards-panel-top">
                        <div>
                          <span className="section-badge">Mechanic Desk</span>
                          <h3>Open Job</h3>
                          <p>Manage services, parts, and problem resolution for the selected job card.</p>
                        </div>
                        <button
                          type="button"
                          className="page-btn"
                          onClick={() => setOpenedMechanicAssignedJob(null)}
                        >
                          Back to My Jobs
                        </button>
                      </div>

                      <div className="mechanic-job-workspace-summary">
                        <div>
                          <span className="mechanic-job-card-label">Job Card Number</span>
                          <p>{formatJobCardValue(openedMechanicAssignedJob?.jobCardNumber)}</p>
                        </div>
                        <div>
                          <span className="mechanic-job-card-label">Vehicle Model</span>
                          <p>{getMechanicVehicleLabel(openedMechanicAssignedJob)}</p>
                        </div>
                        <div>
                          <span className="mechanic-job-card-label">Estimated Completion Time</span>
                          <p>{formatMechanicDateTime(openedMechanicAssignedJob?.estimatedCompletionTime)}</p>
                        </div>
                        <div>
                          <span className="mechanic-job-card-label">Service Name</span>
                          <p>{getMechanicServiceName(openedMechanicAssignedJob)}</p>
                        </div>
                        <div>
                          <span className="mechanic-job-card-label">Current Total Amount</span>
                          <p>{formatMechanicAmount(openedMechanicAssignedJob?.currentTotalAmount)}</p>
                        </div>
                      </div>

                      <div className="mechanic-job-workspace-columns">
                        <div className="mechanic-assigned-job-column">
                          <div className="mechanic-assigned-job-column-top">
                            <span className="mechanic-job-card-label">Services</span>
                            <button
                              type="button"
                              className="page-btn"
                              onClick={() => setIsAddServiceOpen((prev) => !prev)}
                            >
                              Add Service
                            </button>
                          </div>
                          {isAddServiceOpen ? (
                            <div className="mechanic-add-card">
                              <label className="mechanic-picker-field">
                                <span>Select Service</span>
                                <select
                                  value={selectedCatalogServiceId}
                                  onChange={(event) => setSelectedCatalogServiceId(event.target.value)}
                                  disabled={isLoadingMechanicCatalogs}
                                >
                                  <option value="">Choose a service</option>
                                  {mechanicServicesCatalog.map((service) => (
                                    <option key={service.id} value={service.id}>
                                      {service.serviceName} - {formatMechanicAmount(service.price)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <div className="mechanic-add-meta">
                                <span>
                                  Price: {formatMechanicAmount(selectedCatalogService?.price)}
                                </span>
                              </div>
                              <div className="mechanic-add-actions">
                                <button
                                  type="button"
                                  className="page-btn"
                                  onClick={() => {
                                    setIsAddServiceOpen(false);
                                    setSelectedCatalogServiceId("");
                                  }}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="create-btn"
                                  onClick={() => openConfirmModal("service")}
                                  disabled={
                                    !selectedCatalogService ||
                                    isSelectedServiceDuplicate ||
                                    isAddingMechanicService
                                  }
                                >
                                  {isAddingMechanicService ? "Adding..." : "Add"}
                                </button>
                              </div>
                              {isSelectedServiceDuplicate ? (
                                <p className="mechanic-inline-note">
                                  This service is already added to the job.
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                          {openedJobServices.length > 0 ? (
                            <div className="mechanic-service-list">
                              {openedJobServices.map((service, index) => (
                                <div
                                  key={service?.id ?? `${getMechanicJobCardId(openedMechanicAssignedJob)}-service-${index}`}
                                  className="mechanic-service-item"
                                >
                                  <div>
                                    <p>{service?.serviceName ?? `Service ${index + 1}`}</p>
                                    {getMechanicDisplayServicePrice(service) ? (
                                      <span>
                                        {formatMechanicAmount(getMechanicDisplayServicePrice(service))}
                                      </span>
                                    ) : null}
                                  </div>
                                  <span
                                    className="status-pill completed"
                                  >
                                    Completed
                                  </span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p>No services added yet.</p>
                          )}
                        </div>

                        <div className="mechanic-assigned-job-column">
                          <div className="mechanic-assigned-job-column-top">
                            <span className="mechanic-job-card-label">Parts</span>
                            <button
                              type="button"
                              className="page-btn"
                              onClick={() => setIsAddPartOpen((prev) => !prev)}
                            >
                              Add Parts
                            </button>
                          </div>
                          {isAddPartOpen ? (
                            <div className="mechanic-add-card">
                              <label className="mechanic-picker-field">
                                <span>Select Part</span>
                                <select
                                  value={selectedCatalogPartId}
                                  onChange={(event) => {
                                    setSelectedCatalogPartId(event.target.value);
                                    setDraftPartQuantity(1);
                                  }}
                                  disabled={isLoadingMechanicCatalogs}
                                >
                                  <option value="">Choose a part</option>
                                  {mechanicPartsCatalog.map((part) => (
                                    <option key={part.id} value={part.id}>
                                      {part.name} - {formatMechanicAmount(part.price)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                              <div className="mechanic-add-meta">
                                <span>
                                  Available Qty: {formatJobCardValue(selectedCatalogPart?.stockQuantity)}
                                </span>
                                <span>
                                  Unit Price: {formatMechanicAmount(selectedCatalogPart?.price)}
                                </span>
                                <span>
                                  Total: {formatMechanicAmount(
                                    selectedCatalogPart
                                      ? Number(selectedCatalogPart.price || 0) * draftPartQuantity
                                      : null
                                  )}
                                </span>
                              </div>
                              <div className="mechanic-qty-stepper">
                                <button
                                  type="button"
                                  className="page-btn"
                                  onClick={() =>
                                    setDraftPartQuantity((prev) => Math.max(1, prev - 1))
                                  }
                                  disabled={!selectedCatalogPart || draftPartQuantity <= 1}
                                >
                                  -
                                </button>
                                <span>{draftPartQuantity}</span>
                                <button
                                  type="button"
                                  className="page-btn"
                                  onClick={() =>
                                    setDraftPartQuantity((prev) =>
                                      Math.min(
                                        Number(selectedCatalogPart?.stockQuantity) || 1,
                                        prev + 1
                                      )
                                    )
                                  }
                                  disabled={
                                    !selectedCatalogPart ||
                                    draftPartQuantity >= Number(selectedCatalogPart?.stockQuantity || 1)
                                  }
                                >
                                  +
                                </button>
                              </div>
                              <div className="mechanic-add-actions">
                                <button
                                  type="button"
                                  className="page-btn"
                                  onClick={() => {
                                    setIsAddPartOpen(false);
                                    setSelectedCatalogPartId("");
                                    setDraftPartQuantity(1);
                                  }}
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="create-btn"
                                  onClick={() => openConfirmModal("part")}
                                  disabled={
                                    !selectedCatalogPart ||
                                    isSelectedPartDuplicate ||
                                    isAddingMechanicPart
                                  }
                                >
                                  {isAddingMechanicPart ? "Adding..." : "Add"}
                                </button>
                              </div>
                              {isSelectedPartDuplicate ? (
                                <p className="mechanic-inline-note">
                                  This part is already added to the job.
                                </p>
                              ) : null}
                            </div>
                          ) : null}
                          {openedJobParts.length > 0 ? (
                            <div className="mechanic-parts-list">
                              {openedJobParts.map((part, index) => (
                                <div
                                  key={part?.id ?? `${getMechanicJobCardId(openedMechanicAssignedJob)}-part-${index}`}
                                  className="mechanic-part-item"
                                >
                                  <div>
                                    <p>{part?.partName ?? `Part ${index + 1}`}</p>
                                    <span>
                                      Qty: {formatJobCardValue(part?.quantity, "NA")}
                                    </span>
                                    {part?.unitPrice ? (
                                      <span>
                                        Unit Price: {formatMechanicAmount(part.unitPrice)}
                                      </span>
                                    ) : null}
                                  </div>
                                  <div className="mechanic-part-controls">
                                    <strong>{formatMechanicAmount(part?.totalPrice)}</strong>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p>No parts added yet.</p>
                          )}
                        </div>

                        <div className="mechanic-assigned-job-column">
                          <div className="mechanic-assigned-job-column-top">
                            <span className="mechanic-job-card-label">Problems</span>
                          </div>
                          {Array.isArray(openedMechanicAssignedJob?.jobProblems) &&
                          openedMechanicAssignedJob.jobProblems.length > 0 ? (
                            <div className="mechanic-problem-list">
                              {openedMechanicAssignedJob.jobProblems.map((problem, index) => {
                                const jobCardId = getMechanicJobCardId(openedMechanicAssignedJob);
                                const resolved = isMechanicProblemResolved(
                                  jobCardId,
                                  problem,
                                  index
                                );

                                return (
                                  <div
                                    key={getMechanicProblemKey(jobCardId, problem, index)}
                                    className="mechanic-problem-item"
                                  >
                                    <div>
                                      <p>{problem?.problems ?? problem?.description ?? `Problem ${index + 1}`}</p>
                                    </div>
                                    <button
                                      type="button"
                                      className={`mechanic-problem-toggle ${resolved ? "resolved" : ""}`}
                                      onClick={() =>
                                        handleToggleResolvedProblem(
                                          jobCardId,
                                          problem,
                                          index
                                        )
                                      }
                                      disabled={isUpdatingMechanicProblem}
                                    >
                                      {resolved ? "Resolved" : "Not Resolved"}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p>No problems reported for this job.</p>
                          )}
                        </div>
                      </div>

                      <div className="mechanic-job-workspace-footer">
                        <button
                          type="button"
                          className="create-btn"
                          onClick={handleCompleteOpenedJob}
                          disabled={hasUnresolvedProblems || isCompletingMechanicJob}
                        >
                          {isCompletingMechanicJob ? "Completing..." : "Complete Job"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="job-cards-panel-top">
                        <div>
                          <span className="section-badge">Mechanic Desk</span>
                          <h3>My Job</h3>
                          <p>Track pending and completed jobs from your work queue.</p>
                        </div>
                      </div>

                      <div className="mechanic-job-status-bar" role="tablist" aria-label="Filter mechanic jobs">
                        {MECHANIC_MY_JOB_FILTERS.map((filterOption) => (
                          <button
                            key={filterOption.value}
                            type="button"
                            className={`mechanic-job-status-chip ${
                              mechanicAssignedJobsStatus === filterOption.value ? "active" : ""
                            }`}
                            onClick={() => onChangeMechanicAssignedJobsStatus?.(filterOption.value)}
                          >
                            {filterOption.label}
                          </button>
                        ))}
                      </div>

                      <div className="users-table-wrap mechanic-job-cards-table-wrap">
                        <table className="users-table mechanic-job-cards-table">
                          <thead>
                            <tr>
                              <th>Job Card Number</th>
                              <th>Vehicle Model</th>
                              <th>Total Amount</th>
                              <th>Estimated Completion</th>
                              <th>Status</th>
                              <th>Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {isLoadingMechanicAssignedJobs ? (
                              <tr>
                                <td colSpan={6} className="users-empty">
                                  Loading assigned jobs...
                                </td>
                              </tr>
                            ) : mechanicAssignedJobs.length > 0 ? (
                              mechanicAssignedJobs.map((job) => {
                                const jobCardId = getMechanicJobCardId(job);
                                const canOpenJob = job?.status === "IN_PROGRESS";

                                return (
                                  <tr key={`${jobCardId}-row`}>
                                    <td>{formatJobCardValue(job?.jobCardNumber ?? jobCardId)}</td>
                                    <td>{getMechanicVehicleLabel(job)}</td>
                                    <td>{formatMechanicAmount(job?.currentTotalAmount)}</td>
                                    <td>{formatMechanicDateTime(job?.estimatedCompletionTime)}</td>
                                    <td>
                                      <span className={`status-pill ${String(job?.status || "").toLowerCase().replace("_", "-")}`}>
                                        {String(formatJobCardValue(job?.status, "NA")).replaceAll("_", " ")}
                                      </span>
                                    </td>
                                    <td>
                                      {canOpenJob ? (
                                        <button
                                          type="button"
                                          className="page-btn mechanic-job-card-toggle"
                                          onClick={() => setOpenedMechanicAssignedJob(job)}
                                        >
                                          Open Job
                                        </button>
                                      ) : (
                                        <span className="mechanic-job-action-muted">No action</span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })
                            ) : (
                              <tr>
                                <td colSpan={6} className="users-empty">
                                  No assigned jobs found for this status.
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </section>
              ) : (
                <section className="dashboard-overview">
                  <div className="overview-hero">
                    <div>
                      <span className="section-badge">{activeRoleLabel}</span>
                      <h3>Your workspace is ready</h3>
                      <p>Open new jobs to start work or check my job to review pending and completed items.</p>
                    </div>
                    <div className="overview-hero-accent" aria-hidden="true" />
                  </div>
                  <div className="metrics-grid">
                    <article className="metric-card">
                      <span>Services completed by me</span>
                      <strong>{totalCompletedMechanicServices}</strong>
                      <p>Completed jobs</p>
                    </article>
                    <article className="metric-card">
                      <span>New jobs created</span>
                      <strong>{totalNewMechanicJobs}</strong>
                      <p>Fresh jobs</p>
                    </article>
                  </div>
                </section>
              )}
            </>
          ) : isServiceManager ? (
            <section className="dashboard-overview">
              <div className="overview-hero">
                <div>
                  <span className="section-badge">{activeRoleLabel}</span>
                  <h3>Welcome to your workspace, {welcomeName}</h3>
                  <p>Review your day, track pending tasks, and keep service work moving smoothly.</p>
                </div>
                <div className="overview-hero-accent" aria-hidden="true" />
              </div>
              <div className="metrics-grid">
                {isLoadingDashboardStats ? (
                  <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Loading stats...</p>
                ) : dashboardStats ? (
                  <>
                    <article className="metric-card">
                      <span>Total Service Incharges</span>
                      <strong>{dashboardStats.totalServiceIncharge}</strong>
                      <p>Coordination staff</p>
                    </article>
                    <article className="metric-card">
                      <span>Total Mechanics</span>
                      <strong>{dashboardStats.totalMechanics}</strong>
                      <p>Active technicians</p>
                    </article>
                    <article className="metric-card">
                      <span>Vehicles with Job Cards</span>
                      <strong>{dashboardStats.totalVehiclesWithJobCard}</strong>
                      <p>Registered job cards</p>
                    </article>
                    <article className="metric-card">
                      <span>Services in Progress</span>
                      <strong>{dashboardStats.vehiclesInProgress}</strong>
                      <p>Active service sessions</p>
                    </article>
                  </>
                ) : (
                  <p style={{ gridColumn: "1 / -1", textAlign: "center" }}>Unable to load stats</p>
                )}
              </div>
            </section>
          ) : (
            <section className="dashboard-overview">
              <div className="overview-hero">
                <div>
                  <span className="section-badge">{activeRoleLabel}</span>
                  <h3>Your workspace is ready</h3>
                  <p>Review your day, track pending tasks, and keep service work moving smoothly.</p>
                </div>
                <div className="overview-hero-accent" aria-hidden="true" />
              </div>
              <div className="metrics-grid">
                {DASHBOARD_METRICS.map((metric) => (
                  <article key={metric.label} className="metric-card">
                    <span>{metric.label}</span>
                    <strong>{metric.value}</strong>
                    <p>{metric.trend}</p>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>
      <CreateUserModal
        isOpen={isCreateUserModalOpen}
        createUserData={createUserData}
        isCreatingUser={isCreatingUser}
        availableRoles={roles}
        onClose={() => setIsCreateUserModalOpen(false)}
        onChangeCreateUser={onChangeCreateUser}
        onSubmitCreateUser={handleCreateUser}
      />
      <RoleModal
        isOpen={isRoleModalOpen}
        isSaving={isSavingRole}
        onClose={() => setIsRoleModalOpen(false)}
        onCreateRole={handleCreateRole}
      />
      <CreateVehicleModal
        isOpen={isVehicleModalOpen}
        vehicleData={vehicleData}
        isCreatingVehicle={isCreatingVehicle}
        isSavingVehicle={isSavingVehicle}
        editingVehicle={editingVehicle}
        models={models}
        onClose={() => {
          setIsVehicleModalOpen(false);
          setEditingVehicle(null);
        }}
        onChangeVehicle={onChangeVehicle}
        onSubmitVehicle={handleCreateVehicle}
        onSaveVehicle={handleUpdateVehicle}
      />
      <ModelModal
        isOpen={isModelModalOpen}
        isSaving={isSavingModel}
        onClose={closeModelModal}
        onSaveModel={handleSaveModel}
        model={editingModel}
      />
      <PartModal
        isOpen={isPartModalOpen}
        isSaving={isSavingPart}
        onClose={() => {
          setIsPartModalOpen(false);
          setEditingPart(null);
        }}
        onSave={handleSavePart}
        part={editingPart}
      />
      <ServiceModal
        isOpen={isServiceModalOpen}
        isSaving={isSavingService}
        onClose={() => {
          setIsServiceModalOpen(false);
          setEditingService(null);
        }}
        onSave={handleSaveService}
        service={editingService}
      />
      <ServiceTypeModal
        isOpen={isServiceTypeModalOpen}
        isSaving={isSavingServiceType}
        onClose={() => {
          setIsServiceTypeModalOpen(false);
          setEditingServiceType(null);
        }}
        onSave={handleSaveServiceType}
        serviceType={editingServiceType}
      />
      {confirmModalState ? (
        <div className="modal-overlay">
          <div className="modal-card mechanic-confirm-modal">
            <h3>{confirmModalState.title}</h3>
            <p className="modal-note">{confirmModalState.message}</p>
            <div className="modal-actions compact-modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setConfirmModalState(null)}
                disabled={isAddingMechanicService || isAddingMechanicPart || isDeletingUserId || isDeletingRoleId}
              >
                Cancel
              </button>
              <button
                type="button"
                className={confirmModalState.type === "deleteUser" || confirmModalState.type === "deleteRole" || confirmModalState.type === "deleteModel" ? "cancel-btn" : "create-btn"}
                onClick={() => {
                  if (confirmModalState.type === "deleteUser") {
                    handleConfirmDeleteUser();
                  } else if (confirmModalState.type === "deleteRole") {
                    handleConfirmDeleteRole();
                  } else if (confirmModalState.type === "deleteModel") {
                    handleConfirmDeleteModel();
                  } else {
                    handleConfirmAdd();
                  }
                }}
                disabled={isAddingMechanicService || isAddingMechanicPart || isDeletingUserId || isDeletingRoleId || isDeletingModelId}
              >
                {isDeletingUserId || isDeletingRoleId || isDeletingModelId ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default DashboardPage;
