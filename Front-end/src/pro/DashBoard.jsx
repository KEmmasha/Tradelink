import { useState, useEffect, useCallback } from "react";
import "../styles/Dashboard.css";
import { useNavigate } from "react-router-dom";

import { FaStar } from "react-icons/fa";
import {
  LuBadgeCheck,
  LuImagePlus,
  LuPencil,
  LuSave,
  LuLayoutGrid,
  LuInbox,
  LuFileText,
  LuBriefcase,
  LuStar,
  LuUserCog,
  LuSearch,
  LuBell,
  LuLogOut,
  LuUser,
  LuMenu,
  LuX,
  LuLink,
  LuTrash2,
} from "react-icons/lu";

const API_BASE = import.meta.env.VITE_API_URL;

const weekDays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const verificationLabels = {
  unsubmitted: "Not Verified",
  pending: "Pending",
  verified: "Verified",
  rejected: "Rejected",
};

// ---- API helper -----------------------------------------------------

const apiRequest = async (url, options = {}) => {
  const token = localStorage.getItem("accessToken");
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    
  }

  if (response.status === 401) {
    
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
    throw new Error(data?.message || "Session expired. Please sign in again.");
  }

  if (!response.ok) {
    throw new Error(data?.message || "Request failed");
  }

  return data.data;
};


const initials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase();
};

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);


const defaultAvailability = () =>
  weekDays.map((day) => ({ day, isAvailable: false, startTime: "", endTime: "" }));

const normalizeAvailability = (value) => {
  const saved = Array.isArray(value) ? value : [];
  return weekDays.map((day) => {
    const match = saved.find((d) => d.day === day);
    return {
      day,
      isAvailable: match?.isAvailable || false,
      startTime: match?.startTime || "",
      endTime: match?.endTime || "",
    };
  });
};

function ProDashboard() {
  const navigate = useNavigate();

  const [tab, setTab] = useState(
    localStorage.getItem("proDashboardTab") || "overview",
  );
  const changeTab = (newTab) => {
    setTab(newTab);
    localStorage.setItem("proDashboardTab", newTab);
  };

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = () => setSidebarOpen(false);


  const [errorMessage, setErrorMessage] = useState("");
  const showError = (err) =>
    setErrorMessage(err?.message || "Something went wrong. Please try again.");

  const PROFILE_NOT_FOUND_MSG = "Tradesperson profile not found";

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileMissing, setProfileMissing] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [createProfileSubmitting, setCreateProfileSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  // ---- enquiries -----
  const [enquiries, setEnquiries] = useState([]);
  const [enquiriesLoading, setEnquiriesLoading] = useState(true);
  const [expandedEnquiryId, setExpandedEnquiryId] = useState(null);
  const [quoteModal, setQuoteModal] = useState(null); 
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteMessage, setQuoteMessage] = useState("");
  const [quoteSubmitting, setQuoteSubmitting] = useState(false);

  // ---- services -----
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [addServiceOpen, setAddServiceOpen] = useState(false);
  const [newService, setNewService] = useState({
    title: "",
    description: "",
    priceType: "hourly",
    price: "",
  });
  const [addServiceSubmitting, setAddServiceSubmitting] = useState(false);
  const [editService, setEditService] = useState(null);

