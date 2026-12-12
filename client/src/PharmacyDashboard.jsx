
import { useState } from "react";
import "./PharmacyDashboard.css";

const initialMedicines = [
  {
    id: 1,
    name: "Paracetamol",
    category: "Pain Relief",
    quantity: 120,
    price: 15,
    status: "In Stock",
  },
  {
    id: 2,
    name: "Cetirizine",
    category: "Allergy",
    quantity: 8,
    price: 10,
    status: "Low Stock",
  },
  {
    id: 3,
    name: "Vitamin C",
    category: "Supplement",
    quantity: 65,
    price: 25,
    status: "In Stock",
  },
  {
    id: 4,
    name: "Amoxicillin",
    category: "Antibiotic",
    quantity: 0,
    price: 30,
    status: "Out of Stock",
  },
];

function PharmacyDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");
  const [medicines, setMedicines] = useState(initialMedicines);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  // Update Stock and Price Modal
  const [selectedMedicine, setSelectedMedicine] = useState(null);

  const [stockForm, setStockForm] = useState({
    quantity: "",
    price: "",
    reason: "Stock Added",
  });

  // Add Medicine Form
  const [newMedicine, setNewMedicine] = useState({
    name: "",
    category: "",
    quantity: "",
    price: "",
  });

  // Dashboard Statistics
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

  // Medicine Status
  const getStatus = (quantity) => {
    if (quantity === 0) return "Out of Stock";
    if (quantity <= 10) return "Low Stock";
    return "In Stock";
  };

  // Add Medicine
  const addMedicine = (e) => {
    e.preventDefault();

    const medicine = {
      id: Date.now(),
      name: newMedicine.name.trim(),
      category: newMedicine.category.trim(),
      quantity: Number(newMedicine.quantity),
      price: Number(newMedicine.price),
      status: getStatus(Number(newMedicine.quantity)),
    };

    setMedicines((previous) => [...previous, medicine]);

    setNewMedicine({
      name: "",
      category: "",
      quantity: "",
      price: "",
    });

    setShowForm(false);
  };

  // Open Update Modal
  const updateStock = (id) => {
    const medicine = medicines.find((item) => item.id === id);

    if (!medicine) return;

    setSelectedMedicine(medicine);

    setStockForm({
      quantity: String(medicine.quantity),
      price: String(medicine.price),
      reason: "Stock Added",
    });
  };

  // Save Updated Quantity and Price
  const saveStockUpdate = (e) => {
    e.preventDefault();

    const quantity = Number(stockForm.quantity);
    const price = Number(stockForm.price);

    if (!Number.isInteger(quantity) || quantity < 0) {
      alert("Please enter a valid whole stock quantity.");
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

    setMedicines((previous) =>
      previous.map((medicine) =>
        medicine.id === selectedMedicine.id
          ? {
              ...medicine,
              quantity,
              price,
              status: getStatus(quantity),
            }
          : medicine
      )
    );

    setSelectedMedicine(null);

    setStockForm({
      quantity: "",
      price: "",
      reason: "Stock Added",
    });
  };

  // Delete Medicine
  const deleteMedicine = (id) => {
    if (!window.confirm("Are you sure you want to delete this medicine?")) {
      return;
    }

    setMedicines((previous) =>
      previous.filter((medicine) => medicine.id !== id)
    );
  };

  // Search Medicines
  const filteredMedicines = medicines.filter((medicine) =>
    medicine.name.toLowerCase().includes(search.toLowerCase())
  );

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
              className={activePage === item.name ? "active" : ""}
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

          <button className="pharmacy-logout" onClick={onLogout}>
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
              <form className="medicine-form" onSubmit={addMedicine}>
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

                <button className="pharmacy-primary-btn" type="submit">
                  Save Medicine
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
              placeholder="Search medicine..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <MedicineTable
              medicines={filteredMedicines}
              onUpdate={updateStock}
              onDelete={deleteMedicine}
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
          </section>
        )}

        {/* NOTIFICATIONS */}
        {activePage === "Notifications" && (
          <section className="pharmacy-content-card">
            <h2>Notifications</h2>
            <p>Your stock-related updates</p>

            {lowStock + outOfStock === 0 ? (
              <p>No stock alerts at the moment.</p>
            ) : (
              medicines
                .filter((m) => m.quantity <= 10)
                .map((medicine) => (
                  <div className="alert-row" key={medicine.id}>
                    <div>
                      <strong>{medicine.name}</strong>
                      <p>
                        {medicine.quantity === 0
                          ? "This medicine is out of stock."
                          : "This medicine is running low."}
                      </p>
                    </div>
                  </div>
                ))
            )}
          </section>
        )}

        {/* PHARMACY PROFILE */}
        {activePage === "Pharmacy Profile" && (
          <section className="pharmacy-content-card">
            <h2>Pharmacy Profile</h2>
            <p>Manage your pharmacy information</p>

            <div className="profile-details">
              <div>
                <span>Pharmacy Name</span>
                <strong>Your Pharmacy Name</strong>
              </div>
              <div>
                <span>Owner Name</span>
                <strong>Pharmacy Owner</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>pharmacy@example.com</strong>
              </div>
              <div>
                <span>Address</span>
                <strong>Kathmandu, Nepal</strong>
              </div>
            </div>

            <p className="demo-note">
              These are sample profile details. We will connect real
              pharmacy information later.
            </p>
          </section>
        )}

        <footer className="pharmacy-footer">
          MediFind Pharmacy Portal · Manage your stock responsibly
        </footer>
      </main>

      {/* UPDATE STOCK AND PRICE MODAL */}
      {selectedMedicine && (
        <div
          className="stock-modal-overlay"
          onClick={() => setSelectedMedicine(null)}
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
                  Update medicine quantity and selling price.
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
                  placeholder="Enter new quantity"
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
                  placeholder="Enter medicine price"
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
                >
                  Save Changes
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
function MedicineTable({ medicines, onUpdate, onDelete }) {
  return (
    <div className="medicine-table-wrapper">
      <table className="medicine-table">
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {medicines.length === 0 ? (
            <tr>
              <td colSpan="6">No medicines found.</td>
            </tr>
          ) : (
            medicines.map((medicine) => (
              <tr key={medicine.id}>
                <td>
                  <strong>{medicine.name}</strong>
                </td>

                <td>{medicine.category}</td>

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
                    {medicine.status}
                  </span>
                </td>

                <td>
                  <div className="table-actions">
                    <button onClick={() => onUpdate(medicine.id)}>
                      Update
                    </button>

                    <button onClick={() => onDelete(medicine.id)}>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default PharmacyDashboard;
