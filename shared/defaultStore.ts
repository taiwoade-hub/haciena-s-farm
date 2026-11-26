export type ProductCategory =
  | "live"
  | "whole"
  | "cuts"
  | "eggs"
  | "frozen"
  | "smoked"
  | "bulk";

export type CutOption = {
  id: string;
  label: string;
  description: string;
  extraPrice?: number;
};

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  priceNote: string;
  weight: string;
  image: string;
  gallery: string[];
  badge?: string;
  tone: string;
  description: string;
  longDescription: string;
  inStock: boolean;
  stockCount: number;
  rating: number;
  reviewCount: number;
  cutOptions?: CutOption[];
  specifications: {
    origin: string;
    feedType: string;
    dressingStyle: string;
    shelfLife: string;
    packaging: string;
  };
  highlights: string[];
};

export type PromoBanner = {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  ctaText: string;
  ctaLink: string;
  image: string;
  placement: "home" | "shop" | "both";
  theme: "forest" | "sage" | "sand" | "cream";
  promoCode?: string;
  active: boolean;
  createdAt: string;
};

export type AnnouncementConfig = {
  enabled: boolean;
  text: string;
  ctaText: string;
  ctaLink: string;
};

export type HeroConfig = {
  eyebrow: string;
  titleLine1: string;
  titleEmphasis: string;
  description: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  heroImage: string;
  captionSub: string;
  captionMain: string;
  stampYear: string;
  stampLabel: string;
};

export type CategoryItem = {
  name: string;
  slug: ProductCategory;
  description: string;
  image: string;
  tone: string;
  itemCount?: number;
};

export type DeliveryZoneItem = {
  id: string;
  label: string;
  price: number;
  time: string;
};

export type CouponItem = {
  code: string;
  discountPercent: number;
  description: string;
  active: boolean;
};

export type SiteSettings = {
  bankName: string;
  accountNumber: string;
  accountName: string;
  sortCode: string;
  branch: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  supportEmail: string;
  farmLocation: string;
  dispatchHours: string;
  freeShippingThreshold: number;
};

export type OrderStatus =
  | "Verification Pending"
  | "Payment Confirmed"
  | "Butcher Prep"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type PlatformOrder = {
  orderId: string;
  userId?: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    cityLga: string;
    state: string;
    deliverySlot: string;
    deliveryNotes?: string;
    senderBank?: string;
    senderName?: string;
  };
  items: Array<{
    cartItemId: string;
    product: Product;
    quantity: number;
    selectedCut?: { id: string; label: string; extraPrice?: number } | null;
    specialNote?: string;
    unitPrice: number;
  }>;
  cartCount: number;
  subtotal: number;
  deliveryFee: number;
  couponCode?: string;
  discountAmount: number;
  total: number;
  deliveryZone: DeliveryZoneItem;
  paymentMethod: string;
  paymentStatus: OrderStatus;
};

export type CustomerInquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  inquiryType: string;
  message: string;
  status: "New" | "Replied" | "Resolved";
  createdAt: string;
};

export type StoreData = {
  products: Product[];
  categories: CategoryItem[];
  banners: PromoBanner[];
  announcement: AnnouncementConfig;
  hero: HeroConfig;
  deliveryZones: DeliveryZoneItem[];
  coupons: CouponItem[];
  siteSettings: SiteSettings;
  orders: PlatformOrder[];
  inquiries: CustomerInquiry[];
};

export const defaultCutOptions: CutOption[] = [
  { id: "whole", label: "Whole Bird (No Cut)", description: "Dressed whole, ideal for roasting or full pot soups" },
  { id: "cut-4", label: "Cut into 4 Quarters", description: "2 breast/wing portions and 2 leg/thigh portions" },
  { id: "cut-8", label: "Cut into 8 Pieces (Standard)", description: "Even portions for family stew or fried chicken" },
  { id: "cut-12", label: "Curry / Small Bites (12–16 Pieces)", description: "Small cuts for pepper soup, fried rice, or curry" },
  { id: "deskinned", label: "Skinless & Trimmed", description: "Excess fat trimmed and skin removed (₦500 extra prep)", extraPrice: 500 },
];

