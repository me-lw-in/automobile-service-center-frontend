import { useState } from "react";
import PasswordVisibilityIcon from "../common/PasswordVisibilityIcon";

function CreateUserForm({
  createUserData,
  isCreatingUser,
  availableRoles = [],
  onClose,
  onChangeCreateUser,
  onSubmitCreateUser,
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const isFormComplete =
    createUserData.name.trim() &&
    createUserData.phone.trim() &&
    createUserData.roleName.trim() &&
    createUserData.email.trim() &&
    createUserData.password.trim() &&
    createUserData.confirmPassword.trim();

  return (
    <form className="create-user-form" onSubmit={onSubmitCreateUser}>
      <div className="create-user-grid">
        <div className="form-field">
          <label htmlFor="name">
            Name <span className="required-star">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter full name"
            value={createUserData.name}
            onChange={onChangeCreateUser}
            minLength={2}
            maxLength={50}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="phone">
            Phone <span className="required-star">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="text"
            inputMode="numeric"
            pattern="\d{10}"
            placeholder="10 digit phone number"
            value={createUserData.phone}
            onChange={onChangeCreateUser}
            maxLength={10}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="roleName">
            Role <span className="required-star">*</span>
          </label>
          <select
            id="roleName"
            name="roleName"
            value={createUserData.roleName}
            onChange={onChangeCreateUser}
            required
          >
            <option value="">Select role</option>
            {availableRoles.length > 0
              ? availableRoles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))
              : [
                  "CUSTOMER",
                  "MECHANIC",
                  "SERVICE_INCHARGE",
                  "SERVICE_MANAGER",
                  "SUPER_ADMIN",
                ].map((roleName) => (
                  <option key={roleName} value={roleName}>
                    {roleName}
                  </option>
                ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="email">
            Email <span className="required-star">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter email address"
            value={createUserData.email}
            onChange={onChangeCreateUser}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="password">
            Password <span className="required-star">*</span>
          </label>
          <div className="password-input-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              value={createUserData.password}
              onChange={onChangeCreateUser}
              minLength={6}
              maxLength={100}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <PasswordVisibilityIcon isVisible={showPassword} />
            </button>
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="confirmPassword">
            Confirm Password <span className="required-star">*</span>
          </label>
          <div className="password-input-wrap">
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Re-enter password"
              value={createUserData.confirmPassword}
              onChange={onChangeCreateUser}
              minLength={6}
              maxLength={100}
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
            >
              <PasswordVisibilityIcon isVisible={showConfirmPassword} />
            </button>
          </div>
        </div>
      </div>

      <div className="modal-actions compact-modal-actions">
        <button type="button" className="cancel-btn" onClick={onClose} disabled={isCreatingUser}>
          Cancel
        </button>
        <button type="submit" className="create-btn" disabled={isCreatingUser || !isFormComplete}>
          {isCreatingUser ? "Creating User..." : "Create User"}
        </button>
      </div>
    </form>
  );
}

export default CreateUserForm;
