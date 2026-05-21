import { useEffect, useState } from "react";

function ServiceModal({ isOpen, isSaving, onClose, onSave, service }) {
  const [serviceName, setServiceName] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setServiceName(service?.serviceName ?? "");
      setPrice(service?.price ?? "");
    }
  }, [isOpen, service]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!serviceName.trim()) return;
    const success = await onSave(serviceName.trim(), Number(price), service?.id);
    if (success) {
      onClose();
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="modal-card create-user-modal-card"
        role="dialog"
        aria-modal="true"
        aria-label={service ? "Edit Service" : "Add New Service"}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{service ? "Edit Service" : "Add New Service"}</h3>
        <p className="modal-note">Enter service details to save it in the catalog.</p>
        <form className="create-user-form vehicle-form-card vehicle-modal-form" onSubmit={handleSubmit}>
          <div className="create-user-grid">
            <div className="form-field">
              <label htmlFor="serviceName">Service Name</label>
              <input
                id="serviceName"
                type="text"
                placeholder="e.g. Wheel Alignment"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                maxLength={100}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="servicePrice">Price (INR)</label>
              <input
                id="servicePrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 850.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-actions compact-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSaving || !serviceName.trim()}>
              {isSaving ? "Saving..." : service ? "Save Changes" : "Add Service"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ServiceModal;