export const defaultProducts: Product[] = [
  {
    id: "farm-bird-medium",
    name: "Organic Live Broiler — Medium",
    category: "live",
    categoryLabel: "Live Chicken",
    price: 11500,
    originalPrice: 12500,
    priceNote: "per bird",
    weight: "1.6kg – 1.8kg",
    image: "/images/farm-flock.jpg",
    gallery: ["/images/farm-flock.jpg", "/images/poultry-house.jpg", "/images/chicken-board.jpg"],
    badge: "Daily Batch",
    tone: "sage",
    description: "Healthy organic live broiler raised on clean grain feed with zero hormones or synthetic boosters.",
    longDescription:
      "Raised at Hacienda's Farm in Obadore, Lagos in clean, well-ventilated pens with daily biosecure checks. Fed natural maize, soybean, and organic herbal supplements. Weigh live at our farm gate or let our team dress it fresh for you.",
    inStock: true,
    stockCount: 85,
    rating: 4.9,
    reviewCount: 42,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Grain & Natural Soybean",
      dressingStyle: "Optional free slaughter & clean upon order",
      shelfLife: "Same-day slaughter, fresh 48 hrs chilled",
      packaging: "Breathable eco-crate or insulated carton",
    },
    highlights: [
      "100% organic grain-fed diet",
      "Zero hormones or chemical additives",
      "Free slaughter & hygienic dressing on request",
      "Firm texture & rich natural chicken flavour",
    ],
  },
  {
    id: "farm-bird-jumbo",
    name: "Organic Live Broiler — Jumbo Weight",
    category: "live",
    categoryLabel: "Live Chicken",
    price: 14800,
    originalPrice: 16000,
    priceNote: "per bird",
    weight: "2.3kg – 2.7kg",
    image: "/images/farm-flock.jpg",
    gallery: ["/images/farm-flock.jpg", "/images/chicken-board.jpg"],
    badge: "Heavy Bird",
    tone: "sage",
    description: "Extra heavy mature organic broiler, ideal for Sunday family stew, pepper soup, or outdoor grills.",
    longDescription:
      "Grown naturally for generous portions with thick drumsticks and full breast meat. Raised on clean water and natural grain feed at Hacienda's Farm in Obadore, Lagos.",
    inStock: true,
    stockCount: 40,
    rating: 4.8,
    reviewCount: 29,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Corn & Protein Mash",
      dressingStyle: "Slaughter & gutting available",
      shelfLife: "Consume within 3 days chilled or freeze",
      packaging: "Ventilated crate or cooler delivery",
    },
    highlights: [
      "Over 2.3kg guaranteed live weight",
      "Plump breast and meaty drumsticks",
      "Ideal for family gatherings and weekend cookouts",
    ],
  },
  {
    id: "old-layer-hard-chicken",
    name: "Organic Old Layer (Hard Chicken)",
    category: "live",
    categoryLabel: "Live Chicken",
    price: 9500,
    priceNote: "per bird",
    weight: "1.7kg – 1.9kg",
    image: "/images/farm-flock.jpg",
    gallery: ["/images/farm-flock.jpg", "/images/chicken-board.jpg"],
    badge: "Soup Special",
    tone: "sage",
    description: "Classic Nigerian hard chicken with firm organic meat that yields deep, aromatic broth for stews.",
    longDescription:
      "Loved across Lagos kitchens for its firm texture that holds up to slow simmering. Yields a rich, natural golden broth for native soups and traditional stews.",
    inStock: true,
    stockCount: 65,
    rating: 5.0,
    reviewCount: 54,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Natural Layer Mash & Grains",
      dressingStyle: "Live or dressed upon request",
      shelfLife: "Chilled 3 days / Frozen 6 months",
      packaging: "Food-grade hygienic bag",
    },
    highlights: [
      "Authentic firm texture for native soups",
      "Deep natural golden broth flavour",
      "Holds shape during slow simmering",
    ],
  },
  {
    id: "whole-dressed-chicken",
    name: "Whole Dressed Organic Chicken",
    category: "whole",
    categoryLabel: "Whole Dressed",
    price: 13900,
    originalPrice: 15000,
    priceNote: "per dressed bird",
    weight: "1.6kg – 1.8kg dressed",
    image: "/images/chicken-board.jpg",
    gallery: ["/images/chicken-board.jpg", "/images/chicken-cuts.jpg"],
    badge: "Bestseller",
    tone: "sage",
    description: "Freshly slaughtered, plucked, washed, and gutted under spotless farm standards. 100% kitchen ready.",
    longDescription:
      "No feathers, no gizzard sand, no odour. Processed fresh each morning in our clean Obadore dressing room, washed in purified water, and packed with cleaned liver, heart, and gizzard.",
    inStock: true,
    stockCount: 50,
    rating: 4.9,
    reviewCount: 88,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Soy & Maize",
      dressingStyle: "Hygienically dressed & chilled",
      shelfLife: "2 days fresh chilled / 6 months frozen",
      packaging: "Vacuum shrink seal bag",
    },
    highlights: [
      "Ready straight into the cooking pot",
      "Gizzard & liver neatly pre-cleaned",
      "Zero chemical preservatives",
      "Chilled cold-chain transport",
    ],
  },
  {
    id: "whole-dressed-jumbo",
    name: "Whole Dressed Jumbo Roaster",
    category: "whole",
    categoryLabel: "Whole Dressed",
    price: 16200,
    originalPrice: 17500,
    priceNote: "per dressed bird",
    weight: "2.1kg – 2.4kg dressed",
    image: "/images/chicken-board.jpg",
    gallery: ["/images/chicken-board.jpg", "/images/chicken-cuts.jpg"],
    badge: "Roast Grade",
    tone: "sage",
    description: "Heavy table-ready dressed organic chicken sized for oven roasting, festive meals, or large family pots.",
    longDescription:
      "Selected from our heaviest organic broilers, carefully dressed with skin intact so it roasts to a crisp golden finish while staying tender and juicy inside.",
    inStock: true,
    stockCount: 38,
    rating: 4.9,
    reviewCount: 33,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Soy & Maize",
      dressingStyle: "Whole dressed with giblets packed",
      shelfLife: "2 days fresh chilled / 6 months frozen",
      packaging: "Vacuum shrink seal bag",
    },
    highlights: [
      "Generous breast and thigh yield",
      "Intact skin for golden oven roasting",
      "Includes cleaned gizzard and liver",
    ],
  },
  {
    id: "family-cuts-box",
    name: "Family Cut Box (Mixed Chicken Cuts)",
    category: "cuts",
    categoryLabel: "Chicken Cuts",
    price: 18500,
    originalPrice: 20000,
    priceNote: "per 2kg box",
    weight: "2.0kg net",
    image: "/images/chicken-cuts.jpg",
    gallery: ["/images/chicken-cuts.jpg", "/images/chicken-board.jpg"],
    badge: "Great Value",
    tone: "sage",
    description: "An even mix of meaty thighs, succulent drumsticks, wings, and breast chunks prepped for the week.",
    longDescription:
      "Take the stress out of meal prep. Our butchers portion 2 full kilograms of fresh organic cuts into separate meal-sized packs so you only defrost what you need.",
    inStock: true,
    stockCount: 35,
    rating: 4.9,
    reviewCount: 37,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Natural Grain",
      dressingStyle: "Portioned cuts",
      shelfLife: "3 days refrigerated / 6 months frozen",
      packaging: "Leak-proof sealed tray",
    },
    highlights: [
      "Balanced mix of drumsticks, thighs, wings & breast",
      "Zero knife prep required at home",
      "Saves 30 minutes in the kitchen",
    ],
  },
  {
    id: "boneless-breast-fillets",
    name: "Boneless Skinless Chicken Breast",
    category: "cuts",
    categoryLabel: "Chicken Cuts",
    price: 9800,
    originalPrice: 10500,
    priceNote: "per 1kg pack",
    weight: "1.0kg net",
    image: "/images/chicken-cuts.jpg",
    gallery: ["/images/chicken-cuts.jpg", "/images/chicken-board.jpg"],
    badge: "Lean Protein",
    tone: "sage",
    description: "100% lean organic chicken breast fillets, hand-trimmed for salads, stir-fries, and healthy meal prep.",
    longDescription:
      "Tender and rich in clean protein. Sourced from prime organic broilers, gently trimmed by hand, and sealed fresh to keep natural moisture.",
    inStock: true,
    stockCount: 45,
    rating: 4.8,
    reviewCount: 26,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Non-GMO Feed",
      dressingStyle: "Hand-filleted & trimmed",
      shelfLife: "Fresh chilled 2 days / Frozen 4 months",
      packaging: "Sealed hygienic pouch",
    },
    highlights: [
      "Over 26g protein per 100g serving",
      "Zero skin and trimmed cartilage",
      "Cooks evenly in 10 minutes",
    ],
  },
  {
    id: "prime-drumsticks",
    name: "Prime Chicken Drumsticks",
    category: "cuts",
    categoryLabel: "Chicken Cuts",
    price: 7600,
    priceNote: "per 1kg pack",
    weight: "1.0kg (7–9 pcs)",
    image: "/images/chicken-board.jpg",
    gallery: ["/images/chicken-board.jpg", "/images/chicken-cuts.jpg"],
    badge: "Family Favourite",
    tone: "sage",
    description: "Plump, juicy organic drumsticks ready for air frying, grilling, or simmering in rich stew.",
    longDescription:
      "A full kilogram of meaty lower leg cuts from our healthy farm flock. Ideal for suya spice, peri-peri marinades, or everyday family dinners.",
    inStock: true,
    stockCount: 30,
    rating: 4.9,
    reviewCount: 31,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Grain",
      dressingStyle: "Separated drumsticks",
      shelfLife: "Chilled 3 days / Frozen 6 months",
      packaging: "Vacuum sealed pack",
    },
    highlights: [
      "Uniform sizing for even cooking",
      "Natural skin for crisp roasting",
      "Always tender and juicy",
    ],
  },
  {
    id: "crispy-chicken-wings",
    name: "Jumbo Chicken Wings (Party Pack)",
    category: "cuts",
    categoryLabel: "Chicken Cuts",
    price: 8400,
    priceNote: "per 1kg pack",
    weight: "1.0kg (10–12 wings)",
    image: "/images/chicken-cuts.jpg",
    gallery: ["/images/chicken-cuts.jpg"],
    badge: "Grill Special",
    tone: "sage",
    description: "Clean, meaty chicken wings ideal for barbecue, pepper soup, spicy glaze, or oven crisping.",
    longDescription:
      "Fresh organic wings thoroughly washed and inspected with zero feather pins, ready to marinate and grill.",
    inStock: true,
    stockCount: 28,
    rating: 4.7,
    reviewCount: 19,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Grain",
      dressingStyle: "Whole wings washed & prepped",
      shelfLife: "Chilled 2 days / Frozen 6 months",
      packaging: "Sealed hygienic pack",
    },
    highlights: [
      "Ideal skin-to-meat ratio",
      "Absorbs marinades deeply",
      "Weekend grill & small-chops staple",
    ],
  },
  {
    id: "cleaned-chicken-gizzards",
    name: "Fresh Cleaned Chicken Gizzards",
    category: "cuts",
    categoryLabel: "Chicken Cuts",
    price: 6800,
    priceNote: "per 1kg pack",
    weight: "1.0kg net",
    image: "/images/chicken-board.jpg",
    gallery: ["/images/chicken-board.jpg"],
    badge: "Gizdodo Ready",
    tone: "sage",
    description: "Thoroughly washed and desanded organic chicken gizzards. Ready straight for gizdodo or stew.",
    longDescription:
      "We remove the tough inner lining and every trace of sand, then rinse thoroughly in clean water so you only season and cook.",
    inStock: true,
    stockCount: 32,
    rating: 5.0,
    reviewCount: 44,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Grain Fed",
      dressingStyle: "Double-cleaned & desanded",
      shelfLife: "Chilled 2 days / Frozen 6 months",
      packaging: "Airtight food-grade tub",
    },
    highlights: [
      "100% desanded and thoroughly washed",
      "Firm bite and rich savoury flavour",
      "Ready for Gizdodo & peppered starters",
    ],
  },
  {
    id: "fresh-eggs-crate-jumbo",
    name: "Fresh Farm Eggs — Jumbo Crate (30)",
    category: "eggs",
    categoryLabel: "Fresh Eggs",
    price: 5900,
    originalPrice: 6500,
    priceNote: "crate of 30",
    weight: "30 eggs (~2.1kg)",
    image: "/images/fresh-eggs.jpg",
    gallery: ["/images/fresh-eggs.jpg", "/images/poultry-house.jpg"],
    badge: "Laid Today",
    tone: "sage",
    description: "Graded jumbo brown eggs with rich golden yolks collected fresh every morning from our layers.",
    longDescription:
      "Collected at 6:00 AM daily from our Obadore layer pens. Our hens eat natural greens and balanced grain feed for deep golden yolks and thick shells.",
    inStock: true,
    stockCount: 110,
    rating: 5.0,
    reviewCount: 76,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Corn, Soy & Calcium",
      dressingStyle: "Carefully dry-cleaned & candled",
      shelfLife: "28 days cool room / 45 days refrigerated",
      packaging: "Reinforced moulded pulp crate",
    },
    highlights: [
      "Deep golden yolks",
      "Crack-resistant thick shells",
      "Inspected for zero defects",
    ],
  },
  {
    id: "fresh-eggs-crate-medium",
    name: "Fresh Farm Eggs — Standard Crate (30)",
    category: "eggs",
    categoryLabel: "Fresh Eggs",
    price: 5200,
    priceNote: "crate of 30",
    weight: "30 eggs (~1.7kg)",
    image: "/images/fresh-eggs.jpg",
    gallery: ["/images/fresh-eggs.jpg"],
    badge: "Everyday Value",
    tone: "sage",
    description: "Daily table eggs with dependable farm freshness for breakfasts, boiling, and home baking.",
    longDescription:
      "Clean shells and fresh yolks collected every morning directly from Hacienda's Farm.",
    inStock: true,
    stockCount: 90,
    rating: 4.8,
    reviewCount: 34,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Natural Grain Mash",
      dressingStyle: "Graded & sorted",
      shelfLife: "28 days in cool conditions",
      packaging: "Sturdy egg tray with outer wrap",
    },
    highlights: [
      "Collected fresh every morning",
      "Guaranteed zero stale eggs",
      "Economical for home baking & families",
    ],
  },
  {
    id: "smoked-whole-chicken",
    name: "Hardwood Smoked Organic Chicken",
    category: "smoked",
    categoryLabel: "Smoked Poultry",
    price: 16500,
    originalPrice: 18000,
    priceNote: "per bird",
    weight: "1.4kg smoked net",
    image: "/images/smoked-chicken.jpg",
    gallery: ["/images/smoked-chicken.jpg", "/images/chicken-board.jpg"],
    badge: "Artisanal",
    tone: "sage",
    description: "Slow-cured with natural spices and wood-smoked for 8 hours for rich, authentic aroma.",
    longDescription:
      "Mature organic birds marinated in ginger, garlic, and West African spices, then slowly smoked over real hardwood.",
    inStock: true,
    stockCount: 22,
    rating: 5.0,
    reviewCount: 48,
    specifications: {
      origin: "Hacienda's Farm Smokehouse, Obadore",
      feedType: "Organic Grain & Pasture",
      dressingStyle: "Hardwood slow smoked & cooled",
      shelfLife: "14 days cool dry / 60 days refrigerated",
      packaging: "Airtight vacuum food pouch",
    },
    highlights: [
      "Real hardwood smoke (no liquid smoke)",
      "Ready to eat or simmer in native soups",
      "Rich aroma for jollof & fried rice",
    ],
  },
  {
    id: "frozen-chicken-pack",
    name: "Frozen Organic Chicken Pack",
    category: "frozen",
    categoryLabel: "Frozen Packs",
    price: 16000,
    originalPrice: 17500,
    priceNote: "per 2kg pack",
    weight: "2.0kg sealed",
    image: "/images/frozen-pack.jpg",
    gallery: ["/images/frozen-pack.jpg", "/images/frozen-boxes.jpg"],
    badge: "Freezer Ready",
    tone: "sage",
    description: "Blast-frozen immediately after dressing to lock in natural freshness, moisture, and tenderness.",
    longDescription:
      "Individually chilled and sealed portions that separate easily when frozen, keeping your home freezer stocked with clean organic chicken all month.",
    inStock: true,
    stockCount: 55,
    rating: 4.8,
    reviewCount: 21,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Natural Feed",
      dressingStyle: "Blast frozen immediately",
      shelfLife: "6 months in domestic freezer",
      packaging: "Moisture-barrier vacuum bag",
    },
    highlights: [
      "Pieces separate easily when frozen",
      "Locks in natural juices & tenderness",
      "Ideal for monthly freezer stocking",
    ],
  },
  {
    id: "bulk-catering-package",
    name: "Events & Catering Crate (10 Birds)",
    category: "bulk",
    categoryLabel: "Bulk & Events",
    price: 130000,
    originalPrice: 145000,
    priceNote: "crate of 10 birds",
    weight: "17kg – 19kg total",
    image: "/images/poultry-house.jpg",
    gallery: ["/images/poultry-house.jpg", "/images/frozen-boxes.jpg", "/images/chicken-board.jpg"],
    badge: "Wholesale",
    tone: "sage",
    description: "Built for caterers, weddings, and restaurants. 10 uniform dressed organic birds in insulated coolers.",
    longDescription:
      "Every bird in this wholesale crate is selected for uniform weight (1.7kg–1.9kg avg), hygienically dressed, and portioned to your kitchen specification.",
    inStock: true,
    stockCount: 15,
    rating: 5.0,
    reviewCount: 30,
    cutOptions: defaultCutOptions,
    specifications: {
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "Organic Grain",
      dressingStyle: "Uniform dressing & chilling",
      shelfLife: "Chilled on delivery ice 48h / Freeze",
      packaging: "Insulated delivery coolers",
    },
    highlights: [
      "Save ₦15,000 compared to single bird pricing",
      "Free custom butcher cuts for all 10 birds",
      "Priority morning dispatch across Lagos",
    ],
  },
];

