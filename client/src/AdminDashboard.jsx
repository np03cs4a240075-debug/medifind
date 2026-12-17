
import { useState } from "react";
import "./AdminDashboard.css";

const initialPharmacies = [
  {
    id: 1,
    name: "City Care Pharmacy",
    owner: "Ram Sharma",
    email: "citycare@gmail.com",
    phone: "9801234567",
    location: "New Baneshwor",
    status: "Pending",
  },
  {
    id: 2,
    name: "Health Plus Pharmacy",
    owner: "Sita Thapa",
    email: "healthplus@gmail.com",
    phone: "9812345678",
    location: "Mid Baneshwor",
    status: "Approved",
  },
  {
    id: 3,
    name: "Care & Cure Pharmacy",
    owner: "Hari Karki",
    email: "carecure@gmail.com",
    phone: "9823456789",
    location: "Koteshwor",
    status: "Pending",
  },
  {
    id: 4,
    name: "Life Line Pharmacy",
    owner: "Mina Rai",
    email: "lifeline@gmail.com",
    phone: "9845678901",
    location: "Lokanthali",
    status: "Approved",
  },
];

const initialUsers = [
  {
    id: 1,
    name: "Aarav Shrestha",
    email: "aarav@gmail.com",
    role: "Customer",
    status: "Active",
  },
  {
    id: 2,
    name: "Nisha Gurung",
    email: "nisha@gmail.com",
    role: "Customer",
    status: "Active",
  },
  {
    id: 3,
    name: "Ram Sharma",
    email: "citycare@gmail.com",
    role: "Pharmacy Owner",
    status: "Active",
  },
  {
    id: 4,
    name: "Sita Thapa",
    email: "healthplus@gmail.com",
    role: "Pharmacy Owner",
    status: "Active",
  },
  {
    id: 5,
    name: "Bibek KC",
    email: "bibek@gmail.com",
    role: "Customer",
    status: "Inactive",
  },
];

const initialMedicines = [
  {
    id: 1,
    name: "Paracetamol",
    pharmacy: "City Care Pharmacy",
    quantity: 120,
    expiry: "2027-08-15",
  },
  {
    id: 2,
    name: "Cetirizine",
    pharmacy: "Health Plus Pharmacy",
    quantity: 4,
    expiry: "2027-03-20",
  },
  {
    id: 3,
    name: "Vitamin C",
    pharmacy: "Care & Cure Pharmacy",
    quantity: 65,
    expiry: "2027-06-10",
  },
  {
    id: 4,
    name: "Amoxicillin",
    pharmacy: "Life Line Pharmacy",
    quantity: 0,
    expiry: "2026-10-01",
  },
  {
    id: 5,
    name: "Ibuprofen",
    pharmacy: "City Care Pharmacy",
    quantity: 12,
    expiry: "2026-12-25",
  },
];

function AdminDashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Overview");
  const [pharmacies, setPharmacies] = useState(initialPharmacies);
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [pharmacyFilter, setPharmacyFilter] = useState("All");
  const [showPharmacyDetails, setShowPharmacyDetails] = useState(null);

  const pendingCount = pharmacies.filter(
    (pharmacy) => pharmacy.status === "Pending"
  ).length;

  const approvedCount = pharmacies.filter(
    (pharmacy) => pharmacy.status === "Approved"
  ).length;

  const activeUsers = users.filter(
    (user) => user.status === "Active"
  ).length;

  const lowStockCount = initialMedicines.filter(
    (medicine) => medicine.quantity > 0 && medicine.quantity <= 5
  ).length;

  const expiredCount = initialMedicines.filter(
    (medicine) => new Date(medicine.expiry) < new Date()
  ).length;

  const getMedicineStatus = (medicine) => {
    if (new Date(medicine.expiry) < new Date()) {
      return "Expired";
    }

    if (medicine.quantity === 0) {
      return "Out of Stock";
    }

    if (medicine.quantity <= 5) {
      return "Low Stock";
    }

    return "In Stock";
  };

  const handlePharmacyStatus = (id, status) => {
    setPharmacies((previous) =>
      previous.map((pharmacy) =>
        pharmacy.id === id ? { ...pharmacy, status } : pharmacy
      )
    );

    setShowPharmacyDetails(null);
  };

  const handleUserStatus = (id) => {
    setUsers((previous) =>
      previous.map((user) =>
        user.id === id
          ? {
              ...user,
              status: user.status === "Active" ? "Inactive" : "Active",
            }
          : user
      )
    );
  };

  const filteredPharmacies = pharmacies.filter((pharmacy) => {
    const matchesSearch =
      pharmacy.name.toLowerCase().includes(search.toLowerCase()) ||
      pharmacy.owner.toLowerCase().includes(search.toLowerCase()) ||
      pharmacy.location.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      pharmacyFilter === "All" || pharmacy.status === pharmacyFilter;

    return matchesSearch && matchesFilter;
  });

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase()) ||
      user.role.toLowerCase().includes(search.toLowerCase())
  );

  const filteredMedicines = initialMedicines.filter(
    (medicine) =>
      medicine.name.toLowerCase().includes(search.toLowerCase()) ||
      medicine.pharmacy.toLowerCase().includes(search.toLowerCase())
  );

  const notifications = [
    {
      id: 1,
      title: "New pharmacy registration",
      description: "City Care Pharmacy is waiting for approval.",
      time: "Recently",
      type: "warning",
    },
    {
      id: 2,
      title: "Low stock alert",
      description: "Cetirizine has only 4 units remaining.",
      time: "Today",
      type: "warning",
    },
    {
      id: 3,
      title: "Expired medicine detected",
      description: "Amoxicillin has passed its expiry date.",
      time: "Today",
      type: "danger",
    },
    {
      id: 4,
      title: "New pharmacy registration",
      description: "Care & Cure Pharmacy is waiting for approval.",
      time: "Recently",
      type: "warning",
    },
  ];

  const menuItems = [
    { name: "Overview", icon: "▦" },
    { name: "Pharmacy Management", icon: "▣" },
    { name: "User Management", icon: "♙" },
    { name: "Medicine Monitoring", icon: "✚" },
    { name: "Reports", icon: "▤" },
    { name: "Notifications", icon: "♧" },
  ];

  const openPage = (page) => {
    setActivePage(page);
    setSearch("");
    setShowPharmacyDetails(null);
  };

  const renderOverview = () => (
    <>
      <div className="admin-welcome">
        <div>
          <h2>Welcome, Administrator </h2>
          <p>Here's what's happening across your MediFind platform.</p>
        </div>
        <span className="admin-date">
          {new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </span>
      </div>

      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon teal">🏥</div>
          <div>
            <p>Total Pharmacies</p>
            <h3>{pharmacies.length}</h3>
            <small>{approvedCount} approved pharmacies</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon blue">👥</div>
          <div>
            <p>Total Users</p>
            <h3>{users.length}</h3>
            <small>{activeUsers} active accounts</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">💊</div>
          <div>
            <p>Total Medicines</p>
            <h3>{initialMedicines.length}</h3>
            <small>Across registered pharmacies</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon orange">⏳</div>
          <div>
            <p>Pending Approvals</p>
            <h3>{pendingCount}</h3>
            <small>Require your attention</small>
          </div>
        </div>
      </div>

      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Recent Pharmacy Registrations</h3>
              <p>Review newly registered pharmacies.</p>
            </div>
            <button
              className="admin-text-btn"
              onClick={() => openPage("Pharmacy Management")}
            >
              View All →
            </button>
          </div>

          <div className="admin-recent-list">
            {pharmacies.slice(0, 4).map((pharmacy) => (
              <div className="admin-recent-item" key={pharmacy.id}>
                <div className="admin-recent-avatar">🏥</div>
                <div className="admin-recent-info">
                  <strong>{pharmacy.name}</strong>
                  <small>{pharmacy.location}</small>
                </div>
                <span
                  className={`admin-status ${
                    pharmacy.status === "Approved"
                      ? "approved"
                      : pharmacy.status === "Rejected"
                        ? "rejected"
                        : "pending"
                  }`}
                >
                  {pharmacy.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>System Alerts</h3>
              <p>Important platform updates.</p>
            </div>
            <button
              className="admin-text-btn"
              onClick={() => openPage("Notifications")}
            >
              View All →
            </button>
          </div>

          <div className="admin-alert-list">
            <div className="admin-alert-item">
              <span className="admin-alert-icon warning">!</span>
              <div>
                <strong>{pendingCount} pending approvals</strong>
                <small>Pharmacy registrations need review.</small>
              </div>
            </div>

            <div className="admin-alert-item">
              <span className="admin-alert-icon danger">!</span>
              <div>
                <strong>{expiredCount} expired medicines</strong>
                <small>Check expired medicine records.</small>
              </div>
            </div>

            <div className="admin-alert-item">
              <span className="admin-alert-icon warning">!</span>
              <div>
                <strong>{lowStockCount} low-stock medicines</strong>
                <small>Some medicines have limited quantities.</small>
              </div>
            </div>
          </div>
        </section>
      </div>

      <section className="admin-panel admin-monitor-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Medicine Stock Overview</h3>
            <p>Monitor medicine availability across pharmacies.</p>
          </div>
          <button
            className="admin-text-btn"
            onClick={() => openPage("Medicine Monitoring")}
          >
            View Medicines →
          </button>
        </div>

        <div className="admin-stock-summary">
          <div>
            <span className="stock-dot in-stock"></span>
            <span>In Stock</span>
            <strong>
              {initialMedicines.filter(
                (medicine) => getMedicineStatus(medicine) === "In Stock"
              ).length}
            </strong>
          </div>
          <div>
            <span className="stock-dot low-stock"></span>
            <span>Low Stock</span>
            <strong>{lowStockCount}</strong>
          </div>
          <div>
            <span className="stock-dot out-stock"></span>
            <span>Out of Stock</span>
            <strong>
              {initialMedicines.filter(
                (medicine) => medicine.quantity === 0
              ).length}
            </strong>
          </div>
          <div>
            <span className="stock-dot expired-stock"></span>
            <span>Expired</span>
            <strong>{expiredCount}</strong>
          </div>
        </div>
      </section>
    </>
  );

  const renderPharmacyManagement = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading admin-management-heading">
        <div>
          <h3>Pharmacy Management</h3>
          <p>Review and manage pharmacy registrations.</p>
        </div>
        <span className="admin-count-label">
          {pendingCount} Pending
        </span>
      </div>

      <div className="admin-toolbar">
        <input
          type="text"
          placeholder="Search pharmacy, owner or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={pharmacyFilter}
          onChange={(e) => setPharmacyFilter(e.target.value)}
        >
          <option value="All">All Pharmacies</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Pharmacy</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredPharmacies.map((pharmacy) => (
              <tr key={pharmacy.id}>
                <td>
                  <strong>{pharmacy.name}</strong>
                  <small>{pharmacy.email}</small>
                </td>
                <td>{pharmacy.owner}</td>
                <td>{pharmacy.location}</td>
                <td>{pharmacy.phone}</td>
                <td>
                  <span
                    className={`admin-status ${pharmacy.status.toLowerCase()}`}
                  >
                    {pharmacy.status}
                  </span>
                </td>
                <td>
                  <div className="admin-action-buttons">
                    <button
                      className="admin-view-btn"
                      onClick={() => setShowPharmacyDetails(pharmacy)}
                    >
                      View
                    </button>
                    {pharmacy.status === "Pending" && (
                      <>
                        <button
                          className="admin-approve-btn"
                          onClick={() =>
                            handlePharmacyStatus(pharmacy.id, "Approved")
                          }
                        >
                          ✓
                        </button>
                        <button
                          className="admin-reject-btn"
                          onClick={() =>
                            handlePharmacyStatus(pharmacy.id, "Rejected")
                          }
                        >
                          ✕
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}

            {filteredPharmacies.length === 0 && (
              <tr>
                <td colSpan="6" className="admin-empty">
                  No pharmacies found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderUserManagement = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>User Management</h3>
          <p>View and manage registered MediFind users.</p>
        </div>
        <span className="admin-count-label">
          {users.length} Users
        </span>
      </div>

      <div className="admin-toolbar">
        <input
          type="text"
          placeholder="Search by name, email or role..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Account Type</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                </td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <span
                    className={`admin-status ${user.status.toLowerCase()}`}
                  >
                    {user.status}
                  </span>
                </td>
                <td>
                  <button
                    className={
                      user.status === "Active"
                        ? "admin-deactivate-btn"
                        : "admin-activate-btn"
                    }
                    onClick={() => handleUserStatus(user.id)}
                  >
                    {user.status === "Active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}

            {filteredUsers.length === 0 && (
              <tr>
                <td colSpan="5" className="admin-empty">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderMedicineMonitoring = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Medicine Monitoring</h3>
          <p>Monitor stock levels and expiry dates across pharmacies.</p>
        </div>
        <span className="admin-count-label">
          {initialMedicines.length} Medicines
        </span>
      </div>

      <div className="admin-toolbar">
        <input
          type="text"
          placeholder="Search medicine or pharmacy..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Medicine</th>
              <th>Pharmacy</th>
              <th>Quantity</th>
              <th>Expiry Date</th>
              <th>Stock Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredMedicines.map((medicine) => {
              const status = getMedicineStatus(medicine);

              return (
                <tr key={medicine.id}>
                  <td><strong>{medicine.name}</strong></td>
                  <td>{medicine.pharmacy}</td>
                  <td>{medicine.quantity} units</td>
                  <td>{medicine.expiry}</td>
                  <td>
                    <span
                      className={`admin-status ${
                        status === "In Stock"
                          ? "approved"
                          : status === "Expired"
                            ? "rejected"
                            : "pending"
                      }`}
                    >
                      {status}
                    </span>
                  </td>
                </tr>
              );
            })}

            {filteredMedicines.length === 0 && (
              <tr>
                <td colSpan="5" className="admin-empty">
                  No medicines found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  const renderReports = () => (
    <>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-icon teal">🏥</div>
          <div>
            <p>Registered Pharmacies</p>
            <h3>{pharmacies.length}</h3>
            <small>{approvedCount} approved</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon blue">👥</div>
          <div>
            <p>Registered Users</p>
            <h3>{users.length}</h3>
            <small>{activeUsers} active</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon purple">💊</div>
          <div>
            <p>Medicine Records</p>
            <h3>{initialMedicines.length}</h3>
            <small>Demo inventory records</small>
          </div>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-icon orange">⚠️</div>
          <div>
            <p>Medicine Alerts</p>
            <h3>{lowStockCount + expiredCount}</h3>
            <small>Low stock and expired</small>
          </div>
        </div>
      </div>

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h3>Platform Summary</h3>
            <p>Current overview of MediFind demo records.</p>
          </div>
        </div>

        <div className="admin-report-list">
          <div>
            <span>Approved pharmacies</span>
            <strong>{approvedCount}</strong>
          </div>
          <div>
            <span>Pending pharmacy approvals</span>
            <strong>{pendingCount}</strong>
          </div>
          <div>
            <span>Active user accounts</span>
            <strong>{activeUsers}</strong>
          </div>
          <div>
            <span>Low-stock medicines</span>
            <strong>{lowStockCount}</strong>
          </div>
          <div>
            <span>Expired medicines</span>
            <strong>{expiredCount}</strong>
          </div>
        </div>
      </section>
    </>
  );

  const renderNotifications = () => (
    <section className="admin-panel">
      <div className="admin-panel-heading">
        <div>
          <h3>Notifications & Alerts</h3>
          <p>Stay updated with important platform activities.</p>
        </div>
        <span className="admin-count-label">
          {notifications.length} Alerts
        </span>
      </div>

      <div className="admin-notification-list">
        {notifications.map((notification) => (
          <div className="admin-notification-item" key={notification.id}>
            <div
              className={`admin-notification-icon ${notification.type}`}
            >
              !
            </div>
            <div className="admin-notification-content">
              <strong>{notification.title}</strong>
              <p>{notification.description}</p>
              <small>{notification.time}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  const renderActivePage = () => {
    switch (activePage) {
      case "Overview":
        return renderOverview();
      case "Pharmacy Management":
        return renderPharmacyManagement();
      case "User Management":
        return renderUserManagement();
      case "Medicine Monitoring":
        return renderMedicineMonitoring();
      case "Reports":
        return renderReports();
      case "Notifications":
        return renderNotifications();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <div className="admin-brand-icon">M</div>
          <div>
            <h2>MediFind</h2>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <div className="admin-sidebar-label">MAIN MENU</div>

        <nav className="admin-nav">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`admin-nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => openPage(item.name)}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.name}</span>

              {item.name === "Pharmacy Management" && pendingCount > 0 && (
                <span className="admin-nav-badge">{pendingCount}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>System Admin</small>
            </div>
          </div>

          <button className="admin-logout-btn" onClick={onLogout}>
            <span>↪</span>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Manage and monitor your MediFind platform.</p>
          </div>

          <div className="admin-topbar-right">
            <button
              className="admin-notification-button"
              onClick={() => openPage("Notifications")}
              title="Notifications"
            >
              ♧
              {notifications.length > 0 && (
                <span>{notifications.length}</span>
              )}
            </button>

            <div className="admin-topbar-user">
              <div className="admin-profile-avatar">A</div>
              <div>
                <strong>Administrator</strong>
                <small>Admin Account</small>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          {renderActivePage()}
        </div>
      </main>

      {showPharmacyDetails && (
        <div
          className="admin-modal-overlay"
          onClick={() => setShowPharmacyDetails(null)}
        >
          <div
            className="admin-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="admin-modal-heading">
              <div>
                <span>PHARMACY DETAILS</span>
                <h3>{showPharmacyDetails.name}</h3>
              </div>
              <button
                onClick={() => setShowPharmacyDetails(null)}
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            <div className="admin-detail-list">
              <div>
                <span>Owner / Contact Person</span>
                <strong>{showPharmacyDetails.owner}</strong>
              </div>
              <div>
                <span>Email Address</span>
                <strong>{showPharmacyDetails.email}</strong>
              </div>
              <div>
                <span>Phone Number</span>
                <strong>{showPharmacyDetails.phone}</strong>
              </div>
              <div>
                <span>Location</span>
                <strong>{showPharmacyDetails.location}</strong>
              </div>
              <div>
                <span>Registration Status</span>
                <strong>{showPharmacyDetails.status}</strong>
              </div>
            </div>

            {showPharmacyDetails.status === "Pending" && (
              <div className="admin-modal-actions">
                <button
                  className="admin-approve-btn"
                  onClick={() =>
                    handlePharmacyStatus(
                      showPharmacyDetails.id,
                      "Approved"
                    )
                  }
                >
                  Approve Pharmacy
                </button>
                <button
                  className="admin-reject-btn"
                  onClick={() =>
                    handlePharmacyStatus(
                      showPharmacyDetails.id,
                      "Rejected"
                    )
                  }
                >
                  Reject Pharmacy
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
