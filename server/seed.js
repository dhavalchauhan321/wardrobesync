/*
  Creates the demo accounts and starter data.
  Run once, after MongoDB is running:

    npm run seed

  Safe to re-run: it skips anything that already exists rather
  than duplicating it.
*/

import bcrypt from "bcryptjs";
import { connectDb, disconnectDb } from "./db.js";
import User from "./models/User.js";
import Admin from "./models/Admin.js";
import Clothes from "./models/Clothes.js";
import Gallery from "./models/Gallery.js";
import Product from "./models/Product.js";

const DEMO_USER = {
  username: "demo",
  email: "demo@wardrobesync.test",
  password: "demo123",
};

const DEMO_ADMIN = {
  username: "admin",
  password: "admin123",
};

const DEMO_CLOTHES = [
  {
    clothingName: "White Cotton Shirt",
    category: "Top",
    color: "White",
    gender: "Women",
    size: "M",
    season: "Summer",
    occasion: "Office",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500",
  },
  {
    clothingName: "Navy Blue Jeans",
    category: "Bottom",
    color: "Blue",
    gender: "Unisex",
    size: "M",
    season: "All Season",
    occasion: "Casual",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500",
  },
  {
    clothingName: "White Sneakers",
    category: "Shoes",
    color: "White",
    gender: "Unisex",
    size: "8",
    season: "All Season",
    occasion: "Casual",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
  },
  {
    clothingName: "Black Leather Watch",
    category: "Accessory",
    color: "Black",
    gender: "Unisex",
    size: "One Size",
    season: "All Season",
    occasion: "Formal",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500",
  },
  {
    clothingName: "Rose Summer Dress",
    category: "Dress",
    color: "Pink",
    gender: "Women",
    size: "S",
    season: "Summer",
    occasion: "Party",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
  },
  {
    clothingName: "Charcoal Wool Blazer",
    category: "Top",
    color: "Grey",
    gender: "Men",
    size: "L",
    season: "Winter",
    occasion: "Formal",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500",
  },
];

const DEMO_GALLERY = [
  {
    imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600",
    description: "Office formal inspiration",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600",
    description: "Evening party look",
  },
  {
    imageUrl: "https://images.unsplash.com/photo-1583744946564-b52ac1c389c8?w=600",
    description: "Casual weekend outfit",
  },
];

// Uploaded product photos live in server/uploads/ and are served by
// server.js at /uploads/<file>. UPLOAD_BASE points at this API server
// itself (not the Vite dev server), matching what the admin upload
// endpoint returns — update it if the API runs somewhere other than
// localhost in your setup.
const UPLOAD_BASE = `http://localhost:${process.env.PORT || 4000}`;