export const defaultCategories: CategoryItem[] = [
  {
    name: "Live Chicken",
    slug: "live",
    description: "Healthy organic live birds, weighed and ready.",
    image: "/images/farm-flock.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "live").length,
  },
  {
    name: "Whole Dressed",
    slug: "whole",
    description: "Spotlessly cleaned, gutted, and kitchen-ready.",
    image: "/images/chicken-board.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "whole").length,
  },
  {
    name: "Chicken Cuts",
    slug: "cuts",
    description: "Drumsticks, wings, fillets, and desanded gizzards.",
    image: "/images/chicken-cuts.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "cuts").length,
  },
  {
    name: "Fresh Eggs",
    slug: "eggs",
    description: "Daily collected brown eggs with golden yolks.",
    image: "/images/fresh-eggs.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "eggs").length,
  },
  {
    name: "Smoked Poultry",
    slug: "smoked",
    description: "Slow hardwood-smoked whole organic chicken.",
    image: "/images/smoked-chicken.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "smoked").length,
  },
  {
    name: "Frozen Packs",
    slug: "frozen",
    description: "Blast-frozen portion packs for home freezers.",
    image: "/images/frozen-pack.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "frozen").length,
  },
  {
    name: "Bulk & Events",
    slug: "bulk",
    description: "Wholesale crates for events, caterers & kitchens.",
    image: "/images/poultry-house.jpg",
    tone: "sage",
    itemCount: defaultProducts.filter((p) => p.category === "bulk").length,
  },
];

