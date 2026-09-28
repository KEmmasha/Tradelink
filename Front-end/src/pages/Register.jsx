import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

function Create() {
  const [role, setRole] = useState(null);
  const navigate = useNavigate();

  const handleContinue = () => {
    if (!role) return;
    navigate(`/signup/details?role=${role}`);
   
  };

  return (
    <div className="signup-container">
      <h1 className="signup-title">Create your account</h1>
      <p className="signup-subtitle">
        Join TradeLink and get started in minutes
      </p>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: "50%" }}></div>
      </div>

      <p className="signup-label">I am a...</p>

      <div className="role-options">
        <div
          className={`role-card ${role === "customer" ? "selected" : ""}`}
          onClick={() => setRole("customer")}
        >
          {/* <LuHome className="role-icon" /> */}
          <b>Customer</b>
          <p>Looking to hire a professional</p>
        </div>

        <div
          className={`role-card ${role === "tradesperson" ? "selected" : ""}`}
          onClick={() => setRole("tradesperson")}
        >
          {/* <LuWrench className="role-icon" /> */}
          <b>Tradesperson</b>
          <p>Looking to grow my business</p>
        </div>
      </div>

      <button
        className="continue-btn"
        disabled={!role}
        onClick={handleContinue}
      >
        Continue →
      </button>

      <p className="signin-link">
        Already have an account? <Link to="/Login"> Sign in</Link>
      </p>
    </div>
  );
}

export default Create;
