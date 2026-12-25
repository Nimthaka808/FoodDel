import { useEffect, useState } from "react";
import Navbar from "./components/User/Navbar/Navbar";
import { Route, Routes } from "react-router-dom";
import Home from "./pages/User/Home/Home";
import CartPage from "./pages/User/CartPage/CartPage";
import PaymentPage from "./pages/User/PaymentPage/PaymentPage";
import OrdersPage from "./pages/User/OrdersPage/OrdersPage";
import LoginPopup from "./components/User/LoginPopup/LoginPopup";
import { apiFetch } from "./api";
import "./global.css";

const App = () => {
  const [cartItems, setCartItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem("fooddelCart")) || []; } catch { return []; }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginMode, setLoginMode] = useState("login");
  const [checkoutAfterLogin, setCheckoutAfterLogin] = useState(false);
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("customerUser")); } catch { return null; }
  });

  useEffect(() => {
    localStorage.setItem("fooddelCart", JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    const verifySession = async () => {
      if (!localStorage.getItem("customerToken")) return;
      try {
        const res = await apiFetch("/api/auth/me");
        if (!res.ok) throw new Error();
        const currentUser = await res.json();
        if (currentUser.role !== "CUSTOMER") throw new Error();
        localStorage.setItem("customerUser", JSON.stringify(currentUser));
        setUser(currentUser);
      } catch {
        localStorage.removeItem("customerToken");
        localStorage.removeItem("customerUser");
        setUser(null);
      }
    };
    verifySession();
  }, []);

  const handleAddToCart = (dish) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === dish.id);
      return existing
        ? prev.map((item) => item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...prev, { ...dish, quantity: 1 }];
    });
  };

  const handleDecreaseQuantity = (dishId) => {
    setCartItems((prev) => prev
      .map((item) => item.id === dishId ? { ...item, quantity: Math.max(item.quantity - 1, 0) } : item)
      .filter((item) => item.quantity > 0));
  };

  const handleRemoveItem = (dishId) => setCartItems((prev) => prev.filter((item) => item.id !== dishId));

  const handleAuth = (payload) => {
    localStorage.setItem("customerToken", payload.token);
    localStorage.setItem("customerUser", JSON.stringify(payload.user));
    setUser(payload.user);
    setLoginOpen(false);
    if (checkoutAfterLogin) {
      setCheckoutAfterLogin(false);
      setIsPaymentOpen(true);
    }
  };

  const handleLogout = async () => {
    try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch { /* local logout still works */ }
    localStorage.removeItem("customerToken");
    localStorage.removeItem("customerUser");
    setUser(null);
    setOrdersOpen(false);
  };

  const beginCheckout = () => {
    if (!user) {
      setCheckoutAfterLogin(true);
      setLoginMode("login");
      setLoginOpen(true);
      return;
    }
    setIsPaymentOpen(true);
  };

  return (
    <div>
      <Navbar
        onCartClick={() => setIsCartOpen(true)}
        onLoginClick={() => { setLoginMode("login"); setLoginOpen(true); }}
        onOrdersClick={() => setOrdersOpen(true)}
        user={user}
        onLogout={handleLogout}
        cartCount={cartItems.reduce((sum, item) => sum + item.quantity, 0)}
      />
      <Routes>
        <Route path="/" element={<Home cartItems={cartItems} onAddToCart={handleAddToCart} onDecreaseQuantity={handleDecreaseQuantity} />} />
      </Routes>

      {isCartOpen && !isPaymentOpen && (
        <CartPage
          cartItems={cartItems}
          onQuantityChange={(id, qty) => qty === 0 ? handleRemoveItem(id) : setCartItems((prev) => prev.map((item) => item.id === id ? { ...item, quantity: qty } : item))}
          onRemoveItem={handleRemoveItem}
          onClose={() => setIsCartOpen(false)}
          onProceedToCheckout={beginCheckout}
        />
      )}

      {isPaymentOpen && (
        <PaymentPage
          cartItems={cartItems}
          user={user}
          onClose={() => setIsPaymentOpen(false)}
          onOrderPlaced={() => {
            setCartItems([]);
            setIsPaymentOpen(false);
            setIsCartOpen(false);
            setOrdersOpen(true);
          }}
        />
      )}

      {ordersOpen && user && <OrdersPage onClose={() => setOrdersOpen(false)} />}
      <LoginPopup isOpen={loginOpen} onClose={() => { setLoginOpen(false); setCheckoutAfterLogin(false); }} mode={loginMode} onAuthenticated={handleAuth} />
    </div>
  );
};

export default App;
