import { useEffect, useRef, useState } from "react";
import { NAVIGATION_ITEMS, SUPER_ADMIN_NAVIGATION_ITEMS } from "../../constants/roles";
import CreateUserModal from "./CreateUserModal";
import CreateVehicleModal from "./CreateVehicleModal";

const SERVICE_INCHARGE_NAVIGATION_ITEMS = ["Home", "Job Card"];
const MECHANIC_NAVIGATION_ITEMS = ["Home", "New Jobs", "My Job"];

const DUMMY_USERS = [
  { id: 1, name: "Melwin Thomas", email: "melwin.admin@example.com", phone: "9876543210", roleName: "SUPER_ADMIN" },
  { id: 2, name: "Ravi Kumar", email: "ravi.manager@example.com", phone: "9123456780", roleName: "SERVICE_MANAGER" },
  { id: 3, name: "Anil Das", email: "anil.incharge@example.com", phone: "9012345678", roleName: "SERVICE_INCHARGE" },
  { id: 4, name: "Priya Nair", email: "priya.mechanic@example.com", phone: "9988776655", roleName: "MECHANIC" },
  { id: 5, name: "Karthik S", email: "karthik.customer@example.com", phone: "9898989898", roleName: "CUSTOMER" },
  { id: 6, name: "Sonia R", email: "sonia.manager@example.com", phone: "9090909090", roleName: "SERVICE_MANAGER" },
  { id: 7, name: "Dinesh P", email: "dinesh.incharge@example.com", phone: "9345678901", roleName: "SERVICE_INCHARGE" },
  { id: 8, name: "Arun V", email: "arun.mechanic@example.com", phone: "9234567890", roleName: "MECHANIC" },
  { id: 9, name: "Meera K", email: "meera.customer@example.com", phone: "9789012345", roleName: "CUSTOMER" },
  { id: 10, name: "Harsha M", email: "harsha.mechanic@example.com", phone: "9567890123", roleName: "MECHANIC" },
  { id: 11, name: "John P", email: "john.customer@example.com", phone: "9456789012", roleName: "CUSTOMER" },
  { id: 12, name: "Vikram A", email: "vikram.incharge@example.com", phone: "9345601298", roleName: "SERVICE_INCHARGE" },
];

const ROLE_FILTERS = [
  { label: "Show All", value: "ALL" },
  { label: "Superadmin", value: "SUPER_ADMIN" },
  { label: "Mechanic", value: "MECHANIC" },
  { label: "Service Incharge", value: "SERVICE_INCHARGE" },
  { label: "Service Manager", value: "SERVICE_MANAGER" },
  { label: "Customers", value: "CUSTOMER" },
];

