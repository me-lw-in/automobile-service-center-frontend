import { useEffect, useState } from "react";

function RoleModal({ isOpen, isSaving, onClose, onCreateRole }) {
  const [roleName, setRoleName] = useState("");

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
      setRoleName("");
    }
  }, [isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const success = await onCreateRole(roleName);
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
        onClick={(event) => event.stopPropagation()}
      >
        <h3>Create Role</h3>
        <p className="modal-note">Add a new role for the service center.</p>
        <form className="create-user-form" onSubmit={handleSubmit}>
          <div className="create-user-grid">
            <div className="form-field">
              <label htmlFor="newRoleName">Role name</label>
              <input
                id="newRoleName"
                name="newRoleName"
                type="text"
                placeholder="Enter role name"
                value={roleName}
                onChange={(event) => setRoleName(event.target.value)}
                maxLength={50}
                required
              />
            </div>
          </div>

          <div className="modal-actions compact-modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="create-btn" disabled={isSaving || !roleName.trim()}>
              {isSaving ? "Creating role..." : "Create Role"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RoleModal;
