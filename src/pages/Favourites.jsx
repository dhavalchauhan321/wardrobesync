import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import Loading from "../components/Loading.jsx";
import { getFavouriteOutfits, removeFromFavourites } from "../utils/api.js";
import "./OutfitsShared.css";

export default function Favourites() {
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    try {
      setError("");
      setFavourites(await getFavouriteOutfits());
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

  async function handleRemove(id) {
    try {
      await removeFromFavourites(id);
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
          <Link to="/my-outfits" className="back-btn">
            ← Back to My Outfits
          </Link>

          <div className="page-header">
            <h1>
              My <span className="rose">Favourites.</span> ♡
            </h1>
            <p>Your favourite looks, all in one place.</p>
          </div>

          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <Loading label="Loading favourites..." />
          ) : favourites.length > 0 ? (
            <div className="outfits-grid">
              {favourites.map((outfit) => (
                <div className="outfit-card" key={outfit.id}>
                  <div className="outfit-image-strip">
                    {outfit.items.slice(0, 3).map((item, i) => (
                      <img key={i} src={item.image} alt={item.clothingName} />
                    ))}
                  </div>

                  <div className="outfit-info">
                    <span className="favourite-label">♥ FAVOURITE LOOK</span>
                    <h2 className="outfit-title">{outfit.title}</h2>

                    <div className="outfit-items">
                      {outfit.items.map((item, i) => (
                        <span className="info-tag" key={i}>
                          {item.clothingName}
                        </span>
                      ))}
                    </div>

                    <div className="outfit-actions">
                      <button
                        className="btn-outline"
                        onClick={() => handleRemove(outfit.id)}
                      >
                        ♡ Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-box">
              <Heart size={34} color="var(--rose)" />
              <h2>No Favourite Outfits Yet</h2>
              <p>When you find a look you love, save it as a favourite.</p>
              <Link to="/my-outfits" className="btn btn-primary">
                View My Outfits
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
