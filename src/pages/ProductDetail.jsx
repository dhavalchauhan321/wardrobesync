import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ShoppingBag, Package, ArrowLeft } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProduct } from "../utils/api.js";
import { MAX_QUANTITY_PER_LINE } from "../utils/constants.js";
import "./Shop.css";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    getProduct(id)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setSize(data.sizes?.[0] || "");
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
  }, [id]);

  async function handleAddToCart() {
    if (!product || adding) return;
    setAdding(true);
    setError("");

    try {
      await addItem(product.id, quantity, size);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleBuyNow() {
    if (!product || adding) return;
    setAdding(true);
    setError("");

    try {
      await addItem(product.id, quantity, size);
      navigate("/cart");
    } catch (err) {
      setError(err.message);
      setAdding(false);
    }
  }

  if (loading) {
    return (
      <div>
        <AppNavbar />
        <section className="shop-page">
          <Loading label="Loading product..." />
        </section>
      </div>
    );
  }

  if (error && !product) {
    return (
      <div>
        <AppNavbar />
        <section className="shop-page">
          <div className="shop-content">
            <div className="alert alert-danger">{error}</div>
            <Link to="/shop" className="back-button">
              ← Back to Shop
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <AppNavbar />

      <section className="shop-page">
        <div className="shop-content pd-content">
          <Link to="/shop" className="pd-back">
            <ArrowLeft size={15} /> Back to Shop
          </Link>

          {error && <div className="alert alert-danger">{error}</div>}

          <div className="pd-layout">
            <div className="pd-image">
              {product.image ? (
                <img src={product.image} alt={product.name} />
              ) : (
                <div className="product-image-placeholder">
                  <Package size={48} />
                </div>
              )}
            </div>

            <div className="pd-details">
              <div className="product-info">
                <span className="info-tag">{product.category}</span>
                <span className="info-tag">{product.gender}</span>
                {product.color && (
                  <span className="info-tag">{product.color}</span>
                )}
              </div>

              <h1>{product.name}</h1>

              <div className="pd-price">
                ₹{product.price.toLocaleString("en-IN")}
              </div>

              <p className="pd-description">
                {product.description || "No description provided."}
              </p>

              <div className="pd-stock">
                {product.stock > 0 ? (
                  <span className="alert alert-success pd-inline-alert">
                    In stock — {product.stock} available
                  </span>
                ) : (
                  <span className="alert alert-danger pd-inline-alert">
                    Out of stock
                  </span>
                )}
              </div>

              {product.sizes?.length > 0 && (
                <div className="field">
                  <label>Size</label>
                  <div className="pd-size-options">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        type="button"
                        className={`pd-size-btn ${size === s ? "active" : ""}`}
                        onClick={() => setSize(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="field">
                <label>Quantity</label>
                <div className="pd-qty-control">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    disabled={
                      quantity >= Math.min(MAX_QUANTITY_PER_LINE, product.stock)
                    }
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(q + 1, MAX_QUANTITY_PER_LINE, product.stock)
                      )
                    }
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="pd-actions">
                <button
                  className="btn btn-outline"
                  onClick={handleAddToCart}
                  disabled={adding || product.stock <= 0}
                >
                  <ShoppingBag size={16} />
                  {added ? "Added to Cart" : "Add to Cart"}
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleBuyNow}
                  disabled={adding || product.stock <= 0}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
