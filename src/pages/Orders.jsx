import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronDown, ChevronUp } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { getOrders } from "../utils/api.js";
import "./Shop.css";
import "./Orders.css";

const STATUS_CLASS = {
  Placed: "status-placed",
  Shipped: "status-shipped",
  Delivered: "status-delivered",
  Cancelled: "status-cancelled",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    let cancelled = false;

    getOrders()
      .then((data) => {
        if (!cancelled) setOrders(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <AppNavbar />

      <section className="shop-page">
        <div className="shop-content">
          <div className="page-heading">
            <div className="small-heading">ORDER HISTORY</div>
            <h1>
              My <span className="rose">Orders.</span>
            </h1>
            <p>Every order you've placed, newest first.</p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading your orders..." />
          ) : orders.length === 0 ? (
            <div className="empty-box">
              <div className="empty-icon">
                <Package size={30} />
              </div>
              <h2>No orders yet</h2>
              <p>Once you check out, your orders will show up here.</p>
              <Link to="/shop" className="btn btn-primary">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="order-list">
              {orders.map((order) => {
                const isOpen = openId === order.id;
                return (
                  <div className="order-card" key={order.id}>
                    <button
                      className="order-card-header"
                      onClick={() => setOpenId(isOpen ? null : order.id)}
                    >
                      <div>
                        <div className="order-id">
                          Order #{order.id.toString().slice(-8).toUpperCase()}
                        </div>
                        <div className="order-date">
                          {new Date(order.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}{" "}
                          · {order.items.length} item
                          {order.items.length !== 1 ? "s" : ""}
                        </div>
                      </div>

                      <div className="order-header-right">
                        <span
                          className={`order-status ${STATUS_CLASS[order.status] || ""}`}
                        >
                          {order.status}
                        </span>
                        <span className="order-total">
                          ₹{order.total.toLocaleString("en-IN")}
                        </span>
                        {isOpen ? (
                          <ChevronUp size={18} />
                        ) : (
                          <ChevronDown size={18} />
                        )}
                      </div>
                    </button>

                    {isOpen && (
                      <div className="order-card-body">
                        <div className="order-items">
                          {order.items.map((item, idx) => (
                            <div className="order-item-row" key={idx}>
                              <div className="order-item-image">
                                {item.image ? (
                                  <img src={item.image} alt={item.name} />
                                ) : (
                                  <Package size={18} />
                                )}
                              </div>
                              <div className="order-item-info">
                                <span>{item.name}</span>
                                <span className="muted">
                                  {item.size && `Size ${item.size} · `}
                                  Qty {item.quantity}
                                </span>
                              </div>
                              <div className="order-item-price">
                                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="order-meta">
                          <div>
                            <h4>Shipping Address</h4>
                            <p>
                              {order.shippingAddress.fullName}
                              <br />
                              {order.shippingAddress.addressLine}
                              <br />
                              {order.shippingAddress.city},{" "}
                              {order.shippingAddress.state}{" "}
                              {order.shippingAddress.zip}
                              <br />
                              {order.shippingAddress.phone}
                            </p>
                          </div>
                          <div>
                            <h4>Payment</h4>
                            <p>{order.paymentMethod}</p>
                            <div className="order-totals">
                              <div>
                                <span>Subtotal</span>
                                <span>
                                  ₹{order.subtotal.toLocaleString("en-IN")}
                                </span>
                              </div>
                              <div>
                                <span>Shipping</span>
                                <span>
                                  {order.shipping === 0
                                    ? "Free"
                                    : `₹${order.shipping}`}
                                </span>
                              </div>
                              <div className="order-totals-final">
                                <span>Total</span>
                                <span>
                                  ₹{order.total.toLocaleString("en-IN")}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