export const defaultDeliveryZones: DeliveryZoneItem[] = [
  { id: "obadore-alimosho", label: "Obadore, Igando, LASU-Iba & Alimosho", price: 1500, time: "Same Day (2 – 4 hours)" },
  { id: "lagos-mainland", label: "Lagos Mainland (Ikeja, Festac, Surulere, Yaba, Gbagada)", price: 2000, time: "Same Day (3 – 5 hours)" },
  { id: "lagos-island", label: "Lagos Island / Victoria Island / Ikoyi", price: 2500, time: "Same Day (3 – 5 hours)" },
  { id: "lagos-lekki", label: "Lekki Phase 1, Chevron, Ajah, Sangotedo", price: 3000, time: "Same Day (4 – 6 hours)" },
  { id: "ogun-axis", label: "Ogun Axis (Sango-Ota, Berger, Arepo, Magboro)", price: 2500, time: "Same Day / Next Morning" },
  { id: "farm-pickup", label: "Direct Farm Pickup (18, Oyetunde Adeboyege St., Obadore)", price: 0, time: "Ready in 1 hour" },
];

export const defaultSiteSettings: SiteSettings = {
  bankName: "Guaranty Trust Bank (GTBank)",
  accountNumber: "0844910283",
  accountName: "Hacienda's Farm & Agro Ltd",
  sortCode: "058-152062",
  branch: "Obadore / Igando, Lagos",
  whatsappNumber: "+2349162423414",
  whatsappDisplay: "0916 242 3414",
  supportEmail: "animalhaciendafarm@gmail.com",
  farmLocation: "18, Oyetunde Adeboyege St., Obadore, Lagos",
  dispatchHours: "Mon – Sat, 7:00 AM – 6:00 PM",
  freeShippingThreshold: 50000,
};

