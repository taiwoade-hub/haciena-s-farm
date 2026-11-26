import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Database,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
  Users,
  X,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { Link } from "wouter";
import AdminImageDropzone from "../components/admin/AdminImageDropzone";
import { useAuth } from "../contexts/AuthContext";
import {
  OrderStatus,
  PromoBanner,
  useStore,
} from "../contexts/StoreContext";
import {
  defaultCutOptions,
  formatNaira,
  Product,
  ProductCategory,
} from "../data/products";
import { toast } from "sonner";

const ADMIN_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const PRESET_IMAGES = [
  { label: "Live Flock", url: "/images/farm-flock.jpg" },
  { label: "Whole Dressed", url: "/images/chicken-board.jpg" },
  { label: "Prime Cuts", url: "/images/chicken-cuts.jpg" },
  { label: "Farm Eggs", url: "/images/fresh-eggs.jpg" },
  { label: "Smoked Bird", url: "/images/smoked-chicken.jpg" },
  { label: "Frozen Pack", url: "/images/frozen-pack.jpg" },
  { label: "Poultry Barn", url: "/images/poultry-house.jpg" },
  { label: "Cold Boxes", url: "/images/frozen-boxes.jpg" },
];

const TONE_OPTIONS = [
  { value: "sage", label: "Sage Green" },
  { value: "cream", label: "Warm Cream" },
  { value: "sand", label: "Golden Sand" },
  { value: "peach", label: "Soft Terracotta" },
  { value: "green", label: "Pasture Green" },
  { value: "olive", label: "Olive Earth" },
  { value: "blue", label: "Cool Slate" },
  { value: "lavender", label: "Chilled Mist" },
];

type AdminTab =
  | "overview"
  | "products"
  | "banners"
  | "orders"
  | "categories"
  | "logistics"
  | "database"
  | "settings";

