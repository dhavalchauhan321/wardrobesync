import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, ArrowLeft, RotateCcw, BookmarkPlus } from "lucide-react";
import AppNavbar from "../components/AppNavbar.jsx";
import { getClothes, saveOutfit } from "../utils/api.js";
import { generateOutfit } from "../utils/outfitMatcher.js";
import "./OutfitGenerator.css";

const SLOT_LABELS = {
  dress: "Dress",
  top: "Top",
  bottom: "Bottom",
  shoes: "Shoes",
  accessory: "Accessory",
};

export default function OutfitGenerator() {
  const [description, setDescription] = useState("");
  const [occasion, setOccasion] = useState("");
  const [style, setStyle] = useState("");
  const [gender, setGender] = useState("");

  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [saved, setSaved] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  // ids from the last generated outfit, so "Try Another" avoids repeating it
  const lastIdsRef = useRef([]);

  async function generate({ differentFromLast = false } = {}) {
    setSaved(false);

    if (!description.trim()) {
      setMessage("Please describe the look you want.");
      setResult(null);
      return;
    }

    setGenerating(true);

    let clothes;

    try {
      clothes = await getClothes();
    } catch (err) {
      setMessage(err.message);
      setResult(null);
      setGenerating(false);
      return;
    }

    setGenerating(false);

    const { slots, hasAnyItem } = generateOutfit(clothes, {
      description,
      occasion,
      style,
      gender,
      avoidIds: differentFromLast ? lastIdsRef.current : [],
    });

    if (!hasAnyItem) {
      setMessage(
        "We couldn't find suitable items in your wardrobe. Please add more clothes first."
      );
      setResult(null);
      return;
    }

    lastIdsRef.current = Object.values(slots)
      .filter(Boolean)
      .map((item) => item.id);

    setMessage("");
    setResult(slots);
  }

  function handleSubmit(e) {
    e.preventDefault();
    generate();
  }

  async function handleSave() {
    if (saving) return;

    setSaving(true);

    // the API stores references to clothes rows, not copies
    const items = Object.entries(result)
      .filter(([, item]) => item)
      .map(([slot, item]) => ({ slot, clothesId: item.id }));

    try {
      await saveOutfit({ title: description.slice(0, 60), items });
      setSaved(true);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  // generate a different outfit from the same description
  function handleTryAnother() {
    generate({ differentFromLast: true });
  }

  return (
    <div>
      <AppNavbar />

      <section className="og-page">
        <div className="og-title">
          <div className="small-heading">AI-STYLE OUTFIT GENERATOR</div>
          <h1>
            Create Your <span className="rose">Perfect Look.</span>
          </h1>
          <p>
            Tell WardrobeSync what you want to wear. We&apos;ll look through
            your digital wardrobe and create a personalized outfit
            suggestion.
          </p>
        </div>

        <div className="og-box">
          {message && <div className="alert alert-warning">{message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="outfitgenerator-describe-the-look-you-want">Describe the look you want *</label>
              <textarea id="outfitgenerator-describe-the-look-you-want"
                className="control"
                placeholder="Example: I want a classy casual blue and white outfit for college. Something comfortable, stylish and minimal."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="og-form-row">
              <div className="field">
                <label htmlFor="outfitgenerator-occasion">Occasion</label>
                <select id="outfitgenerator-occasion"
                  className="control"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                >
                  <option value="">Any Occasion</option>
                  <option>Casual</option>
                  <option>College</option>
                  <option>Office</option>
                  <option>Party</option>
                  <option>Wedding</option>
                  <option>Formal</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="outfitgenerator-style">Style</label>
                <select id="outfitgenerator-style"
                  className="control"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option value="">Any Style</option>
                  <option>Casual</option>
                  <option>Minimal</option>
                  <option>Classic</option>
                  <option>Elegant</option>
                  <option>Formal</option>
                  <option>Trendy</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="outfitgenerator-outfit-for">Outfit For</label>
                <select id="outfitgenerator-outfit-for"
                  className="control"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select</option>
                  <option>Women</option>
                  <option>Men</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="og-generate-btn"
              disabled={generating}
            >
              <Sparkles size={17} />
              {generating ? "Creating..." : "Create My Outfit"}
            </button>
          </form>
        </div>

        {result && (
          <div className="og-result">
            <div className="result-heading">
              <h2>
                Your Outfit is <span className="rose">Ready!</span> ✨
              </h2>
              <p>We selected pieces from your wardrobe based on your description.</p>
            </div>

            <div className="og-result-grid">
              {Object.entries(result)
                .filter(([, item]) => item)
                .map(([slot, item]) => (
                  <div className="og-outfit-card" key={slot}>
                    <div className="og-outfit-image">
                      {item.image ? (
                        <img src={item.image} alt={item.clothingName} />
                      ) : null}
                    </div>
                    <div className="og-outfit-info">
                      <div className="category">{SLOT_LABELS[slot]}</div>
                      <h3>{item.clothingName}</h3>
                      {item.color && <span>{item.color}</span>}
                    </div>
                  </div>
                ))}
            </div>

            <div className="og-actions">
              <Link to="/dashboard" className="btn btn-outline">
                <ArrowLeft size={15} />
                Back to Dashboard
              </Link>

              <button className="btn btn-outline" onClick={handleTryAnother}>
                <RotateCcw size={15} />
                Try Another
              </button>

              <button
                className="btn btn-primary"
                onClick={handleSave}
                disabled={saved || saving}
              >
                <BookmarkPlus size={15} />
                {saved ? "Saved!" : saving ? "Saving..." : "Save Outfit"}
              </button>
            </div>

            {saved && (
              <p className="og-saved-note">
                Saved to your{" "}
                <Link to="/my-outfits">My Outfits</Link>{" "}
                collection.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
