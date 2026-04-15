function CreateVehicleModal({
  isOpen,
  vehicleData,
  isCreatingVehicle,
  onClose,
  onChangeVehicle,
  onSubmitVehicle,
}) {
  if (!isOpen) {
    return null;
  }

  const isVehicleFormComplete =
    vehicleData.vehicleNumber.trim() &&
    vehicleData.ownerId.trim() &&
    vehicleData.modelId.trim();

  const handleSubmit = async (event) => {
    const isSuccess = await onSubmitVehicle(event);
    if (isSuccess) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal-card create-user-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label="Register Vehicle"
        onClick={(event) => event.stopPropagation()}
      >
        <h3>Register Vehicle</h3>
        <form className="vehicle-form-card vehicle-modal-form" onSubmit={handleSubmit}>
          <div className="vehicle-form-grid">
            <label>
              Vehicle Number <span className="required-star">*</span>
              <input
                type="text"
                name="vehicleNumber"
                value={vehicleData.vehicleNumber}
                onChange={onChangeVehicle}
                placeholder="KA20AB1234"
              />
            </label>
            <label>
              Owner ID <span className="required-star">*</span>
              <input
                type="text"
                name="ownerId"
                value={vehicleData.ownerId}
                onChange={onChangeVehicle}
                placeholder="5"
                inputMode="numeric"
              />
            </label>
            <label>
              Model ID <span className="required-star">*</span>
              <input
                type="text"
                name="modelId"
                value={vehicleData.modelId}
                onChange={onChangeVehicle}
                placeholder="1"
                inputMode="numeric"
              />
            </label>
          </div>
          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isCreatingVehicle}>
              Cancel
            </button>
            <button
              type="submit"
              className="create-btn"
              disabled={isCreatingVehicle || !isVehicleFormComplete}
            >
              {isCreatingVehicle ? "Registering..." : "Register Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateVehicleModal;
