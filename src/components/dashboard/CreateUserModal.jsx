import { useEffect } from "react";
import CreateUserForm from "./CreateUserForm";

function CreateUserModal({
  isOpen,
  createUserData,
  isCreatingUser,
  availableRoles,
  onClose,
  onChangeCreateUser,
  onSubmitCreateUser,
}) {
  if (!isOpen) {
    return null;
  }

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const handleSubmit = async (event) => {
    const isSuccess = await onSubmitCreateUser(event);
    if (isSuccess) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" role="presentation" onClick={onClose}>
      <div className="modal-card create-user-modal-card" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
        <h3>Create User</h3>
        <p className="modal-note">Add a new user account.</p>
        <CreateUserForm
          createUserData={createUserData}
          isCreatingUser={isCreatingUser}
          availableRoles={availableRoles}
          onClose={onClose}
          onChangeCreateUser={onChangeCreateUser}
          onSubmitCreateUser={handleSubmit}
        />
      </div>
    </div>
  );
}

export default CreateUserModal;
