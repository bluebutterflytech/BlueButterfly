import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { initialProducts } from "./src/data/mockProducts.js";
import { Product, Order, Coupon, Review } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Ensure persistent uploads directory
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use("/uploads", express.static(UPLOADS_DIR));

// Path to persist JSON database
const DB_DIR = path.join(process.cwd(), "src", "data");
const DB_FILE = path.join(DB_DIR, "db.json");

// Ensure DB Directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initial Database Structure
interface DBStructure {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Record<string, Review[]>;
  admins?: { username: string; password: string }[];
  paymentSettings?: {
    upiId: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    payeeName: string;
  };
  dealOfTheDay?: {
    productId: string;
    discountPrice: number;
    discountPercentage?: number;
    startTime?: string;
    endTime?: string;
    isActive?: boolean;
    endTimestamp?: number;
    hoursOption?: number;
  };
  userActivities?: Record<string, {
    viewedProductIds: string[];
    wishlistProductIds: string[];
    cartProductIds: string[];
  }>;
}

const mockOrders: Order[] = [
  {
    id: "order-101",
    customerName: "Aarav Sharma",
    customerEmail: "aarav.sharma@gmail.com",
    customerPhone: "+91 9876543210",
    customerAddress: "Flat 402, Neo Heights, Indiranagar, Bengaluru, KA - 560038",
    items: [
      {
        id: "bb-001",
        name: "Nebula Butterfly Oversized Tee",
        price: 1499,
        quantity: 2,
        size: "XL",
        color: "Midnight Black"
      }
    ],
    totalAmount: 2998,
    paymentMethod: "UPI",
    paymentStatus: "Paid",
    orderStatus: "Delivered",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: "order-102",
    customerName: "Meera Nair",
    customerEmail: "meera.nair@outlook.com",
    customerPhone: "+91 9988776655",
    customerAddress: "House 12, Sunrise Gardens, Kochi, KL - 682021",
    items: [
      {
        id: "bb-002",
        name: "Cyber Glitch Blue Hoodie",
        price: 2899,
        quantity: 1,
        size: "M",
        color: "Dark Void"
      }
    ],
    totalAmount: 2899,
    paymentMethod: "COD",
    paymentStatus: "Pending",
    orderStatus: "Processing",
    createdAt: new Date().toISOString()
  }
];

const defaultCoupons: Coupon[] = [
  { code: "BUTTERFLY20", discountPercentage: 20, minSpend: 1500 },
  { code: "NEON15", discountPercentage: 15, minSpend: 1000 },
  { code: "STREETSTYLE", discountPercentage: 10, minSpend: 500 }
];

const defaultReviews: Record<string, Review[]> = {
  "bb-001": [
    {
      id: "rev-1",
      userName: "Kabir S.",
      rating: 5,
      comment: "Absolutely in love with the butterfly print color contrast. Extreme heavy cotton and looks spectacular!",
      date: "2026-05-10"
    },
    {
      id: "rev-2",
      userName: "Riya Sen",
      rating: 4,
      comment: "Super comfortable over-sized drop shoulder fit. Best blue glowing contrast streetwear out there.",
      date: "2026-05-18"
    }
  ],
  "bb-002": [
    {
      id: "rev-3",
      userName: "Vikram Malhotra",
      rating: 5,
      comment: "Heavy fleece hoodie feels like designer luxury. The stitching is reflective under flash!",
      date: "2026-05-15"
    }
  ]
};

// Read Database Helper
function getDB(): DBStructure {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      const db = JSON.parse(data);
      let modified = false;
      if (!db.admins) {
        db.admins = [{ username: "admin", password: "adminpassword" }];
        modified = true;
      }
      if (!db.paymentSettings) {
        db.paymentSettings = {
          upiId: "bluebutterfly@upi",
          bankName: "HDFC Bank",
          accountNumber: "50100412345678",
          ifscCode: "HDFC0000123",
          payeeName: "Poonthamilzhan/Blue Butterfly Apparel"
        };
        modified = true;
      }
      if (!db.dealOfTheDay) {
        db.dealOfTheDay = {
          productId: "",
          discountPrice: 0,
          discountPercentage: 0,
          startTime: "",
          endTime: "",
          isActive: false
        };
        modified = true;
      }
      if (!db.userActivities) {
        db.userActivities = {};
        modified = true;
      }
      if (modified) {
        saveDB(db);
      }
      return db;
    }
  } catch (err) {
    console.error("Failed to read database file, returning default schema", err);
  }
  
  // Write default state to disk
  const defaultState: DBStructure = {
    products: initialProducts,
    orders: mockOrders,
    coupons: defaultCoupons,
    reviews: defaultReviews,
    admins: [{ username: "admin", password: "adminpassword" }],
    paymentSettings: {
      upiId: "bluebutterfly@upi",
      bankName: "HDFC Bank",
      accountNumber: "50100412345678",
      ifscCode: "HDFC0000123",
      payeeName: "Poonthamilzhan/Blue Butterfly Apparel"
    },
    dealOfTheDay: {
      productId: "",
      discountPrice: 0,
      discountPercentage: 0,
      startTime: "",
      endTime: "",
      isActive: false
    },
    userActivities: {}
  };
  saveDB(defaultState);
  return defaultState;
}

