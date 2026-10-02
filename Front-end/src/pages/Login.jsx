import { FcGoogle } from "react-icons/fc";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../utils/validation.js";
import { useState } from "react";
import Navbar from "../components/ui/Nav.jsx";
import { LuEye, LuEyeOff } from "react-icons/lu";
import "../styles/Auth.css";

function Login() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState("");
const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    setServerError("");

    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      
      localStorage.setItem("accessToken", result.data.accessToken);

      
      const role = result.data.role;

      if (role === "admin") {
        navigate("/admin");
      } else if (role === "tradesperson") {
        navigate("/pro/dashboard");
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      setServerError(error.message);
    }
  };

  return (
    <div className="auth-page-container">
      <Navbar />
      <div className="auth-wrapper">
        <div className="auth-card">
          <div className="auth-header">
            <h1>Welcome back</h1>
            <p>Sign in to your Tradelink account</p>
          </div>

          {serverError && (
            <div className="auth-error" style={{ textAlign: 'center', marginBottom: '16px', background: '#fef2f2', padding: '10px', borderRadius: '8px' }}>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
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
              {errors.email && (
                <p className="auth-error">{errors.email.message}</p>
              )}
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="auth-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Your password"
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
              {errors.password && (
                <p className="auth-error">{errors.password.message}</p>
              )}
            </div>

            <div className="auth-options">
              <label>
                <input type="checkbox" name="remember" id="remember" />
                Remember me
              </label>
              <a href="#">forgot password?</a>
            </div>

            <button className="auth-submit-btn" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="auth-divider">
            <span>or continue with</span>
          </div>

          <button className="auth-google-btn">
            <FcGoogle size={24} /> Google
          </button>

          <div className="auth-footer">
            Don't have an account? <Link to="/create">Sign up</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
