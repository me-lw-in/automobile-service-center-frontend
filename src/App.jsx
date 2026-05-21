import { useState } from "react";
import LoginPage from "./components/auth/LoginPage";
import Toast from "./components/common/Toast";
import DashboardPage from "./components/dashboard/DashboardPage";
import JobCardModal from "./components/dashboard/JobCardModal";
import MechanicStartJobModal from "./components/dashboard/MechanicStartJobModal";

import { useToast } from "./hooks/useToast";
import { useAuth } from "./hooks/useAuth";
import { useJobCardCreation } from "./hooks/useJobCardCreation";
import { useUserCreation } from "./hooks/useUserCreation";
import { useVehicleCreation } from "./hooks/useVehicleCreation";
import { useMechanicDashboard } from "./hooks/useMechanicDashboard";
import { useServiceInchargeDashboard } from "./hooks/useServiceInchargeDashboard";

function App() {
  const { toast, showToast } = useToast();
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const {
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
  } = useMechanicDashboard(showToast);

  const {
    inchargeJobCards,
    isLoadingInchargeJobCards,
    fetchInchargeJobCards,
    clearInchargeState,
  } = useServiceInchargeDashboard(showToast);

  const {
    formData,
    isSubmitting,
    activeRole,
    loggedInUserName,
    activeRoleLabel,
    handleChange,
    handleSubmit,
    handleLogout,
  } = useAuth(showToast, () => {
    clearMechanicState();
    clearInchargeState();
  });

  const {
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
  } = useJobCardCreation(showToast);

  const {
    createUserData,
    isCreatingUser,
    handleCreateUserChange,
    handleCreateUserSubmit,
  } = useUserCreation(showToast);

  const {
    vehicleData,
    setVehicleData,
    isCreatingVehicle,
    handleVehicleChange,
    handleCreateVehicleSubmit,
  } = useVehicleCreation(showToast);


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
            showToast={showToast}
            onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
            onCloseSidebar={() => setIsSidebarOpen(false)}
            onChangeCreateUser={handleCreateUserChange}
            onSubmitCreateUser={handleCreateUserSubmit}
            vehicleData={vehicleData}
            setVehicleData={setVehicleData}
            isCreatingVehicle={isCreatingVehicle}
            onChangeVehicle={handleVehicleChange}
            onSubmitVehicle={handleCreateVehicleSubmit}
            onOpenJobCardModal={openJobCardModal}
            mechanicJobCards={mechanicJobCards}
            isLoadingMechanicJobCards={isLoadingMechanicJobCards}
            expandedMechanicJobCardId={expandedMechanicJobCardId}
            mechanicAssignedJobs={mechanicAssignedJobs}
            isLoadingMechanicAssignedJobs={isLoadingMechanicAssignedJobs}
            mechanicAssignedJobsStatus={mechanicAssignedJobsStatus}
            expandedMechanicAssignedJobId={expandedMechanicAssignedJobId}
            mechanicServicesCatalog={mechanicServicesCatalog}
            mechanicPartsCatalog={mechanicPartsCatalog}
            isLoadingMechanicCatalogs={isLoadingMechanicCatalogs}
            isAddingMechanicService={isAddingMechanicService}
            isAddingMechanicPart={isAddingMechanicPart}
            isUpdatingMechanicProblem={isUpdatingMechanicProblem}
            isCompletingMechanicJob={isCompletingMechanicJob}
            inchargeJobCards={inchargeJobCards}
            isLoadingInchargeJobCards={isLoadingInchargeJobCards}
            onSelectView={(nextView) => {
                // Pass activeRole correctly to handler
                if (activeRole === "MECHANIC" && nextView === "newJobs") {
                    handleMechanicViewChange("newJobs");
                }
                if (activeRole === "MECHANIC" && nextView === "myJob") {
                    handleMechanicViewChange("myJob");
                }
                if (activeRole === "SERVICE_INCHARGE" && nextView === "jobCards") {
                    fetchInchargeJobCards();
                }
            }}
            onToggleMechanicJobCard={handleToggleMechanicJobCard}
            onToggleMechanicAssignedJob={handleToggleMechanicAssignedJob}
            onChangeMechanicAssignedJobsStatus={handleMechanicAssignedJobsStatusChange}
            onAddMechanicService={handleAddMechanicService}
            onAddMechanicPart={handleAddMechanicPart}
            onResolveMechanicProblem={handleResolveMechanicProblem}
            onCompleteMechanicJob={handleCompleteMechanicJob}
            onOpenStartJobModal={handleOpenStartJobModal}
            onShowUnavailableAction={(message) => showToast(message, "success")}
            onLogout={() => {
                setIsSidebarOpen(false);
                handleLogout();
            }}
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
            onSubmit={async (e) => {
              const success = await handleCreateJobCard(e);
              if (success && activeRole === "SERVICE_INCHARGE") {
                fetchInchargeJobCards();
              }
            }}
          />
          <MechanicStartJobModal
            isOpen={isStartJobModalOpen}
            jobCard={selectedMechanicJobCard}
            estimatedCompletionTime={estimatedCompletionTime}
            minDateTime={buildEstimatedMinTime()}
            isStartingJob={isStartingJob}
            onChangeEstimatedCompletionTime={setEstimatedCompletionTime}
            onClose={handleCloseStartJobModal}
            onSubmit={handleStartJob}
          />
        </>
      ) : (
        <LoginPage
          formData={formData}
          isSubmitting={isSubmitting}
          onChange={handleChange}
          onSubmit={async (e) => {
              const success = await handleSubmit(e);
              if (success) {
                  setIsSidebarOpen(false);
              }
          }}
        />
      )}
    </>
  );
}

export default App;
