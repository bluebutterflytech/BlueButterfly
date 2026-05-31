import { Product } from "../types";

export const initialProducts: Product[] = [
  {
    id: "bb-001",
    name: "Nebula Butterfly Oversized Tee",
    description: "Our signature heavy-weight premium cotton oversized t-shirt, featuring a vivid blue cyber-butterfly screen-print back graphic. Designed for relaxed luxury streetwear silhouettes with dropped shoulders and double-stitched hems.",
    category: "Oversized T-Shirts",
    price: 1899,
    discountPrice: 1499,
    rating: 4.8,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Midnight Black", hex: "#0a0a0c" },
      { name: "Cobalt Blue", hex: "#1d4ed8" },
      { name: "Cyber Purple", hex: "#7c3aed" }
    ],
    images: [
      "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: true,
    isNew: true,
    isLimited: false,
    stock: 24,
    specifications: [
      "280 GSM premium French Terry cotton",
      "High-density silk-screen butterfly graphics",
      "Pre-shrunk organic fabric texture",
      "Made in India under sustainable standards"
    ]
  },
  {
    id: "bb-002",
    name: "Cyber Glitch Blue Hoodie",
    description: "An ultra-plush, fleece-lined premium streetwear hoodie complete with reflective blue glass-neon outline stitching. Emblazoned with heavy embroidered typography on the chest and an aesthetic visual back art.",
    category: "Hoodies",
    price: 3499,
    discountPrice: 2899,
    rating: 4.9,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Dark Void", hex: "#111827" },
      { name: "Neon Slate", hex: "#4b5563" }
    ],
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: true,
    isNew: false,
    isLimited: true,
    stock: 8,
    specifications: [
      "400 GSM heavyweight brushed fleece cotton",
      "3D Neon-blue raised embroidery",
      "Double-walled lined hood for structural integrity",
      "Kangaroo pouch pocket with hidden phone compartment"
    ]
  },
  {
    id: "bb-003",
    name: "Cobalt Silk Casual Shirt",
    description: "A gorgeous flowing, semi-formal casual shirt woven with premium silk blends. Adorned with a custom-designed digital blue-shade butterfly print that captures moving reflections under dark lighting.",
    category: "Shirts",
    price: 2499,
    discountPrice: 1999,
    rating: 4.5,
    sizes: ["M", "L", "XL"],
    colors: [
      { name: "Electric Blue", hex: "#2563eb" },
      { name: "Silky Charcoal", hex: "#1f2937" }
    ],
    images: [
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: false,
    isNew: true,
    isLimited: false,
    stock: 15,
    specifications: [
      "80% tencel cotton, 20% mulberry wash silk",
      "Ultra-soft drop collar fit",
      "Custom laser-engraved luxury branding buttons",
      "Breathable high-definition dye fastness"
    ]
  },
  {
    id: "bb-004",
    name: "Aether Obsidian Shell Jacket",
    description: "A water-resistant tactical windbreaker with glowing neon-blue reflective lines and futuristic aesthetic accents. Loaded with multiple quick-access cargo pockets and structured high-stand neck zippers.",
    category: "Jackets",
    price: 4999,
    discountPrice: 3999,
    rating: 4.7,
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "Pitch Onyx", hex: "#030712" },
      { name: "Navy Electric", hex: "#1e3a8a" }
    ],
    images: [
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: true,
    isNew: false,
    isLimited: true,
    stock: 5,
    specifications: [
      "Waterproof tech windproof shell layer",
      "High UV-glowing dynamic safety seam lines",
      "Articulated elbow joints for max motion",
      "Concealed adjustable hem cords"
    ]
  },
  {
    id: "bb-005",
    name: "Reflective Cyber Cargo Pants",
    description: "A dark cyberpunk inspired set of relaxed joggers, complete with tactical strap attachments, spacious side cargo pouches, and neon blue piping details that glow under ambient night flashes.",
    category: "Pants",
    price: 2799,
    discountPrice: 2299,
    rating: 4.6,
    sizes: ["30", "32", "34", "36"],
    colors: [
      { name: "Midnight Black", hex: "#0f172a" },
      { name: "Urban Steel", hex: "#374151" }
    ],
    images: [
      "https://images.unsplash.com/photo-1517462964-21fdcec3f25b?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: false,
    isNew: false,
    isLimited: false,
    stock: 3,
    specifications: [
      "Heavyweight stretch cotton-twill blend",
      "Quick-release utility carabiners on loops",
      "Neon reflective print detailing on calves",
      "Deep zipper protection inner coin pockets"
    ]
  },
  {
    id: "bb-006",
    name: "Classic Blue butterfly Minimal Tee",
    description: "Our core brand t-shirt embodying the majestic minimalism of the butterfly. Displays a beautifully detailed, digital-embroidered blue monarch chest insignia, rendered using premium glossy threads.",
    category: "T-Shirts",
    price: 1499,
    discountPrice: 1199,
    rating: 4.6,
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Core White", hex: "#f8fafc" },
      { name: "Midnight Black", hex: "#090d16" }
    ],
    images: [
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&q=80&w=600"
    ],
    isTrending: false,
    isNew: true,
    isLimited: false,
    stock: 20,
    specifications: [
      "220 GSM combed luxury long-staple cotton",
      "Signature 50,000 stitch chest embroidery detail",
      "Ribbed collar band that retains shape",
      "Eco-wash soft carbon finish"
    ]
  }
];
