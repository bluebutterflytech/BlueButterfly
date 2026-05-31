import React, { useState, useEffect } from "react";
import { Product, getProductPrice, isDealActive } from "../types";
import { ArrowRight, Sparkles, Clock, Mail, ShieldCheck, RefreshCw, Send, ChevronRight, Star, Heart, Flame } from "lucide-react";
// @ts-ignore
import brandLogo from "../assets/images/logo_1779953810330.png";

interface HomeViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onNavigateToShop: (category?: string) => void;
  dealOfTheDay?: any;
  userId?: string;
}

export default function HomeView({ products, onSelectProduct, onNavigateToShop, dealOfTheDay, userId }: HomeViewProps) {
  const [countdown, setCountdown] = useState({ hours: 14, minutes: 32, seconds: 59 });
  const [dealTimeLeft, setDealTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const [recs, setRecs] = useState<Product[]>([]);
  const [stylistTip, setStylistTip] = useState("");
  const [loadingRecs, setLoadingRecs] = useState(false);

  useEffect(() => {
    if (!userId || products.length === 0) return;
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
            setRecs(data.recommendations || []);
            setStylistTip(data.stylistComment || "");
          }
        }
      } catch (err) {
        console.error("Failed to load recommendations", err);
      } finally {
        setLoadingRecs(false);
      }
    };
    fetchRecs();
  }, [userId, products]);

  // Limited offer countdown clock ticking logic
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { hours: prev.hours, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          clearInterval(timer);
          return prev;
        }
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live admin campaign tracker ticker
  useEffect(() => {
    if (!dealOfTheDay || !dealOfTheDay.isActive || !dealOfTheDay.endTime) return;

    const interval = setInterval(() => {
      const targetDate = new Date(dealOfTheDay.endTime).getTime();
      const now = new Date().getTime();
      const diff = targetDate - now;

      if (diff <= 0) {
        setDealTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        clearInterval(interval);
      } else {
        const hrs = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const secs = Math.floor((diff % (1000 * 60)) / 1000);
        setDealTimeLeft({ hours: hrs, minutes: mins, seconds: secs });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [dealOfTheDay]);

  const activeCampaignProduct = isDealActive(dealOfTheDay) && dealOfTheDay?.productId
    ? products.find(p => p.id === dealOfTheDay.productId)
    : null;

  const featuredProducts = products.filter(p => p.isTrending).slice(0, 3);
  const newArrivals = products.filter(p => p.isNew).slice(0, 3);

  const testimonials = [
    {
      name: "Siddharth Oberoi",
      role: "Streetwear Enthusiast",
      comment: "The heavy-weight cotton feel of the Nebula Butterfly T-shirt is spectacular. The blue graphic is extremely sharp print quality and withstands heavy machine washes with zero cracking.",
      rating: 5
    },
    {
      name: "Ananya Mehta",
      role: "Fashion Blogger",
      comment: "Luxury is exactly the word. Wore the Cobalt Silk shirt to a major indie-tech launch, got constant compliments about the gorgeous shifting metallic blue butterfly prints.",
      rating: 5
    },
    {
      name: "Rohan Kapoor",
      role: "Concept Designer",
      comment: "Tactical cyber elements done perfectly right. The glowing line details on the obsidian jacket look amazing in cyberpunk ambient nightclubs. Quick delivery as well!",
      rating: 5
    }
  ];

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    setNewsletterSubscribed(true);
    setNewsletterEmail("");
    setTimeout(() => {
      setNewsletterSubscribed(false);
    }, 5000);
  };

  return (
    <div id="home-view-page" className="w-full flex flex-col pt-16 bg-[#050508] text-white">
      
      {/* 1. Visually Stunning Full-Screen Hero Section */}
      <section className="relative w-full min-h-[85vh] flex flex-col justify-center items-center overflow-hidden py-16 px-4">
        
        {/* Background Radial Glow Layer */}
        <div className="absolute inset-x-0 top-0 h-[600px] radial-pulse-blue pointer-events-none opacity-80" />
        <div className="absolute inset-y-0 right-10 w-[500px] h-[500px] radial-pulse-cyan pointer-events-none opacity-40 blur-3xl" />

        <div className="relative text-center max-w-4xl flex flex-col items-center gap-6 z-10">
          
          {/* Neon Animated Subheader Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-950/20 border border-[#00d2ff]/30 text-xs font-mono font-medium tracking-widest text-[#00d2ff] uppercase animate-pulse">
            <Sparkles size={12} />
            <span>Premium Streetwear Release v1.4</span>
          </div>

          {/* Master Typography Heading with Butterfly Icon Symbol */}
          <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white uppercase select-none">
            ELEVATE <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 neon-glow-cyan">
              YOUR AESTHETIC
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-zinc-400 max-w-2xl leading-relaxed font-sans font-light">
            Blue Butterfly merges dark luxury silhouettes with vibrant, fluorescent indigo styling accents. 
            Crafted for premium streetwear enthusiasts who dictate tomorrow's futuristic fashion.
          </p>

          {/* Glowing Animated CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full justify-center">
            <button
              id="hero-shop-all-cta"
              onClick={() => onNavigateToShop()}
              className="py-3 px-8 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg text-xs font-mono font-bold uppercase tracking-widest transition-all duration-300 shadow-lg shadow-cyan-500/10 hover:shadow-[0_0_20px_rgba(0,210,255,0.4)] hover:scale-102 flex items-center justify-center gap-2 border border-cyan-400/40 cursor-pointer"
            >
              Shop New Wave Releases
              <ArrowRight size={14} />
            </button>
            <button
              id="hero-brand-story-cta"
              onClick={() => {
                const element = document.getElementById("brand-story-subsection");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className="py-3 px-8 bg-black/60 hover:bg-black/95 border border-white/10 text-zinc-355 hover:text-white rounded-lg text-xs font-mono font-bold uppercase tracking-widest transition-all hover:scale-101 hover:border-[#00d2ff]/40 flex items-center justify-center gap-2 cursor-pointer"
            >
              Discover Brand Story
            </button>
          </div>

        </div>

        {/* Decorative Neon Butterfly Wireframe Outline Representation */}
        <div id="hero-floating-butterfly" className="mt-12 opacity-95 animate-neon-butterfly select-none pointer-events-none relative flex justify-center items-center">
          <div className="absolute w-72 h-72 border-r border-[#00d2ff]/40 rounded-full rotate-45 animate-spin-slow" />
          <div className="absolute w-72 h-72 border-l border-[#00d2ff]/40 rounded-full -rotate-45 animate-spin-reverse-slow" />
          <img 
            src={brandLogo}
            alt="Blue Butterfly Brand Logo"
            className="w-56 h-56 object-cover rounded-full border-2 border-cyan-400/40 shadow-2xl shadow-cyan-500/15"
          />
        </div>

      </section>

      {/* 2. Brand Value Props Section */}
      <section className="py-10 border-y border-zinc-900 bg-[#07070a]/90 font-mono text-zinc-400 text-xs text-center">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 px-4">
          <div className="flex flex-col items-center gap-2 p-3">
            <ShieldCheck size={20} className="text-[#00d2ff]" />
            <h3 className="text-white font-medium uppercase tracking-wider">Premium Finish</h3>
            <p className="text-[10px] text-zinc-500">Combed heavy French Terry Cotton</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-3">
            <RefreshCw size={20} className="text-[#00d2ff]" />
            <h3 className="text-white font-medium uppercase tracking-wider">Easy Swaps</h3>
            <p className="text-[10px] text-zinc-500">7-day hassle free returns</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-3">
            <Clock size={20} className="text-[#00d2ff]" />
            <h3 className="text-white font-medium uppercase tracking-wider">Secure Shipping</h3>
            <p className="text-[10px] text-zinc-500">Delivered within 3-5 working days</p>
          </div>
          <div className="flex flex-col items-center gap-2 p-3">
            <Mail size={20} className="text-[#00d2ff]" />
            <h3 className="text-white font-medium uppercase tracking-wider">Direct Connect</h3>
            <p className="text-[10px] text-zinc-500">WhatsApp live booking support</p>
          </div>
        </div>
      </section>

      {/* 3. Limited Edition Sale Campaign with Live Countdown */}
      <section className="py-16 px-4 relative max-w-7xl mx-auto w-full">
        {activeCampaignProduct ? (
          <div className="rounded-2xl bg-gradient-to-br from-indigo-950/20 via-black/85 to-indigo-950/10 overflow-hidden p-8 md:p-12 border border-[#00d2ff]/30 shadow-[0_0_35px_rgba(0,210,255,0.1)] grid grid-cols-1 lg:grid-cols-2 items-center gap-10">
            {/* Ticker side */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-2 text-[#00d2ff] font-mono text-xs uppercase tracking-widest font-semibold">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>OFFICIAL DEAL OF THE DAY</span>
              </div>
              
              <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight text-white uppercase leading-tight">
                {activeCampaignProduct.name}
              </h2>
              
              <p className="text-zinc-450 text-xs md:text-sm leading-relaxed">
                {activeCampaignProduct.description}
              </p>

              {/* Countdown widget */}
              <div className="flex gap-4 p-4 rounded-xl bg-black/60 border border-[#00d2ff]/10 shadow-[0_0_15px_rgba(0,209,255,0.05)] w-fit flex-wrap">
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-white tracking-widest">
                    {String(dealTimeLeft.hours).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">HOURS</span>
                </div>
                <span className="text-3xl font-mono text-cyan-400 font-bold self-center animate-pulse">:</span>
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-white tracking-widest">
                    {String(dealTimeLeft.minutes).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">MINUTES</span>
                </div>
                <span className="text-3xl font-mono text-cyan-400 font-bold self-center animate-pulse">:</span>
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-cyan-400 tracking-widest">
                    {String(dealTimeLeft.seconds).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">SECONDS</span>
                </div>
              </div>

              <button
                onClick={() => onSelectProduct(activeCampaignProduct)}
                className="py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-mono font-bold uppercase tracking-widest rounded-lg text-white w-fit transition-all hover:scale-102 border border-cyan-400/30 cursor-pointer shadow-[0_0_15px_rgba(0,210,255,0.2)]"
              >
                Claim Campaign Deal Now
              </button>
            </div>

            {/* Picture side */}
            <div className="relative aspect-auto rounded-xl overflow-hidden group shadow-2xl shadow-cyan-950/20 cursor-pointer border border-zinc-900" onClick={() => onSelectProduct(activeCampaignProduct)}>
              <img
                src={activeCampaignProduct.images[0]}
                alt={activeCampaignProduct.name}
                className="w-full h-80 object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
              />
              {/* Glossy filter */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
              <div className="absolute top-4 right-4 bg-red-650 font-mono text-[9px] text-white font-bold px-3 py-1.5 rounded-md uppercase tracking-wider animate-pulse border border-red-500/20">
                ACTIVE DEAL OFFER
              </div>
              <div className="absolute bottom-4 left-4 font-mono text-xs text-zinc-400 bg-black/60 px-3 py-1.5 rounded-lg border border-zinc-850">
                Only ₹{getProductPrice(activeCampaignProduct, dealOfTheDay)} <span className="line-through text-zinc-500 px-1">₹{activeCampaignProduct.price}</span>
                {dealOfTheDay?.discountPercentage && (
                  <span className="text-cyan-400 font-bold ml-1.5">({dealOfTheDay.discountPercentage}% OFF)</span>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl glass-panel-heavy overflow-hidden p-8 md:p-12 border border-[#00d2ff]/20 shadow-[0_0_25px_rgba(0,210,255,0.06)] grid grid-cols-1 lg:grid-cols-2 items-center gap-10">
            {/* Ticker side */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-2 text-[#00d2ff] font-mono text-xs uppercase tracking-widest font-semibold">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                <span>LIMITED QUANTITY DROPS</span>
              </div>
              
              <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight text-white uppercase leading-tight">
                AETHER OBSIDIAN <br />
                SHELL RELEASE
              </h2>
              
              <p className="text-zinc-400 text-xs md:text-sm leading-relaxed font-light">
                We have restricted this release to only <strong>200 globally certified items</strong>. Once sold out, the block print stamps are archived forever. Features advanced liquid-shield tech with bioluminescent night-reflective seamwork.
              </p>

              {/* Countdown widget */}
              <div className="flex gap-4 p-4 rounded-xl bg-black/60 border border-[#00d2ff]/10 shadow-[0_0_15px_rgba(0,209,255,0.05)] w-fit">
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-white tracking-widest">
                    {String(countdown.hours).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">HOURS</span>
                </div>
                <span className="text-3xl font-mono text-cyan-400 font-bold self-center animate-pulse">:</span>
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-white tracking-widest">
                    {String(countdown.minutes).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">MINUTES</span>
                </div>
                <span className="text-3xl font-mono text-cyan-400 font-bold self-center animate-pulse">:</span>
                <div className="text-center">
                  <span className="block font-mono text-3xl md:text-4xl font-bold text-cyan-400 tracking-widest">
                    {String(countdown.seconds).padStart(2, "0")}
                  </span>
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">SECONDS</span>
                </div>
              </div>

              <button
                onClick={() => onNavigateToShop("Jackets")}
                className="py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-xs font-mono font-bold uppercase tracking-widest rounded text-white w-fit transition-all hover:scale-102 border border-cyan-400/30 cursor-pointer shadow-[0_0_15px_rgba(0,210,255,0.2)]"
              >
                Claim Your Numbered Piece
              </button>
            </div>

            {/* Picture side */}
            <div className="relative aspect-auto rounded-xl overflow-hidden group shadow-2xl shadow-cyan-950/20">
              <img
                src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=700"
                alt="Luxury shell jacket"
                className="w-full h-80 object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
              />
              {/* Glossy filter */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20" />
              <div className="absolute bottom-4 left-4 font-mono text-xs text-zinc-400 bg-black/60 px-3 py-1.5 rounded-lg border border-zinc-850">
                Only ₹3,999 <span className="line-through text-zinc-500 px-1">₹4,999</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4. Auto-sliding Featured Products */}
      <section className="py-16 bg-[#07070a] border-y border-zinc-950 px-4">
        <div className="max-w-7xl mx-auto w-full flex flex-col gap-10">
          
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
            <div>
              <span className="font-mono text-xs text-[#00d2ff] uppercase tracking-widest">SEASON DROPS</span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-white uppercase mt-1">
                Trending Wear releases
              </h2>
            </div>
            
            <button
              onClick={() => onNavigateToShop()}
              className="group text-xs text-white uppercase tracking-widest font-mono flex items-center gap-1.5 hover:text-[#00d2ff] transition-all cursor-pointer"
            >
              Browse Full Catalogue
              <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map(p => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="group relative cursor-pointer flex flex-col rounded-xl overflow-hidden glass-panel border border-white/5 transition-all duration-300 hover:border-[#00d2ff]/30 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-[0_0_20px_rgba(0,210,255,0.08)]"
              >
                
                {/* Product Hover Switch Image */}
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
                  
                  {/* Category overlay */}
                  <span className="absolute top-3 left-3 px-3 py-1 bg-black/75 text-[9px] font-mono uppercase tracking-widest text-zinc-300 border border-zinc-800 rounded">
                    {p.category}
                  </span>

                  {p.discountPrice && (
                    <span className="absolute top-3 right-3 px-3 py-1 bg-[#3b82f6] text-[9px] font-mono font-bold uppercase tracking-widest text-white rounded shadow-md">
                      On Sale
                    </span>
                  )}
                </div>

                {/* Details pane */}
                <div className="p-5 flex flex-col gap-2 relative bg-black/20">
                  <h3 className="font-display font-medium text-lg leading-tight tracking-tight text-white group-hover:text-[#00d2ff] transition-colors">
                    {p.name}
                  </h3>
                  
                  <div className="flex justify-between items-baseline mt-1 font-mono">
                    <div className="flex gap-2">
                      <span className="text-sm font-bold text-white">₹{p.discountPrice || p.price}</span>
                      {p.discountPrice && (
                        <span className="text-xs text-zinc-500 line-through">₹{p.price}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-yellow-500 bg-yellow-950/30 px-2 py-0.5 rounded border border-yellow-900/30">
                      <Star size={10} className="fill-yellow-500" />
                      <span>{p.rating}</span>
                    </div>
                  </div>

                  <span className="text-xs text-zinc-400 line-clamp-2 mt-1">
                    {p.description}
                  </span>

                  {/* Sizes badges */}
                  <div className="flex gap-1.5 mt-2 flex-wrap">
                    {p.sizes.slice(0, 4).map(s => (
                      <span key={s} className="text-[9px] font-mono bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded">
                        {s}
                      </span>
                    ))}
                    {p.sizes.length > 4 && (
                      <span className="text-[9px] font-mono bg-zinc-900 text-zinc-500 px-1 py-0.5 rounded">
                        +{p.sizes.length - 4}
                      </span>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* Neural AI Recommendations Section */}
      {recs.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-[#0a0a0f] to-[#040407] border-t border-white/5 px-4 relative overflow-hidden">
          <div className="absolute -left-40 top-0 w-80 h-80 bg-blue-900/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -right-40 bottom-0 w-80 h-80 bg-cyan-900/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-7xl mx-auto w-full flex flex-col gap-10">
            <div className="flex flex-col gap-1.5 border-b border-zinc-900 pb-5">
              <div className="flex items-center gap-2 text-[#00d2ff] font-mono text-xs uppercase tracking-widest font-semibold">
                <Sparkles size={14} className="animate-pulse" />
                <span>Personalized neural suggestions</span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white uppercase">
                CO-STYLE NEURAL ADVISOR
              </h2>
              {stylistTip && (
                <div className="mt-4 p-4 rounded-xl bg-[#0b0f19] border border-cyan-500/10 text-xs sm:text-sm text-cyan-300 font-mono leading-relaxed max-w-4xl relative shadow-[0_0_15px_rgba(0,210,255,0.02)] flex gap-3 items-start animate-fade-in">
                  <div className="p-1 px-2 bg-cyan-950 text-cyan-400 text-[9px] uppercase tracking-wider rounded font-bold border border-cyan-800/20 mt-0.5 whitespace-nowrap">
                    Neural Stylist says
                  </div>
                  <p className="font-light italic">"{stylistTip}"</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {recs.map(p => {
                const finalPrice = getProductPrice(p, dealOfTheDay);
                return (
                  <div
                    key={p.id}
                    onClick={() => onSelectProduct(p)}
                    className="group relative cursor-pointer flex flex-col rounded-xl overflow-hidden glass-panel border border-white/5 transition-all duration-300 hover:border-cyan-500/30 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-950/20 bg-zinc-950/20"
                  >
                    <div className="relative aspect-square overflow-hidden bg-black/20">
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-103"
                      />
                      <div className="absolute top-2 left-2 flex flex-col gap-1 pointer-events-none">
                        {p.isNew && (
                          <span className="px-1.5 py-0.5 bg-cyan-950/80 text-[7px] font-mono tracking-widest uppercase text-cyan-400 border border-cyan-800/40 rounded">
                            Fresh
                          </span>
                        )}
                        {dealOfTheDay?.productId === p.id && isDealActive(dealOfTheDay) && (
                          <span className="px-1.5 py-0.5 bg-red-950/80 text-[7px] font-mono tracking-widest uppercase text-red-400 border border-red-800/40 rounded flex items-center gap-0.5">
                            <Flame size={8} /> Sale
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-3 flex flex-col gap-1 bg-black/10">
                      <span className="font-mono text-[8px] uppercase tracking-widest text-[#00d2ff]">
                        {p.category}
                      </span>
                      <h3 className="font-display font-medium text-xs tracking-tight text-white group-hover:text-[#00d2ff] transition-colors truncate">
                        {p.name}
                      </h3>
                      <div className="flex justify-between items-baseline mt-1 font-mono">
                        <div className="flex gap-1.5 items-center">
                          <span className="text-xs font-bold text-white">₹{finalPrice}</span>
                          {p.price > finalPrice && (
                            <span className="text-[10px] text-zinc-500 line-through">₹{p.price}</span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 text-[8px] text-yellow-500">
                          <Star size={8} className="fill-yellow-500 text-yellow-500" />
                          <span>{p.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Brand Story Section */}
      <section id="brand-story-subsection" className="py-20 px-4 relative max-w-5xl mx-auto w-full text-center">
        <div className="absolute left-1/2 top-10 -translate-x-1/2 w-96 h-96 radial-pulse-cyan opacity-40 blur-3xl pointer-events-none" />
        
        <div className="relative flex flex-col items-center gap-6 z-10">
          <span className="font-mono text-xs text-[#00d2ff] uppercase tracking-widest">THE BUTTERFLY EFFECT</span>
          
          <h2 className="font-display text-3xl md:text-5xl font-bold uppercase text-white tracking-wide">
            OUR STORY
          </h2>
          
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-sans max-w-3xl font-light">
            Blue Butterfly was born from a simple design theory: streetwear should not simply look good — it should capture a cosmic atmosphere. In biology, the blue morpho butterfly is unique. Its brilliant neon-cerulean wings don't use pigment. The color is structural, bending light perfectly. 
          </p>
          
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed font-sans max-w-3xl font-light">
            Similarly, our silhouettes use structured architecture – custom high-density double stitches, tailored box fits, and bio-reflective styling trims – to construct garments that capture structural luminosity. When you wear Blue Butterfly, you don't wear pigment. You wear light.
          </p>

          <div className="flex gap-8 mt-4 font-mono text-[10px] text-zinc-500">
            <div>
              <span className="block text-2xl font-bold text-white tracking-wider font-display">200 GSM+</span>
              <span>HEAVYWEIGHT BASE</span>
            </div>
            <div className="border-r border-zinc-850" />
            <div>
              <span className="block text-2xl font-bold text-white tracking-wider font-display">100%</span>
              <span>ORGANIC COTTON</span>
            </div>
            <div className="border-r border-zinc-850" />
            <div>
              <span className="block text-2xl font-bold text-white tracking-wider font-display">HQ SILK</span>
              <span>SCREEN EMBROIDERY</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Customer Testimonials Carousel Section */}
      <section className="py-16 bg-[#07070a]/90 border-y border-zinc-950 px-4">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center gap-8">
          
          <div>
            <span className="font-mono text-xs text-[#00d2ff] uppercase tracking-widest">COSMIC VOICES</span>
            <h2 className="font-display text-2xl font-bold text-white uppercase mt-1">
              COMMUNITY TESTIMONIALS
            </h2>
          </div>

          <div className="relative min-h-48 flex flex-col items-center justify-center p-6 rounded-2xl bg-black/40 border border-zinc-900 w-full">
            <p className="text-sm sm:text-base text-zinc-300 italic max-w-2xl leading-relaxed">
              "{testimonials[activeTestimonial].comment}"
            </p>
            
            <div className="flex text-yellow-500 mt-4 gap-1">
              {Array.from({ length: testimonials[activeTestimonial].rating }).map((_, i) => (
                <Star key={i} size={14} className="fill-yellow-500" />
              ))}
            </div>

            <div className="mt-4 font-mono">
              <span className="block text-xs font-semibold text-white">
                {testimonials[activeTestimonial].name}
              </span>
              <span className="text-[10px] text-zinc-500">
                {testimonials[activeTestimonial].role}
              </span>
            </div>
          </div>

          {/* Testimonial dot controllers */}
          <div className="flex gap-2.5">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTestimonial(idx)}
                className={`w-2 h-2 rounded-full transition-all ${
                  activeTestimonial === idx ? "w-6 bg-[#00d2ff]" : "bg-zinc-800 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* 7. Newsletter Subscriptions */}
      <section className="py-20 px-4 relative">
        <div className="absolute inset-0 bg-[#07070a]/40 blur-3xl rounded-full" />
        <div className="max-w-2xl mx-auto text-center relative z-10 flex flex-col gap-6">
          
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-white uppercase tracking-tight">
            JOIN THE UNDERGROUND WAVE
          </h2>
          
          <p className="text-zinc-400 text-xs sm:text-sm font-sans">
            Register to our capsule dispatch network. Receive restricted discounts, exclusive invitations, and alert catalogs right to your communication grid.
          </p>

          <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 mt-2 font-mono">
            <input
              type="email"
              required
              placeholder="YOUR.SECURE.EMAIL@GMAIL.COM"
              value={newsletterEmail}
              onChange={e => setNewsletterEmail(e.target.value)}
              className="px-5 py-3.5 flex-1 bg-black border border-zinc-800 hover:border-zinc-500 focus:outline-none focus:border-cyan-400 rounded-lg text-white font-mono text-xs text-center sm:text-left uppercase placeholder-zinc-700 font-medium"
            />
            <button
              id="newsletter-submit-action"
              type="submit"
              className="py-3.5 px-8 bg-white hover:bg-zinc-200 text-black font-semibold uppercase tracking-wider rounded-lg text-xs font-mono transition-transform duration-300 hover:scale-102 flex items-center justify-center gap-2 border border-white"
            >
              Subscribe
              <Mail size={14} />
            </button>
          </form>

          {newsletterSubscribed && (
            <div className="text-xs text-green-400 font-mono tracking-widest mt-1 animate-pulse">
              ✓ CODENAME INTAKE GRANTED. CONSOLE REGISTERED SUCCESSFULLY.
            </div>
          )}
        </div>
      </section>

    </div>
  );
}