export const defaultAnnouncement: AnnouncementConfig = {
  enabled: true,
  text: "Hacienda's Farm · Fresh, clean organic chicken from Obadore, Lagos · Free delivery over ₦50,000",
  ctaText: "Shop now",
  ctaLink: "/shop",
};

export const defaultHero: HeroConfig = {
  eyebrow: "HACIENDA'S FARM · OBADORE, LAGOS",
  titleLine1: "Fresh, clean",
  titleEmphasis: "organic chicken.",
  description:
    "Naturally raised, hygienically dressed organic chicken and daily farm eggs straight from 18, Oyetunde Adeboyege St., Obadore, Lagos — delivered chilled to your kitchen.",
  primaryCtaText: "Shop Organic Chicken",
  primaryCtaLink: "/shop",
  secondaryCtaText: "Order Bulk Crates",
  secondaryCtaLink: "/shop?category=bulk",
  heroImage: "/images/farm-flock.jpg",
  captionSub: "100% Organic & Vet-Checked",
  captionMain: "Obadore, Lagos Farm",
  stampYear: "100%",
  stampLabel: "Organic",
};

export const defaultBanners: PromoBanner[] = [
  {
    id: "banner-harvest-1",
    title: "Weekend Family Harvest — Save 10% on Organic Chicken & Fresh Eggs",
    subtitle:
      "Pre-order whole dressed organic chicken, desanded gizzards, and jumbo egg crates before 11:00 AM for same-day chilled dispatch.",
    badge: "WEEKEND OFFER",
    ctaText: "Shop Organic Chicken",
    ctaLink: "/shop",
    image: "/images/chicken-board.jpg",
    placement: "shop",
    theme: "forest",
    promoCode: "FARM10",
    active: true,
    createdAt: "2026-11-01T08:00:00.000Z",
  },
];

