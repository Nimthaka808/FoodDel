import "./Navbar.css";

const Navbar = ({ onLogout }) => (
  <nav className="manager-navbar">
    <div className="manager-left"><h2 className="manager-logo">FoodDel Manager</h2></div>
    <div className="manager-center"><span className="manager-page-title">Dashboard</span></div>
    <div className="manager-right"><button className="manager-logout-btn" onClick={onLogout}>Logout</button></div>
  </nav>
);

export default Navbar;
