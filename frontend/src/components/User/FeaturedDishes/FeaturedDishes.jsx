import { API_BASE } from "../../../api";
import "./FeaturedDishes.css";

const FeaturedDishes = ({
  dishes,
  cartItems,
  onAddToCart,
  onDecreaseQuantity,
}) => {
  if (!dishes || dishes.length === 0) {
    return <p>No dishes available in this category.</p>;
  }

  // Get quantity for each dish
  const getQuantity = (dishId) => {
    const item = cartItems.find((i) => i.id === dishId);
    return item ? item.quantity : 0;
  };

  return (
    <section className="featured-dishes">
      <h2>Featured {dishes[0].category}</h2>

      <div className="dishes-grid">
        {dishes.map((dish) => {
          const imageUrl =
            dish.imageUrl && dish.imageUrl.startsWith("http")
              ? dish.imageUrl
              : dish.imageUrl
              ? `${API_BASE}${dish.imageUrl}`
              : "/images/placeholder.png";

          return (
            <div className="dish-card" key={dish.id}>
              <img
                src={imageUrl}
                alt={dish.name}
                onError={(e) => (e.target.src = "/images/placeholder.png")}
              />
              <div className="dish-info">
                <h3>{dish.name}</h3>
                <p>{dish.description}</p>
                <div className="dish-footer">
                  <span className="price">LKR {Number(dish.price).toFixed(2)}</span>
                  <div className="quantity-controls">
                    <button onClick={() => onDecreaseQuantity(dish.id)}>
                      -
                    </button>
                    <span>{getQuantity(dish.id)}</span>
                    <button onClick={() => onAddToCart(dish)}>+</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturedDishes;