// Write Database Helper
function saveDB(data: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write to database file", err);
  }
}

app.post("/api/upload", (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image data provided" });
    }

    // Support standard base64 formats
    const matches = image.match(/^data:image\/([A-Za-z0-9-+]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: "Invalid image format (must be base64 Data-URI)" });
    }

    let ext = matches[1];
    if (ext.includes("svg")) ext = "svg";
    if (ext === "jpeg") ext = "jpg";
    
    const base64Data = matches[2];
    const imageBuffer = Buffer.from(base64Data, "base64");
    
    const fileName = `upload_${Date.now()}_${Math.floor(Math.random() * 10000)}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, fileName);
    
    fs.writeFileSync(filePath, imageBuffer);
    
    res.json({ success: true, url: `/uploads/${fileName}` });
  } catch (err: any) {
    console.error("Upload error details:", err);
    res.status(500).json({ error: "File write failed: " + err.message });
  }
});

// REST API ROUTES

// 1. PRODUCTS ENDPOINTS
app.get("/api/products", (req, res) => {
  const db = getDB();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const db = getDB();
  const productData = req.body as Product;
  
  if (!productData.id) {
    productData.id = "bb-" + Date.now().toString().slice(-6);
  }
  
  db.products.push(productData);
  saveDB(db);
  res.status(201).json({ success: true, product: productData });
});

app.put("/api/products/:id", (req, res) => {
  const db = getDB();
  const productIndex = db.products.findIndex(p => p.id === req.params.id);
  
  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found" });
  }
  
  db.products[productIndex] = { ...db.products[productIndex], ...req.body };
  saveDB(db);
  res.json({ success: true, product: db.products[productIndex] });
});

app.delete("/api/products/:id", (req, res) => {
  const db = getDB();
  const index = db.products.findIndex(p => p.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Product not found" });
  }
  
  const deleted = db.products.splice(index, 1);
  saveDB(db);
  res.json({ success: true, deleted: deleted[0] });
});

// 2. REVIEWS ENDPOINTS
app.get("/api/reviews/:productId", (req, res) => {
  const db = getDB();
  const reviews = db.reviews[req.params.productId] || [];
  res.json(reviews);
});

app.post("/api/reviews/:productId", (req, res) => {
  const db = getDB();
  const { userName, rating, comment } = req.body;
  
  if (!userName || !rating || !comment) {
    return res.status(400).json({ error: "All review fields are required" });
  }

  const newReview: Review = {
    id: "rev-" + Date.now(),
    userName,
    rating: Number(rating),
    comment,
    date: new Date().toISOString().split("T")[0]
  };

  if (!db.reviews[req.params.productId]) {
    db.reviews[req.params.productId] = [];
  }
  
  db.reviews[req.params.productId].push(newReview);
  
  // Dynamically update product average rating
  const pIndex = db.products.findIndex(p => p.id === req.params.productId);
  if (pIndex !== -1) {
    const pReviews = db.reviews[req.params.productId];
    const avgRating = pReviews.reduce((sum, r) => sum + r.rating, 0) / pReviews.length;
    db.products[pIndex].rating = parseFloat(avgRating.toFixed(1));
  }

  saveDB(db);
  res.status(201).json({ success: true, review: newReview });
});

// 3. ORDERS ENDPOINTS
app.get("/api/orders", (req, res) => {
  const db = getDB();
  res.json(db.orders);
});

app.get("/api/orders/:id", (req, res) => {
  const db = getDB();
  const order = db.orders.find(o => o.id.toUpperCase() === req.params.id.toUpperCase());
  if (!order) {
    return res.status(404).json({ error: "Order not found" });
  }
  res.json(order);
});

app.post("/api/orders", (req, res) => {
  const db = getDB();
  const { customerName, customerEmail, customerPhone, customerAddress, items, totalAmount, paymentMethod } = req.body;
  
  if (!customerName || !customerPhone || !customerAddress || !items || items.length === 0) {
    return res.status(400).json({ error: "Missing required checkout parameters" });
  }

  const newOrder: Order = {
    id: "BB-ORDER-" + Math.floor(100000 + Math.random() * 900000),
    customerName,
    customerEmail: customerEmail || "",
    customerPhone,
    customerAddress,
    items,
    totalAmount,
    paymentMethod,
    paymentStatus: paymentMethod === 'COD' ? 'Pending' : 'Paid',
    orderStatus: "Received",
    createdAt: new Date().toISOString()
  };

  // Deduct product inventory stock levels dynamically
  items.forEach((item: any) => {
    const pIndex = db.products.findIndex(p => p.id === item.id);
    if (pIndex !== -1) {
      db.products[pIndex].stock = Math.max(0, db.products[pIndex].stock - item.quantity);
    }
  });

  db.orders.unshift(newOrder);
  saveDB(db);
  res.status(201).json({ success: true, order: newOrder });
});

app.put("/api/orders/:id", (req, res) => {
  const db = getDB();
  const index = db.orders.findIndex(o => o.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Order not found" });
  }
  
  db.orders[index] = { ...db.orders[index], ...req.body };
  saveDB(db);
  res.json({ success: true, order: db.orders[index] });
});

app.delete("/api/orders/:id", (req, res) => {
  const db = getDB();
  const index = db.orders.findIndex(o => o.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: "Order not found" });
  }
  
  const deleted = db.orders.splice(index, 1);
  saveDB(db);
  res.json({ success: true, deleted: deleted[0] });
});

// 4. COUPONS ENDPOINTS
app.get("/api/coupons", (req, res) => {
  const db = getDB();
  res.json(db.coupons);
});

app.post("/api/coupons", (req, res) => {
  const db = getDB();
  const coupon = req.body as Coupon;
  if (!coupon.code || !coupon.discountPercentage) {
    return res.status(400).json({ error: "Coupon code and percentage required" });
  }
  db.coupons.push(coupon);
  saveDB(db);
  res.status(201).json({ success: true, coupon });
});

// 5. ANALYTICS & ACCOUNTING SUMMARY
app.get("/api/analytics", (req, res) => {
  const db = getDB();
  
  // Calculate total metrics
  const totalSales = db.orders
    .filter(o => o.paymentStatus === "Paid")
    .reduce((sum, o) => sum + o.totalAmount, 0);
  
  const totalOrders = db.orders.length;
  const totalProducts = db.products.length;
  
  // Approximate conversion metrics (simulated safely)
  const conversionRate = 4.2; 
  
  // 18% GST estimate
  const gstCharged = parseFloat((totalSales * 0.18).toFixed(2));
  
  // Revenue grouped by category distributions
  const categoryCounts: Record<string, number> = {};
  db.products.forEach(p => {
    categoryCounts[p.category] = (categoryCounts[p.category] || 0) + 1;
  });
  
  const categoryDistribution = Object.keys(categoryCounts).map(cat => ({
    category: cat,
    count: categoryCounts[cat]
  }));

  // Daily Revenue (last 7 days dynamically calculated)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
    const dateStr = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    
    // Sum total paid amount on this date label
    const dayTotal = db.orders
      .filter(o => {
        const oDate = new Date(o.createdAt);
        return oDate.toDateString() === d.toDateString() && o.paymentStatus === "Paid";
      })
      .reduce((sum, o) => sum + o.totalAmount, 0);
      
    return { date: dateStr, amount: dayTotal };
  });

  // Monthly Revenue (simulated with realistic records)
  const revenueMonthly = [
    { month: "Jan", amount: 25000 },
    { month: "Feb", amount: 42000 },
    { month: "Mar", amount: 38000 },
    { month: "Apr", amount: 56000 },
    { month: "May", amount: totalSales }
  ];

  res.json({
    totalSales,
    totalOrders,
    totalProducts,
    conversionRate,
    gstCharged,
    revenueDaily: last7Days,
    revenueMonthly,
    categoryDistribution
  });
});

// 5b. ADMIN SECURITY & LOGIN ENDPOINTS
app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  const db = getDB();
  const admins = db.admins || [{ username: "admin", password: "adminpassword" }];
  const found = admins.find(a => a.username.toLowerCase() === username.toLowerCase() && a.password === password);
  
  if (found) {
    res.json({ success: true, username: found.username });
  } else {
    res.status(401).json({ error: "Invalid admin credentials" });
  }
});

app.get("/api/admin/users", (req, res) => {
  const db = getDB();
  const admins = db.admins || [{ username: "admin", password: "adminpassword" }];
  res.json(admins.map(a => ({ username: a.username })));
});

app.post("/api/admin/users", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username and password are required" });
  }
  const db = getDB();
  if (!db.admins) {
    db.admins = [{ username: "admin", password: "adminpassword" }];
  }
  
  if (db.admins.some(a => a.username.toLowerCase() === username.toLowerCase())) {
    return res.status(400).json({ error: "Username already exists" });
  }
  
  db.admins.push({ username, password });
  saveDB(db);
  res.status(201).json({ success: true });
});

app.post("/api/admin/change-password", (req, res) => {
  const { username, oldPassword, newPassword } = req.body;
  if (!username || !oldPassword || !newPassword) {
    return res.status(400).json({ error: "All password fields are required" });
  }
  const db = getDB();
  if (!db.admins) {
    db.admins = [{ username: "admin", password: "adminpassword" }];
  }
  
  const adminIndex = db.admins.findIndex(a => a.username.toLowerCase() === username.toLowerCase());
  if (adminIndex === -1) {
    return res.status(404).json({ error: "Admin user not found" });
  }
  
  if (db.admins[adminIndex].password !== oldPassword) {
    return res.status(401).json({ error: "Incorrect current password" });
  }
  
  db.admins[adminIndex].password = newPassword;
  saveDB(db);
  res.json({ success: true });
});

app.post("/api/admin/delete-user", (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Username is required" });
  }
  const db = getDB();
  if (!db.admins) {
    db.admins = [{ username: "admin", password: "adminpassword" }];
  }
  
  if (username.toLowerCase() === "admin") {
    return res.status(400).json({ error: "Root admin account cannot be deleted" });
  }
  
  db.admins = db.admins.filter(a => a.username.toLowerCase() !== username.toLowerCase());
  saveDB(db);
  res.json({ success: true });
});

// 5c. PAYMENTS AND SPECIAL DEALS CONFIGURATION ENDPOINTS
app.get("/api/admin/config", (req, res) => {
  const db = getDB();
  res.json({
    paymentSettings: db.paymentSettings || {
      upiId: "bluebutterfly@upi",
      bankName: "HDFC Bank",
      accountNumber: "50100412345678",
      ifscCode: "HDFC0000123",
      payeeName: "Poonthamilzhan/Blue Butterfly Apparel"
    },
    dealOfTheDay: db.dealOfTheDay || {
      productId: "",
      discountPrice: 0,
      endTimestamp: 0,
      hoursOption: 0
    }
  });
});

app.post("/api/admin/payment-settings", (req, res) => {
  const db = getDB();
  db.paymentSettings = req.body;
  saveDB(db);
  res.json({ success: true, paymentSettings: db.paymentSettings });
});

app.post("/api/admin/deal-settings", (req, res) => {
  const db = getDB();
  db.dealOfTheDay = req.body;
  saveDB(db);
  res.json({ success: true, dealOfTheDay: db.dealOfTheDay });
});

// 5d. USER PROFILE TRACKING & PERSONALIZED RECOMMENDATIONS ENDPOINTS
app.post("/api/user/activity", (req, res) => {
  try {
    const { userId, viewedProductIds, wishlistProductIds, cartProductIds } = req.body;
    if (!userId) {
      return res.status(400).json({ error: "userId is mandatory" });
    }
    const db = getDB();
    if (!db.userActivities) {
      db.userActivities = {};
    }
    db.userActivities[userId] = {
      viewedProductIds: viewedProductIds || [],
      wishlistProductIds: wishlistProductIds || [],
      cartProductIds: cartProductIds || []
    };
    saveDB(db);
    res.json({ success: true });
  } catch (err: any) {
    console.error("Error logging user activity:", err);
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/user/recommendations", async (req, res) => {
  try {
    const { userId } = req.body;
    const db = getDB();
    const products = db.products || [];

    let viewed: string[] = [];
    let wishlist: string[] = [];
    let cart: string[] = [];

    if (userId && db.userActivities && db.userActivities[userId]) {
      const act = db.userActivities[userId];
      viewed = act.viewedProductIds || [];
      wishlist = act.wishlistProductIds || [];
      cart = act.cartProductIds || [];
    }

    const interactedIds = new Set([...viewed, ...wishlist, ...cart]);

    // Content-Based Filtering & Similarity Scoring
    const scores: Record<string, number> = {};

    products.forEach(p => {
      // Exclude items currently in their cart to promote fresh sales
      if (cart.includes(p.id)) {
        return;
      }

      let score = 0;

      // Category matching
      interactedIds.forEach(id => {
        const other = products.find(prod => prod.id === id);
        if (!other) return;

        if (p.category === other.category) {
          score += 4.0;
        }

        // Price range match (preferred close ranges)
        const priceDiff = Math.abs(p.price - other.price) / other.price;
        if (priceDiff < 0.2) {
          score += 2.0;
        } else if (priceDiff < 0.45) {
          score += 1.0;
        }
      });

      // Stock status boosts
      if (p.stock === 0) {
        score -= 10.0; // Avoid out of stock items in recommendations
      } else if (p.stock <= 3) {
        score += 0.5; // High urgency boost
      }

      // Hot trending lists
      if (p.isTrending) score += 1.5;
      if (p.isNew) score += 1.0;
      score += (p.rating || 4.5) * 0.4;

      scores[p.id] = parseFloat(score.toFixed(2));
    });

    // Sort products by score
    let recommended = products
      .filter(p => p.stock > 0 && scores[p.id] !== undefined)
      .sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));

    // Fallback/fill with defaults if too few are scored
    if (recommended.length < 4) {
      const fallbackIds = new Set(recommended.map(r => r.id));
      const fallbacks = products.filter(p => p.stock > 0 && !fallbackIds.has(p.id));
      recommended = [...recommended, ...fallbacks];
    }

    const selectedRecs = recommended.slice(0, 4);

    // AI Stylist generation using server-side Gemini Flash Model
    let stylistComment = "Coordinate these items to complete your ultimate high-contrast streetwear aesthetic. Selected by our neural styling grid for your unique taste profile.";
    
    // Check if we have active interactions to feed Gemini
    const key = process.env.GEMINI_API_KEY;
    const client = getAIClient();
    
    if (client && key && selectedRecs.length > 0) {
      try {
        const favoriteCategories = Array.from(new Set(
          [...viewed, ...wishlist]
            .map(id => products.find(prod => prod.id === id)?.category)
            .filter(Boolean)
        ));

        const prompt = `You are 'Blue Butterfly AI Stylist'. Based on the user's active clothing taste (recently viewed clothing categories: ${favoriteCategories.join(", ") || "None"}), our algorithm chose these 4 recommended clothing products for them: ${selectedRecs.map(r => r.name).join(", ")}. Provide an elegant, short stylist recommendation tip (in 1st person, 'As your stylist, I recommend...') explaining why these clothes coordinate beautifully into a premium street style look. Keep your response below 45 words, in plain text, with absolutely no markdown bold tags, lists, or asterisks.`;
        
        const response = await client.models.generateContent({
          model: "gemini-3.5-flash",
          contents: prompt
        });
        
        if (response?.text) {
          stylistComment = response.text.trim();
        }
      } catch (gemErr) {
        console.error("Gemini stylist generation error, using hybrid formula defaults:", gemErr);
      }
    } else {
      // Offline fallback: custom rule-based dynamic styling comment
      if (selectedRecs.length > 0) {
        const topCat = selectedRecs[0].category;
        stylistComment = `As your personal AI stylist, I highly recommend parsing our premium ${topCat} releases. They match your high-density silhouette preference and pair seamlessly with neutral outer layers.`;
      }
    }

    res.json({
      success: true,
      recommendations: selectedRecs,
      stylistComment
    });
  } catch (err: any) {
    console.error("Error generating recommendations:", err);
    res.status(500).json({ error: err.message });
  }
});

