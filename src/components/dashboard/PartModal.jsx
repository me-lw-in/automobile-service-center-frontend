import { useEffect, useState } from "react";

function PartModal({ isOpen, isSaving, onClose, onSave, part }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");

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
      setName(part?.name ?? "");
      setPrice(part?.price ?? "");
      setStockQuantity(part?.stockQuantity ?? "");
    }
  }, [isOpen, part]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    const success = await onSave(name.trim(), Number(price), Number(stockQuantity), part?.id);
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
        aria-label={part ? "Edit Part" : "Add New Part"}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{part ? "Edit Part" : "Add New Part"}</h3>
        <p className="modal-note">Enter part details to save it in the catalog.</p>
        <form className="create-user-form vehicle-form-card vehicle-modal-form" onSubmit={handleSubmit}>
          <div className="create-user-grid">
            <div className="form-field">
              <label htmlFor="partName">Part Name</label>
              <input
                id="partName"
                type="text"
                placeholder="e.g. Brake Pads"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="partPrice">Price (INR)</label>
              <input
                id="partPrice"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 1200.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="partQuantity">Stock Quantity</label>
              <input
                id="partQuantity"
                type="number"
                min="0"
                placeholder="e.g. 50"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-actions compact-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSaving || !name.trim()}>
              {isSaving ? "Saving..." : part ? "Save Changes" : "Add Part"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default PartModal;
