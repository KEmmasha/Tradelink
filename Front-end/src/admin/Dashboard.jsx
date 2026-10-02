import { useState, useEffect, useCallback, useMemo } from "react";
import "../styles/Dashboard.css";
import { useNavigate } from "react-router-dom";
import {
  LuLayoutGrid,
  LuShieldCheck,
  LuFlag,
  LuUser,
  LuGrid3X3,
  LuChartBar,
  LuSearch,
  LuBell,
  LuLogOut,
  LuMenu,
  LuX,
  LuLink,
  LuFileText,
  LuBriefcase,
  LuGem,
  LuPlus,
  LuUserPlus,
  LuPencil,
  LuTrash2,
  LuEye,
  LuBan,
  LuPower,
  LuRefreshCw,
  LuCheck,
  LuUserCheck
} from 'react-icons/lu';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const API_BASE = import.meta.env.VITE_API_URL;

// ---- API helper ----------------------
async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("accessToken");

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  let result = null;
  try {
    result = await response.json();
  } catch {
    
  }

  if (response.status === 401) {
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
    throw new Error("Session expired. Redirecting to login...");
  }

  if (!response.ok || !result?.success) {
    throw new Error(
      result?.message || "Something went wrong. Please try again.",
    );
  }

  return result.data;
}

const initials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase();
};

const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

