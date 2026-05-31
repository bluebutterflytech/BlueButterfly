export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: "T-Shirts" | "Oversized T-Shirts" | "Hoodies" | "Shirts" | "Pants" | "Jackets";
  price: number;
  discountPrice?: number;
  rating: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  isTrending: boolean;
  isNew: boolean;
  isLimited: boolean;
  stock: number;
  specifications?: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: { name: string; hex: string };
}

export interface Coupon {
  code: string;
  discountPercentage: number;
  minSpend: number;
}

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerAddress: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: "Razorpay" | "UPI" | "COD";
  paymentStatus: "Pending" | "Paid" | "Failed";
  orderStatus: "Received" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  createdAt: string;
}

export interface AnalyticsStats {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  conversionRate: number; // in %
  gstCharged: number; // 18% GST estimate
  revenueDaily: { date: string; amount: number }[];
  revenueMonthly: { month: string; amount: number }[];
  categoryDistribution: { category: string; count: number }[];
}

export interface FlashSaleDeal {
  productId: string;
  discountPrice: number;
  discountPercentage?: number;
  startTime?: string;
  endTime?: string;
  isActive?: boolean;
}

export function isDealActive(deal?: FlashSaleDeal) {
  if (!deal || !deal.isActive || !deal.productId) return false;
  const now = Date.now();
  const start = deal.startTime ? new Date(deal.startTime).getTime() : 0;
  const end = deal.endTime ? new Date(deal.endTime).getTime() : 0;
  
  const started = !start || now >= start;
  const ended = end && now > end;
  
  return started && !ended;
}

export function getProductPrice(product: Product, deal?: FlashSaleDeal) {
  if (isDealActive(deal) && deal!.productId === product.id) {
    if (deal!.discountPercentage && deal!.discountPercentage > 0) {
      return Math.round(product.price * (1 - deal!.discountPercentage / 100));
    }
    return deal!.discountPrice || product.price;
  }
  return product.discountPrice || product.price;
}
