import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Package } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { placeOrder } from "../utils/api.js";
import "./Shop.css";
import "./Cart.css";
import "./Checkout.css";

const EMPTY_ADDRESS = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  zip: "",
};

export default function Checkout() {
  const { session } = useAuth();
  const { cart, refresh } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    ...EMPTY_ADDRESS,
    fullName: session?.username || "",
  });
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  // if someone lands here with an empty cart (and hasn't just placed
  // an order), send them back to the shop instead of a blank form
  useEffect(() => {
    if (!placedOrder && cart.items.length === 0) {
      navigate("/shop", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart.items.length, placedOrder]);

  // shipping and total come from the server, so what is shown here
  // is exactly what will be saved on the order
  const { shipping, total } = cart;

  async function handleSubmit(e) {
    e.preventDefault();
    if (placing) return;

    setPlacing(true);
    setError("");

    try {
      const order = await placeOrder({ shippingAddress: address, paymentMethod });
      setPlacedOrder(order);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setPlacing(false);
    }
  }

  if (placedOrder) {
    return (
      <div>
        <AppNavbar />
        <section className="shop-page">
          <div className="shop-content">
            <div className="order-success card-surface">
              <div className="order-success-icon">
                <CheckCircle2 size={40} />
              </div>
              <h1>
                Order <span className="rose">Placed!</span>
              </h1>
              <p>
                Thanks, {address.fullName.split(" ")[0]} — order{" "}
                <strong>#{placedOrder.id.toString().slice(-8).toUpperCase()}</strong>{" "}
                has been recorded. This is a mock checkout, so no real
                payment was taken.
              </p>
              <div className="order-success-total">
                Total: ₹{placedOrder.total.toLocaleString("en-IN")}
              </div>
              <div className="order-success-actions">
                <Link to="/orders" className="btn btn-primary">
                  View My Orders
                </Link>
                <Link to="/shop" className="btn btn-outline">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <AppNavbar />

      <section className="shop-page">
        <div className="shop-content">
          <div className="page-heading">
            <div className="small-heading">ALMOST THERE</div>
            <h1>
              Secure <span className="rose">Checkout.</span>
            </h1>
            <p>
              This is a mock checkout — no real payment is processed. Placing
              an order creates a record you can track under My Orders.
            </p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="cart-layout">
            <form className="checkout-form card-surface" onSubmit={handleSubmit}>
              <h3>Shipping Address</h3>

              <div className="field">
                <label htmlFor="checkout-full-name">Full Name</label>
                <input id="checkout-full-name"
                  className="control"
                  autoComplete="name"
                  maxLength={100}
                  value={address.fullName}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, fullName: e.target.value }))
                  }
                  required
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="checkout-phone">Phone</label>
                  <input id="checkout-phone"
                    className="control"
                    type="tel"
                    autoComplete="tel"
                    maxLength={20}
                    value={address.phone}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, phone: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="checkout-zip-postal-code">ZIP / Postal Code</label>
                  <input id="checkout-zip-postal-code"
                    className="control"
                    autoComplete="postal-code"
                    maxLength={10}
                    value={address.zip}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, zip: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="checkout-address">Address</label>
                <input id="checkout-address"
                  className="control"
                  value={address.addressLine}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, addressLine: e.target.value }))
                  }
                  placeholder="Street address, apartment, etc."
                  required
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="checkout-city">City</label>
                  <input id="checkout-city"
                    className="control"
                    value={address.city}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, city: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="checkout-state">State</label>
                  <input id="checkout-state"
                    className="control"
                    value={address.state}
                    onChange={(e) =>
                      setAddress((a) => ({ ...a, state: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              <h3>Payment Method</h3>

              <div className="payment-options">
                {["Cash on Delivery", "Card (mock)", "UPI (mock)"].map((method) => (
                  <label
                    key={method}
                    className={`payment-option ${
                      paymentMethod === method ? "active" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === method}
                      onChange={() => setPaymentMethod(method)}
                    />
                    {method}
                  </label>
                ))}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-full"
                disabled={placing || cart.items.length === 0}
              >
                {placing ? "Placing Order..." : `Place Order — ₹${total.toLocaleString("en-IN")}`}
              </button>
            </form>

            <div className="cart-summary card-surface">
              <h3>Order Summary</h3>

              <div className="checkout-items">
                {cart.items.map((item) => (
                  <div className="checkout-item" key={`${item.productId}:${item.size}`}>
                    <div className="checkout-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <Package size={18} />
                      )}
                    </div>
                    <div className="checkout-item-info">
                      <span>{item.name}</span>
                      {item.size && <span className="muted">Size {item.size}</span>}
                      <span className="muted">Qty {item.quantity}</span>
                    </div>
                    <div className="checkout-item-price">
                      ₹{item.lineTotal.toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span>₹{cart.subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="cart-summary-row muted">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : `₹${shipping}`}</span>
              </div>
              <div className="cart-summary-row total">
                <span>Total</span>
                <span>₹{total.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
