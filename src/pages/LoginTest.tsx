/**
 * LoginTest.tsx — Simple Login Test Page
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function LoginTest() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("Test123@");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function testLogin() {
    setLoading(true);
    setResult("Testing login...");

    try {
      console.log("Sending login request...");
      const response = await fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Response data:", data);

      if (response.ok && data.token) {
        setResult("✅ Login successful!\n\n" + JSON.stringify(data, null, 2));
        
        // Store auth data
        localStorage.setItem("qs_token", data.token);
        localStorage.setItem("qs_user", JSON.stringify(data));
        localStorage.setItem("qs_session", JSON.stringify({ 
          email: data.email, 
          role: data.role 
        }));

        // Redirect after 2 seconds
        setTimeout(() => {
          navigate("/dashboard");
        }, 2000);
      } else {
        setResult("❌ Login failed:\n\n" + JSON.stringify(data, null, 2));
      }
    } catch (error: any) {
      console.error("Login error:", error);
      setResult("❌ Error:\n\n" + error.message);
    }

    setLoading(false);
  }

  return (
    <div style={{
      padding: "40px",
      maxWidth: "600px",
      margin: "0 auto",
      fontFamily: "monospace"
    }}>
      <h1 style={{ marginBottom: "20px" }}>Login Test Page</h1>
      
      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "5px" }}>Email:</label>
        <input
          type="text"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            border: "2px solid #ccc",
            borderRadius: "4px"
          }}
        />
      </div>

      <div style={{ marginBottom: "20px" }}>
        <label style={{ display: "block", marginBottom: "5px" }}>Password:</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "10px",
            fontSize: "16px",
            border: "2px solid #ccc",
            borderRadius: "4px"
          }}
        />
      </div>

      <button
        onClick={testLogin}
        disabled={loading}
        style={{
          padding: "12px 24px",
          fontSize: "16px",
          background: loading ? "#ccc" : "#4CAF50",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: loading ? "not-allowed" : "pointer",
          marginBottom: "20px"
        }}
      >
        {loading ? "Testing..." : "Test Login"}
      </button>

      {result && (
        <div style={{
          padding: "20px",
          background: result.includes("✅") ? "#d4edda" : "#f8d7da",
          border: `2px solid ${result.includes("✅") ? "#28a745" : "#dc3545"}`,
          borderRadius: "4px",
          whiteSpace: "pre-wrap",
          fontSize: "14px"
        }}>
          {result}
        </div>
      )}

      <div style={{ marginTop: "30px", padding: "20px", background: "#f0f0f0", borderRadius: "4px" }}>
        <h3>Test Credentials:</h3>
        <p><strong>Email:</strong> test@example.com</p>
        <p><strong>Password:</strong> Test123@</p>
        
        <h3 style={{ marginTop: "20px" }}>Backend Status:</h3>
        <p>Backend should be running on: <a href="http://localhost:8080/api/health" target="_blank">http://localhost:8080/api/health</a></p>
        
        <h3 style={{ marginTop: "20px" }}>Instructions:</h3>
        <ol>
          <li>Make sure backend is running (port 8080)</li>
          <li>Click "Test Login" button</li>
          <li>Check the result below</li>
          <li>Open browser console (F12) for detailed logs</li>
        </ol>
      </div>
    </div>
  );
}
