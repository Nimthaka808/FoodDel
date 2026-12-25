import "./FoodCategories.css";

const categories = [
  {
    name: "Meals",
    image: "/categories/meals.jpg",
  },
  {
    name: "Desserts",
    image: "/categories/desserts.jpg",
  },
  {
    name: "Drinks",
    image: "/categories/drinks.jpg",
  },
];

const FoodCategories = ({ selectedCategory, onCategoryChange }) => {
  return (
    <section className="categories-section">
      <h2 className="categories-title">Explore Our Menu Categories</h2>
      <p className="categories-subtitle">
        Discover meals, desserts, and refreshing drinks crafted to satisfy every
        craving.
      </p>

      <div className="categories-grid">
        {categories.map((cat) => (
          <div
            key={cat.name}
            className={`category-card ${
              selectedCategory === cat.name ? "active" : ""
            }`}
            onClick={() => onCategoryChange(cat.name)}
          >
            <img src={cat.image} alt={cat.name} />
            <div className="category-overlay">
              <span>{cat.name}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default FoodCategories;
