import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Heart, Star, Gem, ChevronDown, Mail } from "lucide-react";
import PublicNavbar from "../components/PublicNavbar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import "./Home.css";

const SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1610652492500-ded49ceeb378?w=1000",
    alt: "Woman styled in a coordinated casual outfit",
  },
  {
    src: "https://images.unsplash.com/photo-1611312449412-6cefac5dc3e4?w=1000",
    alt: "Neatly arranged clothes hanging on a rail",
  },
  {
    src: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=1000",
    alt: "Model wearing a stylish dress outdoors",
  },
  {
    src: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000",
    alt: "Fashion flat lay of clothing and accessories",
  },
  {
    src: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000",
    alt: "Shoppers browsing a clothing boutique",
  },
  {
    src: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=1000",
    alt: "Model posing in a layered street-style look",
  },
];

const FEATURES = [
  {
    icon: <Sparkles size={22} />,
    title: "AI Outfit Suggestions",
    text: "Tell us what kind of look you want and receive personalized outfit ideas.",
  },
  {
    icon: <Heart size={22} />,
    title: "Personal Wardrobe",
    text: "Add your clothes and keep your complete wardrobe organized digitally.",
  },
  {
    icon: <Star size={22} />,
    title: "Save Your Favorite",
    text: "Keep your favorite outfit combinations available whenever you need them.",
  },
  {
    icon: <Gem size={22} />,
    title: "Style Inspiration",
    text: "Explore different looks and discover new ideas for your personal style.",
  },
];

const INSPIRATION = [
  { img: SLIDES[0].src, label: "Casual Everyday" },
  { img: SLIDES[1].src, label: "Office Formal" },
  { img: SLIDES[5].src, label: "Evening Party" },
  { img: SLIDES[4].src, label: "Weekend Shopping" },
];

const FAQS = [
  {
    q: "What is WardrobeSync?",
    a: "WardrobeSync is a digital wardrobe and smart outfit generator that helps users create stylish outfit combinations.",
  },
  {
    q: "How does the outfit generator work?",
    a: "You describe the occasion, style, colors and type of outfit you want. WardrobeSync then provides an outfit suggestion.",
  },
  {
    q: "Can I add my own clothes?",
    a: "Yes. After logging in, you can add your clothing items to your personal digital wardrobe.",
  },
  {
    q: "Can WardrobeSync create a complete outfit?",
    a: "Yes. The outfit generator can provide a complete look including clothing, footwear and accessories.",
  },
];

