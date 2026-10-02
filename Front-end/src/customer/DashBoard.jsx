import { useEffect, useState } from "react";
import "../styles/Dashboard.css";
import { useNavigate } from "react-router-dom";
import { FaStar, FaTrashAlt } from "react-icons/fa";
import {
  LuBadgeCheck,
  LuClock,
  LuStar,
  LuLayoutGrid,
  LuFileText,
  LuHeart,
  LuSearch,
  LuBell,
  LuLogOut,
  LuPlus,
  LuChevronRight,
  LuLink,
  LuMenu,
  LuX,
  LuCheck,
} from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const statusColors = {
  pending: "dash-status-pending",
  quoted: "dash-status-quoted",
  accepted: "dash-status-accepted",
  completed: "dash-status-completed",
  cancelled: "dash-status-cancelled",
};

const formatStatus = (status) => {
  if (!status) return "Pending";

  return status.charAt(0).toUpperCase() + status.slice(1);
};

const initials = (name = "User") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

const formatTimeAgo = (date) => {
  if (!date) return "";

  const created = new Date(date);
  const now = new Date();
  const difference = now - created;

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;

  return created.toLocaleDateString();
};

const getTradespersonName = (tradesperson) => {
  if (!tradesperson) return "Tradesperson";

  if (typeof tradesperson === "string") {
    return tradesperson;
  }

  return (
    tradesperson.businessName ||
    tradesperson.userId?.fullName ||
    tradesperson.fullName ||
    "Tradesperson"
  );
};

const getTradeCategory = (tradesperson) => {
  if (!tradesperson) return "Tradesperson";

  if (Array.isArray(tradesperson.categories)) {
    if (tradesperson.categories.length === 0) {
      return "Tradesperson";
    }

    const first = tradesperson.categories[0];

    if (typeof first === "string") {
      return first;
    }

    return first.name || "Tradesperson";
  }

  return "Tradesperson";
};