function AdminLoginGate() {
  const { user, adminLogin, logout } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsSubmitting(true);
    try {
      const res = await adminLogin(email, password, accessKey);
      if (!res.ok) {
        setErrorMsg(res.error || "Invalid administrator credentials or access key.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="admin-gate-screen">
        <div className="admin-gate-topbar">
          <Link href="/" className="auth-back-pill">
            <ArrowLeft size={15} />
            <span>Back to Store</span>
          </Link>
        </div>

        <motion.div
          className="admin-gate-card"
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: ADMIN_EASE }}
        >
          <div className="admin-gate-head">
            <span className="brand-mark">
              <Shield size={18} strokeWidth={2.2} />
            </span>
            <div>
              <h1>Admin Sign In</h1>
              <p>Hacienda&apos;s Farm · Authorized access only</p>
            </div>
          </div>

          {user && user.role !== "admin" && (
            <div className="admin-gate-notice">
              <span>
                Signed in as customer <strong>{user.email}</strong>. Sign in with administrator
                credentials below.
              </span>
              <button type="button" onClick={() => void logout()}>
                Sign out
              </button>
            </div>
          )}

          <form onSubmit={handleAdminSubmit} className="auth-fixed-form">
            <div className="form-group">
              <label htmlFor="adm-email">Administrator Email</label>
              <div className="auth-input-wrap">
                <Mail size={15} />
                <input
                  id="adm-email"
                  type="email"
                  placeholder="Enter admin email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="adm-pass">Password</label>
              <div className="auth-input-wrap">
                <Lock size={15} />
                <input
                  id="adm-pass"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="adm-key">Security Access Key</label>
              <div className="auth-input-wrap">
                <KeyRound size={15} />
                <input
                  id="adm-key"
                  type="password"
                  placeholder="Enter farm security key"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            <AnimatePresence initial={false}>
              {errorMsg && (
                <motion.div
                  key="admin-gate-err"
                  className="auth-error-banner"
                  initial={{ opacity: 0, height: 0, y: -4 }}
                  animate={{ opacity: 1, height: "auto", y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: ADMIN_EASE }}
                >
                  {errorMsg}
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              className="primary-button full-width auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Verifying..." : "Sign In to Admin"}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>
        </motion.div>
      </div>
    </MotionConfig>
  );
}

export default function SuperAdmin() {
  const { user, isLoading } = useAuth();

  // Prevent search engines from ever indexing the private admin URL
  React.useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  if (isLoading) {
    return (
      <div className="admin-gate-screen">
        <div className="admin-gate-loading">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <AdminLoginGate />;
  }

  return <AdminPortalWorkspace />;
}

function AdminPortalWorkspace() {
  const { user, allUsers, createAdminAccount, deleteUserRecord, logout, refreshUsers } = useAuth();
  const {
    products,
    categories,
    banners,
    announcement,
    hero,
    deliveryZones,
    coupons,
    siteSettings,
    orders,
    inquiries,
    isSyncing,
    refreshStore,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductStock,
    addBanner,
    updateBanner,
    deleteBanner,
    toggleBannerActive,
    updateAnnouncement,
    updateHero,
    addCategory,
    updateCategory,
    deleteCategory,
    addDeliveryZone,
    updateDeliveryZone,
    deleteDeliveryZone,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    updateOrderStatus,
    deleteOrder,
    updateInquiryStatus,
    deleteInquiry,
    updateSiteSettings,
    resetPlatformToDefaults,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  // Product Filter & Modal State
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState<string>("all");
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const [productForm, setProductForm] = useState({
    name: "",
    category: "whole" as ProductCategory,
    categoryLabel: "Whole Dressed",
    price: 13500,
    originalPrice: 15000,
    priceNote: "per bird",
    weight: "1.7kg – 1.9kg",
    image: "/images/chicken-board.jpg",
    badge: "Farm Fresh",
    tone: "sage",
    description: "",
    longDescription: "",
    inStock: true,
    stockCount: 50,
    enableCustomCuts: true,
    origin: "Hacienda's Farm, Obadore, Lagos",
    feedType: "All-Natural Grain & Soybean",
    dressingStyle: "Hygienically dressed & chilled",
    shelfLife: "2 days chilled / 6 months frozen",
    packaging: "Vacuum shrink seal bag",
    highlightsText:
      "Organically supplemented feed diet\nVeterinary inspected weekly\nZero chemical preservatives",
  });

  // Banner Modal / Form State
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);
  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    badge: "FARM PROMO",
    ctaText: "Shop Now",
    ctaLink: "/shop",
    image: "/images/chicken-board.jpg",
    placement: "both" as "home" | "shop" | "both",
    theme: "forest" as "forest" | "sage" | "sand" | "cream",
    promoCode: "FARM10",
    active: true,
  });

  // Hero & Announcement local draft states
  const [annDraft, setAnnDraft] = useState(announcement);
  const [heroDraft, setHeroDraft] = useState(hero);
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);

  // Category Form State
  const [catForm, setCatForm] = useState({
    name: "",
    slug: "live" as ProductCategory,
    description: "",
    image: "/images/farm-flock.jpg",
    tone: "sage",
  });

  // Delivery Zone & Coupon Form States
  const [newZoneLabel, setNewZoneLabel] = useState("");
  const [newZonePrice, setNewZonePrice] = useState("2000");
  const [newZoneTime, setNewZoneTime] = useState("Same Day (3 – 5 hours)");

  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponDiscount, setNewCouponDiscount] = useState("10");
  const [newCouponDesc, setNewCouponDesc] = useState("");

  // Second Admin Creation Form (max 2 admins total)
  const [newAdminForm, setNewAdminForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);

  // Sync drafts when reset happens
  React.useEffect(() => {
    setAnnDraft(announcement);
  }, [announcement]);

  React.useEffect(() => {
    setHeroDraft(hero);
  }, [hero]);

  React.useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  // Metrics
  const totalRevenue = useMemo(
    () =>
      orders
        .filter((o) => o.paymentStatus !== "Cancelled")
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );
  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock).length,
    [products]
  );
  const activeBannerCount = useMemo(
    () => banners.filter((b) => b.active).length,
    [banners]
  );
  const pendingOrderCount = useMemo(
    () =>
      orders.filter(
        (o) => o.paymentStatus !== "Delivered" && o.paymentStatus !== "Cancelled"
      ).length,
    [orders]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCat =
        productCategoryFilter === "all" || p.category === productCategoryFilter;
      const q = productSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, productCategoryFilter, productSearch]);

  // Open Product Modal for Create
  const openCreateProduct = () => {
    setEditingProductId(null);
    setProductForm({
      name: "",
      category: "whole",
      categoryLabel: "Whole Dressed",
      price: 13500,
      originalPrice: 15000,
      priceNote: "per bird",
      weight: "1.7kg – 1.9kg",
      image: "/images/chicken-board.jpg",
      badge: "New Batch",
      tone: "sage",
      description: "",
      longDescription: "",
      inStock: true,
      stockCount: 45,
      enableCustomCuts: true,
      origin: "Hacienda's Farm, Obadore, Lagos",
      feedType: "All-Natural Grain & Soybean",
      dressingStyle: "Hygienically dressed & chilled",
      shelfLife: "2 days chilled / 6 months frozen",
      packaging: "Vacuum shrink seal bag",
      highlightsText:
        "Organically supplemented feed diet\nVeterinary inspected weekly\nZero chemical preservatives",
    });
    setIsProductModalOpen(true);
  };

  // Open Product Modal for Edit
  const openEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setProductForm({
      name: product.name,
      category: product.category,
      categoryLabel: product.categoryLabel,
      price: product.price,
      originalPrice: product.originalPrice || 0,
      priceNote: product.priceNote,
      weight: product.weight,
      image: product.image,
      badge: product.badge || "",
      tone: product.tone || "sage",
      description: product.description,
      longDescription: product.longDescription || product.description,
      inStock: product.inStock,
      stockCount: product.stockCount,
      enableCustomCuts: Boolean(product.cutOptions && product.cutOptions.length > 0),
      origin: product.specifications?.origin || "Hacienda's Farm, Obadore, Lagos",
      feedType: product.specifications?.feedType || "Natural Grain",
      dressingStyle: product.specifications?.dressingStyle || "Freshly dressed",
      shelfLife: product.specifications?.shelfLife || "2 days chilled / 6 months frozen",
      packaging: product.specifications?.packaging || "Vacuum sealed bag",
      highlightsText: (product.highlights || []).join("\n"),
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim()) {
      toast.error("Please enter a product name");
      return;
    }
    if (Number(productForm.price) <= 0) {
      toast.error("Please enter a valid price in Naira");
      return;
    }

    const matchedCat = categories.find((c) => c.slug === productForm.category);
    const categoryLabel = matchedCat ? matchedCat.name : productForm.categoryLabel;
    const highlights = productForm.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const payload = {
      name: productForm.name.trim(),
      category: productForm.category,
      categoryLabel,
      price: Number(productForm.price),
      originalPrice:
        Number(productForm.originalPrice) > Number(productForm.price)
          ? Number(productForm.originalPrice)
          : undefined,
      priceNote: productForm.priceNote.trim() || "per item",
      weight: productForm.weight.trim() || "Standard weight",
      image: productForm.image.trim() || "/images/chicken-board.jpg",
      gallery: [productForm.image.trim() || "/images/chicken-board.jpg"],
      badge: productForm.badge.trim() || undefined,
      tone: productForm.tone,
      description:
        productForm.description.trim() ||
        `Fresh farm-raised ${productForm.name.trim()} prepared under strict hygienic standards.`,
      longDescription:
        productForm.longDescription.trim() ||
        productForm.description.trim() ||
        `Fresh farm-raised ${productForm.name.trim()} prepared under strict hygienic standards.`,
      inStock: productForm.inStock,
      stockCount: Number(productForm.stockCount) || 0,
      rating: 4.9,
      reviewCount: 24,
      cutOptions: productForm.enableCustomCuts ? defaultCutOptions : undefined,
      specifications: {
        origin: productForm.origin.trim() || "Hacienda's Farm, Obadore, Lagos",
        feedType: productForm.feedType.trim() || "Natural Grain",
        dressingStyle: productForm.dressingStyle.trim() || "Freshly dressed",
        shelfLife: productForm.shelfLife.trim() || "2 days chilled / 6 months frozen",
        packaging: productForm.packaging.trim() || "Food-grade sealed pack",
      },
      highlights:
        highlights.length > 0
          ? highlights
          : ["100% hormone-free grain diet", "Prepared fresh for morning dispatch"],
    };

    if (editingProductId) {
      updateProduct(editingProductId, payload);
    } else {
      addProduct(payload);
    }
    setIsProductModalOpen(false);
  };

  // Open Banner Modal
  const openCreateBanner = () => {
    setEditingBannerId(null);
    setBannerForm({
      title: "",
      subtitle: "",
      badge: "FARM SPECIAL",
      ctaText: "Shop Offer",
      ctaLink: "/shop",
      image: "/images/chicken-board.jpg",
      placement: "both",
      theme: "forest",
      promoCode: "FARM10",
      active: true,
    });
    setIsBannerModalOpen(true);
  };

  const openEditBanner = (b: PromoBanner) => {
    setEditingBannerId(b.id);
    setBannerForm({
      title: b.title,
      subtitle: b.subtitle,
      badge: b.badge,
      ctaText: b.ctaText,
      ctaLink: b.ctaLink,
      image: b.image,
      placement: b.placement,
      theme: b.theme,
      promoCode: b.promoCode || "",
      active: b.active,
    });
    setIsBannerModalOpen(true);
  };

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerForm.title.trim()) {
      toast.error("Please enter a banner headline");
      return;
    }
    const payload = {
      title: bannerForm.title.trim(),
      subtitle:
        bannerForm.subtitle.trim() ||
        "Order fresh pasture-raised poultry before 11:00 AM for same-day cold delivery.",
      badge: bannerForm.badge.trim() || "FARM OFFER",
      ctaText: bannerForm.ctaText.trim() || "Shop Now",
      ctaLink: bannerForm.ctaLink.trim() || "/shop",
      image: bannerForm.image.trim() || "/images/chicken-board.jpg",
      placement: bannerForm.placement,
      theme: bannerForm.theme,
      promoCode: bannerForm.promoCode.trim().toUpperCase() || undefined,
      active: bannerForm.active,
    };

    if (editingBannerId) {
      updateBanner(editingBannerId, payload);
    } else {
      addBanner(payload);
    }
    setIsBannerModalOpen(false);
  };

  const newInquiryCount = inquiries.filter((i) => i.status === "New").length;
  const unattendedOrderCount = orders.filter(
    (o) => o.paymentStatus === "Verification Pending" || o.paymentStatus === "Payment Confirmed"
  ).length;
  const adminAccounts = allUsers.filter((u) => u.role === "admin");

  const navItems: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    count?: number;
    alert?: boolean;
  }[] = [
    { id: "overview", label: "Platform Overview", icon: LayoutDashboard },
    { id: "products", label: "Products & Stock", icon: Package, count: products.length },
    { id: "banners", label: "Banners & Hero", icon: Megaphone, count: banners.length },
    {
      id: "orders",
      label: "Orders & Dispatch",
      icon: ShoppingBag,
      count: unattendedOrderCount > 0 ? unattendedOrderCount : orders.length,
      alert: unattendedOrderCount > 0,
    },
    { id: "categories", label: "Categories", icon: Layers, count: categories.length },
    { id: "logistics", label: "Delivery & Promos", icon: Truck },
    { id: "database", label: "Database & Users", icon: Database, count: allUsers.length },
    {
      id: "settings",
      label: "Bank & Inquiries",
      icon: Settings,
      count: newInquiryCount > 0 ? newInquiryCount : undefined,
      alert: newInquiryCount > 0,
    },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="admin-shell">
        {/* TOP ADMIN COMMAND BAR */}
        <header className="admin-topbar">
          <div className="page-width admin-topbar-inner">
            <div className="admin-brand-group">
              <Link href="/" className="brand" aria-label="Hacienda's Farm home">
                <span className="brand-mark">
                  <img src="/images/hacienda-logo.png" alt="" className="brand-logo-img" />
                </span>
                <span className="brand-name">
                  <strong>Hacienda&apos;s Farm</strong>
                  <small>ADMIN PORTAL</small>
                </span>
              </Link>
              <span className="admin-status-pill">
                <span className="admin-status-dot" /> Live Sync
              </span>
            </div>

            <div className="admin-topbar-actions">
              <button
                type="button"
                className="admin-action-btn outline"
                onClick={async () => {
                  await Promise.all([refreshStore(), refreshUsers()]);
                  toast.success("Synced with live database");
                }}
                disabled={isSyncing}
              >
                <RefreshCw size={14} className={isSyncing ? "spin-icon" : ""} /> Sync
              </button>
              <button
                type="button"
                className="admin-action-btn primary"
                onClick={() => {
                  setActiveTab("products");
                  openCreateProduct();
                }}
              >
                <Plus size={15} /> Add Product
              </button>
              <button
                type="button"
                className="admin-action-btn outline"
                onClick={() => {
                  setActiveTab("banners");
                  openCreateBanner();
                }}
              >
                <Megaphone size={15} /> Add Banner
              </button>
              <Link href="/" className="admin-action-btn view-site">
                View Store <ArrowUpRight size={15} />
              </Link>
              <button
                type="button"
                className="admin-action-btn outline"
                onClick={() => void logout()}
                title={user?.email ? `Sign out (${user.email})` : "Sign out"}
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </header>

        <div className="page-width admin-workspace">
          {/* LEFT SIDEBAR NAVIGATION */}
          <aside className="admin-sidebar" aria-label="Super Admin navigation">
            <div className="admin-sidebar-label">WORKSPACE</div>
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`admin-nav-item ${isActive ? "active" : ""}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-nav-active-pill"
                      className="admin-nav-active-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="admin-nav-item-content">
                    <Icon size={16} />
                    <span>{item.label}</span>
                    {item.count !== undefined && (
                      <b className={`admin-nav-count ${item.alert ? "alert" : ""}`}>
                        {item.count}
                      </b>
                    )}
                  </span>
                </button>
              );
            })}

            <div className="admin-sidebar-footer">
              <Link href="/shop" className="admin-back-link">
                <ArrowLeft size={14} /> Open Poultry Stand
              </Link>
            </div>
          </aside>

          {/* MAIN CONTENT AREA */}
          <main className="admin-main">
            {/* KPI SUMMARY STRIP */}
            <div className="admin-kpi-grid">
              {[
                {
                  tab: "orders" as AdminTab,
                  label: "Total Order Volume",
                  value: formatNaira(totalRevenue),
                  meta: `${orders.length} total orders (${pendingOrderCount} active)`,
                  icon: ShoppingBag,
                },
                {
                  tab: "products" as AdminTab,
                  label: "Catalog Inventory",
                  value: `${inStockCount} / ${products.length}`,
                  meta: `In stock across ${categories.length} categories`,
                  icon: Package,
                },
                {
                  tab: "banners" as AdminTab,
                  label: "Live Store Banners",
                  value: `${activeBannerCount} Active`,
                  meta: `${banners.length} banners · Bar ${announcement.enabled ? "ON" : "OFF"}`,
                  icon: Megaphone,
                },
                {
                  tab: "logistics" as AdminTab,
                  label: "Promos & Zones",
                  value: `${coupons.filter((c) => c.active).length} Coupons`,
                  meta: `${deliveryZones.length} zones · Free ≥ ${formatNaira(siteSettings.freeShippingThreshold)}`,
                  icon: Tag,
                },
              ].map((kpi, idx) => {
                const KpiIcon = kpi.icon;
                const isSelected = activeTab === kpi.tab;
                return (
                  <motion.button
                    key={kpi.tab}
                    type="button"
                    className={`admin-kpi-card ${isSelected ? "is-selected" : ""}`}
                    onClick={() => setActiveTab(kpi.tab)}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: idx * 0.04, ease: ADMIN_EASE }}
                  >
                    <div className="admin-kpi-top">
                      <span>{kpi.label}</span>
                      <span className="admin-kpi-icon">
                        <KpiIcon size={15} />
                      </span>
                    </div>
                    <strong>{kpi.value}</strong>
                    <small>{kpi.meta}</small>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: ADMIN_EASE }}
              >
                {/* =========================================================
                    TAB 1: OVERVIEW
                   ========================================================= */}
                {activeTab === "overview" && (
            <div className="admin-section-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">
                      <Shield size={13} /> SUPER ADMIN COMMAND CENTER
                    </div>
                    <h2>Full Platform Control</h2>
                    <p>
                      Every change you make here updates the live Hacienda&apos;s Farm storefront immediately.
                    </p>
                  </div>
                </div>

                <div className="admin-quick-cards">
                  <div className="admin-quick-card">
                    <div className="admin-quick-icon">
                      <Package size={20} />
                    </div>
                    <h3>Manage Products</h3>
                    <p>
                      Add new poultry products, change Naira prices, toggle stock status, or delete items from the stand.
                    </p>
                    <div className="admin-quick-actions">
                      <button
                        type="button"
                        className="admin-btn-primary"
                        onClick={() => {
                          setActiveTab("products");
                          openCreateProduct();
                        }}
                      >
                        <Plus size={14} /> Add Product
                      </button>
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        onClick={() => setActiveTab("products")}
                      >
                        View All ({products.length})
                      </button>
                    </div>
                  </div>

                  <div className="admin-quick-card">
                    <div className="admin-quick-icon">
                      <Megaphone size={20} />
                    </div>
                    <h3>Banners &amp; Hero</h3>
                    <p>
                      Publish promotional banners on Home &amp; Shop, customize the top announcement bar, and edit Hero headlines.
                    </p>
                    <div className="admin-quick-actions">
                      <button
                        type="button"
                        className="admin-btn-primary"
                        onClick={() => {
                          setActiveTab("banners");
                          openCreateBanner();
                        }}
                      >
                        <Plus size={14} /> Add Banner
                      </button>
                      <button
                        type="button"
                        className="admin-btn-ghost"
                        onClick={() => setActiveTab("banners")}
                      >
                        Manage Banners ({banners.length})
                      </button>
                    </div>
                  </div>

                  <div className="admin-quick-card">
                    <div className="admin-quick-icon">
                      <ShoppingBag size={20} />
                    </div>
                    <h3>Dispatch &amp; Orders</h3>
                    <p>
                      Track customer checkout orders, verify GTBank transfers, update slaughter &amp; dispatch status, and chat on WhatsApp.
                    </p>
                    <div className="admin-quick-actions">
                      <button
                        type="button"
                        className="admin-btn-primary"
                        onClick={() => setActiveTab("orders")}
                      >
                        Manage Orders ({orders.length})
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RECENT PRODUCTS & BANNERS SNAPSHOT */}
              <div className="admin-split-2">
                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Active Promotional Banners</h3>
                      <p>Displayed on the Home and Shop pages</p>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-primary"
                      onClick={() => {
                        setActiveTab("banners");
                        openCreateBanner();
                      }}
                    >
                      <Plus size={14} /> New Banner
                    </button>
                  </div>

                  <div className="admin-mini-list">
                    {banners.map((b) => (
                      <div key={b.id} className="admin-mini-row">
                        <img src={b.image} alt={b.title} className="admin-mini-thumb" />
                        <div className="admin-mini-info">
                          <strong>{b.title}</strong>
                          <small>
                            Placement: {b.placement.toUpperCase()} · Theme: {b.theme}
                            {b.promoCode ? ` · Code: ${b.promoCode}` : ""}
                          </small>
                        </div>
                        <button
                          type="button"
                          className={`admin-status-toggle ${b.active ? "on" : "off"}`}
                          onClick={() => toggleBannerActive(b.id)}
                        >
                          {b.active ? "Active" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => deleteBanner(b.id)}
                          title="Delete banner"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <h3>Latest Dispatch Orders</h3>
                      <p>Recent customer checkouts</p>
                    </div>
                    <button
                      type="button"
                      className="admin-btn-ghost"
                      onClick={() => setActiveTab("orders")}
                    >
                      View All
                    </button>
                  </div>

                  <div className="admin-mini-list">
                    {orders.slice(0, 4).map((o) => (
                      <div key={o.orderId} className="admin-mini-row">
                        <div className="admin-mini-info">
                          <strong>
                            {o.orderId} · {o.customer.fullName}
                          </strong>
                          <small>
                            {o.cartCount} item(s) · {formatNaira(o.total)} · {o.paymentMethod}
                          </small>
                        </div>
                        <span className="admin-order-pill">{o.paymentStatus}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 2: PRODUCTS & INVENTORY CRUD
             ========================================================= */}
          {activeTab === "products" && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <div>
                  <div className="eyebrow">CATALOG INVENTORY</div>
                  <h2>Manage Poultry Products ({products.length})</h2>
                  <p>Add new products, edit prices and descriptions, toggle availability, or delete items.</p>
                </div>
                <button
                  type="button"
                  className="admin-btn-primary"
                  onClick={openCreateProduct}
                >
                  <Plus size={15} /> Add New Product
                </button>
              </div>

              {/* Filter & Search Bar */}
              <div className="admin-toolbar">
                <div className="admin-search-box">
                  <Search size={15} />
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search product name, category, or description..."
                  />
                  {productSearch && (
                    <button type="button" onClick={() => setProductSearch("")}>
                      <X size={14} />
                    </button>
                  )}
                </div>

                <div className="admin-category-pills">
                  <button
                    type="button"
                    className={productCategoryFilter === "all" ? "active" : ""}
                    onClick={() => setProductCategoryFilter("all")}
                  >
                    All ({products.length})
                  </button>
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.slug}
                      className={productCategoryFilter === c.slug ? "active" : ""}
                      onClick={() => setProductCategoryFilter(c.slug)}
                    >
                      {c.name} ({c.itemCount ?? 0})
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Table / Cards */}
              <div className="admin-products-list">
                {filteredProducts.map((product) => (
                  <div key={product.id} className="admin-product-row">
                    <div className="admin-product-main">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="admin-product-thumb"
                      />
                      <div className="admin-product-meta">
                        <div className="admin-product-topline">
                          <span className="admin-cat-tag">{product.categoryLabel}</span>
                          {product.badge && (
                            <span className="admin-badge-tag">{product.badge}</span>
                          )}
                          <span className="admin-weight-tag">{product.weight}</span>
                        </div>
                        <Link href={`/product/${product.id}`}>
                          <h4>{product.name}</h4>
                        </Link>
                        <p>{product.description}</p>
                      </div>
                    </div>

                    <div className="admin-product-controls">
                      <div className="admin-price-col">
                        <label>Unit Price (₦)</label>
                        <input
                          type="number"
                          value={product.price}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            if (val >= 0) {
                              updateProduct(product.id, { price: val }, true);
                            }
                          }}
                          aria-label={`Price for ${product.name}`}
                        />
                        <small>{product.priceNote}</small>
                      </div>

                      <div className="admin-stock-col">
                        <label>Status</label>
                        <button
                          type="button"
                          className={`admin-status-toggle ${product.inStock ? "on" : "off"}`}
                          onClick={() => toggleProductStock(product.id)}
                        >
                          {product.inStock ? (
                            <>
                              <Check size={12} /> In Stock ({product.stockCount})
                            </>
                          ) : (
                            "Sold Out"
                          )}
                        </button>
                      </div>

                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          onClick={() => openEditProduct(product)}
                        >
                          <Edit3 size={14} /> Edit
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => deleteProduct(product.id)}
                          aria-label={`Delete ${product.name}`}
                          title="Delete product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredProducts.length === 0 && (
                  <div className="empty-state" style={{ marginTop: "16px" }}>
                    <Package size={28} />
                    <h3>No matching products</h3>
                    <p>Try clearing your search filter or add a new poultry product.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 3: BANNERS, ANNOUNCEMENT BAR & HERO CONTROL
             ========================================================= */}
          {activeTab === "banners" && (
            <div className="admin-section-stack">
              {/* PROMOTIONAL BANNERS */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">STOREFRONT CAMPAIGNS</div>
                    <h2>Promotional Banners ({banners.length})</h2>
                    <p>
                      Create clean farm promotional banners for the Homepage and Shop page. Toggle them on or off anytime.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={openCreateBanner}
                  >
                    <Plus size={15} /> Create New Banner
                  </button>
                </div>

                <div className="admin-banners-grid">
                  {banners.map((banner) => (
                    <div
                      key={banner.id}
                      className={`admin-banner-card theme-${banner.theme} ${
                        !banner.active ? "is-inactive" : ""
                      }`}
                    >
                      <div className="admin-banner-card-top">
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span className="admin-banner-badge">{banner.badge}</span>
                          <span className="admin-banner-placement">
                            Shows on: <strong>{banner.placement.toUpperCase()}</strong>
                          </span>
                          {banner.promoCode && (
                            <span className="admin-banner-placement">
                              Promo: <strong>{banner.promoCode}</strong>
                            </span>
                          )}
                        </div>

                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <button
                            type="button"
                            className={`admin-status-toggle ${banner.active ? "on" : "off"}`}
                            onClick={() => toggleBannerActive(banner.id)}
                          >
                            {banner.active ? (
                              <>
                                <Eye size={12} /> Live
                              </>
                            ) : (
                              <>
                                <EyeOff size={12} /> Hidden
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn"
                            onClick={() => openEditBanner(banner)}
                            title="Edit banner"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => deleteBanner(banner.id)}
                            title="Delete banner"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="admin-banner-card-body">
                        <img src={banner.image} alt={banner.title} />
                        <div>
                          <h4>{banner.title}</h4>
                          <p>{banner.subtitle}</p>
                          <small>
                            Button: <b>{banner.ctaText}</b> &rarr; <code>{banner.ctaLink}</code>
                          </small>
                        </div>
                      </div>
                    </div>
                  ))}

                  {banners.length === 0 && (
                    <div className="empty-state">
                      <Megaphone size={28} />
                      <h3>No promotional banners yet</h3>
                      <p>Create a banner to highlight seasonal poultry deals, bulk crates, or promo codes.</p>
                      <button
                        type="button"
                        className="admin-btn-primary"
                        style={{ marginTop: "12px" }}
                        onClick={openCreateBanner}
                      >
                        <Plus size={14} /> Add First Banner
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* TOP ANNOUNCEMENT BAR CONTROLLER */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">SITEWIDE RIBBON</div>
                    <h3>Top Announcement Bar</h3>
                    <p>Controls the dark forest-green ribbon at the very top of every page.</p>
                  </div>
                  <button
                    type="button"
                    className={`admin-status-toggle ${annDraft.enabled ? "on" : "off"}`}
                    onClick={() => {
                      const next = !annDraft.enabled;
                      setAnnDraft((d) => ({ ...d, enabled: next }));
                      updateAnnouncement({ enabled: next });
                    }}
                  >
                    {annDraft.enabled ? "Announcement Enabled" : "Announcement Hidden"}
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateAnnouncement(annDraft);
                  }}
                  className="admin-form-grid"
                >
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Announcement Message</label>
                    <input
                      type="text"
                      value={annDraft.text}
                      onChange={(e) => setAnnDraft({ ...annDraft, text: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Action Link Label</label>
                    <input
                      type="text"
                      value={annDraft.ctaText}
                      onChange={(e) => setAnnDraft({ ...annDraft, ctaText: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Action Target URL</label>
                    <input
                      type="text"
                      value={annDraft.ctaLink}
                      onChange={(e) => setAnnDraft({ ...annDraft, ctaLink: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <button type="submit" className="admin-btn-primary">
                      <Check size={14} /> Save Announcement Bar
                    </button>
                  </div>
                </form>
              </div>

              {/* HOMEPAGE HERO CONTROLLER */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">HOMEPAGE HEADER</div>
                    <h3>Hero Section Content &amp; Visual</h3>
                    <p>Customize the main headline, description, buttons, and hero photo on the Homepage.</p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateHero(heroDraft);
                  }}
                  className="admin-form-grid"
                >
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Eyebrow Tag</label>
                    <input
                      type="text"
                      value={heroDraft.eyebrow}
                      onChange={(e) => setHeroDraft({ ...heroDraft, eyebrow: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <AdminImageDropzone
                      label="Hero Photo"
                      value={heroDraft.heroImage}
                      onChange={(url) => setHeroDraft({ ...heroDraft, heroImage: url })}
                      presets={PRESET_IMAGES}
                    />
                  </div>
                  <div className="form-group">
                    <label>Headline Line 1</label>
                    <input
                      type="text"
                      value={heroDraft.titleLine1}
                      onChange={(e) => setHeroDraft({ ...heroDraft, titleLine1: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Headline Italic Emphasis (Line 2)</label>
                    <input
                      type="text"
                      value={heroDraft.titleEmphasis}
                      onChange={(e) => setHeroDraft({ ...heroDraft, titleEmphasis: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Hero Description</label>
                    <textarea
                      rows={2}
                      value={heroDraft.description}
                      onChange={(e) => setHeroDraft({ ...heroDraft, description: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Primary Button Text</label>
                    <input
                      type="text"
                      value={heroDraft.primaryCtaText}
                      onChange={(e) => setHeroDraft({ ...heroDraft, primaryCtaText: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Secondary Button Text</label>
                    <input
                      type="text"
                      value={heroDraft.secondaryCtaText}
                      onChange={(e) => setHeroDraft({ ...heroDraft, secondaryCtaText: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <button type="submit" className="admin-btn-primary">
                      <Check size={14} /> Update Homepage Hero
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 4: ORDERS & DISPATCH
             ========================================================= */}
          {activeTab === "orders" && (
            <div className="admin-panel">
              <div className="admin-panel-header">
                <div>
                  <div className="eyebrow">DISPATCH BOARD</div>
                  <h2>Customer Orders ({orders.length})</h2>
                  <p>
                    Monitor incoming orders, verify bank transfers, update slaughter &amp; dispatch status, and contact buyers.
                  </p>
                </div>
                <span
                  className={`admin-attendance-badge ${
                    unattendedOrderCount > 0 ? "is-unattended" : "is-attended"
                  }`}
                >
                  {unattendedOrderCount > 0
                    ? `${unattendedOrderCount} Unattended ${unattendedOrderCount === 1 ? "Order" : "Orders"}`
                    : "All Orders Attended"}
                </span>
              </div>

              <div className="admin-orders-list">
                {orders.map((order) => {
                  const isUnattended =
                    order.paymentStatus === "Verification Pending" ||
                    order.paymentStatus === "Payment Confirmed";
                  const cleanPhone = order.customer.phone.replace(/[^0-9]/g, "");
                  const waPhone = cleanPhone.startsWith("0")
                    ? `234${cleanPhone.slice(1)}`
                    : cleanPhone;
                  const waText = encodeURIComponent(
                    `Hello ${order.customer.fullName}, this is Hacienda's Farm Dispatch regarding your order ${order.orderId} (${formatNaira(
                      order.total
                    )}). Current Status: ${order.paymentStatus}.`
                  );

                  return (
                    <div
                      key={order.orderId}
                      className={`admin-order-card ${isUnattended ? "is-unattended" : ""}`}
                    >
                      <div className="admin-order-header">
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <strong className="admin-order-ref">{order.orderId}</strong>
                            <span
                              className={`admin-attendance-badge ${
                                isUnattended ? "is-unattended" : "is-attended"
                              }`}
                            >
                              {isUnattended ? "Needs Attention" : "Attended"}
                            </span>
                            <span className="admin-order-method">{order.paymentMethod}</span>
                            <span className="admin-order-date">
                              {new Date(order.createdAt).toLocaleDateString("en-NG", {
                                day: "numeric",
                                month: "short",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <div className="admin-order-customer">
                            <strong>{order.customer.fullName}</strong> · {order.customer.phone} ·{" "}
                            {order.customer.address}, {order.customer.cityLga} ({order.customer.state})
                          </div>
                          {order.customer.senderBank && (
                            <div className="admin-transfer-info">
                              Transfer Sender: <b>{order.customer.senderName}</b> ({order.customer.senderBank})
                            </div>
                          )}
                        </div>

                        <div className="admin-order-controls">
                          <div className="admin-order-total">{formatNaira(order.total)}</div>
                          <select
                            value={order.paymentStatus}
                            onChange={(e) =>
                              updateOrderStatus(order.orderId, e.target.value as OrderStatus)
                            }
                            className="admin-status-select"
                            aria-label={`Order status for ${order.orderId}`}
                          >
                            <option value="Verification Pending">Verification Pending</option>
                            <option value="Payment Confirmed">Payment Confirmed</option>
                            <option value="Butcher Prep">Butcher Prep</option>
                            <option value="Out for Delivery">Out for Delivery</option>
                            <option value="Delivered">Delivered</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>

                          <a
                            href={`https://wa.me/${waPhone}?text=${waText}`}
                            target="_blank"
                            rel="noreferrer"
                            className="admin-btn-ghost"
                          >
                            WhatsApp Buyer
                          </a>

                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => deleteOrder(order.orderId)}
                            title="Delete order"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <div className="admin-order-items">
                        {order.items.map((item) => (
                          <div key={item.cartItemId} className="admin-order-item-chip">
                            <img src={item.product.image} alt={item.product.name} />
                            <div>
                              <strong>
                                {item.product.name} × {item.quantity}
                              </strong>
                              <small>
                                {formatNaira(item.unitPrice * item.quantity)}
                                {item.selectedCut ? ` · ${item.selectedCut.label}` : ""}
                                {item.specialNote ? ` · Note: "${item.specialNote}"` : ""}
                              </small>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {orders.length === 0 && (
                  <div className="empty-state">
                    <ShoppingBag size={28} />
                    <h3>No orders logged</h3>
                    <p>Customer orders placed at checkout will appear here automatically.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 5: CATEGORIES
             ========================================================= */}
          {activeTab === "categories" && (
            <div className="admin-section-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">CATALOG STRUCTURE</div>
                    <h2>Storefront Categories ({categories.length})</h2>
                    <p>Manage category cards shown on the Homepage and filter pills in the Shop.</p>
                  </div>
                </div>

                <div className="admin-categories-grid">
                  {categories.map((cat) => (
                    <div key={cat.slug} className="admin-category-card">
                      <img src={cat.image} alt={cat.name} />
                      <div className="admin-category-body">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong>{cat.name}</strong>
                          <span className="admin-cat-tag">{cat.itemCount ?? 0} products</span>
                        </div>
                        <p>{cat.description}</p>
                        <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            onClick={() =>
                              setCatForm({
                                name: cat.name,
                                slug: cat.slug,
                                description: cat.description,
                                image: cat.image,
                                tone: cat.tone,
                              })
                            }
                          >
                            <Edit3 size={13} /> Edit Below
                          </button>
                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => deleteCategory(cat.slug)}
                            title="Remove category"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h3>Add or Update Category</h3>
                    <p>Select a category slug to update it or add it back to the storefront.</p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!catForm.name.trim()) {
                      toast.error("Enter a category name");
                      return;
                    }
                    addCategory({
                      name: catForm.name.trim(),
                      slug: catForm.slug,
                      description: catForm.description.trim() || "Fresh farm poultry selection.",
                      image: catForm.image.trim() || "/images/farm-flock.jpg",
                      tone: catForm.tone,
                    });
                    setCatForm({
                      name: "",
                      slug: "live",
                      description: "",
                      image: "/images/farm-flock.jpg",
                      tone: "sage",
                    });
                  }}
                  className="admin-form-grid"
                >
                  <div className="form-group">
                    <label>Category Title *</label>
                    <input
                      type="text"
                      placeholder="e.g. Smoked Poultry"
                      value={catForm.name}
                      onChange={(e) => setCatForm({ ...catForm, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Category Slot (Slug)</label>
                    <select
                      value={catForm.slug}
                      onChange={(e) =>
                        setCatForm({ ...catForm, slug: e.target.value as ProductCategory })
                      }
                    >
                      <option value="live">live (Live Chicken)</option>
                      <option value="whole">whole (Whole Dressed)</option>
                      <option value="cuts">cuts (Chicken Cuts)</option>
                      <option value="eggs">eggs (Fresh Farm Eggs)</option>
                      <option value="smoked">smoked (Smoked Poultry)</option>
                      <option value="frozen">frozen (Frozen Packs)</option>
                      <option value="bulk">bulk (Bulk &amp; Events)</option>
                    </select>
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <AdminImageDropzone
                      label="Category Photo"
                      value={catForm.image}
                      onChange={(url) => setCatForm({ ...catForm, image: url })}
                      presets={PRESET_IMAGES}
                    />
                  </div>
                  <div className="form-group">
                    <label>Card Tone</label>
                    <select
                      value={catForm.tone}
                      onChange={(e) => setCatForm({ ...catForm, tone: e.target.value })}
                    >
                      {TONE_OPTIONS.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Short Description</label>
                    <input
                      type="text"
                      placeholder="e.g. Healthy farm-raised live birds, weighed and ready."
                      value={catForm.description}
                      onChange={(e) => setCatForm({ ...catForm, description: e.target.value })}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <button type="submit" className="admin-btn-primary">
                      <Check size={14} /> Save Category
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 6: DELIVERY ZONES & PROMO CODES
             ========================================================= */}
          {activeTab === "logistics" && (
            <div className="admin-section-stack">
              <div className="admin-split-2">
                {/* DELIVERY ZONES */}
                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <div className="eyebrow">DISPATCH PRICING</div>
                      <h3>Delivery Zones ({deliveryZones.length})</h3>
                    </div>
                  </div>

                  <div className="admin-mini-list" style={{ marginBottom: "20px" }}>
                    {deliveryZones.map((z) => (
                      <div key={z.id} className="admin-mini-row">
                        <div className="admin-mini-info">
                          <strong>{z.label}</strong>
                          <small>{z.time}</small>
                        </div>
                        <input
                          type="number"
                          value={z.price}
                          onChange={(e) =>
                            updateDeliveryZone(z.id, { price: Math.max(0, Number(e.target.value)) }, true)
                          }
                          style={{
                            width: "95px",
                            height: "34px",
                            borderRadius: "8px",
                            border: "1px solid var(--line-strong)",
                            padding: "0 8px",
                            fontWeight: 700,
                            fontSize: "13px",
                          }}
                          aria-label={`Delivery fee for ${z.label}`}
                        />
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => deleteDeliveryZone(z.id)}
                          title="Delete zone"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newZoneLabel.trim()) return;
                      addDeliveryZone({
                        label: newZoneLabel.trim(),
                        price: Math.max(0, Number(newZonePrice) || 0),
                        time: newZoneTime.trim() || "Same Day",
                      });
                      setNewZoneLabel("");
                    }}
                    className="admin-subform"
                  >
                    <h4>Add Delivery Zone</h4>
                    <div className="form-group">
                      <label>Area / Zone Label</label>
                      <input
                        type="text"
                        placeholder="e.g. Ikorodu / Epe Axis"
                        value={newZoneLabel}
                        onChange={(e) => setNewZoneLabel(e.target.value)}
                        required
                      />
                    </div>
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label>Fee (₦)</label>
                        <input
                          type="number"
                          value={newZonePrice}
                          onChange={(e) => setNewZonePrice(e.target.value)}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Estimated Time</label>
                        <input
                          type="text"
                          value={newZoneTime}
                          onChange={(e) => setNewZoneTime(e.target.value)}
                        />
                      </div>
                    </div>
                    <button type="submit" className="admin-btn-primary">
                      <Plus size={14} /> Add Delivery Zone
                    </button>
                  </form>
                </div>

                {/* PROMO DISCOUNT CODES */}
                <div className="admin-panel">
                  <div className="admin-panel-header">
                    <div>
                      <div className="eyebrow">DISCOUNT ENGINE</div>
                      <h3>Promo Codes ({coupons.length})</h3>
                    </div>
                  </div>

                  <div className="admin-mini-list" style={{ marginBottom: "20px" }}>
                    {coupons.map((c) => (
                      <div key={c.code} className="admin-mini-row">
                        <div className="admin-mini-info">
                          <strong>
                            {c.code} ({c.discountPercent}% OFF)
                          </strong>
                          <small>{c.description}</small>
                        </div>
                        <button
                          type="button"
                          className={`admin-status-toggle ${c.active ? "on" : "off"}`}
                          onClick={() => toggleCoupon(c.code)}
                        >
                          {c.active ? "Active" : "Disabled"}
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn danger"
                          onClick={() => deleteCoupon(c.code)}
                          title="Delete coupon"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newCouponCode.trim()) return;
                      addCoupon({
                        code: newCouponCode.trim().toUpperCase(),
                        discountPercent: Math.min(90, Math.max(1, Number(newCouponDiscount) || 5)),
                        description:
                          newCouponDesc.trim() || `${newCouponDiscount}% discount on farm order`,
                        active: true,
                      });
                      setNewCouponCode("");
                      setNewCouponDesc("");
                    }}
                    className="admin-subform"
                  >
                    <h4>Create New Promo Code</h4>
                    <div className="form-grid-2">
                      <div className="form-group">
                        <label>Promo Code *</label>
                        <input
                          type="text"
                          placeholder="e.g. SUNDAY20"
                          value={newCouponCode}
                          onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                          required
                        />
                      </div>
                      <div className="form-group">
                        <label>Discount (%) *</label>
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={newCouponDiscount}
                          onChange={(e) => setNewCouponDiscount(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label>Description</label>
                      <input
                        type="text"
                        placeholder="e.g. 20% off weekend family roast orders"
                        value={newCouponDesc}
                        onChange={(e) => setNewCouponDesc(e.target.value)}
                      />
                    </div>
                    <button type="submit" className="admin-btn-primary">
                      <Plus size={14} /> Save Promo Code
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 7: BANK DETAILS, SITE SETTINGS & INQUIRIES
             ========================================================= */}
          {activeTab === "settings" && (
            <div className="admin-section-stack">
              {/* CUSTOMER INQUIRIES INBOX */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">CUSTOMER MESSAGES</div>
                    <h3>Contact &amp; Wholesale Inquiries ({inquiries.length})</h3>
                    <p>Messages submitted via the Contact &amp; Wholesale page.</p>
                  </div>
                </div>

                <div className="admin-mini-list">
                  {inquiries.map((inq) => (
                    <div key={inq.id} className="admin-mini-row">
                      <div className="admin-mini-info">
                        <strong>
                          {inq.name} · {inq.phone} ({inq.inquiryType.toUpperCase()})
                        </strong>
                        <p style={{ margin: "4px 0", fontSize: "13px", color: "var(--ink)" }}>
                          “{inq.message}”
                        </p>
                        <small>{inq.email || "No email provided"}</small>
                      </div>
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          updateInquiryStatus(inq.id, e.target.value as any)
                        }
                        className="admin-status-select"
                      >
                        <option value="New">New</option>
                        <option value="Replied">Replied</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        className="admin-icon-btn danger"
                        onClick={() => deleteInquiry(inq.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                  {inquiries.length === 0 && (
                    <div className="empty-state">
                      <MessageSquare size={26} />
                      <h3>No customer inquiries</h3>
                    </div>
                  )}
                </div>
              </div>

              {/* BANK & PLATFORM SETTINGS */}
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">GLOBAL CONFIGURATION</div>
                    <h3>Bank Account, WhatsApp &amp; Store Settings</h3>
                    <p>
                      Updates Checkout Bank Transfer details, WhatsApp buttons, Footer contact info, and Free Shipping threshold.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    updateSiteSettings(settingsDraft);
                  }}
                  className="admin-form-grid"
                >
                  <div className="form-group">
                    <label>Bank Name</label>
                    <input
                      type="text"
                      value={settingsDraft.bankName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, bankName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Bank Account Number</label>
                    <input
                      type="text"
                      value={settingsDraft.accountNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, accountNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Bank Account Name</label>
                    <input
                      type="text"
                      value={settingsDraft.accountName}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, accountName: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Free Delivery Threshold (₦)</label>
                    <input
                      type="number"
                      value={settingsDraft.freeShippingThreshold}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          freeShippingThreshold: Math.max(0, Number(e.target.value)),
                        })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>WhatsApp Number (International Format)</label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone Display Text</label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappDisplay}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, whatsappDisplay: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Support Email</label>
                    <input
                      type="email"
                      value={settingsDraft.supportEmail}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, supportEmail: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group">
                    <label>Dispatch Schedule Hours</label>
                    <input
                      type="text"
                      value={settingsDraft.dispatchHours}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, dispatchHours: e.target.value })
                      }
                    />
                  </div>
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Farm Gate Address</label>
                    <input
                      type="text"
                      value={settingsDraft.farmLocation}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, farmLocation: e.target.value })
                      }
                    />
                  </div>

                  <div
                    style={{
                      gridColumn: "1 / -1",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      paddingTop: "8px",
                    }}
                  >
                    <button type="submit" className="admin-btn-primary">
                      <Check size={15} /> Save Global Settings
                    </button>

                    <button
                      type="button"
                      className="admin-btn-danger-outline"
                      onClick={resetPlatformToDefaults}
                    >
                      <RefreshCw size={14} /> Reset Entire Platform to Factory Defaults
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 8: DATABASE & REGISTERED USERS
             ========================================================= */}
          {activeTab === "database" && (
            <div className="admin-section-stack">
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">
                      <Database size={13} /> PERSISTENT SERVER DATABASE
                    </div>
                    <h2>Database Tables &amp; Record Counts</h2>
                    <p>
                      Real-time overview of all records stored in the Hacienda&apos;s Farm database.
                    </p>
                  </div>
                  <Link href="/signup" className="admin-btn-primary">
                    <Plus size={14} /> Register New Account
                  </Link>
                </div>

                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card">
                    <div className="admin-kpi-top">
                      <span>users table</span>
                      <Users size={15} color="var(--green)" />
                    </div>
                    <strong>{allUsers.length} rows</strong>
                    <small>
                      {allUsers.filter((u) => u.role === "admin").length} Admin ·{" "}
                      {allUsers.filter((u) => u.role === "user").length} Customer
                    </small>
                  </div>

                  <div className="admin-kpi-card">
                    <div className="admin-kpi-top">
                      <span>products table</span>
                      <Package size={15} color="var(--green)" />
                    </div>
                    <strong>{products.length} rows</strong>
                    <small>{inStockCount} in stock today</small>
                  </div>

                  <div className="admin-kpi-card">
                    <div className="admin-kpi-top">
                      <span>orders table</span>
                      <ShoppingBag size={15} color="var(--green)" />
                    </div>
                    <strong>{orders.length} rows</strong>
                    <small>Total value: {formatNaira(totalRevenue)}</small>
                  </div>

                  <div className="admin-kpi-card">
                    <div className="admin-kpi-top">
                      <span>banners &amp; promos</span>
                      <Megaphone size={15} color="var(--green)" />
                    </div>
                    <strong>{banners.length + coupons.length} rows</strong>
                    <small>
                      {banners.length} banners · {coupons.length} coupons
                    </small>
                  </div>
                </div>
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">
                      <Shield size={13} /> ADMINISTRATOR ACCESS CONTROL
                    </div>
                    <h3>Admin Accounts ({adminAccounts.length} / 2)</h3>
                    <p>
                      Strictly capped at 2 administrators. Customer accounts can never be promoted to admin — only an existing admin can create the second admin account here.
                    </p>
                  </div>
                </div>

                {adminAccounts.length < 2 ? (
                  <form
                    className="admin-form-grid"
                    onSubmit={async (e) => {
                      e.preventDefault();
                      setIsCreatingAdmin(true);
                      try {
                        const res = await createAdminAccount(newAdminForm);
                        if (res.ok) {
                          setNewAdminForm({ name: "", email: "", phone: "", password: "" });
                        }
                      } finally {
                        setIsCreatingAdmin(false);
                      }
                    }}
                  >
                    <div className="form-group">
                      <label htmlFor="new-adm-name">Admin Full Name *</label>
                      <input
                        id="new-adm-name"
                        type="text"
                        placeholder="e.g. Farm Operations Manager"
                        value={newAdminForm.name}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, name: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-adm-email">Admin Email *</label>
                      <input
                        id="new-adm-email"
                        type="email"
                        placeholder="manager@haciendasfarm.com"
                        value={newAdminForm.email}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, email: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-adm-phone">Phone Number</label>
                      <input
                        id="new-adm-phone"
                        type="tel"
                        placeholder="0916 242 3414"
                        value={newAdminForm.phone}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, phone: e.target.value })
                        }
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="new-adm-pass">Admin Password (min 8 chars) *</label>
                      <input
                        id="new-adm-pass"
                        type="password"
                        minLength={8}
                        placeholder="Strong password"
                        value={newAdminForm.password}
                        onChange={(e) =>
                          setNewAdminForm({ ...newAdminForm, password: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div style={{ gridColumn: "1 / -1" }}>
                      <button
                        type="submit"
                        className="admin-btn-primary"
                        disabled={isCreatingAdmin}
                      >
                        <Plus size={14} />{" "}
                        {isCreatingAdmin ? "Creating Admin..." : "Create Second Admin Account"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="admin-gate-notice" style={{ marginBottom: 0 }}>
                    <span>
                      <strong>2 / 2 Administrator slots filled.</strong> Remove an existing admin account below before creating a replacement.
                    </span>
                  </div>
                )}
              </div>

              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <div className="eyebrow">USER ACCOUNTS TABLE</div>
                    <h3>Registered Users &amp; Admins ({allUsers.length})</h3>
                    <p>
                      View all accounts stored in the database. Role elevation is locked for security.
                    </p>
                  </div>
                </div>

                <div className="admin-products-list">
                  {allUsers.map((u) => (
                    <div key={u.id} className="admin-product-row">
                      <div className="admin-product-main">
                        <div
                          style={{
                            width: "44px",
                            height: "44px",
                            borderRadius: "10px",
                            background: u.role === "admin" ? "var(--dark-green)" : "var(--pale-green)",
                            color: u.role === "admin" ? "#ffffff" : "var(--dark-green)",
                            display: "grid",
                            placeItems: "center",
                            fontWeight: 800,
                            fontSize: "14px",
                            flexShrink: 0,
                          }}
                        >
                          {u.name.slice(0, 2).toUpperCase()}
                        </div>

                        <div className="admin-product-meta">
                          <div className="admin-product-topline">
                            <span className="admin-cat-tag">
                              {u.role === "admin" ? "ADMIN" : "CUSTOMER"}
                            </span>
                            <span className="admin-weight-tag">ID: {u.id}</span>
                          </div>
                          <h4>{u.name}</h4>
                          <p>
                            {u.email} {u.phone ? `· ${u.phone}` : ""}{" "}
                            {u.cityLga ? `· ${u.address}, ${u.cityLga}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="admin-product-controls">
                        <span className="admin-order-pill">
                          {u.role === "admin" ? "Administrator" : "Customer"}
                        </span>

                        {u.id !== user?.id && (
                          <button
                            type="button"
                            className="admin-icon-btn danger"
                            onClick={() => deleteUserRecord(u.id)}
                            title="Delete user from database"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* =========================================================
            MODAL 1: ADD / EDIT PRODUCT
           ========================================================= */}
        <AnimatePresence>
          {isProductModalOpen && (
            <motion.div
              className="admin-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsProductModalOpen(false)}
            >
              <motion.div
                className="admin-modal-card"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: ADMIN_EASE }}
                onClick={(e) => e.stopPropagation()}
              >
            <div className="admin-modal-header">
              <div>
                <div className="eyebrow">
                  <Sparkles size={12} /> {editingProductId ? "UPDATE PRODUCT" : "NEW CATALOG ITEM"}
                </div>
                <h3>{editingProductId ? "Edit Poultry Product" : "Add New Poultry Product"}</h3>
              </div>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setIsProductModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="admin-modal-body">
              <div className="admin-form-grid">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. Whole Dressed Turkey — Heavy"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => {
                      const slug = e.target.value as ProductCategory;
                      const found = categories.find((c) => c.slug === slug);
                      setProductForm({
                        ...productForm,
                        category: slug,
                        categoryLabel: found ? found.name : slug,
                      });
                    }}
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Selling Price (₦) *</label>
                  <input
                    type="number"
                    min={100}
                    value={productForm.price}
                    onChange={(e) =>
                      setProductForm({ ...productForm, price: Number(e.target.value) })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Compare / Original Price (₦, Optional)</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.originalPrice}
                    onChange={(e) =>
                      setProductForm({ ...productForm, originalPrice: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Price Unit Note</label>
                  <input
                    type="text"
                    placeholder="e.g. per bird / per 2kg box / crate of 30"
                    value={productForm.priceNote}
                    onChange={(e) => setProductForm({ ...productForm, priceNote: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Weight Specification</label>
                  <input
                    type="text"
                    placeholder="e.g. 1.8kg – 2.1kg dressed"
                    value={productForm.weight}
                    onChange={(e) => setProductForm({ ...productForm, weight: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Highlight Badge (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Bestseller, Daily Batch, Roast Grade"
                    value={productForm.badge}
                    onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Card Background Tone</label>
                  <select
                    value={productForm.tone}
                    onChange={(e) => setProductForm({ ...productForm, tone: e.target.value })}
                  >
                    {TONE_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* DRAG & DROP IMAGE UPLOADER */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <AdminImageDropzone
                    label="Product Photo"
                    value={productForm.image}
                    onChange={(url) => setProductForm((prev) => ({ ...prev, image: url }))}
                    presets={PRESET_IMAGES}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label>Short Card Description *</label>
                  <input
                    type="text"
                    placeholder="Concise 1-sentence description shown on product cards..."
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm({ ...productForm, description: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label>Full Product Story / Details</label>
                  <textarea
                    rows={2}
                    placeholder="Detailed description shown on the Product Detail page..."
                    value={productForm.longDescription}
                    onChange={(e) =>
                      setProductForm({ ...productForm, longDescription: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Available Stock Count</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stockCount}
                    onChange={(e) =>
                      setProductForm({ ...productForm, stockCount: Number(e.target.value) })
                    }
                  />
                </div>

                <div className="form-group" style={{ display: "flex", gap: "10px", alignItems: "flex-end", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className={`admin-toggle-chip ${productForm.inStock ? "is-on" : ""}`}
                    onClick={() =>
                      setProductForm({ ...productForm, inStock: !productForm.inStock })
                    }
                  >
                    <Check size={13} />
                    <span>In Stock Today</span>
                  </button>

                  <button
                    type="button"
                    className={`admin-toggle-chip ${productForm.enableCustomCuts ? "is-on" : ""}`}
                    onClick={() =>
                      setProductForm({
                        ...productForm,
                        enableCustomCuts: !productForm.enableCustomCuts,
                      })
                    }
                  >
                    <Check size={13} />
                    <span>Free Butcher Cuts</span>
                  </button>
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setIsProductModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Check size={15} /> {editingProductId ? "Save Product Changes" : "Publish Product"}
                </button>
              </div>
            </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* =========================================================
            MODAL 2: ADD / EDIT PROMO BANNER
           ========================================================= */}
        <AnimatePresence>
          {isBannerModalOpen && (
            <motion.div
              className="admin-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setIsBannerModalOpen(false)}
            >
              <motion.div
                className="admin-modal-card"
                initial={{ opacity: 0, scale: 0.96, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 8 }}
                transition={{ duration: 0.22, ease: ADMIN_EASE }}
                onClick={(e) => e.stopPropagation()}
              >
            <div className="admin-modal-header">
              <div>
                <div className="eyebrow">
                  <Megaphone size={12} /> {editingBannerId ? "EDIT BANNER" : "NEW STOREFRONT BANNER"}
                </div>
                <h3>{editingBannerId ? "Update Promotional Banner" : "Create Promotional Banner"}</h3>
              </div>
              <button
                type="button"
                className="admin-icon-btn"
                onClick={() => setIsBannerModalOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="admin-modal-body">
              <div className="admin-form-grid">
                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label>Banner Headline *</label>
                  <input
                    type="text"
                    placeholder="e.g. Weekend Family Roast — Save 10% on Whole Dressed Birds"
                    value={bannerForm.title}
                    onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                  <label>Banner Subtitle / Offer Details *</label>
                  <textarea
                    rows={2}
                    placeholder="Describe the offer, dispatch timing, or wholesale perk..."
                    value={bannerForm.subtitle}
                    onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Eyebrow Badge</label>
                  <input
                    type="text"
                    placeholder="e.g. FARM HARVEST OFFER"
                    value={bannerForm.badge}
                    onChange={(e) => setBannerForm({ ...bannerForm, badge: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Promo Code Chip (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. FARM10 (leave blank for none)"
                    value={bannerForm.promoCode}
                    onChange={(e) =>
                      setBannerForm({ ...bannerForm, promoCode: e.target.value.toUpperCase() })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Button Text</label>
                  <input
                    type="text"
                    placeholder="e.g. Shop Harvest Deals"
                    value={bannerForm.ctaText}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Button Destination Link</label>
                  <input
                    type="text"
                    placeholder="/shop or /shop?category=bulk"
                    value={bannerForm.ctaLink}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Where to Display Banner</label>
                  <select
                    value={bannerForm.placement}
                    onChange={(e) =>
                      setBannerForm({ ...bannerForm, placement: e.target.value as any })
                    }
                  >
                    <option value="both">Both Homepage &amp; Shop Page</option>
                    <option value="home">Homepage Only</option>
                    <option value="shop">Shop Page Only</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Clean Farm Color Theme (Solid, No Gradients)</label>
                  <select
                    value={bannerForm.theme}
                    onChange={(e) =>
                      setBannerForm({ ...bannerForm, theme: e.target.value as any })
                    }
                  >
                    <option value="forest">Deep Forest Green (#132a17)</option>
                    <option value="sage">Fresh Sage Leaf (#e3ede0)</option>
                    <option value="sand">Warm Harvest Sand (#f7f0df)</option>
                    <option value="cream">Crisp Ivory Cream (#f5f1e6)</option>
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <AdminImageDropzone
                    label="Banner Photo"
                    value={bannerForm.image}
                    onChange={(url) => setBannerForm((prev) => ({ ...prev, image: url }))}
                    presets={PRESET_IMAGES}
                  />
                </div>
              </div>

              <div className="admin-modal-footer">
                <button
                  type="button"
                  className="admin-btn-ghost"
                  onClick={() => setIsBannerModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  <Check size={15} /> {editingBannerId ? "Update Banner" : "Publish Banner"}
                </button>
              </div>
            </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
