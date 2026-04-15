import { useEffect, useRef, useState } from "react";
import { NAVIGATION_ITEMS, SUPER_ADMIN_NAVIGATION_ITEMS } from "../../constants/roles";
import CreateUserModal from "./CreateUserModal";
import CreateVehicleModal from "./CreateVehicleModal";

const SERVICE_INCHARGE_NAVIGATION_ITEMS = ["Home", "Job Card"];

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

const DUMMY_JOB_CARDS = [
  { id: "JC-1001", vehicleNumber: "KA20AB1234", customer: "Ravi Kumar", serviceType: "General Service", status: "OPEN" },
  { id: "JC-1002", vehicleNumber: "TN10CD4567", customer: "Meera K", serviceType: "Engine Check", status: "IN_PROGRESS" },
  { id: "JC-1003", vehicleNumber: "KL07EF9001", customer: "John P", serviceType: "Brake Service", status: "COMPLETED" },
  { id: "JC-1004", vehicleNumber: "AP16JK6543", customer: "Sonia R", serviceType: "Oil Change", status: "OPEN" },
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
  onLogout,
}) {
  const isSuperAdmin = activeRole === "SUPER_ADMIN";
  const isServiceIncharge = activeRole === "SERVICE_INCHARGE";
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

  useEffect(() => {
    setActiveView("home");
    setIsCreateUserModalOpen(false);
    setIsVehicleModalOpen(false);
    setUserRoleFilter("ALL");
    setCurrentUsersPage(1);
    setCurrentVehiclesPage(1);
  }, [activeRole]);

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

  const handleSidebarNavigation = (item) => {
    if (!isSuperAdmin && !isServiceIncharge) {
      onCloseSidebar();
      return;
    }

    const map = {
      Home: "home",
      Users: "users",
      Vehicles: "vehicles",
      "Job Card": "jobCards",
    };
    const nextView = map[item] || "home";
    setActiveView(nextView);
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
                (isSuperAdmin || isServiceIncharge) &&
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
                          <th>Job Card ID</th>
                          <th>Vehicle Number</th>
                          <th>Customer</th>
                          <th>Service Type</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {DUMMY_JOB_CARDS.map((jobCard) => (
                          <tr key={jobCard.id}>
                            <td>{jobCard.id}</td>
                            <td>{jobCard.vehicleNumber}</td>
                            <td>{jobCard.customer}</td>
                            <td>{jobCard.serviceType}</td>
                            <td>
                              <span className={`status-pill ${jobCard.status.toLowerCase().replace("_", "-")}`}>
                                {jobCard.status.replace("_", " ")}
                              </span>
                            </td>
                          </tr>
                        ))}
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
    </div>
  );
}

export default DashboardPage;
