import { useState } from "react";
import PasswordVisibilityIcon from "../common/PasswordVisibilityIcon";

function LoginPage({ formData, isSubmitting, onChange, onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="auth-layout">
      <div className="auth-panel branding">
        <div className="brand-topline">
          <p className="brand-kicker">Automobile Service Center</p>
        </div>
        <h1>Run the workshop from one calm, modern dashboard.</h1>
        <p className="brand-copy">
          Secure access for service teams to manage vehicles, staff workflows, and service progress
          with clarity.
        </p>
        <div className="role-list">
          <span>Superadmin</span>
          <span>Service Manager</span>
          <span>Service Incharge</span>
          <span>Mechanic</span>
        </div>
        <div className="brand-stats">
          <article>
            <strong>128</strong>
            <span>Active jobs tracked</span>
          </article>
          <article>
            <strong>24/7</strong>
            <span>Team visibility</span>
          </article>
          <article>
            <strong>4</strong>
            <span>Role-based workspaces</span>
          </article>
        </div>
      </div>

      <div className="auth-panel form-panel">
        <div className="form-header">
          <span className="form-eyebrow">Authorized access</span>
          <h2>Sign in</h2>
          <p>
            Only Superadmin, Service Manager, Service Incharge, and Mechanic accounts can
            access this portal.
          </p>
        </div>

        <form onSubmit={onSubmit} className="login-form">
          <label htmlFor="email">
            Email address <span className="required-star">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="name@autocarehub.com"
            value={formData.email}
            onChange={onChange}
            required
          />

          <label htmlFor="password">
            Password <span className="required-star">*</span>
          </label>
          <div className="password-input-wrap">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={formData.password}
              onChange={onChange}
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

          <div className="form-options">
            <label className="checkbox-wrap">
              <input
                name="rememberMe"
                type="checkbox"
                checked={formData.rememberMe}
                onChange={onChange}
              />
              <span>Remember me</span>
            </label>
            <button type="button" className="link-button">
              Forgot password?
            </button>
          </div>

          <button type="submit" className="primary-btn" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