const DEMO_PRODUCTS = [
  {
    name: "Cream Wide-Leg Culottes",
    description: "Elastic-waist wide-leg culottes in soft cream — easy, breathable, everyday wear.",
    category: "Bottom",
    gender: "Women",
    price: 1799,
    sizes: ["S", "M", "L", "XL"],
    color: "Cream",
    image: `${UPLOAD_BASE}/uploads/cream-wide-leg-culottes.jpg`,
    stock: 20,
  },
  {
    name: "Green Ribbed Knit Polo",
    description: "Pinstripe-ribbed knit polo with contrast collar and cuffs.",
    category: "Top",
    gender: "Men",
    price: 2299,
    sizes: ["S", "M", "L", "XL"],
    color: "Green",
    image: `${UPLOAD_BASE}/uploads/green-ribbed-polo.jpg`,
    stock: 18,
  },
  {
    name: "Taupe Tailored Trousers",
    description: "Pleated, tailored trousers in taupe with a clean straight leg — office-ready.",
    category: "Bottom",
    gender: "Women",
    price: 2499,
    sizes: ["S", "M", "L", "XL"],
    color: "Taupe",
    image: `${UPLOAD_BASE}/uploads/taupe-tailored-trousers.jpg`,
    stock: 22,
  },
  {
    name: "Sage Kurta & Nehru Jacket Set",
    description: "Sage green kurta paired with a charcoal Nehru jacket for festive and formal occasions.",
    category: "Top",
    gender: "Men",
    price: 3299,
    sizes: ["M", "L", "XL"],
    color: "Sage",
    image: `${UPLOAD_BASE}/uploads/green-kurta-nehru-set.jpg`,
    stock: 10,
  },
  {
    name: "Sage Drawstring Trousers",
    description: "Relaxed drawstring trousers in sage with a tapered leg — pairs easily with the kurta set.",
    category: "Bottom",
    gender: "Men",
    price: 1699,
    sizes: ["S", "M", "L", "XL"],
    color: "Sage",
    image: `${UPLOAD_BASE}/uploads/sage-drawstring-trousers.jpg`,
    stock: 25,
  },
  {
    name: "Beige Check Flannel Shirt",
    description: "Soft flannel shirt in a beige and blue check, button-down collar.",
    category: "Top",
    gender: "Men",
    price: 1999,
    sizes: ["S", "M", "L", "XL"],
    color: "Beige",
    image: `${UPLOAD_BASE}/uploads/plaid-flannel-shirt.jpg`,
    stock: 20,
  },
  {
    name: "Washed Grey Wide-Leg Jeans",
    description: "Relaxed, wide-leg denim in a washed grey finish.",
    category: "Bottom",
    gender: "Men",
    price: 2799,
    sizes: ["30", "32", "34", "36"],
    color: "Grey",
    image: `${UPLOAD_BASE}/uploads/washed-grey-wide-jeans.jpg`,
    stock: 16,
  },
  {
    name: "Leather Watch & Aviator Set",
    description: "Cream-dial chronograph watch with a tan leather strap, paired with tinted aviator sunglasses.",
    category: "Accessory",
    gender: "Unisex",
    price: 4499,
    sizes: ["One Size"],
    color: "Brown",
    image: `${UPLOAD_BASE}/uploads/leather-watch-aviators.jpg`,
    stock: 12,
  },
  {
    name: "Black Wide-Leg Jeans",
    description: "High-rise, wide-leg jeans in a faded black wash.",
    category: "Bottom",
    gender: "Women",
    price: 2199,
    sizes: ["26", "28", "30", "32"],
    color: "Black",
    image: `${UPLOAD_BASE}/uploads/black-wide-leg-jeans.jpg`,
    stock: 18,
  },
  {
    name: "Lotus Embroidered Midi Dress",
    description: "Cream cotton midi dress with hand-drawn pink lotus embroidery and side slits.",
    category: "Dress",
    gender: "Women",
    price: 2999,
    sizes: ["S", "M", "L"],
    color: "Cream",
    image: `${UPLOAD_BASE}/uploads/lotus-embroidered-dress.jpg`,
    stock: 14,
  },
  {
    name: "Cream Textured Overshirt",
    description: "Lightweight crinkle-textured shirt in off-white, relaxed fit.",
    category: "Top",
    gender: "Men",
    price: 1899,
    sizes: ["S", "M", "L", "XL"],
    color: "Cream",
    image: `${UPLOAD_BASE}/uploads/cream-textured-shirt.jpg`,
    stock: 20,
  },
  {
    name: "Navy Casual Shirt",
    description: "Everyday cotton shirt in solid navy with a chest pocket.",
    category: "Top",
    gender: "Men",
    price: 1599,
    sizes: ["S", "M", "L", "XL"],
    color: "Navy",
    image: `${UPLOAD_BASE}/uploads/navy-casual-shirt.jpg`,
    stock: 24,
  },
  {
    name: "Navy Sweetheart Midi Dress",
    description: "Fitted-bodice, sweetheart-neckline midi dress in navy with a full circle skirt.",
    category: "Dress",
    gender: "Women",
    price: 3499,
    sizes: ["S", "M", "L"],
    color: "Navy",
    image: `${UPLOAD_BASE}/uploads/navy-sweetheart-dress.jpg`,
    stock: 10,
  },
  {
    name: "Pink Floral Tunic Dress",
    description: "Mauve floral-print tunic dress with a notch neckline and crochet-trimmed sleeves.",
    category: "Dress",
    gender: "Women",
    price: 1999,
    sizes: ["S", "M", "L", "XL"],
    color: "Pink",
    image: `${UPLOAD_BASE}/uploads/pink-floral-tunic-dress.jpg`,
    stock: 18,
  },
  {
    name: "Mauve Half-Sleeve Shirt",
    description: "Rolled half-sleeve shirt in dusty mauve with a button-down collar.",
    category: "Top",
    gender: "Women",
    price: 1499,
    sizes: ["S", "M", "L", "XL"],
    color: "Mauve",
    image: `${UPLOAD_BASE}/uploads/mauve-half-sleeve-shirt.jpg`,
    stock: 22,
  },
  {
    name: "White Wide-Leg Chinos",
    description: "Classic wide-leg chinos in crisp white with a straight fit.",
    category: "Bottom",
    gender: "Unisex",
    price: 1799,
    sizes: ["28", "30", "32", "34", "36"],
    color: "White",
    image: `${UPLOAD_BASE}/uploads/white-wide-leg-chinos.jpg`,
    stock: 20,
  },
  {
    name: "White Cotton Shirt",
    description: "A crisp, breathable everyday shirt that works from desk to dinner.",
    category: "Top",
    gender: "Women",
    price: 1299,
    sizes: ["S", "M", "L", "XL"],
    color: "White",
    image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500",
    stock: 25,
  },
  {
    name: "Navy Blue Jeans",
    description: "Straight-fit denim in a deep navy wash that pairs with almost anything.",
    category: "Bottom",
    gender: "Unisex",
    price: 1899,
    sizes: ["28", "30", "32", "34", "36"],
    color: "Blue",
    image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500",
    stock: 40,
  },
  {
    name: "White Sneakers",
    description: "Minimal leather sneakers that go with jeans, dresses, or joggers alike.",
    category: "Shoes",
    gender: "Unisex",
    price: 2499,
    sizes: ["6", "7", "8", "9", "10"],
    color: "White",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500",
    stock: 30,
  },
  {
    name: "Black Leather Watch",
    description: "A slim analog watch with a genuine leather strap and steel case.",
    category: "Accessory",
    gender: "Unisex",
    price: 3499,
    sizes: ["One Size"],
    color: "Black",
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500",
    stock: 15,
  },
  {
    name: "Rose Summer Dress",
    description: "Lightweight floral dress cut for warm-weather days and evening plans.",
    category: "Dress",
    gender: "Women",
    price: 2199,
    sizes: ["S", "M", "L"],
    color: "Pink",
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500",
    stock: 20,
  },
  {
    name: "Charcoal Wool Blazer",
    description: "Tailored wool-blend blazer that elevates a shirt and trousers instantly.",
    category: "Top",
    gender: "Men",
    price: 4999,
    sizes: ["M", "L", "XL"],
    color: "Grey",
    image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500",
    stock: 12,
  },
  {
    name: "Beige Trench Coat",
    description: "A classic double-breasted trench for layering through spring and autumn.",
    category: "Top",
    gender: "Women",
    price: 5499,
    sizes: ["S", "M", "L"],
    color: "Beige",
    image: "https://images.unsplash.com/photo-1520975954732-35dd22299614?w=500",
    stock: 10,
  },
  {
    name: "Black Slim Trousers",
    description: "Stretch-fit trousers built for the office and everything after it.",
    category: "Bottom",
    gender: "Men",
    price: 1799,
    sizes: ["30", "32", "34", "36"],
    color: "Black",
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500",
    stock: 22,
  },
  {
    name: "Canvas Tote Bag",
    description: "A roomy everyday tote with reinforced handles and an inner pocket.",
    category: "Accessory",
    gender: "Unisex",
    price: 899,
    sizes: ["One Size"],
    color: "Natural",
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?w=500",
    stock: 35,
  },
  {
    name: "Running Sports Shoes",
    description: "Cushioned, lightweight trainers for daily runs or the gym floor.",
    category: "Shoes",
    gender: "Unisex",
    price: 2999,
    sizes: ["6", "7", "8", "9", "10", "11"],
    color: "Grey",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
    stock: 28,
  },
];

