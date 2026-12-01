/*
  Outfit matching logic.

  Starts from the original outfit_generator.php idea (look for a
  top / bottom / shoes / accessory / dress that matches the words the
  person typed) and improves on it:

    1. GENDER      only items for the chosen gender (or Unisex) are used.
    2. SCORING     every item gets points for matching the occasion, the
                   style, the season, and any color or name mentioned in
                   the description.
    3. HARMONY     the bottom is chosen with the top in mind: neutral colors
                   go with anything, but two identical bold colors don't.
    4. DRESS RULE  an outfit is either a dress OR a top + bottom, never both.
    5. VARIETY     a little randomness among similar scores, plus a penalty
                   for items from the previous outfit, so "Try Another"
                   really gives a different look when the wardrobe allows.

  It still runs in the browser: it's pure logic over the user's own wardrobe.
*/

const CATEGORY_KEYWORDS = {
  dress: ["dress", "gown", "jumpsuit"],
  shoes: ["shoe", "sneaker", "heel", "sandal", "boot", "loafer", "footwear"],
  accessory: ["accessor", "bag", "handbag", "watch", "sunglass", "belt", "scarf", "jewel"],
  bottom: ["bottom", "jeans", "pant", "trouser", "skirt", "short", "chino", "culotte", "legging"],
  top: ["top", "shirt", "t-shirt", "tshirt", "blouse", "kurti", "kurta", "sweater", "hoodie", "polo", "tunic"],
};

// order matters: check "dress" before "top" so e.g. "tunic dress" is a dress
const SLOT_ORDER = ["dress", "shoes", "accessory", "bottom", "top"];

const NEUTRAL_COLORS = [
  "black", "white", "grey", "gray", "beige", "cream", "ivory",
  "navy", "tan", "brown", "khaki", "denim", "nude", "off-white",
];

// style -> occasions it usually suggests
const STYLE_OCCASIONS = {
  casual: ["casual", "college"],
  minimal: ["casual", "college", "office"],
  classic: ["office", "formal", "wedding"],
  elegant: ["party", "wedding", "formal"],
  formal: ["office", "formal", "wedding"],
  trendy: ["party", "college", "casual"],
};

const OCCASION_WORDS = ["casual", "college", "office", "party", "wedding", "formal"];
const SEASON_WORDS = {
  summer: ["summer", "hot", "beach", "sunny"],
  winter: ["winter", "cold", "chilly", "cozy", "snow"],
  monsoon: ["monsoon", "rain", "rainy"],
};

function lower(value) {
  return (value || "").toString().toLowerCase().trim();
}

function slotOf(item) {
  const category = lower(item.category);
  return SLOT_ORDER.find((slot) =>
    CATEGORY_KEYWORDS[slot].some((k) => category.includes(k))
  );
}

function isNeutral(color) {
  const c = lower(color);
  return !c || NEUTRAL_COLORS.some((n) => c.includes(n));
}

function sameColor(a, b) {
  const x = lower(a);
  const y = lower(b);
  return Boolean(x) && x === y;
}

function usableForGender(item, gender) {
  if (!gender) return true;
  const g = lower(item.gender);
  return !g || g === "unisex" || g === lower(gender);
}

// How well does ONE item fit what the person asked for?
function scoreItem(item, ctx) {
  let score = 0;

  const occasion = lower(item.occasion);
  const season = lower(item.season);
  const color = lower(item.color);
  const name = lower(item.clothingName);

  // occasion: picked in the dropdown (strong) or mentioned in the text
  if (occasion) {
    if (ctx.occasion && occasion === ctx.occasion) score += 4;
    else if (ctx.wordsOccasions.includes(occasion)) score += 3;
    else if (ctx.styleOccasions.includes(occasion)) score += 2;
  }

  // season mentioned in the description
  if (ctx.seasons.length > 0) {
    if (ctx.seasons.includes(season)) score += 2;
    else if (season === "all season") score += 1;
  }

  // a color or item name the person typed
  if (color && ctx.text.includes(color)) score += 3;
  if (name && ctx.text.includes(name)) score += 3;

  // words from the item's name that appear in the description
  const nameWords = name.split(/[^a-z0-9]+/).filter((w) => w.length >= 4);
  score += nameWords.filter((w) => ctx.text.includes(w)).length;

  // formal-leaning styles prefer calmer colors
  if ((ctx.style === "formal" || ctx.style === "classic") && isNeutral(color)) score += 1;
  if (ctx.style === "minimal" && isNeutral(color)) score += 2;

  // strong preference against what we just showed (for "Try Another")
  if (ctx.avoid.has(String(item.id))) score -= 4;

  // randomness so equal-looking items rotate between generations
  score += Math.random() * 1.5;

  return score;
}

