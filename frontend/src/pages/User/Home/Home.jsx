import { API_BASE } from "../../../api";
import { useState, useEffect } from "react";
import Header from "../../../components/User/Header/Header";
import FoodCategories from "../../../components/User/FoodCategories/FoodCategories";
import FeaturedDishes from "../../../components/User/FeaturedDishes/FeaturedDishes";
import Footer from "../../../components/User/Footer/Footer";

const Home = ({ cartItems, onAddToCart, onDecreaseQuantity }) => {
  const [menuItems, setMenuItems] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("Meals");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/menu`);
        if (!res.ok) throw new Error("Failed to fetch menu items");
        const data = await res.json();
        setMenuItems(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenuItems();
  }, []);

  const filteredItems = menuItems.filter(
    (item) => item.category === selectedCategory
  );

  if (loading) {
    return (
      <p style={{ textAlign: "center", marginTop: "50px" }}>
        Loading menu items...
      </p>
    );
  }

  return (
    <>
      <Header />
      <FoodCategories
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />
      <FeaturedDishes
        dishes={filteredItems}
        cartItems={cartItems}
        onAddToCart={onAddToCart}
        onDecreaseQuantity={onDecreaseQuantity}
      />
      <Footer />
    </>
  );
};

export default Home;
