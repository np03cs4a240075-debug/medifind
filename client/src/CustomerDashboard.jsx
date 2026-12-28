
import { useRef, useState, useEffect } from "react";
import { createWorker } from "tesseract.js";
import "./CustomerDashboard.css";

const API_URL = "http://localhost:5000/api";

function CustomerDashboard({ onLogout }) {
  const [medicine, setMedicine] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [searchMessage, setSearchMessage] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // WISHLIST: MongoDB backend data
  const [wishlist, setWishlist] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [previousPage, setPreviousPage] = useState("Dashboard");

  // LOCATION
  const [userLocation, setUserLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState("");

  // BACKEND DATA
  const [pharmacies, setPharmacies] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loadingMedicines, setLoadingMedicines] = useState(false);
  const [apiError, setApiError] = useState("");

  // NOTIFICATIONS
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Welcome to MediFind",
      message: "Start finding medicines at nearby pharmacies.",
      time: "Today",
      unread: true,
    },
  ]);

  // CUSTOMER PROFILE
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("medifindUser") || "{}");
    } catch (error) {
      console.error("Saved profile loading error:", error);
      return {};
    }
  });

  const [profileLoading, setProfileLoading] = useState(false);
  const [profileError, setProfileError] = useState("");

  const cameraInput = useRef(null);
  const galleryInput = useRef(null);

  // FETCH CUSTOMER WISHLIST FROM MONGODB
  const fetchCustomerWishlist = async () => {
    const token = localStorage.getItem("medifindToken");

    if (!token) {
      console.error("Login token not found.");
      return;
    }

    try {
      setWishlistLoading(true);

      const response = await fetch(`${API_URL}/wishlist/my`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load wishlist.");
      }

      const formattedWishlist = (data.wishlist || [])
        .filter((item) => item.medicine)
        .map((item) => {
          const medicineData = item.medicine;
          const pharmacyData = medicineData.pharmacy || {};

          return {
            id: medicineData._id,
            wishlistId: item._id,
            name: medicineData.medicineName || item.medicineName,
            genericName:
              medicineData.genericName || item.genericName || "",
            category: medicineData.category || item.category || "",
            price: Number(medicineData.price || 0),
            quantity: Number(medicineData.quantity || 0),
            pharmacyName:
              pharmacyData.pharmacyName || "Unknown Pharmacy",
            pharmacyAddress:
              pharmacyData.address || "Address not available",
            pharmacyPhone: pharmacyData.phone || "Not available",
            pharmacyId: pharmacyData._id || "",
            savedAt: item.createdAt,
          };
        });

      setWishlist(formattedWishlist);
    } catch (error) {
      console.error("Wishlist loading error:", error);
    } finally {
      setWishlistLoading(false);
    }
  };

  // LOAD WISHLIST WHEN DASHBOARD OPENS
  useEffect(() => {
    fetchCustomerWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FETCH AUTHENTICATED CUSTOMER PROFILE
  useEffect(() => {
    const fetchCustomerProfile = async () => {
      const token = localStorage.getItem("medifindToken");

      if (!token) {
        setProfileError("Login session not found. Please log in again.");
        return;
      }

      try {
        setProfileLoading(true);
        setProfileError("");

        const response = await fetch(`${API_URL}/auth/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your profile.");
        }

        if (!data.user) {
          throw new Error(
            "Profile information was not returned by the server."
          );
        }

        const actualProfile = {
          id: data.user._id || data.user.id || profile.id || "",
          _id: data.user._id || data.user.id || profile._id || "",
          fullName: data.user.fullName || "",
          email: data.user.email || "",
          phone: data.user.phone || "",
          role: data.user.role || "patient",
        };

        setProfile(actualProfile);
        localStorage.setItem(
          "medifindUser",
          JSON.stringify(actualProfile)
        );
      } catch (error) {
        console.error("Customer profile error:", error);
        setProfileError(
          error.message || "Unable to load your profile."
        );
      } finally {
        setProfileLoading(false);
      }
    };

    fetchCustomerProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // FETCH MEDICINES FROM BACKEND
  const fetchNearbyMedicines = async (
    latitude,
    longitude,
    search = ""
  ) => {
    try {
      setLoadingMedicines(true);
      setApiError("");

      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        radius: "5",
      });

      if (search.trim()) {
        params.append("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/medicines/nearby?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch medicines.");
      }

      // GROUP MEDICINES BY PHARMACY
      const groupedPharmacies = {};

      (data.medicines || []).forEach((item) => {
        if (!item.pharmacy) return;

        const pharmacyId = item.pharmacy._id;

        if (!groupedPharmacies[pharmacyId]) {
          groupedPharmacies[pharmacyId] = {
            id: pharmacyId,
            name: item.pharmacy.pharmacyName || "Unknown Pharmacy",
            address: item.pharmacy.address || "Address not available",
            phone: item.pharmacy.phone || "Not available",
            email: item.pharmacy.email || "Not available",
            latitude: item.pharmacy.location?.latitude,
            longitude: item.pharmacy.location?.longitude,
            distanceValue: Number(item.distance || 0),
            medicines: [],
            updatedAt: item.updatedAt,
          };
        }

        groupedPharmacies[pharmacyId].medicines.push({
          id: item._id,
          name: item.medicineName,
          genericName: item.genericName || "",
          category: item.category || "",
          manufacturer: item.manufacturer || "",
          description: item.description || "",
          quantity: Number(item.quantity || 0),
          price: Number(item.price || 0),
          expiryDate: item.expiryDate,
        });

        if (
          item.updatedAt &&
          (!groupedPharmacies[pharmacyId].updatedAt ||
            new Date(item.updatedAt) >
              new Date(groupedPharmacies[pharmacyId].updatedAt))
        ) {
          groupedPharmacies[pharmacyId].updatedAt = item.updatedAt;
        }
      });

      const formattedPharmacies = Object.values(groupedPharmacies)
        .map((pharmacy) => {
          const minutes = pharmacy.updatedAt
            ? Math.max(
                0,
                Math.floor(
                  (Date.now() -
                    new Date(pharmacy.updatedAt).getTime()) /
                    60000
                )
              )
            : null;

          return {
            ...pharmacy,
            updatedMinutes: minutes,
            updated:
              minutes === null
                ? "Update time unavailable"
                : minutes < 1
                  ? "Just now"
                  : minutes < 60
                    ? `${minutes} minutes ago`
                    : minutes < 1440
                      ? `${Math.floor(minutes / 60)} hours ago`
                      : `${Math.floor(minutes / 1440)} days ago`,
            distance:
              pharmacy.distanceValue < 1
                ? `${Math.round(pharmacy.distanceValue * 1000)} m away`
                : `${pharmacy.distanceValue.toFixed(2)} km away`,
            openingHours: "Please contact pharmacy",
          };
        })
        .sort((a, b) => a.distanceValue - b.distanceValue);

      setPharmacies(formattedPharmacies);
      setSearchResults(formattedPharmacies);

      if (formattedPharmacies.length === 0) {
        setApiError(
          search
            ? `No available medicine matching "${search}" was found within 5 km.`
            : "No pharmacies with available medicines were found within 5 km."
        );
      }

      return formattedPharmacies;
    } catch (error) {
      console.error("Medicine API Error:", error);
      setApiError(error.message || "Unable to connect to the server.");
      setPharmacies([]);
      setSearchResults([]);
      return [];
    } finally {
      setLoadingMedicines(false);
    }
  };

  // DETECT CURRENT LOCATION
  const detectLocation = () => {
    if (!navigator.geolocation) {
      setLocationError(
        "Your browser does not support location detection."
      );
      return;
    }

    setLocationLoading(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setUserLocation(location);
        setLocationLoading(false);

        await fetchNearbyMedicines(
          location.latitude,
          location.longitude
        );
      },
      (error) => {
        setLocationLoading(false);

        if (error.code === error.PERMISSION_DENIED) {
          setLocationError(
            "Location permission denied. Please allow location access."
          );
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          setLocationError("Your current location is unavailable.");
        } else if (error.code === error.TIMEOUT) {
          setLocationError(
            "Location request timed out. Please try again."
          );
        } else {
          setLocationError("Unable to detect location.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // DETECT LOCATION WHEN DASHBOARD LOADS
  useEffect(() => {
    detectLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // IMAGE PREVIEW CLEANUP
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // MENU
  const menuItems = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Search Medicines", icon: "⌕" },
    { name: "My Wishlist", icon: "♡" },
    { name: "Notifications", icon: "♧" },
    { name: "My Profile", icon: "◉" },
  ];

  // STOCK FRESHNESS
  const getFreshness = (minutes) => {
    if (minutes === null || minutes === undefined) {
      return {
        label: "Update unavailable",
        className: "warning",
      };
    }

    if (minutes <= 30) {
      return { label: "Fresh", className: "fresh" };
    }

    if (minutes <= 120) {
      return { label: "May be outdated", className: "warning" };
    }

    return { label: "Outdated", className: "outdated" };
  };

  // STOCK STATUS
  const getStockStatus = (quantity) => {
    if (quantity === 0) {
      return {
        label: "Out of Stock",
        className: "stock-unavailable",
      };
    }

    if (quantity <= 5) {
      return { label: "Low Stock", className: "stock-low" };
    }

    return { label: "In Stock", className: "stock-available" };
  };

  // IMAGE UPLOAD
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setSearchMessage("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setSearchMessage("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setSearchMessage(
      "Photo selected. Ready for medicine recognition."
    );
    event.target.value = "";
  };

  // TEXT SEARCH
  const handleTextSearch = async (event) => {
    event?.preventDefault();

    if (!medicine.trim()) {
      setSearchMessage("Please enter a medicine name.");
      return;
    }

    if (!userLocation) {
      setSearchMessage(
        "Please detect your current location before searching."
      );
      return;
    }

    setSearchMessage("");
    setActivePage("Search Medicines");

    await fetchNearbyMedicines(
      userLocation.latitude,
      userLocation.longitude,
      medicine.trim()
    );
  };

  // PHOTO OCR
  const handlePhotoSearch = async () => {
    if (!selectedImage) {
      setSearchMessage(
        "Please take or upload a medicine photo first."
      );
      return;
    }

    let worker;

    try {
      setIsProcessing(true);
      setSearchMessage("Reading medicine name from your photo...");

      worker = await createWorker("eng");
      const result = await worker.recognize(selectedImage);

      const extractedText = result.data.text
        .replace(/\s+/g, " ")
        .trim();

      if (!extractedText) {
        setSearchMessage(
          "Could not recognize text. Please try a clearer photo."
        );
        return;
      }

      setMedicine(extractedText);
      setSearchMessage(
        "Text extracted successfully! Please check the medicine name and click Search Medicine."
      );
    } catch (error) {
      console.error("OCR Error:", error);
      setSearchMessage(
        "Unable to read this image. Please try another photo."
      );
    } finally {
      if (worker) await worker.terminate();
      setIsProcessing(false);
    }
  };

  // CLEAR PHOTO
  const clearPhoto = () => {
    setSelectedImage(null);
    setImagePreview("");
    setSearchMessage("");
  };

  // WISHLIST: CHECK IF MEDICINE IS SAVED
  const isWishlisted = (medicineItem) =>
    wishlist.some((item) => item.id === medicineItem.id);

  // WISHLIST: ADD OR REMOVE FROM MONGODB
  const toggleWishlist = async (medicineItem, pharmacy) => {
    const token = localStorage.getItem("medifindToken");

    if (!token) {
      alert("Please login again to use wishlist.");
      return;
    }

    const existing = wishlist.find(
      (item) => item.id === medicineItem.id
    );

    try {
      if (existing) {
        const response = await fetch(
          `${API_URL}/wishlist/${existing.wishlistId}`,
          {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to remove wishlist item."
          );
        }

        setWishlist((previous) =>
          previous.filter(
            (item) => item.id !== medicineItem.id
          )
        );
      } else {
        const response = await fetch(`${API_URL}/wishlist`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            medicineId: medicineItem.id,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to add wishlist item."
          );
        }

        await fetchCustomerWishlist();
      }
    } catch (error) {
      console.error("Wishlist update error:", error);
      alert(error.message);
    }
  };

  // REMOVE ONE WISHLIST ITEM
  const removeFromWishlist = async (id) => {
    const item = wishlist.find(
      (medicineItem) => medicineItem.id === id
    );

    if (!item) return;

    const token = localStorage.getItem("medifindToken");

    if (!token) {
      alert("Please login again.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/wishlist/${item.wishlistId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to remove wishlist item."
        );
      }

      setWishlist((previous) =>
        previous.filter((medicineItem) => medicineItem.id !== id)
      );
    } catch (error) {
      console.error("Remove wishlist error:", error);
      alert(error.message);
    }
  };

  // CLEAR ALL WISHLIST ITEMS
  const clearWishlist = async () => {
    if (wishlist.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all medicines from your wishlist?"
    );

    if (!confirmed) return;

    const token = localStorage.getItem("medifindToken");

    if (!token) {
      alert("Please login again.");
      return;
    }

    try {
      await Promise.all(
        wishlist.map(async (item) => {
          const response = await fetch(
            `${API_URL}/wishlist/${item.wishlistId}`,
            {
              method: "DELETE",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!response.ok) {
            throw new Error(
              "Some wishlist items could not be removed."
            );
          }
        })
      );

      setWishlist([]);
    } catch (error) {
      console.error("Clear wishlist error:", error);
      alert(error.message);
      await fetchCustomerWishlist();
    }
  };

  // NOTIFICATIONS
  const markAllRead = () => {
    setNotifications((previous) =>
      previous.map((item) => ({ ...item, unread: false }))
    );
  };

  const unreadCount = notifications.filter(
    (item) => item.unread
  ).length;

  // OPEN PHARMACY DETAILS
  const openPharmacyDetails = (pharmacy) => {
    setPreviousPage(activePage);
    setSelectedPharmacy(pharmacy);
    setActivePage("Pharmacy Details");
  };

  const goBackToPreviousPage = () => {
    setSelectedPharmacy(null);
    setActivePage(previousPage);
  };

  // MEDICINE ROW
  const MedicineRow = ({ item, pharmacy }) => {
    const status = getStockStatus(item.quantity);
    const saved = isWishlisted(item);

    return (
      <div className="medicine-stock-row">
        <div className="medicine-stock-info">
          <strong>{item.name}</strong>
          <small>
            {item.quantity > 0
              ? `${item.quantity} units available`
              : "Currently unavailable"}
          </small>
        </div>

        <div className="medicine-stock-right">
          <strong>Rs. {item.price}</strong>
          <span className={status.className}>{status.label}</span>
        </div>

        <button
          type="button"
          className={`wishlist-heart ${saved ? "active" : ""}`}
          onClick={() => toggleWishlist(item, pharmacy)}
          aria-label={
            saved ? "Remove from wishlist" : "Add to wishlist"
          }
          title={
            saved ? "Remove from wishlist" : "Add to wishlist"
          }
        >
          {saved ? "♥" : "♡"}
        </button>
      </div>
    );
  };

  // PHARMACY CARD
  const PharmacyCard = ({ pharmacy }) => {
    const freshness = getFreshness(pharmacy.updatedMinutes);

    return (
      <article className="pharmacy-card">
        <div className="pharmacy-card-header">
          <div className="pharmacy-symbol">✚</div>

          <div className="pharmacy-details">
            <h3>{pharmacy.name}</h3>
            <p>{pharmacy.address}</p>
            <small>⌖ {pharmacy.distance}</small>
          </div>

          <span className={`stock-freshness ${freshness.className}`}>
            {freshness.label}
          </span>
        </div>

        <div className="pharmacy-medicine-list">
          <div className="medicine-list-heading">
            <strong>Available Medicines</strong>
            <small>{pharmacy.medicines.length} medicines</small>
          </div>

          {pharmacy.medicines.map((item) => (
            <MedicineRow
              key={item.id}
              item={item}
              pharmacy={pharmacy}
            />
          ))}
        </div>

        <div className="pharmacy-card-footer">
          <small>Updated {pharmacy.updated}</small>

          <button
            type="button"
            onClick={() => openPharmacyDetails(pharmacy)}
          >
            View Pharmacy →
          </button>
        </div>
      </article>
    );
  };

  // PHARMACY DETAILS PAGE
  const renderPharmacyDetails = () => {
    if (!selectedPharmacy) return null;

    const pharmacy = selectedPharmacy;
    const freshness = getFreshness(pharmacy.updatedMinutes);

    const availableCount = pharmacy.medicines.filter(
      (item) => item.quantity > 0
    ).length;

    return (
      <div className="pharmacy-details-page">
        <button
          type="button"
          className="pharmacy-back-button"
          onClick={goBackToPreviousPage}
        >
          ← Back
        </button>

        <div className="pharmacy-detail-header">
          <div className="pharmacy-detail-icon">✚</div>

          <div className="pharmacy-detail-heading">
            <span className="dashboard-eyebrow">
              PHARMACY INFORMATION
            </span>
            <h1>{pharmacy.name}</h1>
            <p>⌖ {pharmacy.address}</p>
            <small>{pharmacy.distance}</small>
          </div>

          <span className={`stock-freshness ${freshness.className}`}>
            {freshness.label}
          </span>
        </div>

        <div className="pharmacy-detail-stats">
          <div className="pharmacy-detail-stat">
            <span>Total Medicines</span>
            <strong>{pharmacy.medicines.length}</strong>
          </div>

          <div className="pharmacy-detail-stat">
            <span>Available Medicines</span>
            <strong>{availableCount}</strong>
          </div>

          <div className="pharmacy-detail-stat">
            <span>Distance</span>
            <strong>{pharmacy.distance}</strong>
          </div>

          <div className="pharmacy-detail-stat">
            <span>Last Updated</span>
            <strong>{pharmacy.updated}</strong>
          </div>
        </div>

        <section className="pharmacy-detail-section">
          <div className="pharmacy-detail-section-heading">
            <div>
              <h2>Medicine Inventory</h2>
              <p>
                Check medicine availability and prices at this pharmacy.
              </p>
            </div>
            <span>{pharmacy.medicines.length} items</span>
          </div>

          <div className="pharmacy-detail-medicine-list">
            {pharmacy.medicines.map((item) => {
              const status = getStockStatus(item.quantity);
              const saved = isWishlisted(item);

              return (
                <div
                  className="pharmacy-detail-medicine"
                  key={item.id}
                >
                  <div className="detail-medicine-icon">✚</div>

                  <div className="detail-medicine-info">
                    <strong>{item.name}</strong>
                    <small>
                      {item.quantity > 0
                        ? `${item.quantity} units available`
                        : "Currently unavailable"}
                    </small>
                    {item.genericName && (
                      <small>Generic: {item.genericName}</small>
                    )}
                  </div>

                  <div className="detail-medicine-price">
                    <strong>Rs. {item.price}</strong>
                    <span className={status.className}>
                      {status.label}
                    </span>
                  </div>

                  <button
                    type="button"
                    className={`wishlist-heart ${saved ? "active" : ""}`}
                    onClick={() => toggleWishlist(item, pharmacy)}
                    title={
                      saved
                        ? "Remove from wishlist"
                        : "Add to wishlist"
                    }
                  >
                    {saved ? "♥" : "♡"}
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        <div className="pharmacy-detail-notice">
          <span>ⓘ</span>
          <p>
            Stock availability may change. Please confirm with the pharmacy
            before visiting. Last stock update: {pharmacy.updated}.
          </p>
        </div>

        <div className="pharmacy-contact-card">
          <div>
            <h3>Pharmacy Information</h3>
            <p>Contact the pharmacy before making your visit.</p>
          </div>

          <div className="pharmacy-contact-details">
            <span>☎ {pharmacy.phone}</span>
            <span>✉ {pharmacy.email}</span>
            <span>◷ {pharmacy.openingHours}</span>
            <span>⌖ {pharmacy.address}</span>
          </div>
        </div>
      </div>
    );
  };

  // SEARCH BOX
  function renderSearchBox() {
    return (
      <section className="medicine-search-section">
        <div className="section-heading">
          <div>
            <h2>Find Your Medicine</h2>
            <p>How would you like to search today?</p>
          </div>
          <span className="search-section-icon">⌕</span>
        </div>

        <form className="text-search-form" onSubmit={handleTextSearch}>
          <span className="search-input-icon">⌕</span>

          <input
            type="text"
            value={medicine}
            onChange={(e) => setMedicine(e.target.value)}
            placeholder="Enter medicine name (e.g. Paracetamol)"
            aria-label="Medicine name"
          />

          <button type="submit" disabled={loadingMedicines}>
            {loadingMedicines ? "Searching..." : "Search Medicine →"}
          </button>
        </form>

        <div className="search-divider">
          <span></span>
          <p>OR SEARCH USING A PHOTO</p>
          <span></span>
        </div>

        <div className="photo-search-box">
          <div className="photo-search-heading">
            <div className="photo-icon">📷</div>
            <div>
              <h3>Not sure how to type the name?</h3>
              <p>
                Take a photo of your medicine packet or upload an existing
                picture.
              </p>
            </div>
          </div>

          <div className="photo-buttons">
            <button
              type="button"
              className="camera-button"
              onClick={() => cameraInput.current?.click()}
            >
              📷 Take a Photo
            </button>

            <button
              type="button"
              className="gallery-button"
              onClick={() => galleryInput.current?.click()}
            >
              ▧ Upload from Gallery
            </button>
          </div>

          <input
            ref={cameraInput}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden-file-input"
            onChange={handleImageChange}
          />

          <input
            ref={galleryInput}
            type="file"
            accept="image/*"
            className="hidden-file-input"
            onChange={handleImageChange}
          />

          {imagePreview && (
            <div className="photo-preview">
              <img src={imagePreview} alt="Selected medicine" />

              <div className="preview-details">
                <strong>{selectedImage?.name}</strong>
                <small>Photo selected successfully</small>
                <button type="button" onClick={clearPhoto}>
                  Remove photo
                </button>
              </div>

              <button
                type="button"
                className="remove-photo"
                onClick={clearPhoto}
              >
                ×
              </button>
            </div>
          )}

          <button
            type="button"
            className="photo-search-submit"
            onClick={handlePhotoSearch}
            disabled={!selectedImage || isProcessing}
          >
            {isProcessing
              ? "Reading Photo..."
              : "Find Medicine from Photo →"}
          </button>

          <p className="photo-tip">
            Keep the medicine name and label clearly visible.
          </p>
        </div>

        {searchMessage && (
          <div className="search-message" role="status">
            {searchMessage}
          </div>
        )}
      </section>
    );
  }

  // EMPTY STATE
  const renderEmptyState = (title, message) => (
    <div className="empty-state">
      <span>⌕</span>
      <h3>{title}</h3>
      <p>{message}</p>
      <button type="button" onClick={detectLocation}>
        Refresh Location →
      </button>
    </div>
  );

  // PAGE CONTENT
  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return (
          <>
            <div className="dashboard-welcome">
              <div>
                <span className="dashboard-eyebrow">
                  CUSTOMER DASHBOARD
                </span>
                <h1>
                  Hello, Welcome to <span>MediFind!</span>
                </h1>
                <p>
                  Find your medicines easily. Search by name or simply take
                  a photo.
                </p>
              </div>
              <div className="welcome-decoration">✚</div>
            </div>

            {renderSearchBox()}

            <section className="dashboard-stats">
              <div className="stat-card">
                <div className="stat-icon mint">⌕</div>
                <div>
                  <strong>Easy Search</strong>
                  <p>Type or use a photo</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon teal">⌖</div>
                <div>
                  <strong>Nearby Pharmacies</strong>
                  <p>Find local medicine stores</p>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon soft">✓</div>
                <div>
                  <strong>Stock Updates</strong>
                  <p>Check stock freshness</p>
                </div>
              </div>
            </section>

            <section className="nearby-section">
              <div className="nearby-heading">
                <div>
                  <h2>Nearby Pharmacy Stock</h2>
                  <p>
                    {userLocation
                      ? "Real pharmacy stock sorted by distance from your location."
                      : "Detect your location to find nearby pharmacies."}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePage("Search Medicines")}
                >
                  View All →
                </button>
              </div>

              {locationLoading && (
                <p className="location-status-message">
                  Detecting your current location...
                </p>
              )}

              {locationError && (
                <p className="location-status-message location-error">
                  {locationError}
                </p>
              )}

              {loadingMedicines && (
                <p className="location-status-message">
                  Loading nearby pharmacy stock...
                </p>
              )}

              {apiError && (
                <p className="location-status-message">{apiError}</p>
              )}

              <div className="pharmacy-list">
                {pharmacies.map((pharmacy) => (
                  <PharmacyCard
                    key={pharmacy.id}
                    pharmacy={pharmacy}
                  />
                ))}
              </div>

              {!loadingMedicines &&
                pharmacies.length === 0 &&
                !locationLoading &&
                renderEmptyState(
                  "No nearby pharmacies found",
                  "Try refreshing your location or check again later."
                )}
            </section>
          </>
        );

      case "Search Medicines":
        return (
          <>
            <div className="page-heading">
              <span className="dashboard-eyebrow">
                MEDICINE DISCOVERY
              </span>
              <h1>Search Medicines</h1>
              <p>Find pharmacies that have your required medicine.</p>
            </div>

            {renderSearchBox()}

            <section className="nearby-section">
              <div className="nearby-heading">
                <div>
                  <h2>
                    {medicine.trim()
                      ? `Results for "${medicine}"`
                      : "Nearby Medicines"}
                  </h2>
                  <p>{searchResults.length} pharmacies found</p>
                </div>
              </div>

              {loadingMedicines && (
                <p className="location-status-message">
                  Searching medicines...
                </p>
              )}

              {apiError && (
                <p className="location-status-message">{apiError}</p>
              )}

              <div className="pharmacy-list">
                {searchResults.map((pharmacy) => (
                  <PharmacyCard
                    key={pharmacy.id}
                    pharmacy={pharmacy}
                  />
                ))}
              </div>

              {!loadingMedicines &&
                searchResults.length === 0 &&
                renderEmptyState(
                  "No matching medicine found",
                  "Try another medicine name or refresh your location."
                )}
            </section>
          </>
        );

      case "Pharmacy Details":
        return renderPharmacyDetails();

      case "My Wishlist":
        return (
          <>
            <div className="page-heading">
              <span className="dashboard-eyebrow">SAVED MEDICINES</span>
              <h1>My Wishlist</h1>
              <p>All your saved medicines in one place.</p>
            </div>

            <div className="notification-page-heading">
              <strong>Saved Medicines ({wishlist.length})</strong>

              {wishlist.length > 0 && (
                <button
                  type="button"
                  onClick={clearWishlist}
                  disabled={wishlistLoading}
                >
                  Clear Wishlist
                </button>
              )}
            </div>

            {wishlistLoading && (
              <p className="location-status-message">
                Loading your saved medicines...
              </p>
            )}

            {wishlist.length > 0 ? (
              <div className="wishlist-list">
                {wishlist.map((item) => {
                  const status = getStockStatus(
                    Number(item.quantity || 0)
                  );

                  return (
                    <div className="wishlist-card" key={item.wishlistId}>
                      <div className="wishlist-medicine-icon">♡</div>

                      <div className="wishlist-medicine-info">
                        <strong>{item.name}</strong>

                        {item.genericName && <p>{item.genericName}</p>}

                        <p>{item.pharmacyName}</p>
                        <small>{item.pharmacyAddress}</small>

                        <strong className="wishlist-price">
                          Rs.{" "}
                          {Number(item.price || 0).toLocaleString("en-IN")}
                        </strong>

                        <span className={status.className}>
                          {status.label}
                        </span>

                        <small>
                          Current available quantity: {item.quantity}
                        </small>
                      </div>

                      <button
                        type="button"
                        className="remove-wishlist"
                        onClick={() => removeFromWishlist(item.id)}
                        aria-label={`Remove ${item.name} from wishlist`}
                      >
                        ♥ Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              !wishlistLoading && (
                <div className="empty-state">
                  <span>♡</span>
                  <h3>Your wishlist is empty</h3>
                  <p>
                    Click the heart icon beside a medicine to save it here.
                    Your saved medicines will remain available after
                    refreshing the page.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActivePage("Dashboard")}
                  >
                    Explore Medicines →
                  </button>
                </div>
              )
            )}
          </>
        );

      case "Notifications":
        return (
          <>
            <div className="page-heading">
              <span className="dashboard-eyebrow">UPDATES</span>
              <h1>Notifications</h1>
              <p>Stay updated about medicine availability.</p>
            </div>

            <div className="notification-page-heading">
              <strong>{unreadCount} unread notifications</strong>
              <button type="button" onClick={markAllRead}>
                Mark all as read
              </button>
            </div>

            <div className="notification-list">
              {notifications.map((item) => (
                <article
                  key={item.id}
                  className={`notification-card ${
                    item.unread ? "unread" : ""
                  }`}
                >
                  <div className="notification-symbol">♧</div>

                  <div className="notification-content">
                    <strong>{item.title}</strong>
                    <p>{item.message}</p>
                    <small>{item.time}</small>
                  </div>

                  {item.unread && (
                    <span className="unread-dot"></span>
                  )}
                </article>
              ))}
            </div>
          </>
        );

      case "My Profile":
        return (
          <>
            <div className="page-heading">
              <span className="dashboard-eyebrow">
                ACCOUNT SETTINGS
              </span>
              <h1>My Profile</h1>
              <p>
                View your registered MediFind account information.
              </p>
            </div>

            <div className="profile-card">
              <div className="profile-banner">
                <div className="profile-avatar">
                  {(profile?.fullName || profile?.name || "C")
                    .trim()
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <h2>
                    {profile?.fullName || profile?.name || "Customer"}
                  </h2>
                  <p>Patient Account</p>
                </div>
              </div>

              {profileLoading && (
                <p className="demo-stock-note">
                  Loading your latest profile...
                </p>
              )}

              {profileError && (
                <p className="location-error" role="alert">
                  {profileError}
                </p>
              )}

              <div className="profile-details">
                <div>
                  <label>Full Name</label>
                  <strong>
                    {profile?.fullName ||
                      profile?.name ||
                      "Not available"}
                  </strong>
                </div>

                <div>
                  <label>Email Address</label>
                  <strong>{profile?.email || "Not available"}</strong>
                </div>

                <div>
                  <label>Phone Number</label>
                  <strong>{profile?.phone || "Not added"}</strong>
                </div>

                <div>
                  <label>Account Type</label>
                  <strong>Patient / Customer</strong>
                </div>
              </div>

              <p className="demo-stock-note">
                Your account details are loaded from your registered
                MediFind profile.
              </p>

              <button
                type="button"
                className="refresh-profile-btn"
                onClick={() => {
                  const token = localStorage.getItem("medifindToken");

                  if (!token) {
                    setProfileError(
                      "Please log in again to refresh your profile."
                    );
                    return;
                  }

                  setProfileLoading(true);
                  setProfileError("");

                  fetch(`${API_URL}/auth/profile`, {
                    headers: {
                      Authorization: `Bearer ${token}`,
                    },
                  })
                    .then(async (response) => {
                      const data = await response.json();

                      if (!response.ok) {
                        throw new Error(
                          data.message || "Unable to refresh profile."
                        );
                      }

                      const updatedProfile = {
                        id:
                          data.user._id ||
                          data.user.id ||
                          profile.id ||
                          "",
                        _id:
                          data.user._id ||
                          data.user.id ||
                          profile._id ||
                          "",
                        fullName: data.user.fullName || "",
                        email: data.user.email || "",
                        phone: data.user.phone || "",
                        role: data.user.role || "patient",
                      };

                      setProfile(updatedProfile);

                      localStorage.setItem(
                        "medifindUser",
                        JSON.stringify(updatedProfile)
                      );
                    })
                    .catch((error) =>
                      setProfileError(error.message)
                    )
                    .finally(() => setProfileLoading(false));
                }}
                disabled={profileLoading}
              >
                {profileLoading ? "Refreshing..." : "Refresh Profile"}
              </button>
            </div>
          </>
        );

      case "Help & Support":
        return (
          <>
            <div className="page-heading">
              <span className="dashboard-eyebrow">
                WE ARE HERE TO HELP
              </span>
              <h1>Help & Support</h1>
              <p>Need help using MediFind? Find assistance here.</p>
            </div>

            <div className="support-card">
              <div className="support-icon">?</div>
              <h2>How can we help you?</h2>
              <p>
                You can search medicines by typing their name or uploading
                a clear photo of the medicine packet.
              </p>
              <p>
                Please check the pharmacy stock freshness before visiting
                a pharmacy. Stock availability can change.
              </p>
              <button
                type="button"
                onClick={() => setActivePage("Dashboard")}
              >
                Back to Dashboard
              </button>
            </div>
          </>
        );

      default:
        return null;
    }
  };

  // MAIN LAYOUT
  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-logo">M</div>
          <span>MediFind</span>
        </div>

        <div className="sidebar-label">MENU</div>

        <nav className="sidebar-navigation">
          {menuItems.map((item) => (
            <button
              key={item.name}
              className={`sidebar-link ${
                activePage === item.name ? "selected" : ""
              }`}
              onClick={() => {
                setSelectedPharmacy(null);
                setActivePage(item.name);

                if (item.name === "My Wishlist") {
                  fetchCustomerWishlist();
                }
              }}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.name}

              {item.name === "Notifications" && unreadCount > 0 && (
                <span className="notification-count">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span>Need help?</span>
            <p>We're here to help you find your medicine.</p>
            <button
              type="button"
              onClick={() => setActivePage("Help & Support")}
            >
              Get Support →
            </button>
          </div>

          <button className="logout-button" onClick={onLogout}>
            <span>↪</span> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="topbar-location-label">YOUR LOCATION</p>

            <div className="location-name">
              <span>⌖</span>

              {locationLoading
                ? "Detecting location..."
                : userLocation
                  ? "Current location detected"
                  : "Location not detected"}

              <button
                type="button"
                className="location-refresh-button"
                onClick={detectLocation}
                title="Refresh location"
                disabled={locationLoading}
              >
                ↻
              </button>
            </div>

            {userLocation && (
              <div className="location-coordinate">
                <span>
                  Lat: {userLocation.latitude.toFixed(5)}
                </span>
                <span>
                  Long: {userLocation.longitude.toFixed(5)}
                </span>
              </div>
            )}

            {locationError && (
              <small className="location-error">
                {locationError}
              </small>
            )}
          </div>

          <div className="topbar-actions">
            <button
              className="topbar-notification"
              onClick={() => setActivePage("Notifications")}
              aria-label="Notifications"
            >
              ♧
              {unreadCount > 0 && <span></span>}
            </button>

            <div className="customer-avatar">
              {(profile?.fullName || profile?.name || "C")
                .trim()
                .charAt(0)
                .toUpperCase()}
            </div>

            <div className="customer-info">
              <strong>
                {profile?.fullName || profile?.name || "Customer"}
              </strong>
              <small>Patient Account</small>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {renderPage()}

          <footer className="dashboard-footer">
            © 2026 MediFind. Making medicine discovery easier in Nepal.
          </footer>
        </div>
      </main>
    </div>
  );
}

export default CustomerDashboard;
