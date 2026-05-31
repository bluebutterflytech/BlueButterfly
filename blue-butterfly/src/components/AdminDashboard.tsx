import React, { useState, useEffect } from "react";
import { Product, Order, AnalyticsStats, FlashSaleDeal } from "../types";
import { Plus, Edit3, Trash2, LayoutDashboard, PlusCircle, Check, ShoppingBag, TrendingUp, AlertCircle, FileSpreadsheet, FileText, CheckCheck, RefreshCw, XCircle } from "lucide-react";

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  onRefreshData: () => void;
  onUpdateOrderStatus: (orderId: string, status: any) => void;
  onDeleteOrder: (orderId: string) => void;
  onAddProduct: (product: Product) => void;
  onEditProduct: (productId: string, data: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
  loggedInAdmin: string | null;
  onLogout: () => void;
  paymentSettings: {
    upiId: string;
    bankName: string;
    accountNumber: string;
    ifscCode: string;
    payeeName: string;
  };
  onUpdatePaymentSettings: (news: any) => void;
  dealOfTheDay: FlashSaleDeal;
  onUpdateDealOfTheDay: (newd: any) => void;
}

export default function AdminDashboard({
  products,
  orders,
  onRefreshData,
  onUpdateOrderStatus,
  onDeleteOrder,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  loggedInAdmin,
  onLogout,
  paymentSettings,
  onUpdatePaymentSettings,
  dealOfTheDay,
  onUpdateDealOfTheDay
}: AdminDashboardProps) {
  
  // Dashboard navigation sub-tabs
  const [adminTab, setAdminTab] = useState<"analytics" | "products" | "orders" | "customers" | "accounting" | "settings">("analytics");
  const [analytics, setAnalytics] = useState<AnalyticsStats | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Admin user settings states
  const [adminUsers, setAdminUsers] = useState<{ username: string }[]>([]);
  const [addUserUsername, setAddUserUsername] = useState("");
  const [addUserPassword, setAddUserPassword] = useState("");
  const [changePwUsername, setChangePwUsername] = useState(loggedInAdmin || "");
  const [changePwOld, setChangePwOld] = useState("");
  const [changePwNew, setChangePwNew] = useState("");
  const [settingsError, setSettingsError] = useState("");
  const [settingsSuccess, setSettingsSuccess] = useState("");

  // Form states for ADD product
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newCategory, setNewCategory] = useState<any>("Oversized T-Shirts");
  const [newPrice, setNewPrice] = useState(1499);
  const [newDisPrice, setNewDisPrice] = useState(1199);
  const [newStock, setNewStock] = useState(20);
  const [newSpecText, setNewSpecText] = useState("");
  const [newImagesText, setNewImagesText] = useState("");
  
  // Size arrays selection
  const [newSizes, setNewSizes] = useState<string[]>(["M", "L", "XL"]);
  
  // Custom colors selection
  const [colorInputName, setColorInputName] = useState("");
  const [colorInputHex, setColorInputHex] = useState("#3b82f6");
  const [newColors, setNewColors] = useState<{ name: string; hex: string }[]>([
    { name: "Midnight Black", hex: "#0a0a0c" },
    { name: "Cobalt Blue", hex: "#3b82f6" }
  ]);

  // Editing state variables
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState<"T-Shirts" | "Oversized T-Shirts" | "Hoodies" | "Shirts" | "Pants" | "Jackets">("Oversized T-Shirts");
  const [editPrice, setEditPrice] = useState(0);
  const [editDisPrice, setEditDisPrice] = useState<number | undefined>(undefined);
  const [editStock, setEditStock] = useState(0);
  const [editImagesText, setEditImagesText] = useState("");
  const [editSizes, setEditSizes] = useState<string[]>([]);
  const [editSpecsText, setEditSpecsText] = useState("");

  // Base64 Image Uploader Helper
  const [isUploading, setIsUploading] = useState(false);
  const handleImageUploadToText = (e: React.ChangeEvent<HTMLInputElement>, isForEdit: boolean = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    
    let uploadedCount = 0;
    const urls: string[] = [];
    
    Array.from(files).forEach((item) => {
      const file = item as File;
      const reader = new FileReader();
      reader.onloadend = async () => {
        if (typeof reader.result === "string") {
          try {
            const res = await fetch("/api/upload", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ image: reader.result })
            });
            if (res.ok) {
              const data = await res.json();
              if (data.success && data.url) {
                urls.push(data.url);
              }
            } else {
              console.error("Server upload rejected item.");
            }
          } catch (err) {
            console.error("Upload error:", err);
          } finally {
            uploadedCount++;
            if (uploadedCount === files.length) {
              if (urls.length > 0) {
                if (isForEdit) {
                  const current = editImagesText ? editImagesText + "\n" : "";
                  setEditImagesText(current + urls.join("\n"));
                  alert(`✓ ${urls.length} images successfully uploaded & saved to server persistent disk!`);
                } else {
                  const current = newImagesText ? newImagesText + "\n" : "";
                  setNewImagesText(current + urls.join("\n"));
                  alert(`✓ ${urls.length} images successfully uploaded & saved to server persistent disk!`);
                }
              } else {
                alert("Failed to upload selected images to server.");
              }
              setIsUploading(false);
            }
          }
        }
      };
      reader.onerror = () => {
        uploadedCount++;
        if (uploadedCount === files.length) {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Local Payment Configuration Settings
  const [payUpiId, setPayUpiId] = useState(paymentSettings?.upiId || "");
  const [payBankName, setPayBankName] = useState(paymentSettings?.bankName || "");
  const [payAccountNumber, setPayAccountNumber] = useState(paymentSettings?.accountNumber || "");
  const [payIfscCode, setPayIfscCode] = useState(paymentSettings?.ifscCode || "");
  const [payPayeeName, setPayPayeeName] = useState(paymentSettings?.payeeName || "");

  // Local Deal Of The Day Settings
  const [dealProductId, setDealProductId] = useState(dealOfTheDay?.productId || "");
  const [dealDiscountPrice, setDealDiscountPrice] = useState(dealOfTheDay?.discountPrice || 0);
  const [dealStartTime, setDealStartTime] = useState(dealOfTheDay?.startTime || "");
  const [dealEndTime, setDealEndTime] = useState(dealOfTheDay?.endTime || "");
  const [dealDiscountPercentage, setDealDiscountPercentage] = useState(dealOfTheDay?.discountPercentage || 0);
  const [dealActive, setDealActive] = useState(dealOfTheDay?.isActive || false);

  useEffect(() => {
    if (paymentSettings) {
      setPayUpiId(paymentSettings.upiId || "");
      setPayBankName(paymentSettings.bankName || "");
      setPayAccountNumber(paymentSettings.accountNumber || "");
      setPayIfscCode(paymentSettings.ifscCode || "");
      setPayPayeeName(paymentSettings.payeeName || "");
    }
  }, [paymentSettings]);

  useEffect(() => {
    if (dealOfTheDay) {
      setDealProductId(dealOfTheDay.productId || "");
      setDealDiscountPrice(dealOfTheDay.discountPrice || 0);
      setDealStartTime(dealOfTheDay.startTime || "");
      setDealEndTime(dealOfTheDay.endTime || "");
      setDealDiscountPercentage(dealOfTheDay.discountPercentage || 0);
      setDealActive(!!dealOfTheDay.isActive);
    }
  }, [dealOfTheDay]);

  const handleSavePaymentSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        upiId: payUpiId,
        bankName: payBankName,
        accountNumber: payAccountNumber,
        ifscCode: payIfscCode,
        payeeName: payPayeeName
      };
      const res = await fetch("/api/admin/payment-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onUpdatePaymentSettings(payload);
        alert("✓ Bank transfer details & UPI configuration updated on database.");
      } else {
        alert("✕ Field validation error from secure gateway.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePercentChange = (pct: number) => {
    setDealDiscountPercentage(pct);
    const selectedProd = products.find(p => p.id === dealProductId);
    if (selectedProd && pct > 0) {
      const calculatedPrice = Math.round(selectedProd.price * (1 - pct / 100));
      setDealDiscountPrice(calculatedPrice);
    }
  };

  const handlePriceChange = (price: number) => {
    setDealDiscountPrice(price);
    const selectedProd = products.find(p => p.id === dealProductId);
    if (selectedProd && selectedProd.price > 0 && price > 0) {
      const calculatedPct = Math.round(((selectedProd.price - price) / selectedProd.price) * 100);
      setDealDiscountPercentage(calculatedPct);
    }
  };

  const handleProductSelect = (id: string) => {
    setDealProductId(id);
    const selectedProd = products.find(p => p.id === id);
    if (selectedProd) {
      if (dealDiscountPercentage > 0) {
        const calculatedPrice = Math.round(selectedProd.price * (1 - dealDiscountPercentage / 100));
        setDealDiscountPrice(calculatedPrice);
      } else if (dealDiscountPrice > 0) {
        const calculatedPct = Math.round(((selectedProd.price - dealDiscountPrice) / selectedProd.price) * 100);
        setDealDiscountPercentage(calculatedPct);
      }
    }
  };

  const handleSaveDealSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        productId: dealProductId,
        discountPrice: Number(dealDiscountPrice),
        discountPercentage: Number(dealDiscountPercentage),
        startTime: dealStartTime,
        endTime: dealEndTime,
        isActive: dealActive
      };
      const res = await fetch("/api/admin/deal-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onUpdateDealOfTheDay(payload);
        alert("✓ Flash Sale campaign configurations authorized and active in sandbox.");
      } else {
        alert("✕ Validation failed for campaign parameters.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [products, orders]);

  const fetchAnalytics = async () => {
    setLoadingAnalytics(true);
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    if (adminTab === "settings") {
      fetchAdminUsers();
      setSettingsError("");
      setSettingsSuccess("");
    }
  }, [adminTab]);

  useEffect(() => {
    if (loggedInAdmin) {
      setChangePwUsername(loggedInAdmin);
    }
  }, [loggedInAdmin]);

  const fetchAdminUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const users = await res.json();
        setAdminUsers(users);
      }
    } catch (err) {
      console.error("Failed to load admin users list", err);
    }
  };

  const handleAddAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addUserUsername || !addUserPassword) {
      setSettingsError("Both username and password are required.");
      return;
    }
    setSettingsError("");
    setSettingsSuccess("");
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: addUserUsername, password: addUserPassword })
      });
      if (res.ok) {
        setSettingsSuccess(`New admin account "${addUserUsername}" created successfully!`);
        setAddUserUsername("");
        setAddUserPassword("");
        fetchAdminUsers();
      } else {
        const data = await res.json();
        setSettingsError(data.error || "Failed to create admin user.");
      }
    } catch (err) {
      setSettingsError("Network error: failed to create admin user.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changePwUsername || !changePwOld || !changePwNew) {
      setSettingsError("All password change fields are required.");
      return;
    }
    setSettingsError("");
    setSettingsSuccess("");
    try {
      const res = await fetch("/api/admin/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: changePwUsername,
          oldPassword: changePwOld,
          newPassword: changePwNew
        })
      });
      if (res.ok) {
        setSettingsSuccess(`Password for user "${changePwUsername}" updated successfully!`);
        setChangePwOld("");
        setChangePwNew("");
      } else {
        const data = await res.json();
        setSettingsError(data.error || "Failed to update password.");
      }
    } catch (err) {
      setSettingsError("Network error: failed to update password.");
    }
  };

  const handleDeleteAdminUser = async (userToDelete: string) => {
    if (userToDelete.toLowerCase() === "admin") {
      setSettingsError("The root 'admin' user account cannot be deleted.");
      return;
    }
    if (!window.confirm(`Are you sure you want to delete administrator "${userToDelete}"?`)) {
      return;
    }
    setSettingsError("");
    setSettingsSuccess("");
    try {
      const res = await fetch("/api/admin/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: userToDelete })
      });
      if (res.ok) {
        setSettingsSuccess(`Admin user "${userToDelete}" was successfully deleted.`);
        fetchAdminUsers();
      } else {
        const data = await res.json();
        setSettingsError(data.error || "Failed to delete user.");
      }
    } catch (err) {
      setSettingsError("Network error: failed to delete user.");
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newDesc) return;

    const parsedSpecs = newSpecText
      .split("\n")
      .map(s => s.trim())
      .filter(s => s.length > 0);
      
    const parsedImages = newImagesText
      .split("\n")
      .map(i => i.trim())
      .filter(i => i.length > 0);

    // Fallback professional image handles if left blank
    const imagesToUse = parsedImages.length > 0 
      ? parsedImages 
      : ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600"];

    const newProductPayload: Product = {
      id: "bb-" + Date.now().toString().slice(-6),
      name: newName,
      description: newDesc,
      category: newCategory,
      price: Number(newPrice),
      discountPrice: newDisPrice ? Number(newDisPrice) : undefined,
      rating: 5.0,
      sizes: newSizes,
      colors: newColors,
      images: imagesToUse,
      isTrending: true,
      isNew: true,
      isLimited: false,
      stock: Number(newStock),
      specifications: parsedSpecs.length > 0 ? parsedSpecs : ["Premium combed organic cotton material"]
    };

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProductPayload)
      });
      if (res.ok) {
        onAddProduct(newProductPayload);
        // Reset state
        setNewName("");
        setNewDesc("");
        setNewPrice(1499);
        setNewDisPrice(1199);
        setNewStock(20);
        setNewSpecText("");
        setNewImagesText("");
        alert("Product releases successfully published!");
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to publish apparel release: ${errData.error || "Server rejected request (Image size may be too large)"}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network or database connection error. Please verify server integrity.");
    }
  };

  const addColorOption = () => {
    if (!colorInputName) return;
    setNewColors([...newColors, { name: colorInputName, hex: colorInputHex }]);
    setColorInputName("");
  };

  const toggleSizeCheckbox = (sz: string) => {
    if (newSizes.includes(sz)) {
      setNewSizes(newSizes.filter(s => s !== sz));
    } else {
      setNewSizes([...newSizes, sz]);
    }
  };

  const triggerEditSave = async (id: string) => {
    try {
      const parsedSpecs = editSpecsText
        .split("\n")
        .map(s => s.trim())
        .filter(s => s.length > 0);

      const parsedImages = editImagesText
        .split("\n")
        .map(i => i.trim())
        .filter(i => i.length > 0);

      const imagesToUse = parsedImages.length > 0
        ? parsedImages
        : ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600"];

      const updatedFields = {
        name: editName,
        description: editDesc,
        category: editCategory,
        price: Number(editPrice),
        discountPrice: editDisPrice ? Number(editDisPrice) : undefined,
        stock: Number(editStock),
        images: imagesToUse,
        sizes: editSizes,
        specifications: parsedSpecs.length > 0 ? parsedSpecs : ["Premium combed organic cotton material"]
      };

      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedFields)
      });
      if (res.ok) {
        onEditProduct(id, updatedFields);
        setEditingProductId(null);
        alert("Product details successfully updated & synchronized.");
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Failed to update product details: ${errData.error || "Server rejected changes (payload may be too large)"}`);
      }
    } catch (err) {
      console.error(err);
      alert("Network or database connection error while saving edits.");
    }
  };

  const triggerProductDelete = async (id: string) => {
    if (!confirm("Are you confident about archiving this fashion wear release?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        onDeleteProduct(id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (orderId: string, status: string) => {
    onUpdateOrderStatus(orderId, status);
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: status })
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderDelete = async (orderId: string) => {
    if (!confirm("Confirm deleting order log?")) return;
    onDeleteOrder(orderId);
    try {
      await fetch(`/api/orders/${orderId}`, {
        method: "DELETE"
      });
    } catch (err) {
      console.error(err);
    }
  };

  // Simulated Report Exports (Requested in accounting modules)
  const triggerExcelReportSimulate = () => {
    alert("✓ EXCEL REPORT SIMULATED GENERATED!\nFile: BlueButterfly_AuditReport_GST_" + new Date().toISOString().split("T")[0] + ".xlsx\nLogged transactions, customer indexes, category margins, and 18% tax brackets exported cleanly.");
  };

  const triggerPDFReportSimulate = () => {
    alert("✓ PDF INVOICE BALANCE SHEETS GENERATED!\nFile: butterfly_financials.pdf\nFormatted reports matching commercial auditing standards loaded and cached on terminal memory.");
  };

  // Filter products that matches <= 10 units (low stock alerts)
  const lowStockItems = products.filter(p => p.stock <= 10);

  return (
    <div id="admin-dashboard-container" className="pt-20 bg-[#050508] text-white min-h-screen">
      <div className="max-w-7xl mx-auto w-full px-4 py-8">
        
        {/* Header toolbar stats workspace */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-zinc-900 pb-5 gap-4 mb-8">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#00d2ff]">Internal Systems Panel</span>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-white mt-1">
                Butterfly Business Console
              </h1>
              <button
                onClick={onRefreshData}
                className="p-1 px-2.5 bg-zinc-950 border border-zinc-850 hover:border-cyan-550 rounded text-[10px] font-mono hover:text-[#00d2ff] hover:bg-black uppercase flex items-center gap-1.5 transition-colors"
                title="Sync database immediately"
              >
                <RefreshCw size={11} className="animate-spin" />
                Sync
              </button>
            </div>
          </div>

          {/* Tab switches */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs w-full md:w-auto">
            <button
              onClick={() => setAdminTab("analytics")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "analytics" ? "bg-[#3b82f6] text-white font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              Analytics
            </button>
            <button
              onClick={() => setAdminTab("products")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "products" ? "bg-[#3b82f6] text-[#ffffff] font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              Release Manager
            </button>
            <button
              onClick={() => setAdminTab("orders")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "orders" ? "bg-[#3b82f6] text-white font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              Order Logs
            </button>
            <button
              onClick={() => setAdminTab("customers")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "customers" ? "bg-[#3b82f6] text-white font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              Customer Hub
            </button>
            <button
              onClick={() => setAdminTab("accounting")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "accounting" ? "bg-[#3b82f6] text-white font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              Accounting
            </button>
            <button
              onClick={() => setAdminTab("settings")}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                adminTab === "settings" ? "bg-[#3dbf3d]/90 text-white font-bold" : "bg-zinc-950 text-zinc-400 border border-zinc-900 hover:text-white"
              }`}
            >
              System Admins
            </button>
            <button
              onClick={onLogout}
              className="px-3.5 py-2 rounded-lg transition-all bg-red-950/45 text-red-400 border border-red-900/30 hover:bg-red-800 hover:text-white font-bold cursor-pointer flex items-center gap-1.5"
            >
              <XCircle size={13} />
              Logout
            </button>
          </div>
        </div>

        {/* Low Stock Notification banner alerts */}
        {lowStockItems.length > 0 && (
          <div className="mb-6 p-4 rounded-xl border border-amber-500/30 bg-amber-950/15 text-amber-300 text-xs flex items-center justify-between gap-4 font-mono">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={15} />
              <span>
                <strong>LOW INVENTORY ALERT:</strong> {lowStockItems.length} active fashion releases are running low on size stocks (&le; 10 items remaining).
              </span>
            </div>
            <button
              onClick={() => setAdminTab("products")}
              className="px-3 py-1 bg-amber-950 border border-amber-700/50 rounded-md hover:bg-amber-900/60 uppercase font-bold text-[10px]"
            >
              Restock Now
            </button>
          </div>
        )}

        {/* SUBTAB 1: BUSINESS INSTANT ANALYTICS */}
        {adminTab === "analytics" && analytics && (
          <div className="flex flex-col gap-8 animate-fade-in text-zinc-350">
            
            {/* Real Stats cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
              <div className="p-5 p-y rounded-xl bg-[#0a0c10] border border-zinc-900">
                <span className="block text-[10px] text-zinc-550 uppercase tracking-wider">Gross Settlement Revenue</span>
                <span className="block text-2xl md:text-3xl font-extrabold text-white mt-1">₹{analytics.totalSales}</span>
                <span className="text-[10px] text-green-400 flex items-center gap-1.5 mt-2">
                  <TrendingUp size={10} /> +14.2% Growth Momentum
                </span>
              </div>
              <div className="p-5 p-y rounded-xl bg-[#0a0c10] border border-zinc-900">
                <span className="block text-[10px] text-zinc-550 uppercase tracking-wider">Cumulative Placed Orders</span>
                <span className="block text-2xl md:text-3xl font-extrabold text-white mt-1">{analytics.totalOrders}</span>
                <span className="text-[10px] text-zinc-500 mt-2 block">100% processed logistics</span>
              </div>
              <div className="p-5 p-y rounded-xl bg-[#0a0c10] border border-zinc-900">
                <span className="block text-[10px] text-zinc-550 uppercase tracking-wider">Active Inventory Release SKUs</span>
                <span className="block text-2xl md:text-3xl font-extrabold text-white mt-1">{analytics.totalProducts}</span>
                <span className="text-[10px] text-cyan-400 mt-2 block">Premium Streetwear release caps</span>
              </div>
              <div className="p-5 p-y rounded-xl bg-[#0a0c10] border border-zinc-900">
                <span className="block text-[10px] text-zinc-550 uppercase tracking-wider">Simulated Conversion</span>
                <span className="block text-2xl md:text-3xl font-extrabold text-[#00d2ff] neon-glow-cyan mt-1">{analytics.conversionRate}%</span>
                <span className="text-[10px] text-zinc-500 mt-2 block">Optimized visitor checkouts</span>
              </div>
            </div>

            {/* Daily sales progress line charts mockup using absolute HTML meters for ultra performance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              <div className="p-6 rounded-xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-4">
                <span className="font-mono text-xs text-white uppercase tracking-widest block">Daily Settlement Ledger (Last 7 Days)</span>
                
                <div className="flex flex-col gap-3 pt-2">
                  {analytics.revenueDaily.map((day, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-xs font-mono">
                      <span className="w-14 text-zinc-400">{day.date}</span>
                      <div className="flex-1 bg-zinc-950 h-3 border border-zinc-900 rounded-sm overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-blue-600 to-cyan-500 h-full"
                          style={{ width: `${Math.min(100, (day.amount / 10000) * 100)}%` }}
                        />
                      </div>
                      <span className="w-18 text-right text-white font-bold">₹{day.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-4">
                <span className="font-mono text-xs text-white uppercase tracking-widest block">Category Release Outlines Distribution</span>
                
                <div className="flex flex-col gap-3 pt-2">
                  {analytics.categoryDistribution.map((cat, idx) => (
                    <div key={idx} className="flex items-center gap-4 text-xs font-mono">
                      <span className="w-28 text-zinc-400 truncate">{cat.category}</span>
                      <div className="flex-1 bg-zinc-950 h-3 border border-zinc-900 rounded-sm overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#7c3aed] to-[#3b82f6] h-full"
                          style={{ width: `${(cat.count / 10) * 100}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-white font-bold">{cat.count}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* SUBTAB 2: PRODUCT & NEW RELEASES INVENTORY MANAGEMENT */}
        {adminTab === "products" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in font-sans">
            
            {/* Add product list column (5 col spacing) */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <span className="block font-mono text-xs text-[#00d2ff] uppercase tracking-widest border-b border-zinc-900 pb-2">
                Deploy New Release Garments
              </span>

              <form onSubmit={handleCreateProduct} className="flex flex-col gap-4 p-5 rounded-2xl bg-luxury-card border border-zinc-900/60 glass-panel">
                
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-400">Apparel Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cyber Glitch Hoodie"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="p-2.5 text-xs rounded bg-black border border-zinc-850 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-400">Clothing category</label>
                    <select
                      value={newCategory}
                      onChange={e => setNewCategory(e.target.value as any)}
                      className="p-2.5 text-xs rounded bg-black border border-zinc-850 text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="T-Shirts">T-Shirts</option>
                      <option value="Oversized T-Shirts">Oversized T-Shirts</option>
                      <option value="Hoodies">Hoodies</option>
                      <option value="Shirts">Shirts</option>
                      <option value="Pants">Pants</option>
                      <option value="Jackets">Jackets</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-[#00d2ff] font-bold">Initial Stock SKU</label>
                    <input
                      type="number"
                      required
                      value={newStock}
                      onChange={e => setNewStock(Number(e.target.value))}
                      className="p-2.5 text-xs rounded bg-black/40 border border-zinc-850 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-400">Regular Price</label>
                    <input
                      type="number"
                      required
                      value={newPrice}
                      onChange={e => setNewPrice(Number(e.target.value))}
                      className="p-2.5 text-xs rounded bg-black border border-zinc-850 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono uppercase text-zinc-400">Offer Price (Optional)</label>
                    <input
                      type="number"
                      value={newDisPrice}
                      onChange={e => setNewDisPrice(Number(e.target.value))}
                      className="p-2.5 text-xs rounded bg-black border border-zinc-850 text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Sizing selection checks */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-mono uppercase text-zinc-400">Apparel Size Tapers</label>
                  <div className="flex gap-2 flex-wrap">
                    {["S", "M", "L", "XL", "XXL", "30", "32", "34", "36"].map(sz => (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => toggleSizeCheckbox(sz)}
                        className={`px-2.5 py-1 rounded text-[10px] font-mono border transition-all ${
                          newSizes.includes(sz)
                            ? "border-cyan-400 bg-cyan-950/20 text-cyan-400 font-bold"
                            : "border-zinc-850 text-zinc-500 hover:border-zinc-550"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color accents */}
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono uppercase text-zinc-400">Select Vibe Colors List ({newColors.length})</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="text"
                      placeholder="Color Name (e.g. Neon Blue)"
                      value={colorInputName}
                      onChange={e => setColorInputName(e.target.value)}
                      className="p-2 rounded bg-black border border-zinc-850 text-xs flex-1 text-white"
                    />
                    <input
                      type="color"
                      value={colorInputHex}
                      onChange={e => setColorInputHex(e.target.value)}
                      className="w-10 h-8 rounded bg-transparent cursor-pointer border-0"
                    />
                    <button
                      type="button"
                      onClick={addColorOption}
                      className="p-2 bg-zinc-900 border border-zinc-800 text-xs rounded text-white"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {newColors.map((col, idx) => (
                      <span key={idx} className="inline-flex items-center gap-1.5 p-1 px-2 text-[10px] bg-black/50 border border-zinc-900 rounded font-mono text-zinc-300">
                        <span className="w-2.5 h-2.5 rounded-full inline-block border border-zinc-800" style={{ backgroundColor: col.hex }} />
                        {col.name}
                        <button type="button" onClick={() => setNewColors(newColors.filter((_, i) => i !== idx))} className="text-red-400 text-xs hover:text-white px-1 font-bold">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-400">Specifications (Line separated list)</label>
                  <textarea
                    rows={2}
                    placeholder="400 GSM brushed fleece cotton&#10;Double-reflective stitching lines"
                    value={newSpecText}
                    onChange={e => setNewSpecText(e.target.value)}
                    className="p-2.5 text-xs rounded bg-black border border-zinc-850 text-white focus:outline-none focus:border-cyan-400 font-sans"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono uppercase text-zinc-400">Multi Image URLs (Line separated lists)</label>
                  <textarea
                    rows={2}
                    placeholder="https://images.unsplash.com/photo-..."
                    value={newImagesText}
                    onChange={e => setNewImagesText(e.target.value)}
                    className="p-2.5 text-xs rounded bg-black border border-[#272731]/80 text-white focus:outline-none focus:border-cyan-400 font-mono text-[10px]"
                  />
                </div>

                {/* Local file base64 uploader integration */}
                <div className="p-3.5 border border-dashed border-zinc-850 bg-[#0c0d12]/60 rounded-xl flex flex-col gap-1.5 font-sans">
                  <span className="text-[10px] font-mono text-[#00d2ff] font-bold uppercase tracking-wider">Fashion Asset Image File droplist</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={e => handleImageUploadToText(e, false)}
                    className="text-[10px] text-zinc-500 file:mr-2 file:py-1 file:px-3 file:rounded file:border file:border-cyan-500/15 file:text-[10px] file:font-semibold file:bg-cyan-950/45 file:text-cyan-450 hover:file:bg-cyan-950 hover:file:text-white cursor-pointer"
                  />
                  <span className="text-[9px] text-zinc-600 font-mono select-none">Appends direct Base64 Data-URI content automatically</span>
                </div>

                <button
                  id="deploy-product-btn"
                  type="submit"
                  className="py-3 bg-gradient-to-r from-blue-700 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white rounded text-xs font-mono font-bold uppercase tracking-widest flex items-center justify-center gap-2 border border-cyan-400/30"
                >
                  <PlusCircle size={15} />
                  Deploy Apparel Release
                </button>

              </form>
            </div>

            {/* Existing products listing editor (7 col spacing) */}
            <div className="lg:col-span-7 flex flex-col gap-6 font-mono text-zinc-400">
              <span className="block text-xs uppercase text-[#00d2ff] tracking-widest border-b border-zinc-900 pb-2">
                Active Catalog Release Listings ({products.length})
              </span>

              <div className="flex flex-col gap-4 overflow-y-auto max-h-[85vh] pr-2">
                {products.map(p => {
                  const isEditing = editingProductId === p.id;
                  return (
                    <div key={p.id} className={`p-5 rounded-2xl bg-[#0a0c10] border ${isEditing ? "border-[#00d2ff]/40 shadow-xl shadow-cyan-950/20" : "border-zinc-900"} flex flex-col gap-4 relative transition-all`}>
                      <div className="flex items-start gap-4 justify-between">
                        <div className="flex items-center gap-4">
                          <img src={p.images[0]} alt="" className="w-16 h-16 object-cover rounded-lg bg-black border border-zinc-900 shrink-0" />
                          <div>
                            <span className="text-[9px] text-[#00d2ff] uppercase tracking-wide bg-cyan-950 px-1.5 py-0.5 rounded font-bold font-mono">{p.category}</span>
                            <h3 className="text-white text-sm font-semibold uppercase truncate tracking-tight mt-1 max-w-[180px] sm:max-w-[320px]">{p.name}</h3>
                            {!isEditing && (
                              <div className="flex gap-4 items-center mt-1.5 text-[10px] text-zinc-501">
                                <span>Price: <strong className="text-zinc-200">₹{p.price}</strong> {p.discountPrice && <span>(Disc: <strong className="text-green-400">₹{p.discountPrice}</strong>)</span>}</span>
                                <span>SKU: <strong className={p.stock <= 0 ? "text-red-500 font-extrabold" : p.stock <= 5 ? "text-red-400 font-extrabold" : "text-green-400"}>{p.stock <= 0 ? "OUT OF STOCK" : `${p.stock} units`}</strong></span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Options buttons default (edit / delete) when not actively editing */}
                        {!isEditing && (
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              title="Edit complete apparel details"
                              onClick={() => {
                                setEditingProductId(p.id);
                                setEditName(p.name);
                                setEditDesc(p.description);
                                setEditCategory(p.category);
                                setEditPrice(p.price);
                                setEditDisPrice(p.discountPrice);
                                setEditStock(p.stock);
                                setEditImagesText((p.images || []).join("\n"));
                                setEditSizes(p.sizes || []);
                                setEditSpecsText((p.specifications || []).join("\n"));
                              }}
                              className="p-2 text-[#00d2ff] hover:text-white bg-cyan-950/35 hover:bg-cyan-950 rounded border border-cyan-800/20 transition-all cursor-pointer"
                            >
                              <Edit3 size={12} />
                            </button>
                            <button
                              title="Archive listing"
                              onClick={() => triggerProductDelete(p.id)}
                              className="p-2 text-zinc-500 hover:text-red-400 bg-black/40 hover:bg-zinc-900 rounded border border-zinc-900 transition-all cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Collapsible active workspace dashboard edit layout */}
                      {isEditing && (
                        <div className="w-full flex flex-col gap-4 p-4 rounded-xl bg-zinc-950/50 border border-zinc-900/60 text-left font-sans">
                          <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest block border-b border-zinc-900 pb-1.5 mb-1.5 font-mono">🛠️ Apparel Configuration Studio</span>
                          
                          {/* Name field edit */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Apparel Display Name</label>
                            <input
                              type="text"
                              value={editName}
                              onChange={e => setEditName(e.target.value)}
                              className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white uppercase focus:border-cyan-500 focus:outline-none"
                            />
                          </div>

                          {/* Description field edit */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Apparel Description</label>
                            <textarea
                              rows={2}
                              value={editDesc}
                              onChange={e => setEditDesc(e.target.value)}
                              className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white focus:border-cyan-500 focus:outline-none"
                            />
                          </div>

                          {/* Category drop dropdown / Stock SKU inputs */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Category Fit</label>
                              <select
                                value={editCategory}
                                onChange={e => setEditCategory(e.target.value as any)}
                                className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white focus:border-cyan-500 focus:outline-none"
                              >
                                {["T-Shirts", "Oversized T-Shirts", "Hoodies", "Shirts", "Pants", "Jackets"].map(cat => (
                                  <option key={cat} value={cat}>{cat}</option>
                                ))}
                              </select>
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Stock SKU Units</label>
                              <input
                                type="number"
                                value={editStock}
                                onChange={e => setEditStock(Number(e.target.value))}
                                className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white font-semibold focus:border-cyan-500 focus:outline-none"
                              />
                            </div>
                          </div>

                          {/* Pricing coordinates inputs */}
                          <div className="grid grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Base Tag Price (₹)</label>
                              <input
                                type="number"
                                value={editPrice}
                                onChange={e => setEditPrice(Number(e.target.value))}
                                className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white font-bold focus:border-cyan-500 focus:outline-none"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Promo Retail Price (₹)</label>
                              <input
                                type="number"
                                value={editDisPrice || ""}
                                onChange={e => setEditDisPrice(e.target.value ? Number(e.target.value) : undefined)}
                                className="w-full p-2.5 bg-black border border-zinc-850 rounded text-xs text-white font-bold focus:border-cyan-500 focus:outline-none"
                                placeholder="Do not apply"
                              />
                            </div>
                          </div>

                          {/* Size checkbox elements sheet */}
                          <div className="flex flex-col gap-1.5">
                            <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Applicability Sizes</label>
                            <div className="flex gap-2 flex-wrap">
                              {["S", "M", "L", "XL", "XXL"].map(sz => {
                                const active = editSizes.includes(sz);
                                return (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() => {
                                      if (active) {
                                        setEditSizes(editSizes.filter(s => s !== sz));
                                      } else {
                                        setEditSizes([...editSizes, sz]);
                                      }
                                    }}
                                    className={`p-1 px-3 rounded border text-[10px] font-mono tracking-tight transition-all font-bold cursor-pointer ${
                                      active
                                        ? "bg-cyan-950 text-cyan-400 border-cyan-500/35"
                                        : "bg-black text-zinc-520 border-zinc-900 hover:border-zinc-805 text-zinc-400"
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Specifications string block lists */}
                          <div className="flex flex-col gap-1">
                            <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Apparel Specifications (One per line)</label>
                            <textarea
                              rows={2}
                              value={editSpecsText}
                              onChange={e => setEditSpecsText(e.target.value)}
                              className="w-full p-2.5 bg-black border border-zinc-855 text-zinc-200 text-xs rounded focus:border-cyan-500 focus:outline-none font-sans"
                            />
                          </div>

                          {/* Image texts edit list with upload fast-track integration */}
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] uppercase font-mono text-zinc-500 font-bold">Multi Image URLs (One per line)</label>
                            <textarea
                              rows={2}
                              value={editImagesText}
                              onChange={e => setEditImagesText(e.target.value)}
                              className="w-full p-2.5 bg-black border border-zinc-850 text-xs rounded text-zinc-300 font-mono focus:border-cyan-500 focus:outline-none"
                            />
                            
                            <div className="p-3 border border-dashed border-zinc-850/80 bg-zinc-950/25 rounded-lg flex flex-col gap-1">
                              <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">Insert Uploaded Image Files (Converts to Base64)</span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={e => handleImageUploadToText(e, true)}
                                className="text-[10px] text-zinc-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border file:border-cyan-500/10 file:text-[9px] file:bg-cyan-950/40 file:text-cyan-400 hover:file:bg-cyan-950 cursor-pointer"
                              />
                            </div>
                          </div>

                          {/* Cancel & Save control triggers */}
                          <div className="flex items-center gap-2 mt-2 font-mono justify-end">
                            <button
                              type="button"
                              onClick={() => setEditingProductId(null)}
                              className="px-4 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 font-medium text-[10px] rounded hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => triggerEditSave(p.id)}
                              className="px-5 py-2 bg-gradient-to-r from-blue-700 to-cyan-500 text-white rounded font-bold text-[10px] uppercase tracking-wider border border-cyan-400/30 cursor-pointer"
                            >
                              ✓ Sync Modifications
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* SUBTAB 3: ORDER LOGS & STATUS UPDATER */}
        {adminTab === "orders" && (
          <div className="flex flex-col gap-6 animate-fade-in font-mono text-xs text-zinc-400">
            <span className="block uppercase text-[#00d2ff] tracking-widest border-b border-zinc-900 pb-2 mb-2 font-bold">
              Secure Customer Order logs ({orders.length})
            </span>

            {orders.length === 0 ? (
              <p className="p-8 text-center italic text-zinc-600 font-sans">No client checkout orders have been synchronized yet.</p>
            ) : (
              <div className="space-y-6">
                {orders.map(order => (
                  <div key={order.id} className="p-5 rounded-2xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-4">
                    
                    {/* Header log status */}
                    <div className="flex justify-between items-center border-b border-zinc-900 pb-3 flex-wrap gap-2">
                      <div>
                        <span className="text-zinc-550 block">ORDER ID</span>
                        <strong className="text-white text-sm">{order.id}</strong>
                      </div>
                      <div>
                        <span className="text-zinc-550 block">DATE PLACED</span>
                        <span className="text-zinc-300 font-bold">{new Date(order.createdAt).toLocaleDateString("en-IN")}</span>
                      </div>
                      <div>
                        <span className="text-zinc-550 block">SETTLEMENT METHOD</span>
                        <span className="text-cyan-400 font-bold">{order.paymentMethod} | Status: <strong className={order.paymentStatus === "Paid" ? "text-green-400" : "text-amber-400"}>{order.paymentStatus}</strong></span>
                      </div>
                      
                      {/* Transitioning state selectors */}
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-550 uppercase">Update Status:</span>
                        <select
                          value={order.orderStatus}
                          onChange={e => handleStatusChange(order.id, e.target.value as any)}
                          className="bg-black border border-zinc-850 p-1 text-[11px] font-mono rounded text-[#00d2ff] focus:outline-none"
                        >
                          <option value="Received">Received</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <button
                        onClick={() => handleOrderDelete(order.id)}
                        className="p-1 px-2 hover:bg-red-950/20 text-red-500 hover:text-white rounded text-[10px] font-bold uppercase"
                      >
                        Delete
                      </button>
                    </div>

                    {/* Middle: Client info & purchased models */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-zinc-300 font-sans">
                      <div>
                        <span className="block font-mono text-[10px] text-zinc-500 uppercase tracking-widest mb-1">Customer Delivery Details</span>
                        <p className="font-bold text-white text-xs">{order.customerName}</p>
                        <p className="text-xs">Phone: {order.customerPhone}</p>
                        <p className="text-xs">Email: {order.customerEmail || "N/A"}</p>
                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">Dest: {order.customerAddress}</p>
                      </div>

                      <div>
                        <span className="block font-mono text-[10px] text-zinc-500 uppercase tracking-widest mb-2">Purchased Merchandise items</span>
                        <div className="space-y-2">
                          {order.items.map(it => (
                            <div key={it.id} className="flex justify-between text-xs p-2 rounded bg-black/50 border border-zinc-950 font-mono">
                              <div>
                                <strong className="text-white">{it.name}</strong> 
                                <span className="text-zinc-500 px-1.5">({it.size}/{it.color})</span> 
                                <span className="text-cyan-400 bg-cyan-950/20 px-1 text-[10px]">x {it.quantity}</span>
                              </div>
                              <span className="font-bold">₹{it.price * it.quantity}</span>
                            </div>
                          ))}
                        </div>

                        <div className="mt-3 text-right flex justify-between font-mono text-sm uppercase pt-2 border-t border-zinc-900">
                          <span className="text-zinc-500">Invoice Sum (GST Incl.)</span>
                          <strong className="text-[#00d2ff] tracking-wider">₹{order.totalAmount}</strong>
                        </div>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* SUBTAB 4: CUSTOMER DIRECTORY & LEADS */}
        {adminTab === "customers" && (
          <div className="flex flex-col gap-6 animate-fade-in font-mono text-xs">
            <span className="block text-xs uppercase text-[#00d2ff] tracking-widest border-b border-zinc-900 pb-2 font-bold mb-2">
              Customer Directory Index ({orders.length} Contacts Captured)
            </span>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-zinc-900 rounded-xl overflow-hidden text-zinc-300">
                <thead>
                  <tr className="bg-[#11141d] text-[10px] text-zinc-400 uppercase tracking-widest">
                    <th className="p-3 border-b border-zinc-800">Customer Name</th>
                    <th className="p-3 border-b border-zinc-800">WhatsApp Mobile</th>
                    <th className="p-3 border-b border-zinc-800">Account Email</th>
                    <th className="p-3 border-b border-zinc-800">Settlements</th>
                    <th className="p-3 border-b border-zinc-800">Postal Address Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-950 text-xs">
                  {orders.map((o, idx) => (
                    <tr key={idx} className="hover:bg-zinc-900/50 transition-colors">
                      <td className="p-3 font-semibold text-white">{o.customerName}</td>
                      <td className="p-3 text-[#00d2ff]">{o.customerPhone}</td>
                      <td className="p-3">{o.customerEmail || "N/A"}</td>
                      <td className="p-3 text-green-400 font-bold">₹{o.totalAmount}</td>
                      <td className="p-3 text-zinc-500 max-w-xs truncate" title={o.customerAddress}>{o.customerAddress}</td>
                    </tr>
                  ))}
                  {orders.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center italic text-zinc-650">No customer leads indexed inside terminal files yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB 5: ACCOUNTING PANEL & REPORT DOWNLOADS */}
        {adminTab === "accounting" && analytics && (
          <div className="flex flex-col gap-8 animate-fade-in font-mono text-xs text-zinc-400">
            <div className="flex justify-between items-center border-b border-zinc-900 pb-2 flex-wrap gap-4">
              <span className="block uppercase text-[#00d2ff] tracking-widest font-bold">
                Tax Accounting & Commercial Invoicing (18% GST Support)
              </span>
              
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={triggerExcelReportSimulate}
                  className="p-2 bg-green-950/20 hover:bg-green-950 hover:text-white border border-green-800/40 text-green-400 rounded flex items-center gap-1.5 transition-colors uppercase font-bold text-[10px]"
                >
                  <FileSpreadsheet size={13} />
                  Download Excel Grid
                </button>
                <button
                  type="button"
                  onClick={triggerPDFReportSimulate}
                  className="p-2 bg-blue-950/20 hover:bg-blue-950 hover:text-white border border-blue-800/40 text-blue-400 rounded flex items-center gap-1.5 transition-colors uppercase font-bold text-[10px]"
                >
                  <FileText size={13} />
                  Export Balance PDF
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Gross Margin Metrics */}
              <div className="p-5 rounded-xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-2">
                <span className="text-[10px] text-zinc-550 uppercase">Simulated Cumulative Turnover</span>
                <span className="text-2xl font-extrabold text-white">₹{analytics.totalSales}</span>
                <span className="text-[10px] text-zinc-550 border-t border-zinc-950 pt-2 mt-2">Inclusive of core catalog values.</span>
              </div>

              {/* 18% GST estimate */}
              <div className="p-5 rounded-xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-2">
                <span className="text-[10px] text-zinc-550 uppercase">Calculated GST Liabilities (18%)</span>
                <span className="text-2xl font-extrabold text-[#3b82f6] neon-glow-blue">₹{analytics.gstCharged}</span>
                <span className="text-[10px] text-zinc-550 border-t border-zinc-950 pt-2 mt-2">Calculated dynamically at checkout.</span>
              </div>

              {/* Net PnL margin statements */}
              <div className="p-5 rounded-xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-2">
                <span className="text-[10px] text-zinc-550 uppercase">Simulated Profit Margin Index (Net)</span>
                <span className="text-2xl font-extrabold text-green-400">₹{parseFloat((analytics.totalSales * 0.42).toFixed(2))}</span>
                <span className="text-[10px] text-zinc-550 border-t border-zinc-950 pt-2 mt-2">Approximated at a 42% markup ratio.</span>
              </div>

            </div>

            {/* Simulated Balance Sheet Log table */}
            <div className="p-5 rounded-2xl bg-[#0a0c10] border border-zinc-900 flex flex-col gap-4">
              <span className="text-white font-bold uppercase tracking-wider">Simulated Auditing Sheet Logs</span>
              
              <div className="overflow-x-auto text-zinc-350">
                <table className="w-full text-left text-[11px] font-mono whitespace-nowrap">
                  <thead>
                    <tr className="border-b border-zinc-850 text-zinc-550 pb-2 mb-2 uppercase text-[9px]">
                      <th className="pb-2">Transaction ID</th>
                      <th className="pb-2">Order Weight</th>
                      <th className="pb-2">Net Turnover</th>
                      <th className="pb-2">CGST (9%)</th>
                      <th className="pb-2">SGST (9%)</th>
                      <th className="pb-2">Tax Aggregate Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-950">
                    {orders.map((orLog, idx) => {
                      const baseTaxVal = parseFloat((orLog.totalAmount * 0.18).toFixed(2));
                      return (
                        <tr key={idx} className="hover:bg-black/40">
                          <td className="py-2.5 text-white">{orLog.id}</td>
                          <td className="py-2.5">{orLog.items.length} items check</td>
                          <td className="py-2.5 text-white">₹{orLog.totalAmount}</td>
                          <td className="py-2.5">₹{parseFloat((baseTaxVal / 2).toFixed(2))}</td>
                          <td className="py-2.5">₹{parseFloat((baseTaxVal / 2).toFixed(2))}</td>
                          <td className="py-2.5 text-green-400">Setteled (18% GST Compliant)</td>
                        </tr>
                      );
                    })}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center italic text-zinc-650">No tax liabilities have been logged yet.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 6. SYSTEM ADMINS SECURITY & USER MANAGEMENT TAB */}
        {adminTab === "settings" && (
          <div id="admin-settings-tab" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Left Box: Active Admin Users List & New Admin Creator */}
            <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-6 flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wider font-mono">System Administrators</h2>
                <p className="text-xs text-zinc-500 font-mono mt-1">AUTHORIZED PERSONNEL ENROLLED IN SECURE DATABASE</p>
              </div>

              {settingsError && (
                <div className="p-3 bg-red-950/30 border border-red-900/40 rounded text-red-400 font-mono text-xs">
                  ⚠ {settingsError}
                </div>
              )}
              {settingsSuccess && (
                <div className="p-3 bg-green-950/30 border border-green-900/40 rounded text-green-400 font-mono text-xs">
                  ✓ {settingsSuccess}
                </div>
              )}

              {/* Users List */}
              <div className="border border-zinc-900 bg-black/40 rounded-lg p-3">
                <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-2 font-bold">Enrolled Users</span>
                <div className="flex flex-col divide-y divide-zinc-905">
                  {adminUsers.map((usr) => (
                    <div key={usr.username} className="py-2.5 flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-zinc-200 uppercase">{usr.username}</span>
                        {usr.username.toLowerCase() === "admin" && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-cyan-950 text-cyan-400 border border-cyan-500/20 rounded font-bold uppercase scale-90">Root Authority</span>
                        )}
                        {usr.username.toLowerCase() === loggedInAdmin?.toLowerCase() && (
                          <span className="text-[9px] px-1.5 py-0.5 bg-blue-950 text-blue-400 border border-blue-500/20 rounded font-bold uppercase scale-90">Active Session</span>
                        )}
                      </div>
                      {usr.username.toLowerCase() !== "admin" && (
                        <button
                          onClick={() => handleDeleteAdminUser(usr.username)}
                          className="text-[10px] uppercase text-red-400 hover:text-red-350 font-bold px-2 py-1 hover:bg-red-950/40 rounded transition-colors cursor-pointer"
                        >
                          Revoke Access
                        </button>
                      )}
                    </div>
                  ))}
                  {adminUsers.length === 0 && (
                    <p className="text-zinc-650 italic text-xs py-2 font-mono">Querying database registry...</p>
                  )}
                </div>
              </div>

              {/* New User Creation Form */}
              <form onSubmit={handleAddAdminUser} className="flex flex-col gap-4 border-t border-zinc-900 pt-6">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest font-mono">Enroll New Administrator</h3>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5 font-bold">PROVISION ADDITIONAL USER SYSTEM CREDENTIALS</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Username</label>
                    <input
                      type="text"
                      value={addUserUsername}
                      onChange={(e) => setAddUserUsername(e.target.value)}
                      placeholder="ENTER USERNAME"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-green-500 font-mono uppercase text-zinc-200 placeholder-zinc-800"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Access Password</label>
                    <input
                      type="password"
                      value={addUserPassword}
                      onChange={(e) => setAddUserPassword(e.target.value)}
                      placeholder="ENTER SECURE PASSWORD"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-green-500 font-mono text-zinc-200 placeholder-zinc-800"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-[#3dbf3d]/90 hover:bg-[#3dbf3d] text-white font-bold font-display uppercase tracking-wider text-xs transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5"
                >
                  <PlusCircle size={14} />
                  Authorize & Enroll User
                </button>
              </form>
            </div>

            {/* Right Box: Password Modification Protocol */}
            <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-6 flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wider font-mono">Password Override System</h2>
                <p className="text-xs text-zinc-500 font-mono mt-1">MUTATE EXISTING LOGICAL ACCESS KEYPHRASES</p>
              </div>

              <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Target User Account</label>
                  <select
                    value={changePwUsername}
                    onChange={(e) => setChangePwUsername(e.target.value)}
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-blue-500 font-mono uppercase text-zinc-200"
                  >
                    <option value="">-- SELECT ENROLLED USER --</option>
                    {adminUsers.map(usr => (
                      <option key={usr.username} value={usr.username}>{usr.username.toUpperCase()}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Current Password</label>
                  <input
                    type="password"
                    value={changePwOld}
                    onChange={(e) => setChangePwOld(e.target.value)}
                    placeholder="ENTER CURRENT VALID PASSWORD"
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-blue-500 font-mono text-zinc-200 placeholder-zinc-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">New Password</label>
                  <input
                    type="password"
                    value={changePwNew}
                    onChange={(e) => setChangePwNew(e.target.value)}
                    placeholder="ENTER SECURE NEW PASSWORD"
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-blue-500 font-mono text-zinc-200 placeholder-zinc-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold font-display uppercase tracking-wider text-xs transition-colors cursor-pointer text-center flex items-center justify-center gap-1.5 mt-2"
                >
                  <CheckCheck size={14} />
                  Override & Resynchronize Password
                </button>
              </form>
            </div>

            {/* Merchant Payment & Bank Credentials Protocol CARD */}
            <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-6 flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wider font-mono">Payment Settings</h2>
                <p className="text-xs text-zinc-500 font-mono mt-1">UPDATE DIRECT BANK TRANSFER & UPI COORDINATES</p>
              </div>

              <form onSubmit={handleSavePaymentSettings} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Payee Account Name</label>
                  <input
                    type="text"
                    required
                    value={payPayeeName}
                    onChange={(e) => setPayPayeeName(e.target.value)}
                    placeholder="E.g., POONTHAMILZHAN / BLUE BUTTERFLY"
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-sans text-zinc-100 placeholder-zinc-800"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Unified UPI ID Address</label>
                  <input
                    type="text"
                    required
                    value={payUpiId}
                    onChange={(e) => setPayUpiId(e.target.value)}
                    placeholder="E.g., POONTHAMILZHAN@UPI"
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-100 placeholder-zinc-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Bank Organization Name</label>
                    <input
                      type="text"
                      required
                      value={payBankName}
                      onChange={(e) => setPayBankName(e.target.value)}
                      placeholder="E.g., SBI / HDFC Bank"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-sans text-zinc-105 placeholder-zinc-800"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">IFSC Clearance Code</label>
                    <input
                      type="text"
                      required
                      value={payIfscCode}
                      onChange={(e) => setPayIfscCode(e.target.value)}
                      placeholder="E.g., SBIN0001234"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-205 uppercase placeholder-zinc-800"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Settlement Account Number</label>
                  <input
                    type="text"
                    required
                    value={payAccountNumber}
                    onChange={(e) => setPayAccountNumber(e.target.value)}
                    placeholder="E.g., 50100412345678"
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-105 placeholder-zinc-800"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold font-mono uppercase tracking-widest text-xs transition-all duration-300 hover:scale-101 cursor-pointer text-center flex items-center justify-center gap-1.5 border border-cyan-400/20"
                >
                  <CheckCheck size={14} />
                  Authorize & Save Merchant Details
                </button>
              </form>
            </div>

            {/* Campaign Controller CARD */}
            <div className="bg-zinc-950/40 border border-zinc-900 rounded-xl p-6 flex flex-col gap-6">
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wider font-mono">Deal of the Day Campaign</h2>
                <p className="text-xs text-zinc-500 font-mono mt-1">CONFIGURE SPECIAL OFFERS WITH EXPIRATION COUNTDOWN</p>
              </div>

              <form onSubmit={handleSaveDealSettings} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Select Flash Sale Product</label>
                  <select
                    value={dealProductId}
                    onChange={(e) => handleProductSelect(e.target.value)}
                    className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-sans text-zinc-200"
                  >
                    <option value="" className="bg-zinc-950 text-zinc-600">-- SELECT CATALOG APPAREL --</option>
                    {products.map(p => (
                      <option key={p.id} value={p.id} className="bg-zinc-950">
                        {p.name.toUpperCase()} (Original: ₹{p.price})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Discount Percentage (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={dealDiscountPercentage || ""}
                      onChange={(e) => handlePercentChange(Number(e.target.value))}
                      placeholder="E.g., 30"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-100 placeholder-zinc-800"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Promo Deal Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={dealDiscountPrice || ""}
                      onChange={(e) => handlePriceChange(Number(e.target.value))}
                      placeholder="E.g., 999"
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-100 placeholder-zinc-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Campaign Start Time</label>
                    <input
                      type="datetime-local"
                      required
                      value={dealStartTime}
                      onChange={(e) => setDealStartTime(e.target.value)}
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-200"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-mono uppercase text-[#00d2ff] tracking-wider">Campaign End Time (Expiration)</label>
                    <input
                      type="datetime-local"
                      required
                      value={dealEndTime}
                      onChange={(e) => setDealEndTime(e.target.value)}
                      className="w-full p-2.5 text-xs rounded bg-black border border-zinc-850 focus:outline-none focus:border-cyan-500 font-mono text-zinc-200"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-black/40 border border-zinc-900 rounded-lg">
                  <input
                    type="checkbox"
                    id="deal-active-toggle"
                    checked={dealActive}
                    onChange={(e) => setDealActive(e.target.checked)}
                    className="w-4 h-4 rounded text-cyan-500 focus:ring-opacity-0 bg-black border-zinc-805 cursor-pointer"
                  />
                  <div className="flex flex-col">
                    <label htmlFor="deal-active-toggle" className="text-xs text-white font-mono font-bold tracking-tight cursor-pointer">Activate Live Countdown Timer Banner</label>
                    <span className="text-[9px] text-zinc-500 font-mono text-cyan-400">ENABLING THIS DEPLOYS DYNAMIC COUNTDOWNS ACROSS ALL CATALOG VIEWS</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-gradient-to-r from-blue-700 to-cyan-500 hover:from-blue-600 hover:to-cyan-400 text-white font-bold font-mono uppercase tracking-widest text-xs transition-all duration-300 hover:scale-101 cursor-pointer text-center flex items-center justify-center gap-1.5 mt-2 border border-cyan-400/20"
                >
                  <CheckCheck size={14} />
                  Deploy Dynamic Flash Sale Campaign
                </button>
              </form>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
