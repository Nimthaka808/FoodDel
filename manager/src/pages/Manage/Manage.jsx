import { useEffect, useState } from "react";
import "./Manage.css";
import { useNavigate } from "react-router-dom";
import { API_BASE, apiFetch, readError } from "../../api";

const Manage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadItems = async () => {
    try {
      setError("");
      const res = await apiFetch("/api/menu");
      if (!res.ok) throw new Error(await readError(res, "Could not load menu"));
      setItems(await res.json());
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadItems(); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    const res = await apiFetch(`/api/menu/${id}`, { method: "DELETE" });
    if (!res.ok) return alert(await readError(res, "Could not delete item"));
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  if (loading) return <div className="manage-container"><p>Loading menu...</p></div>;

  return (
    <div className="manage-container">
      <h2 className="manage-title">Manage Menu Items</h2>
      {error && <p>{error}</p>}
      {!error && items.length === 0 && <p>No menu items yet. Add your first item.</p>}
      {items.length > 0 && <table className="manage-table">
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price (LKR)</th><th>Actions</th></tr></thead>
        <tbody>{items.map((item) => {
          const src = item.imageUrl ? (item.imageUrl.startsWith("http") ? item.imageUrl : `${API_BASE}${item.imageUrl}`) : "/placeholder.png";
          return <tr key={item.id}><td><img src={src} className="manage-img" alt={item.name} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /></td><td>{item.name}</td><td>{item.category}</td><td>LKR {Number(item.price).toFixed(2)}</td><td className="manage-buttons"><button className="update-btn" onClick={() => navigate(`/update/${item.id}`)}>Update</button><button className="delete-btn" onClick={() => handleDelete(item.id)}>Delete</button></td></tr>;
        })}</tbody>
      </table>}
    </div>
  );
};

export default Manage;
