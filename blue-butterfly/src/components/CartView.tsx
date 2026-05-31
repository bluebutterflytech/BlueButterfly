import React, { useState, useEffect } from "react";
import { CartItem, Product, Order, Coupon, getProductPrice, isDealActive } from "../types";
import { Trash2, ShoppingCart, Percent, ArrowLeft, CreditCard, Landmark, Truck, ShieldCheck, Ticket, Download, Sparkles, CheckCircle, Clock, Lock } from "lucide-react";

interface CartViewProps {
  cartItems: CartItem[];
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onClearCart: () => void;
  onAddOrder: (order: Order) => void;
  onNavigateToShop: () => void;
  paymentSettings?: {
    upiId?: string;
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    payeeName?: string;
  };
  dealOfTheDay?: any;
  products?: Product[];
  onAddToCart?: (product: Product, qty: number, size: string, color: any) => void;
  userId?: string;
}

export default function CartView({
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onAddOrder,
  onNavigateToShop,
  paymentSettings,
  dealOfTheDay,
  products,
  onAddToCart,
  userId
}: CartViewProps) {
  const [couponCode, setCouponCode] = useState("");
  const [activeCoupon, setActiveCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const [recs, setRecs] = useState<Product[]>([]);
  const [stylistTip, setStylistTip] = useState("");
  const [loadingRecs, setLoadingRecs] = useState(false);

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
            const cartItemIds = cartItems.map(item => item.product.id);
            const filtered = (data.recommendations || []).filter((p: Product) => !cartItemIds.includes(p.id)).slice(0, 3);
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
  }, [userId, cartItems]);

  // Checkout inputs
  const [custName, setCustName] = useState("");
  const [custEmail, setCustEmail] = useState("");
  const [custPhone, setCustPhone] = useState("");
  const [custAddress, setCustAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"Razorpay" | "UPI" | "COD">("UPI");
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<Order | null>(null);

  // Simulated Payment Gateways state
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [razorpayCard, setRazorpayCard] = useState("");
  const [razorpayExpiry, setRazorpayExpiry] = useState("");
  const [razorpayCVV, setRazorpayCVV] = useState("");
  const [razorpayOTP, setRazorpayOTP] = useState("");
  const [razorpayStep, setRazorpayStep] = useState<"card" | "otp">("card");

  const [showUPIModal, setShowUPIModal] = useState(false);
  const [isUPIPaid, setIsUPIPaid] = useState(false);
  const [upiFeedbackMsg, setUpiFeedbackMsg] = useState("");
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  const handleCopyUPI = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUPI(true);
    setTimeout(() => setCopiedUPI(false), 2000);
  };

  const handleCopyBank = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  // Financial calculations
  const subtotal = cartItems.reduce((sum, item) => {
    const price = item.product.discountPrice || item.product.price;
    return sum + price * item.quantity;
  }, 0);

  const discountAmount = activeCoupon ? parseFloat(((subtotal * activeCoupon.discountPercentage) / 100).toFixed(2)) : 0;
  const gstEstimate = parseFloat(((subtotal - discountAmount) * 0.18).toFixed(2)); // 18% GST support
  const totalAmount = parseFloat((subtotal - discountAmount + gstEstimate).toFixed(2));

  const handleApplyCoupon = () => {
    setCouponError("");
    setCouponSuccess("");
    const codeUpper = couponCode.trim().toUpperCase();

    if (codeUpper === "BUTTERFLY20") {
      if (subtotal >= 1500) {
        setActiveCoupon({ code: "BUTTERFLY20", discountPercentage: 20, minSpend: 1500 });
        setCouponSuccess("🦋 Success! 20% Discount applied to your luxury cart.");
      } else {
        setCouponError("Butterfly20 requires a minimum spend of ₹1500.");
      }
    } else if (codeUpper === "NEON15") {
      if (subtotal >= 1000) {
        setActiveCoupon({ code: "NEON15", discountPercentage: 15, minSpend: 1000 });
        setCouponSuccess("⚡ Success! 15% Discount applied successfully.");
      } else {
        setCouponError("Neon15 coupon requires a minimum spend of ₹1000.");
      }
    } else if (codeUpper === "STREETSTYLE") {
      if (subtotal >= 500) {
        setActiveCoupon({ code: "STREETSTYLE", discountPercentage: 10, minSpend: 500 });
        setCouponSuccess("✓ Success! 10% Street-creds discount applied.");
      } else {
        setCouponError("Streetstyle coupon requires a minimum spend of ₹500.");
      }
    } else {
      setCouponError("Invalid butterfly capsule code. Try BUTTERFLY20 or NEON15.");
    }
  };

  const submitBookingOrder = async () => {
    const orderItems = cartItems.map(item => ({
      id: item.product.id,
      name: item.product.name,
      price: item.product.discountPrice || item.product.price,
      quantity: item.quantity,
      size: item.selectedSize,
      color: item.selectedColor.name
    }));

    const checkoutBody = {
      customerName: custName,
      customerEmail: custEmail,
      customerPhone: custPhone,
      customerAddress: custAddress,
      items: orderItems,
      totalAmount,
      paymentMethod
    };

    setIsCheckingOut(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(checkoutBody)
      });

      if (res.ok) {
        const data = await res.json();
        onAddOrder(data.order);
        setOrderConfirmed(data.order);
        onClearCart();
      } else {
        alert("Server failed to record checkout. Please retry.");
      }
    } catch (err) {
      console.error(err);
      alert("Network connection error. Please verify server state.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;
    
    if (paymentMethod === "Razorpay") {
      setRazorpayStep("card");
      setShowRazorpayModal(true);
    } else if (paymentMethod === "UPI") {
      setIsUPIPaid(false);
      setShowUPIModal(true);
    } else {
      // Direct Cash On Delivery booking
      submitBookingOrder();
    }
  };

  // Simulated Razorpay Validation
  const handleRazorpayVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (razorpayStep === "card") {
      if (razorpayCard.length < 16 || razorpayExpiry.length < 4 || razorpayCVV.length < 3) {
        alert("Please enter a valid luxury credit/debit card.");
        return;
      }
      setRazorpayStep("otp");
    } else {
      if (!razorpayOTP) {
        alert("Please input the 6-digit confirmation prompt code.");
        return;
      }
      setShowRazorpayModal(false);
      submitBookingOrder();
    }
  };

  // Simulated UPI Verify
  const handleUPIVerify = () => {
    setShowUPIModal(false);
    submitBookingOrder();
  };

  return (
    <div id="cart-view-container" className="pt-20 bg-[#050508] text-white min-h-screen">
      <div className="max-w-7xl mx-auto w-full px-4 py-8">
        
        {orderConfirmed ? (
          /* Checkout Confirmed Success Receipt Screen */
          <div className="max-w-2xl mx-auto p-8 rounded-2xl bg-luxury-card border border-amber-500/30 glass-panel-heavy shadow-2xl text-center flex flex-col items-center gap-6 animate-fade-in relative">
            <div className="absolute top-10 w-40 h-40 radial-pulse-blue opacity-50 blur-3xl pointer-events-none" />
            
            <div className="w-14 h-14 rounded-full bg-amber-950/20 border border-amber-500/40 flex items-center justify-center text-amber-400 animate-pulse mt-4">
              <Clock size={28} className="shrink-0" />
            </div>
            
            <div>
              <span className="font-mono text-[10px] tracking-widest text-[#00d2ff] uppercase">RESERVATION DIRECTED</span>
              <h2 className="font-display text-2.5xl font-bold tracking-tight text-white mt-1">
                ORDER REGISTERED SUCCESSFULLY!
              </h2>
              <p className="font-mono text-xs text-[#00d2ff] mt-2 bg-cyan-950/20 px-3 py-1 rounded border border-cyan-400/10 inline-block">
                ID Reference: {orderConfirmed.id}
              </p>
            </div>

            {/* Simulated Receipt Table with Pending Verification status */}
            <div className="w-full text-left font-mono rounded-xl bg-black/60 p-5 text-xs border border-zinc-900/50">
              <div className="mb-4 p-3 rounded bg-amber-950/25 border border-amber-950 text-amber-400 font-sans font-light leading-relaxed">
                <strong>⚡ Invoice Pending Verification:</strong> We have registered your capsule reservation. To print or save your official GST Tax Invoice, please complete payment verification. Our team manually confirms transfers within 5-15 mins.
              </div>

              <span className="block border-b border-zinc-850 pb-2 mb-3 font-semibold uppercase text-zinc-400">Shipment Details</span>
              <p className="mb-1"><span className="text-zinc-500">Addressed To:</span> {orderConfirmed.customerName}</p>
              <p className="mb-1"><span className="text-zinc-500">Contact:</span> {orderConfirmed.customerPhone}</p>
              <p className="mb-3"><span className="text-zinc-500">Destination:</span> {orderConfirmed.customerAddress}</p>
              
              <span className="block border-t border-b border-zinc-850 py-2 my-3 font-semibold uppercase text-zinc-400">Booking Summary</span>
              <div className="space-y-1 mb-3">
                {orderConfirmed.items.map(it => (
                  <div key={it.id} className="flex justify-between">
                    <span className="text-zinc-300">{it.name} ({it.size}/{it.color}) x {it.quantity}</span>
                    <span>₹{it.price * it.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-zinc-850 pt-2 flex justify-between font-bold text-sm text-cyan-400">
                <span>Total Amount Charged (GST Incl.)</span>
                <span>₹{orderConfirmed.totalAmount}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 font-mono w-full">
              <button
                disabled
                title="Invoice generation locked until payment confirmation"
                className="flex-1 py-3 px-4 bg-zinc-900 border border-zinc-850 text-zinc-550 rounded text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-not-allowed opacity-60"
              >
                <Lock size={12} className="shrink-0" />
                Invoice Locked (Verify First)
              </button>
              
              <button
                onClick={() => {
                  setOrderConfirmed(null);
                  onNavigateToShop();
                }}
                className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-700 to-cyan-500 text-white rounded text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1"
              >
                Explore More Releases
              </button>
            </div>

            {/* WhatsApp notification tips */}
            <p className="text-[10.5px] text-zinc-500 text-center leading-relaxed">
              * UPI or bank payments can be verified instantly by clicking the <strong>Track Invoice</strong> tab at the top and choosing <strong>Verify on WhatsApp 💬</strong>.
            </p>
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty Shopping Cart */
          <div className="max-w-xl mx-auto p-12 rounded-2xl bg-zinc-950/60 border border-zinc-900 text-center flex flex-col items-center gap-6">
            <ShoppingCart size={48} className="text-zinc-700 animate-pulse" />
            <div>
              <h2 className="font-display text-xl uppercase font-bold text-white mb-2">Shopping Bag Empty</h2>
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                You currently have no luxury merchandise queued inside your release cart. Explore our active collections of oversized t-shirts, plush hoodies, and cyber jackets.
              </p>
            </div>
            <button
              id="empty-cart-back-shop"
              onClick={onNavigateToShop}
              className="py-3 px-6 bg-white hover:bg-zinc-200 text-black text-xs font-mono font-bold uppercase tracking-widest rounded-lg transition-transform hover:scale-103"
            >
              Browse Products Catalog
            </button>
          </div>
        ) : (
          /* Active Cart list & Checkout Side panels */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            
            {/* Cart products items table column - col 7 */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              
              <div className="flex justify-between items-center py-2.5 border-b border-zinc-900 font-mono">
                <h2 className="text-lg uppercase font-bold tracking-widest text-white flex items-center gap-2">
                  <ShoppingCart size={18} />
                  Your Wardrobe Bag ({cartItems.length})
                </h2>
                <button
                  onClick={onClearCart}
                  className="text-[10px] text-zinc-500 hover:text-red-400 transition-colors uppercase font-bold tracking-wider cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* Items mapping list */}
              <div className="flex flex-col gap-5">
                {cartItems.map((item, index) => {
                  const unitPrice = getProductPrice(item.product, dealOfTheDay);
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedSize}-${item.selectedColor.name}`}
                      className="flex items-center gap-4 p-4 rounded-xl bg-[#0a0c10] border border-zinc-900/60 relative group"
                    >
                      {/* Product thumbnail image */}
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg bg-black border border-zinc-900"
                      />

                      {/* Technical details indices */}
                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-[#00d2ff]">
                          {item.product.category}
                        </span>
                        <h3 className="font-display font-medium text-sm md:text-base text-white truncate mt-0.5">
                          {item.product.name}
                        </h3>

                        {/* Specs row metadata tags */}
                        <div className="flex gap-2.5 items-center mt-1 font-mono text-[10px] text-zinc-400 flex-wrap">
                          <span>Size: <strong className="text-zinc-200">{item.selectedSize}</strong></span>
                          <span>|</span>
                          <span className="flex items-center gap-1.5">
                            Color: 
                            <span className="w-2.5 h-2.5 rounded-full inline-block border border-zinc-700" style={{ backgroundColor: item.selectedColor.hex }} />
                            <strong className="text-zinc-200">{item.selectedColor.name}</strong>
                          </span>
                        </div>

                        {/* Price metrics */}
                        <div className="font-mono text-xs font-semibold text-white mt-2">
                          ₹{unitPrice} x {item.quantity} = <span className="text-cyan-400">₹{unitPrice * item.quantity}</span>
                        </div>
                      </div>

                      {/* Quantity editors and trash trigger controls */}
                      <div className="flex flex-col items-end gap-3 font-mono">
                        <button
                          onClick={() => onRemoveItem(index)}
                          className="text-zinc-500 hover:text-red-400 p-1 rounded hover:bg-red-950/20"
                        >
                          <Trash2 size={14} />
                        </button>

                        <div className="flex items-center border border-zinc-850 rounded bg-black/60 overflow-hidden text-xs">
                          <button
                            onClick={() => onUpdateQuantity(index, Math.max(1, item.quantity - 1))}
                            className="px-2 py-1 text-zinc-500 hover:text-white"
                          >
                            -
                          </button>
                          <span className="px-2.5 text-zinc-350">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(index, item.quantity + 1)}
                            className="px-2 py-1 text-zinc-500 hover:text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>

              {/* Recommendations Block */}
              {recs.length > 0 && (
                <div className="mt-8 p-5 rounded-xl bg-zinc-950/40 border border-zinc-900 flex flex-col gap-4">
                  <div className="flex flex-col gap-1 border-b border-zinc-900 pb-3">
                    <div className="flex items-center gap-1.5 text-cyan-400 font-mono text-xs uppercase tracking-wider">
                      <Sparkles size={14} className="animate-pulse" />
                      <span>CO-STYLE NEURAL RECONGESTIONS</span>
                    </div>
                    <h4 className="font-display font-medium text-xs tracking-tight text-white uppercase text-left">Neural styling complement pairs</h4>
                    {stylistTip && (
                      <p className="text-[10px] text-cyan-300 font-mono italic mt-1 bg-cyan-950/20 border border-cyan-800/10 p-2.5 rounded-lg text-left">"{stylistTip}"</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {recs.map(p => {
                      const finalPrice = getProductPrice(p, dealOfTheDay);
                      return (
                        <div
                          key={p.id}
                          className="group flex flex-col rounded-lg overflow-hidden border border-zinc-900 bg-[#07070a]/40 p-2 text-left hover:border-cyan-500/30 transition-all text-xs"
                        >
                          <div className="aspect-square relative overflow-hidden bg-black/20 rounded">
                            <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                            {p.stock === 0 && (
                              <span className="absolute top-1 left-1 px-1 text-[7px] font-mono tracking-wider bg-red-950/80 text-red-500 rounded">SOLD OUT</span>
                            )}
                          </div>
                          
                          <div className="mt-2 flex flex-col gap-1 min-w-0">
                            <h5 className="font-medium text-white truncate">{p.name}</h5>
                            <span className="text-[9px] font-mono text-zinc-500">{p.category}</span>
                            <div className="flex justify-between items-baseline mt-1 font-mono">
                              <div className="flex gap-1.5 items-center">
                                <span className="font-bold text-white">₹{finalPrice}</span>
                                {p.price > finalPrice && (
                                  <span className="text-[9px] text-zinc-650 line-through">₹{p.price}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          {p.stock > 0 && onAddToCart && (
                            <button
                              onClick={() => onAddToCart(p, 1, p.sizes[0], p.colors[0])}
                              className="mt-2.5 w-full py-1.5 bg-zinc-900 hover:bg-cyan-550 hover:bg-cyan-400 hover:text-black font-mono font-bold text-[9px] uppercase tracking-wider rounded transition-colors text-white cursor-pointer"
                            >
                              Add complement
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Keep shopping link */}
              <button
                onClick={onNavigateToShop}
                className="w-fit text-xs font-mono text-[#00d2ff] hover:underline flex items-center gap-1.5 mt-2"
              >
                <ArrowLeft size={13} />
                Continue Merging Outfits
              </button>
            </div>

            {/* Checkout delivery and summary columns - col 5 */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              <div className="py-2.5 border-b border-zinc-900 font-mono">
                <h2 className="text-lg uppercase font-bold tracking-widest text-[#00d2ff]">
                  Order Checkout Desk
                </h2>
              </div>

              {/* Form container */}
              <form onSubmit={handleCreateOrder} className="flex flex-col gap-5 p-5 rounded-2xl bg-luxury-card border border-zinc-900/80 glass-panel">
                
                {/* 1. Customer Details Fields */}
                <div className="flex flex-col gap-3.5">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1 border-b border-zinc-900 pb-1.5">
                    1. Direct Delivery Address
                  </span>
                  <div>
                    <input
                      type="text"
                      required
                      placeholder="Receiver Name"
                      value={custName}
                      onChange={e => setCustName(e.target.value)}
                      className="w-full text-xs p-3 rounded bg-black/50 border border-zinc-850 text-white focus:outline-none focus:border-cyan-400 font-sans"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <input
                      type="email"
                      placeholder="Secure Email"
                      value={custEmail}
                      onChange={e => setCustEmail(e.target.value)}
                      className="w-full text-xs p-3 rounded bg-black/50 border border-zinc-850 text-white focus:outline-none focus:border-cyan-400 font-sans"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="WhatsApp Mobile (+91 ...)"
                      value={custPhone}
                      onChange={e => setCustPhone(e.target.value)}
                      className="w-full text-xs p-3 rounded bg-black/50 border border-zinc-850 text-white focus:outline-none focus:border-cyan-400 font-sans"
                    />
                  </div>
                  <div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Complete Postal Address, Landmark & Pincode"
                      value={custAddress}
                      onChange={e => setCustAddress(e.target.value)}
                      className="w-full text-xs p-3 rounded bg-black/50 border border-zinc-850 text-white focus:outline-none focus:border-cyan-400 font-sans leading-relaxed resize-none"
                    />
                  </div>
                </div>

                {/* 2. Coupon Applied Code Bar */}
                <div className="flex flex-col gap-2">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-900 pb-1.5 mb-1.5">
                    2. Use Code Caps
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="BUTTERFLY20, NEON15..."
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value)}
                      className="p-2.5 font-mono text-xs rounded bg-black/40 border border-zinc-850 focus:outline-none focus:border-cyan-400 uppercase text-[#00d2ff] flex-1"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="py-2 px-4 bg-zinc-900 hover:bg-zinc-800 text-xs font-mono font-bold uppercase tracking-wider rounded border border-zinc-800 text-white cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  
                  {couponError && <p className="text-[10px] text-red-400 font-mono italic">{couponError}</p>}
                  {couponSuccess && <p className="text-[10px] text-green-400 font-mono italic">{couponSuccess}</p>}
                </div>

                {/* 3. Choose Payment Method */}
                <div className="flex flex-col gap-3">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 border-b border-zinc-900 pb-1.5 mb-1">
                    3. Select Payment Route
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-center font-mono text-xs">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("UPI")}
                      className={`p-3 border rounded-lg flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethod === "UPI"
                          ? "border-[#00d2ff] bg-cyan-950/20 text-white"
                          : "border-zinc-850 bg-black/40 text-zinc-400 hover:border-zinc-650"
                      }`}
                    >
                      <Landmark size={15} className="text-cyan-400 animate-pulse" />
                      <span className="text-[10px] font-bold text-cyan-400">UPI / GPay / PhonePe</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Razorpay")}
                      className={`p-3 border rounded-lg flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        paymentMethod === "Razorpay"
                          ? "border-[#00d2ff] bg-cyan-950/20 text-white"
                          : "border-zinc-850 bg-black/40 text-zinc-400 hover:border-zinc-650"
                      }`}
                    >
                      <CreditCard size={15} />
                      <span className="text-[10px]">Cards & Gateways</span>
                    </button>
                  </div>
                  <p className="text-[9px] text-zinc-500 font-sans italic text-left mt-0.5 leading-relaxed">
                    * Pay instantly on mobile with Google Pay, PhonePe, or copy merchant UPI details with instant automated order releases.
                  </p>
                </div>

                {/* 4. Invoice details breakdown */}
                <div className="flex flex-col gap-2.5 font-mono text-xs border-t border-zinc-900 pt-4 bg-black/35 p-3 rounded-lg border border-zinc-900">
                  <div className="flex justify-between text-zinc-400">
                    <span>Bag Subtotal:</span>
                    <span>₹{subtotal}</span>
                  </div>
                  
                  {activeCoupon && (
                    <div className="flex justify-between text-green-400">
                      <span className="flex items-center gap-1">
                        <Ticket size={11} /> Discount ({activeCoupon.discountPercentage}%):
                      </span>
                      <span>-₹{discountAmount}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-zinc-400">
                    <span>Simulated 18% GST:</span>
                    <span>₹{gstEstimate}</span>
                  </div>

                  <div className="flex justify-between text-zinc-400">
                    <span className="flex items-center gap-1">Shipping Care:</span>
                    <span className="text-green-400 uppercase text-[10px] bg-green-950 px-1 py-0.2 select-none">FREE OVERSEA</span>
                  </div>

                  <div className="border-t border-zinc-900 pt-2 flex justify-between font-display font-bold text-base text-white">
                    <span>Final Amount:</span>
                    <span className="text-cyan-400 font-mono">₹{totalAmount}</span>
                  </div>
                </div>

                {/* Submit Checkout CTAs */}
                <button
                  id="checkout-trigger-action"
                  type="submit"
                  disabled={isCheckingOut}
                  className="w-full text-center py-3.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-widest transition-all duration-300 hover:scale-102 hover:shadow-[0_0_20px_rgba(0,210,255,0.35)] shadow-lg border border-cyan-400/30 font-bold cursor-pointer"
                >
                  {isCheckingOut ? "Connecting Bank..." : `Proceed with ${paymentMethod}`}
                </button>

                <div className="flex justify-center items-center gap-1.5 text-[10px] text-zinc-500 font-mono font-medium">
                  <ShieldCheck size={12} className="text-green-400" />
                  <span>SECURED WITH SHA-256 SSL COMPLIANCE</span>
                </div>

              </form>
            </div>

          </div>
        )}

      </div>

      {/* 5. RAZORPAY PREMIUM PAYMENT GATEWAY SIMULATOR MODAL */}
      {showRazorpayModal && (
        <div id="razorpay-portal-overlay" className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#111115] border border-blue-500/30 rounded-2xl glass-panel-heavy shadow-2xl p-6 relative font-mono">
            {/* Razorpay stylized header */}
            <div className="flex justify-between items-center border-b border-zinc-900 pb-3 mb-4">
              <div className="flex items-center gap-1.5">
                <span className="p-1 px-1.5 bg-[#3b82f6] text-white text-[10px] font-extrabold rounded">R</span>
                <span className="text-xs font-bold text-white tracking-widest uppercase">Razorpay Secure</span>
              </div>
              <button
                onClick={() => setShowRazorpayModal(false)}
                className="text-xs text-zinc-500 hover:text-white"
              >
                Close
              </button>
            </div>

            <div className="mb-4 p-2.5 rounded bg-blue-950/20 border border-blue-900/40 text-center">
              <span className="block text-[10px] text-zinc-400 uppercase">Payment Amount (INR)</span>
              <span className="text-xl font-bold text-[#3b82f6]">₹{totalAmount}</span>
            </div>

            <form onSubmit={handleRazorpayVerify} className="flex flex-col gap-4">
              {razorpayStep === "card" ? (
                <>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Input Card Details (Simulator)</span>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-zinc-405">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4111 2222 3333 4444"
                      value={razorpayCard}
                      onChange={e => setRazorpayCard(e.target.value)}
                      maxLength={19}
                      className="w-full p-2.5 rounded bg-black/60 border border-zinc-800 text-white text-xs text-center"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-zinc-405">Expiry (MMYY)</label>
                      <input
                        type="text"
                        required
                        placeholder="1228"
                        value={razorpayExpiry}
                        onChange={e => setRazorpayExpiry(e.target.value)}
                        maxLength={4}
                        className="w-full p-2.5 rounded bg-black/60 border border-zinc-800 text-white text-xs text-center"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-[9px] text-zinc-405">CVV Code</label>
                      <input
                        type="password"
                        required
                        placeholder="***"
                        value={razorpayCVV}
                        onChange={e => setRazorpayCVV(e.target.value)}
                        maxLength={3}
                        className="w-full p-2.5 rounded bg-black/60 border border-zinc-800 text-white text-xs text-center"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs uppercase tracking-wider rounded-lg border border-blue-400/40 shadow-md flex items-center justify-center gap-1 mt-2 cursor-pointer"
                  >
                    Authorize Card
                  </button>
                </>
              ) : (
                <>
                  <span className="text-[10px] text-green-400 uppercase tracking-widest block text-center animate-pulse">✓ OTP sent to {custPhone || "+91 9XXXX XX"}</span>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[9px] text-zinc-405 text-center">Verify 6-digit confirmation pin</label>
                    <input
                      type="text"
                      required
                      placeholder="123456"
                      value={razorpayOTP}
                      onChange={e => setRazorpayOTP(e.target.value)}
                      maxLength={6}
                      className="w-full p-2.5 rounded bg-black/60 border border-zinc-800 text-[#00d2ff] font-bold text-lg text-center tracking-widest"
                    />
                  </div>

                  <div className="text-[9px] text-zinc-500 text-center leading-relaxed">
                    Razorpay simulated bank network is live. This is a testing sandbox transaction.
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#3b82f6] text-white font-bold text-xs uppercase tracking-wider rounded-lg border border-cyan-500/40 cursor-pointer"
                  >
                    Settle Payment Successfully
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* 6. UPI DYNAMIC MERCHANDISING PORTAL MODAL */}
      {showUPIModal && (
        <div id="upi-portal-overlay" className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#111115] border border-cyan-500/30 rounded-2xl glass-panel-heavy shadow-2xl p-6 relative font-mono text-center flex flex-col gap-4">
            
            <div className="flex justify-between items-center border-b border-zinc-900 pb-2 mb-1">
              <span className="text-[10px] font-bold text-[#00d2ff] tracking-widest uppercase">UPI & Bank Settlement</span>
              <button
                onClick={() => setShowUPIModal(false)}
                className="text-xs text-zinc-500 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Direct Mobile Deep Linking CTAs */}
            <div className="flex flex-col gap-2 p-1 bg-cyan-950/20 border border-cyan-900/30 rounded-xl">
              <span className="text-[9px] text-cyan-400 font-bold uppercase tracking-wider">⚡ Direct Mobile Checkout</span>
              
              <div className="grid grid-cols-2 gap-2 text-xs">
                <a
                  href={`upi://pay?pa=${paymentSettings?.upiId || "bluebutterflytechofficial@gmail.com"}&pn=${encodeURIComponent(paymentSettings?.payeeName || "BLUE BUTTERFLY CLOTHING")}&am=${totalAmount}&cu=INR`}
                  className="p-2.5 bg-gradient-to-r from-green-600 to-emerald-500 text-white hover:text-white rounded-lg flex flex-col items-center justify-center gap-1 font-bold shadow-md hover:scale-103 transition-transform cursor-pointer"
                >
                  <Landmark size={14} className="text-white animate-pulse" />
                  <span className="text-[9px]">GPay / PhonePe</span>
                </a>
                <a
                  href={`upi://pay?pa=${paymentSettings?.upiId || "bluebutterflytechofficial@gmail.com"}&pn=${encodeURIComponent(paymentSettings?.payeeName || "BLUE BUTTERFLY CLOTHING")}&am=${totalAmount}&cu=INR`}
                  className="p-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 rounded-lg flex flex-col items-center justify-center gap-1 font-bold hover:scale-103 transition-transform cursor-pointer"
                >
                  <CreditCard size={14} className="text-[#00d2ff]" />
                  <span className="text-[9px]">Other UPI App</span>
                </a>
              </div>
              <p className="text-[8px] text-zinc-500 font-sans leading-tight p-1">
                * Click above on mobile to auto-populate & execute directly with GPay, Paytm, or PhonePe.
              </p>
            </div>

            <div className="mx-auto my-1 p-3.5 bg-white rounded-xl w-40 h-40 flex items-center justify-center border-4 border-cyan-950/50 shadow-inner">
              {/* Dynamic generated aesthetic QR illustration representing our merchant address */}
              <div className="w-full h-full border border-dashed border-zinc-400 rounded flex flex-col items-center justify-center gap-1.5 p-1">
                <div className="grid grid-cols-5 gap-1.5">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-3.5 h-3.5 rounded-xs ${
                        i % 3 === 0 || i % 7 === 1 || i < 5 ? "bg-black" : "bg-transparent"
                      }`}
                    />
                  ))}
                </div>
                <span className="text-[7.5px] text-zinc-500 font-bold tracking-wider truncate max-w-[130px] uppercase">
                  {paymentSettings?.upiId ? paymentSettings.upiId.split("@")[0] : "BUTTERFLY"}@UPI
                </span>
              </div>
            </div>

            {/* Direct Bank Transfer & UPI Billing Desk */}
            <div className="bg-black/40 border border-zinc-900 rounded-xl p-4 text-left flex flex-col gap-2.5 font-sans">
              <span className="text-[10.5px] font-mono text-[#00d2ff] uppercase tracking-wider font-bold block border-b border-zinc-900 pb-1.5 mb-0.5">
                💳 Merchant Billing Coordinates
              </span>
              
              <div className="flex flex-col">
                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-mono">Account Payee Name</span>
                <span className="text-xs text-white font-semibold">{paymentSettings?.payeeName || "BLUE BUTTERFLY CLOTHING"}</span>
              </div>

              <div className="flex flex-col">
                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-mono">Unified UPI ID Address</span>
                <div className="flex justify-between items-center gap-2 mt-0.5">
                  <span className="text-xs text-[#00d2ff] font-mono font-bold select-all truncate">{paymentSettings?.upiId || "bluebutterflytechofficial@gmail.com"}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyUPI(paymentSettings?.upiId || "bluebutterflytechofficial@gmail.com")}
                    className="text-[9px] px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded font-mono font-bold text-zinc-400 hover:text-white cursor-pointer shrink-0"
                  >
                    {copiedUPI ? "✓ COPIED" : "COPY"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex flex-col">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-mono">Bank Name</span>
                  <span className="text-xs text-zinc-200 font-semibold">{paymentSettings?.bankName || "State Bank Of India"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-mono">IFSC Code</span>
                  <span className="text-xs text-zinc-200 font-mono font-bold uppercase select-all">{paymentSettings?.ifscCode || "SBIN0001004"}</span>
                </div>
              </div>

              <div className="flex flex-col">
                <span className="text-[9px] text-zinc-500 uppercase tracking-wider font-mono">Settlement Account Number</span>
                <div className="flex justify-between items-center gap-2 mt-0.5">
                  <span className="text-xs text-green-400 font-mono font-bold select-all tracking-wider">{paymentSettings?.accountNumber || "30124567891"}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyBank(paymentSettings?.accountNumber || "30124567891")}
                    className="text-[9px] px-2 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded font-mono font-bold text-zinc-400 hover:text-white cursor-pointer shrink-0"
                  >
                    {copiedBank ? "✓ COPIED" : "COPY"}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[9px] text-zinc-400 uppercase tracking-wider">Settlement Sum</span>
              <strong className="text-white text-xl">₹{totalAmount}</strong>
            </div>

            <p className="text-[9.5px] text-zinc-500 leading-relaxed italic max-w-xs mx-auto font-sans">
              Scan the QR code, copy credentials, or tap above to launch your installed UPI app. Once completed, verify your transaction below.
            </p>

            <button
              id="confirm-upi-paid-cta"
              onClick={handleUPIVerify}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold uppercase tracking-widest rounded-lg border border-cyan-400/30 select-none cursor-pointer"
            >
              Confirm Bank/UPI Transfer Success
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
