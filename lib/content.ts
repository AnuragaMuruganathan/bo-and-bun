export const BOOK = "https://eatapp.co/reserve/bo-bun-jalan-raya-basangkasa-26";
export const BRUNCH_BOOK = `${BOOK}?preference_id=2e3225bc-45ec-4576-9055-8cb890ddc602`;
export const MAP = "https://goo.gl/maps/JqHVeuR1k5r";
export const WHATSAPP = "https://wa.me/6285935493484";
export const PHONE = "tel:+6285935493484";
export const GOFOOD =
  "https://gofood.co.id/en/bali/restaurant/bo-bun-vietnamese-thai-seminyak-b3c0a956-0d71-463a-a028-073e80d78ef8";
export const D1_BOOK =
  "https://wa.me/6285940364834?text=Hi%20District%201%20Cocktail%20Bar%2C%20I'd%20like%20to%20book%20a%20table.";

export const NAV = [
  { id: "about", label: "About" },
  { id: "menu", label: "Menu" },
  { id: "feed-me", label: "Feed Me" },
  { id: "district-1", label: "District 1" },
  { id: "whats-on", label: "What’s On" },
  { id: "gallery", label: "Gallery" },
  { id: "questions", label: "Questions" },
  { id: "find-us", label: "Find Us" },
];

export type Tag = "r" | "v" | "s";
export type Dish = { n: string; p: string; d?: string; t?: Tag[] };
export type Category = { id: string; label: string; alt: string; note?: string; items: Dish[] };

