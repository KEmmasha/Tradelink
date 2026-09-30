import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { LuArrowLeft } from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const getHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
  "Content-Type": "application/json",
});

function WriteReview() {
  const { enquiryId } = useParams();
  const navigate = useNavigate();

  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      navigate("/login");
      return;
    }

    let cancelled = false;

    fetch(`${API_URL}/enquiries/${enquiryId}`, { headers: getHeaders() })
      .then(async (res) => {
        const result = await res.json();
        if (res.status === 401) {
          localStorage.removeItem("accessToken");
          navigate("/login");
          return;
        }
        if (!res.ok || !result.success) {
          throw new Error(result.message || "Unable to load this job.");
        }
        if (!cancelled) setEnquiry(result.data);
      })
      .catch((err) => { if (!cancelled) setLoadError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [enquiryId, navigate]);

  const submitReview = async () => {
    if (rating === 0) {
      setSubmitError("Please select a star rating.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch(`${API_URL}/reviews`, {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          enquiryId,
          rating,
          comment: comment.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("accessToken");
        navigate("/login");
        return;
      }

      if (!response.ok || !result.success) {
        // e.g. "A review already exists for this enquiry" (409), or
        // "A review can only be created for a completed enquiry" (400)
        throw new Error(result.message || "Unable to submit your review.");
      }

      setSuccess(true);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="cd-page-header"><p className="cd-sub">Loading...</p></div>;
  }

  if (loadError) {
    return (
      <div className="cd-page-header">
        <p className="cd-sub">{loadError}</p>
        <button className="cd-btn-outline" onClick={() => navigate("/dashboard")}>
          <LuArrowLeft /> Back to dashboard
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="cd-card" style={{ maxWidth: 480, margin: "48px auto", textAlign: "center" }}>
        <h2>Review submitted</h2>
        <p className="cd-sub">Thanks for sharing your feedback.</p>
        <button className="cd-btn-dark" onClick={() => navigate("/dashboard")}>
          Back to dashboard
        </button>
      </div>
    );
  }

  const tradespersonName = enquiry?.tradespersonId?.businessName || "this tradesperson";

  return (
    <div style={{ maxWidth: 480, margin: "32px auto" }}>
      <button className="cd-btn-outline" onClick={() => navigate("/dashboard")} style={{ marginBottom: 16 }}>
        <LuArrowLeft /> Back
      </button>

      <div className="cd-card">
        <h1 className="cd-title">Review {tradespersonName}</h1>
        <p className="cd-sub">Job: {enquiry?.message}</p>

        <div style={{ display: "flex", gap: 6, margin: "20px 0", fontSize: 28, cursor: "pointer" }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <FaStar
              key={star}
              color={star <= (hoverRating || rating) ? "#f59e0b" : "#e5e7eb"}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
            />
          ))}
        </div>

        <textarea
          placeholder="Share details of your experience (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows="5"
          maxLength={1000}
          style={{ width: "100%", padding: 10, boxSizing: "border-box", borderRadius: 8, border: "1px solid #d1d5db" }}
        />

        {submitError && (
          <p style={{ color: "#b91c1c", fontSize: 13, marginTop: 8 }}>{submitError}</p>
        )}

        <button
          className="cd-btn-dark"
          style={{ marginTop: 16, width: "100%" }}
          onClick={submitReview}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </div>
  );
}

export default WriteReview;
