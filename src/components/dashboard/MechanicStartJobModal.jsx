function MechanicStartJobModal({
  isOpen,
  jobCard,
  estimatedCompletionTime,
  minDateTime,
  isStartingJob,
  onChangeEstimatedCompletionTime,
  onClose,
  onSubmit,
}) {
  if (!isOpen) {
    return null;
  }

  const jobCardId = jobCard?.id ?? jobCard?.jobCardId ?? jobCard?.jobCardNumber ?? "NA";
  const vehicleLabel = jobCard?.vehicleNumber ?? jobCard?.vehicle?.vehicleNumber ?? jobCard?.vehicleModel ?? "NA";
  const serviceName =
    jobCard?.serviceName ??
    jobCard?.serviceType?.serviceName ??
    jobCard?.serviceTypeName ??
    jobCard?.serviceType ??
    "NA";

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal-card mechanic-start-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="start-job-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="start-job-title">Start Job</h3>
        <p className="modal-note">
          Set a future estimated completion time before moving this job into progress.
        </p>

        <div className="mechanic-start-summary">
          <div>
            <span className="mechanic-job-card-label">Job card</span>
            <p>{jobCardId}</p>
          </div>
          <div>
            <span className="mechanic-job-card-label">Vehicle</span>
            <p>{vehicleLabel}</p>
          </div>
          <div>
            <span className="mechanic-job-card-label">Service</span>
            <p>{serviceName}</p>
          </div>
        </div>

        <form className="job-card-form mechanic-start-form" onSubmit={onSubmit}>
          <label htmlFor="estimatedCompletionTime">
            Estimated completion time <span className="required-star">*</span>
          </label>
          <input
            id="estimatedCompletionTime"
            name="estimatedCompletionTime"
            type="datetime-local"
            min={minDateTime}
            value={estimatedCompletionTime}
            onChange={(event) => onChangeEstimatedCompletionTime(event.target.value)}
            required
          />

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isStartingJob}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isStartingJob}>
              {isStartingJob ? "Starting..." : "Start Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MechanicStartJobModal;