function best(scored, adjust = () => 0) {
  let winner = null;
  let winnerScore = -Infinity;

  for (const { item, score } of scored) {
    const total = score + adjust(item);
    if (total > winnerScore) {
      winner = item;
      winnerScore = total;
    }
  }

  return { item: winner, score: winner ? winnerScore : 0 };
}

export function generateOutfit(
  clothes,
  { description = "", occasion = "", style = "", gender = "", avoidIds = [] } = {}
) {
  const text = [description, occasion, style, gender].join(" ").toLowerCase();

  const ctx = {
    text,
    occasion: lower(occasion),
    style: lower(style),
    styleOccasions: STYLE_OCCASIONS[lower(style)] || [],
    wordsOccasions: OCCASION_WORDS.filter((w) => text.includes(w)),
    seasons: Object.entries(SEASON_WORDS)
      .filter(([, words]) => words.some((w) => text.includes(w)))
      .map(([season]) => season),
    avoid: new Set(avoidIds.map(String)),
  };

  // 1. gender filter (fall back to everything if it would leave nothing)
  let pool = clothes.filter((item) => usableForGender(item, gender));
  if (pool.length === 0) pool = clothes;

  // 2. score every item and group by slot
  const bySlot = { dress: [], top: [], bottom: [], shoes: [], accessory: [] };

  for (const item of pool) {
    const slot = slotOf(item);
    if (slot) bySlot[slot].push({ item, score: scoreItem(item, ctx) });
  }

  // 3. dress or separates?
  const bestDress = best(bySlot.dress);
  const bestTop = best(bySlot.top);
  const separatesAvailable = bySlot.top.length > 0 && bySlot.bottom.length > 0;
  const wantsDress = /\b(dress|gown|jumpsuit)\b/.test(text);

  let useDress = false;

  if (bestDress.item && !separatesAvailable) {
    useDress = true;
  } else if (bestDress.item && separatesAvailable) {
    // compare the dress against the average of the best top and bottom
    const bestBottomScore = best(bySlot.bottom).score;
    const separatesScore = (bestTop.score + bestBottomScore) / 2;
    useDress = wantsDress || bestDress.score >= separatesScore + (gender === "Women" ? 0 : 1.5);
  }

  const slots = { top: null, bottom: null, shoes: null, accessory: null, dress: null };

  if (useDress) {
    slots.dress = bestDress.item;
  } else {
    slots.top = bestTop.item;

    // 4. choose the bottom WITH the top in mind
    slots.bottom = best(bySlot.bottom, (bottom) => {
      if (!slots.top) return 0;
      if (sameColor(bottom.color, slots.top.color) && !isNeutral(bottom.color)) return -2;
      if (isNeutral(bottom.color) || isNeutral(slots.top.color)) return 1;
      return 0;
    }).item;
  }

  // shoes and accessories: prefer neutral pieces that go with anything
  const anchorColor = (slots.dress || slots.top)?.color;
  const goesWithAnchor = (piece) => {
    if (sameColor(piece.color, anchorColor) && !isNeutral(piece.color)) return -1;
    return isNeutral(piece.color) ? 0.75 : 0;
  };

  slots.shoes = best(bySlot.shoes, goesWithAnchor).item;
  slots.accessory = best(bySlot.accessory, goesWithAnchor).item;

  const hasAnyItem = Object.values(slots).some(Boolean);

  return { slots, hasAnyItem };
}
