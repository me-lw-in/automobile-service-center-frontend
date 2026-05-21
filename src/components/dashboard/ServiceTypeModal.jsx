import { useEffect, useState } from "react";

function ServiceTypeModal({ isOpen, isSaving, onClose, onSave, serviceType }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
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
      setName(serviceType?.name ?? "");
      setDescription(serviceType?.description ?? "");
      setPrice(serviceType?.price ?? "");
    }
  }, [isOpen, serviceType]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    const success = await onSave(name.trim(), description.trim(), Number(price), serviceType?.id);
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
        aria-label={serviceType ? "Edit Service Type" : "Add Service Type"}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{serviceType ? "Edit Service Type" : "Add Service Type"}</h3>
        <p className="modal-note">Enter service type details (e.g. General Service, First Service) to save.</p>
        <form className="create-user-form vehicle-form-card vehicle-modal-form" onSubmit={handleSubmit}>
          <div className="create-user-grid">
            <div className="form-field">
              <label htmlFor="serviceTypeName">Service Type Name</label>
              <input
                id="serviceTypeName"
                type="text"
                placeholder="e.g. General Service"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="serviceTypePrice">Price (INR)</label>
              <input
                id="serviceTypePrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 1500.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="form-field" style={{ gridColumn: "1 / -1" }}>
              <label htmlFor="serviceTypeDescription">Description</label>
              <textarea
                id="serviceTypeDescription"
                placeholder="e.g. Comprehensive fluid check, filter replacement, and wash."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={255}
                style={{
                  width: "100%",
                  minHeight: "80px",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  backgroundColor: "rgba(0, 0, 0, 0.2)",
                  color: "#fff",
                  fontFamily: "inherit",
                  resize: "vertical"
                }}
              />
            </div>
          </div>

          <div className="modal-actions compact-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSaving || !name.trim()}>
              {isSaving ? "Saving..." : serviceType ? "Save Changes" : "Add Service Type"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ServiceTypeModal;
