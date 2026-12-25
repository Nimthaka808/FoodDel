import { useState } from "react";
import "./Add.css";
import { apiFetch, readError } from "../../api";

const Add = () => {
  const [itemData, setItemData] = useState({ name: "", description: "", price: "", category: "Meals", image: null });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setItemData({ ...itemData, [e.target.name]: e.target.value });
  const handleImageUpload = (e) => setItemData({ ...itemData, image: e.target.files?.[0] || null });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", itemData.name);
      formData.append("description", itemData.description);
      formData.append("price", itemData.price);
      formData.append("category", itemData.category);
      if (itemData.image) formData.append("image", itemData.image);

      const res = await apiFetch("/api/menu", { method: "POST", body: formData });
      if (!res.ok) throw new Error(await readError(res, "Error adding item"));
      alert("Menu item added successfully.");
      setItemData({ name: "", description: "", price: "", category: "Meals", image: null });
      e.target.reset();
    } catch (err) {
      alert(err.message || "Error adding item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="additem-container">
      <h2 className="additem-title">Add New Menu Item</h2>
      <form className="additem-form" onSubmit={handleSubmit}>
        <div className="form-group"><label>Upload Image</label>{itemData.image && <img src={URL.createObjectURL(itemData.image)} alt="preview" style={{ width:90,height:90,objectFit:"cover",borderRadius:10,marginBottom:8 }} />}<input type="file" accept="image/*" onChange={handleImageUpload} /></div>
        <div className="form-group"><label>Item Name</label><input type="text" name="name" value={itemData.name} onChange={handleChange} placeholder="Enter item name" required /></div>
        <div className="form-group"><label>Description</label><textarea name="description" value={itemData.description} onChange={handleChange} placeholder="Enter item description" rows="3" required /></div>
        <div className="form-group"><label>Price (LKR)</label><input type="number" min="0" step="0.01" name="price" value={itemData.price} onChange={handleChange} placeholder="Enter price" required /></div>
        <div className="form-group"><label>Category Type</label><select name="category" value={itemData.category} onChange={handleChange}><option value="Meals">Meals</option><option value="Desserts">Desserts</option><option value="Drinks">Drinks</option></select></div>
        <button type="submit" className="additem-btn" disabled={saving}>{saving ? "Saving..." : "Add Item"}</button>
      </form>
    </div>
  );
};

export default Add;
