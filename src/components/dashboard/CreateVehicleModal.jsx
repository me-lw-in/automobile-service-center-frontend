import { useEffect, useState } from "react";
import { API_BASE_URL, getStoredToken } from "../../utils/auth";

function CreateVehicleModal({
  isOpen,
  vehicleData,
  isCreatingVehicle,
  isSavingVehicle,
  editingVehicle,
  models = [],
  onClose,
  onChangeVehicle,
  onSubmitVehicle,
  onSaveVehicle,
}) {
  const [ownerQuery, setOwnerQuery] = useState("");
  const [ownerSearchResults, setOwnerSearchResults] = useState([]);
  const [isSearchingOwners, setIsSearchingOwners] = useState(false);
  const [ownerSearchError, setOwnerSearchError] = useState("");
  const [selectedOwner, setSelectedOwner] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (editingVehicle && editingVehicle.ownerName) {
      setOwnerQuery(editingVehicle.ownerName);
      setSelectedOwner({ id: editingVehicle.ownerId, name: editingVehicle.ownerName });
    } else {
      setOwnerQuery("");
      setSelectedOwner(null);
    }

    setOwnerSearchResults([]);
    setOwnerSearchError("");
  }, [isOpen, editingVehicle]);

  useEffect(() => {
    if (!ownerQuery.trim()) {
      setOwnerSearchResults([]);
      setOwnerSearchError("");
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearchingOwners(true);
      setOwnerSearchError("");

      try {
        const token = getStoredToken();
        const response = await fetch(
          `${API_BASE_URL}/users?search=${encodeURIComponent(ownerQuery.trim())}`,
          {
            headers: {
              Authorization: token ? `Bearer ${token}` : "",
            },
          }
        );
        const result = await response.json().catch(() => []);

        if (!response.ok) {
          throw new Error(result?.error || "Unable to search users.");
        }

        setOwnerSearchResults(Array.isArray(result) ? result : []);
      } catch (error) {
        setOwnerSearchError(error.message || "Unable to search users.");
      } finally {
        setIsSearchingOwners(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [ownerQuery]);

  const handleOwnerSearchSelect = (user) => {
    setSelectedOwner(user);
    onChangeVehicle({ target: { name: "ownerId", value: String(user.id) } });
    setOwnerSearchResults([]);
    setOwnerQuery(user.name);
  };

  const handleOwnerQueryChange = (event) => {
    const query = event.target.value;
    setOwnerQuery(query);
    if (selectedOwner && selectedOwner.name !== query) {
      setSelectedOwner(null);
      onChangeVehicle({ target: { name: "ownerId", value: "" } });
    }
  };

  if (!isOpen) {
    return null;
  }

  const isVehicleFormComplete =
    vehicleData.vehicleNumber.trim() &&
    vehicleData.ownerId.trim() &&
    vehicleData.modelId.trim();

  const handleSubmit = async (event) => {
    const saveFn = editingVehicle ? onSaveVehicle : onSubmitVehicle;
    const isSuccess = await saveFn(event);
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
        aria-label={editingVehicle ? "Edit Vehicle" : "Register Vehicle"}
        onClick={(event) => event.stopPropagation()}
      >
        <h3>{editingVehicle ? "Edit Vehicle" : "Register Vehicle"}</h3>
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
              Search Owner <span className="required-star">*</span>
              <input
                type="text"
                value={ownerQuery}
                onChange={handleOwnerQueryChange}
                placeholder="Search by owner name"
              />
            </label>
            <label>
              Model <span className="required-star">*</span>
              <select name="modelId" value={vehicleData.modelId} onChange={onChangeVehicle}>
                <option value="">Select model</option>
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <input type="hidden" name="ownerId" value={vehicleData.ownerId} />

          {selectedOwner ? (
            <div className="selected-owner-block">
              Selected owner: {selectedOwner.name}
              <button
                type="button"
                className="cancel-btn small-btn"
                onClick={() => {
                  setSelectedOwner(null);
                  setOwnerQuery("");
                  onChangeVehicle({ target: { name: "ownerId", value: "" } });
                }}
              >
                Change owner
              </button>
            </div>
          ) : null}

          {ownerSearchError ? <p className="error-text">{ownerSearchError}</p> : null}

          {ownerSearchResults.length > 0 && !selectedOwner ? (
            <div className="owner-search-results">
              <p className="search-result-title">
                {isSearchingOwners ? "Searching..." : "Select owner"}
              </p>
              <ul>
                {ownerSearchResults.map((user) => (
                  <li key={user.id}>
                    <button
                      type="button"
                      className="owner-result-btn"
                      onClick={() => handleOwnerSearchSelect(user)}
                    >
                      {user.name} ({user.email})
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isCreatingVehicle || isSavingVehicle}>
              Cancel
            </button>
            <button
              type="submit"
              className="create-btn"
              disabled={isCreatingVehicle || isSavingVehicle || !isVehicleFormComplete}
            >
              {isCreatingVehicle || isSavingVehicle
                ? editingVehicle
                  ? "Saving..."
                  : "Registering..."
                : editingVehicle
                ? "Save Changes"
                : "Register Vehicle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateVehicleModal;