const [editServiceSubmitting, setEditServiceSubmitting] = useState(false);


 
  const [portfolioBusy, setPortfolioBusy] = useState(false);
  const [portfolioCaption, setPortfolioCaption] = useState("");
  const [portfolioFile, setPortfolioFile] = useState(null);
  // ---- reviews -----
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  // ---- notifications -----
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);

  // ---- confirmation modal -----
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  // ---- availability -----
  const [availability, setAvailability] = useState(defaultAvailability());
  const [savingAvailability, setSavingAvailability] = useState(false);

  const portfolio = profile?.portfolio || [];
  const pendingEnquiries = enquiries.filter(
    (e) => e.status === "pending",
  ).length;
  const activeServices = services.filter((s) => s.isActive).length;
  const averageRating = profile?.ratingAverage
    ? profile.ratingAverage.toFixed(1)
    : "0.0";
  const reviewCount = profile?.ratingCount ?? reviews.length;
  const isVerified = profile?.verification?.status === "verified";
  const unreadCount = notifications.filter((n) => !n.read).length;

  // ---- load profile 
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setProfileLoading(true);
      setProfileMissing(false);
      try {
        const data = await apiRequest("/api/tradespeople/profile");
        if (cancelled) return;
        setProfile(data);
        setAvailability(normalizeAvailability(data?.availability));
      } catch (err) {
        if (cancelled) return;
        if (err?.message === PROFILE_NOT_FOUND_MSG) {
          setProfileMissing(true);
          setErrorMessage("");
        } else {
          showError(err);
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  // ---- services -----
  const loadServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const data = await apiRequest("/api/services/my-services");
      setServices(data || []);
    } catch (err) {
      showError(err);
    } finally {
      setServicesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  // ---- enquiries -----
  const loadEnquiries = useCallback(async () => {
    setEnquiriesLoading(true);
    try {
      const data = await apiRequest("/api/enquiries/received");
      setEnquiries(data || []);
    } catch (err) {
      showError(err);
    } finally {
      setEnquiriesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  // ---- reviews 
  useEffect(() => {
    if (!profile?._id) return;

    let cancelled = false;
    const loadReviews = async () => {
      setReviewsLoading(true);
      try {
        const data = await apiRequest(
          `/api/reviews/tradesperson/${profile._id}`,
        );
        if (!cancelled) setReviews(data || []);
      } catch (err) {
        if (!cancelled) showError(err);
      } finally {
        if (!cancelled) setReviewsLoading(false);
      }
    };

    loadReviews();
    return () => {
      cancelled = true;
    };
  }, [profile?._id]);

  // ---- notifications -----
  useEffect(() => {
    let cancelled = false;
    const loadNotifications = async () => {
      try {
        const data = await apiRequest("/api/notifications");
        if (!cancelled) setNotifications(data || []);
      } catch (err) {
        console.error(err);
      }
    };
    loadNotifications();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleNotifPanel = async () => {
    const opening = !notifOpen;
    setNotifOpen(opening);

    if (opening && unreadCount > 0) {
      try {
        await apiRequest("/api/notifications/read-all", { method: "PATCH" });
        setNotifications((current) =>
          current.map((n) => ({ ...n, read: true })),
        );
      } catch (err) {
        showError(err);
      }
    }
  };

  // ---- profile editing -----
  const startEditingProfile = () => {
    setProfileDraft({
      fullName: profile?.userId?.fullName || "",
      avatarUrl: profile?.userId?.avatarUrl || "",
      businessName: profile?.businessName || "",
      bio: profile?.bio || "",
      yearsExperience: profile?.yearsExperience ?? "",
      address: profile?.address || "",
      serviceAreaRadiusKm: profile?.serviceAreaRadiusKm ?? "",
    });
    setEditingProfile(true);
  };

  const updateDraft = (field, value) =>
    setProfileDraft((current) => ({ ...current, [field]: value }));

  const saveProfile = async () => {
    if (!profileDraft) return;

    setSavingProfile(true);
    setErrorMessage("");

    try {
      const updatedProfile = await apiRequest("/api/tradespeople/profile", {
        method: "PUT",
        body: JSON.stringify({
          fullName: profileDraft.fullName.trim(),
          businessName: profileDraft.businessName.trim(),
          bio: profileDraft.bio,
          yearsExperience:
            profileDraft.yearsExperience === ""
              ? undefined
              : Number(profileDraft.yearsExperience),
          serviceAreaRadiusKm:
            profileDraft.serviceAreaRadiusKm === ""
              ? undefined
              : Number(profileDraft.serviceAreaRadiusKm),
          address: profileDraft.address,
        }),
      });

      setProfile((current) => ({
        ...current,
        ...updatedProfile,
        userId: {
          ...current?.userId,
          ...updatedProfile?.userId,
          fullName: profileDraft.fullName,
          avatarUrl: current?.userId?.avatarUrl || "",
        },
      }));

      setEditingProfile(false);
      setProfileDraft(null);
    } catch (err) {
      showError(err);
    } finally {
      setSavingProfile(false);
    }
  };

  const startCreatingProfile = () => {
    setProfileDraft({
      fullName: "",
      businessName: "",
      bio: "",
      yearsExperience: "",
      address: "",
      serviceAreaRadiusKm: "",
    });
    setCreatingProfile(true);
    setErrorMessage("");
  };

  const cancelCreatingProfile = () => {
    if (createProfileSubmitting) return;
    setCreatingProfile(false);
    setProfileDraft(null);
  };

  const submitCreateProfile = async () => {
    if (!profileDraft?.businessName?.trim()) return;

    setCreateProfileSubmitting(true);
    setErrorMessage("");

    try {
      const created = await apiRequest("/api/tradespeople/profile", {
        method: "POST",
        body: JSON.stringify({
          fullName: profileDraft.fullName.trim() || undefined,
          businessName: profileDraft.businessName.trim(),
          bio: profileDraft.bio || undefined,
          yearsExperience:
            profileDraft.yearsExperience === ""
              ? undefined
              : Number(profileDraft.yearsExperience),
          serviceAreaRadiusKm:
            profileDraft.serviceAreaRadiusKm === ""
              ? undefined
              : Number(profileDraft.serviceAreaRadiusKm),
          address: profileDraft.address || undefined,
        }),
      });

      setProfile(created);
      setAvailability(normalizeAvailability(created?.availability));
      setProfileMissing(false);
      setCreatingProfile(false);
      setProfileDraft(null);
    } catch (err) {
      showError(err);
    } finally {
      setCreateProfileSubmitting(false);
    }
  };

  const uploadProfilePhoto = async (file) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showError(new Error("Please select an image file."));
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      showError(new Error("Profile photo must be 10MB or smaller."));
      return;
    }

    setUploadingPhoto(true);
    setErrorMessage("");

    try {
      const token = localStorage.getItem("accessToken");

      const formData = new FormData();
      formData.append("photo", file);

      const response = await fetch(
        `${API_BASE}/api/tradespeople/profile/photo`,
        {
          method: "POST",
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: formData,
        },
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        navigate("/login");
        throw new Error(data.message || "Session expired.");
      }

      if (!response.ok) {
        throw new Error(data.message || "Photo upload failed.");
      }

      setProfile((current) => ({
        ...current,
        userId: {
          ...current?.userId,
          ...data.data,
        },
      }));
    } catch (err) {
      showError(err);
    } finally {
      setUploadingPhoto(false);
    }
  };

  // ---- availability -----
  const toggleDay = (day) => {
    setAvailability((current) =>
      current.map((d) => (d.day === day ? { ...d, isAvailable: !d.isAvailable } : d)),
    );
  };

  const updateDayTime = (day, field, value) => {
    setAvailability((current) =>
      current.map((d) => (d.day === day ? { ...d, [field]: value } : d)),
    );
  };

  const saveAvailability = async () => {
    setSavingAvailability(true);
    try {
    
      const payload = availability.map((d) => ({
        day: d.day,
        isAvailable: d.isAvailable,
        ...(d.startTime ? { startTime: d.startTime } : {}),
        ...(d.endTime ? { endTime: d.endTime } : {}),
      }));

      const updated = await apiRequest("/api/tradespeople/profile", {
        method: "PUT",
        body: JSON.stringify({ availability: payload }),
      });
      setProfile((current) => ({
        ...current,
        ...updated,
        userId: current.userId,
      }));
      setAvailability(normalizeAvailability(updated?.availability));
    } catch (err) {
      showError(err);
    } finally {
      setSavingAvailability(false);
    }
  };

  // ---- services -----
  const toggleService = async (id, nextActive) => {
    try {
      const updated = await apiRequest(`/api/services/${id}`, {
        method: "PUT",
        body: JSON.stringify({ isActive: nextActive }),
      });
      setServices((current) =>
        current.map((s) => (s._id === id ? updated : s)),
      );
    } catch (err) {
      showError(err);
    }
  };

  const submitNewService = async () => {
    if (!newService.title.trim()) return;
    setAddServiceSubmitting(true);
    try {
      const created = await apiRequest("/api/services", {
        method: "POST",
        body: JSON.stringify({
          title: newService.title,
          description: newService.description,
          priceType: newService.priceType,
          price:
            newService.priceType === "quote_on_request" ||
            newService.price === ""
              ? undefined
              : Number(newService.price),
        }),
      });
      setServices((current) => [...current, created]);
      setNewService({
        title: "",
        description: "",
        priceType: "hourly",
        price: "",
      });
      setAddServiceOpen(false);
    } catch (err) {
      showError(err);
    } finally {
      setAddServiceSubmitting(false);
    }
  };

  const updateService = async () => {
  if (!editService?.title.trim()) return;

  setEditServiceSubmitting(true);

  try {
    const updated = await apiRequest(`/api/services/${editService._id}`, {
      method: "PUT",
      body: JSON.stringify({
        title: editService.title,
        description: editService.description,
        priceType: editService.priceType,
        price:
          editService.priceType === "quote_on_request" ||
          editService.price === ""
            ? undefined
            : Number(editService.price),
      }),
    });

    setServices((current) =>
      current.map((s) =>
        s._id === updated._id ? updated : s
      )
    );

    setEditService(null);
  } catch (err) {
    showError(err);
  } finally {
    setEditServiceSubmitting(false);
  }
};

const deleteService = async (id) => {
  try {
    await apiRequest(`/api/services/${id}`, {
      method: "DELETE",
    });

    setServices((current) =>
      current.filter((s) => s._id !== id)
    );

    setConfirmAction(null);
  } catch (err) {
    showError(err);
  }
};

  // ---- portfolio -----
 const addPortfolioPhoto = async () => {
  if (!portfolioFile) return;

  setPortfolioBusy(true);

  try {
    const formData = new FormData();

    formData.append("photo", portfolioFile);
    formData.append("caption", portfolioCaption.trim());

    const token = localStorage.getItem("accessToken");

    const response = await fetch(
      `${API_BASE}/api/tradespeople/portfolio`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to upload portfolio image");
    }

    const item = data.data;

    setProfile((current) => ({
      ...current,
      portfolio: [...(current?.portfolio || []), item],
    }));

    setPortfolioFile(null);
    setPortfolioCaption("");
  } catch (err) {
    showError(err);
  } finally {
    setPortfolioBusy(false);
  }
};

  const removePortfolioItem = async (id) => {
    setPortfolioBusy(true);
    try {
      await apiRequest(`/api/tradespeople/portfolio/${id}`, {
        method: "DELETE",
      });
      setProfile((current) => ({
        ...current,
        portfolio: current.portfolio.filter((item) => item._id !== id),
      }));
    } catch (err) {
      showError(err);
    } finally {
      setPortfolioBusy(false);
    }
  };

  // ---- enquiries -----
  const sendQuote = async () => {
    if (!quoteModal || quoteAmount === "") return;

    setQuoteSubmitting(true);
    setErrorMessage("");

    try {
      const updated = await apiRequest(
        `/api/enquiries/${quoteModal.id}/quote`,
        {
          method: "PATCH",
          body: JSON.stringify({
            quoteAmount: Number(quoteAmount),
            quoteMessage: quoteMessage.trim() || undefined,
          }),
        },
      );

      setEnquiries((current) =>
        current.map((e) =>
          e._id === updated._id
            ? {
                ...e,
                ...updated,
                customerId: updated.customerId || e.customerId,
                serviceId: updated.serviceId || e.serviceId,
              }
            : e,
        ),
      );

      setQuoteModal(null);
      setQuoteAmount("");
      setQuoteMessage("");
    } catch (err) {
      showError(err);
    } finally {
      setQuoteSubmitting(false);
    }
  };

  const completeEnquiry = async (id) => {
    try {
      const updated = await apiRequest(`/api/enquiries/${id}/complete`, {
        method: "PATCH",
      });
      setEnquiries((current) =>
        current.map((e) => (e._id === updated._id ? updated : e)),
      );
    } catch (err) {
      showError(err);
    }
  };

  const declineEnquiry = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to decline this enquiry?"
  );

  if (!confirmed) return;

  try {
    const updated = await apiRequest(
      `/api/enquiries/${id}/decline`,
      {
        method: "PATCH",
      }
    );

    setEnquiries((current) =>
      current.map((e) =>
        e._id === updated._id
          ? { ...e, ...updated }
          : e
      )
    );
  } catch (err) {
    showError(err);
  }
};

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmBusy(true);
    try {
      if (confirmAction.type === "toggleService") {
        await toggleService(confirmAction.id, false);
      }
      if (confirmAction.type === "removePortfolio") {
        await removePortfolioItem(confirmAction.id);
         setConfirmAction(null);
      }
      if (confirmAction.type === "deleteService") {
  await deleteService(confirmAction.id);
}
      setConfirmAction(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const navItems = [
    { key: "overview", label: "Overview", icon: <LuLayoutGrid /> },
    {
      key: "enquiries",
      label: "Enquiries",
      icon: <LuInbox />,
      count: pendingEnquiries,
    },
    { key: "profile", label: "Profile", icon: <LuUser /> },
    { key: "services", label: "Services", icon: <LuFileText /> },
    { key: "portfolio", label: "Portfolio", icon: <LuBriefcase /> },
    { key: "availability", label: "Availability", icon: <LuUserCog /> },
    { key: "reviews", label: "Reviews", icon: <LuStar /> },
  ];

  return (
    <div className="dash-shell">
      {sidebarOpen && <div className="dash-backdrop" onClick={closeSidebar} />}

      <aside className={`dash-sidebar ${sidebarOpen ? "dash-sidebar-open" : ""}`}>
        <div className="dash-sidebar-top">
          <div className="dash-logo">
            <LuLink /> Trade<span className="dash-logo-accent">Link</span>
          </div>
          <button className="dash-sidebar-close" onClick={closeSidebar}>
            <LuX />
          </button>
        </div>

        <p className="dash-sidebar-section">Main</p>
        <div className="dash-sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.key}
              className={
                tab === item.key
                  ? "dash-sidebar-link dash-active"
                  : "dash-sidebar-link"
              }
              onClick={() => {
                changeTab(item.key);
                closeSidebar();
              }}
            >
              {item.icon} {item.label}
              {item.count > 0 && (
                <span className="dash-sidebar-badge">{item.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="dash-sidebar-user">
          <div className="dash-avatar">{initials(profile?.userId?.fullName)}</div>
          <div>
            <b>{profile?.userId?.fullName || "..."}</b>
            <p>{profile?.businessName || ""}</p>
          </div>
          <LuLogOut
            className="dash-sidebar-logout"
            onClick={() => {
              localStorage.removeItem("accessToken");
              navigate("/login");
            }}
          />
        </div>
      </aside>

      <main className="dash-main">
        <div className="dash-topbar">
          <button
            className="dash-sidebar-toggle"
            onClick={() => setSidebarOpen(true)}
          >
            <LuMenu />
          </button>
          <div className="dash-search">
            <LuSearch />
            <input type="text" placeholder="Search enquiries, pros, jobs..." />
          </div>
          <div style={{ position: "relative" }}>
            <LuBell
              className="dash-bell"
              onClick={toggleNotifPanel}
              style={{ cursor: "pointer" }}
            />
            {unreadCount > 0 && (
              <span
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                  background: "#e0442f",
                  color: "#fff",
                  borderRadius: "999px",
                  fontSize: 10,
                  lineHeight: "16px",
                  minWidth: 16,
                  height: 16,
                  textAlign: "center",
                  padding: "0 4px",
                }}
              >
                {unreadCount}
              </span>
            )}
            {notifOpen && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "130%",
                  width: 300,
                  maxHeight: 360,
                  overflowY: "auto",
                  background: "#fff",
                  border: "1px solid #e5e5e5",
                  borderRadius: 8,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  zIndex: 20,
                }}
              >
                {notifications.length === 0 && (
                  <p className="dash-sub-tight" style={{ padding: 12 }}>
                    No notifications yet.
                  </p>
                )}
                {notifications.map((n) => (
                  <div
                    key={n._id}
                    className="dash-card-row"
                    style={{ borderRadius: 0 }}
                  >
                    <div className="dash-enquiry-info">
                      <b>{n.title}</b>
                      <p>{n.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="dash-pro-content">

        {errorMessage && (
          <div
            style={{
              background: "#fdecea",
              color: "#611a15",
              border: "1px solid #f5c6cb",
              borderRadius: 8,
              padding: "10px 14px",
              marginBottom: 16,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>{errorMessage}</span>
            <button
              className="dash-btn-outline"
              onClick={() => setErrorMessage("")}
            >
              Dismiss
            </button>
          </div>
        )}

        {profileMissing && !profileLoading && !creatingProfile && (
          <div className="dash-panel" style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center' }}>
            <div style={{ padding: '32px 24px' }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg, #e5762f 0%, #f0a050 100%)',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px',
                  fontSize: 32,
                }}
              >
                <LuUser />
              </div>
              <h1 className="dash-title" style={{ marginTop: 0, marginBottom: 8 }}>
                Complete Your Tradesperson Profile
              </h1>
              <p className="dash-sub" style={{ maxWidth: 480, margin: '0 auto 28px' }}>
                Your profile hasn't been created yet. Set up your profile to start
                receiving enquiries, listing your services, and using your tradesperson dashboard.
              </p>
              <button
                className="dash-btn-dark"
                style={{ fontSize: 15, padding: '12px 28px' }}
                onClick={startCreatingProfile}
              >
                <LuPencil style={{ marginRight: 8 }} />
                Create Profile
              </button>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: 16,
                marginTop: 36,
                textAlign: 'left',
              }}>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10 }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}><LuInbox /></div>
                  <b style={{ fontSize: 14 }}>Receive Enquiries</b>
                  <p className="dash-sub-tight" style={{ marginTop: 4, marginBottom: 0 }}>
                    Customers can find you and send job requests
                  </p>
                </div>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10 }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}><LuFileText /></div>
                  <b style={{ fontSize: 14 }}>List Services</b>
                  <p className="dash-sub-tight" style={{ marginTop: 4, marginBottom: 0 }}>
                    Add your services with pricing and descriptions
                  </p>
                </div>
                <div style={{ padding: 16, background: '#f8fafc', borderRadius: 10 }}>
                  <div style={{ fontSize: 20, marginBottom: 6 }}><LuBriefcase /></div>
                  <b style={{ fontSize: 14 }}>Showcase Work</b>
                  <p className="dash-sub-tight" style={{ marginTop: 4, marginBottom: 0 }}>
                    Build a portfolio of your past projects
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {(!profileMissing || creatingProfile) && tab === "overview" && (
          <>
            <h1 className="dash-title">Pro Dashboard</h1>
            {profileLoading ? (
              <p className="dash-sub">Loading your dashboard...</p>
            ) : (
              <div className="dash-stat-grid">
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Pending Enquiries</p>
                  <h2>{pendingEnquiries}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Active Services</p>
                  <h2>{activeServices}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Portfolio Projects</p>
                  <h2>{portfolio.length}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Average Rating</p>
                  <h2>
                    {averageRating} <FaStar className="dash-star-inline" />
                  </h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Reviews Received</p>
                  <h2>{reviewCount}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Verification</p>
                  <h2>
                    {
                      verificationLabels[
                        profile?.verification?.status || "unsubmitted"
                      ]
                    }
                  </h2>
                  {!isVerified && (
                    <button
                      className="dash-btn-orange dash-verify-btn"
                      onClick={() => navigate("/pro/verification")}
                    >
                      Get Verified
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {(!profileMissing || creatingProfile) && tab === "profile" && (
          <div className="dash-panel">
            <div className="dash-panel-header">
              <div>
                <h2 className="dash-title">Professional Profile</h2>
                <p className="dash-sub">
                  Manage the information customers see on your profile.
                </p>
              </div>
              {!editingProfile && !profileLoading && (
                <button
                  className="dash-btn-outline"
                  onClick={startEditingProfile}
                >
                  <LuPencil /> Edit Profile
                </button>
              )}
            </div>

            {profileLoading ? (
              <p className="dash-sub">Loading profile...</p>
            ) : (
              <>
                <div className="dash-photo-upload">
                  <div className="dash-photo-preview">
                    {profile?.userId?.avatarUrl ? (
                      <img src={profile.userId.avatarUrl} alt="Profile" />
                    ) : (
                      <span>{initials(profile?.userId?.fullName)}</span>
                    )}
                  </div>

                  {editingProfile && (
                    <div>
                      <label className="dash-btn-outline dash-photo-btn">
                        <LuImagePlus />
                        {uploadingPhoto ? "Uploading..." : "Choose Image"}

                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          hidden
                          disabled={uploadingPhoto}
                          onChange={(e) => {
                            uploadProfilePhoto(e.target.files?.[0]);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <p className="dash-sub-tight">
                        JPG, PNG or WebP. Maximum 10MB.
                      </p>
                    </div>
                  )}
                </div>

                <div className="dash-profile-fields">
                  <label>
                    Full Name
                    <input
                      value={
                        editingProfile
                          ? profileDraft.fullName
                          : profile?.userId?.fullName || ""
                      }
                      disabled={!editingProfile}
                      onChange={(e) => updateDraft("fullName", e.target.value)}
                    />
                  </label>
                  <label>
                    Business Name
                    <input
                      value={
                        editingProfile
                          ? profileDraft.businessName
                          : profile?.businessName || ""
                      }
                      disabled={!editingProfile}
                      onChange={(e) =>
                        updateDraft("businessName", e.target.value)
                      }
                    />
                  </label>
                  <label>
                    Years of Experience
                    <input
                      type="number"
                      value={
                        editingProfile
                          ? profileDraft.yearsExperience
                          : (profile?.yearsExperience ?? "")
                      }
                      disabled={!editingProfile}
                      onChange={(e) =>
                        updateDraft("yearsExperience", e.target.value)
                      }
                    />
                  </label>
                  <label>
                    Address
                    <input
                      value={
                        editingProfile
                          ? profileDraft.address
                          : profile?.address || ""
                      }
                      disabled={!editingProfile}
                      onChange={(e) => updateDraft("address", e.target.value)}
                    />
                  </label>
                  <label>
                    Service Area Radius (km)
                    <input
                      type="number"
                      value={
                        editingProfile
                          ? profileDraft.serviceAreaRadiusKm
                          : (profile?.serviceAreaRadiusKm ?? "")
                      }
                      disabled={!editingProfile}
                      onChange={(e) =>
                        updateDraft("serviceAreaRadiusKm", e.target.value)
                      }
                    />
                  </label>
                  <label className="dash-full-field">
                    Bio
                    <textarea
                      value={
                        editingProfile ? profileDraft.bio : profile?.bio || ""
                      }
                      disabled={!editingProfile}
                      onChange={(e) => updateDraft("bio", e.target.value)}
                    />
                  </label>
                </div>

                <div className="dash-profile-footer">
                  <span className="dash-verification">
                    <LuBadgeCheck />{" "}
                    {isVerified
                      ? "Verified Tradesperson"
                      : verificationLabels[
                          profile?.verification?.status || "unsubmitted"
                        ]}
                  </span>
                  <div className="dash-profile-footer-actions">
                    {!isVerified && (
                      <button
                        className="dash-btn-outline"
                        onClick={() => navigate("/pro/verification")}
                      >
                        Complete Verification
                      </button>
                    )}
                    {editingProfile && (
                      <button
                        className="dash-btn-dark"
                        onClick={saveProfile}
                        disabled={savingProfile}
                      >
                        <LuSave />{" "}
                        {savingProfile ? "Saving..." : "Save Profile"}
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {(!profileMissing || creatingProfile) && tab === "enquiries" && (
          <>
            <h1 className="dash-title">Enquiries</h1>
            <p className="dash-sub">Respond to customers with a quote</p>
            {enquiriesLoading ? (
              <p className="dash-sub">Loading enquiries...</p>
            ) : (
              <div className="dash-list">
                {enquiries.length === 0 && (
                  <p className="dash-sub-tight">No enquiries yet.</p>
                )}
                {enquiries.map((e) => (
                  <div className="dash-card-row" key={e._id}>
                    <div className="dash-enquiry-avatar">
                      {initials(e.customerId?.fullName)}
                    </div>
                    <div className="dash-enquiry-info">
                      <b>{e.serviceId?.title || e.message}</b>
                      <p>
                        {e.customerId?.fullName || "Customer"}
                        {e.preferredDate
                          ? ` · Preferred: ${new Date(e.preferredDate).toLocaleDateString()}`
                          : ""}
                      </p>
                      {expandedEnquiryId === e._id && (
  <div className="dash-enquiry-details">
    <p>
      <strong>Customer message:</strong>
    </p>

    <p className="dash-sub-tight">
      {e.message || "No message provided."}
    </p>

    {e.preferredDate && (
      <p className="dash-sub-tight">
        <strong>Preferred date:</strong>{" "}
        {new Date(e.preferredDate).toLocaleDateString()}
      </p>
    )}

    {(e.status === "quoted" ||
      e.status === "accepted" ||
      e.status === "completed") && (
      <p className="dash-sub-tight">
        <strong>Quote:</strong>{" "}
        {e.quoteAmount != null ? `£${e.quoteAmount}` : "n/a"}
        {e.quoteMessage ? ` — ${e.quoteMessage}` : ""}
      </p>
    )}
  </div>
)}
                    </div>
                    <span className={`dash-status-badge dash-status-${e.status}`}>
                      {capitalize(e.status)}
                    </span>
                    <div className="dash-row-actions">

                      {e.status === "pending" && (
  <>
    <button
      className="dash-btn-outline"
      onClick={() =>
        setExpandedEnquiryId((cur) =>
          cur === e._id ? null : e._id
        )
      }
    >
      {expandedEnquiryId === e._id
        ? "Hide Enquiry"
        : "View Enquiry"}
    </button>

    <button
      className="dash-danger-btn" onClick={() => declineEnquiry(e._id)}
    >
      Decline
    </button>

    <button
      className="dash-btn-dark"
      onClick={() =>
        setQuoteModal({
          id: e._id,
          customerName: e.customerId?.fullName,
        })
      }
    >
      Send Quote
    </button>
  </>
)}
                      {e.status === "quoted" && (
                        <button
                          className="dash-btn-outline"
                          onClick={() =>
                            setExpandedEnquiryId((cur) =>
                              cur === e._id ? null : e._id,
                            )
                          }
                        >
                          {expandedEnquiryId === e._id
                            ? "Hide"
                            : "View Enquiry"}
                        </button>
                      )}
                      {e.status === "accepted" && (
                        <button
                          className="dash-btn-dark"
                          onClick={() => completeEnquiry(e._id)}
                        >
                          Mark Complete
                        </button>
                      )}
                      {e.status === "completed" && (
                        <span className="dash-sub-tight">Job completed</span>
                      )}
                      {e.status === "cancelled" && (
                        <span className="dash-sub-tight">Enquiry cancelled</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        
        {quoteModal && (
          <div className="dash-modal-overlay">
            <div className="dash-modal">
              <div className="dash-modal-header">
                <div>
                  <h2 className="dash-modal-title">Send Quote</h2>
                  <p className="dash-sub">
                    Send a quote to {quoteModal.customerName || "the customer"}
                  </p>
                </div>

                <button
                  className="dash-modal-close"
                  onClick={() => {
                    setQuoteModal(null);
                    setQuoteAmount("");
                    setQuoteMessage("");
                  }}
                  disabled={quoteSubmitting}
                >
                  ×
                </button>
              </div>

              <div className="dash-modal-body">
                <label className="dash-field">
                  <span>Quote Amount</span>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    placeholder="Enter amount"
                    disabled={quoteSubmitting}
                  />
                </label>

                <label className="dash-field">
                  <span>Message</span>
                  <textarea
                    value={quoteMessage}
                    onChange={(e) => setQuoteMessage(e.target.value)}
                    placeholder="Add a message for the customer..."
                    rows="4"
                    disabled={quoteSubmitting}
                  />
                </label>
              </div>

              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => {
                    setQuoteModal(null);
                    setQuoteAmount("");
                    setQuoteMessage("");
                  }}
                  disabled={quoteSubmitting}
                >
                  Cancel
                </button>

                <button
                  className="dash-btn-dark"
                  onClick={sendQuote}
                  disabled={quoteSubmitting || quoteAmount === ""}
                >
                  {quoteSubmitting ? "Sending..." : "Send Quote"}
                </button>
              </div>
            </div>
          </div>
        )}

        {(!profileMissing || creatingProfile) && tab === "services" && (
  <>
    <h1 className="dash-title">Services</h1>

    {servicesLoading ? (
      <p className="dash-sub">Loading services...</p>
    ) : (
      <div className="dash-list">
        {services.length === 0 && (
          <p className="dash-sub-tight">No services added yet.</p>
        )}

        {services.map((s) => (
          <div className="dash-card-row" key={s._id}>
            <div className="dash-enquiry-info">
              <b>{s.title}</b>

              <p>{s.description}</p>

              <p className="dash-meta">
                {s.priceType === "hourly" && `£${s.price}/hr`}
                {s.priceType === "fixed" && `£${s.price} fixed`}
                {s.priceType === "quote_on_request" &&
                  "Quote on request"}
              </p>
            </div>

            <span
              className={`dash-status-badge ${
                s.isActive
                  ? "dash-status-completed"
                  : "dash-status-cancelled"
              }`}
            >
              {s.isActive ? "Active" : "Inactive"}
            </span>

            <div className="dash-row-actions">
              <button
                className="dash-btn-edit"
                onClick={() => setEditService(s)}
              >
                <LuPencil /> Edit
              </button>

              <button
                className="dash-btn-warning"
                onClick={() =>
                  s.isActive
                    ? setConfirmAction({
                        type: "toggleService",
                        id: s._id,
                        name: s.title,
                      })
                    : toggleService(s._id, true)
                }
              >
                {s.isActive ? "Deactivate" : "Activate"}
              </button>

              <button
                className="dash-danger-btn"
                onClick={() =>
                  setConfirmAction({
                    type: "deleteService",
                    id: s._id,
                    name: s.title,
                  })
                }
              >
                <LuTrash2 /> Delete
              </button>
            </div>
          </div>
        ))}

       <button
  className="dash-btn-dark dash-add-btn"
  onClick={() => setAddServiceOpen(true)}
>
  + Add Service
</button>
      </div>
    )}
  </>
)}

{addServiceOpen && (
  <div className="dash-modal-overlay">
    <div className="dash-modal">
      <h2>Add Service</h2>

      <div className="dash-profile-fields">
        <label className="dash-full-field">
          Title
          <input
            value={newService.title}
            onChange={(e) =>
              setNewService((c) => ({
                ...c,
                title: e.target.value,
              }))
            }
          />
        </label>

        <label className="dash-full-field">
          Description
          <textarea
            value={newService.description}
            onChange={(e) =>
              setNewService((c) => ({
                ...c,
                description: e.target.value,
              }))
            }
          />
        </label>

        <label>
          Price Type
          <select
            value={newService.priceType}
            onChange={(e) =>
              setNewService((c) => ({
                ...c,
                priceType: e.target.value,
              }))
            }
          >
            <option value="hourly">Hourly</option>
            <option value="fixed">Fixed</option>
            <option value="quote_on_request">
              Quote on request
            </option>
          </select>
        </label>

        {newService.priceType !== "quote_on_request" && (
          <label>
            Price (£)
            <input
              type="number"
              value={newService.price}
              onChange={(e) =>
                setNewService((c) => ({
                  ...c,
                  price: e.target.value,
                }))
              }
              min="0"
            />
          </label>
        )}
      </div>

      <div className="dash-modal-actions">
        <button
          className="dash-btn-outline"
          onClick={() => setAddServiceOpen(false)}
          disabled={addServiceSubmitting}
        >
          Cancel
        </button>

        <button
          className="dash-btn-dark"
          onClick={submitNewService}
          disabled={
            addServiceSubmitting ||
            !newService.title.trim()
          }
        >
          {addServiceSubmitting ? "Adding..." : "Add Service"}
        </button>
      </div>
    </div>
  </div>
)}

        {(!profileMissing || creatingProfile) && tab === "portfolio" && (
          <>
            <h1 className="dash-title">Portfolio</h1>
            {profileLoading ? (
              <p className="dash-sub">Loading portfolio...</p>
            ) : (
              <div className="dash-grid">
                {portfolio.map((p) => (
                  <div className="dash-job-card" key={p._id}>
                    {p.url ? (
                      <img
                        src={p.url}
                        alt={p.caption}
                        className="dash-portfolio-img"
                      />
                    ) : (
                      <div className="dash-portfolio-placeholder">
                        <LuImagePlus />
                      </div>
                    )}
                    <p className="dash-sub-tight">{p.caption}</p>
                    <button
                      className="dash-btn-outline"
                      disabled={portfolioBusy}
                      onClick={() =>
                        setConfirmAction({
                          type: "removePortfolio",
                          id: p._id,
                          name: p.caption || "this item",
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="dash-job-card dash-portfolio-add">
                  <LuImagePlus />
                  <input
  type="file"
  accept="image/png,image/jpeg,image/jpg,image/webp"
  onChange={(e) => setPortfolioFile(e.target.files[0] || null)}
/>
                  <input
                    type="text"
                    placeholder="Caption"
                    value={portfolioCaption}
                    onChange={(e) => setPortfolioCaption(e.target.value)}
                  />
                  <button
  className="dash-btn-dark"
  onClick={addPortfolioPhoto}
  disabled={portfolioBusy || !portfolioFile}
>
  {portfolioBusy ? "Uploading..." : "Add Photo"}
</button>
                </div>
              </div>
            )}
          </>
        )}

        {(!profileMissing || creatingProfile) && tab === "availability" && (
          <>
            <h1 className="dash-title">Availability</h1>
            {profileLoading ? (
              <p className="dash-sub">Loading availability...</p>
            ) : (
              <>
                <div className="dash-list">
                  {availability.map((d) => (
                    <div className="dash-card-row" key={d.day} style={{ flexWrap: "wrap", gap: 12 }}>
                      <b style={{ minWidth: 90 }}>{d.day}</b>
                      <label className="dash-switch">
                        <input
                          type="checkbox"
                          checked={d.isAvailable}
                          onChange={() => toggleDay(d.day)}
                        />
                        <span>
                          {d.isAvailable ? "Available" : "Unavailable"}
                        </span>
                      </label>
                      {d.isAvailable && (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <input
                            type="time"
                            value={d.startTime}
                            onChange={(e) => updateDayTime(d.day, "startTime", e.target.value)}
                          />
                          <span className="dash-sub-tight">to</span>
                          <input
                            type="time"
                            value={d.endTime}
                            onChange={(e) => updateDayTime(d.day, "endTime", e.target.value)}
                          />
                          <span className="dash-sub-tight">(optional)</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  className="dash-btn-dark"
                  style={{ marginTop: 24, width: 'max-content' }}
                  onClick={saveAvailability}
                  disabled={savingAvailability}
                >
                  <LuSave />{" "}
                  {savingAvailability ? "Saving..." : "Save Availability"}
                </button>
              </>
            )}
          </>
        )}

        {(!profileMissing || creatingProfile) && tab === "reviews" && (
          <>
            <h1 className="dash-title">Reviews</h1>
            <p className="dash-sub">What your customers are saying</p>
            {reviewsLoading ? (
              <p className="dash-sub">Loading reviews...</p>
            ) : (
              <div className="dash-list">
                {reviews.length === 0 && (
                  <p className="dash-sub-tight">No reviews yet.</p>
                )}
                {reviews.map((r) => (
                  <div className="dash-review-card" key={r._id}>
                    <div className="dash-review-top">
                      <b>{r.customerId?.fullName || "Customer"}</b>
                      <span className="dash-time">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="dash-review-stars">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <FaStar key={i} />
                      ))}
                    </div>
                    <p className="dash-sub">{r.comment}</p>
                    {r.response ? (
                      <div style={{ marginTop: 16, padding: 12, background: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                        <b style={{ fontSize: 13, color: "#0D9488" }}>Your Response:</b>
                        <p className="dash-sub" style={{ marginTop: 4 }}>{r.response}</p>
                      </div>
                    ) : (
                      <div style={{ marginTop: 16 }}>
                        <textarea
                          className="dash-textarea"
                          placeholder="Write a response to this review..."
                          id={`response-${r._id}`}
                          style={{ minHeight: 60, marginBottom: 8, width: "100%" }}
                        />
                        <button
                          className="dash-btn-dark"
                          style={{ width: "max-content" }}
                          onClick={async () => {
                            const el = document.getElementById(`response-${r._id}`);
                            if (!el || !el.value.trim()) return;
                            try {
                              const res = await apiRequest(`/api/reviews/${r._id}/respond`, {
                                method: "PATCH",
                                body: JSON.stringify({ response: el.value }),
                              });
                              setReviews((prev) => prev.map((rev) => rev._id === r._id ? res.data : rev));
                            } catch (e) {
                              setErrorMessage(e.message);
                            }
                          }}
                        >
                          Respond
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {creatingProfile && (
          <div className="dash-modal-overlay">
            <div className="dash-modal">
              <div className="dash-modal-header">
                <div>
                  <h2 className="dash-modal-title">Create Your Profile</h2>
                  <p className="dash-sub">
                    Set up your tradesperson profile to get started. You can edit any of these details later.
                  </p>
                </div>
                <button
                  className="dash-modal-close"
                  onClick={cancelCreatingProfile}
                  disabled={createProfileSubmitting}
                >
                  ×
                </button>
              </div>

              <div className="dash-modal-body">
                <div className="dash-profile-fields">
                  <label>
                    Full Name <span className="dash-sub-tight">(optional)</span>
                    <input
                      value={profileDraft?.fullName ?? ""}
                      onChange={(e) => updateDraft("fullName", e.target.value)}
                      placeholder="Your full name"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                  <label>
                    Business Name <span style={{ color: "#b91c1c" }}>*</span>
                    <input
                      value={profileDraft?.businessName ?? ""}
                      onChange={(e) => updateDraft("businessName", e.target.value)}
                      placeholder="e.g. Smith Plumbing Services"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                  <label>
                    Years of Experience <span className="dash-sub-tight">(optional)</span>
                    <input
                      type="number"
                      min="0"
                      value={profileDraft?.yearsExperience ?? ""}
                      onChange={(e) => updateDraft("yearsExperience", e.target.value)}
                      placeholder="0"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                  <label>
                    Service Area Radius (km) <span className="dash-sub-tight">(optional)</span>
                    <input
                      type="number"
                      min="0"
                      value={profileDraft?.serviceAreaRadiusKm ?? ""}
                      onChange={(e) => updateDraft("serviceAreaRadiusKm", e.target.value)}
                      placeholder="e.g. 25"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                  <label className="dash-full-field">
                    Address / Location <span className="dash-sub-tight">(optional)</span>
                    <input
                      value={profileDraft?.address ?? ""}
                      onChange={(e) => updateDraft("address", e.target.value)}
                      placeholder="Town or area you work in"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                  <label className="dash-full-field">
                    Bio / About You <span className="dash-sub-tight">(optional)</span>
                    <textarea
                      value={profileDraft?.bio ?? ""}
                      onChange={(e) => updateDraft("bio", e.target.value)}
                      placeholder="Tell customers a bit about you and your business..."
                      rows="4"
                      disabled={createProfileSubmitting}
                    />
                  </label>
                </div>
              </div>

              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={cancelCreatingProfile}
                  disabled={createProfileSubmitting}
                >
                  Cancel
                </button>
                <button
                  className="dash-btn-dark"
                  onClick={submitCreateProfile}
                  disabled={createProfileSubmitting || !profileDraft?.businessName?.trim()}
                >
                  {createProfileSubmitting ? "Creating..." : "Create Profile"}
                </button>
              </div>
            </div>
          </div>
        )}

        {confirmAction && (
          <div className="dash-modal-overlay">
            <div className="dash-modal">
              <h2>
                {confirmAction.type === "toggleService" &&
                  "Deactivate Service?"}
                {confirmAction.type === "removePortfolio" &&
                  "Remove Portfolio Item?"}
                  {confirmAction.type === "deleteService" &&
    "Delete Service?"}
              </h2>
              <p>
                Are you sure you want to{" "}
                {confirmAction.type === "toggleService" && "deactivate"}
                {confirmAction.type === "removePortfolio" && "remove"}{" "}
                {confirmAction.type === "deleteService" && "delete"}{" "}
                <b>{confirmAction.name}</b>?
              </p>
              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => setConfirmAction(null)}
                  disabled={confirmBusy}
                >
                  Cancel
                </button>
                <button
                  className="dash-danger-btn"
                  onClick={handleConfirmAction}
                  disabled={confirmBusy}
                >
                 {confirmBusy
  ? "Working..."
  : confirmAction.type === "toggleService"
    ? "Deactivate"
    : confirmAction.type === "deleteService"
      ? "Delete"
      : "Remove"}
                </button>
              </div>
            </div>
          </div>
        )}

        {quoteModal && (
          <div className="dash-modal-overlay">
            <div className="dash-modal">
              <h2>
                Send Quote{" "}
                {quoteModal.customerName ? `to ${quoteModal.customerName}` : ""}
              </h2>
              <div className="dash-profile-fields">
                <label>
                  Quote Amount (£)
                  <input
                    type="number"
                    value={quoteAmount}
                    onChange={(e) => setQuoteAmount(e.target.value)}
                    min="0"
                    step="0.01"
                    placeholder="Enter amount"
                  />
                </label>
                <label className="dash-full-field">
                  Message (optional)
                  <textarea
                    value={quoteMessage}
                    onChange={(e) => setQuoteMessage(e.target.value)}
                  />
                </label>
              </div>
              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => {
                    setQuoteModal(null);
                    setQuoteAmount("");
                    setQuoteMessage("");
                  }}
                  disabled={quoteSubmitting}
                >
                  Cancel
                </button>
                <button
                  className="dash-btn-dark"
                  onClick={sendQuote}
                  disabled={
                    quoteSubmitting ||
                    quoteAmount === "" ||
                    Number(quoteAmount) < 0
                  }
                >
                  {quoteSubmitting ? "Sending..." : "Send Quote"}
                </button>
              </div>
            </div>
          </div>
        )}

        {editService && (
  <div className="dash-modal-overlay">
    <div className="dash-modal">
      <h2>Edit Service</h2>

      <div className="dash-profile-fields">
        <label className="dash-full-field">
          Title
          <input
            value={editService.title}
            onChange={(e) =>
              setEditService((c) => ({
                ...c,
                title: e.target.value,
              }))
            }
          />
        </label>

        <label className="dash-full-field">
          Description
          <textarea
            value={editService.description}
            onChange={(e) =>
              setEditService((c) => ({
                ...c,
                description: e.target.value,
              }))
            }
          />
        </label>

        <label>
          Price Type
          <select
            value={editService.priceType}
            onChange={(e) =>
              setEditService((c) => ({
                ...c,
                priceType: e.target.value,
              }))
            }
          >
            <option value="hourly">Hourly</option>
            <option value="fixed">Fixed</option>
            <option value="quote_on_request">
              Quote on request
            </option>
          </select>
        </label>

        {editService.priceType !== "quote_on_request" && (
          <label>
            Price (£)
            <input
              type="number"
              value={editService.price ?? ""}
              onChange={(e) =>
                setEditService((c) => ({
                  ...c,
                  price: e.target.value,
                }))
              }
              min="0"
            />
          </label>
        )}
      </div>

      <div className="dash-modal-actions">
        <button
          className="dash-btn-outline"
          onClick={() => setEditService(null)}
          disabled={editServiceSubmitting}
        >
          Cancel
        </button>

        <button
          className="dash-btn-dark"
          onClick={updateService}
          disabled={
            editServiceSubmitting ||
            !editService.title.trim()
          }
        >
          {editServiceSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  </div>
)}
      
</div>
</main>
    </div>
  );
}

export default ProDashboard;
