import { useEffect, useState } from "react";
import { apiFetch, readError } from "../../api";
import "./Orders.css";

const STATUSES = ["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState(null);

  const loadOrders = async () => {
    setError("");
    try {
      const res = await apiFetch("/api/orders");
      if (!res.ok) throw new Error(await readError(res, "Could not load orders"));
      setOrders(await res.json());
    } catch (err) {
      setError(err.message || "Could not load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadOrders(); }, []);

  const changeStatus = async (id, status) => {
    setSavingId(id);
    try {
      const res = await apiFetch(`/api/orders/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(await readError(res, "Could not update order"));
      const updated = await res.json();
      setOrders((prev) => prev.map((order) => order.id === id ? updated : order));
    } catch (err) {
      alert(err.message || "Could not update order");
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div className="orders-admin"><p>Loading orders...</p></div>;

  return (
    <div className="orders-admin">
      <div className="orders-admin-heading">
        <div><h2>Customer Orders</h2><p>Review incoming orders and update fulfilment status.</p></div>
        <button onClick={loadOrders}>Refresh</button>
      </div>
      {error && <p className="orders-admin-error">{error}</p>}
      {!error && orders.length === 0 && <p>No customer orders yet.</p>}
      <div className="orders-admin-grid">
        {orders.map((order) => (
          <article className="admin-order-card" key={order.id}>
            <div className="admin-order-top">
              <div><strong>Order #{order.id}</strong><small>{new Date(order.createdAt).toLocaleString()}</small></div>
              <strong>LKR {Number(order.total).toFixed(2)}</strong>
            </div>
            <div className="customer-block">
              <span><strong>{order.customerName}</strong> · {order.customerEmail}</span>
              <span>{order.phone}</span>
              <span>{order.address}</span>
            </div>
            <div className="admin-order-items">
              {order.items.map((item) => <div key={`${order.id}-${item.menuItemId}`}><span>{item.name} × {item.quantity}</span><span>LKR {Number(item.lineTotal).toFixed(2)}</span></div>)}
            </div>
            <div className="status-row">
              <label htmlFor={`status-${order.id}`}>Status</label>
              <select id={`status-${order.id}`} value={order.status} disabled={savingId === order.id} onChange={(e) => changeStatus(order.id, e.target.value)}>
                {STATUSES.map((status) => <option value={status} key={status}>{status.replaceAll("_", " ")}</option>)}
              </select>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Orders;