function AdminDashboard() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const closeSidebar = () => setSidebarOpen(false);

  const [errorMessage, setErrorMessage] = useState("");
  const showError = (err) =>
    setErrorMessage(err?.message || "Something went wrong. Please try again.");


  const [admin, setAdmin] = useState(null);


  const [verificationQueue, setVerificationQueue] = useState([]);
  const [verificationsLoading, setVerificationsLoading] = useState(true);


  const [flaggedReviews, setFlaggedReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);


  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState("");

  
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

 
  const [analytics, setAnalytics] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [modal, setModal] = useState(null);
  const [modalBusy, setModalBusy] = useState(false);

  
  useEffect(() => {
    apiRequest("/api/auth/me").then(setAdmin).catch(showError);
  }, []);

  const loadVerifications = useCallback(async () => {
    setVerificationsLoading(true);
    try {
      setVerificationQueue(await apiRequest("/api/admin/verifications"));
    } catch (err) {
      showError(err);
    } finally {
      setVerificationsLoading(false);
    }
  }, []);

  const loadFlaggedReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      setFlaggedReviews(await apiRequest("/api/admin/reviews/flagged"));
    } catch (err) {
      showError(err);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try {
      setUsers(await apiRequest("/api/admin/users"));
    } catch (err) {
      showError(err);
    } finally {
      setUsersLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      setCategories(await apiRequest("/api/categories"));
    } catch (err) {
      showError(err);
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  const loadAnalytics = useCallback(async () => {
    setAnalyticsLoading(true);
    try {
      setAnalytics(await apiRequest("/api/admin/analytics"));
    } catch (err) {
      showError(err);
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVerifications();
  }, [loadVerifications]);
  useEffect(() => {
    loadFlaggedReviews();
  }, [loadFlaggedReviews]);
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);


  const recentActivity = useMemo(() => {
    const fromVerifications = verificationQueue.map((v) => ({
      id: `v-${v._id}`,
      icon: <LuShieldCheck />,
      text: `${v.userId?.fullName || "A tradesperson"} submitted verification documents`,
      date: v.updatedAt,
    }));
    const fromReviews = flaggedReviews.map((r) => ({
      id: `r-${r._id}`,
      icon: <LuFlag />,
      text: `A review on ${r.tradespersonId?.businessName || "a tradesperson"} was flagged`,
      date: r.createdAt,
    }));
    return [...fromVerifications, ...fromReviews]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 6);
  }, [verificationQueue, flaggedReviews]);

  const pendingToday = verificationQueue.filter(
    (v) => new Date(v.updatedAt).toDateString() === new Date().toDateString(),
  ).length;

  const CHART_BRAND = "#e5762f";
  const CHART_BRAND_LIGHT = "#f0a050";
  const CHART_GRID = "#E2E8F0";
  const CHART_AXIS = "#64748b";
  const CHART_AXIS_LINE = "#CBD5E1";
  const CHART_CUSTOMER = "#0D9488";
  const CHART_ADMIN_DARK = "#0b0f17";

  const chartContentStyle = {
    background: "#FFFFFF",
    border: `1px solid ${CHART_GRID}`,
    borderRadius: 12,
    boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 4px 8px rgba(0,0,0,0.04)",
    padding: "10px 12px",
    color: "#1e293b",
    fontSize: 13,
  };

  const brandGradientDefs = (id) => (
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={CHART_BRAND} />
        <stop offset="100%" stopColor={CHART_BRAND_LIGHT} />
      </linearGradient>
    </defs>
  );

  const userRoleChartData = useMemo(() => {
    if (usersLoading) return [];
    const counts = { admin: 0, customer: 0, tradesperson: 0 };
    for (const u of users) counts[u.role] = (counts[u.role] || 0) + 1;
    return [
      { name: "Tradespeople", value: counts.tradesperson, color: CHART_BRAND },
      { name: "Customers", value: counts.customer, color: CHART_CUSTOMER },
      { name: "Admins", value: counts.admin, color: CHART_ADMIN_DARK },
    ].filter((d) => d.value > 0);
  }, [users, usersLoading]);

  const verificationChartData = useMemo(() => {
    if (analyticsLoading || verificationsLoading) return [];
    const data = [];
    if (analytics && typeof analytics.verifiedTradespeople === "number") {
      data.push({ name: "Verified", value: analytics.verifiedTradespeople });
    }
    if (Array.isArray(verificationQueue)) {
      data.push({ name: "Pending", value: verificationQueue.length });
    }
    return data;
  }, [analytics, analyticsLoading, verificationQueue, verificationsLoading]);

  const enquiryChartData = useMemo(() => {
    if (analyticsLoading || !analytics) return [];
    const data = [];
    if (typeof analytics.enquiriesThisMonth === "number") {
      data.push({ name: "This Month", value: analytics.enquiriesThisMonth });
    }
    if (typeof analytics.totalEnquiries === "number") {
      data.push({ name: "All Time", value: analytics.totalEnquiries });
    }
    return data;
  }, [analytics, analyticsLoading]);

  const topCategoryChartData = useMemo(() => {
    if (analyticsLoading || !analytics?.topCategory) return [];
    const { name, count } = analytics.topCategory;
    if (!name || typeof count !== "number") return [];
    return [{ name, value: count }];
  }, [analytics, analyticsLoading]);

  // ---- verifications -----
  const approveVerification = async (id) => {
    setModalBusy(true);
    try {
      await apiRequest(`/api/admin/verifications/${id}/approve`, {
        method: "PATCH",
      });
      setVerificationQueue((current) => current.filter((v) => v._id !== id));
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const rejectVerification = async (id, reason) => {
    if (!reason.trim()) return;
    setModalBusy(true);
    try {
      await apiRequest(`/api/admin/verifications/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      });
      setVerificationQueue((current) => current.filter((v) => v._id !== id));
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const askApproveVerification = (item) => {
    setModal({
      type: "confirm",
      title: "Approve Verification?",
      message: `Are you sure you want to approve "${item.businessName}"?`,
      confirmText: "Approve",
      danger: false,
      action: () => approveVerification(item._id),
    });
  };

  const askRejectVerification = (item) => {
    setModal({ type: "rejectVerification", item });
  };

  // ---- flagged reviews -----
  const removeReview = async (id) => {
    setModalBusy(true);
    try {
      await apiRequest(`/api/admin/reviews/${id}/remove`, { method: "PATCH" });
      setFlaggedReviews((current) => current.filter((r) => r._id !== id));
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const restoreReview = async (id) => {
    try {
      await apiRequest(`/api/admin/reviews/${id}/restore`, { method: "PATCH" });
      setFlaggedReviews((current) => current.filter((r) => r._id !== id));
      setModal(null);
    } catch (err) {
      showError(err);
    }
  };

  const askRemoveReview = (review) => {
    setModal({
      type: "confirm",
      title: "Remove Review?",
      message: `Are you sure you want to remove the flagged review on "${review.tradespersonId?.businessName || "this tradesperson"}"?`,
      confirmText: "Remove",
      danger: true,
      action: () => removeReview(review._id),
    });
  };

  // ---- users -----
  const toggleUserStatus = async (user) => {
    setModalBusy(true);
    try {
      const endpoint = user.active ? "deactivate" : "activate";
      const updated = await apiRequest(
        `/api/admin/users/${user._id}/${endpoint}`,
        { method: "PATCH" },
      );
      setUsers((current) =>
        current.map((u) => (u._id === updated._id ? updated : u)),
      );
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const askToggleUserStatus = (user) => {
    const isSuspending = user.active;
    setModal({
      type: "confirm",
      title: isSuspending ? "Suspend Account?" : "Activate Account?",
      message: isSuspending
        ? `Are you sure you want to suspend "${user.fullName}"?`
        : `Are you sure you want to activate "${user.fullName}"?`,
      confirmText: isSuspending ? "Suspend" : "Activate",
      danger: isSuspending,
      action: () => toggleUserStatus(user),
    });
  };

  const filteredUsers = users.filter(
    (u) =>
      u.fullName?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase()),
  );

  // ---- categories -----
  const addCategory = async (name, description) => {
    if (!name.trim()) return;
    setModalBusy(true);
    try {
      const created = await apiRequest("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: name.trim(), description }),
      });
      setCategories((current) => [...current, created]);
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const editCategory = async (id, name, description) => {
    if (!name.trim()) return;
    setModalBusy(true);
    try {
      const updated = await apiRequest(`/api/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name: name.trim(), description }),
      });
      setCategories((current) =>
        current.map((c) => (c._id === id ? updated : c)),
      );
      setModal(null);
    } catch (err) {
      showError(err);
    } finally {
      setModalBusy(false);
    }
  };

  const toggleCategoryActive = async (category) => {
    try {
      if (category.isActive) {
        const updated = await apiRequest(`/api/categories/${category._id}`, {
          method: "DELETE",
        });
        setCategories((current) =>
          current.map((c) => (c._id === category._id ? updated : c)),
        );
      } else {
        const updated = await apiRequest(`/api/categories/${category._id}`, {
          method: "PUT",
          body: JSON.stringify({ isActive: true }),
        });
        setCategories((current) =>
          current.map((c) => (c._id === category._id ? updated : c)),
        );
      }
    } catch (err) {
      showError(err);
    }
  };

  const viewCategoryPros = async (category) => {
    setModal({ type: "viewPros", category, loading: true, pros: [] });
    try {
      const data = await apiRequest(
        `/api/tradespeople?category=${encodeURIComponent(category.name)}`,
      );
      setModal({
        type: "viewPros",
        category,
        loading: false,
        pros: data || [],
      });
    } catch (err) {
      showError(err);
      setModal(null);
    }
  };

  const navItems = [
    { key: "overview", label: "Overview", icon: <LuLayoutGrid /> },
    {
      key: "verifications",
      label: "Verifications",
      icon: <LuShieldCheck />,
      count: verificationQueue.length,
    },
    {
      key: "reviews",
      label: "Reported Reviews",
      icon: <LuFlag />,
      count: flaggedReviews.length,
    },
    { key: "users", label: "Users", icon: <LuUser /> },
    { key: "categories", label: "Categories", icon: <LuGrid3X3 /> },
    { key: "analytics", label: "Analytics", icon: <LuChartBar /> },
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

        <p className="dash-sidebar-section">Admin</p>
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
                setTab(item.key);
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
          <div className="dash-avatar">{initials(admin?.fullName)}</div>
          <div>
            <b>{admin?.fullName || "..."}</b>
            <p>Administrator</p>
          </div>
          <LuLogOut
            className="dash-sidebar-logout"
            onClick={() => navigate("/login")}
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
          <LuBell className="dash-bell" />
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

        {tab === "overview" && (
          <>
            <h1 className="dash-title">Platform overview</h1>
            <p className="dash-sub">Monitor the health and growth of TradeLink</p>

            <div className="dash-stat-grid">
              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>PENDING VERIFICATIONS</span>
                  <LuShieldCheck />
                </div>
                <h2>
                  {verificationsLoading ? "..." : verificationQueue.length}
                </h2>
                <p>{pendingToday} new today</p>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>REPORTED REVIEWS</span>
                  <LuFlag />
                </div>
                <h2>{reviewsLoading ? "..." : flaggedReviews.length}</h2>
                <p>{flaggedReviews.length} unresolved</p>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>TOTAL USERS</span>
                  <LuUser />
                </div>
                <h2>
                  {analyticsLoading
                    ? "..."
                    : (analytics?.totalUsers ?? users.length)}
                </h2>
                <p>
                  {analyticsLoading
                    ? ""
                    : `${analytics?.activeUsers ?? 0} active`}
                </p>
              </div>
              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>ENQUIRIES THIS MONTH</span>
                  <LuBriefcase />
                </div>
                <h2>
                  {analyticsLoading
                    ? "..."
                    : (analytics?.enquiriesThisMonth ?? 0)}
                </h2>
                <p>
                  {analyticsLoading
                    ? ""
                    : `${analytics?.totalEnquiries ?? 0} all time`}
                </p>
              </div>
            </div>

            <div className="dash-overview-grid">
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <b>Recent activity</b>
                </div>
                {recentActivity.length === 0 && (
                  <p className="dash-muted">Nothing to show yet.</p>
                )}
                {recentActivity.map((a) => (
                  <div className="dash-activity-row" key={a.id}>
                    <div className="dash-activity-icon">{a.icon}</div>
                    <div className="dash-enquiry-info">
                      <b>{a.text}</b>
                      <p>{timeAgo(a.date)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dash-panel">
                <div className="dash-panel-header">
                  <b>Top category</b>
                </div>
                {analyticsLoading ? (
                  <p className="dash-muted">Loading...</p>
                ) : analytics?.topCategory ? (
                  <div className="dash-activity-row">
                    <div className="dash-activity-icon">
                      <LuGrid3X3 />
                    </div>
                    <div className="dash-enquiry-info">
                      <b>{analytics.topCategory.name}</b>
                      <p>{analytics.topCategory.count} verified pros</p>
                    </div>
                  </div>
                ) : (
                  <p className="dash-muted">No category data yet.</p>
                )}
              </div>
            </div>
          </>
        )}

        {tab === "verifications" && (
          <>
            <h1 className="dash-title">Verifications</h1>
            <p className="dash-sub">Review identity and credential submissions</p>

            {verificationsLoading ? (
              <p className="dash-sub">Loading...</p>
            ) : (
              <div className="dash-table">
                <div className="dash-table-header">
                  <span>Name</span>
                  <span>Trade</span>
                  <span>Location</span>
                  <span>Submitted</span>
                  <span>Docs</span>
                  <span>Actions</span>
                </div>
                {verificationQueue.length === 0 && (
                  <p className="dash-muted" style={{ padding: 16 }}>
                    No pending verifications.
                  </p>
                )}
                {verificationQueue.map((item) => (
                  <div className="dash-table-row" key={item._id}>
                    <div className="dash-table-user">
                      <div className="dash-row-avatar">
                        {initials(item.userId?.fullName)}
                      </div>
                      <b>{item.userId?.fullName}</b>
                    </div>
                    <span>
                      {(item.categories || []).map((c) => c.name).join(", ") ||
                        "—"}
                    </span>
                    <span className="dash-muted">{item.address || "—"}</span>
                    <span className="dash-muted">{timeAgo(item.updatedAt)}</span>
                    <span className="dash-docs">
                      <LuFileText /> {item.verification?.documents?.length || 0}
                    </span>
                    <div className="dash-table-actions">
                      <span className="dash-status-badge dash-status-pending">
                        Pending
                      </span>
                      <button className="dash-btn-approve" onClick={() => askApproveVerification(item)}><LuCheck /> Approve</button>
                      <button className="dash-btn-reject" onClick={() => askRejectVerification(item)}><LuX /> Reject</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "reviews" && (
          <>
            <h1 className="dash-title">Reported reviews</h1>
            <p className="dash-sub">Moderate flagged reviews from customers</p>

            {reviewsLoading ? (
              <p className="dash-sub">Loading...</p>
            ) : (
              <div className="dash-table">
                <div className="dash-table-header dash-table-header-5">
                  <span>Professional</span>
                  <span>Comment</span>
                  <span>Reason</span>
                  <span>Status</span>
                  <span>Actions</span>
                </div>
                {flaggedReviews.length === 0 && (
                  <p className="dash-muted" style={{ padding: 16 }}>
                    No flagged reviews.
                  </p>
                )}
                {flaggedReviews.map((review) => (
                  <div className="dash-table-row dash-table-row-5" key={review._id}>
                    <b>{review.tradespersonId?.businessName || "—"}</b>
                    <span className="dash-muted">{review.comment || "—"}</span>
                    <span className="dash-muted">{review.flagReason || "—"}</span>
                    <span className="dash-status-badge dash-status-pending">
                      Flagged
                    </span>
                    <div className="dash-table-actions">
                      <button className="dash-danger-btn" onClick={() => askRemoveReview(review)}><LuTrash2 /> Remove</button>
                      <button
                        className="dash-link-btn dash-muted-link"
                        onClick={() => restoreReview(review._id)}
                      >
                        Dismiss flag
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "users" && (
          <>
            <div className="dash-page-header">
              <div>
                <h1 className="dash-title">Users</h1>
                <p className="dash-sub">Search and manage platform users</p>
              </div>
              <button
                className="dash-btn-dark"
                disabled
                title="Will work on it next for backend"
                style={{ opacity: 0.5, cursor: "not-allowed" }}
              >
                + Add Tradesperson
              </button>
            </div>

            <div className="dash-user-search">
              <LuSearch />
              <input
                type="text"
                placeholder="Search name or email..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>

            {usersLoading ? (
              <p className="dash-sub">Loading...</p>
            ) : (
              <div className="dash-table">
                <div className="dash-table-header dash-table-header-5">
                  <span>User</span>
                  <span>Role</span>
                  <span>Joined</span>
                  <span>Status</span>
                  <span>Actions</span>
                </div>
                {filteredUsers.map((user) => (
                  <div className="dash-table-row dash-table-row-5" key={user._id}>
                    <div className="dash-table-user">
                      <div className="dash-row-avatar">
                        {initials(user.fullName)}
                      </div>
                      <div>
                        <b>{user.fullName}</b>
                        <p className="dash-muted-small">{user.email}</p>
                      </div>
                    </div>
                    <span>{user.role}</span>
                    <span className="dash-muted">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`dash-status-badge ${user.active ? "dash-status-approved" : "dash-status-rejected"}`}
                    >
                      {user.active ? "Active" : "Suspended"}
                    </span>
                    <div className="dash-table-actions">
                      <button className={user.active ? "dash-btn-reject" : "dash-btn-approve"} disabled={user.role === "admin"} title={user.role === "admin" ? "Admin accounts can't be deactivated" : undefined} onClick={() => askToggleUserStatus(user)}>{user.active ? <><LuBan /> Suspend</> : <><LuUserCheck /> Activate</>}</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "categories" && (
          <>
            <div className="dash-page-header">
              <div>
                <h1 className="dash-title">Trade categories</h1>
                <p className="dash-sub">
                  Manage the trades available on the platform
                </p>
              </div>
              <button className="dash-btn-orange" onClick={() => setModal({ type: "category" })}><LuPlus /> Add Category</button>
            </div>

            {categoriesLoading ? (
              <p className="dash-sub">Loading...</p>
            ) : (
              <div className="dash-grid">
                {categories.map((cat) => (
                  <div className="dash-category-card" key={cat._id}>
                    <div className="dash-category-header">
                      <div className="dash-category-icon-wrapper">
                        <LuGem />
                      </div>
                      <span className={`dash-category-status ${cat.isActive ? 'active' : 'inactive'}`}>
                        {cat.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    
                    <div className="dash-category-content">
                      <h3>{cat.name}</h3>
                      <p className="dash-muted">
                        {cat.description || "No description provided."}
                      </p>
                    </div>

                    <div className="dash-category-actions">
                      <button
                        className="dash-btn-edit"
                        onClick={() =>
                          setModal({ type: "editCategory", category: cat })
                        }
                      >
                        <LuPencil /> Edit
                      </button>
                      
                      <button 
                        className="dash-link-btn" 
                        onClick={() => viewCategoryPros(cat)}
                      >
                        <LuEye /> Pros
                      </button>
                      
                      <button
                        className={cat.isActive ? "dash-btn-warning" : "dash-btn-approve"}
                        onClick={() => toggleCategoryActive(cat)}
                      >
                        {cat.isActive ? <><LuPower /> Pause</> : <><LuCheck /> Active</>}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "analytics" && (
          <>
            <h1 className="dash-title">Analytics</h1>
            <p className="dash-sub">Platform totals as of right now</p>

            {analyticsLoading ? (
              <p className="dash-sub">Loading...</p>
            ) : (
              <div className="dash-stat-grid">
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Total Users</p>
                  <h2>{analytics?.totalUsers ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Active Users</p>
                  <h2>{analytics?.activeUsers ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Total Tradespeople</p>
                  <h2>{analytics?.totalTradespeople ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Verified Tradespeople</p>
                  <h2>{analytics?.verifiedTradespeople ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Total Enquiries</p>
                  <h2>{analytics?.totalEnquiries ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Enquiries This Month</p>
                  <h2>{analytics?.enquiriesThisMonth ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Total Reviews</p>
                  <h2>{analytics?.totalReviews ?? 0}</h2>
                </div>
                <div className="dash-stat-card">
                  <p className="dash-sub-tight">Top Category</p>
                  <h2>{analytics?.topCategory?.name || "—"}</h2>
                </div>
              </div>
            )}

            <div className="dash-overview-grid" style={{ marginTop: 24 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="dash-panel">
                  <div className="dash-panel-header">
                    <div>
                      <b>Verification Snapshot</b>
                      <p className="dash-sub">
                        Verified vs. currently pending. Unsubmitted and rejected statuses are
                        not broken out by this endpoint.
                      </p>
                    </div>
                  </div>
                  <div style={{ width: "100%", height: 300, marginTop: 16 }}>
                    {analyticsLoading || verificationsLoading ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 96 }}>
                        Loading...
                      </p>
                    ) : verificationChartData.length === 0 ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 96 }}>
                        No verification data yet.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={verificationChartData} margin={{ top: 10, right: 16, bottom: 10, left: 0 }}>
                          {brandGradientDefs("verificationGradient")}
                          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: CHART_AXIS, fontSize: 12 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: CHART_AXIS, fontSize: 12 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(229,118,47,0.06)" }}
                            contentStyle={chartContentStyle}
                            formatter={(value) => [value, "Tradespeople"]}
                          />
                          <Bar
                            dataKey="value"
                            fill="url(#verificationGradient)"
                            radius={[10, 10, 0, 0]}
                            barSize={80}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="dash-panel">
                  <div className="dash-panel-header">
                    <div>
                      <b>Enquiry Volume</b>
                      <p className="dash-sub">Current month compared to all time.</p>
                    </div>
                  </div>
                  <div style={{ width: "100%", height: 280, marginTop: 16 }}>
                    {analyticsLoading ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 88 }}>
                        Loading...
                      </p>
                    ) : enquiryChartData.length === 0 ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 88 }}>
                        No enquiry data yet.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={enquiryChartData} margin={{ top: 10, right: 16, bottom: 10, left: 0 }}>
                          {brandGradientDefs("enquiryGradient")}
                          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} vertical={false} />
                          <XAxis
                            dataKey="name"
                            tick={{ fill: CHART_AXIS, fontSize: 12 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                          />
                          <YAxis
                            tick={{ fill: CHART_AXIS, fontSize: 12 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(229,118,47,0.06)" }}
                            contentStyle={chartContentStyle}
                            formatter={(value) => [value, "Enquiries"]}
                          />
                          <Bar
                            dataKey="value"
                            fill="url(#enquiryGradient)"
                            radius={[10, 10, 0, 0]}
                            barSize={80}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div className="dash-panel">
                  <div className="dash-panel-header">
                    <div>
                      <b>User Roles</b>
                      <p className="dash-sub">All registered users by account type.</p>
                    </div>
                  </div>
                  <div style={{ width: "100%", height: 280, marginTop: 8 }}>
                    {usersLoading ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 88 }}>
                        Loading...
                      </p>
                    ) : userRoleChartData.length === 0 ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 88 }}>
                        No user data yet.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={userRoleChartData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="48%"
                            outerRadius={90}
                            innerRadius={52}
                            paddingAngle={2}
                            stroke="#fff"
                            strokeWidth={2}
                          >
                            {userRoleChartData.map((entry, idx) => (
                              <Cell key={`cell-${idx}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={chartContentStyle}
                            formatter={(value) => [value, "Users"]}
                          />
                          <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            wrapperStyle={{ fontSize: 12, color: CHART_AXIS }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                <div className="dash-panel">
                  <div className="dash-panel-header">
                    <div>
                      <b>Top Category</b>
                      <p className="dash-sub">Verified professionals in your leading category.</p>
                    </div>
                  </div>
                  <div style={{ width: "100%", height: 220, marginTop: 16 }}>
                    {analyticsLoading ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 72 }}>
                        Loading...
                      </p>
                    ) : topCategoryChartData.length === 0 ? (
                      <p className="dash-sub" style={{ textAlign: "center", marginTop: 72 }}>
                        No category data yet.
                      </p>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={topCategoryChartData}
                          layout="vertical"
                          margin={{ top: 20, right: 24, bottom: 20, left: 8 }}
                        >
                          {brandGradientDefs("topCategoryGradient")}
                          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID} horizontal={false} />
                          <XAxis
                            type="number"
                            tick={{ fill: CHART_AXIS, fontSize: 12 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                            allowDecimals={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            tick={{ fill: "#1e293b", fontSize: 13, fontWeight: 600 }}
                            axisLine={{ stroke: CHART_AXIS_LINE }}
                            tickLine={false}
                            width={110}
                          />
                          <Tooltip
                            cursor={{ fill: "rgba(229,118,47,0.06)" }}
                            contentStyle={chartContentStyle}
                            formatter={(value) => [value, "Verified professionals"]}
                          />
                          <Bar
                            dataKey="value"
                            fill="url(#topCategoryGradient)"
                            radius={[0, 10, 10, 0]}
                            barSize={36}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {modal && (
          <div
            className="dash-modal-overlay"
            onClick={() => !modalBusy && setModal(null)}
          >
            <div className="dash-modal" onClick={(e) => e.stopPropagation()}>
              {modal.type === "confirm" && (
                <>
                  <div className="dash-modal-icon">⚠️</div>
                  <h2>{modal.title}</h2>
                  <p className="dash-sub">{modal.message}</p>
                  <div className="dash-modal-actions">
                    <button
                      className="dash-btn-outline"
                      onClick={() => setModal(null)}
                      disabled={modalBusy}
                    >
                      Cancel
                    </button>
                    <button
                      className={modal.danger ? "dash-danger-btn" : "dash-btn-dark"}
                      onClick={modal.action}
                      disabled={modalBusy}
                    >
                      {modalBusy ? "Working..." : modal.confirmText}
                    </button>
                  </div>
                </>
              )}

              {modal.type === "category" && (
                <CategoryForm
                  busy={modalBusy}
                  onCancel={() => setModal(null)}
                  onSubmit={addCategory}
                />
              )}

              {modal.type === "editCategory" && (
                <CategoryForm
                  busy={modalBusy}
                  initialName={modal.category.name}
                  initialDescription={modal.category.description}
                  title="Edit Trade Category"
                  submitLabel="Save Changes"
                  onCancel={() => setModal(null)}
                  onSubmit={(name, description) =>
                    editCategory(modal.category._id, name, description)
                  }
                />
              )}

              {modal.type === "rejectVerification" && (
                <RejectVerificationForm
                  busy={modalBusy}
                  item={modal.item}
                  onCancel={() => setModal(null)}
                  onSubmit={rejectVerification}
                />
              )}

              {modal.type === "viewPros" && (
                <>
                  <div className="dash-modal-icon">
                    <LuGrid3X3 />
                  </div>
                  <h2>{modal.category.name} professionals</h2>
                  {modal.loading ? (
                    <p className="dash-sub">Loading...</p>
                  ) : modal.pros.length === 0 ? (
                    <p className="dash-sub">
                      No verified professionals in this category yet.
                    </p>
                  ) : (
                    <div className="dash-list">
                      {modal.pros.map((p) => (
                        <div
                          className="dash-table-user"
                          key={p._id}
                          style={{ padding: "8px 0" }}
                        >
                          <div className="dash-row-avatar">
                            {initials(p.userId?.fullName)}
                          </div>
                          <div>
                            <b>{p.businessName}</b>
                            <p className="dash-muted-small">
                              {p.userId?.fullName}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="dash-modal-actions">
                    <button
                      className="dash-btn-outline"
                      onClick={() => setModal(null)}
                    >
                      Close
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        </div>
      </main>
    </div>
  );
}

function CategoryForm({
  onCancel,
  onSubmit,
  busy,
  initialName = "",
  initialDescription = "",
  title = "Add Trade Category",
  submitLabel = "Add Category",
}) {
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription || "");
  return (
    <>
      <div className="dash-modal-icon">➕</div>
      <h2>{title}</h2>
      <p className="dash-sub">Enter the name and an optional description.</p>
      <input
        type="text"
        placeholder="Category name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="dash-input"
      />
      <textarea
        placeholder="Description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="dash-textarea"
        rows="3"
        style={{ marginTop: 8 }}
      />
      <div className="dash-modal-actions">
        <button className="dash-btn-outline" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button
          className="dash-btn-dark"
          onClick={() => onSubmit(name, description)}
          disabled={busy || !name.trim()}
        >
          {busy ? "Saving..." : submitLabel}
        </button>
      </div>
    </>
  );
}

function RejectVerificationForm({ item, onCancel, onSubmit, busy }) {
  const [reason, setReason] = useState("");
  return (
    <>
      <div className="dash-modal-icon">⚠️</div>
      <h2>Reject Verification?</h2>
      <p className="dash-sub">You are rejecting the verification for:</p>
      <p>
        <strong>{item.businessName}</strong>
      </p>
      <label>Rejection Reason</label>
      <textarea
        placeholder="Enter the reason for rejection..."
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        className="dash-textarea"
        rows="4"
      />
      <div className="dash-modal-actions">
        <button className="dash-btn-outline" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button
          className="dash-danger-btn"
          disabled={!reason.trim() || busy}
          onClick={() => onSubmit(item._id, reason)}
        >
          {busy ? "Rejecting..." : "Reject"}
        </button>
      </div>
    </>
  );
}

export default AdminDashboard;
