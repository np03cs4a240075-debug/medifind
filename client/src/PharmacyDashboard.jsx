
import { useEffect, useState } from "react";
import "./PharmacyDashboard.css";

const API_URL = "http://localhost:5000/api";

const initialProfile = {
  pharmacyName: "",
  contactNumber: "",
  email: "",
  openingTime: "07:30",
  closingTime: "21:00",
  location: "",
};

const emptyMedicine = {
  name: "",
  category: "",
  quantity: "",
  price: "",
  batchNumber: "",
  expiryDate: "",
};

function PharmacyDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const [pharmacyProfile, setPharmacyProfile] =
    useState(initialProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const [stockForm, setStockForm] = useState({
    quantity: "",
    price: "",
    reason: "Stock Added",
    batchNumber: "",
    expiryDate: "",
  });

  const [newMedicine, setNewMedicine] = useState(emptyMedicine);

  // Get token saved during pharmacy login
  const getToken = () => localStorage.getItem("medifindToken");

  // Common API request function
  const apiRequest = async (endpoint, options = {}) => {
    const token = getToken();

    if (!token) {
      throw new Error("Please login again. Authentication token not found.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong.");
    }

    return data;
  };

  // Convert database medicine into frontend format
  const formatMedicine = (medicine) => ({
    id: medicine._id,
    name: medicine.medicineName || "",
    genericName: medicine.genericName || "",
    category: medicine.category || "",
    manufacturer: medicine.manufacturer || "",
    description: medicine.description || "",
    quantity: Number(medicine.quantity || 0),
    price: Number(medicine.price || 0),
    batchNumber: medicine.batchNumber || "",
    expiryDate: medicine.expiryDate
      ? String(medicine.expiryDate).slice(0, 10)
      : "",
  });

  // Fetch pharmacy inventory from MongoDB
  const fetchMedicines = async () => {
    try {
      setError("");
      setLoading(true);

      const data = await apiRequest("/medicines");

      setMedicines(
        (data.medicines || []).map(formatMedicine)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load inventory when dashboard opens
  useEffect(() => {
    fetchMedicines();
  }, []);

  // Stock status
  const getStatus = (quantity) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity <= 10) return "Low Stock";
    return "In Stock";
  };

  // Days remaining before expiry
  const getDaysUntilExpiry = (expiryDate) => {
    if (!expiryDate) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${expiryDate}T00:00:00`);

    return Math.ceil(
      (expiry - today) / (1000 * 60 * 60 * 24)
    );
  };

  // Expiry status
  const getExpiryStatus = (expiryDate) => {
    const days = getDaysUntilExpiry(expiryDate);

    if (days === null) return "No expiry date";
    if (days < 0) return "Expired";
    if (days <= 30) return "Expiring Soon";

    return "Valid";
  };

  // Dashboard calculations
  const totalStock = medicines.reduce(
    (total, medicine) => total + medicine.quantity,
    0
  );

  const lowStock = medicines.filter(
    (medicine) =>
      medicine.quantity > 0 && medicine.quantity <= 10
  ).length;

  const outOfStock = medicines.filter(
    (medicine) => medicine.quantity === 0
  ).length;

  const expiringSoon = medicines.filter(
    (medicine) =>
      getExpiryStatus(medicine.expiryDate) === "Expiring Soon"
  ).length;

  const expiredMedicines = medicines.filter(
    (medicine) =>
      getExpiryStatus(medicine.expiryDate) === "Expired"
  ).length;

  // Add medicine through backend
  const addMedicine = async (e) => {
    e.preventDefault();

    const quantity = Number(newMedicine.quantity);
    const price = Number(newMedicine.price);

    if (!Number.isInteger(quantity) || quantity < 0) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    if (!Number.isFinite(price) || price < 0) {
      alert("Please enter a valid price.");
      return;
    }

    try {
      setSaving(true);

      const data = await apiRequest("/medicines", {
        method: "POST",
        body: JSON.stringify({
          medicineName: newMedicine.name.trim(),
          category: newMedicine.category.trim(),
          quantity,
          price,
          batchNumber: newMedicine.batchNumber.trim(),
          expiryDate: newMedicine.expiryDate || null,
        }),
      });

      setMedicines((previous) => [
        formatMedicine(data.medicine),
        ...previous,
      ]);

      setNewMedicine(emptyMedicine);
      setShowForm(false);

      alert("Medicine added successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Open update modal
  const updateStock = (id) => {
    const medicine = medicines.find(
      (item) => item.id === id
    );

    if (!medicine) return;

    setSelectedMedicine(medicine);

    setStockForm({
      quantity: String(medicine.quantity),
      price: String(medicine.price),
      reason: "Stock Added",
      batchNumber: medicine.batchNumber || "",
      expiryDate: medicine.expiryDate || "",
    });
  };

  // Update medicine through backend
  const saveStockUpdate = async (e) => {
    e.preventDefault();

    const quantity = Number(stockForm.quantity);
    const price = Number(stockForm.price);

    if (!Number.isInteger(quantity) || quantity < 0) {
      alert("Please enter a valid stock quantity.");
      return;
    }

    if (
      stockForm.price.trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      alert("Please enter a valid medicine price.");
      return;
    }

    try {
      setSaving(true);

      const data = await apiRequest(
        `/medicines/${selectedMedicine.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            quantity,
            price,
            batchNumber: stockForm.batchNumber.trim(),
            expiryDate: stockForm.expiryDate || null,
          }),
        }
      );

      setMedicines((previous) =>
        previous.map((medicine) =>
          medicine.id === selectedMedicine.id
            ? formatMedicine(data.medicine)
            : medicine
        )
      );

      setSelectedMedicine(null);
      alert("Medicine updated successfully!");
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Delete medicine through backend
  const deleteMedicine = async (id) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this medicine?"
      )
    ) {
      return;
    }

    try {
      await apiRequest(`/medicines/${id}`, {
        method: "DELETE",
      });

      setMedicines((previous) =>
        previous.filter((medicine) => medicine.id !== id)
      );

      alert("Medicine deleted successfully!");
    } catch (err) {
      alert(err.message);
    }
  };

  // Search inventory
  const filteredMedicines = medicines.filter((medicine) =>
    `${medicine.name} ${medicine.batchNumber || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Pharmacy profile information
  const savePharmacyProfile = (e) => {
    e.preventDefault();

    setProfileSaved(true);
    alert("Pharmacy information saved successfully!");
  };

  const navigation = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Medicine Inventory", icon: "▤" },
    { name: "Stock Alerts", icon: "⚑" },
    { name: "Notifications", icon: "♧" },
    { name: "Pharmacy Profile", icon: "♙" },
  ];

  return (
    <div className="pharmacy-layout">
      {/* SIDEBAR */}
      <aside className="pharmacy-sidebar">
        <div className="pharmacy-brand">
          <div className="pharmacy-logo">M</div>
          <div>
            <h2>MediFind</h2>
            <span>Pharmacy Portal</span>
          </div>
        </div>

        <div className="pharmacy-nav-label">MENU</div>

        <nav className="pharmacy-nav">
          {navigation.map((item) => (
            <button
              key={item.name}
              className={
                activePage === item.name ? "active" : ""
              }
              onClick={() => {
                setActivePage(item.name);
                setShowForm(false);
              }}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="pharmacy-sidebar-bottom">
          <p>Need help managing your stock?</p>
          <span>Contact MediFind Support</span>

          <button
            className="pharmacy-logout"
            onClick={onLogout}
          >
            ↪ Log Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="pharmacy-main">
        <header className="pharmacy-topbar">
          <div>
            <p>Pharmacy Management</p>
            <h2>{activePage}</h2>
          </div>

          <div className="pharmacy-user">
            <div className="pharmacy-avatar">P</div>
            <div>
              <strong>Pharmacy Owner</strong>
              <span>Pharmacy Account</span>
            </div>
          </div>
        </header>

        {error && (
          <div className="alert-row">
            <div>
              <strong>Inventory error</strong>
              <p>{error}</p>
            </div>
            <button onClick={fetchMedicines}>Retry</button>
          </div>
        )}

        {loading ? (
          <section className="pharmacy-content-card">
            <p>Loading your pharmacy inventory...</p>
          </section>
        ) : (
          <>
            {/* DASHBOARD */}
            {activePage === "Dashboard" && (
              <>
                <section className="pharmacy-welcome">
                  <div>
                    <span>PHARMACY OVERVIEW</span>
                    <h1>Welcome back!</h1>
                    <p>
                      Manage your medicines and keep your stock
                      information up to date.
                    </p>
                  </div>

                  <div className="welcome-icon">✚</div>
                </section>

                <section className="pharmacy-stats">
                  <div className="pharmacy-stat-card">
                    <span>Total Medicines</span>
                    <h2>{medicines.length}</h2>
                    <small>Registered medicines</small>
                  </div>

                  <div className="pharmacy-stat-card">
                    <span>Total Stock Units</span>
                    <h2>{totalStock}</h2>
                    <small>Available quantity</small>
                  </div>

                  <div className="pharmacy-stat-card warning-card">
                    <span>Low Stock</span>
                    <h2>{lowStock}</h2>
                    <small>Medicines need restocking</small>
                  </div>

                  <div className="pharmacy-stat-card danger-card">
                    <span>Out of Stock</span>
                    <h2>{outOfStock}</h2>
                    <small>Currently unavailable</small>
                  </div>

                  <div className="pharmacy-stat-card warning-card">
                    <span>Expiring Soon</span>
                    <h2>{expiringSoon}</h2>
                    <small>Within next 30 days</small>
                  </div>

                  <div className="pharmacy-stat-card danger-card">
                    <span>Expired Medicines</span>
                    <h2>{expiredMedicines}</h2>
                    <small>Remove from available stock</small>
                  </div>
                </section>

                <section className="pharmacy-content-card">
                  <div className="pharmacy-section-heading">
                    <div>
                      <h2>Recent Inventory</h2>
                      <p>Overview of your medicine stock</p>
                    </div>

                    <button
                      className="pharmacy-primary-btn"
                      onClick={() => {
                        setActivePage("Medicine Inventory");
                        setShowForm(true);
                      }}
                    >
                      + Add Medicine
                    </button>
                  </div>

                  <MedicineTable
                    medicines={medicines.slice(0, 4)}
                    onUpdate={updateStock}
                    onDelete={deleteMedicine}
                    getStatus={getStatus}
                    getExpiryStatus={getExpiryStatus}
                    getDaysUntilExpiry={getDaysUntilExpiry}
                  />
                </section>
              </>
            )}

            {/* MEDICINE INVENTORY */}
            {activePage === "Medicine Inventory" && (
              <section className="pharmacy-content-card">
                <div className="pharmacy-section-heading">
                  <div>
                    <h2>Medicine Inventory</h2>
                    <p>Manage all your registered medicines</p>
                  </div>

                  <button
                    className="pharmacy-primary-btn"
                    onClick={() => setShowForm(!showForm)}
                  >
                    + Add Medicine
                  </button>
                </div>

                {showForm && (
                  <form
                    className="medicine-form"
                    onSubmit={addMedicine}
                  >
                    <h3>Add New Medicine</h3>

                    <input
                      placeholder="Medicine name"
                      value={newMedicine.name}
                      onChange={(e) =>
                        setNewMedicine({
                          ...newMedicine,
                          name: e.target.value,
                        })
                      }
                      required
                    />

                    <input
                      placeholder="Category"
                      value={newMedicine.category}
                      onChange={(e) =>
                        setNewMedicine({
                          ...newMedicine,
                          category: e.target.value,
                        })
                      }
                      required
                    />

                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Stock quantity"
                      value={newMedicine.quantity}
                      onChange={(e) =>
                        setNewMedicine({
                          ...newMedicine,
                          quantity: e.target.value,
                        })
                      }
                      required
                    />

                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Price (Rs.)"
                      value={newMedicine.price}
                      onChange={(e) =>
                        setNewMedicine({
                          ...newMedicine,
                          price: e.target.value,
                        })
                      }
                      required
                    />

                    <input
                      placeholder="Batch number"
                      value={newMedicine.batchNumber}
                      onChange={(e) =>
                        setNewMedicine({
                          ...newMedicine,
                          batchNumber: e.target.value,
                        })
                      }
                    />

                    <label className="expiry-input-label">
                      Expiry date
                      <input
                        type="date"
                        value={newMedicine.expiryDate}
                        onChange={(e) =>
                          setNewMedicine({
                            ...newMedicine,
                            expiryDate: e.target.value,
                          })
                        }
                      />
                    </label>

                    <button
                      className="pharmacy-primary-btn"
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? "Saving..." : "Save Medicine"}
                    </button>

                    <button
                      type="button"
                      className="pharmacy-cancel-btn"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </button>
                  </form>
                )}

                <input
                  className="pharmacy-search"
                  placeholder="Search medicine or batch number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <MedicineTable
                  medicines={filteredMedicines}
                  onUpdate={updateStock}
                  onDelete={deleteMedicine}
                  getStatus={getStatus}
                  getExpiryStatus={getExpiryStatus}
                  getDaysUntilExpiry={getDaysUntilExpiry}
                />
              </section>
            )}

            {/* STOCK ALERTS */}
            {activePage === "Stock Alerts" && (
              <section className="pharmacy-content-card">
                <h2>Stock Alerts</h2>
                <p>Medicines that need your attention</p>

                {medicines.filter((m) => m.quantity <= 10).length === 0 ? (
                  <p>All medicines have sufficient stock.</p>
                ) : (
                  medicines
                    .filter((m) => m.quantity <= 10)
                    .map((medicine) => (
                      <div className="alert-row" key={medicine.id}>
                        <div>
                          <strong>{medicine.name}</strong>
                          <p>{medicine.quantity} units remaining</p>
                        </div>

                        <span>{getStatus(medicine.quantity)}</span>

                        <button onClick={() => updateStock(medicine.id)}>
                          Update Stock
                        </button>
                      </div>
                    ))
                )}

                <div className="expiry-alert-section">
                  <h3>Expiry Alerts</h3>

                  {medicines.filter((m) => {
                    const status = getExpiryStatus(m.expiryDate);
                    return (
                      status === "Expired" ||
                      status === "Expiring Soon"
                    );
                  }).length === 0 ? (
                    <p>No expiry alerts.</p>
                  ) : (
                    medicines
                      .filter((m) => {
                        const status = getExpiryStatus(m.expiryDate);
                        return (
                          status === "Expired" ||
                          status === "Expiring Soon"
                        );
                      })
                      .map((medicine) => (
                        <div
                          className="expiry-alert-row"
                          key={`expiry-${medicine.id}`}
                        >
                          <div>
                            <strong>{medicine.name}</strong>
                            <p>
                              Batch: {medicine.batchNumber || "—"}
                              {" · "}
                              Expiry: {medicine.expiryDate || "—"}
                            </p>
                          </div>

                          <span
                            className={
                              getExpiryStatus(medicine.expiryDate) === "Expired"
                                ? "expired-label"
                                : "expiring-label"
                            }
                          >
                            {getExpiryStatus(medicine.expiryDate)}
                          </span>
                        </div>
                      ))
                  )}
                </div>
              </section>
            )}

            {/* NOTIFICATIONS */}
            {activePage === "Notifications" && (
              <section className="pharmacy-content-card">
                <h2>Notifications</h2>
                <p>Your stock-related updates</p>

                {medicines.filter((m) => m.quantity <= 10).length === 0 &&
                expiringSoon === 0 &&
                expiredMedicines === 0 ? (
                  <p>No notifications at the moment.</p>
                ) : (
                  <>
                    {medicines
                      .filter((m) => m.quantity <= 10)
                      .map((medicine) => (
                        <div
                          className="alert-row"
                          key={`stock-${medicine.id}`}
                        >
                          <div>
                            <strong>{medicine.name}</strong>
                            <p>
                              {medicine.quantity === 0
                                ? "This medicine is out of stock."
                                : "This medicine is running low."}
                            </p>
                          </div>
                        </div>
                      ))}

                    {medicines
                      .filter((medicine) => {
                        const status = getExpiryStatus(medicine.expiryDate);
                        return (
                          status === "Expired" ||
                          status === "Expiring Soon"
                        );
                      })
                      .map((medicine) => (
                        <div
                          className="expiry-alert-row"
                          key={`notification-expiry-${medicine.id}`}
                        >
                          <div>
                            <strong>{medicine.name}</strong>
                            <p>
                              {getExpiryStatus(medicine.expiryDate)}
                              {" · "}
                              Expiry: {medicine.expiryDate || "—"}
                            </p>
                          </div>
                        </div>
                      ))}
                  </>
                )}
              </section>
            )}

            {/* PHARMACY PROFILE */}
            {activePage === "Pharmacy Profile" && (
              <section className="pharmacy-content-card">
                <div className="pharmacy-section-heading">
                  <div>
                    <h2>Pharmacy Information</h2>
                    <p>
                      Add your pharmacy contact and location details.
                    </p>
                  </div>
                </div>

                <form
                  className="pharmacy-profile-form"
                  onSubmit={savePharmacyProfile}
                >
                  <div className="profile-form-grid">
                    {[
                      ["Pharmacy Name", "pharmacyName", "text"],
                      ["Contact Number", "contactNumber", "tel"],
                      ["Email Address", "email", "email"],
                      ["Location", "location", "text"],
                      ["Opening Time", "openingTime", "time"],
                      ["Closing Time", "closingTime", "time"],
                    ].map(([label, field, type]) => (
                      <div className="profile-form-group" key={field}>
                        <label>{label}</label>
                        <input
                          type={type}
                          value={pharmacyProfile[field]}
                          onChange={(e) => {
                            setPharmacyProfile({
                              ...pharmacyProfile,
                              [field]: e.target.value,
                            });
                            setProfileSaved(false);
                          }}
                          required
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    className="pharmacy-primary-btn profile-save-btn"
                  >
                    Save Pharmacy Information
                  </button>

                  {profileSaved && (
                    <p className="profile-success-message">
                      Pharmacy information saved successfully.
                    </p>
                  )}
                </form>

                <div className="pharmacy-information-preview">
                  <div>
                    <h3>Pharmacy Information</h3>
                    <p>Contact the pharmacy before making your visit.</p>
                  </div>

                  <div className="pharmacy-preview-details">
                    <span>
                      ☎ {pharmacyProfile.contactNumber || "Contact number not added"}
                    </span>
                    <span>
                      ✉ {pharmacyProfile.email || "Email not added"}
                    </span>
                    <span>
                      ◷ {pharmacyProfile.openingTime} - {pharmacyProfile.closingTime}
                    </span>
                    <span>
                      ⚑ {pharmacyProfile.location || "Location not added"}
                    </span>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        <footer className="pharmacy-footer">
          MediFind Pharmacy Portal · Manage your stock responsibly
        </footer>
      </main>

      {/* UPDATE MEDICINE MODAL */}
      {selectedMedicine && (
        <div
          className="stock-modal-overlay"
          onClick={() => !saving && setSelectedMedicine(null)}
        >
          <div
            className="stock-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="stock-modal-header">
              <div>
                <span>INVENTORY MANAGEMENT</span>
                <h2>Update Medicine</h2>
                <p>
                  Update quantity, price, batch and expiry date.
                </p>
              </div>

              <button
                className="stock-modal-close"
                type="button"
                onClick={() => setSelectedMedicine(null)}
              >
                ×
              </button>
            </div>

            <form onSubmit={saveStockUpdate}>
              <div className="stock-medicine-info">
                <div className="stock-medicine-icon">✚</div>
                <div>
                  <strong>{selectedMedicine.name}</strong>
                  <span>{selectedMedicine.category}</span>
                </div>
              </div>

              <div className="stock-current-info">
                <span>Current Available Stock</span>
                <strong>{selectedMedicine.quantity} units</strong>
              </div>

              <div className="stock-form-group">
                <label>New Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={stockForm.quantity}
                  onChange={(e) =>
                    setStockForm({
                      ...stockForm,
                      quantity: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="stock-form-group">
                <label>Medicine Price (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={stockForm.price}
                  onChange={(e) =>
                    setStockForm({
                      ...stockForm,
                      price: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="stock-form-group">
                <label>Batch Number</label>
                <input
                  type="text"
                  value={stockForm.batchNumber}
                  onChange={(e) =>
                    setStockForm({
                      ...stockForm,
                      batchNumber: e.target.value,
                    })
                  }
                />
              </div>

              <div className="stock-form-group">
                <label>Expiry Date</label>
                <input
                  type="date"
                  value={stockForm.expiryDate}
                  onChange={(e) =>
                    setStockForm({
                      ...stockForm,
                      expiryDate: e.target.value,
                    })
                  }
                />
              </div>

              <div className="stock-form-group">
                <label>Update Reason</label>
                <select
                  value={stockForm.reason}
                  onChange={(e) =>
                    setStockForm({
                      ...stockForm,
                      reason: e.target.value,
                    })
                  }
                >
                  <option>Stock Added</option>
                  <option>Stock Sold</option>
                  <option>Damaged / Expired</option>
                  <option>Stock Correction</option>
                  <option>Price Updated</option>
                </select>
              </div>

              <div className="stock-modal-actions">
                <button
                  type="button"
                  className="stock-modal-cancel"
                  onClick={() => setSelectedMedicine(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="stock-modal-save"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// MEDICINE TABLE
function MedicineTable({
  medicines,
  onUpdate,
  onDelete,
  getStatus,
  getExpiryStatus,
  getDaysUntilExpiry,
}) {
  return (
    <div className="medicine-table-wrapper">
      <table className="medicine-table">
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Category</th>
            <th>Batch Number</th>
            <th>Expiry Date</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Status</th>
            <th>Expiry Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {medicines.length === 0 ? (
            <tr>
              <td colSpan="9">No medicines found.</td>
            </tr>
          ) : (
            medicines.map((medicine) => {
              const expiryStatus = getExpiryStatus(
                medicine.expiryDate
              );

              const daysLeft = getDaysUntilExpiry(
                medicine.expiryDate
              );

              return (
                <tr key={medicine.id}>
                  <td>
                    <strong>{medicine.name}</strong>
                  </td>

                  <td>{medicine.category}</td>
                  <td>{medicine.batchNumber || "—"}</td>
                  <td>{medicine.expiryDate || "—"}</td>
                  <td>{medicine.quantity}</td>
                  <td>Rs. {Number(medicine.price).toFixed(2)}</td>

                  <td>
                    <span
                      className={`stock-status ${
                        medicine.quantity === 0
                          ? "out"
                          : medicine.quantity <= 10
                          ? "low"
                          : "available"
                      }`}
                    >
                      {getStatus(medicine.quantity)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`expiry-status ${
                        expiryStatus === "Expired"
                          ? "expired"
                          : expiryStatus === "Expiring Soon"
                          ? "expiring"
                          : "valid"
                      }`}
                    >
                      {expiryStatus}

                      {expiryStatus === "Expiring Soon" &&
                      daysLeft !== null
                        ? ` (${daysLeft} days)`
                        : ""}
                    </span>
                  </td>

                  <td>
                    <div className="table-actions">
                      <button
                        onClick={() => onUpdate(medicine.id)}
                      >
                        Update
                      </button>

                      <button
                        onClick={() => onDelete(medicine.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default PharmacyDashboard;
