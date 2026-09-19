/**
 * LoginNew.tsx — Clean Login Page with No Autofill
 */

import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import { getDashboardRoute } from "@/lib/auth";
import { loginAPI, storeAuthData } from "@/lib/api";

export default function LoginNew() {
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);

  // Prevent autofill on mount only - no interference during typing
  useEffect(() => {
    // Clear storage once
    localStorage.removeItem('loginEmail');
    localStorage.removeItem('savedEmail');
    localStorage.removeItem('userEmail');
    
    // Clear inputs only once on mount, then stop
    const clearOnMount = () => {
      const emailInput = document.getElementById('email-field') as HTMLInputElement;
      const passwordInput = document.getElementById('password-field') as HTMLInputElement;
      
      if (emailInput && !email) {
        emailInput.value = "";
      }
      if (passwordInput && !password) {
        passwordInput.value = "";
      }
    };

    // Only clear once after mount
    setTimeout(clearOnMount, 100);
  }, []); // Empty dependency - run only once

  function triggerShake() {
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginAPI({ email, password });

      if (!result.success || !result.data) {
        setError(result.error || "Invalid email or password. Please check your credentials.");
        triggerShake();
        setLoading(false);
        return;
      }

      storeAuthData(result.data);
      
      localStorage.setItem("qs_session", JSON.stringify({ 
        email: result.data.email, 
        role: result.data.role.toLowerCase() 
      }));
      
      const role = result.data.role.toLowerCase() as "customer" | "provider" | "admin";
      const dashboardRoute = getDashboardRoute(role);
      navigate(dashboardRoute);
      
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to connect to server. Please ensure the backend is running.");
      triggerShake();
    }

    setLoading(false);
  }

  return (
    <AuthLayout
      headline="Find trusted local services, fast."
      subline="From plumbers to stylists — QuickServIndia connects you with verified professionals near you."
    >
      <div className="mobile-logo">
        <span>⚡</span> QuickServIndia
      </div>

      <h1 className="auth-title">Welcome back!</h1>
      <p className="auth-subtitle">Sign in to your QuickServIndia account</p>

      {error && (
        <div className="auth-banner auth-banner-error" role="alert">
          ⚠️ {error}
        </div>
      )}

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`auth-form${shaking ? " animate-shake" : ""}`}
        noValidate
        autoComplete="off"
      >
        {/* Anti-autofill honeypot */}
        <div style={{position: 'absolute', left: '-9999px', opacity: 0}}>
          <input type="text" name="username" tabIndex={-1} />
          <input type="password" name="password" tabIndex={-1} />
        </div>

        <div className="input-group">
          <label htmlFor="email-field" className="input-label">Email Address</label>
          <input
            id="email-field"
            name="email-field"
            type="text"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                document.getElementById('password-field')?.focus();
              }
            }}
            autoComplete="nope"
            className="input-field"
            autoFocus
            tabIndex={1}
          />
        </div>

        <div className="input-group">
          <label htmlFor="password-field" className="input-label">Password</label>
          <input
            id="password-field"
            name="password-field"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
            autoComplete="nope"
            className="input-field"
            tabIndex={2}
          />
        </div>

        <button
          type="submit"
          className="auth-btn"
          disabled={loading}
        >
          {loading ? <span className="auth-spinner" /> : "Login →"}
        </button>
      </form>

      <p className="auth-footer-text">
        Don't have an account?{" "}
        <Link to="/register" className="auth-link">
          Register here
        </Link>
      </p>

      <style>{`
        .mobile-logo {
          display: none;
          font-family: 'Poppins', sans-serif;
          font-weight: 900;
          font-size: 1.6rem;
          background: var(--gradient-primary);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 1.5rem;
          gap: 0.5rem;
          align-items: center;
        }
        @media (max-width: 899px) {
          .mobile-logo { display: flex; }
        }

        .auth-title {
          font-family: 'Poppins', sans-serif;
          font-size: 2rem;
          font-weight: 800;
          color: hsl(var(--foreground));
          margin: 0 0 0.5rem;
          line-height: 1.2;
        }

        .auth-subtitle {
          font-size: 1rem;
          color: hsl(var(--muted-foreground));
          margin: 0 0 2rem;
          line-height: 1.5;
        }

        .auth-banner {
          border-radius: calc(var(--radius) - 2px);
          padding: 0.9rem 1.25rem;
          font-size: 0.95rem;
          font-weight: 600;
          margin-bottom: 1.25rem;
          animation: slideDown 0.4s ease-out;
        }
        .auth-banner-error {
          background: linear-gradient(135deg, hsl(var(--destructive) / 0.1), hsl(var(--destructive) / 0.05));
          border: 2px solid hsl(var(--destructive) / 0.3);
          color: hsl(var(--destructive));
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-label {
          font-size: 0.9rem;
          font-weight: 700;
          color: hsl(var(--foreground));
          letter-spacing: 0.01em;
        }

        .input-field {
          width: 100%;
          padding: 0.85rem 1.1rem;
          border: 2px solid hsl(var(--border));
          border-radius: calc(var(--radius) - 2px);
          font-size: 1rem;
          background: hsl(var(--background));
          color: hsl(var(--foreground));
          outline: none;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-sizing: border-box;
          font-weight: 500;
        }
        .input-field:focus {
          border-color: hsl(var(--primary));
          box-shadow: 0 0 0 4px hsl(var(--primary) / 0.12);
          transform: translateY(-1px);
        }
        .input-field::placeholder {
          color: hsl(var(--muted-foreground));
          opacity: 0.6;
        }

        .auth-btn {
          margin-top: 0.75rem;
          padding: 0.95rem 1.25rem;
          background: var(--gradient-primary);
          color: hsl(var(--primary-foreground));
          border: none;
          border-radius: calc(var(--radius) - 2px);
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 8px 25px hsl(var(--primary) / 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 52px;
          position: relative;
          overflow: hidden;
        }
        .auth-btn:hover:not(:disabled) {
          box-shadow: 0 12px 35px hsl(var(--primary) / 0.45);
          transform: translateY(-2px);
        }
        .auth-btn:disabled { opacity: 0.6; cursor: not-allowed; }

        .auth-spinner {
          width: 20px;
          height: 20px;
          border: 3px solid hsl(0 0% 100% / 0.3);
          border-top-color: hsl(var(--primary-foreground));
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        .auth-footer-text {
          margin-top: 2rem;
          text-align: center;
          font-size: 0.95rem;
          color: hsl(var(--muted-foreground));
        }
        .auth-link {
          color: hsl(var(--primary));
          font-weight: 700;
          text-decoration: none;
          transition: all 0.2s;
        }
        .auth-link:hover { text-decoration: underline; }

        .animate-shake {
          animation: shake 0.45s ease-in-out;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
    </AuthLayout>
  );
}