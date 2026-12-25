import { useEffect, useState } from "react";
import "./../Add/Add.css";
import { useNavigate, useParams } from "react-router-dom";
import { API_BASE, apiFetch, readError } from "../../api";

const Update = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [itemData, setItemData] = useState({ name:"", description:"", price:"", category:"Meals", image:null, imagePreview:null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const res = await apiFetch(`/api/menu/${id}`);
      if (!res.ok) { alert(await readError(res, "Menu item not found")); navigate("/manage"); return; }
      const item = await res.json();
      setItemData({ name:item.name || "", description:item.description || "", price:item.price ?? "", category:item.category || "Meals", image:null, imagePreview:item.imageUrl ? (item.imageUrl.startsWith("http") ? item.imageUrl : `${API_BASE}${item.imageUrl}`) : null });
      setLoading(false);
    };
    load();
  }, [id, navigate]);

  const handleChange = (e) => setItemData({ ...itemData, [e.target.name]: e.target.value });
  const handleImageUpload = (e) => {
    const file = e.target.files?.[0] || null;
    setItemData({ ...itemData, image:file, imagePreview:file ? URL.createObjectURL(file) : itemData.imagePreview });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", itemData.name); formData.append("description", itemData.description); formData.append("price", itemData.price); formData.append("category", itemData.category);
    if (itemData.image) formData.append("image", itemData.image);
    const res = await apiFetch(`/api/menu/${id}`, { method:"PUT", body:formData });
    if (!res.ok) return alert(await readError(res, "Could not update item"));
    alert("Menu item updated successfully.");
    navigate("/manage");
  };

  if (loading) return <div className="additem-container"><p>Loading item...</p></div>;
  return <div className="additem-container"><h2 className="additem-title">Update Menu Item</h2><form className="additem-form" onSubmit={handleSubmit}>
    <div className="form-group"><label>Upload Image</label>{itemData.imagePreview && <img src={itemData.imagePreview} alt="preview" style={{width:90,height:90,objectFit:"cover",borderRadius:8,marginBottom:8}} />}<input type="file" accept="image/*" onChange={handleImageUpload} /></div>
    <div className="form-group"><label>Item Name</label><input type="text" name="name" value={itemData.name} onChange={handleChange} required /></div>
    <div className="form-group"><label>Description</label><textarea name="description" value={itemData.description} onChange={handleChange} rows="3" required /></div>
    <div className="form-group"><label>Price (LKR)</label><input type="number" min="0" step="0.01" name="price" value={itemData.price} onChange={handleChange} required /></div>
    <div className="form-group"><label>Category Type</label><select name="category" value={itemData.category} onChange={handleChange}><option value="Meals">Meals</option><option value="Desserts">Desserts</option><option value="Drinks">Drinks</option></select></div>
    <button type="submit" className="additem-btn">Save Changes</button>
  </form></div>;
};

export default Update;
