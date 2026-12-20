
import { useState } from "react";
import "./App.css";

import CustomerDashboard from "./CustomerDashboard";
import PharmacyDashboard from "./PharmacyDashboard";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [role, setRole] = useState("customer");
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isCustomerDashboard, setIsCustomerDashboard] = useState(false);
  const [isPharmacyDashboard, setIsPharmacyDashboard] = useState(false);
  const [isAdminDashboard, setIsAdminDashboard] = useState(false);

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

  // LOGIN AND REGISTRATION
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSubmitting) return;

    const form = e.currentTarget;

    const fullName = form.elements.fullName?.value.trim();
    const pharmacyName = form.elements.pharmacyName?.value.trim();
    const ownerName = form.elements.ownerName?.value.trim();
    const phone = form.elements.phone?.value.trim();
    const address = form.elements.address?.value.trim();
    const email = form.elements.email.value.trim();
    const password = form.elements.password.value;
    const confirmPassword = form.elements.confirmPassword?.value;

    // ADMIN REGISTRATION IS NOT ALLOWED
    if (isAdmin && isRegister) {
      setError("Admin registration is not allowed.");
      return;
    }

    // REGISTRATION VALIDATION
    if (isRegister) {
      if (password !== confirmPassword) {
        setError("Passwords do not match. Please try again.");
        return;
      }

      if (password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }
    }

    const backendRole =
      role === "customer"
        ? "patient"
        : role === "pharmacy"
          ? "pharmacy"
          : "admin";

    let payload;

    // ADMIN LOGIN PAYLOAD
    if (isAdmin) {
      payload = {
        email,
        password,
      };
    } else if (isRegister) {
      // CUSTOMER REGISTRATION
      if (role === "customer") {
        payload = {
          role: backendRole,
          fullName,
          email,
          password,
          phone,
        };
      } else {
        // PHARMACY REGISTRATION
        payload = {
          role: backendRole,
          pharmacyName,
          ownerName,
          email,
          password,
          phone,
          address,
        };
      }
    } else {
      // CUSTOMER / PHARMACY LOGIN
      payload = {
        role: backendRole,
        email,
        password,
      };
    }

    setIsSubmitting(true);

    try {
      // SELECT BACKEND ENDPOINT
      const endpoint = isAdmin
        ? "admin/login"
        : `auth/${isRegister ? "register" : "login"}`;

      const response = await fetch(
        `http://localhost:5000/api/${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Something went wrong."
        );
      }

      // REGISTRATION SUCCESS
      if (isRegister) {
        setError("");

        alert(
          data.message ||
            "Registration successful. Please login."
        );

        setMode("login");
        form.reset();
        setShowPassword(false);
        setShowConfirmPassword(false);
        return;
      }

      // LOGIN RESPONSE VALIDATION
      if (!data.token || !data.user) {
        throw new Error("Login response is incomplete.");
      }

      // VERIFY ACTUAL BACKEND ROLE
      const actualRole = data.user.role;

      if (
        (role === "customer" && actualRole !== "patient") ||
        (role === "pharmacy" && actualRole !== "pharmacy") ||
        (role === "admin" && actualRole !== "admin")
      ) {
        throw new Error(
          "Your account type does not match the selected role."
        );
      }

      // STORE TOKEN AND USER AFTER SUCCESSFUL LOGIN
      localStorage.setItem("medifindToken", data.token);
      localStorage.setItem(
        "medifindUser",
        JSON.stringify(data.user)
      );

      // OPEN CORRECT DASHBOARD
      if (actualRole === "patient") {
        setIsCustomerDashboard(true);
      } else if (actualRole === "pharmacy") {
        setIsPharmacyDashboard(true);
      } else if (actualRole === "admin") {
        setIsAdminDashboard(true);
      }
    } catch (err) {
      setError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // LOGOUT
  const handleLogout = (dashboard) => {
    localStorage.removeItem("medifindToken");
    localStorage.removeItem("medifindUser");

    setIsCustomerDashboard(false);
    setIsPharmacyDashboard(false);
    setIsAdminDashboard(false);

    setRole(dashboard);
    setMode("login");
    setError("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  // CUSTOMER DASHBOARD
  if (isCustomerDashboard) {
    return (
      <CustomerDashboard
        onLogout={() => handleLogout("customer")}
      />
    );
  }

  // PHARMACY DASHBOARD
  if (isPharmacyDashboard) {
    return (
      <PharmacyDashboard
        onLogout={() => handleLogout("pharmacy")}
      />
    );
  }

  // ADMIN DASHBOARD
  if (isAdminDashboard) {
    return (
      <AdminDashboard
        onLogout={() => handleLogout("admin")}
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
                {isRegister
                  ? "Create your account"
                  : "Welcome back"}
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
                <option value="customer">
                  Customer / Patient
                </option>
                <option value="pharmacy">
                  Pharmacy User
                </option>
                <option value="admin">
                  Administrator
                </option>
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
                    <label htmlFor="pharmacyName">
                      Pharmacy Name
                    </label>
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
                    <label htmlFor="address">
                      Pharmacy Address
                    </label>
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
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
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
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      placeholder="Re-enter your password"
                      minLength="8"
                      required
                    />

                    <button
                      type="button"
                      className="show-password"
                      onClick={() =>
                        setShowConfirmPassword(
                          !showConfirmPassword
                        )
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

                  {!isAdmin && (
                    <a href="#forgot">Forgot password?</a>
                  )}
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
                <div className="error-message" role="alert">
                  {error}
                </div>
              )}

              {/* SUBMIT BUTTON */}
              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Please wait..."
                  : isRegister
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
                    setShowPassword(false);
                    setShowConfirmPassword(false);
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
