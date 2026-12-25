import { API_BASE } from "../../../api";
import "./CartPage.css";

const CartPage = ({
  cartItems,
  onQuantityChange,
  onRemoveItem,
  onClose,
  onProceedToCheckout, // added prop
}) => {
  const totalPrice = cartItems.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-overlay">
      <div className="cart-modal">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Your Cart</h2>

        {cartItems.length === 0 ? (
          <p>Your cart is empty.</p>
        ) : (
          <div className="cart-items">
            {cartItems.map((item) => (
              <div className="cart-item" key={item.id}>
                <img
                  src={
                    item.imageUrl && item.imageUrl.startsWith("http")
                      ? item.imageUrl
                      : item.imageUrl
                      ? `${API_BASE}${item.imageUrl}`
                      : "/images/placeholder.png"
                  }
                  alt={item.name}
                />
                <div className="cart-info">
                  <h4>{item.name}</h4>
                  <span>LKR {Number(item.price).toFixed(2)}</span>
                  <div className="quantity-controls">
                    <button
                      onClick={() =>
                        onQuantityChange(item.id, item.quantity - 1)
                      }
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() =>
                        onQuantityChange(item.id, item.quantity + 1)
                      }
                    >
                      +
                    </button>
                  </div>
                  <button
                    className="remove-btn"
                    onClick={() => onRemoveItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <h3>Total: LKR {totalPrice.toFixed(2)}</h3>
        <button
          className="checkout-btn"
          onClick={onProceedToCheckout} // make sure this is here
          disabled={cartItems.length === 0}
        >
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartPage;
