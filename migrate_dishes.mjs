import { createClient } from "@supabase/supabase-js";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key) {
  console.error("Missing Supabase credentials in .env.local");
  process.exit(1);
}

const supabase = createClient(url, key);

const dishes = [
  {
    id: "1",
    name: "Volcano Burger",
    price: 12.99,
    restaurant: "Flame & Grill Co.",
    category: "spicy",
    emoji: "🍔",
    description: "A towering double-patty burger smothered in ghost-pepper sauce, jalapeños, and crispy onion rings. Not for the faint-hearted.",
    rating: 4.8,
    calories: 820,
    prepTime: "15 min",
    nutrition: { protein: 45, carbs: 62, fat: 38 },
    tags: ["bestseller", "spicy", "beef"],
  },
  {
    id: "2",
    name: "Honey Lava Chicken",
    price: 10.49,
    restaurant: "SizzleBox Kitchen",
    category: "spicy",
    emoji: "🍗",
    description: "Crispy fried chicken drizzled with honey lava glaze — sweet heat in every bite.",
    rating: 4.7,
    calories: 640,
    prepTime: "12 min",
    nutrition: { protein: 38, carbs: 44, fat: 24 },
    tags: ["crispy", "spicy", "chicken"],
  },
  {
    id: "3",
    name: "Rainbow Unicorn Cake",
    price: 7.99,
    restaurant: "Sugar Rush Bakery",
    category: "sweet",
    emoji: "🎂",
    description: "Six layers of rainbow sponge, vanilla buttercream frosting, and edible glitter. Pure magic on a plate.",
    rating: 4.9,
    calories: 510,
    prepTime: "5 min",
    nutrition: { protein: 6, carbs: 82, fat: 18 },
    tags: ["dessert", "sweet", "popular"],
  },
  {
    id: "4",
    name: "Caramel Latte Waffles",
    price: 8.49,
    restaurant: "Morning Drip Café",
    category: "sweet",
    emoji: "🧇",
    description: "Belgian waffles topped with espresso caramel sauce, whipped cream and a dusting of cinnamon.",
    rating: 4.6,
    calories: 430,
    prepTime: "10 min",
    nutrition: { protein: 9, carbs: 68, fat: 14 },
    tags: ["breakfast", "sweet", "coffee"],
  },
  {
    id: "5",
    name: "Mega Pepperoni Pizza",
    price: 14.99,
    restaurant: "Slice Republic",
    category: "fastfood",
    emoji: "🍕",
    description: "16-inch hand-tossed pizza loaded with triple pepperoni, mozzarella, and house marinara.",
    rating: 4.8,
    calories: 980,
    prepTime: "20 min",
    nutrition: { protein: 42, carbs: 96, fat: 44 },
    tags: ["pizza", "cheesy", "bestseller"],
  },
  {
    id: "6",
    name: "Crispy Taco Stack",
    price: 9.49,
    restaurant: "TacoVerse Street",
    category: "fastfood",
    emoji: "🌮",
    description: "Three crunchy tacos stuffed with seasoned beef, fresh pico de gallo, and cool sour cream.",
    rating: 4.5,
    calories: 560,
    prepTime: "8 min",
    nutrition: { protein: 28, carbs: 52, fat: 22 },
    tags: ["tacos", "beef", "crispy"],
  },
  {
    id: "7",
    name: "Avocado Power Bowl",
    price: 11.49,
    restaurant: "Green Life Eats",
    category: "healthy",
    emoji: "🥗",
    description: "Quinoa base with roasted sweet potato, cherry tomatoes, sliced avocado, and lemon tahini dressing.",
    rating: 4.7,
    calories: 320,
    prepTime: "10 min",
    nutrition: { protein: 12, carbs: 38, fat: 14 },
    tags: ["vegan", "healthy", "fresh"],
  },
  {
    id: "8",
    name: "Mango Smoothie Bowl",
    price: 8.99,
    restaurant: "Bloom Bowl Bar",
    category: "healthy",
    emoji: "🥭",
    description: "Thick blended mango and banana base topped with granola, chia seeds, and fresh berries.",
    rating: 4.6,
    calories: 280,
    prepTime: "5 min",
    nutrition: { protein: 8, carbs: 52, fat: 6 },
    tags: ["smoothie", "healthy", "fruity"],
  },
  {
    id: "9",
    name: "Dragon Fire Ramen",
    price: 13.49,
    restaurant: "Yokai Noodle Bar",
    category: "spicy",
    emoji: "🍜",
    description: "Rich tonkotsu broth with 2x spice, chashu pork, soft-boiled egg, and nori. One bowl to rule them all.",
    rating: 4.9,
    calories: 720,
    prepTime: "18 min",
    nutrition: { protein: 36, carbs: 68, fat: 28 },
    tags: ["ramen", "spicy", "japanese"],
  },
  {
    id: "10",
    name: "Galaxy Donut Box",
    price: 11.99,
    restaurant: "Orbit Pastry Co.",
    category: "sweet",
    emoji: "🍩",
    description: "Six galaxy-glazed donuts in cosmic colors — each a different flavor universe. Instagram-worthy guaranteed.",
    rating: 4.8,
    calories: 390,
    prepTime: "3 min",
    nutrition: { protein: 5, carbs: 54, fat: 16 },
    tags: ["donuts", "sweet", "colourful"],
  },
  {
    id: "11",
    name: "Double Smash Burger",
    price: 11.49,
    restaurant: "Flame & Grill Co.",
    category: "fastfood",
    emoji: "🫔",
    description: "Two thin smashed patties with American cheese, pickles, caramelised onion, and special sauce.",
    rating: 4.7,
    calories: 740,
    prepTime: "10 min",
    nutrition: { protein: 40, carbs: 55, fat: 34 },
    tags: ["burger", "smash", "beef"],
  },
  {
    id: "12",
    name: "Green Warrior Wrap",
    price: 9.99,
    restaurant: "Green Life Eats",
    category: "healthy",
    emoji: "🌯",
    description: "Grilled chicken, kale, cucumber, hummus and feta in a whole-wheat wrap. Fuel for champions.",
    rating: 4.5,
    calories: 310,
    prepTime: "7 min",
    nutrition: { protein: 28, carbs: 36, fat: 8 },
    tags: ["wrap", "healthy", "protein"],
  },
];

async function migrate() {
  console.log(`Starting migration of ${dishes.length} dishes...`);

  // Transform data to match snake_case columns in DB
  const transformed = dishes.map(d => ({
    name: d.name,
    price: d.price,
    restaurant: d.restaurant,
    category: d.category,
    emoji: d.emoji,
    description: d.description,
    rating: d.rating,
    calories: d.calories,
    prep_time: d.prepTime,
    nutrition: d.nutrition,
    tags: d.tags,
    // image_url and model_url are null for now as they are static in current code
  }));

  const { data, error } = await supabase
    .from("dishes")
    .insert(transformed)
    .select();

  if (error) {
    console.error("Migration failed:", error.message);
    if (error.message.includes("relation \"public.dishes\" does not exist")) {
      console.log("\nTIP: Make sure you ran the SQL script in Step 1 of the plan in your Supabase SQL Editor!");
    }
  } else {
    console.log("Migration successful!", data.length, "dishes inserted.");
  }
}

migrate();
