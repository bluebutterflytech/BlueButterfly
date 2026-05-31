import React, { useState, useEffect } from "react";
import { Order } from "../types";
import { Search, Printer, CheckCircle, AlertTriangle, ArrowLeft, Download, ShieldCheck, Mail, Phone, MapPin, Building, Copy, FileText, Check, Lock } from "lucide-react";

interface TrackOrderViewProps {
  onNavigateToShop: () => void;
  orders?: Order[];
  onBackToHome?: () => void;
}

export default function TrackOrderView({ onNavigateToShop, orders: initialOrders, onBackToHome }: TrackOrderViewProps) {
  const [orderIdInput, setOrderIdInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedText, setCopiedText] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  // Parse Query ID from URL if provided (e.g. tracking redirect)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackingId = params.get("trackId") || params.get("orderId");
    if (trackingId) {
      setOrderIdInput(trackingId);
      setSearchQuery(trackingId);
      handleSearch(trackingId);
    }
  }, []);

  const handleSearchClick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderIdInput.trim()) return;
    setSearchQuery(orderIdInput.trim());
    handleSearch(orderIdInput.trim());
  };

  const handleSearch = async (targetId: string) => {
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${targetId}`);
      if (res.ok) {
        const data = await res.json();
        setOrder(data);
      } else {
        setError(`We could not locate transaction details under "${targetId}". Please verify the ID and retry.`);
      }
    } catch (err) {
      console.error(err);
      setError("Network connectivity error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  const handlePrintWindow = () => {
    if (!order) return;
    
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      // Direct print fallback if popup blocked
      window.print();
      return;
    }

    const isPaid = order.paymentStatus === "Paid";
    const statusLabel = isPaid ? "PAID / OFFICIAL TAX INVOICE" : "UNPAID / PROFORMA RESERVATION RECEIPT";
    const statusColor = isPaid ? "#10b981" : "#f59e0b";
    
    const itemsHTML = order.items.map(it => `
      <tr style="border-bottom: 1px solid #eee;">
        <td style="padding: 12px 8px; text-align: left; font-size: 13px;">
          <strong>${it.name}</strong><br>
          <span style="color: #666; font-size: 11px;">Size: ${it.size} | Color: ${it.color}</span>
        </td>
        <td style="padding: 12px 8px; text-align: center; font-size: 13px;">${it.quantity}</td>
        <td style="padding: 12px 8px; text-align: right; font-size: 13px;">₹${it.price.toLocaleString("en-IN")}</td>
        <td style="padding: 12px 8px; text-align: right; font-size: 13px;">₹${(it.price * it.quantity).toLocaleString("en-IN")}</td>
      </tr>
    `).join("");

    const cgst = Math.round((order.totalAmount * 0.09) * 100) / 100;
    const sgst = Math.round((order.totalAmount * 0.09) * 100) / 100;
    const subtotal = order.totalAmount - (cgst + sgst);

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Invoice - ${order.id}</title>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; padding: 40px; color: #111; line-height: 1.5; background: #fff; }
            .container { max-width: 800px; margin: auto; padding: 25px; border: 1px solid #e5e7eb; border-radius: 8px; }
            .invoice-header { display: flex; justify-content: space-between; align-items: start; border-bottom: 2px solid #00d2ff; padding-bottom: 20px; margin-bottom: 25px; }
            .brand-logo { font-size: 22px; font-weight: 800; tracking-spacing: 1px; color: #000; text-transform: uppercase; }
            .brand-logo span { color: #3b82f6; }
            .invoice-title-block { text-align: right; }
            .invoice-title { font-size: 24px; font-weight: 900; color: #000; letter-spacing: -0.5px; text-transform: uppercase; margin: 0; }
            .status-badge { display: inline-block; padding: 4px 10px; font-size: 11px; font-weight: bold; border-radius: 4px; border: 1px solid ${statusColor}; color: ${statusColor}; margin-top: 8px; text-transform: uppercase; font-family: monospace; }
            .info-grid { display: grid; grid-template-cols: 1fr 1fr; gap: 30px; margin-bottom: 30px; }
            .info-block h4 { font-size: 11px; font-weight: bold; text-transform: uppercase; color: #6b7280; margin: 0 0 8px 0; border-bottom: 1px solid #f3f4f6; padding-bottom: 4px; }
            .info-block p { font-size: 13px; margin: 2px 0; color: #374151; }
            .details-table { width: 100%; border-collapse: collapse; margin-bottom: 25px; }
            .details-table th { background-color: #f9fafb; padding: 10px 8px; text-align: left; font-size: 11px; font-weight: bold; text-transform: uppercase; color: #4b5563; border-bottom: 1px solid #e5e7eb; }
            .pricing-box { width: 45%; margin-left: auto; margin-top: 20px; font-size: 13px; }
            .pricing-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; }
            .pricing-row.total-row { border-top: 1px solid #e5e7eb; font-weight: bold; font-size: 15px; color: #3b82f6; border-bottom: none; }
            .notes-box { font-size: 11px; color: #6b7280; padding: 15px; background: #f9fafb; border-radius: 6px; margin-top: 30px; border-left: 3px solid #3b82f6; }
            .footer-copyright { text-align: center; font-size: 11px; color: #9ca3af; margin-top: 40px; border-t: 1px dashed #e5e7eb; padding-top: 15px; }
            @media print {
              body { padding: 15px; }
              .container { border: none; padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="invoice-header">
              <div>
                <div class="brand-logo">BLUE <span>BUTTERFLY</span> APPAREL</div>
                <div style="font-size: 11px; color: #4b5563; margin-top: 4px;">Exclusive Luxury Capsule Releases &bull; Chennai, TN</div>
              </div>
              <div class="invoice-title-block">
                <h1 class="invoice-title">Tax Invoice</h1>
                <div class="status-badge">${statusLabel}</div>
              </div>
            </div>

            <div class="info-grid">
              <div class="info-block">
                <h4>Billing & Shipment Details</h4>
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Mobile No:</strong> ${order.customerPhone}</p>
                <p><strong>Destination:</strong> ${order.customerAddress}</p>
                ${order.customerEmail ? `<p><strong>Email ID:</strong> ${order.customerEmail}</p>` : ""}
              </div>
              <div class="info-block" style="text-align: right;">
                <h4>Audit Classification</h4>
                <p><strong>Order Ref ID:</strong> ${order.id}</p>
                <p><strong>Fulfillment Date:</strong> ${new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
                <p><strong>Settlement Type:</strong> ${order.paymentMethod}</p>
                <p><strong>Tax Invoice No:</strong> BB-INV-${order.id.split("-").pop()}</p>
              </div>
            </div>

            <table class="details-table">
              <thead>
                <tr>
                  <th style="text-align: left;">Garment Capsule Description</th>
                  <th style="text-align: center; width: 60px;">Qty</th>
                  <th style="text-align: right; width: 100px;">Unit Rate</th>
                  <th style="text-align: right; width: 120px;">Net Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHTML}
              </tbody>
            </table>

            <div class="pricing-box">
              <div class="pricing-row">
                <span>Value Subtotal</span>
                <span>₹${subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div class="pricing-row">
                <span>Central GST (9%)</span>
                <span>₹${cgst.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div class="pricing-row">
                <span>State GST (9%)</span>
                <span>₹${sgst.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
              </div>
              <div class="pricing-row total-row">
                <span>Settled Total (Net)</span>
                <span>₹${order.totalAmount.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div class="notes-box">
              <strong>Warranty Term & Disclaimers:</strong><br>
              This is a digital official tax invoice generated in compliance with Blue Butterfly Apparel's design verification engines. All premium butterfly prints are eligible for warranty protection lasting up to 100 machine washes. Refrain from high-temp spinning to preserve textile integrity.
            </div>

            <div class="footer-copyright">
              © 2026 BLUE BUTTERFLY APPAREL CO. REGISTERED IN INDIA. ALL RIGHTS RESERVED.
            </div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 1200);
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDirectWebPrint = () => {
    window.print();
  };

  return (
    <div id="invoice-verification-view" className="pt-24 pb-20 bg-[#050508] text-white min-h-screen relative overflow-hidden select-none">
      {/* Background Decorative Pulses */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] radial-pulse-cyan opacity-20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/5 right-10 w-[350px] h-[350px] radial-pulse-blue opacity-15 blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto w-full px-4 relative z-10">
        
        {/* Top Breadcrumb */}
        <div className="flex justify-between items-center mb-8 border-b border-zinc-950 pb-4 font-mono">
          <button
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-cyan-400 font-bold uppercase transition-colors duration-200 cursor-pointer"
          >
            <ArrowLeft size={13} />
            Back to Wardrobe
          </button>
          <span className="text-[10px] tracking-widest text-[#00d2ff] font-extrabold uppercase">
            ⚡ MERCHANDISE INVOICE DESK
          </span>
        </div>

        {/* Dashboard Introduction Header */}
        <div className="text-center mb-10 max-w-xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3.5xl font-extrabold text-white tracking-tight uppercase leading-none">
            Invoice Verification Desk
          </h2>
          <p className="text-[11px] text-zinc-400 mt-2 font-sans font-light leading-relaxed">
            Enter your capsule transaction reference ID (e.g. <strong className="text-[#00d2ff] font-mono">BB-ORDER-123456</strong>) generated during check out to query status logs and print certified invoices.
          </p>
        </div>

        {/* Search Module Box */}
        <div className="max-w-xl mx-auto mb-10">
          <form onSubmit={handleSearchClick} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                required
                placeholder="PROD-ID / BB-ORDER-XXXXXX"
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                className="w-full bg-black/95 border border-[#00d2ff]/20 focus:border-[#00d2ff]/70 text-white rounded-lg p-3.5 pl-10 text-xs focus:outline-none focus:ring-1 focus:ring-cyan-500/20 font-mono tracking-widest uppercase transition-all"
              />
              <Search size={14} className="absolute left-3.5 top-4.5 text-zinc-550" />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3.5 bg-gradient-to-r from-blue-700 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-mono text-xs font-bold uppercase tracking-widest rounded-lg flex items-center gap-2 border border-cyan-400/20 shadow-md hover:shadow-cyan-400/5 cursor-pointer select-none"
            >
              {loading ? "SEARCHING..." : "QUERY"}
            </button>
          </form>

          {/* Quick instructions indicator */}
          <span className="block mt-2.5 text-[9.5px] text-zinc-550 font-mono uppercase text-center tracking-wide">
            Verified Payments Immediately Yield Printable Tax Ledgers
          </span>
        </div>

        {/* Feedback / Error state */}
        {error && (
          <div className="max-w-xl mx-auto p-4.5 rounded-xl bg-red-950/20 border border-red-900/40 text-red-400 text-xs font-mono text-center mb-10 flex items-center justify-center gap-2">
            <AlertTriangle size={14} className="shrink-0 animate-bounce" />
            <span>{error}</span>
          </div>
        )}

        {/* Dynamic Display Layout */}
        {order ? (
          <div className="animate-fade-in flex flex-col gap-8">
            
            {/* Status Information Box */}
            <div className={`p-6 rounded-2xl border ${order.paymentStatus === "Paid" ? "border-green-500/30 bg-green-950/5 shadow-[0_0_20px_rgba(34,197,94,0.02)]" : "border-amber-500/25 bg-amber-950/5"} flex flex-col sm:flex-row items-center justify-between gap-5`}>
              <div className="flex items-center gap-4 text-center sm:text-left">
                {order.paymentStatus === "Paid" ? (
                  <div className="w-12 h-12 rounded-full bg-green-950/50 border border-green-500/40 flex items-center justify-center text-green-400 shrink-0 shadow-[0_0_15px_rgba(34,197,94,0.15)] animate-pulse">
                    <CheckCircle size={22} />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-amber-950/50 border border-amber-500/40 flex items-center justify-center text-amber-400 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.15)] animate-pulse">
                    <AlertTriangle size={22} />
                  </div>
                )}
                <div>
                  <span className={`text-[10px] font-mono tracking-widest uppercase font-extrabold ${order.paymentStatus === "Paid" ? "text-green-400" : "text-amber-400"}`}>
                    System Auditing Status
                  </span>
                  <p className="text-white text-base font-bold uppercase mt-0.5">
                    {order.paymentStatus === "Paid" ? "✓ PAYMENT VERIFIED - INVOICE UNLOCKED" : "⚡ PENDING ESCROW VERIFICATION"}
                  </p>
                  <p className="text-[11px] text-zinc-400 font-sans font-light mt-0.5 leading-relaxed max-w-lg">
                    {order.paymentStatus === "Paid" 
                      ? "Success clearance received. The official tax invoice has been validated and cleared for filing, downloads, or printing."
                      : `A reservation for ID ${order.id} was found but transaction settlement is unverified. If you transferred ₹${order.totalAmount} via UPI, manually check with support below.`}
                  </p>
                </div>
              </div>

              {order.paymentStatus !== "Paid" && (
                <a
                  href={`https://wa.me/919080873605?text=Hello%20Blue%20Butterfly%20Apparel%20Team!%20My%20order%20is%20${order.id}%20totaling%20Rs.%20${order.totalAmount}.%20I%20have%20transferred%20the%20sum%20and%20need%20payment%20verification%20to%20unlock%20my%20invoice.`}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:border-amber-400/30 text-amber-400 hover:text-white rounded font-mono text-[10px] uppercase font-bold tracking-widest transition-all duration-200 cursor-pointer text-center whitespace-nowrap"
                >
                  Verify on WhatsApp 💬
                </a>
              )}
            </div>

            {/* Simulated Desktop Preview Card */}
            <div id="printable-invoice-area" className="p-8 rounded-2xl bg-luxury-card border border-zinc-900 glass-panel relative shadow-xl overflow-hidden font-mono text-zinc-300">
              {/* Semi-transparent watermark for pending invoices */}
              {order.paymentStatus !== "Paid" && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-10">
                  <div className="text-amber-500/10 text-5xl sm:text-7xl font-mono font-extrabold tracking-widest border-4 border-amber-500/10 p-4 rounded-xl uppercase rotate-12">
                    PROFORMA - UNVERIFIED
                  </div>
                </div>
              )}

              {/* Invoice Layout */}
              <div className="flex flex-col gap-6 relative z-10 text-xs">
                {/* Header Row */}
                <div className="flex justify-between items-start gap-4 border-b border-zinc-900 pb-5">
                  <div>
                    <strong className="text-white text-base tracking-widest">BLUE BUTTERFLY APPAREL</strong>
                    <p className="text-[10px] text-zinc-500 font-sans font-light mt-1 uppercase">Limited Capsule Drops & Streetwear base</p>
                    <p className="text-[9.5px] text-zinc-650 mt-0.5">Chennai, Tamil Nadu, India | bluebutterflytechofficial@gmail.com</p>
                  </div>
                  <div className="text-right">
                    <h3 className="text-white text-lg font-bold tracking-widest uppercase">TAX INVOICE</h3>
                    <span className="text-[9.5px] text-zinc-500 block uppercase mt-1">Classification Ledger</span>
                    <strong className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded ${order.paymentStatus === "Paid" ? "bg-green-950/20 text-green-400 border border-green-800/20" : "bg-amber-950/30 text-amber-400 border border-amber-800/20"}`}>
                      {order.paymentStatus === "Paid" ? "OFFICIAL PAID" : "PENDING AUDIT"}
                    </strong>
                  </div>
                </div>

                {/* Billing Metadata Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-zinc-900 pb-5 text-[11px]">
                  <div className="flex flex-col gap-1 pr-6 border-r border-zinc-950">
                    <span className="text-zinc-650 uppercase tracking-widest font-bold text-[9px]">Shipped & Billed To</span>
                    <p className="text-white font-bold uppercase">{order.customerName}</p>
                    <p className="text-zinc-400 font-sans font-light leading-relaxed mt-0.5">{order.customerAddress}</p>
                    <p className="text-zinc-400 mt-1">Phone: <strong className="text-white font-mono">{order.customerPhone}</strong></p>
                    {order.customerEmail && <p className="text-zinc-450 mt-0.5">Email: <span className="text-zinc-300 font-sans">{order.customerEmail}</span></p>}
                  </div>
                  <div className="flex flex-col gap-1 md:pl-6">
                    <span className="text-zinc-650 uppercase tracking-widest font-bold text-[9px]">Audit Reference Meta</span>
                    <p className="flex justify-between"><span>Reference ID:</span> <strong className="text-white tracking-wider">{order.id}</strong></p>
                    <p className="flex justify-between"><span>Registry Date:</span> <span className="text-zinc-300">{new Date(order.createdAt).toLocaleDateString("en-IN")}</span></p>
                    <p className="flex justify-between"><span>Settlement Mode:</span> <span className="text-zinc-300 font-bold uppercase text-[#00d2ff]">{order.paymentMethod}</span></p>
                    <p className="flex justify-between"><span>Accounting Ledger:</span> <strong className="text-white">BB-INV-{order.id.split("-").pop()}</strong></p>
                  </div>
                </div>

                {/* Receipt Breakdown Table */}
                <div className="flex flex-col gap-2.5">
                  <span className="text-zinc-650 uppercase tracking-widest font-bold text-[9px] block">Apparel Garment Breakdown</span>
                  
                  <div className="border border-zinc-900 rounded-lg overflow-hidden">
                    <table className="w-full text-left font-mono text-[10.5px]">
                      <thead>
                        <tr className="bg-zinc-950/60 border-b border-zinc-900 text-zinc-500 uppercase tracking-wider">
                          <th className="p-3">Garment Details</th>
                          <th className="p-3 text-center w-16">Qty</th>
                          <th className="p-3 text-right w-24">Rate</th>
                          <th className="p-3 text-right w-28">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-900">
                        {order.items.map((it, idx) => (
                          <tr key={idx} className="hover:bg-zinc-950/20">
                            <td className="p-3">
                              <span className="text-white uppercase font-bold block">{it.name}</span>
                              <span className="text-zinc-550 block text-[9.5px] mt-0.5">SIZE: {it.size} | CUSTOM TAPER COLOR: {it.color}</span>
                            </td>
                            <td className="p-3 text-center text-zinc-200">{it.quantity}</td>
                            <td className="p-3 text-right text-zinc-300">₹{it.price.toLocaleString("en-IN")}</td>
                            <td className="p-3 text-right text-white font-bold">₹{(it.price * it.quantity).toLocaleString("en-IN")}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Bottom Pricing Ledger */}
                <div className="flex justify-end pt-2 text-[11px]">
                  <div className="w-72 flex flex-col gap-2 pl-4 border-l border-zinc-900">
                    <div className="flex justify-between text-zinc-500">
                      <span>Value Subtotal</span>
                      <span>₹{(order.totalAmount - (Math.round((order.totalAmount * 0.09) * 100) / 100) * 2).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>CGST (9.0%)</span>
                      <span>₹{(Math.round((order.totalAmount * 0.09) * 100) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-zinc-500">
                      <span>SGST (9.0%)</span>
                      <span>₹{(Math.round((order.totalAmount * 0.09) * 100) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between border-t border-zinc-900 pt-2 font-bold text-sm text-[#00d2ff]">
                      <span>Amount Net Total</span>
                      <span>₹{order.totalAmount.toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* Important Audit Disclaimers */}
                <div className="p-3 px-4 rounded bg-[#070912] border border-zinc-900/60 font-light text-[9.5px] leading-relaxed text-zinc-500 font-sans uppercase">
                  <strong>Standard Warrenty Term Details:</strong> All prints are protected for up to 100 machine washes. To assert compliance audits, utilize invoice reference: <strong>BB-INV-{order.id.split("-").pop()}</strong>. This generation conforms with secure transaction logs.
                </div>
              </div>
            </div>

            {/* Printable Action Desk Trigger */}
            <div className="max-w-xl mx-auto w-full flex flex-col sm:flex-row gap-4 font-mono select-none">
              {order.paymentStatus === "Paid" ? (
                <button
                  onClick={handlePrintWindow}
                  className="flex-1 py-3.5 px-4 bg-gradient-to-r from-green-700 to-emerald-500 hover:from-green-600 hover:to-emerald-400 text-white rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-transform hover:scale-101 cursor-pointer border border-emerald-500/20"
                >
                  <Printer size={13} className="shrink-0" />
                  Print Verified Tax Invoice
                </button>
              ) : (
                <button
                  disabled
                  title="Official invoice printing is locked until payment confirmation by admin."
                  className="flex-1 py-3.5 px-4 bg-zinc-900 border border-zinc-850 text-zinc-500 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-not-allowed opacity-60"
                >
                  <Lock size={12} className="shrink-0" />
                  Print Option Locked (Payment Pending)
                </button>
              )}

              <button
                onClick={() => {
                  setOrder(null);
                  setOrderIdInput("");
                  setSearchQuery("");
                }}
                className="py-3.5 px-6 bg-zinc-950 border border-zinc-900 hover:border-zinc-800 text-zinc-400 hover:text-white rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                Query Another ID
              </button>
            </div>

          </div>
        ) : (
          /* Empty / Default Searching Welcome Desk */
          <div className="max-w-xl mx-auto p-12 rounded-2xl bg-zinc-950/40 border border-zinc-900 text-center flex flex-col items-center gap-5 relative overflow-hidden">
            <FileText size={36} className="text-zinc-700 animate-pulse mt-2" />
            <div>
              <span className="font-mono text-[9px] text-[#00d2ff] tracking-widest uppercase">Blue Butterfly Registry Panel</span>
              <h3 className="font-display text-white text-base font-bold uppercase mt-1">Pending Invoice Verification Query</h3>
              <p className="text-xs text-zinc-550 leading-relaxed font-sans pr-2 pl-2 mt-1.5">
                Active orders paid with UPI or Net Banking require administrator verification. Enter your tracking reference to check if the payment has cleared, and unlock your official tax receipt logs.
              </p>
            </div>
            
            {/* Quick Helper contacts list */}
            <div className="w-full mt-2 pt-5 border-t border-zinc-900/40 text-left font-mono text-[10px] space-y-2 text-zinc-500">
              <span className="block text-[#00d2ff] font-bold text-[9px] uppercase tracking-wider mb-2">Merchandising Operations Desk:</span>
              <p className="flex items-center gap-2"><Mail size={12} className="text-cyan-500/40" /> bluebutterflytechofficial@gmail.com</p>
              <p className="flex items-center gap-2"><Phone size={12} className="text-cyan-500/40" /> +91 9080873605 (WhatsApp Support)</p>
              <p className="flex items-center gap-2"><MapPin size={12} className="text-cyan-500/40" /> Chennai Capsule Release Hub</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
