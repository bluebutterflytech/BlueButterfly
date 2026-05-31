import React, { useState, useRef, useEffect } from "react";
import { Product } from "../types";
import { Sparkles, Send, Bot, MessageSquare, Compass, ArrowRight, CornerDownLeft, Star } from "lucide-react";

interface AIStylistViewProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

interface Message {
  text: string;
  user: boolean;
}

export default function AIStylistView({ products, onSelectProduct }: AIStylistViewProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      text: "Greetings, collector. I am your 'Blue Butterfly AI Stylist'. I am context-integrated with our latest high-fashion streetwear capsule drops.\n\nAsk me how to style our oversized tees, layered hoodies, windbreakers, or cargo pant configurations, and I will mathematically coordinate the ultimate cyberpunk look for you!",
      user: false
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessageToGemini = async (promptText: string) => {
    if (!promptText.trim()) return;

    const userMsg: Message = { text: promptText, user: true };
    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          chatHistory: messages
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(prev => [...prev, { text: data.response, user: false }]);
      } else {
        setMessages(prev => [...prev, { text: "Network connection was interrupted by server protocols. Try resetting your query.", user: false }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { text: "Protocol connection timed out. Please verify your GEMINI_API_KEY is configured correctly inside Secrets.", user: false }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageToGemini(inputText);
  };

  const quickPrompts = [
    { label: "Style Hoodie Looks", prompt: "Recommend an ultimate streetwear look using your Cyber Glitch Blue Hoodie." },
    { label: "Pants & T-Shirt fits", prompt: "Help me style the Nebula Butterfly Oversized T-Shirt with cargo pants." },
    { label: "Premium Jackets guide", prompt: "How do I layer the waterproof Aether Obsidian Shell Jacket for a dark cyber vibe?" }
  ];

  return (
    <div id="ai-stylist-view-container" className="pt-20 bg-[#050508] text-white min-h-screen flex flex-col items-center">
      <div className="max-w-4xl w-full px-4 py-8 flex-1 flex flex-col gap-6 h-[85vh]">
        
        {/* Header toolbar */}
        <div className="flex justify-between items-center border-b border-zinc-900 pb-4 shrink-0">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#00d2ff]">Cybernetic Styling Desk</span>
            <h1 className="font-display text-2xl font-bold uppercase tracking-tight text-white mt-0.5 flex items-center gap-2">
              <Bot size={22} className="text-[#00d2ff]" />
              Butterfly AI Stylist
            </h1>
          </div>
          
          <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-550 bg-cyan-950/20 px-2.5 py-1 rounded border border-cyan-900/40">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-ping" />
            <span>GEMINI 3.5 FLASH ONLINE</span>
          </div>
        </div>

        {/* Chat window viewport pane */}
        <div className="flex-1 bg-luxury-slate rounded-2xl border border-white/5 overflow-hidden flex flex-col glass-panel min-h-60 relative">
          <div className="absolute inset-0 radial-pulse-blue pointer-events-none opacity-20" />
          
          {/* Messages list */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3.5 max-w-2xl ${msg.user ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                
                {/* Visual Avatar icons */}
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center font-mono text-xs ${
                  msg.user ? "bg-gradient-to-r from-cyan-500 to-blue-600 font-bold" : "bg-cyan-950 border border-[#00d2ff]/40 text-[#00d2ff]"
                }`}>
                  {msg.user ? "U" : "🦋"}
                </div>

                {/* Speech balloon content boxed */}
                <div className={`p-4 rounded-xl text-xs md:text-sm leading-relaxed ${
                  msg.user 
                    ? "bg-[#11141d] border border-white/5 text-zinc-100" 
                    : "bg-cyan-950/15 border border-[#00d2ff]/10 text-zinc-300 font-sans whitespace-pre-line"
                }`}>
                  
                  {/* Clean line render formatting with markdown style highlights parsing */}
                  {msg.text.split("\n").map((line, lIdx) => {
                    // Check if headers
                    if (line.startsWith("###")) {
                      return <h3 key={lIdx} className="font-display font-bold text-sm tracking-wider uppercase text-[#00d2ff] mt-3 mb-1">{line.replace("###", "")}</h3>;
                    }
                    if (line.startsWith("1.") || line.startsWith("2.") || line.startsWith("3.")) {
                      return <p key={lIdx} className="pl-2 border-l border-zinc-900 text-xs text-zinc-400 my-1">{line}</p>;
                    }
                    // Highlight bolt formatting **word**
                    let renderedLine: React.ReactNode = line;
                    if (line.includes("**")) {
                      const split = line.split("**");
                      renderedLine = split.map((text, sIdx) => sIdx % 2 === 1 ? <strong key={sIdx} className="text-white font-bold">{text}</strong> : text);
                    }
                    return <p key={lIdx} className="mb-1.5">{renderedLine}</p>;
                  })}

                </div>

              </div>
            ))}

            {loading && (
              <div className="flex gap-3.5">
                <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-800 text-[#00d2ff] flex items-center justify-center font-mono text-xs">
                  🦋
                </div>
                <div className="p-4 rounded-xl bg-cyan-950/10 border border-cyan-950/30 text-zinc-500 text-xs font-mono animate-pulse flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                  Styling matching models... Calculating fits metrics
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick preset triggers row */}
          <div className="p-3 border-t border-white/5 bg-black/35 flex gap-2 overflow-x-auto shrink-0 font-mono text-[9px]">
            <span className="text-zinc-550 flex items-center gap-1 uppercase tracking-wider font-bold whitespace-nowrap">
              <Compass size={11} className="text-[#00d2ff]" /> Quick Stylists:
            </span>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessageToGemini(p.prompt)}
                className="px-2.5 py-1.5 rounded bg-zinc-950 hover:bg-zinc-900 text-zinc-400 border border-white/5 hover:text-[#00d2ff] hover:border-cyan-800/40 whitespace-nowrap transition-colors uppercase font-semibold cursor-pointer"
              >
                {p.label}
              </button>
            ))}
          </div>

        </div>

        {/* Input prompt text fields */}
        <form onSubmit={handleFormSubmit} className="flex gap-2.5 shrink-0 font-mono">
          <input
            type="text"
            required
            disabled={loading}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="ASK FOR FIT SUGGESTIONS OR FABRIC PAIRING ADVICE..."
            className="flex-1 p-3.5 bg-black border border-white/5 focus:border-cyan-400 text-white font-mono text-xs rounded-lg uppercase placeholder-zinc-700 tracking-wider focus:outline-none"
          />
          
          <button
            type="submit"
            disabled={loading}
            className="py-3.5 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg hover:from-cyan-400 hover:to-blue-500 font-bold flex items-center justify-center gap-1.5 uppercase tracking-widest text-xs border border-cyan-400/20 cursor-pointer"
          >
            Send
            <Send size={12} />
          </button>
        </form>

        {/* Quick products visual selector context drawer */}
        <div className="shrink-0 font-mono text-[10px] text-zinc-500 text-center">
          * Butterfly Stylist matches available hoodies, tees, windproof cargo shells & organic pants releases dynamically.
        </div>

      </div>
    </div>
  );
}
