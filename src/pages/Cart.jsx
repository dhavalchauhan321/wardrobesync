import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ShoppingBag, Package } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { useCart } from "../context/CartContext.jsx";
import { MAX_QUANTITY_PER_LINE } from "../utils/constants.js";
import "./Shop.css";
import "./Cart.css";

export default function Cart() {
  const { cart, loading, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busyKey, setBusyKey] = useState(null);

  function lineKey(item) {
    return `${item.productId}:${item.size}`;
  }

  async function handleQtyChange(item, quantity) {
    if (quantity < 1) return;
    setBusyKey(lineKey(item));
    setError("");

    try {
      await updateItem(item.productId, quantity, item.size);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleRemove(item) {
    setBusyKey(lineKey(item));
    setError("");

    try {
      await removeItem(item.productId, item.size);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey(null);
    }
  }

  return (
    <div>
      <AppNavbar />

      <section className="shop-page">
        <div className="shop-content">
          <div className="page-heading">
            <div className="small-heading">YOUR BAG</div>
            <h1>
              Shopping <span className="rose">Cart.</span>
            </h1>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading your cart..." />
          ) : cart.items.length === 0 ? (
            <div className="empty-box">
              <div className="empty-icon">
                <ShoppingBag size={30} />
              </div>
              <h2>Your cart is empty</h2>
              <p>Browse the shop and add something you like.</p>
              <Link to="/shop" className="btn btn-primary">
                Go to Shop
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-lines">
                {cart.items.map((item) => (
                  <div className="cart-line" key={lineKey(item)}>
                    <div className="cart-line-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <Package size={24} />
                      )}
                    </div>

                    <div className="cart-line-info">
                      <h3>{item.name}</h3>
                      {item.size && (
                        <span className="info-tag">Size: {item.size}</span>
                      )}
                      <div className="cart-line-price">
                        ₹{item.price.toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div className="cart-line-qty">
                      <button
                        disabled={busyKey === lineKey(item)}
                        onClick={() => handleQtyChange(item, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        disabled={
                          busyKey === lineKey(item) ||
                          item.quantity >= Math.min(item.stock, MAX_QUANTITY_PER_LINE)
                        }
                        onClick={() => handleQtyChange(item, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="cart-line-total">
                      ₹{item.lineTotal.toLocaleString("en-IN")}
                    </div>

                    <button
                      className="cart-line-remove"
                      onClick={() => handleRemove(item)}
                      disabled={busyKey === lineKey(item)}
                      title="Remove"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="cart-summary card-surface">
                <h3>Order Summary</h3>
                <div className="cart-summary-row">
                  <span>Subtotal</span>
                  <span>₹{cart.subtotal.toLocaleString("en-IN")}</span>
                </div>
                <div className="cart-summary-row muted">
                  <span>Shipping</span>
                  <span>
                    {cart.shipping === 0
                      ? "Free"
                      : `₹${cart.shipping.toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="cart-summary-row total">
                  <span>Total</span>
                  <span>₹{cart.total.toLocaleString("en-IN")}</span>
                </div>
                <button
                  className="btn btn-primary btn-full"
                  onClick={() => navigate("/checkout")}
                >
                  Proceed to Checkout
                </button>
                <Link to="/shop" className="cart-continue">
                  ← Continue Shopping
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