const DUMMY_VEHICLES = [
  { id: 1, vehicleNumber: "KA20AB1234", ownerId: 5, modelId: 1, modelName: "Hyundai i20" },
  { id: 2, vehicleNumber: "KA05MN7788", ownerId: 7, modelId: 2, modelName: "Maruti Swift" },
  { id: 3, vehicleNumber: "TN10CD4567", ownerId: 8, modelId: 3, modelName: "Honda City" },
  { id: 4, vehicleNumber: "KL07EF9001", ownerId: 11, modelId: 4, modelName: "Toyota Innova" },
  { id: 5, vehicleNumber: "KA03GH3210", ownerId: 13, modelId: 5, modelName: "Mahindra XUV300" },
  { id: 6, vehicleNumber: "AP16JK6543", ownerId: 15, modelId: 6, modelName: "Kia Sonet" },
  { id: 7, vehicleNumber: "KA41LM8520", ownerId: 18, modelId: 7, modelName: "Tata Nexon" },
  { id: 8, vehicleNumber: "PY01QR1122", ownerId: 21, modelId: 8, modelName: "Renault Kiger" },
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
  createUserData,
  isCreatingUser,
  vehicleData,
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
  const [activeView, setActiveView] = useState("home");
  const [isCreateUserModalOpen, setIsCreateUserModalOpen] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const usersPerPage = 5;
  const vehiclesPerPage = 5;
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
      : NAVIGATION_ITEMS;
  const filteredUsers =
    userRoleFilter === "ALL"
      ? DUMMY_USERS
      : DUMMY_USERS.filter((user) => user.roleName === userRoleFilter);
  const activeRoleFilterLabel =
    ROLE_FILTERS.find((roleFilter) => roleFilter.value === userRoleFilter)?.label || "Show All";
  const usersHeadingSuffix = activeRoleFilterLabel === "Show All" ? "All Users" : activeRoleFilterLabel;
  const totalUsersPages = Math.max(1, Math.ceil(filteredUsers.length / usersPerPage));
  const pageSafeCurrent = Math.min(currentUsersPage, totalUsersPages);
  const currentUsers = filteredUsers.slice(
    (pageSafeCurrent - 1) * usersPerPage,
    pageSafeCurrent * usersPerPage
  );
  const totalVehiclesPages = Math.max(1, Math.ceil(DUMMY_VEHICLES.length / vehiclesPerPage));
  const safeCurrentVehiclesPage = Math.min(currentVehiclesPage, totalVehiclesPages);
  const currentVehicles = DUMMY_VEHICLES.slice(
    (safeCurrentVehiclesPage - 1) * vehiclesPerPage,
    safeCurrentVehiclesPage * vehiclesPerPage
  );
  const welcomeName = loggedInUserName || ROLE_DUMMY_NAMES[activeRole] || "Team Member";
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
    if (!isSuperAdmin && !isServiceIncharge && !isMechanic) {
      onCloseSidebar();
      return;
    }

    const map = {
      Home: "home",
      Users: "users",
      Vehicles: "vehicles",
      "Job Card": "jobCards",
      "New Jobs": "newJobs",
      "My Job": "myJob",
    };
    const nextView = map[item] || "home";
    setActiveView(nextView);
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
                (isSuperAdmin || isServiceIncharge || isMechanic) &&
                item.toLowerCase().replace(" ", "") === activeView.toLowerCase()
                  ? "active"
                  : ""
              }`}
              onClick={() => handleSidebarNavigation(item)}
            >
              {item}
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
                  {(loggedInUserName || "U").charAt(0).toUpperCase()}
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
          {isSuperAdmin ? (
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
                    {DASHBOARD_METRICS.map((metric) => (
                      <article key={metric.label} className="metric-card">
                        <span>{metric.label}</span>
                        <strong>{metric.value}</strong>
                        <p>{metric.trend}</p>
                      </article>
                    ))}
                  </div>

                  <div className="overview-panels">
                    <section className="overview-panel">
                      <div className="section-heading">
                        <div>
                          <span className="section-badge">Activity</span>
                          <h4>Recent movement</h4>
                        </div>
                      </div>
                      <div className="activity-list">
                        {DASHBOARD_ACTIVITY.map((item) => (
                          <div key={item} className="activity-item">
                            <span className="activity-dot" aria-hidden="true" />
                            <p>{item}</p>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="overview-panel spotlight-panel">
                      <span className="section-badge">Performance</span>
                      <h4>Service floor status</h4>
                      <p>Most service lanes are operating on schedule with high technician utilization.</p>
                      <div className="spotlight-stats">
                        <div>
                          <strong>14</strong>
                          <span>Vehicles in queue</span>
                        </div>
                        <div>
                          <strong>05</strong>
                          <span>Ready for delivery</span>
                        </div>
                      </div>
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
                        </tr>
                      </thead>
                      <tbody>
                        {currentUsers.length > 0 ? (
                          currentUsers.map((user) => (
                            <tr key={user.id}>
                              <td>{user.name}</td>
                              <td>{user.email}</td>
                              <td>{user.phone}</td>
                              <td>{user.roleName}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={4} className="users-empty">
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
              ) : activeView === "vehicles" ? (
                <section className="vehicles-panel">
                  <div className="vehicles-panel-top">
                    <div>
                      <span className="section-badge">Fleet</span>
                      <h3>Vehicles</h3>
                    </div>
                    <button
                      type="button"
                      className="create-btn users-create-btn"
                      onClick={() => setIsVehicleModalOpen(true)}
                    >
                      <span aria-hidden="true">+</span> Register Vehicle
                    </button>
                  </div>

                  <div className="users-table-wrap">
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>Vehicle Number</th>
                          <th>Owner ID</th>
                          <th>Model ID</th>
                          <th>Model Name</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentVehicles.length > 0 ? (
                          currentVehicles.map((vehicle) => (
                            <tr key={vehicle.id}>
                              <td>{vehicle.vehicleNumber}</td>
                              <td>{vehicle.ownerId}</td>
                              <td>{vehicle.modelId}</td>
                              <td>{vehicle.modelName}</td>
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
            </>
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
        onClose={() => setIsCreateUserModalOpen(false)}
        onChangeCreateUser={onChangeCreateUser}
        onSubmitCreateUser={onSubmitCreateUser}
      />
      <CreateVehicleModal
        isOpen={isVehicleModalOpen}
        vehicleData={vehicleData}
        isCreatingVehicle={isCreatingVehicle}
        onClose={() => setIsVehicleModalOpen(false)}
        onChangeVehicle={onChangeVehicle}
        onSubmitVehicle={onSubmitVehicle}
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
                disabled={isAddingMechanicService || isAddingMechanicPart}
              >
                Cancel
              </button>
              <button
                type="button"
                className="create-btn"
                onClick={handleConfirmAdd}
                disabled={isAddingMechanicService || isAddingMechanicPart}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default DashboardPage;
