/**
 * Login.tsx — QuickServIndia Login Page
 * ─────────────────────────────────
 * STEP-BY-STEP EXPLANATION:
 *
 * 1. We use React `useState` to track the form fields and UI state
 *    (loading spinner, success/error banner, per-field errors).
 *
 * 2. On "Login" click → `handleSubmit()` runs:
 *    a. We call `loginUser()` from auth.ts which checks localStorage.
 *    b. If it returns a string → it's an error message → show it.
 *    c. If it returns a User object → login succeeded → navigate to /dashboard.
 *
 * 3. The form shakes (`animate-shake`) when login fails so the user
 *    gets immediate visual feedback without losing their input.
 *
 * 4. `useNavigate` from react-router-dom handles page transitions.
 */

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import AuthLayout from "@/components/AuthLayout";
import AuthInput from "@/components/AuthInput";
import { loginUser, getDashboardRoute } from "@/lib/auth";
import { loginAPI, storeAuthData } from "@/lib/api";

export default function Login() {
  const navigate = useNavigate();

  // Form state - completely fresh
  const [userEmail, setUserEmail] = useState("");
  const [userPassword, setUserPassword] = useState("");

  // UI state
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [shaking, setShaking] = useState(false);

  // Prevent autofill without interfering with user input
  useEffect(() => {
    // Clear state only once on mount
    setUserEmail("");
    setUserPassword("");
    
    // Clear any potential localStorage values
    localStorage.removeItem('loginEmail');
    localStorage.removeItem('savedEmail');
    
    // Clear autofill only if user hasn't started typing
    const clearAutofill = () => {
      const emailInput = document.getElementById('loginEmailField') as HTMLInputElement;
      const passwordInput = document.getElementById('loginPasswordField') as HTMLInputElement;
      
      // Only clear if the input has a value but our state is empty (indicates autofill)
      if (emailInput && emailInput.value && !userEmail) {
        emailInput.value = "";
      }
      if (passwordInput && passwordInput.value && !userPassword) {
        passwordInput.value = "";
      }
    };

    // Clear autofill after a short delay, but only once
    const timer = setTimeout(clearAutofill, 200);
    
    return () => clearTimeout(timer);
  }, []); // Only run once on mount

  // Additional effect to handle autofill that happens after initial load
  useEffect(() => {
    const handleAutofillClear = () => {
      const emailInput = document.getElementById('loginEmailField') as HTMLInputElement;
      const passwordInput = document.getElementById('loginPasswordField') as HTMLInputElement;
      
      // Only clear if there's a mismatch between DOM value and React state
      if (emailInput && emailInput.value !== userEmail && userEmail === "") {
        emailInput.value = "";
      }
      if (passwordInput && passwordInput.value !== userPassword && userPassword === "") {
        passwordInput.value = "";
      }
    };

    // Check for autofill periodically, but only for the first few seconds
    const interval = setInterval(handleAutofillClear, 500);
    const timeout = setTimeout(() => clearInterval(interval), 3000); // Stop after 3 seconds

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [userEmail, userPassword]); // Watch for changes in our state

  function triggerShake() {
    setShaking(true);
    setTimeout(() => setShaking(false), 450);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Use the state variables for login
      const result = await loginAPI({ email: userEmail, password: userPassword });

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
      
      try {
        await fetch('http://localhost:8080/api/activities', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            user: { id: result.data.id },
            activityType: 'LOGIN',
            activityDescription: `User ${result.data.name} logged in as ${result.data.role}`,
            ipAddress: 'N/A',
            deviceInfo: navigator.userAgent
          })
        });
      } catch (activityError) {
        console.error('Failed to log activity:', activityError);
      }
      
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
      {/* Mobile logo */}
      <div className="mobile-logo">
        <span>⚡</span> QuickServIndia
      </div>

      <h1 className="auth-title">Welcome back!</h1>
      <p className="auth-subtitle">Sign in to your QuickServIndia account</p>

      {/* Error banner */}
      {error && (
        <div className="auth-banner auth-banner-error" role="alert">
          ⚠️ {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className={`auth-form${shaking ? " animate-shake" : ""}`}
        noValidate
        autoComplete="off"
      >
        {/* Hidden honeypot inputs to confuse autofill */}
        <div style={{position: 'absolute', left: '-9999px', opacity: 0, pointerEvents: 'none'}}>
          <input type="text" name="fakeusernameremembered" tabIndex={-1} />
          <input type="password" name="fakepasswordremembered" tabIndex={-1} />
        </div>
        
        <div className="ai-wrap">
          <label htmlFor="loginEmailField" className="ai-label">Email Address</label>
          <div className="ai-field-wrap">
            <input
              id="loginEmailField"
              name="userEmail"
              type="text"
              placeholder="you@example.com"
              value={userEmail}
              onChange={(e) => setUserEmail(e.target.value)}
              autoComplete="username"
              className="ai-input"
              spellCheck="false"
              data-lpignore="true"
              data-1p-ignore="true"
              onFocus={(e) => {
                // Clear any autofilled value when user focuses
                if (e.target.value && !userEmail) {
                  e.target.value = "";
                }
              }}
            />
          </div>
        </div>

        <div className="ai-wrap">
          <label htmlFor="loginPasswordField" className="ai-label">Password</label>
          <div className="ai-field-wrap">
            <input
              id="loginPasswordField"
              name="userPassword"
              type="password"
              placeholder="••••••••"
              value={userPassword}
              onChange={(e) => setUserPassword(e.target.value)}
              autoComplete="current-password"
              className="ai-input"
              spellCheck="false"
              data-lpignore="true"
              data-1p-ignore="true"
              onFocus={(e) => {
                // Clear any autofilled value when user focuses
                if (e.target.value && !userPassword) {
                  e.target.value = "";
                }
              }}
            />
          </div>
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
        .auth-banner-success {
          background: linear-gradient(135deg, hsl(var(--success) / 0.1), hsl(var(--success) / 0.05));
          border: 2px solid hsl(var(--success) / 0.3);
          color: hsl(var(--success));
        }

        .auth-form {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .ai-wrap { 
          display: flex; 
          flex-direction: column; 
          gap: 0.5rem; 
        }

        .ai-label {
          font-size: 0.9rem;
          font-weight: 700;
          color: hsl(var(--foreground));
          letter-spacing: 0.01em;
        }

        .ai-field-wrap { 
          position: relative; 
        }

        .ai-input {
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
        .ai-input:focus {
          border-color: hsl(var(--primary));
          box-shadow: 0 0 0 4px hsl(var(--primary) / 0.12);
          transform: translateY(-1px);
        }
        .ai-input::placeholder {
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
        .auth-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(135deg, transparent, hsl(0 0% 100% / 0.2));
          opacity: 0;
          transition: opacity 0.3s;
        }
        .auth-btn:hover:not(:disabled)::before {
          opacity: 1;
        }
        .auth-btn:hover:not(:disabled) {
          box-shadow: 0 12px 35px hsl(var(--primary) / 0.45);
          transform: translateY(-2px);
        }
        .auth-btn:active:not(:disabled) { transform: translateY(0); }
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
          position: relative;
        }
        .auth-link::after {
          content: '';
          position: absolute;
          bottom: -2px;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--gradient-primary);
          transform: scaleX(0);
          transition: transform 0.3s;
        }
        .auth-link:hover::after { transform: scaleX(1); }
      `}</style>
    </AuthLayout>
  );
}
