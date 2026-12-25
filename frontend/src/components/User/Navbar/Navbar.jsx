import "./Navbar.css";

const Navbar = ({ onCartClick, onLoginClick, onOrdersClick, user, onLogout, cartCount = 0 }) => (
  <nav className="navbar">
    <div className="nav-container">
      <div className="nav-left">
        <div className="nav-hamburger">&#9776;</div>
        <div className="nav-logo"><h2><a href="/">FoodDel</a></h2></div>
      </div>
      <div className="nav-right">
        {user && <button className="nav-orders" onClick={onOrdersClick}>My Orders</button>}
        <button className="nav-cart" onClick={onCartClick} aria-label="Open cart">🛒{cartCount > 0 && <span className="cart-count">{cartCount}</span>}</button>
        {user ? (
          <>
            <span className="nav-user">Hi, {user.name}</span>
            <button className="nav-login" onClick={onLogout}>Logout</button>
          </>
        ) : (
          <button className="nav-login" onClick={onLoginClick}>Login</button>
        )}
      </div>
    </div>
  </nav>
);

export default Navbar;
