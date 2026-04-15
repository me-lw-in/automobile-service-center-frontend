function JobCardModal({
  isOpen,
  jobCardData,
  serviceTypes,
  isLoadingServices,
  problems,
  problemDraft,
  editingProblemIndex,
  isCreatingJobCard,
  isProblemsEditorOpen,
  onChangeJobCard,
  onToggleProblems,
  onChangeProblemDraft,
  onSaveProblem,
  onEditProblem,
  onDeleteProblem,
  onClose,
  onSubmit,
}) {
  if (!isOpen) {
    return null;
  }

  const isVehicleNumberMissing = !jobCardData.vehicleNumber.trim();
  const isServiceTypeMissing = !jobCardData.serviceTypeId;
  const hasUnsavedProblemDraft = Boolean(problemDraft.trim());
  const isSubmitDisabled =
    isCreatingJobCard ||
    isLoadingServices ||
    isVehicleNumberMissing ||
    isServiceTypeMissing ||
    hasUnsavedProblemDraft;

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div className="modal-card">
        <h3>Create Job Card</h3>
        <form className="job-card-form" onSubmit={onSubmit}>
          <label htmlFor="vehicleNumber">
            Vehicle Number <span className="required-star">*</span>
          </label>
          <input
            id="vehicleNumber"
            name="vehicleNumber"
            type="text"
            placeholder="KA20AB1234"
            value={jobCardData.vehicleNumber}
            onChange={onChangeJobCard}
            required
          />

          <label htmlFor="serviceTypeId">
            Service Type <span className="required-star">*</span>
          </label>
          <select
            id="serviceTypeId"
            name="serviceTypeId"
            value={jobCardData.serviceTypeId}
            onChange={onChangeJobCard}
            required
          >
            <option value="">Select service type</option>
            {serviceTypes.map((service) => (
              <option key={service.id} value={service.id}>
                {service.serviceName}
              </option>
            ))}
          </select>
          {isLoadingServices ? <p className="modal-note">Loading service types...</p> : null}

          <div className="problem-add-wrap">
            <button type="button" className="add-problem-btn" onClick={onToggleProblems}>
              Add Problems (Optional)
            </button>
          </div>

          {isProblemsEditorOpen ? (
            <div className="problem-editor">
              <input
                type="text"
                placeholder="Enter problem"
                value={problemDraft}
                onChange={(event) => onChangeProblemDraft(event.target.value)}
              />
              <button type="button" className="save-problem-btn" onClick={onSaveProblem}>
                {editingProblemIndex !== null ? "Update Problem" : "Save Problem"}
              </button>
            </div>
          ) : null}

          {problems.length ? (
            <div className="problem-list">
              {problems.map((problem, index) => (
                <div key={`${problem}-${index}`} className="problem-row">
                  <span>{problem}</span>
                  <div className="problem-row-actions">
                    <button type="button" onClick={() => onEditProblem(index)}>
                      Edit
                    </button>
                    <button type="button" onClick={() => onDeleteProblem(index)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSubmitDisabled}>
              {isCreatingJobCard ? "Creating..." : "Create Job Card"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default JobCardModal;