// 6. GEMINI API SERVER-SIDE STYLING ASSISTANT
let aiClient: GoogleGenAI | null = null;

// Lazy initialize Gemini SDK client safely
function getAIClient() {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key) {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });
    }
  }
  return aiClient;
}

app.post("/api/recommendations", async (req, res) => {
  const { prompt, chatHistory } = req.body;
  const db = getDB();
  
  // Format products list for AI understanding & accurate recommendations
  const productsSummary = db.products.map(p => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price: p.price,
    description: p.description,
    sizes: p.sizes,
    colors: p.colors.map(c => c.name)
  }));

  const systemInstruction = `You are 'Blue Butterfly AI Stylist', an expert luxury fashion coordinator and streetwear designer for the international brand 'Blue Butterfly'. 
We sell premium clothing articles (Hoodies, Oversized T-Shirts, Shirts, Jackets, Pants, T-Shirts).
Answer queries inside the chat in clean, stylish Markdown with a highly premium, modern, streetwear-expert tone. (Do not use system IDs).
Always actively recommend specific items matching their vibe from our active products: ${JSON.stringify(productsSummary)}.
Suggest styling fits, specific colors matching pants & hoodies, size tips, streetwear trends, and aesthetic pairings. Keep answers structured, friendly and engaging.`;

  try {
    const client = getAIClient();
    if (!client) {
      // Elegant, lifelike simulated response when API key is missing
      const simulatedResponse = getMockStyleResponse(prompt, db.products);
      return res.json({ response: simulatedResponse, isFallback: true });
    }

    // Build perfect contents history array compatible with gemini-3.5-flash
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((msg: { user: boolean; text: string }) => {
        contents.push({
          role: msg.user ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }
    // Append the latest user query
    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.85
      }
    });

    res.json({ response: response.text || "I was unable to retrieve a response. Please try again." });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    const mockBackup = getMockStyleResponse(prompt, db.products);
    res.json({ response: mockBackup + "\n\n*(Simulation Mode)*", error: error.message });
  }
});

