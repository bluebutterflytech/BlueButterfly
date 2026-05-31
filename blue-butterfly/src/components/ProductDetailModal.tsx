import React, { useState, useEffect } from "react";
import { Product, Review, getProductPrice, isDealActive } from "../types";
import { X, Star, ShoppingBag, Send, PhoneCall, Check, Truck, ShieldCheck, Heart } from "lucide-react";

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, size: string, color: any) => void;
  onAddToWishlist: (product: Product) => void;
  isWishlisted: boolean;
  dealOfTheDay?: any;
  userId?: string;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onAddToWishlist,
  isWishlisted,
  dealOfTheDay,
  userId
}: ProductDetailModalProps) {
  const [currentProduct, setCurrentProduct] = useState(product);
  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newReview, setNewReview] = useState({ userName: "", rating: 5, comment: "" });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [addedMessage, setAddedMessage] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // WhatsApp Order input state
  const [showWhatsAppForm, setShowWhatsAppForm] = useState(false);
  const [waName, setWaName] = useState("");
  const [waAddress, setWaAddress] = useState("");
  const [waPhone, setWaPhone] = useState("");

  const [recs, setRecs] = useState<Product[]>([]);
  const [stylistTip, setStylistTip] = useState("");
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    setCurrentProduct(product);
  }, [product]);

  useEffect(() => {
    setActiveImage(currentProduct.images[0]);
    setSelectedSize(currentProduct.sizes[0]);
    setSelectedColor(currentProduct.colors[0]);
    setQuantity(1);
    fetchReviews();
  }, [currentProduct]);

  useEffect(() => {
    if (!userId) return;
    const fetchRecs = async () => {
      setLoadingRecs(true);
      try {
        const res = await fetch("/api/user/recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId })
        });
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            const filtered = (data.recommendations || []).filter((p: Product) => p.id !== currentProduct.id).slice(0, 3);
            setRecs(filtered);
            setStylistTip(data.stylistComment || "");
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingRecs(false);
      }
    };
    fetchRecs();
  }, [userId, currentProduct.id]);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`/api/reviews/${currentProduct.id}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (err) {
      console.error("Error fetching reviews", err);
    }
  };

  const isFlashDeal = currentProduct.id === dealOfTheDay?.productId && isDealActive(dealOfTheDay);
  const finalPrice = getProductPrice(currentProduct, dealOfTheDay);

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReview.userName || !newReview.comment) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/reviews/${product.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newReview)
      });
      if (res.ok) {
        setNewReview({ userName: "", rating: 5, comment: "" });
        fetchReviews();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAddToCart = () => {
    onAddToCart(product, quantity, selectedSize, selectedColor);
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
    }, 2000);
  };

  // WhatsApp direct formatting order dispatcher
  const handleWhatsAppOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!waName || !waAddress || !waPhone) {
      alert("Please provide the delivery details for your WhatsApp invoice booking.");
      return;
    }

    const price = product.discountPrice || product.price;
    const formattedText = `Hello Blue Butterfly,
I want to order:

Product: ${product.name}
Size: ${selectedSize}
Color: ${selectedColor.name}
Quantity: ${quantity}
Price: ₹${price}

Customer Name: ${waName}
Customer Address: ${waAddress}
Phone Number: ${waPhone}

