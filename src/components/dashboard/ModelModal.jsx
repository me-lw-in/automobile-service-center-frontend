import { useEffect, useState } from "react";

function ModelModal({ isOpen, isSaving, onClose, onSaveModel, model }) {
  const [modelName, setModelName] = useState("");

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
      setModelName(model?.name ?? "");
    }
  }, [isOpen, model]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onSaveModel(modelName, model?.id);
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
        aria-label={model ? "Edit Model" : "Create Model"}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{model ? "Edit Model" : "Create Model"}</h3>
        <p className="modal-note">Enter the model name to save it in the catalog.</p>
        <form className="create-user-form vehicle-form-card vehicle-modal-form" onSubmit={handleSubmit}>
          <div className="create-user-grid">
            <div className="form-field">
              <label htmlFor="newModelName">Model name</label>
              <input
                id="newModelName"
                name="newModelName"
                type="text"
                placeholder="Enter model name"
                value={modelName}
                onChange={(event) => setModelName(event.target.value)}
                maxLength={100}
                required
              />
            </div>
          </div>

          <div className="modal-actions compact-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSaving || !modelName.trim()}>
              {isSaving ? (model ? "Saving..." : "Saving...") : model ? "Save Changes" : "Create Model"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ModelModal;
