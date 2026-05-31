import React, { useState, useEffect } from "react";
import { Product, CartItem, Order, Review, FlashSaleDeal, getProductPrice, isDealActive } from "./types";
import HomeView from "./components/HomeView";
import ShopView from "./components/ShopView";
import CartView from "./components/CartView";
import AIStylistView from "./components/AIStylistView";
import AdminDashboard from "./components/AdminDashboard";
import TrackOrderView from "./components/TrackOrderView";
import ProductDetailModal from "./components/ProductDetailModal";
import { ShoppingBag, Heart, Bot, ShieldAlert, Sparkles, Search, Menu, X, ArrowUp, Mail, Phone, MapPin, Instagram, Lock, KeyRound, Shield } from "lucide-react";
// @ts-ignore
import brandLogo from "./assets/images/logo_1779953810330.png";

export default function App() {
  const [view, setView] = useState<"home" | "shop" | "cart" | "ai-stylist" | "admin" | "track-order">("home");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Administrative session authentication hook state
  const [loggedInAdmin, setLoggedInAdmin] = useState<string | null>(() => {
    return sessionStorage.getItem("adminUser");
  });
  const [adminUsernameInput, setAdminUsernameInput] = useState("");
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUsernameInput || !adminPasswordInput) {
      setLoginError("Credentials cannot be left blank.");
      return;
    }
    setLoginError("");
    setIsSubmittingLogin(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminUsernameInput, password: adminPasswordInput })
      });
      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem("adminUser", data.username);
        setLoggedInAdmin(data.username);
        setAdminUsernameInput("");
        setAdminPasswordInput("");
        setLoginError("");
      } else {
        const data = await res.json();
        setLoginError(data.error || "Authentication failed.");
      }
    } catch (err) {
      setLoginError("Sandbox connection offline.");
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  const handleAdminLogout = () => {
    sessionStorage.removeItem("adminUser");
    setLoggedInAdmin(null);
    setView("home");
  };

  // Selected category state for quick index shop redirection
  const [activeShopCategory, setActiveShopCategory] = useState<string | undefined>(undefined);

  // Cart and Wishlist client states
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem("bb-cart");
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem("bb-wishlist");
    return saved ? JSON.parse(saved) : [];
  });

  // Selected Detail Modal target
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Global search parameters
  const [globalSearch, setGlobalSearch] = useState("");

  // Mobile navigation drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Scroll to top arrow controls
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Administrative custom config variables
  const [paymentSettings, setPaymentSettings] = useState<{
    upiId: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    payeeName: string;
  }>({
    upiId: "bluebutterfly@upi",
    bankName: "HDFC Bank",
    accountNumber: "50100412345678",
    ifscCode: "HDFC0000123",
    payeeName: "Poonthamilzhan/Blue Butterfly Apparel"
  });

  const [dealOfTheDay, setDealOfTheDay] = useState<FlashSaleDeal>({
    productId: "",
    discountPrice: 0,
    discountPercentage: 0,
    startTime: "",
    endTime: "",
    isActive: false
  });

  const [userId] = useState<string>(() => {
    let id = localStorage.getItem("bb-user-id");
    if (!id) {
      id = "user-" + Math.floor(Math.random() * 1000000);
      localStorage.setItem("bb-user-id", id);
    }
    return id;
  });

  const [viewedIds, setViewedIds] = useState<string[]>(() => {
    const cached = localStorage.getItem("bb-viewed-ids");
    return cached ? JSON.parse(cached) : [];
  });

  const trackProductView = (productId: string) => {
    setViewedIds(prev => {
      if (prev.includes(productId)) return prev;
      const next = [...prev, productId].slice(-20);
      localStorage.setItem("bb-viewed-ids", JSON.stringify(next));
      return next;
    });
  };

  const handleSelectProduct = (product: Product | null) => {
    setSelectedProduct(product);
    if (product) {
      trackProductView(product.id);
    }
  };

  // Sync user behavior/interactions database with server
  useEffect(() => {
    if (!userId) return;
    const syncActivity = async () => {
      try {
        await fetch("/api/user/activity", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            viewedProductIds: viewedIds,
            wishlistProductIds: wishlist.map(w => w.id),
            cartProductIds: cart.map(c => c.product.id)
          })
        });
      } catch (err) {
        console.error("Activity sync failed", err);
      }
    };
    const t = setTimeout(syncActivity, 1500);
    return () => clearTimeout(t);
  }, [userId, viewedIds, wishlist, cart]);

  useEffect(() => {
    fetchStoreData();
    
    // Wire up top arrow scroll watcher
    const toggleVisibility = () => {
      if (window.scrollY > 400) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  // Sync state changes with localStorage
  useEffect(() => {
    localStorage.setItem("bb-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("bb-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const fetchStoreData = async () => {
    setLoading(false);
    try {
      // 1. Fetch catalog products
      const pRes = await fetch("/api/products");
      if (pRes.ok) {
        const pData = await pRes.json();
        setProducts(pData);
      }
      
      // 2. Fetch business orders log
      const oRes = await fetch("/api/orders");
      if (oRes.ok) {
        const oData = await oRes.json();
        setOrders(oData);
      }

      // 3. Fetch custom global configurations
      const configRes = await fetch("/api/admin/config");
      if (configRes.ok) {
        const configData = await configRes.json();
        if (configData.paymentSettings) {
          setPaymentSettings(configData.paymentSettings);
        }
        if (configData.dealOfTheDay) {
          setDealOfTheDay(configData.dealOfTheDay);
        }
      }
    } catch (err) {
      console.error("Failed to connect server database. Sandbox variables loaded.", err);
    }
  };

  const handleAddToCart = (product: Product, quantity: number, size: string, color: any) => {
    setCart(prev => {
      // Check if exact size/color already exists in cart queue
      const existingIdx = prev.findIndex(
        item =>
          item.product.id === product.id &&
          item.selectedSize === size &&
          item.selectedColor.name === color.name
      );

      if (existingIdx !== -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedSize: size, selectedColor: color }];
      }
    });
    // Safely dismiss detail modal and navigate straight to checkout desk
    setSelectedProduct(null);
    setView("cart");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleUpdateCartQuantity = (index: number, quantity: number) => {
    setCart(prev => {
      const updated = [...prev];
      updated[index].quantity = quantity;
      return updated;
    });
  };

  const handleRemoveCartItem = (index: number) => {
    setCart(prev => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) {
        return prev.filter(item => item.id !== product.id);
      } else {
        return [...prev, product];
      }
    });
  };

  // Safe category navigation trigger from home page widgets
  const handleNavigateToShopCategory = (categoryName?: string) => {
    setActiveShopCategory(categoryName);
    setView("shop");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div id="blue-butterfly-applet" className="min-h-screen flex flex-col bg-[#050508] text-white relative selection:bg-[#00d2ff] selection:text-black">
      
      {/* 1. UNIVERSAL STICKY NAVBAR */}
      <header className="fixed top-0 left-0 right-0 z-40 glass-panel border-b border-zinc-900/45 h-16 flex items-center shadow-xl">
        <div id="header-navbar-grid" className="max-w-7xl mx-auto w-full px-4 flex justify-between items-center text-xs uppercase font-mono tracking-widest gap-4">
          
          {/* Glowing blue brand butterfly logo heading */}
          <div
            onClick={() => setView("home")}
            className="flex items-center gap-2 cursor-pointer group text-sm font-semibold select-none shrink-0"
          >
            <img 
              src={brandLogo} 
              alt="Blue Butterfly Brand Logo" 
              className="w-8 h-8 rounded-full border border-[#00d2ff]/30 object-cover shadow-lg shadow-cyan-500/10 group-hover:scale-105 transition-transform"
            />
            <span className="text-white group-hover:text-cyan-400 font-display tracking-widest text-base font-bold transition-colors">
              BLUE BUTTERFLY
            </span>
          </div>

          {/* Desktop navigations */}
          <nav className="hidden md:flex items-center gap-6 text-zinc-400 font-medium font-mono select-none">
            <button
              onClick={() => { setView("home"); setMobileMenuOpen(false); }}
              className={`hover:text-white transition-colors cursor-pointer ${view === "home" ? "text-white font-bold text-[#00d2ff] border-b border-[#00d2ff] pb-1 mt-1" : ""}`}
            >
              Home
            </button>
            <button
              onClick={() => { handleNavigateToShopCategory(undefined); setMobileMenuOpen(false); }}
              className={`hover:text-white transition-colors cursor-pointer ${view === "shop" ? "text-white font-bold text-[#00d2ff] border-b border-[#00d2ff] pb-1 mt-1" : ""}`}
            >
              Shop All
            </button>
            <button
              onClick={() => { setView("ai-stylist"); setMobileMenuOpen(false); }}
              className={`hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${view === "ai-stylist" ? "text-white font-bold text-[#00d2ff] border-b border-[#00d2ff] pb-1 mt-1" : ""}`}
            >
              <Bot size={13} className="text-blue-400" />
              AI Stylist
            </button>
            <button
              onClick={() => { setView("track-order"); setMobileMenuOpen(false); }}
              className={`hover:text-white transition-colors cursor-pointer flex items-center gap-1 ${view === "track-order" ? "text-white font-bold text-[#00d2ff] border-b border-[#00d2ff] pb-1 mt-1" : ""}`}
            >
              Track Invoice
            </button>
            <span className="text-zinc-850">|</span>
            <button
              id="admin-portal-header-btn"
              onClick={() => { setView("admin"); setMobileMenuOpen(false); }}
              className={`hover:text-white text-[10px] text-zinc-500 border border-zinc-850 px-2.5 py-1 rounded transition-colors cursor-pointer uppercase ${view === "admin" ? "border-cyan-400/50 bg-[#0f121d] text-[#00d2ff]" : ""}`}
            >
              Admin System
            </button>
          </nav>

          {/* Right actions (Search, Wishlist dropdowns, Shopping cart drawers) */}
          <div className="flex items-center gap-4 text-zinc-400 shrink-0 select-none">
            
            {/* Global Search box with live suggestions dropdown */}
            <div className="relative hidden lg:block">
              <input
                type="text"
                value={globalSearch}
                placeholder="SEARCH CLOTHING..."
                onChange={(e) => {
                  setGlobalSearch(e.target.value);
                  setView("shop");
                }}
                className="bg-black/95 border border-zinc-900 focus:border-cyan-400 rounded p-1.5 px-3 pl-8 text-[11px] w-48 focus:w-64 text-white uppercase placeholder-zinc-850 focus:outline-none transition-all duration-300 font-mono"
              />
              <Search size={12} className="absolute left-2.5 top-2.5 text-zinc-500" />
              {globalSearch && (
                <button 
                  onClick={() => setGlobalSearch("")} 
                  className="absolute right-2.5 top-2.5 text-zinc-600 hover:text-white text-[9px] font-mono cursor-pointer"
                >
                  Clear
                </button>
              )}

              {/* Dynamic visual matching dropdown list */}
              {globalSearch.trim().length > 0 && products.filter(p => p.name.toLowerCase().includes(globalSearch.toLowerCase()) || p.category.toLowerCase().includes(globalSearch.toLowerCase())).length > 0 && (
                <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto bg-black border border-zinc-900 rounded-lg shadow-2xl shadow-cyan-500/15 p-2 z-50 flex flex-col gap-1.5 backdrop-blur-xl">
                  <div className="p-1.5 text-[9px] text-[#00d2ff] uppercase tracking-widest border-b border-zinc-900 flex justify-between font-mono">
                    <span>Active Matches</span>
                    <span>{products.filter(p => p.name.toLowerCase().includes(globalSearch.toLowerCase()) || p.category.toLowerCase().includes(globalSearch.toLowerCase())).length} Items</span>
                  </div>
                  {products.filter(p => p.name.toLowerCase().includes(globalSearch.toLowerCase()) || p.category.toLowerCase().includes(globalSearch.toLowerCase())).slice(0, 5).map((prod) => (
                    <div
                      key={prod.id}
                      onClick={() => {
                        setSelectedProduct(prod);
                        setGlobalSearch("");
                      }}
                      className="p-1 px-1.5 flex gap-2.5 rounded hover:bg-zinc-950/80 border border-transparent hover:border-zinc-850 cursor-pointer transition-all"
                    >
                      <img src={prod.images[0]} alt={prod.name} className="w-9 h-9 object-cover rounded bg-zinc-950" />
                      <div className="flex flex-col min-w-0 flex-1 justify-center leading-tight">
                        <span className="text-[10px] text-white uppercase font-bold tracking-tight truncate">{prod.name}</span>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[9px] text-zinc-500 font-mono">
                          <span className="text-[#00d2ff]">₹{prod.discountPrice || prod.price}</span>
                          &bull;
                          <span className="uppercase truncate">{prod.category}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div 
                    onClick={() => { setView("shop"); }} 
                    className="p-1.5 pt-2 text-center text-[9px] text-zinc-500 border-t border-zinc-900 hover:text-white uppercase tracking-widest cursor-pointer font-extrabold font-mono"
                  >
                    View All catalog lookup
                  </div>
                </div>
              )}
            </div>

            {/* Shopping cart trigger */}
            <button
              id="shopping-cart-badge-trigger"
              onClick={() => setView("cart")}
              className="relative p-1.5 hover:text-[#00d2ff] transition-all cursor-pointer border border-transparent hover:border-zinc-900 rounded-full hover:bg-zinc-950/20"
              title="View Cart"
            >
              <ShoppingBag size={15} />
              {cart.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-gradient-to-r from-blue-700 to-cyan-400 text-white font-mono text-[9px] font-extrabold w-4 h-4 rounded-full flex items-center justify-center animate-pulse border border-[#050508]">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>

            {/* Wishlist popout preview */}
            <div className="relative group">
              <button
                id="wishlist-badge-trigger"
                className="relative p-1.5 hover:text-[#00d2ff] transition-all cursor-pointer rounded-full"
                title="Your Wishlist"
              >
                <Heart size={15} className={wishlist.length > 0 ? "text-red-500 fill-red-500" : ""} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white font-mono text-[9px] w-3.5 h-3.5 rounded-full flex items-center justify-center border border-[#050508]">
                    {wishlist.length}
                  </span>
                )}
              </button>

              {/* Hover Dropdown panel list */}
              {wishlist.length > 0 && (
                <div id="wishlist-float-pane" className="absolute right-0 top-10 w-60 bg-luxury-slate border border-zinc-900 rounded-lg p-3 invisible group-hover:visible translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 shadow-2xl z-50 glass-panel-heavy">
                  <span className="block border-b border-zinc-850 pb-1.5 mb-2 font-mono text-[10px] uppercase font-bold text-[#00d2ff]">
                    ♥ Wishlisted Release ({wishlist.length})
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {wishlist.map(w => (
                      <div
                        key={w.id}
                        className="flex items-center gap-2 cursor-pointer hover:bg-black/30 p-1 rounded transition-colors border border-transparent hover:border-zinc-900/30"
                        onClick={() => { setSelectedProduct(w); }}
                      >
                        <img src={w.images[0]} alt="" className="w-8 h-8 object-cover rounded" />
                        <span className="truncate text-[10px] text-zinc-100 uppercase py-0.5">{w.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Hamburger menu */}
            <button
              id="mobile-hamburger-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1 hover:text-white transition-colors"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>
        </div>
      </header>

      {/* 2. MOBILE SIDEBAR MENU OVERLAY */}
      {mobileMenuOpen && (
        <div id="mobile-sidebar" className="fixed inset-0 z-30 bg-black/95 backdrop-blur-md pt-20 px-8 flex flex-col gap-6 animate-fade-in font-mono text-sm tracking-widest text-center uppercase">
          <button
            onClick={() => { setView("home"); setMobileMenuOpen(false); }}
            className="py-3.5 border-b border-zinc-900 text-zinc-300 hover:text-white"
          >
            Home Layout
          </button>
          
          <button
            onClick={() => { handleNavigateToShopCategory(undefined); setMobileMenuOpen(false); }}
            className="py-3.5 border-b border-zinc-900 text-zinc-300 hover:text-white"
          >
            Shop Apparel
          </button>
          
          <button
            onClick={() => { setView("ai-stylist"); setMobileMenuOpen(false); }}
            className="py-3.5 border-b border-zinc-900 text-zinc-300 hover:text-white flex items-center justify-center gap-2"
          >
            <Bot size={15} className="text-[#00d2ff]" />
            AI Stylist
          </button>

          <button
            onClick={() => { setView("track-order"); setMobileMenuOpen(false); }}
            className="py-3.5 border-b border-zinc-900 text-zinc-300 hover:text-white"
          >
            Track Invoice
          </button>
          
          <button
            onClick={() => { setView("cart"); setMobileMenuOpen(false); }}
            className="py-3.5 border-b border-zinc-900 text-zinc-300 hover:text-white"
          >
            Shopping Bag ({cart.length})
          </button>

          <button
            onClick={() => { setView("admin"); setMobileMenuOpen(false); }}
            className="py-3.5 text-zinc-550 border border-zinc-850 bg-zinc-950/40 rounded-lg hover:text-[#00d2ff]"
          >
            Terminal Dashboard
          </button>
        </div>
      )}

      {/* 3. CORE SUB-VIEW STATE ROUTER */}
      <main className="flex-1 w-full flex flex-col">
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-40">
            <span className="w-10 h-10 rounded-full border border-cyan-400 bg-cyan-950/20 flex items-center justify-center text-cyan-400 animate-spin font-mono font-bold">
              🦋
            </span>
            <p className="font-mono text-xs text-zinc-500 tracking-wider">LOADING BLUE BUTTERFLY CONSOLE...</p>
          </div>
        ) : view === "home" ? (
          <HomeView
            products={products}
            onSelectProduct={handleSelectProduct}
            onNavigateToShop={handleNavigateToShopCategory}
            dealOfTheDay={dealOfTheDay}
            userId={userId}
          />
        ) : view === "shop" ? (
          <ShopView
            products={products}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            selectedCategoryName={activeShopCategory}
            dealOfTheDay={dealOfTheDay}
          />
        ) : view === "cart" ? (
          <CartView
            cartItems={cart}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            onAddOrder={(newOrder) => {
              setOrders(prev => [newOrder, ...prev]);
              fetchStoreData(); // Refresh product inventory quotas after decrementing on server
            }}
            onNavigateToShop={() => handleNavigateToShopCategory(undefined)}
            paymentSettings={paymentSettings}
            dealOfTheDay={dealOfTheDay}
            products={products}
            onAddToCart={handleAddToCart}
            userId={userId}
          />
        ) : view === "ai-stylist" ? (
          <AIStylistView
            products={products}
            onSelectProduct={handleSelectProduct}
          />
        ) : view === "track-order" ? (
          <TrackOrderView
            onNavigateToShop={() => handleNavigateToShopCategory(undefined)}
            orders={orders}
            onBackToHome={() => setView("home")}
          />
        ) : view === "admin" ? (
          !loggedInAdmin ? (
            <div id="admin-lock-screen" className="flex-1 flex flex-col items-center justify-center p-6 py-28 relative min-h-[70vh]">
              <div className="absolute inset-0 bg-radial-gradient from-blue-950/10 via-transparent to-transparent pointer-events-none"></div>
              
              <div className="max-w-md w-full bg-zinc-950/45 border border-zinc-900 rounded-2xl p-8 backdrop-blur-xl relative z-10 flex flex-col items-center shadow-2xl shadow-cyan-500/5 select-none">
                
                {/* Logo Frame */}
                <div className="relative mb-6">
                  <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-blue-700 to-cyan-400 blur-sm opacity-60 animate-pulse"></div>
                  <img 
                    src={brandLogo} 
                    alt="Blue Butterfly Brand Logo" 
                    className="w-16 h-16 rounded-full border border-cyan-400/40 object-cover relative z-10"
                  />
                </div>

                <div className="text-center mb-6">
                  <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-[#00d2ff]">Requisition Verification</span>
                  <h2 className="font-display text-lg font-bold uppercase tracking-widest text-white mt-1">
                    Authorization Protocol
                  </h2>
                  <p className="text-[10px] text-zinc-500 font-mono mt-1 uppercase font-semibold">INTERNAL OPERATIONS ONLY &bull; SECURE CHANNELS</p>
                </div>

                {loginError && (
                  <div className="w-full mb-4 p-3 rounded-lg bg-red-950/20 border border-red-900/30 text-red-400 font-mono text-[11px] text-center">
                    ⚠ SECURITY REJECTED: {loginError.toUpperCase()}
                  </div>
                )}

                <form onSubmit={handleAdminLoginSubmit} className="w-full flex flex-col gap-4 font-mono text-xs">
                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold">Admin Identifier</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={adminUsernameInput}
                        onChange={(e) => setAdminUsernameInput(e.target.value)}
                        placeholder="ENTER USERNAME"
                        className="w-full p-2.5 pl-9 rounded bg-black border border-zinc-850 focus:outline-none focus:border-[#00d2ff] uppercase text-zinc-200 placeholder-zinc-800"
                      />
                      <Shield className="absolute left-3 top-3 text-zinc-650" size={13} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 flex-1">
                    <label className="text-[10px] uppercase tracking-wider text-zinc-400 font-bold font-mono">Cryptographic Key</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={adminPasswordInput}
                        onChange={(e) => setAdminPasswordInput(e.target.value)}
                        placeholder="ENTER PASSWORD"
                        className="w-full p-2.5 pl-9 rounded bg-black border border-zinc-850 focus:outline-none focus:border-[#00d2ff] text-zinc-200 placeholder-zinc-800 animate-none"
                      />
                      <KeyRound className="absolute left-3 top-3 text-zinc-650" size={13} />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingLogin}
                    className="w-full mt-2 py-3 bg-gradient-to-r from-blue-700 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold tracking-widest uppercase transition-all shadow-md hover:shadow-cyan-500/10 cursor-pointer text-center flex items-center justify-center gap-1.8 disabled:opacity-50"
                  >
                    {isSubmittingLogin ? "CONNECTING..." : "INITIATE PROTOCOLS"}
                  </button>
                </form>

                <div className="mt-6 flex items-center gap-1.5 text-[9px] text-zinc-650 tracking-wide font-mono">
                  <Lock size={10} />
                  <span>256bit SHIELD ENCRYPTION ENGAGED</span>
                </div>
              </div>
            </div>
          ) : (
            <AdminDashboard
              products={products}
              orders={orders}
              loggedInAdmin={loggedInAdmin}
              onLogout={handleAdminLogout}
              onRefreshData={fetchStoreData}
              onUpdateOrderStatus={(id, status) => {
                setOrders(prev => prev.map(o => o.id === id ? { ...o, orderStatus: status } : o));
              }}
              onDeleteOrder={(id) => {
                setOrders(prev => prev.filter(o => o.id !== id));
              }}
              onAddProduct={(newProd) => {
                setProducts(prev => [...prev, newProd]);
              }}
              onEditProduct={(id, edits) => {
                setProducts(prev => prev.map(p => p.id === id ? { ...p, ...edits } : p));
              }}
              onDeleteProduct={(id) => {
                setProducts(prev => prev.filter(p => p.id !== id));
              }}
              paymentSettings={paymentSettings}
              onUpdatePaymentSettings={setPaymentSettings}
              dealOfTheDay={dealOfTheDay}
              onUpdateDealOfTheDay={setDealOfTheDay}
            />
          )
        ) : null}
      </main>

      {/* 3.1 GORGEOUS GLOWING PLACE ORDER BAR */}
      {cart.length > 0 && (
        <div id="glowing-bottom-bar" className="fixed bottom-0 left-0 right-0 z-40 bg-[#050508]/95 border-t border-[#00d2ff]/60 p-4.5 shadow-[0_-15px_30px_rgba(0,210,255,0.25)] backdrop-blur-md transition-all duration-300 select-none">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-xs">
            <div className="flex items-center gap-3.5">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[#00d2ff]"></span>
              </span>
              <div className="text-center sm:text-left">
                <span className="text-[10px] text-cyan-400 font-extrabold tracking-widest uppercase">READY TO SHIP &bull; LIMITED PRODUCTS RESERVED</span>
                <p className="text-zinc-300 text-xs font-sans mt-0.5">You have {cart.reduce((sum, item) => sum + item.quantity, 0)} item(s) pending inside your wardrobe bag.</p>
              </div>
            </div>
            
            <button
              onClick={() => {
                setSelectedProduct(null);
                setView("cart");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 text-white font-extrabold uppercase tracking-widest rounded-lg transition-transform hover:scale-103 shadow-[0_0_20px_rgba(0,210,255,0.4)] cursor-pointer text-center"
            >
              ⚡ PROCEED TO PLACE ORDER &rarr;
            </button>
          </div>
        </div>
      )}

      {/* 4. PRODUCT DETAILED CARD SNAP-IN MODAL */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onAddToWishlist={handleToggleWishlist}
          isWishlisted={wishlist.some(item => item.id === selectedProduct.id)}
          dealOfTheDay={dealOfTheDay}
          userId={userId}
        />
      )}

      {/* 5. GORGEOUS STYLISH FOOTER */}
      <footer className="bg-[#030305] border-t border-zinc-950 py-16 px-4 font-sans text-xs text-zinc-500 mt-auto select-none">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 md:grid-cols-4 gap-10 font-sans leading-relaxed">
          
          {/* Logo & Info column */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 group text-sm font-semibold uppercase tracking-widest text-white">
              <img 
                src={brandLogo} 
                alt="Blue Butterfly Brand Logo" 
                className="w-10 h-10 rounded-full border border-cyan-400/30 object-cover shadow shadow-cyan-500/10"
              />
              <strong className="font-display tracking-widest text-[#00d2ff] font-bold">BLUE BUTTERFLY</strong>
            </div>
            
            <p className="font-light pr-4 max-w-xs text-[11px] leading-relaxed">
              International premium luxury design base producing limited capsule drops. High-density embroidery, double stitches, and bio-reflective silhouettes since 2026.
            </p>

            <div className="flex gap-3 text-zinc-400 mt-2">
              <a href="https://instagram.com" target="_blank" className="p-2 bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 rounded-full transition-all">
                <Instagram size={14} />
              </a>
              <a href="mailto:bluebutterflytechofficial@gmail.com" className="p-2 bg-zinc-950 hover:bg-zinc-900 border border-zinc-900 hover:border-zinc-800 rounded-full transition-all">
                <Mail size={14} />
              </a>
            </div>
          </div>

          {/* Quick links to categories */}
          <div className="flex flex-col gap-3">
            <h4 className="font-mono text-[10px] uppercase font-bold tracking-widest text-zinc-300">Capsule Categories</h4>
            <div className="flex flex-col gap-1.8 text-[11px]">
              <button onClick={() => handleNavigateToShopCategory("Oversized T-Shirts")} className="w-fit text-left hover:text-white transition-colors duration-200 cursor-pointer">Oversized T-Shirts</button>
              <button onClick={() => handleNavigateToShopCategory("Hoodies")} className="w-fit text-left hover:text-white transition-colors duration-200 cursor-pointer">Plush Hoodies Releases</button>
              <button onClick={() => handleNavigateToShopCategory("Shirts")} className="w-fit text-left hover:text-white transition-colors duration-200 cursor-pointer">Silk casual Shirts</button>
              <button onClick={() => handleNavigateToShopCategory("Jackets")} className="w-fit text-left hover:text-white transition-colors duration-200 cursor-pointer">Waterproof shell Jackets</button>
              <button onClick={() => handleNavigateToShopCategory("Pants")} className="w-fit text-left hover:text-white transition-colors duration-200 cursor-pointer">Tactical Cargo Pants</button>
            </div>
          </div>

          {/* Business contact info column */}
          <div className="flex flex-col gap-3 font-mono">
            <h4 className="text-[10px] uppercase font-bold tracking-widest text-zinc-300">Merchandising Desk</h4>
            <div className="space-y-2 text-[11px] font-sans">
              <p className="flex items-center gap-2"><Mail size={13} className="text-[#00d2ff]" /> bluebutterflytechofficial@gmail.com</p>
              <p className="flex items-center gap-2"><Phone size={13} className="text-[#00d2ff]" /> +91 9080873605</p>
              <p className="flex items-center gap-2"><MapPin size={13} className="text-[#00d2ff]" /> Chennai, Tamil Nadu, India</p>
            </div>
          </div>

          {/* Brand warranty column */}
          <div className="flex flex-col gap-3 leading-relaxed">
            <h4 className="font-mono text-[10px] uppercase font-bold tracking-widest text-zinc-300">Warranty Term Details</h4>
            <p className="text-[11px] font-light">
              All blue butterfly prints are guaranteed for **up to 100 machine washes**. Fast express checkout available with secure 18% GST invoice generation and instant WhatsApp order fulfillment tracking protocols.
            </p>
            <span className="text-[10px] font-mono text-[#00d2ff] bg-cyan-950/20 p-2.5 rounded border border-[#00d2ff]/20 w-fit">
              ★ SEED v1.4 LIVE AUDIT
            </span>
          </div>

        </div>

        {/* Outer footer credits box */}
        <div className="max-w-7xl mx-auto w-full text-center border-t border-zinc-900 mt-12 pt-8 text-[10px] font-mono tracking-widest flex flex-col sm:flex-row justify-between items-center gap-4">
          <span>&copy; 2026 BLUE BUTTERFLY APPAREL CO. ALL RIGHTS RESERVED.</span>
          <span className="text-[#00d2ff] uppercase tracking-widest font-bold font-mono">DEVELOPED BY POONTHAMILZHAN</span>
        </div>
      </footer>

      {/* 6. SCROLL TO TOP FLOATING BUTTON ACTION */}
      {showScrollTop && (
        <button
          onClick={() => { window.scrollTo({ top: 0, behavior: "smooth" }); }}
          className="fixed bottom-6 right-6 p-3 bg-gradient-to-r from-blue-700 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white rounded-full hover:scale-110 shadow-2xl z-50 transition-all border border-[#00d2ff]/40 animate-pulse"
          title="Scroll to Top"
        >
          <ArrowUp size={16} />
        </button>
      )}

    </div>
  );
}
