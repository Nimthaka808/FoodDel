import "./Sidebar.css";
import { NavLink } from "react-router-dom";

const Sidebar = () => (
  <div className="sidebar">
    <div className="sidebar-options">
      <NavLink to="/add" className="sidebar-option"><span className="sidebar-icon">➕</span><p>Add Items</p></NavLink>
      <NavLink to="/manage" className="sidebar-option"><span className="sidebar-icon">🛠️</span><p>Manage Items</p></NavLink>
      <NavLink to="/orders" className="sidebar-option"><span className="sidebar-icon">📦</span><p>Orders</p></NavLink>
    </div>
  </div>
);

export default Sidebar;
