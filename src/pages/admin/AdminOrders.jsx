import { useEffect, useState } from "react";
import { getAllOrdersAdmin, setOrderStatusAdmin } from "../../utils/api.js";
import AdminNavbar from "../../components/AdminNavbar.jsx";
import "./AdminShared.css";
import "../Orders.css";

const STATUSES = ["Placed", "Shipped", "Delivered", "Cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  async function refresh() {
    try {
      setError("");
      setOrders(await getAllOrdersAdmin());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleStatusChange(order, status) {
    setUpdatingId(order.id);
    try {
      await setOrderStatusAdmin(order.id, status);
      await refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  }

  const totalRevenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div>
      <AdminNavbar />

      <section className="admin-page">
        <div className="admin-content wide">
          <div className="admin-page-header">
            <div>
              <h1>
                Manage <span className="rose">Orders.</span>
              </h1>
              <p>
                {orders.length} order{orders.length !== 1 ? "s" : ""} placed
                {" · "}₹{totalRevenue.toLocaleString("en-IN")} in revenue
              </p>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="admin-table-card">
            <div className="admin-table-scroll">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="admin-empty">
                        Loading orders...
                      </td>
                    </tr>
                  ) : orders.length > 0 ? (
                    orders.map((order) => (
                      <tr key={order.id}>
                        <td>#{order.id.toString().slice(-8).toUpperCase()}</td>
                        <td>
                          <span className="admin-cloth-name">{order.username}</span>
                          <br />
                          <span className="hint">{order.email}</span>
                        </td>
                        <td>
                          {order.items.length} item
                          {order.items.length !== 1 ? "s" : ""}
                        </td>
                        <td>₹{order.total.toLocaleString("en-IN")}</td>
                        <td>{order.paymentMethod}</td>
                        <td>{order.createdAt}</td>
                        <td>
                          <select
                            className="control admin-status-select"
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) => handleStatusChange(order, e.target.value)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="admin-empty">
                        <div className="admin-empty-icon">📦</div>
                        No orders placed yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <footer className="admin-footer">© 2026 WardrobeSync · Admin Panel</footer>
      </section>
    </div>
  );
}