async function seed() {
  console.log("Connecting to MongoDB...");
  await connectDb();
  console.log("Seeding...\n");

  /* ---------- demo user ---------- */

  let user = await User.findOne({ username: DEMO_USER.username });

  if (user) {
    console.log(`- user "${DEMO_USER.username}" already exists (${user._id})`);
  } else {
    const hash = await bcrypt.hash(DEMO_USER.password, 10);
    user = await User.create({
      username: DEMO_USER.username,
      email: DEMO_USER.email,
      password: hash,
      status: 1,
    });
    console.log(`- created user "${DEMO_USER.username}" / ${DEMO_USER.password}`);
  }

  /* ---------- demo admin ---------- */

  const existingAdmin = await Admin.findOne({ username: DEMO_ADMIN.username });

  if (existingAdmin) {
    console.log(`- admin "${DEMO_ADMIN.username}" already exists`);
  } else {
    const hash = await bcrypt.hash(DEMO_ADMIN.password, 10);
    await Admin.create({ username: DEMO_ADMIN.username, password: hash, status: 1 });
    console.log(`- created admin "${DEMO_ADMIN.username}" / ${DEMO_ADMIN.password}`);
  }

  /* ---------- demo clothes ---------- */

  const clothesCount = await Clothes.countDocuments({ userId: user._id });

  if (clothesCount > 0) {
    console.log(`- demo user already has ${clothesCount} clothing items`);
  } else {
    await Clothes.insertMany(
      DEMO_CLOTHES.map((item) => ({ ...item, userId: user._id, status: 1 }))
    );
    console.log(`- added ${DEMO_CLOTHES.length} clothing items`);
  }

  /* ---------- gallery ---------- */

  const galleryCount = await Gallery.countDocuments();

  if (galleryCount > 0) {
    console.log(`- gallery already has ${galleryCount} images`);
  } else {
    await Gallery.insertMany(DEMO_GALLERY.map((g) => ({ ...g, status: 1 })));
    console.log(`- added ${DEMO_GALLERY.length} gallery images`);
  }

  /* ---------- shop products ---------- */

  const productCount = await Product.countDocuments();

  if (productCount > 0) {
    console.log(`- shop already has ${productCount} products`);
  } else {
    await Product.insertMany(DEMO_PRODUCTS.map((p) => ({ ...p, status: 1 })));
    console.log(`- added ${DEMO_PRODUCTS.length} shop products`);
  }

  console.log("\nDone.");
  await disconnectDb();
}

seed().catch((err) => {
  console.error("\nSeed failed:", err.message);
  process.exit(1);
});
