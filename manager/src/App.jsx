import { useEffect, useState } from "react";
import Navbar from "./components/Navbar/Navbar";
import Sidebar from "./components/Sidebar/Sidebar";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Add from "./pages/Add/Add";
import Login from "./components/Login/Login";
import Manage from "./pages/Manage/Manage";
import Update from "./pages/Update/Update";
import Orders from "./pages/Orders/Orders";
import { apiFetch } from "./api";

const App = () => {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verify = async () => {
      const token = localStorage.getItem("managerToken");
      if (!token) {
        setChecking(false);
        return;
      }
      try {
        const res = await apiFetch("/api/auth/me");
        if (res.ok) {
          const user = await res.json();
          if (user.role === "MANAGER") setAuthenticated(true);
        }
      } finally {
        setChecking(false);
      }
    };
    verify();
  }, []);

  const handleLogin = (payload) => {
    localStorage.setItem("managerToken", payload.token);
    localStorage.setItem("managerUser", JSON.stringify(payload.user));
    setAuthenticated(true);
    navigate("/manage");
  };

  const handleLogout = async () => {
    try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch { /* local logout still works */ }
    localStorage.removeItem("managerToken");
    localStorage.removeItem("managerUser");
    setAuthenticated(false);
    navigate("/");
  };

  if (checking) return <p style={{ padding: 30 }}>Checking session...</p>;

  if (!authenticated) {
    return (
      <Routes>
        <Route path="*" element={<Login onLogin={handleLogin} />} />
      </Routes>
    );
  }

  return (
    <div>
      <Navbar onLogout={handleLogout} />
      <hr />
      <div className="app-content">
        <Sidebar />
        <Routes>
          <Route path="/" element={<Navigate to="/manage" replace />} />
          <Route path="/add" element={<Add />} />
          <Route path="/manage" element={<Manage />} />
          <Route path="/update/:id" element={<Update />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="*" element={<Navigate to="/manage" replace />} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