// Descriptions are cut to one line. Nuts, shellfish, pork, egg and sesame stay in wherever the full menu lists them.
export const MENU: Category[] = [
  {
    id: "small-plates", label: "Small Plates", alt: "Pork belly bao buns in a bamboo steamer, with an espresso martini behind",
    items: [
      { n: "Pork Belly Bao", p: "85", d: "Hoisin, pickles, crushed peanuts", t: ["r"] },
      { n: "Thai Fish Cakes", p: "65", d: "Tuna, red curry paste, snake beans" },
      { n: "Crispy Eggplant Fries", p: "65", d: "Soy glaze, peanuts, sesame", t: ["r"] },
      { n: "Fried Spring Rolls", p: "60", d: "Pork, mushroom, nuoc cham" },
      { n: "Fresh Rice Paper Rolls", p: "60", d: "Prawns, hoisin peanut sauce" },
      { n: "Pandan Chicken", p: "70", d: "Lemongrass thigh, sweet chilli" },
      { n: "Korean Wings", p: "70", d: "Gochujang glaze, sesame", t: ["s"] },
      { n: "Small Plates Sampler", p: "215", d: "Both rolls, chicken, wings, bao" },
    ],
  },
  {
    id: "noodles-rice-buns", label: "Noodles, Rice & Buns", alt: "A dark plate of wok fried noodles among shared dishes on a timber table",
    items: [
      { n: "Crispy Roasted Pork Belly", p: "115", d: "Chilli jam, green beans, fried egg, rice", t: ["r", "s"] },
      { n: "Pad Thai", p: "115", d: "Peanuts, egg, dried shrimp. Seafood 130", t: ["r"] },
      { n: "Pad Kra Pao", p: "115", d: "Pork, Thai basil, fried egg, rice", t: ["r"] },
      { n: "Chicken & Cashew", p: "105", d: "Savoury caramel, dried chilli, rice" },
      { n: "Wok Fried Rice", p: "90", d: "Pork belly or chicken, egg, chilli" },
      { n: "Bánh Mì", p: "110", d: "House baguette, pâté, pickles" },
    ],
  },
  {
    id: "over-charcoal", label: "Over Charcoal", alt: "Platters of chargrilled meat and dipping sauces on a timber table",
    items: [
      { n: "Smoked Lemongrass Chicken", p: "175", d: "Half chicken, soubise, chilli oil", t: ["r"] },
      { n: "Hanoi Grilled Prawns", p: "165", d: "Jalapeño mango, turmeric herb oil" },
      { n: "Pork Belly Skewers", p: "165", d: "Honey, garlic and ginger glaze", t: ["r"] },
      { n: "Chicken Sate", p: "110", d: "Peanut sauce, fried shallots" },
      { n: "Lemongrass Pork Chop", p: "175", d: "Pork omelette, fried egg, rice", t: ["r"] },
      { n: "Pattaya Pork Ribs", p: "275", d: "Tamarind, palm sugar, crushed nuts" },
    ],
  },
  {
    id: "pho-braises", label: "Phở & Braises", alt: "Red chopsticks lifting rice noodles from a blue bowl of beef phở",
    items: [
      { n: "12 Hour Beef Phở", p: "155", d: "Striploin, shank, brisket, meatballs", t: ["r"] },
      { n: "Spicy Lemongrass Phở", p: "155", d: "The same beef, in a spicy 12 hour broth", t: ["s"] },
      { n: "Phở Gà", p: "140", d: "Chicken, herbs, pickled jalapeño" },
      { n: "Tom Yum Goong", p: "135", d: "Hot and sour prawn and seafood broth", t: ["s"] },
      { n: "Thai Green Curry", p: "105", d: "Chicken, kaffir lime, rice" },
    ],
  },
  {
    id: "salads-sides", label: "Salads & Sides", alt: "A bowl of crunchy salad beside shared plates",
    items: [
      { n: "Vietnamese Salad", p: "125", d: "Glass noodles, spring rolls. Pork belly +10", t: ["r"] },
      { n: "Crunchy Asian Salad", p: "105", d: "Soba, tempe, cashews, soy ginger", t: ["v"] },
      { n: "Green Mango Som Tum", p: "85", d: "Pomelo, dried shrimp, peanuts", t: ["s"] },
      { n: "Pad Pak", p: "70", d: "Wok vegetables, chilli, garlic", t: ["v"] },
      { n: "Hand-Cut Fries", p: "40" },
      { n: "Roti Canai", p: "30" },
      { n: "Add Prawn or Calamari", p: "55" },
      { n: "Add Chicken, Pork or Beef", p: "35" },
    ],
  },
  {
    id: "sweets", label: "Sweets", alt: "A fluted glass pendant lamp glowing over the dining room",
    items: [
      { n: "Sticky Date Pudding", p: "80", d: "Miso toffee, almond streusel", t: ["r"] },
      { n: "French Chocolate Cake", p: "90", d: "Salted caramel, vanilla gelato" },
      { n: "Fried Milk", p: "65", d: "Panko crust, dulce de leche", t: ["r"] },
      { n: "Crème Brûlée", p: "75", d: "Toasted coconut and pandan", t: ["r"] },
      { n: "Oreo Cookie Sundae", p: "60", d: "Vanilla gelato, chocolate sauce" },
      { n: "Grilled Banana", p: "60", d: "Crushed nuts, honey, gelato" },
    ],
  },
  {
    id: "cocktails", label: "Happy Hour Cocktails", note: "Buy one get one, 3 to 6 pm daily.", alt: "An espresso martini topped with three coffee beans",
    items: [
      { n: "Calamansi & Passionfruit Spritz", p: "135", d: "Citrus gin, prosecco", t: ["r"] },
      { n: "Apple & Earl Grey Martini", p: "130", d: "Earl grey gin, passionfruit" },
      { n: "Salted Caramel Espresso Martini", p: "135", d: "Vodka, Vietnamese cold brew", t: ["r"] },
      { n: "Mojito", p: "120", d: "Classic, lychee, ginger, passionfruit" },
      { n: "Frozen Margarita", p: "135", d: "Lime, mango or soursop" },
      { n: "Elder Breeze", p: "125", d: "Vodka, cucumber, elderflower" },
      { n: "Lychee Martini", p: "120", d: "Vodka, lychee liquor and jelly" },
      { n: "Select Spritz", p: "125", d: "Select, sparkling wine, soda" },
    ],
  },
  {
    id: "zero-proof", label: "Zero-Proof", alt: "A tall iced drink on the table beside a bao bun",
    items: [
      { n: "Ultimate Iced Lime Tea", p: "60", d: "Black tea, mint, lime sorbet", t: ["r"] },
      { n: "Iced Passionfruit", p: "60", d: "Fresh passionfruit over ice" },
      { n: "Lychee Blossoms", p: "60", d: "Lychee, mint, lime, soda" },
      { n: "Calamansi Cooler", p: "60", d: "Mango, passionfruit, lemonade" },
      { n: "Frozen Vietnamese Coffee", p: "60", d: "Condensed milk, cocoa" },
      { n: "Pomegranate Blossoms", p: "60", d: "Black tea, raspberry, elder" },
      { n: "Thickshakes", p: "60", d: "Coconut or Nutella, gelato, milk" },
      { n: "Smoothies", p: "55", d: "Mango, banana coconut, soursop" },
    ],
  },
  {
    id: "kids", label: "Kids Menu", note: "Ages 10 and under. Includes juice or milk, wonton skins and fruit.", alt: "Two steamed bao buns in a bamboo steamer",
    items: [
      { n: "Sate Ayam", p: "50", d: "Chicken skewers, peanut sauce, rice or fries" },
      { n: "Bao Gao", p: "50", d: "Steamed bun, pork belly or chicken" },
      { n: "Fried Rice or Egg Noodles", p: "50", d: "Chicken, egg, baby corn" },
      { n: "Stir Fry & Veggies", p: "50", d: "Chicken or tofu, sesame, rice" },
    ],
  },
];

export const FEED_ME = [
  { when: "Start", what: "Pork belly bao, spring rolls, fish cakes, green mango som tum" },
  { when: "Share", what: "Green curry, lemongrass chicken, grilled prawns, pad pak" },
  { when: "Side", what: "Steamed rice or roti canai" },
  { when: "Finish", what: "French chocolate cake, vanilla gelato" },
];

export const FAQ = [
  { q: "Walk-ins", a: "Always welcome when a table is free. Book ahead to request air-conditioned indoors or fan-cooled outdoors." },
  { q: "Large groups", a: "Up to 16 at one table. For more than 8 guests, call or email us. A deposit is recommended." },
  { q: "Gluten-free", a: "Many dishes adapt. These can’t: bao, fried spring rolls, bánh mì, crispy eggplant, sticky date pudding and chocolate cake." },
  { q: "Vegetarian", a: "Most wok dishes swap meat for tofu or tempeh, and the green curry and salads adapt too. The charcoal grill doesn’t." },
  { q: "Halal", a: "We’re not halal-certified. We serve pork and alcohol, and everything is prepared in one shared kitchen." },
  { q: "Allergies", a: "Tell us when you order. Woks, fryers and prep areas are shared, so cross-contact can happen. With a severe allergy, avoid fried items." },
];
