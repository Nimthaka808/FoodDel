import { useEffect, useState } from "react";
import "./LoginPopup.css";
import { API_BASE } from "../../../api";

const LoginPopup = ({ isOpen, onClose, mode, onAuthenticated }) => {
  const [currentMode, setCurrentMode] = useState(mode);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", agreed: false });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCurrentMode(mode);
    setFormData({ name: "", email: "", password: "", agreed: false });
    setError("");
  }, [mode, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentMode === "signup" && !formData.agreed) return setError("You must agree to the terms to continue.");
    setError("");
    setLoading(true);
    try {
      const endpoint = currentMode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const body = currentMode === "signup"
        ? { name: formData.name, email: formData.email, password: formData.password }
        : { email: formData.email, password: formData.password };
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        let message = "Authentication failed";
        try { const data = await res.json(); message = data.detail || data.message || message; } catch { /* keep fallback */ }
        throw new Error(message);
      }
      const payload = await res.json();
      if (payload.user?.role === "MANAGER") throw new Error("Manager accounts must use the manager portal.");
      onAuthenticated(payload);
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setCurrentMode((value) => value === "login" ? "signup" : "login");
    setFormData({ name: "", email: "", password: "", agreed: false });
    setError("");
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>{currentMode === "login" ? "Login" : "Sign Up"}</h2>
        <form onSubmit={handleSubmit} className="login-form">
          {currentMode === "signup" && <input type="text" name="name" placeholder="Your Name" value={formData.name} onChange={handleChange} required />}
          <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
          <input type="password" minLength="8" name="password" placeholder="Password" value={formData.password} onChange={handleChange} required />
          {currentMode === "signup" && <label className="terms-checkbox"><input type="checkbox" name="agreed" checked={formData.agreed} onChange={handleChange} />By continuing, I agree to the terms of use & privacy policy.</label>}
          {error && <p style={{ color: "#b42318", fontSize: 13 }}>{error}</p>}
          <button type="submit" className="submit-btn" disabled={loading}>{loading ? "Please wait..." : currentMode === "login" ? "Login" : "Create Account"}</button>
        </form>
        <p className="signup-prompt">{currentMode === "login" ? "Create a new account?" : "Already have an account?"}<span className="signup-link" onClick={toggleMode}>Click here</span></p>
      </div>
    </div>
  );
};

export default LoginPopup;
