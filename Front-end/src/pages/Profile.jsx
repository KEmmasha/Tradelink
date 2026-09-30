import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaMapMarkerAlt, FaStar, FaStarHalfAlt } from "react-icons/fa";
import { LuBadgeCheck, LuShieldCheck, LuHeart } from "react-icons/lu";


const API_BASE = import.meta.env.VITE_API_URL;

const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map((p) => p[0]).join("").toUpperCase();
};


const docTypeLabel = (type) => {
  const labels = { id: "ID Verified", certification: "Certification Verified", license: "License Verified" };
  return labels[type] || `${type.charAt(0).toUpperCase()}${type.slice(1)} Verified`;
};

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  let result = null;
  try { result = await response.json(); } catch { 
    
   }
  if (!response.ok || !result?.success) {
    if (response.status === 401) {
      localStorage.removeItem("accessToken");
      window.location.href = "/login";
      throw new Error("Session expired. Redirecting to login...");
    }
    throw new Error(result?.message || "Something went wrong. Please try again.");
  }
  return result.data;
}

function TradespersonProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [tab, setTab] = useState("services");

  const [saved, setSaved] = useState(false);
  const [saveBusy, setSaveBusy] = useState(false);

  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquiryDate, setEnquiryDate] = useState("");
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;

    apiRequest(`/api/tradespeople/${id}`)
      .then((data) => { if (!cancelled) setProfile(data); })
      .catch((err) => { if (!cancelled) setProfileError(err.message); })
      .finally(() => { if (!cancelled) setProfileLoading(false); });

    apiRequest(`/api/services/tradesperson/${id}`)
      .then((data) => { if (!cancelled) setServices(data || []); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setServicesLoading(false); });

    apiRequest(`/api/reviews/tradesperson/${id}`)
      .then((data) => { if (!cancelled) setReviews(data || []); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setReviewsLoading(false); });


    const token = localStorage.getItem("accessToken");
    if (token) {
      apiRequest("/api/tradespeople/favorites")
        .then((favorites) => {
          if (!cancelled) setSaved((favorites || []).some((f) => f._id === id));
        })
        .catch(() => {});
    }

    return () => { cancelled = true; };
  }, [id]);

  const toggleSave = async () => {
    if (!localStorage.getItem("accessToken")) {
      navigate("/login");
      return;
    }
    setSaveBusy(true);
    try {
      if (saved) {
        await apiRequest(`/api/tradespeople/${id}/favorite`, { method: "DELETE" });
        setSaved(false);
      } else {
        await apiRequest(`/api/tradespeople/${id}/favorite`, { method: "POST" });
        setSaved(true);
      }
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSaveBusy(false);
    }
  };

  const [checkingAuth, setCheckingAuth] = useState(false);

  const openEnquiry = async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login");
      return;
    }


    setCheckingAuth(true);
    try {
      await apiRequest("/api/auth/me");
    } catch {

      setCheckingAuth(false);
      return;
    }
    setCheckingAuth(false);

    setEnquiryOpen(true);
    setEnquiryMessage("");
    setEnquiryDate("");
    setEnquiryError("");
    setEnquirySuccess(false);
  };

  const submitEnquiry = async () => {
    if (!enquiryMessage.trim()) {
      setEnquiryError("Please describe the job before sending.");
      return;
    }
    setEnquirySubmitting(true);
    setEnquiryError("");
    try {
      await apiRequest("/api/enquiries", {
        method: "POST",
        body: JSON.stringify({
          tradespersonId: id,
          message: enquiryMessage.trim(),
          preferredDate: enquiryDate || undefined,
        }),
      });
      setEnquirySuccess(true);
    } catch (err) {
      setEnquiryError(err.message);
    } finally {
      setEnquirySubmitting(false);
    }
  };

  if (profileLoading) {
    return <div className="tpp-page"><p className="tpp-loading">Loading profile...</p></div>;
  }

  if (profileError || !profile) {
    return <div className="tpp-page"><p className="tpp-loading">{profileError || "Profile not found."}</p></div>;
  }

  const rating = profile.ratingAverage || 0;
  const isVerified = profile.verification?.status === "verified";
  const docs = profile.verification?.documents || [];

  const numericPrices = services
    .filter((s) => s.priceType !== "quote_on_request" && s.price != null)
    .map((s) => s.price);
  const startingPrice = numericPrices.length ? Math.min(...numericPrices) : null;

  return (
    <div className="tpp-page">
      <div className="tpp-cover" />

      <div className="tpp-header">
        <div className="tpp-avatar">
          {profile.userId?.avatarUrl
            ? <img src={profile.userId.avatarUrl} alt="" />
            : <span>{initials(profile.userId?.fullName)}</span>
          }
        </div>

        <div className="tpp-identity">
          <div className="tpp-name-row">
            <b>{profile.userId?.fullName}</b>
            {isVerified && <span className="tpp-verified-badge"><LuBadgeCheck /> Verified</span>}
          </div>
          <p className="tpp-subtitle">
            {profile.businessName}
            {profile.address ? ` · ${profile.address}` : ""}
          </p>
        </div>

        <div className="tpp-header-actions">
          <button className="tpp-btn-primary" onClick={openEnquiry}>
            <LuShieldCheck /> Send enquiry
          </button>
          <button className="tpp-btn-outline" onClick={toggleSave} disabled={saveBusy}>
            <LuHeart fill={saved ? "currentColor" : "none"} /> {saved ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      <div className="tpp-stats">
        <div className="tpp-stat-card">
          <div className="tpp-stat-value">
            {rating.toFixed(1)}
            <span className="tpp-stat-star"><FaStar /></span>
          </div>
          <p>{profile.ratingCount || 0} reviews</p>
        </div>
        <div className="tpp-stat-card">
          <div className="tpp-stat-value">{profile.yearsExperience ?? "—"}</div>
          <p>Years experience</p>
        </div>
        <div className="tpp-stat-card">
          <div className="tpp-stat-value">
            {servicesLoading ? "..." : startingPrice != null ? `£${startingPrice}` : "—"}
          </div>
          <p>{startingPrice != null ? "Starting price" : "Contact for quote"}</p>
        </div>
      </div>

      {docs.length > 0 && (
        <div className="tpp-badges">
          {docs.map((doc, i) => (
            <span className="tpp-badge" key={i}><LuBadgeCheck /> {docTypeLabel(doc.type)}</span>
          ))}
        </div>
      )}

      <div className="tpp-body">
        <div className="tpp-main">
          <div className="tpp-tabs">
            <button className={tab === "services" ? "active" : ""} onClick={() => setTab("services")}>Services</button>
            <button className={tab === "portfolio" ? "active" : ""} onClick={() => setTab("portfolio")}>Portfolio</button>
            <button className={tab === "reviews" ? "active" : ""} onClick={() => setTab("reviews")}>Reviews</button>
          </div>

          {tab === "services" && (
            <div className="tpp-list">
              {servicesLoading && <p className="tpp-loading">Loading services...</p>}
              {!servicesLoading && services.length === 0 && <p className="tpp-loading">No services listed yet.</p>}
              {services.map((s) => (
                <div className="tpp-row" key={s._id}>
                  <div>
                    <b>{s.title}</b>
                    <p>{s.description}</p>
                  </div>
                  <span className="tpp-price">
                    {s.priceType === "hourly" && `£${s.price}/hr`}
                    {s.priceType === "fixed" && `£${s.price}`}
                    {s.priceType === "quote_on_request" && "Quote on request"}
                  </span>
                </div>
              ))}
            </div>
          )}

          {tab === "portfolio" && (
            <div className="tpp-portfolio-grid">
              {(profile.portfolio || []).length === 0 && <p className="tpp-loading">No portfolio items yet.</p>}
              {(profile.portfolio || []).map((p) => (
                <div className="tpp-portfolio-item" key={p._id}>
                  <img src={p.url} alt={p.caption || ""} />
                  <p>{p.caption}</p>
                </div>
              ))}
            </div>
          )}

          {tab === "reviews" && (
            <div className="tpp-list">
              {reviewsLoading && <p className="tpp-loading">Loading reviews...</p>}
              {!reviewsLoading && reviews.length === 0 && <p className="tpp-loading">No reviews yet.</p>}
              {reviews.map((r) => (
                <div className="tpp-review" key={r._id}>
                  <div className="tpp-review-top">
                    <b>{r.customerId?.fullName || "Customer"}</b>
                    <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="tpp-review-stars">
                    {Array.from({ length: Math.floor(r.rating) }).map((_, i) => <FaStar key={i} />)}
                    {r.rating % 1 !== 0 && <FaStarHalfAlt />}
                  </div>
                  <p>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="tpp-sidebar">
          <div className="tpp-side-card">
            <h4>About</h4>
            <p>{profile.bio || "This tradesperson hasn't added a bio yet."}</p>
            <div className="tpp-meta-row"><FaMapMarkerAlt /> {profile.address || "Location not set"}</div>
            {(profile.availability || []).some((d) => d.isAvailable) && (
              <div className="tpp-meta-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
                <span>Availability:</span>
                {profile.availability
                  .filter((d) => d.isAvailable)
                  .map((d) => (
                    <span key={d.day} style={{ marginLeft: 8 }}>
                      {d.day}{d.startTime && d.endTime ? `: ${d.startTime}–${d.endTime}` : ""}
                    </span>
                  ))}
              </div>
            )}
          </div>

          {docs.length > 0 && (
            <div className="tpp-side-card">
              <h4>Qualifications & badges</h4>
              {docs.map((doc, i) => (
                <div className="tpp-qual-row" key={i}><LuBadgeCheck /> {docTypeLabel(doc.type)}</div>
              ))}
            </div>
          )}

          <div className="tpp-side-cta">
            <p>Send an enquiry and describe your job. {profile.userId?.fullName} will respond with a quote.</p>
            <button className="tpp-btn-primary" onClick={openEnquiry}>Send enquiry</button>
          </div>
        </aside>
      </div>

      {enquiryOpen && (
        <div className="tpp-modal-overlay" onClick={() => !enquirySubmitting && setEnquiryOpen(false)}>
          <div className="tpp-modal" onClick={(e) => e.stopPropagation()}>
            {enquirySuccess ? (
              <>
                <h3>Enquiry sent</h3>
                <p>Your enquiry has been sent to {profile.userId?.fullName}.</p>
                <button className="tpp-btn-primary" onClick={() => setEnquiryOpen(false)}>Close</button>
              </>
            ) : (
              <>
                <h3>Send an enquiry to {profile.userId?.fullName}</h3>
                <label>Job description
                  <textarea rows="4" value={enquiryMessage} onChange={(e) => setEnquiryMessage(e.target.value)} />
                </label>
                <label>Preferred date (optional)
                  <input type="date" value={enquiryDate} onChange={(e) => setEnquiryDate(e.target.value)} />
                </label>
                {enquiryError && <p className="tpp-error">{enquiryError}</p>}
                <div className="tpp-modal-actions">
                  <button className="tpp-btn-outline" onClick={() => setEnquiryOpen(false)} disabled={enquirySubmitting}>Cancel</button>
                  <button className="tpp-btn-primary" onClick={submitEnquiry} disabled={enquirySubmitting}>
                    {enquirySubmitting ? "Sending..." : "Send Enquiry"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TradespersonProfilePage;
