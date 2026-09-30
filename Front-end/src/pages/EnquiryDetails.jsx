import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuCheck,
  LuX,
  LuStar,
} from "react-icons/lu";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;

const formatStatus = (status) => {
  if (!status) return "Pending";

  return (
    status.charAt(0).toUpperCase() +
    status.slice(1)
  );
};

function EnquiryDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] =
    useState(false);
  const [error, setError] = useState("");

  const getHeaders = () => {
    const token =
      localStorage.getItem("accessToken");

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const loadEnquiry = async () => {
    try {
      setLoading(true);
      setError("");

      const token =
        localStorage.getItem("accessToken");

      if (!token) {
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/enquiries/${id}`,
        {
          method: "GET",
          headers: getHeaders(),
        }
      );

      if (response.status === 401) {
        localStorage.removeItem(
          "accessToken"
        );
        navigate("/login");
        return;
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to load enquiry"
        );
      }

      setEnquiry(result.data);
    } catch (err) {
      console.error(err);
      setError(
        err.message ||
          "Unable to load enquiry"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiry();
  }, [id]);

  const handleAcceptQuote = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/enquiries/${id}/accept`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        localStorage.removeItem(
          "accessToken"
        );
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to accept quote"
        );
      }

      setEnquiry(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      setActionLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/enquiries/${id}/cancel`,
        {
          method: "PATCH",
          headers: getHeaders(),
        }
      );

      const result = await response.json();

      if (response.status === 401) {
        localStorage.removeItem(
          "accessToken"
        );
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.message ||
            "Unable to cancel enquiry"
        );
      }

      setEnquiry(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="cd-main">
        <div className="cd-card">
          <h2>Loading enquiry...</h2>
        </div>
      </main>
    );
  }

  if (error && !enquiry) {
    return (
      <main className="cd-main">
        <div className="cd-card">
          <h2>
            Unable to load enquiry
          </h2>

          <p className="cd-sub">
            {error}
          </p>

          <button
            className="cd-btn-dark"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            Back to dashboard
          </button>
        </div>
      </main>
    );
  }

  if (!enquiry) return null;

  const tradesperson =
    enquiry.tradespersonId;

  const service =
    enquiry.serviceId;

  return (
    <main className="cd-main">
      <div className="cd-page-header">
        <div>
          <button
            className="cd-btn-outline"
            onClick={() =>
              navigate("/dashboard")
            }
          >
            <LuArrowLeft />
            Back
          </button>

          <h1 className="cd-title">
            Enquiry Details
          </h1>

          <p className="cd-sub">
            Track and continue with your
            enquiry.
          </p>
        </div>
      </div>

      {error && (
        <div className="cd-card">
          <p className="cd-sub">
            {error}
          </p>
        </div>
      )}

      <div className="cd-card">
        <h2>
          {service?.title ||
            "Service enquiry"}
        </h2>

        <p className="cd-sub">
          {tradesperson?.businessName ||
            "Tradesperson"}
        </p>

        <div className="cd-status-badge">
          {formatStatus(
            enquiry.status
          )}
        </div>
      </div>

      <div className="cd-card">
        <h3>Enquiry information</h3>

        <p>
          <strong>Service:</strong>{" "}
          {service?.title ||
            "Not specified"}
        </p>

        <p>
          <strong>Message:</strong>{" "}
          {enquiry.message}
        </p>

        {enquiry.preferredDate && (
          <p>
            <strong>
              Preferred date:
            </strong>{" "}
            {new Date(
              enquiry.preferredDate
            ).toLocaleDateString()}
          </p>
        )}
      </div>

      {enquiry.status ===
        "quoted" && (
        <div className="cd-card">
          <h3>Your quote</h3>

          <h2>
            CFA
            {enquiry.quoteAmount ??
              "—"}
          </h2>

          {enquiry.quoteMessage && (
            <p className="cd-sub">
              {
                enquiry.quoteMessage
              }
            </p>
          )}

          <div className="cd-modal-actions">
            <button
              className="cd-btn-outline"
              disabled={
                actionLoading
              }
              onClick={
                handleCancel
              }
            >
              <LuX />
              Cancel
            </button>

            <button
              className="cd-btn-orange"
              disabled={
                actionLoading
              }
              onClick={
                handleAcceptQuote
              }
            >
              <LuCheck />
              Accept Quote
            </button>
          </div>
        </div>
      )}

      {enquiry.status ===
        "accepted" && (
        <div className="cd-card">
          <h3>
            Enquiry accepted
          </h3>

          <p className="cd-sub">
            Your tradesperson has an
            accepted job to complete.
          </p>

          <button
            className="cd-danger-btn"
            disabled={actionLoading}
            onClick={handleCancel}
          >
            <LuX />
            Cancel Enquiry
          </button>
        </div>
      )}

      {enquiry.status ===
        "completed" && (
        <div className="cd-card">
          <h3>
            Job completed
          </h3>

          <p className="cd-sub">
            Your job has been marked as
            completed.
          </p>

          <button
            className="cd-btn-orange"
            onClick={() =>
              navigate(
                `/reviews/create/${enquiry._id}`
              )
            }
          >
            <LuStar />
            Leave a Review
          </button>
        </div>
      )}

      {enquiry.status ===
        "cancelled" && (
        <div className="cd-card">
          <h3>
            Enquiry cancelled
          </h3>

          <p className="cd-sub">
            This enquiry is no longer
            active.
          </p>
        </div>
      )}
    </main>
  );
}

export default EnquiryDetails;