function getMockStyleResponse(prompt: string, products: Product[]): string {
  const pText = prompt.toLowerCase();
  let suggestion = "";
  
  if (pText.includes("t-shirt") || pText.includes("tee")) {
    const tees = products.filter(p => p.category === "Oversized T-Shirts" || p.category === "T-Shirts");
    suggestion = `### 🦋 Styled Oversized Streetwear Selection
For a high-fashion, laidback aesthetic, I highly recommend our **${tees[0]?.name || "Nebula Butterfly Oversized Tee"}** (₹${tees[0]?.price || "1,499"}). 
- **The Pairing**: Couple it with the **Reflective Cyber Cargo Pants** in Midnight Black.
- **Accents**: Neon blue lining and a loosely tucked drape.
- **Vibe**: Cyber-grunge, bold and visually striking for night gatherings.`;
  } else if (pText.includes("hoodie") || pText.includes("warm") || pText.includes("winter")) {
    const hoodie = products.find(p => p.category === "Hoodies");
    suggestion = `### 🌪️ Cyberpunk Cozy Aesthetic
Look no further than our **${hoodie?.name || "Cyber Glitch Blue Hoodie"}** (₹${hoodie?.price || "3,499"}). 
- **Aesthetic**: Reflective blue glass-neon outline stitching designed to catch light in cityscapes under flash-photography.
- **How to Wear**: Lay this under our **Aether Obsidian Shell Jacket** for multi-layered utility street wear.
- **Sizing**: Regular size gives a structured designer contour; size up for cozy oversized loungewear volume.`;
  } else if (pText.includes("jacket") || pText.includes("outerwear") || pText.includes("rain")) {
    const jacket = products.find(p => p.category === "Jackets");
    suggestion = `### 🛡️ High Utility Techwear Fit
Our absolute masterpiece is the **${jacket?.name || "Aether Obsidian Shell Jacket"}** (₹${jacket?.price || "4,999"}).
- **Features**: Complete waterproof outer layer styled with safety glowing neon-blue seamlines that capture flashlight reflections.
- **The Fit**: Combine this over any premium minimal white tee, accompanied by tapered raw Indigo high-top street sneakers.`;
  } else {
    // General styling answer
    suggestion = `### 🔮 Welcome to the Blue Butterfly Premium Styling Wardrobe
I am here to coordinate the ultimate high-fashion lookup. 
Based on our current release, try blending:
1. **The Upper**: **Nebula Butterfly Oversized Tee** for a relaxed dropped-shoulder streetwear signature.
2. **The Layer**: **Cyber Glitch Blue Hoodie** with glowing neon piping borders.
3. **The Lower**: **Reflective Cyber Cargo Pants** complete with utility tactical tension straps.

What specific category (Hoodies, Shirts, Cargo Pants, Tee Styles) are you wishing to style today, or what colors reflect your current aesthetic? Let me know and I will custom formulate your fit!`;
  }
  return suggestion;
}

// EXPRESS SERVER BOOTSTRAP

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Serve client files using Vite Dev Middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve client production static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Blue Butterfly Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