function CustomerDashboard() {
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");

  const [user, setUser] = useState(null);
  const [enquiries, setEnquiries] = useState([]);
  const [recommendedPros, setRecommendedPros] = useState([]);

  const [favorites, setFavorites] = useState([]);
  const [reviewsLeft, setReviewsLeft] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);

  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [confirmAction, setConfirmAction] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [deleteEnquiryError, setDeleteEnquiryError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  const getHeaders = () => {
    const token = localStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const handleUnauthorized = () => {
    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const headers = getHeaders();

      const responses = await Promise.all([
        fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/enquiries/my-enquiries`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/tradespeople/favorites`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/reviews/my-reviews`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/reviews/pending`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/notifications`, {
          method: "GET",
          headers,
        }),

        fetch(`${API_URL}/tradespeople?limit=6`, {
          method: "GET",
          headers,
        }),
      ]);

      const [
        userResponse,
        enquiriesResponse,
        favoritesResponse,
        reviewsResponse,
        pendingReviewsResponse,
        notificationsResponse,
        prosResponse,
      ] = responses;

      if (responses.some((response) => response.status === 401)) {
        handleUnauthorized();
        return;
      }

      if (!userResponse.ok) {
        throw new Error("Unable to load your account");
      }

      if (!enquiriesResponse.ok) {
        throw new Error("Unable to load your enquiries");
      }

      if (!favoritesResponse.ok) {
        throw new Error("Unable to load your saved professionals");
      }

      if (!reviewsResponse.ok) {
        throw new Error("Unable to load your reviews");
      }

      if (!pendingReviewsResponse.ok) {
        throw new Error("Unable to load pending reviews");
      }

      if (!notificationsResponse.ok) {
        throw new Error("Unable to load notifications");
      }

      if (!prosResponse.ok) {
        throw new Error("Unable to load recommended professionals");
      }

      const userResult = await userResponse.json();
      const enquiriesResult = await enquiriesResponse.json();
      const favoritesResult = await favoritesResponse.json();
      const reviewsResult = await reviewsResponse.json();
      const pendingReviewsResult = await pendingReviewsResponse.json();
      const notificationsResult = await notificationsResponse.json();
      const prosResult = await prosResponse.json();

      setUser(userResult.data);

      const enquiryData =
        enquiriesResult.data?.enquiries || enquiriesResult.data || [];

      const favoritesData =
        favoritesResult.data?.favorites || favoritesResult.data || [];

      const reviewsData =
        reviewsResult.data?.reviews || reviewsResult.data || [];

      const pendingReviewsData =
        pendingReviewsResult.data?.reviews || pendingReviewsResult.data || [];

      const notificationData =
        notificationsResult.data?.notifications ||
        notificationsResult.data ||
        [];

      const prosData =
        prosResult.data?.results ||
        prosResult.data?.tradespeople ||
        prosResult.data ||
        [];

      const mappedEnquiries = Array.isArray(enquiryData)
    ? enquiryData.map((enquiry) => {
        const tradesperson = enquiry.tradespersonId || enquiry.tradesperson;
        const service = enquiry.serviceId || enquiry.service;
        return {
          id: enquiry._id || enquiry.id,
          title: service?.title || enquiry.title || "Service enquiry",
          message: enquiry.message || "",
          tradesperson: getTradespersonName(tradesperson),
          profession: getTradeCategory(tradesperson),
          verified: tradesperson?.isVerified || tradesperson?.verification?.status === "verified",
          rating: tradesperson?.ratingAverage != null ? Number(tradesperson.ratingAverage).toFixed(1) : "—",
          reviewCount: tradesperson?.ratingCount || 0,
          avatarUrl: tradesperson?.avatarUrl || tradesperson?.userId?.avatarUrl || null,
          status: enquiry.status || "pending",
          price: enquiry.quoteAmount ?? enquiry.price ?? null,
          timeAgo: formatTimeAgo(enquiry.createdAt || enquiry.updatedAt),
          unread: 0,
          tradespersonId: tradesperson?._id || tradesperson?.id || enquiry.tradespersonId,
          quoteMessage: enquiry.quoteMessage || "",
        };
      })
    : [];

      const mappedFavorites = Array.isArray(favoritesData)
        ? favoritesData.map((trade) => ({
            id: trade._id || trade.id,

            fullname:
              trade.businessName ||
              trade.userId?.fullName ||
              trade.fullName ||
              "Tradesperson",

            profession: getTradeCategory(trade),

            rating:
              trade.ratingAverage != null
                ? Number(trade.ratingAverage).toFixed(1)
                : "—",

            reviewCount: trade.ratingCount || 0,

            verified:
              trade.isVerified || trade.verification?.status === "verified",

            avatarUrl: trade.avatarUrl || trade.userId?.avatarUrl || null,
          }))
        : [];

      const mappedPros = Array.isArray(prosData)
        ? prosData.map((pro) => ({
            id: pro.id || pro._id,

            fullname:
              pro.businessName ||
              pro.userId?.fullName ||
              pro.fullName ||
              "Tradesperson",

            profession: getTradeCategory(pro),

            distanceMi:
              pro.distanceKm != null
                ? Number(pro.distanceKm * 0.621371).toFixed(1)
                : null,

            rating:
              pro.ratingAverage != null
                ? Number(pro.ratingAverage).toFixed(1)
                : "—",

            verified: pro.isVerified || pro.verification?.status === "verified",

            reviewCount: pro.ratingCount || 0,

            avatarUrl: pro.avatarUrl || pro.userId?.avatarUrl || null,
          }))
        : [];

      setEnquiries(mappedEnquiries);
      setFavorites(mappedFavorites);
      setReviewsLeft(Array.isArray(reviewsData) ? reviewsData : []);
      setPendingReviews(
        Array.isArray(pendingReviewsData) ? pendingReviewsData : [],
      );
      setNotifications(Array.isArray(notificationData) ? notificationData : []);
      setRecommendedPros(mappedPros);
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(err.message || "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (id) => {
    try {
      const response = await fetch(`${API_URL}/tradespeople/${id}/favorite`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to remove saved professional");
      }

      setFavorites((current) =>
        current.filter((favorite) => favorite.id !== id),
      );
    } catch (err) {
      console.error("Remove favorite error:", err);

      setError(err.message);
    }
  };

  const markNotificationAsRead = async (id) => {
    try {
      const response = await fetch(`${API_URL}/notifications/${id}/read`, {
        method: "PATCH",
        headers: getHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to mark notification as read");
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification._id === id
            ? {
                ...notification,
                read: true,
              }
            : notification,
        ),
      );
    } catch (err) {
      console.error("Mark notification error:", err);
    }
  };

  const markAllNotificationsAsRead = async () => {
    try {
      const response = await fetch(`${API_URL}/notifications/read-all`, {
        method: "PATCH",
        headers: getHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to mark notifications as read");
      }

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read: true,
        })),
      );
    } catch (err) {
      console.error("Mark all notifications error:", err);
    }
  };

  const deleteEnquiry = async (id) => {
    try {
      setDeleteEnquiryError("");
      const response = await fetch(`${API_URL}/enquiries/${id}`, {
        method: "DELETE",
        headers: getHeaders(),
      });

      if (response.status === 401) {
        handleUnauthorized();
        return false;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete enquiry");
      }

      setEnquiries((current) => current.filter((e) => e.id !== id));
      return true;
    } catch (err) {
      console.error("Delete enquiry error:", err);
      setDeleteEnquiryError(err.message || "Unable to delete enquiry");
      return false;
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    if (confirmAction.type === "removeFavorite") {
      await removeFavorite(confirmAction.id);
      setConfirmAction(null);
    } else if (confirmAction.type === "deleteEnquiry") {
      const success = await deleteEnquiry(confirmAction.id);
      if (success) {
        setConfirmAction(null);
      }
    } else {
      setConfirmAction(null);
    }
  };

  const activeEnquiries = enquiries.filter(
    (enquiry) => !["completed", "cancelled"].includes(enquiry.status),
  );

  const jobsCompleted = enquiries.filter(
    (enquiry) => enquiry.status === "completed",
  );

  const averageRating =
    reviewsLeft.length > 0
      ? (
          reviewsLeft.reduce(
            (sum, review) => sum + Number(review.rating || 0),
            0,
          ) / reviewsLeft.length
        ).toFixed(1)
      : "—";

  const unreadNotifications = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const navItems = [
    {
      key: "overview",
      label: "Overview",
      icon: <LuLayoutGrid />,
    },
    {
      key: "enquiries",
      label: "Enquiries",
      icon: <LuFileText />,
      count: activeEnquiries.length,
    },
    {
      key: "favorites",
      label: "Saved Pros",
      icon: <LuHeart />,
      count: favorites.length,
    },
    {
      key: "reviews",
      label: "My Reviews",
      icon: <LuStar />,
      count: pendingReviews.length,
    },
  ];

  const closeSidebar = () => setSidebarOpen(false);


  if (loading) {
    return (
      <div className="dash-shell">
        <main className="dash-main">
          <div className="dash-card">
            <h2>Loading your dashboard...</h2>

            <p className="dash-sub">
              Getting your enquiries and local professionals.
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dash-shell">
        <main className="dash-main">
          <div className="dash-card">
            <h2>Unable to load dashboard</h2>

            <p className="dash-sub">{error}</p>

            <button className="dash-btn-dark" onClick={loadDashboard}>
              Try again
            </button>
          </div>
        </main>
      </div>
    );
  }

  const customerName = user?.fullName || "Customer";

  return (
    <div className="dash-shell">
      {sidebarOpen && <div className="dash-backdrop" onClick={closeSidebar} />}

      <aside className={`dash-sidebar ${sidebarOpen ? "dash-sidebar-open" : ""}`}>
        <div className="dash-sidebar-top">
          <div className="dash-logo">
            <LuLink />
            Trade
            <span className="dash-logo-accent">Link</span>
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
                setTab(item.key);
                closeSidebar();
              }}
            >
              {item.icon}

              {item.label}

              {item.count > 0 && (
                <span className="dash-sidebar-badge">{item.count}</span>
              )}
            </button>
          ))}
        </div>

        <div className="dash-sidebar-user">
          <div className="dash-avatar">{initials(customerName)}</div>

          <div>
            <b>{customerName}</b>
            <p>Customer</p>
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

          <div className="dash-notification-wrapper">
            <button
              className="dash-bell"
              onClick={() => setNotificationsOpen((current) => !current)}
            >
              <LuBell />

              {unreadNotifications > 0 && (
                <span className="dash-sidebar-badge">{unreadNotifications}</span>
              )}
            </button>

            {notificationsOpen && (
              <div className="dash-notification-dropdown">
                <div className="dash-panel-header">
                  <b>Notifications</b>

                  {unreadNotifications > 0 && (
                    <button
                      className="dash-view-all"
                      onClick={markAllNotificationsAsRead}
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                {notifications.length === 0 ? (
                  <div className="dash-card">
                    <p className="dash-sub">No notifications yet.</p>
                  </div>
                ) : (
                  notifications.slice(0, 8).map((notification) => (
                    <div
                      key={notification._id}
                      className="dash-notification-item"
                      onClick={() =>
                        !notification.read &&
                        markNotificationAsRead(notification._id)
                      }
                    >
                      <div>
                        <b>{notification.title}</b>

                        <p>{notification.message}</p>

                        <small>{formatTimeAgo(notification.createdAt)}</small>
                      </div>

                      {!notification.read && <LuCheck />}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {tab === "overview" && (
          <>
            <div className="dash-hero">
              <p className="dash-hero-eyebrow">Welcome back</p>

              <h1>{customerName.split(" ")[0]}, need anything fixed today?</h1>

              <p className="dash-hero-sub">
                You have {activeEnquiries.length} active{" "}
                {activeEnquiries.length === 1 ? "enquiry" : "enquiries"} and{" "}
                {pendingReviews.length}{" "}
                {pendingReviews.length === 1 ? "review" : "reviews"} waiting for
                you. Find a verified local pro in minutes.
              </p>

              <div className="dash-hero-actions">
                <button
                  className="dash-btn-orange"
                  onClick={() => navigate("/search")}
                >
                  <LuSearch />
                  Find a Pro
                </button>

                <button
                  className="dash-btn-dark-outline"
                  onClick={() => setTab("enquiries")}
                >
                  <LuFileText />
                  View enquiries
                </button>
              </div>
            </div>

            <div className="dash-stat-grid">
              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>ACTIVE ENQUIRIES</span>
                  <LuFileText />
                </div>

                <h2>{activeEnquiries.length}</h2>
              </div>

              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>SAVED PROS</span>
                  <LuHeart />
                </div>

                <h2>{favorites.length}</h2>
              </div>

              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>JOBS COMPLETED</span>
                  <LuBadgeCheck />
                </div>

                <h2>{jobsCompleted.length}</h2>
              </div>

              <div className="dash-stat-card">
                <div className="dash-stat-top">
                  <span>REVIEWS WRITTEN</span>
                  <FaStar />
                </div>

                <h2>{reviewsLeft.length}</h2>

                <p>Avg. {averageRating} rating</p>
              </div>
            </div>

            <div className="dash-overview-grid">
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <b>Recent enquiries</b>

                  <span
                    className="dash-view-all"
                    onClick={() => setTab("enquiries")}
                  >
                    View all
                  </span>
                </div>

                {enquiries.length === 0 ? (
                  <div className="dash-card">
                    <p className="dash-sub">You don't have any enquiries yet.</p>
                  </div>
                ) : (
                  enquiries.slice(0, 3).map((enquiry) => (
                    <div
                      className="dash-enquiry-row"
                      key={enquiry.id}
                      onClick={() => navigate(`/enquiries/${enquiry.id}`)}
                      style={{ cursor: "pointer" }}
                    >
                      <div className="dash-enquiry-avatar">
                        {initials(enquiry.tradesperson)}
                      </div>

                      <div className="dash-enquiry-info">
                        <b>{enquiry.title}</b>
                        <p>{enquiry.tradesperson}</p>
                      </div>

                      <span
                        className={`dash-status-badge ${
                          statusColors[enquiry.status]
                        }`}
                      >
                        {formatStatus(enquiry.status)}
                      </span>

                      {enquiry.price != null && (
                        <span className="dash-enquiry-price">
                          CFA{enquiry.price}
                        </span>
                      )}

                      <LuChevronRight className="dash-enquiry-chevron" />
                    </div>
                  ))
                )}
              </div>

              <div className="dash-panel">
                <div className="dash-panel-header">
                  <b>Recommended for you</b>

                  <span
                    className="dash-view-all"
                    onClick={() => navigate("/search")}
                  >
                    View all
                  </span>
                </div>

                {recommendedPros.length === 0 ? (
                  <div className="dash-card">
                    <p className="dash-sub">No professionals found.</p>
                  </div>
                ) : (
                  recommendedPros.map((pro) => (
                    <div className="dash-rec-row" key={pro.id}>
                      <div className="dash-rec-avatar">
                        {initials(pro.fullname)}
                      </div>

                      <div className="dash-rec-info">
                        <div className="dash-rec-name">
                          <b>{pro.fullname}</b>

                          {pro.verified && <LuBadgeCheck />}
                        </div>

                        <p>
                          {pro.profession}

                          {pro.distanceMi && (
                            <>
                              {" · "}
                              {pro.distanceMi} mi
                            </>
                          )}
                        </p>
                      </div>

                      <span className="dash-rec-rating">
                        <FaStar />
                        {pro.rating}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

        {tab === "enquiries" && (
          <>
            <div className="dash-page-header">
              <div>
                <h1 className="dash-title">Enquiries</h1>

                <p className="dash-sub">Track the status of your job requests.</p>
              </div>

              <button
                className="dash-btn-dark"
                onClick={() => navigate("/search")}
              >
                <LuPlus />
                New enquiry
              </button>
            </div>

            <div className="dash-list">
              {enquiries.length === 0 ? (
                <div className="dash-card">
                  <h3>No enquiries yet</h3>

                  <p className="dash-sub">
                    Find a tradesperson and send your first enquiry.
                  </p>

                  <button
                    className="dash-btn-orange"
                    onClick={() => navigate("/search")}
                  >
                    <LuSearch />
                    Find a Pro
                  </button>
                </div>
              ) : (
                enquiries.map((enquiry) => (
                  <div
                    className="dash-enquiry-card"
                    key={enquiry.id}
                    onClick={() => navigate(`/enquiries/${enquiry.id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="dash-enquiry-card-header">
                      <div className="dash-enquiry-card-pro">
                        <div className="dash-enquiry-avatar-wrapper">
                          {enquiry.avatarUrl ? (
                            <img src={enquiry.avatarUrl} alt={enquiry.tradesperson} className="dash-enquiry-img" />
                          ) : (
                            <div className="dash-enquiry-avatar">{initials(enquiry.tradesperson)}</div>
                          )}
                        </div>
                        <div className="dash-enquiry-pro-details">
                          <div className="dash-enquiry-name-row">
                            <b>{enquiry.tradesperson}</b>
                            {enquiry.verified && <LuBadgeCheck className="dash-verified-badge" title="Verified Professional" />}
                          </div>
                          <p className="dash-enquiry-trade">
                            {enquiry.profession}
                            {enquiry.rating !== "—" && (
                               <span className="dash-enquiry-rating"><FaStar /> {enquiry.rating}</span>
                            )}
                          </p>
                          <span className="dash-enquiry-time">{enquiry.timeAgo}</span>
                        </div>
                      </div>
                      <span className={`dash-status-badge ${statusColors[enquiry.status] || 'dash-status-pending'}`}>
                        {formatStatus(enquiry.status)}
                      </span>
                    </div>

                    <div className="dash-enquiry-card-body">
                      <h4 className="dash-enquiry-title">{enquiry.title}</h4>
                      {enquiry.message && <p className="dash-enquiry-msg">"{enquiry.message}"</p>}
                      
                      {(enquiry.price != null || enquiry.quoteMessage) && (
                        <div className="dash-enquiry-quote-box">
                          {enquiry.price != null && (
                            <div className="dash-enquiry-quote-amount">
                              <span>Quote</span>
                              <strong>CFA {enquiry.price.toLocaleString()}</strong>
                            </div>
                          )}
                          {enquiry.quoteMessage && (
                            <p className="dash-enquiry-quote-msg">"{enquiry.quoteMessage}"</p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="dash-enquiry-card-footer">
                      <span className="dash-enquiry-action-text">View details <LuChevronRight /></span>
                      {["pending", "cancelled"].includes(enquiry.status) && (
                        <button
                          className="dash-enquiry-delete-btn"
                          title="Delete enquiry"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteEnquiryError("");
                            setConfirmAction({ type: "deleteEnquiry", id: enquiry.id, name: enquiry.title });
                          }}
                        >
                          <FaTrashAlt /> Delete
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {tab === "favorites" && (
          <>
            <h1 className="dash-title">Saved Pros</h1>

            <p className="dash-sub">Professionals you've shortlisted.</p>

            {favorites.length === 0 ? (
              <div className="dash-card">
                <h3>No saved pros yet</h3>

                <p className="dash-sub">
                  Find a verified professional and save them for later.
                </p>

                <button
                  className="dash-btn-orange"
                  onClick={() => navigate("/search")}
                >
                  <LuSearch />
                  Find a Pro
                </button>
              </div>
            ) : (
              <div className="dash-grid">
                {favorites.map((trade) => (
                  <div className="dash-saved-pro-card" key={trade.id}>
                    <div className="dash-saved-pro-card-content">
                      <div className="dash-saved-pro-avatar-wrapper">
                        {trade.avatarUrl ? (
                          <img src={trade.avatarUrl} alt={trade.fullname} className="dash-saved-pro-img" />
                        ) : (
                          <div className="dash-rec-avatar dash-large">{initials(trade.fullname)}</div>
                        )}
                      </div>

                      <div className="dash-saved-pro-details">
                        <div className="dash-saved-pro-name-row">
                          <b>{trade.fullname}</b>
                          {trade.verified && <LuBadgeCheck className="dash-verified-badge" title="Verified Professional" />}
                        </div>
                        <p className="dash-saved-pro-trade">{trade.profession}</p>

                        <div className="dash-saved-pro-stats">
                          <span className="dash-saved-pro-rating">
                            <FaStar /> {trade.rating}
                          </span>
                          <span className="dash-saved-pro-reviews">({trade.reviewCount} reviews)</span>
                        </div>
                      </div>
                    </div>

                    <div className="dash-saved-pro-actions">
                      <button
                        className="dash-btn-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/tradespeople/${trade.id}`);
                        }}
                      >
                        View Profile
                      </button>
                      <button
                        className="dash-icon-btn-destructive"
                        title="Remove saved pro"
                        onClick={(e) => {
                          e.stopPropagation();
                          setConfirmAction({
                            type: "removeFavorite",
                            id: trade.id,
                            name: trade.fullname,
                          });
                        }}
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {tab === "reviews" && (
          <>
            <h1 className="dash-title">My Reviews</h1>

            <p className="dash-sub">
              Reviews you've written and completed jobs waiting for feedback.
            </p>

            {pendingReviews.length > 0 && (
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <b>Reviews waiting for feedback</b>
                </div>

                {pendingReviews.map((enquiry) => (
                  <div
                    className="dash-enquiry-row"
                    key={enquiry._id || enquiry.id}
                  >
                    <div className="dash-enquiry-avatar">
                      {initials(getTradespersonName(enquiry.tradespersonId))}
                    </div>

                    <div className="dash-enquiry-info">
                      <b>{enquiry.tradespersonId?.businessName}</b>

                      <p>Job completed</p>
                    </div>

                    <button
                      className="dash-btn-orange"
                      onClick={() => navigate(`/reviews/create/${enquiry._id}`)}
                    >
                      Leave review
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="dash-panel">
              <div className="dash-panel-header">
                <b>Reviews you've written</b>
              </div>

              {reviewsLeft.length === 0 ? (
                <div className="dash-card">
                  <p className="dash-sub">You haven't written any reviews yet.</p>
                </div>
              ) : (
                reviewsLeft.map((review) => (
                  <div className="dash-enquiry-row" key={review._id}>
                    <div className="dash-enquiry-avatar">
                      {initials(getTradespersonName(review.tradespersonId))}
                    </div>

                    <div className="dash-enquiry-info">
                      <b>{review.tradespersonId?.businessName}</b>

                      <p>{review.comment}</p>
                    </div>

                    <span className="dash-rec-rating">
                      <FaStar />
                      {review.rating}
                    </span>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {confirmAction && (
          <div className="dash-modal-overlay">
            <div className="dash-modal">
              <button
                className="dash-modal-close"
                onClick={() => setConfirmAction(null)}
              >
                <LuX />
              </button>

              <div className="dash-modal-icon">
                <FaTrashAlt />
              </div>

              <h2>{confirmAction.type === "deleteEnquiry" ? "Delete enquiry?" : "Remove saved pro?"}</h2>

              <p className="dash-sub">
                {confirmAction.type === "deleteEnquiry"
                  ? <>
                      Are you sure you want to permanently delete <b>{confirmAction.name}</b>?
                      This cannot be undone.
                    </>
                  : <>
                      Are you sure you want to remove <b>{confirmAction.name}</b> from your saved professionals?
                    </>}
              </p>

              {deleteEnquiryError && (<p className="dash-modal-error">{deleteEnquiryError}</p>)}

              <div className="dash-modal-actions">
                <button
                  className="dash-btn-outline"
                  onClick={() => { setConfirmAction(null); setDeleteEnquiryError(''); }}
                >
                  Cancel
                </button>

                <button className="dash-danger-btn" onClick={handleConfirmAction}>
                  {confirmAction.type === "deleteEnquiry" ? "Delete" : "Remove"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default CustomerDashboard;
