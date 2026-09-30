import { FaMapMarkerAlt } from 'react-icons/fa';
import { LuStar } from "react-icons/lu";
import { FaStarHalfAlt } from 'react-icons/fa';
import { LuBadgeCheck } from "react-icons/lu";
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import group from "../assets/images/Group 48.jpg";

const API_BASE = import.meta.env.VITE_API_URL;

const initials = (name) => {
  if (!name) return "?";
  return name.split(" ").map((p) => p[0]).join("").toUpperCase();
};

// ---- API helper -----------------------------------------------------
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
  try {
    result = await response.json();
  } catch {
    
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

function TradePerson({ tradespeople: providedTradespeople }) {
  const navigate = useNavigate();

 
  const usingProvidedResults = providedTradespeople !== undefined;

  const [fetchedTradespeople, setFetchedTradespeople] = useState([]);
  const [loading, setLoading] = useState(!usingProvidedResults);
  const [error, setError] = useState("");

  // ---- enquiry modal -----
  const [enquiryTarget, setEnquiryTarget] = useState(null); 
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [enquiryDate, setEnquiryDate] = useState("");
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  useEffect(() => {
    if (usingProvidedResults) return;

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE}/api/tradespeople`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load tradespeople");
        }

        if (!cancelled) setFetchedTradespeople((result.data || []).slice(0, 6));
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  
  }, [usingProvidedResults]);

  const tradepeople = usingProvidedResults ? providedTradespeople : fetchedTradespeople;

  const [checkingAuth, setCheckingAuth] = useState(false);

  const openEnquiry = async (trade) => {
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

    setEnquiryTarget(trade);
    setEnquiryMessage("");
    setEnquiryDate("");
    setEnquiryError("");
    setEnquirySuccess(false);
  };

  const closeEnquiry = () => {
    if (enquirySubmitting) return;
    setEnquiryTarget(null);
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
          tradespersonId: enquiryTarget._id,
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

  if (loading) {
    return <p className="brown" style={{ textAlign: "center" }}>Loading pros...</p>;
  }

  if (error) {
    return <p className="brown" style={{ textAlign: "center" }}>{error}</p>;
  }

  if (tradepeople.length === 0) {
    return <p className="brown" style={{ textAlign: "center" }}>No tradespeople found.</p>;
  }

  return (
    <div className="container3">
      {tradepeople.map((trade) => {
        const rating = trade.ratingAverage || 0;
        const profession = (trade.categories || []).map((c) => c.name).join(", ") || trade.businessName;

        return (
          <div className="profiles" key={trade._id}>
            <div className="cover">
              <img src={group} alt="" className="cover-image" />

              {trade.verification?.status === "verified" && (
                <div className="ver"><LuBadgeCheck />Verified</div>
              )}
              <div className="avatar avatar-dark">
                {trade.userId?.avatarUrl
                  ? <img src={trade.userId.avatarUrl} alt="" />
                  : <span>{initials(trade.userId?.fullName)}</span>
                }
              </div>
            </div>

            <div className="details">
              <b className="profile-name">{trade.userId?.fullName}</b>
              <div className="profile-job">{profession}</div>

              <p className="profile-rating">
                {Array.from({ length: Math.floor(rating) }).map((_, i) => (
                  <LuStar key={i} />
                ))}
                {rating % 1 !== 0 && <FaStarHalfAlt  />} {rating.toFixed(1)} ({trade.ratingCount || 0})
              </p>

              <p className="profile-location"><FaMapMarkerAlt /> {trade.address || "Location not set"}</p>

              <div className="from">
                <div className="more1">
                  <button className="more" onClick={() => navigate(`/profile/${trade._id}`)}>Profile</button>
                  <button className="enquire" onClick={() => openEnquiry(trade)} disabled={checkingAuth}>
                    {checkingAuth ? "Checking..." : "Enquire"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {enquiryTarget && (
        <div
          onClick={closeEnquiry}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)",
            display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "#fff", borderRadius: 12, padding: 24, width: "100%",
              maxWidth: 420, boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
            }}
          >
            {enquirySuccess ? (
              <>
                <h3 style={{ marginTop: 0 }}>Enquiry sent</h3>
                <p>Your enquiry has been sent to {enquiryTarget.userId?.fullName}. They'll respond with a quote soon.</p>
                <button className="enquire" onClick={closeEnquiry}>Close</button>
              </>
            ) : (
              <>
                <h3 style={{ marginTop: 0 }}>
                  Send an enquiry to {enquiryTarget.userId?.fullName}
                </h3>

                <label style={{ display: "block", marginBottom: 12 }}>
                  Job description
                  <textarea
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="Describe the job you need done..."
                    rows="4"
                    style={{ width: "100%", marginTop: 4, padding: 8, boxSizing: "border-box" }}
                  />
                </label>

                <label style={{ display: "block", marginBottom: 16 }}>
                  Preferred date (optional)
                  <input
                    type="date"
                    value={enquiryDate}
                    onChange={(e) => setEnquiryDate(e.target.value)}
                    style={{ display: "block", width: "100%", marginTop: 4, padding: 8, boxSizing: "border-box" }}
                  />
                </label>

                {enquiryError && (
                  <p style={{ color: "#b91c1c", fontSize: 13 }}>{enquiryError}</p>
                )}

                <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                  <button className="more" onClick={closeEnquiry} disabled={enquirySubmitting}>
                    Cancel
                  </button>
                  <button className="enquire" onClick={submitEnquiry} disabled={enquirySubmitting}>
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

export default TradePerson;
