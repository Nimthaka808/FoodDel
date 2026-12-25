import { useState } from "react";
import { apiFetch, readError } from "../../../api";
import "./PaymentPage.css";

const PaymentPage = ({ cartItems, user, onClose, onOrderPlaced }) => {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);

  const totalPrice = cartItems.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);

  const handlePayment = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await apiFetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          address,
          paymentMethod: "CASH_ON_DELIVERY",
          items: cartItems.map((item) => ({ menuItemId: item.id, quantity: item.quantity })),
        }),
      });
      if (!res.ok) throw new Error(await readError(res, "Could not place order"));
      const order = await res.json();
      setConfirmation(order);
    } catch (err) {
      setError(err.message || "Could not place order");
    } finally {
      setLoading(false);
    }
  };

  if (confirmation) {
    return (
      <div className="payment-overlay">
        <div className="payment-modal confirmation-card">
          <h2>Order placed ✓</h2>
          <p>Your order <strong>#{confirmation.id}</strong> has been saved.</p>
          <p>Status: <strong>{confirmation.status}</strong></p>
          <p>Total: <strong>LKR {Number(confirmation.total).toFixed(2)}</strong></p>
          <p>Payment: Cash on Delivery</p>
          <button className="pay-btn" onClick={onOrderPlaced}>View My Orders</button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-overlay">
      <div className="payment-modal">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>Checkout</h2>
        <div className="checkout-container">
          <div className="order-summary">
            <h3>Order Summary</h3>
            <ul>
              {cartItems.map((item) => (
                <li key={item.id}>
                  <span>{item.name} x {item.quantity}</span>
                  <span>LKR {(Number(item.price) * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <h3>Estimated total: LKR {totalPrice.toFixed(2)}</h3>
            <small>The backend recalculates the final total from current menu prices.</small>
          </div>

          <form className="payment-form" onSubmit={handlePayment}>
            <h3>Delivery Information</h3>
            <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
            <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            <input type="tel" placeholder="Phone Number" value={phone} onChange={(e) => setPhone(e.target.value)} required />
            <textarea placeholder="Delivery Address" value={address} onChange={(e) => setAddress(e.target.value)} required />

            <h3>Payment Method</h3>
            <label className="cod-option"><input type="radio" checked readOnly /> Cash on Delivery</label>
            <p className="payment-note">Online payments are intentionally not simulated in this demo.</p>
            {error && <p className="checkout-error">{error}</p>}
            <button type="submit" className="pay-btn" disabled={loading || cartItems.length === 0}>
              {loading ? "Placing order..." : "Place Order"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