export default function Home() {
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  const [slide, setSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const [contactSent, setContactSent] = useState(false);

  // Guests get gated to the login page the moment they interact with
  // the landing page. Logged-in visitors (and anyone still on the
  // /api/auth/me check) interact with the page normally, and links
  // that already lead to an auth page are left alone so Login/Register
  // still work.
  function handleGuestGate(e) {
    if (loading || session) return;

    const link = e.target.closest("a");
    if (link) {
      const href = link.getAttribute("href") || "";
      if (
        href.startsWith("/login") ||
        href.startsWith("/register") ||
        href.startsWith("/admin")
      ) {
        return;
      }
    }

    e.preventDefault();
    navigate("/login");
  }

  useEffect(() => {
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % SLIDES.length);
    }, 3500);
    return () => clearInterval(id);
  }, []);

  function handleContactSubmit(e) {
    e.preventDefault();
    setContactSent(true);
    e.target.reset();
  }

  return (
    <div onClick={handleGuestGate}>
      <PublicNavbar />

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="small-heading">SMART OUTFIT GENERATOR</div>
          <h1 className="hero-title">
            Your Style.
            <br />
            Your Wardrobe.
            <br />
            <span className="rose">Your Outfit.</span>
          </h1>
          <p className="hero-text">
            Discover stylish outfit combinations from your wardrobe.
            Choose your occasion, explore your style and create the
            perfect look for every day.
          </p>
          <div className="hero-buttons">
            <Link to="/login" className="btn btn-primary">
              Generate Outfit &nbsp;→
            </Link>
            <a href="#inspiration" className="btn btn-outline">
              Explore Gallery
            </a>
          </div>
        </div>

        <div className="hero-slider">
          {SLIDES.map((item, i) => (
            <img
              key={item.src}
              src={item.src}
              className={i === slide ? "hero-slide active" : "hero-slide"}
              alt={item.alt}
              // only the visible slide needs to be announced to screen readers
              aria-hidden={i === slide ? undefined : true}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
          <div className="style-label">
            <small>WARDROBESYNC</small>
            <h4>STYLE YOUR WAY</h4>
          </div>
          <div className="slider-dots" role="group" aria-label="Choose slide">
            {SLIDES.map((item, i) => (
              <button
                type="button"
                key={item.src}
                className={i === slide ? "dot active" : "dot"}
                onClick={() => setSlide(i)}
                aria-label={`Show slide ${i + 1} of ${SLIDES.length}`}
                aria-current={i === slide ? "true" : undefined}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="section" id="features">
        <div className="section-heading">
          <div className="small-heading">WHY WARDROBESYNC?</div>
          <h2>Style Made Personal.</h2>
          <p>
            Your wardrobe becomes smarter when you tell us what you
            want. Discover combinations made around your style and
            occasion.
          </p>
        </div>

        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div className="feature-card" key={f.title}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INSPIRATION */}
      <section className="section section-alt" id="inspiration">
        <div className="section-heading">
          <div className="small-heading">EXPLORE YOUR STYLE</div>
          <h2>Outfit Inspiration.</h2>
        </div>

        <div className="inspiration-grid">
          {INSPIRATION.map((item) => (
            <div className="inspiration-card" key={item.label}>
              <img src={item.img} alt={item.label} />
              <div className="inspiration-overlay">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section">
        <div className="about-box">
          <div className="small-heading">ABOUT WARDROBESYNC</div>
          <h2>
            Designed for people who love <span className="rose">getting dressed.</span>
          </h2>
          <p>
            WardrobeSync started as a simple idea: your closet already
            has everything you need to look great, you just need help
            putting it together. Catalogue what you own, describe the
            mood you're going for, and let WardrobeSync do the
            matching.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section" id="faq">
        <div className="section-heading">
          <div className="small-heading">NEED TO KNOW?</div>
          <h2>Frequently Asked Questions.</h2>
        </div>

        <div className="faq-list">
          {FAQS.map((item, i) => (
            <div className="faq-item" key={item.q}>
              <button
                className="faq-question"
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
              >
                {item.q}
                <ChevronDown
                  size={18}
                  className={openFaq === i ? "faq-chevron open" : "faq-chevron"}
                />
              </button>
              {openFaq === i && <div className="faq-answer">{item.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-box">
          <h2>
            Ready to meet your <span className="rose">next favorite outfit?</span>
          </h2>
          <Link to="/register" className="btn btn-rose">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="section" id="contact">
        <div className="section-heading">
          <div className="small-heading">GET IN TOUCH</div>
          <h2>Questions? Send us a message.</h2>
        </div>

        <div className="contact-box">
          {contactSent ? (
            <div className="alert alert-success">
              Thanks — your message has been noted. We'll get back to you soon.
            </div>
          ) : (
            <form onSubmit={handleContactSubmit}>
              <div className="contact-row">
                <input className="control" placeholder="Your name" required />
                <input
                  className="control"
                  type="email"
                  placeholder="Your email"
                  required
                />
              </div>
              <textarea
                className="control"
                placeholder="Your message"
                required
              />
              <button type="submit" className="btn btn-primary contact-btn">
                <Mail size={16} />
                Send Message
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="home-footer">
        <div className="container">
          <p>
            © 2026 WardrobeSync. All rights reserved. ·{" "}
            <Link to="/admin/login" className="admin-footer-link">
              Admin Panel
            </Link>
          </p>
        </div>
      </footer>
    </div>
  );
}