export const defaultCoupons: CouponItem[] = [
  { code: "FARM10", discountPercent: 10, description: "10% off farm order", active: true },
  { code: "FRESH5", discountPercent: 5, description: "5% welcome discount", active: true },
  { code: "HACIENDA", discountPercent: 15, description: "15% VIP harvest discount", active: true },
];

export function createDefaultStore(): StoreData {
  return {
    products: defaultProducts.map((p) => ({ ...p })),
    categories: defaultCategories.map((c) => ({ ...c })),
    banners: defaultBanners.map((b) => ({ ...b })),
    announcement: { ...defaultAnnouncement },
    hero: { ...defaultHero },
    deliveryZones: defaultDeliveryZones.map((z) => ({ ...z })),
    coupons: defaultCoupons.map((c) => ({ ...c })),
    siteSettings: { ...defaultSiteSettings },
    orders: [
      {
        orderId: "HCF-849210",
        userId: "USR-CUST-01",
        createdAt: "2026-11-04T07:15:00.000Z",
        customer: {
          fullName: "Olumide Kazeem",
          phone: "0803 481 9920",
          email: "customer@haciendasfarm.ng",
          address: "14 Admiralty Way, Lekki Phase 1",
          cityLga: "Eti-Osa",
          state: "Lagos State",
          deliverySlot: "Morning Dispatch (8:00 AM – 12:00 PM)",
          deliveryNotes: "Call at estate gate for access code",
        },
        items: [
          {
            cartItemId: "whole-dressed-chicken__cut-8__",
            product: defaultProducts[3],
            quantity: 2,
            selectedCut: { id: "cut-8", label: "Cut into 8 Pieces (Standard)" },
            specialNote: "Pack gizzards separately",
            unitPrice: 13900,
          },
          {
            cartItemId: "fresh-eggs-crate-jumbo__whole__",
            product: defaultProducts[10],
            quantity: 1,
            selectedCut: null,
            specialNote: "",
            unitPrice: 5900,
          },
        ],
        cartCount: 3,
        subtotal: 33700,
        deliveryFee: 3000,
        discountAmount: 0,
        total: 36700,
        deliveryZone: defaultDeliveryZones[3],
        paymentMethod: "Paystack Online (Card / USSD)",
        paymentStatus: "Butcher Prep",
      },
      {
        orderId: "HCF-739104",
        userId: "USR-CUST-02",
        createdAt: "2026-11-03T15:40:00.000Z",
        customer: {
          fullName: "Chef Amaka Nwosu",
          phone: "0814 220 7183",
          email: "amaka@amakaskitchen.ng",
          address: "Plot 8B Saka Tinubu Street, Victoria Island",
          cityLga: "Victoria Island",
          state: "Lagos State",
          deliverySlot: "Morning Dispatch (8:00 AM – 12:00 PM)",
          senderBank: "Zenith Bank",
          senderName: "Amaka Culinary Ventures",
        },
        items: [
          {
            cartItemId: "bulk-catering-package__cut-8__",
            product: defaultProducts[14],
            quantity: 1,
            selectedCut: { id: "cut-8", label: "Cut into 8 Pieces (Standard)" },
            specialNote: "Uniform cuts for wedding reception",
            unitPrice: 130000,
          },
        ],
        cartCount: 1,
        subtotal: 130000,
        deliveryFee: 0,
        discountAmount: 13000,
        total: 117000,
        deliveryZone: defaultDeliveryZones[2],
        paymentMethod: "Direct Bank Transfer",
        paymentStatus: "Delivered",
      },
    ],
    inquiries: [
      {
        id: "INQ-101",
        name: "Tunde Bakare",
        phone: "0809 334 1182",
        email: "tunde.bakare@yahoo.com",
        inquiryType: "wholesale",
        message:
          "We need 25 dressed organic broilers and 10 crates of jumbo eggs for an event this Saturday.",
        status: "New",
        createdAt: "2026-11-04T06:45:00.000Z",
      },
    ],
  };
}
