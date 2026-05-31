import { useState, useEffect } from "react";
import { Product, getProductPrice, isDealActive } from "../types";
import { Search, Filter, SlidersHorizontal, Grid, Star, ShoppingBag, Eye, RefreshCw, Undo, HelpCircle } from "lucide-react";

interface ShopViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number, size: string, color: any) => void;
  selectedCategoryName?: string;
  dealOfTheDay?: any;
}

function FlashCountdown({ endTime }: { endTime: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now();
      const target = new Date(endTime).getTime();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft("EXPIRED");
      } else {
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hrs}h ${mins}m ${secs}s`);
      }
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  if (timeLeft === "EXPIRED") return null;

  return (
    <span className="px-2 py-0.5 bg-red-950/90 text-[8px] font-mono tracking-widest uppercase text-red-400 border border-red-500/40 rounded flex items-center gap-1 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.2)]">
      <span className="w-1 h-1 rounded-full bg-red-400" />
      FLASH: {timeLeft}
    </span>
  );
}

export default function ShopView({ products, onSelectProduct, onAddToCart, selectedCategoryName, dealOfTheDay }: ShopViewProps) {
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(selectedCategoryName || "All");
  const [selectedSize, setSelectedSize] = useState("All");
  const [selectedColor, setSelectedColor] = useState("All");
  const [priceRange, setPriceRange] = useState(6000);
  const [sortBy, setSortBy] = useState("Popularity");
  const [viewCols, setViewCols] = useState(3);

  // Synchronize category selection state from parent navigation triggers
  useEffect(() => {
    if (selectedCategoryName) {
      setSelectedCategory(selectedCategoryName);
    }
  }, [selectedCategoryName]);

  // Aggregate and filter lists dynamically based on multiple parameters
  useEffect(() => {
    let result = [...products];

    // Search query query filter
    if (searchQuery) {
      result = result.filter(
        p =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "All") {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Apparel size filter
    if (selectedSize !== "All") {
      result = result.filter(p => p.sizes.includes(selectedSize));
    }

    // Color code tag filter
    if (selectedColor !== "All") {
      result = result.filter(p => p.colors.some(c => c.name === selectedColor));
    }

    // Maximum pricing bound filter
    result = result.filter(p => {
      const price = getProductPrice(p, dealOfTheDay);
      return price <= priceRange;
    });

    // Sort order mapping
    if (sortBy === "Popularity") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "Price low-to-high") {
      result.sort((a, b) => {
        const pA = getProductPrice(a, dealOfTheDay);
        const pB = getProductPrice(b, dealOfTheDay);
        return pA - pB;
      });
    } else if (sortBy === "Price high-to-low") {
      result.sort((a, b) => {
        const pA = getProductPrice(a, dealOfTheDay);
        const pB = getProductPrice(b, dealOfTheDay);
        return pB - pA;
      });
    } else if (sortBy === "Newest") {
      result.sort((a, b) => (b.isNew ? 1 : a.isNew ? -1 : 0));
    }

    setFilteredProducts(result);
  }, [products, searchQuery, selectedCategory, selectedSize, selectedColor, priceRange, sortBy, dealOfTheDay]);

  const categories = ["All", "T-Shirts", "Oversized T-Shirts", "Hoodies", "Shirts", "Pants", "Jackets"];
  const sizes = ["All", "S", "M", "L", "XL", "XXL", "30", "32", "34", "36"];
  
  // Extract all distinct color strings across entire mock catalogue
  const colorsList = ["All", "Midnight Black", "Cobalt Blue", "Cyber Purple", "Dark Void", "Neon Slate", "Electric Blue", "Silky Charcoal", "Pitch Onyx", "Navy Electric", "Urban Steel", "Core White"];

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedSize("All");
    setSelectedColor("All");
    setPriceRange(6000);
    setSortBy("Popularity");
  };

  const currentCategoryCount = (cat: string) => {
    if (cat === "All") return products.length;
    return products.filter(p => p.category === cat).length;
  };

  return (
    <div id="shop-view-grid" className="w-full flex pt-16 bg-[#050508] text-white min-h-screen">
      <div className="max-w-7xl mx-auto w-full px-4 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Left Column: Glassmorphic Custom Control Sidebar */}
        <aside className="w-full md:w-64 flex flex-col gap-6 shrink-0">
          
          {/* Header Reset Box */}
          <div className="flex justify-between items-center py-2.5 border-b border-zinc-900 font-mono">
            <span className="text-xs uppercase font-bold tracking-widest text-[#00d2ff] flex items-center gap-1.5">
              <SlidersHorizontal size={14} />
              Refinement Grids
            </span>
            <button
              onClick={resetFilters}
              className="text-[10px] uppercase text-zinc-500 hover:text-white flex items-center gap-1 transition-colors"
            >
              <Undo size={11} />
              Reset
            </button>
          </div>

          {/* Search Box inputs */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">Search release</label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="butterfly, oversized, fleece..."
                className="w-full p-2.5 pl-8 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-400 font-mono uppercase text-[#00d2ff] placeholder-zinc-700"
              />
              <Search className="absolute left-2.5 top-3 text-zinc-650" size={13} />
            </div>
          </div>

          {/* Category Filter list options */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">Outfit Categories</label>
            <div className="flex flex-col gap-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex justify-between items-center py-1.5 px-2.5 rounded text-xs transition-colors text-left ${
                    selectedCategory === cat
                      ? "bg-cyan-950/40 border-l-2 border-[#00d2ff] text-white font-semibold"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900/40"
                  }`}
                >
                  <span className="truncate">{cat}</span>
                  <span className="font-mono text-[10px] text-zinc-500 bg-black/60 px-1.5 py-0.5 rounded">
                    {currentCategoryCount(cat)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Pricing bounds input ranges */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              <span>Max Price</span>
              <span className="text-white font-semibold">₹{priceRange}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="6000"
              step="100"
              value={priceRange}
              onChange={e => setPriceRange(Number(e.target.value))}
              className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
            />
            <div className="flex justify-between text-[9px] font-mono text-zinc-600">
              <span>₹1000</span>
              <span>₹6000</span>
            </div>
          </div>

          {/* Sizing guides list */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">Tapered Sizes</label>
            <div className="grid grid-cols-4 gap-1">
              {sizes.map(sz => (
                <button
                  key={sz}
                  onClick={() => setSelectedSize(sz)}
                  className={`py-1 rounded text-[10px] font-mono transition-colors text-center border ${
                    selectedSize === sz
                      ? "bg-cyan-950/40 border-cyan-400 text-cyan-400 font-bold"
                      : "border-zinc-900 bg-zinc-950 text-zinc-500 hover:border-zinc-650 hover:text-white"
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color tag filters */}
          <div className="flex flex-col gap-2">
            <label className="text-[11px] font-mono uppercase text-zinc-400 tracking-wider">Vibe Tones</label>
            <div className="flex flex-wrap gap-1">
              {colorsList.map(col => (
                <button
                  key={col}
                  onClick={() => setSelectedColor(col)}
                  className={`px-2 py-0.8 text-[10px] font-mono border rounded transition-all ${
                    selectedColor === col
                      ? "border-cyan-400 text-white bg-cyan-950/40"
                      : "border-zinc-800 text-zinc-500 hover:border-zinc-500 hover:text-white"
                  }`}
                >
                  {col}
                </button>
              ))}
            </div>
          </div>

        </aside>

        {/* Right Column: Listing bento grid display */}
        <main className="flex-1 flex flex-col gap-6">
          
          {/* Header parameters panel */}
          <div className="flex flex-col sm:flex-row justify-between items-center bg-[#0a0c10] border border-zinc-900 rounded-xl p-4 gap-4">
            
            {/* Status indicators */}
            <div className="flex items-center gap-2 font-mono text-xs">
              <span className="text-zinc-500">Filters:</span>
              <span className="text-[#00d2ff] font-semibold">{filteredProducts.length}</span>
              <span className="text-zinc-600">items of</span>
              <span className="text-white font-medium">{products.length} catalog total</span>
            </div>

            {/* Sorter mapping selection */}
            <div className="flex items-center gap-3 font-mono">
              <span className="text-xs text-zinc-500 uppercase tracking-widest whitespace-nowrap">Sort Releases:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="bg-black border border-zinc-800 text-zinc-300 rounded px-2 py-1 text-xs focus:outline-none focus:border-cyan-400 font-sans"
              >
                <option value="Popularity">Top Rated (Popular)</option>
                <option value="Price low-to-high">Price: Low - High</option>
                <option value="Price high-to-low">Price: High - Low</option>
                <option value="Newest">New Arrivals First</option>
              </select>
            </div>

          </div>

          {/* Sub-results warning */}
          {filteredProducts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 bg-black/40 border border-dashed border-zinc-900 rounded-2xl p-6 text-center max-w-xl mx-auto w-full gap-4">
              <HelpCircle size={40} className="text-[#3b82f6] animate-pulse" />
              <div>
                <h3 className="text-lg font-mono uppercase font-bold text-white mb-1">Grid Pattern Empty</h3>
                <p className="text-xs text-zinc-500 leading-relaxed font-sans">
                  No streetwear releases match your exact filter combination. Try resetting pricing bounds or select a broader apparel size catalog.
                </p>
              </div>
              <button
                onClick={resetFilters}
                className="py-2 px-5 bg-zinc-900 hover:bg-zinc-800 text-xs font-mono font-semibold uppercase tracking-wider rounded border border-zinc-800 text-white transition-all cursor-pointer"
              >
                Clear All Barriers
              </button>
            </div>
          )}

          {/* Apparel Bento Grids */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map(p => {
              const isFlashDeal = p.id === dealOfTheDay?.productId && isDealActive(dealOfTheDay);
              const mainPrice = getProductPrice(p, dealOfTheDay);
              return (
                <div
                  key={p.id}
                  className={`group relative flex flex-col rounded-xl overflow-hidden glass-panel border transition-all duration-300 ${
                    isFlashDeal 
                      ? "border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.05)] hover:border-red-500/50 hover:shadow-[0_0_25px_rgba(239,68,68,0.15)]" 
                      : "border-zinc-805 hover:border-cyan-500/30 hover:shadow-2xl hover:shadow-cyan-950/20"
                  } hover:-translate-y-1.5`}
                >
                  
                  {/* Image container & overlay indices */}
                  <div className="relative aspect-square overflow-hidden bg-black/20">
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                    />
                    {p.images[1] && (
                      <img
                        src={p.images[1]}
                        alt={p.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700"
                      />
                    )}
                    
                    {/* Hot labels */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 pointer-events-none">
                      {isFlashDeal && (
                        <FlashCountdown endTime={dealOfTheDay.endTime} />
                      )}
                      {p.isNew && (
                        <span className="px-2 py-0.5 bg-cyan-950/80 text-[8px] font-mono tracking-widest uppercase text-cyan-400 border border-cyan-800/40 rounded">
                          SEASON FRESH
                        </span>
                      )}
                      {p.isTrending && (
                        <span className="px-2 py-0.5 bg-blue-950/80 text-[8px] font-mono tracking-widest uppercase text-blue-400 border border-blue-800/40 rounded">
                          HOT BLOCK
                        </span>
                      )}
                      {p.stock === 0 ? (
                        <span className="px-2 py-0.5 bg-red-950/80 text-[8px] font-mono tracking-widest uppercase text-red-500 border border-red-800/40 rounded">
                          SOLD OUT
                        </span>
                      ) : p.stock <= 5 ? (
                        <span className="px-2 py-0.5 bg-amber-950/80 text-[8px] font-mono tracking-widest uppercase text-amber-400 border border-amber-800/40 rounded">
                          LOW CORE
                        </span>
                      ) : null}
                    </div>

                    {/* Fast Overlay Interactive Buttons for premium clicks */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                      <button
                        title="Quick details preview"
                        onClick={() => onSelectProduct(p)}
                        className="p-3 bg-[#11141d]/90 text-[#00d2ff] border border-[#00d2ff]/40 rounded-full hover:bg-black hover:scale-110 transition-all shadow-lg"
                      >
                        <Eye size={16} />
                      </button>
                      
                      {p.stock > 0 && (
                        <button
                          title="Add instantly"
                          onClick={() => onAddToCart(p, 1, p.sizes[0], p.colors[0])}
                          className="p-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white rounded-full hover:from-blue-500 hover:to-cyan-400 hover:scale-110 transition-all shadow-lg border border-cyan-400/30"
                        >
                          <ShoppingBag size={16} />
                        </button>
                      )}
                    </div>

                  </div>

                  {/* Informational detailed bottom grid section */}
                  <div className="p-4 flex flex-col gap-1.5 bg-black/10">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                      {p.category}
                    </span>

                    <h3
                      onClick={() => onSelectProduct(p)}
                      className="font-display font-medium text-base tracking-tight text-white hover:text-[#00d2ff] cursor-pointer transition-colors truncate"
                    >
                      {p.name}
                    </h3>

                    {/* Prices list and core review values */}
                    <div className="flex justify-between items-baseline mt-1 font-mono">
                      <div className="flex gap-2.5 items-center">
                        <span className={`text-base font-bold ${isFlashDeal ? "text-red-400 font-mono font-black" : "text-white"}`}>₹{mainPrice}</span>
                        {p.price > mainPrice && (
                          <span className="text-xs text-zinc-600 line-through">₹{p.price}</span>
                        )}
                        {isFlashDeal && dealOfTheDay?.discountPercentage && (
                          <span className="text-[10px] text-red-500 font-bold bg-red-950/10 border border-red-900/30 px-1 rounded">-{dealOfTheDay.discountPercentage}%</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-[10px] text-yellow-500 bg-yellow-950/20 px-1.5 py-0.5 rounded border border-yellow-900/10">
                        <Star size={9} className="fill-yellow-500 text-yellow-500" />
                        <span>{p.rating}</span>
                      </div>
                    </div>

                    {/* Sizing tags strip */}
                    <div className="flex gap-1.5 mt-2 flex-wrap text-zinc-500 select-none">
                      {p.sizes.slice(0, 5).map(sz => (
                        <span key={sz} className="text-[8px] font-mono bg-[#0f1118] px-1.5 py-0.5 rounded border border-zinc-900">
                          {sz}
                        </span>
                      ))}
                      {p.sizes.length > 5 && (
                        <span className="text-[8px] font-mono bg-[#0f1118] px-1 py-0.5 rounded text-zinc-600">
                          +{p.sizes.length - 5}
                        </span>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>

        </main>

      </div>
    </div>
  );
}
