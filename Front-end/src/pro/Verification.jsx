import { useState, useEffect } from "react";
import {
  LuUpload,
  LuFileCheck,
  LuShieldCheck,
} from "react-icons/lu";

const API_BASE = import.meta.env.VITE_API_URL;

const requiredDocuments = [
  {
    id: "id",
    label: "Government-issued ID",
    description: "National ID, Passport, or Driver's License",
  },
  {
    id: "certification",
    label: "Trade certification",
    description: "Certificate or qualification proving your trade",
  },
  {
    id: "license",
    label: "Trade license",
    description: "Valid license or registration for your trade",
  },
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const verificationSteps = [
  "Draft",
  "Documents Uploaded",
  "Under Admin Review",
  "Verified",
];

// ---- API helper -----------------------------------------------------
async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("accessToken");
  const isFormData = options.body instanceof FormData;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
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
    throw new Error(result?.message || "Something went wrong. Please try again.");
  }

  return result.data;
}

function Verification() {
  const [statusLoading, setStatusLoading] = useState(true);
  const [verification, setVerification] = useState(null); 

  const [uploaded, setUploaded] = useState({}); 
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [submitting, setSubmitting] = useState(false);


  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setStatusLoading(true);
      try {
        const profile = await apiRequest("/api/tradespeople/profile");
        if (!cancelled) setVerification(profile?.verification || { status: "unsubmitted" });
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setStatusLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFileChange = (docId, file) => {
    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only PDF, JPG, and PNG files are allowed.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("File size must not exceed 10MB.");
      return;
    }

    setUploaded((prev) => ({
      ...prev,
      [docId]: {
        name: file.name,
        size: file.size,
        file,
      },
    }));

    setError("");
    setSaved(false);
  };

  const handleSaveDraft = () => {
  
    setSaved(true);
    setError("");
  };

  const handleSubmit = async () => {
    const allUploaded = requiredDocuments.every((doc) => uploaded[doc.id]);

    if (!allUploaded) {
      setError("Please upload all required documents before submitting.");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      requiredDocuments.forEach((doc) => {
        formData.append("documents", uploaded[doc.id].file);
        formData.append("types", doc.id);
      });

      const profile = await apiRequest("/api/tradespeople/verification", {
        method: "POST",
        body: formData,
      });

      setVerification(profile.verification);
    } catch (err) {
  console.error("Verification submission error:", err);

  setError(
    "We couldn't submit your verification documents right now. Please try again."
  );
} finally {
      setSubmitting(false);
    }
  };

  if (statusLoading) {
    return (
      <section className="dash verify-page">
        <p className="dash-sub">Loading verification status...</p>
      </section>
    );
  }

  if (verification?.status === "verified") {
    return (
      <section className="dash verify-page">
        <div className="verify-success">
          <LuShieldCheck className="verify-success-icon" />
          <h1>You're Verified</h1>
          <p>Your profile now shows a verified badge to customers.</p>
        </div>
      </section>
    );
  }

  if (verification?.status === "pending") {
    return (
      <section className="dash verify-page">
        <div className="verify-success">
          <LuFileCheck className="verify-success-icon" />
          <h1>Under Admin Review</h1>
          <p>
            Your documents have been submitted successfully. Our admin team
            will review your credentials and update your verification
            status.
          </p>

          <div className="verify-progress">
            {verificationSteps.map((step, index) => (
              <div
                className={`verify-progress-step ${index <= 2 ? "active" : ""}`}
                key={step}
              >
                <span className="verify-progress-number">{index + 1}</span>
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="dash verify-page">
      <h1 className="dash-title">Get Verified & Build Customer Trust</h1>

      <p className="dash-sub">
        Verified profiles help customers feel confident when choosing a
        tradesperson.
      </p>

      {verification?.status === "rejected" && (
        <div className="verify-banner" style={{ background: "#fdecea" }}>
          <LuShieldCheck />
          <div>
            <b>Your last submission was rejected</b>
            <p>{verification.rejectionReason || "No reason was given."}</p>
          </div>
        </div>
      )}

      <div className="verify-banner">
        <LuShieldCheck />
        <div>
          <b>Build customer trust</b>
          <p>Verified profiles receive up to 3x more enquiry requests.</p>
        </div>
      </div>

      <div className="verify-progress">
        {verificationSteps.map((step, index) => (
          <div
            className={`verify-progress-step ${index === 0 ? "active" : ""}`}
            key={step}
          >
            <span className="verify-progress-number">{index + 1}</span>
            <span>{step}</span>
          </div>
        ))}
      </div>

      <div className="dash-list">
        {requiredDocuments.map((doc) => (
          <div className="dash-row" key={doc.id}>
            <div>
              <b>{doc.label}</b>
              <p className="dash-sub">{doc.description}</p>

              {uploaded[doc.id] && (
                <p className="dash-sub">✓ {uploaded[doc.id].name}</p>
              )}

              <p className="dash-meta">PDF, JPG or PNG — Max 10MB</p>
            </div>

            <label className="dash-btn-outline verify-upload-btn">
              <LuUpload />
              {uploaded[doc.id] ? "Replace" : "Upload"}
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                style={{ display: "none" }}
                onChange={(e) => handleFileChange(doc.id, e.target.files[0])}
              />
            </label>
          </div>
        ))}
      </div>

      {error && <p className="dash-sub verify-error">{error}</p>}

      {saved && (
        <p className="dash-sub">
          ✓ Draft saved in this browser only — it hasn't been submitted yet.
        </p>
      )}

      <div className="verify-actions">
        <button className="dash-btn-outline" onClick={handleSaveDraft} disabled={submitting}>
          Save Draft
        </button>

        <button
          className="dash-btn verify-submit"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? "Submitting..." : "Submit for Review"}
        </button>
      </div>
    </section>
  );
}

export default Verification;