Send message to:
+91 9080873605`;

    const cleanPhone = "919080873605";
    const waUrl = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(formattedText)}`;
    window.open(waUrl, "_blank");
    setShowWhatsAppForm(false);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setMousePos({ x, y });
  };

  return (
    <div id="product-detail-overlay" className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-luxury-slate border border-zinc-800 rounded-2xl overflow-hidden glass-panel-heavy shadow-2xl my-auto sm:my-8">
        
        {/* Close Button */}
        <button
          id="close-modal-btn"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-zinc-400 hover:text-white bg-black/40 hover:bg-black/80 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Left Column: Image Gallery */}
          <div className="p-6 md:p-8 flex flex-col gap-4 border-r border-zinc-800/40">
            
            {/* Main Interactive Zoomable Image Display */}
            <div 
              id="zoom-image-container"
              className="relative aspect-square rounded-xl overflow-hidden bg-black/40 border border-zinc-800/50 cursor-zoom-in"
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onMouseMove={handleMouseMove}
            >
              <img
                src={activeImage}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-100 ${
                  isZoomed ? "scale-220" : "scale-100"
                }`}
                style={
                  isZoomed
                    ? { transformOrigin: `${mousePos.x}% ${mousePos.y}%` }
                    : undefined
                }
              />
              
              {/* Overlay Badges */}
              <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
                {product.isLimited && (
                  <span className="px-3 py-1 text-[10px] font-mono font-semibold tracking-wider text-cyan-400 bg-cyan-950/80 border border-cyan-800 rounded-full uppercase">
                    Limited Release
                  </span>
                )}
                {product.isNew && (
                  <span className="px-3 py-1 text-[10px] font-mono font-semibold tracking-wider text-blue-400 bg-blue-950/80 border border-blue-800 rounded-full uppercase">
                    New Wave
                  </span>
                )}
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="px-3 py-1 text-[10px] font-mono font-semibold tracking-wider text-red-400 bg-red-950/80 border border-red-800 rounded-full uppercase">
                    Only {product.stock} Left!
                  </span>
                )}
                {product.stock === 0 && (
                  <span className="px-3 py-1 text-[10px] font-mono font-semibold tracking-wider text-zinc-400 bg-zinc-900 border border-zinc-700 rounded-full uppercase">
                    Sold Out
                  </span>
                )}
              </div>
            </div>

            {/* Thumbnail Selection Rows */}
            <div className="flex gap-3 justify-center">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`w-18 h-18 rounded-lg overflow-hidden border-2 transition-all bg-black/40 ${
                    activeImage === img ? "border-cyan-400 shadow-lg" : "border-zinc-800 hover:border-zinc-500"
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            <p className="text-center font-mono text-[11px] text-zinc-500">
              Hover over image to zoom into fabric texture details
            </p>
          </div>

          {/* Right Column: Information Pane */}
          <div className="p-6 md:p-8 flex flex-col gap-6 overflow-y-auto max-h-[85vh]">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-[#00d2ff]">
                {product.category}
              </span>
              <h1 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white mt-1">
                {product.name}
              </h1>
              
              {/* Ratings and Reviews count */}
              <div className="flex items-center gap-2 mt-2">
                <div className="flex text-yellow-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < Math.floor(product.rating) ? "fill-yellow-500" : "text-zinc-700"}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-zinc-400">
                  ({product.rating} | {reviews.length} Customer Reviews)
                </span>
              </div>
            </div>             {/* Pricing Section */}
            <div className="flex flex-col gap-2 py-3 border-y border-white/5 font-mono">
              <div className="flex items-baseline gap-3">
                {product.price > finalPrice ? (
                  <>
                    <span className={`text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${
                      isFlashDeal ? "from-red-400 to-amber-500 neon-glow-red" : "from-cyan-400 to-blue-500 neon-glow-cyan"
                    }`}>
                      ₹{finalPrice}
                    </span>
                    <span className="text-sm line-through text-zinc-500">
                      ₹{product.price}
                    </span>
                    <span className={`text-xs uppercase tracking-widest px-2 py-0.5 rounded border ${
                      isFlashDeal 
                        ? "text-red-400 bg-red-950/20 border-red-900/40 animate-pulse" 
                        : "text-green-400 bg-green-950/20 border-green-900/40"
                    }`}>
                      Save {Math.round(((product.price - finalPrice) / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-bold text-white">
                    ₹{product.price}
                  </span>
                )}
              </div>

              {/* Countdown or active flash sale label banner */}
              {isFlashDeal && (
                <div className="flex items-center gap-2 p-2 bg-red-950/25 border border-red-500/20 rounded-lg max-w-sm mt-1 animate-pulse">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500" />
                  <span className="text-[10px] text-zinc-400 font-sans">
                    FLASH SALE LIVE! Dynamic Countdown updates live on shop shelves.
                  </span>
                </div>
              )}
            </div>

            {/* Structured Product Description */}
            <p className="text-sm text-zinc-300 leading-relaxed font-sans">
              {product.description}
            </p>

            {/* Sizes Selector Options */}
            <div>
              <span className="block font-mono text-xs text-zinc-400 mb-2 uppercase tracking-wide">
                Available Size
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(size => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs font-mono font-semibold rounded-md border transition-all ${
                      selectedSize === size
                        ? "border-[#00d2ff] bg-cyan-950/40 text-white font-bold"
                        : "border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector Circle Pickers */}
            <div>
              <span className="block font-mono text-xs text-zinc-400 mb-2 uppercase tracking-wide">
                Select Color Accent: <strong className="text-zinc-200">{selectedColor.name}</strong>
              </span>
              <div className="flex gap-3">
                {product.colors.map(col => (
                  <button
                    key={col.name}
                    title={col.name}
                    onClick={() => setSelectedColor(col)}
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                      selectedColor.name === col.name ? "border-cyan-400 scale-110" : "border-transparent hover:scale-105"
                    }`}
                    style={{ backgroundColor: col.hex }}
                  >
                    {selectedColor.name === col.name && (
                      <Check size={14} className={col.hex === "#f8fafc" ? "text-black" : "text-white"} />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Controls and Add to Cart Section */}
            <div className="flex flex-col gap-3">
              <span className="block font-mono text-xs text-zinc-400 uppercase tracking-wide">
                Quantity
              </span>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-zinc-800 rounded-md bg-black/40 overflow-hidden font-mono">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800/40"
                  >
                    -
                  </button>
                  <span className="px-4 py-1.5 text-sm text-white">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="px-3 py-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800/40"
                  >
                    +
                  </button>
                </div>

                <button
                  id="add-to-cart-action"
                  onClick={handleAddToCart}
                  disabled={product.stock === 0}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-xs font-mono font-bold uppercase tracking-wider transition-all duration-300 ${
                    product.stock === 0
                      ? "bg-zinc-850 text-zinc-650 cursor-not-allowed border border-white/5"
                      : addedMessage
                      ? "bg-green-600 text-white"
                      : "bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 hover:scale-102 hover:shadow-[0_0_20px_rgba(0,210,255,0.35)] text-white border border-cyan-400/40 cursor-pointer"
                  }`}
                >
                  <ShoppingBag size={16} />
                  {product.stock === 0 ? "Out Of Stock" : addedMessage ? "Added to Cart ✓" : "Add to Order"}
                </button>
              </div>
            </div>

            {/* Direct WhatsApp Invoice Booking System Action */}
            <div className="border-t border-zinc-800/60 pt-5">
              {!showWhatsAppForm ? (
                <button
                  id="whatsapp-purchase-action"
                  disabled={product.stock === 0}
                  onClick={() => setShowWhatsAppForm(true)}
                  className={`w-full flex items-center justify-center gap-2 py-3 px-6 text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-transform hover:scale-101 border shadow-lg ${
                     product.stock === 0
                       ? "bg-[#161619] text-zinc-600 cursor-not-allowed border-zinc-900 shadow-none"
                       : "bg-green-600 hover:bg-green-700 text-white border-green-500/30 shadow-green-950/40 cursor-pointer"
                  }`}
                >
                  <PhoneCall size={16} />
                  {product.stock === 0 ? "Booking Disabled (Sold Out)" : "Quick Booking on WhatsApp"}
                </button>
              ) : (
                <form onSubmit={handleWhatsAppOrder} className="p-4 rounded-xl bg-green-950/20 border border-green-800/40 flex flex-col gap-3 animate-fade-in">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-[11px] font-mono tracking-wide text-green-400 uppercase">
                      Direct WhatsApp Delivery Details
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowWhatsAppForm(false)}
                      className="text-xs text-zinc-500 hover:text-white"
                    >
                      Cancel
                    </button>
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Full Customer Name"
                    value={waName}
                    onChange={e => setWaName(e.target.value)}
                    className="w-full text-xs p-2 rounded bg-black/50 border border-zinc-800 text-white focus:border-green-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Full Delivery Address & Pincode"
                    value={waAddress}
                    onChange={e => setWaAddress(e.target.value)}
                    className="w-full text-xs p-2 rounded bg-black/50 border border-zinc-800 text-white focus:border-green-500 focus:outline-none"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Phone / Contact Number (+91 ...)"
                    value={waPhone}
                    onChange={e => setWaPhone(e.target.value)}
                    className="w-full text-xs p-2 rounded bg-black/50 border border-zinc-800 text-white focus:border-green-500 focus:outline-none"
                  />

                  <button
                    type="submit"
                    className="w-full py-2 bg-green-600 hover:bg-green-500 text-white rounded text-xs font-mono font-bold uppercase tracking-wider"
                  >
                    Open WhatsApp to Order Now
                  </button>
                </form>
              )}
            </div>

            {/* Quick Guarantees & Features */}
            <div className="grid grid-cols-2 gap-3 pt-2 font-mono text-[10px] text-zinc-400">
              <div className="flex items-center gap-2 p-2 rounded bg-black/30 border border-zinc-900">
                <Truck size={14} className="text-[#00d2ff]" />
                <div>
                  <span className="block font-semibold text-white">Express Delivery</span>
                  <span>Ships in 24 Hours</span>
                </div>
              </div>
              <div className="flex items-center gap-2 p-2 rounded bg-black/30 border border-zinc-900">
                <ShieldCheck size={14} className="text-[#00d2ff]" />
                <div>
                  <span className="block font-semibold text-white">Genuine Wear</span>
                  <span>100% Quality Assured</span>
                </div>
              </div>
            </div>

            {/* Product Specifications details */}
            {product.specifications && (
              <div className="border-t border-zinc-800/60 pt-5">
                <span className="block font-mono text-xs text-zinc-400 uppercase tracking-widest mb-2">
                  Specifications
                </span>
                <ul className="list-disc list-inside text-xs text-zinc-300 space-y-1.5 leading-relaxed font-sans">
                  {product.specifications.map((spec, index) => (
                    <li key={index}>{spec}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reviews Section & Submission */}
            <div className="border-t border-zinc-800/60 pt-5">
              <span className="block font-mono text-xs text-zinc-400 uppercase tracking-widest mb-3">
                Customer Reviews ({reviews.length})
              </span>

              {/* Reviews Stack */}
              <div className="flex flex-col gap-4 max-h-60 overflow-y-auto pr-2 mb-4">
                {reviews.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">No reviews yet for this masterpiece. Be the first to share your wear!</p>
                ) : (
                  reviews.map(rev => (
                    <div key={rev.id} className="p-4 rounded-xl bg-zinc-950/40 border border-zinc-900/60 hover:border-[#00d2ff]/30 transition-all font-sans relative flex gap-3 shadow-sm hover:shadow-cyan-950/10">
                      {/* Avatar initial bubble */}
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-950 to-cyan-950/40 flex items-center justify-center text-[10px] font-bold text-cyan-400 font-mono select-none uppercase shrink-0 border border-cyan-400/10">
                        {rev.userName ? rev.userName.slice(0, 1) : "B"}
                      </div>
                      
                      {/* Review details */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1 gap-1.5 flex-wrap">
                          <span className="text-xs text-zinc-200 font-bold tracking-tight uppercase">{rev.userName}</span>
                          <span className="text-[9px] font-mono text-zinc-500 select-none">{rev.date}</span>
                        </div>
                        <div className="flex text-yellow-500 mb-1.5 gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              size={10}
                              className={i < rev.rating ? "fill-yellow-500 text-yellow-500" : "text-zinc-800"}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-zinc-400 font-light leading-relaxed break-words">{rev.comment}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Review Form */}
              <form onSubmit={submitReview} className="flex flex-col gap-2.5 p-3 rounded-xl bg-black/30 border border-zinc-900">
                <span className="text-[11px] font-mono uppercase tracking-wide text-zinc-400">Add Product Rating</span>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    value={newReview.userName}
                    onChange={e => setNewReview({ ...newReview, userName: e.target.value })}
                    className="p-2 text-xs rounded bg-black/60 border border-zinc-800 text-white focus:outline-none focus:border-cyan-400"
                  />
                  <select
                    value={newReview.rating}
                    onChange={e => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                    className="p-2 text-xs rounded bg-black/60 border border-zinc-800 text-white focus:outline-none focus:border-cyan-400 font-mono"
                  >
                    <option value={5}>5 Stars (Excellent)</option>
                    <option value={4}>4 Stars (Very Good)</option>
                    <option value={3}>3 Stars (Good)</option>
                    <option value={2}>2 Stars (Fair)</option>
                    <option value={1}>1 Star (Poor)</option>
                  </select>
                </div>
                <input
                  type="text"
                  required
                  placeholder="Review comments here..."
                  value={newReview.comment}
                  onChange={e => setNewReview({ ...newReview, comment: e.target.value })}
                  className="p-2 text-xs rounded bg-black/60 border border-zinc-800 text-white focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="py-2 bg-zinc-800 hover:bg-cyan-550 hover:text-black hover:bg-cyan-400 text-white text-[10px] font-mono font-bold uppercase tracking-widest rounded transition-all"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* Recommendation Row */}
        {recs.length > 0 && (
          <div className="border-t border-zinc-900 p-6 bg-zinc-950/25">
            <div className="flex flex-col gap-1 mb-4">
              <span className="font-mono text-[9px] uppercase tracking-widest text-[#00d2ff]">Neural Pairing Engine</span>
              <h4 className="font-display font-medium text-xs tracking-tight text-white uppercase">SIMILAR STYLING PAIRINGS FOR {currentProduct.name}</h4>
              {stylistTip && (
                <p className="text-[10px] text-zinc-500 font-mono italic">"{stylistTip}"</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {recs.map(p => {
                const pPrice = getProductPrice(p, dealOfTheDay);
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setCurrentProduct(p);
                    }}
                    className="group flex gap-3 cursor-pointer p-2.5 rounded-lg bg-[#07070a]/80 border border-zinc-900 hover:border-cyan-500/30 transition-all text-left"
                  >
                    <img src={p.images[0]} alt={p.name} className="w-12 h-12 rounded object-cover" />
                    <div className="flex flex-col justify-center min-w-0">
                      <h5 className="text-[11px] font-medium text-white truncate group-hover:text-[#00d2ff] transition-colors">{p.name}</h5>
                      <span className="font-mono text-[9px] text-zinc-500">{p.category}</span>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="font-mono text-[10px] font-bold text-white">₹{pPrice}</span>
                        {p.price > pPrice && (
                          <span className="font-mono text-[8px] text-zinc-650 line-through">₹{p.price}</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
