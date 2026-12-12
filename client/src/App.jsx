
import { useState } from "react";
import "./App.css";
import CustomerDashboard from "./CustomerDashboard";
import PharmacyDashboard from "./PharmacyDashboard";

function App() {
  const [role, setRole] = useState("customer");
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");

  const [isCustomerDashboard, setIsCustomerDashboard] = useState(false);
  const [isPharmacyDashboard, setIsPharmacyDashboard] = useState(false);

  const isAdmin = role === "admin";
  const isRegister = mode === "register";

  const roleDetails = {
    customer: {
      title: "Customer / Patient",
      description: "Find medicines and nearby pharmacies easily.",
    },
    pharmacy: {
      title: "Pharmacy User",
      description: "Manage your pharmacy and medicine inventory.",
    },
    admin: {
      title: "Administrator",
      description: "Manage and monitor the MediFind platform.",
    },
  };

  const handleRoleChange = (e) => {
    setRole(e.target.value);
    setMode("login");
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const form = e.currentTarget;
    const password = form.elements.password.value;

    if (isRegister) {
      const confirmPassword =
        form.elements.confirmPassword.value;

      if (password !== confirmPassword) {
        setError("Passwords do not match. Please try again.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }
    }

    // Customer dashboard demo navigation
    if (role === "customer" && mode === "login") {
      setIsCustomerDashboard(true);
      return;
    }

    // Pharmacy dashboard demo navigation
    if (role === "pharmacy" && mode === "login") {
      setIsPharmacyDashboard(true);
      return;
    }

    // Admin and registration demo
    alert(
      `${roleDetails[role].title} ${mode} UI is ready. Backend connection will be added later.`
    );
  };

  // CUSTOMER DASHBOARD
  if (isCustomerDashboard) {
    return (
      <CustomerDashboard
        onLogout={() => {
          setIsCustomerDashboard(false);
          setRole("customer");
          setMode("login");
          setError("");
        }}
      />
    );
  }

  // PHARMACY DASHBOARD
  if (isPharmacyDashboard) {
    return (
      <PharmacyDashboard
        onLogout={() => {
          setIsPharmacyDashboard(false);
          setRole("pharmacy");
          setMode("login");
          setError("");
        }}
      />
    );
  }

  return (
    <main className="auth-page">
      <div className="auth-container">

        {/* LEFT WELCOME SECTION */}
        <section className="welcome-section">
          <div className="brand">
            <div className="brand-icon">M</div>
            <span>MediFind</span>
          </div>

          <div className="welcome-content">
            <span className="welcome-tag">
              YOUR HEALTH, OUR PRIORITY
            </span>

            <h1>
              Find your medicine.
              <br />
              <span>Without the search.</span>
            </h1>

            <p>
              Discover nearby pharmacies and check medicine availability
              before you leave home.
            </p>

            <div className="welcome-features">
              <div className="feature">
                <span>✓</span>
                <div>
                  <strong>Find nearby pharmacies</strong>
                  <small>
                    Search for medicines around your location.
                  </small>
                </div>
              </div>

              <div className="feature">
                <span>✓</span>
                <div>
                  <strong>Check medicine availability</strong>
                  <small>
                    Know which pharmacies have your medicine.
                  </small>
                </div>
              </div>

              <div className="feature">
                <span>✓</span>
                <div>
                  <strong>Save your time</strong>
                  <small>
                    A simpler way to find essential medicines.
                  </small>
                </div>
              </div>
            </div>
          </div>

          <div className="welcome-footer">
            Making medicine discovery easier in Nepal.
          </div>
        </section>

        {/* RIGHT AUTHENTICATION SECTION */}
        <section className="form-section">
          <div className="form-wrapper">

            <div className="mobile-brand">
              <div className="brand-icon">M</div>
              <span>MediFind</span>
            </div>

            <div className="form-heading">
              <span className="form-label">GET STARTED</span>

              <h2>
                {isRegister ? "Create your account" : "Welcome back"}
              </h2>

              <p>
                {isRegister
                  ? "Enter your details to get started with MediFind."
                  : "Sign in to continue to your MediFind account."}
              </p>
            </div>

            {/* ROLE SELECTION */}
            <div className="role-selection">
              <div className="role-heading">
                <div>
                  <label htmlFor="role">CONTINUE AS</label>
                  <p>Choose your account type</p>
                </div>

                <div className="role-icon">
                  {role === "customer" && "👤"}
                  {role === "pharmacy" && "🏥"}
                  {role === "admin" && "🛡"}
                </div>
              </div>

              <select
                id="role"
                className="role-select"
                value={role}
                onChange={handleRoleChange}
              >
                <option value="customer">Customer / Patient</option>
                <option value="pharmacy">Pharmacy User</option>
                <option value="admin">Administrator</option>
              </select>

              <p className="role-helper">
                {roleDetails[role].description}
              </p>
            </div>

            {/* LOGIN / SIGNUP TABS */}
            {!isAdmin && (
              <div className="auth-tabs">
                <button
                  type="button"
                  className={mode === "login" ? "active" : ""}
                  onClick={() => {
                    setMode("login");
                    setError("");
                  }}
                >
                  Login
                </button>

                <button
                  type="button"
                  className={mode === "register" ? "active" : ""}
                  onClick={() => {
                    setMode("register");
                    setError("");
                  }}
                >
                  Sign Up
                </button>
              </div>
            )}

            {isAdmin && (
              <div className="admin-notice">
                <span>🔒</span>
                Authorized administrators only
              </div>
            )}

            {/* AUTHENTICATION FORM */}
            <form onSubmit={handleSubmit}>

              {/* CUSTOMER REGISTRATION */}
              {isRegister && role === "customer" && (
                <>
                  <div className="field-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="Enter your phone number"
                      required
                    />
                  </div>
                </>
              )}

              {/* PHARMACY REGISTRATION */}
              {isRegister && role === "pharmacy" && (
                <>
                  <div className="field-group">
                    <label htmlFor="pharmacyName">Pharmacy Name</label>
                    <input
                      id="pharmacyName"
                      name="pharmacyName"
                      type="text"
                      placeholder="Enter pharmacy name"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="ownerName">
                      Owner / Contact Person
                    </label>
                    <input
                      id="ownerName"
                      name="ownerName"
                      type="text"
                      placeholder="Enter owner's name"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="Enter phone number"
                      required
                    />
                  </div>

                  <div className="field-group">
                    <label htmlFor="address">Pharmacy Address</label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      placeholder="Enter pharmacy address"
                      required
                    />
                  </div>
                </>
              )}

              {/* EMAIL */}
              <div className="field-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </div>

              {/* PASSWORD */}
              <div className="field-group">
                <label htmlFor="password">Password</label>

                <div className="password-wrapper">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    minLength="8"
                    required
                  />

                  <button
                    type="button"
                    className="show-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              {isRegister && (
                <div className="field-group">
                  <label htmlFor="confirmPassword">
                    Confirm Password
                  </label>

                  <div className="password-wrapper">
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      minLength="8"
                      required
                    />

                    <button
                      type="button"
                      className="show-password"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </div>
              )}

              {/* REMEMBER AND FORGOT PASSWORD */}
              {!isRegister && (
                <div className="form-options">
                  <label className="remember">
                    <input type="checkbox" />
                    Remember me
                  </label>

                  <a href="#forgot">Forgot password?</a>
                </div>
              )}

              {/* TERMS AND CONDITIONS */}
              {isRegister && (
                <label className="terms">
                  <input type="checkbox" required />
                  <span>
                    I agree to the Terms and Conditions.
                  </span>
                </label>
              )}

              {/* ERROR MESSAGE */}
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button type="submit" className="submit-btn">
                {isRegister
                  ? role === "pharmacy"
                    ? "Register Pharmacy"
                    : "Create Account"
                  : isAdmin
                    ? "Login as Admin"
                    : role === "pharmacy"
                      ? "Login as Pharmacy"
                      : "Login to MediFind"}

                <span>→</span>
              </button>
            </form>

            {/* PHARMACY VERIFICATION MESSAGE */}
            {role === "pharmacy" && isRegister && (
              <div className="verification-note">
                Your pharmacy account may require admin verification
                before accessing all features.
              </div>
            )}

            {/* SWITCH LOGIN / SIGNUP */}
            {!isAdmin && (
              <p className="switch-text">
                {isRegister
                  ? "Already have an account?"
                  : "Don't have an account?"}

                <button
                  type="button"
                  onClick={() => {
                    setMode(isRegister ? "login" : "register");
                    setError("");
                  }}
                >
                  {isRegister ? "Login" : "Sign Up"}
                </button>
              </p>
            )}

            <p className="copyright">
              © 2026 MediFind. All rights reserved.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}

export default App;
