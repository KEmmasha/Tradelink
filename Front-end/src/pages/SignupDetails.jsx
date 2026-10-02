import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LuLink } from "react-icons/lu";
import { FaBars, FaTimes } from "react-icons/fa";
import AppModal from "../components/ui/AppModal"
import { LuEye, LuEyeOff } from "react-icons/lu";

import Navbar from "../components/ui/Nav.jsx";
import "../styles/Auth.css";

const API_URL = `${import.meta.env.VITE_API_URL}/api`;
const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(1, "Full name is required")
      .min(3, "Full name must be at least 3 characters"),
    email: z
      .string()
      .min(1, "Email is required")
      .email("Please enter a valid email address"),
    password: z
      .string()
      .min(1, "Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function RegisterDetails() {
  const [open, setOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const role = searchParams.get("role") || "customer";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data) => {
    try {
      const finalData = {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        role: role,
      };

      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Registration failed");
      }

      setNotification({
  type: "success",
  title: "Account created!",
  message:
    "Your TradeLink account has been created successfully.",
});

    } catch (error) {
      console.error("Registration error:", error);
      setNotification({
        type: "error",
        title: "Registration failed",
        message: error.message,
      });
    }
  };

  return (
    <div className="auth-page-container">
      <Navbar />

      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Create your account</h1>
            <p>
              Joining as a <strong>{role === "tradesperson" ? "Tradesperson" : "Customer"}</strong>
            </p>
          </div>

          <div style={{ height: "4px", background: "#f1f5f9", borderRadius: "2px", marginBottom: "32px", overflow: "hidden" }}>
            <div style={{ height: "100%", width: "100%", background: "#e5762f" }}></div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <div className="auth-input-wrapper">
                <input
                  type="text"
                  className="auth-input"
                  placeholder="John Doe"
                  {...register("fullName")}
                />
              </div>
              {errors.fullName && <p className="auth-error">{errors.fullName.message}</p>}
            </div>

            <div className="form-group">
              <label>Email</label>
              <div className="auth-input-wrapper">
                <input
                  type="email"
                  className="auth-input"
                  placeholder="you@example.com"
                  {...register("email")}
                />
              </div>
              {errors.email && <p className="auth-error">{errors.email.message}</p>}
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="auth-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="At least 8 characters"
                  {...register("password")}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <LuEyeOff size={20} /> : <LuEye size={20} />}
                </button>
              </div>
              {errors.password && <p className="auth-error">{errors.password.message}</p>}
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="auth-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Repeat your password"
                  {...register("confirmPassword")}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <LuEyeOff size={20} /> : <LuEye size={20} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="auth-error">{errors.confirmPassword.message}</p>}
            </div>

            <button type="submit" className="auth-submit-btn" disabled={isSubmitting} style={{ marginTop: '12px' }}>
              {isSubmitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "24px" }}>
            <Link to="/Create" className="auth-back-link">
              ← Back to role selection
            </Link>
          </div>

          <div className="auth-footer" style={{ marginTop: "16px" }}>
            Already have an account? <Link to="/Login">Sign in</Link>
          </div>
        </div>
      </div>

      {notification && (
        <AppModal
          type={notification.type}
          title={notification.title}
          message={notification.message}
          onClose={() => {
            setNotification(null);
            navigate("/Login");
          }}
        />
      )}
    </div>
  );
}

export default RegisterDetails;
