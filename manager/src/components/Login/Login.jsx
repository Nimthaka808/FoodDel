import { useState } from "react";
import "./Login.css";
import { API_BASE, readError } from "../../api";

const Login = ({ onLogin }) => {
  const [data, setData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChangeHandler = (e) => setData({ ...data, [e.target.name]: e.target.value });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(await readError(res, "Login failed"));
      const payload = await res.json();
      if (payload.user?.role !== "MANAGER") throw new Error("This account does not have manager access.");
      onLogin(payload);
    } catch (err) {
      setError(err.message || "Could not sign in");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={handleLogin}>
        <h2 className="login-title">Manager Login</h2>
        <div className="login-inputs">
          <input type="email" name="email" value={data.email} onChange={onChangeHandler} placeholder="Enter email" required />
          <input type="password" name="password" value={data.password} onChange={onChangeHandler} placeholder="Enter password" required />
        </div>
        {error && <p style={{ color: "#b42318", fontSize: 13 }}>{error}</p>}
        <button type="submit" className="login-btn" disabled={loading}>{loading ? "Signing in..." : "Login"}</button>
      </form>
    </div>
  );
};

export default Login;
