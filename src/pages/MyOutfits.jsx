import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart, Sparkles } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { getOutfits, deleteOutfit, toggleFavourite } from "../utils/api.js";
import "./OutfitsShared.css";

export default function MyOutfits() {
  const [outfits, setOutfits] = useState([]);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      setError("");
      setOutfits(await getOutfits());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleDelete(id) {
    setConfirmDeleteId(null);

    try {
      await deleteOutfit(id);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleFav(id) {
    try {
      await toggleFavourite(id);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <AppNavbar />

      <section className="outfits-page">
        <div className="page">
          <Link to="/outfit-generator" className="back-btn">
            ← Back to Outfit Generator
          </Link>

          <div className="page-header">
            <h1>
              My <span className="rose">Outfits.</span>
            </h1>
            <p>Your personalized looks created from your wardrobe.</p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading your outfits..." />
          ) : outfits.length > 0 ? (
            <div className="outfits-grid">
              {outfits.map((outfit) => (
                <div className="outfit-card" key={outfit.id}>
                  <div className="outfit-image-strip">
                    {outfit.items.slice(0, 3).map((item, i) => (
                      <img key={i} src={item.image} alt={item.clothingName} />
                    ))}
                  </div>

                  <div className="outfit-info">
                    <div className="d-flex-between">
                      <div>
                        <h2 className="outfit-title">{outfit.title}</h2>
                        <div className="outfit-date">Your saved look</div>
                      </div>

                      <button
                        className={
                          outfit.isFavorite ? "fav-btn fav-active" : "fav-btn"
                        }
                        onClick={() => handleFav(outfit.id)}
                        aria-label="Toggle favourite"
                      >
                        <Heart
                          size={17}
                          fill={outfit.isFavorite ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <div className="outfit-items">
                      {outfit.items.map((item, i) => (
                        <span className="info-tag" key={i}>
                          {item.clothingName}
                        </span>
                      ))}
                    </div>

                    <div className="outfit-actions">
                      {confirmDeleteId === outfit.id ? (
                        <button
                          className="btn-outline confirm"
                          onClick={() => handleDelete(outfit.id)}
                          onBlur={() => setConfirmDeleteId(null)}
                          autoFocus
                        >
                          Confirm remove?
                        </button>
                      ) : (
                        <button
                          className="btn-outline"
                          onClick={() => setConfirmDeleteId(outfit.id)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-box">
              <Sparkles size={30} color="var(--rose)" />
              <h2>No Saved Outfits Yet</h2>
              <p>Create your first personalized outfit.</p>
              <Link to="/outfit-generator" className="btn btn-primary">
                Create My Outfit
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
