import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Search, Package } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { useCart } from "../context/CartContext.jsx";
import { getProducts } from "../utils/api.js";
import "./Shop.css";

const CATEGORIES = ["Top", "Bottom", "Dress", "Shoes", "Accessory"];
const GENDERS = ["Women", "Men", "Unisex"];

export default function Shop() {
  const { addItem } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [gender, setGender] = useState("");
  const [sort, setSort] = useState("");

  const [addedId, setAddedId] = useState(null);

  async function refresh() {
    setLoading(true);
    try {
      setError("");
      setProducts(await getProducts({ search, category, gender, sort }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, gender, sort]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    refresh();
  }

  async function handleQuickAdd(product) {
    try {
      await addItem(product.id, 1, product.sizes?.[0] || "");
      setAddedId(product.id);
      setTimeout(() => setAddedId(null), 1200);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AppNavbar />

      <section className="shop-page">
        <div className="shop-content">
          <div className="page-heading">
            <div className="small-heading">THE STORE</div>
            <h1>
              Shop the <span className="rose">Collection.</span>
            </h1>
            <p>
              Real pieces to add to your wardrobe — filter by category,
              gender, or search for something specific.
            </p>
          </div>

          <div className="shop-toolbar">
            <form className="shop-search" onSubmit={handleSearchSubmit}>
              <Search size={16} />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-outline">
                Search
              </button>
            </form>

            <div className="shop-filters">
              <select
                className="control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">All categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className="control"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">All genders</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>

              <select
                className="control"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="">Newest first</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading products..." />
          ) : products.length > 0 ? (
            <div className="product-grid">
              {products.map((product) => (
                <div className="product-card" key={product.id}>
                  <Link to={`/shop/${product.id}`} className="product-image">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <div className="product-image-placeholder">
                        <Package size={32} />
                      </div>
                    )}
                    {product.stock <= 0 && (
                      <span className="out-of-stock-badge">Out of stock</span>
                    )}
                  </Link>

                  <div className="product-details">
                    <Link to={`/shop/${product.id}`} className="product-name-link">
                      <h3>{product.name}</h3>
                    </Link>
                    <div className="product-info">
                      <span className="info-tag">{product.category}</span>
                      {product.color && (
                        <span className="info-tag">{product.color}</span>
                      )}
                    </div>
                    <div className="product-price-row">
                      <span className="product-price">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <button
                        className={`quick-add-btn ${addedId === product.id ? "added" : ""}`}
                        onClick={() => handleQuickAdd(product)}
                        disabled={product.stock <= 0}
                      >
                        <ShoppingBag size={14} />
                        {addedId === product.id ? "Added" : "Add"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-box">
              <div className="empty-icon">
                <Package size={30} />
              </div>
              <h2>No products found</h2>
              <p>Try a different search term or clear your filters.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
