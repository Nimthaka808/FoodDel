import { useEffect, useState } from "react";
import { apiFetch, readError } from "../../../api";
import "./OrdersPage.css";

const OrdersPage = ({ onClose }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await apiFetch("/api/orders/mine");
        if (!res.ok) throw new Error(await readError(res, "Could not load orders"));
        setOrders(await res.json());
      } catch (err) {
        setError(err.message || "Could not load orders");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="orders-overlay">
      <div className="orders-modal">
        <button className="close-btn" onClick={onClose}>&times;</button>
        <h2>My Orders</h2>
        {loading && <p>Loading your orders...</p>}
        {error && <p className="orders-error">{error}</p>}
        {!loading && !error && orders.length === 0 && <p>You have not placed an order yet.</p>}
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-heading">
                <div><strong>Order #{order.id}</strong><small>{new Date(order.createdAt).toLocaleString()}</small></div>
                <span className={`order-status status-${order.status.toLowerCase()}`}>{order.status.replaceAll("_", " ")}</span>
              </div>
              <div className="order-lines">
                {order.items.map((item) => (
                  <div key={`${order.id}-${item.menuItemId}`}><span>{item.name} × {item.quantity}</span><span>LKR {Number(item.lineTotal).toFixed(2)}</span></div>
                ))}
              </div>
              <div className="order-total"><span>Cash on Delivery</span><strong>LKR {Number(order.total).toFixed(2)}</strong></div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;
