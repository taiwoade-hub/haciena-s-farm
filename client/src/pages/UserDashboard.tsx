import {
  ArrowRight,
  Check,
  Copy,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Tag,
  User as UserIcon,
} from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useStore } from "../contexts/StoreContext";
import { formatNaira } from "../data/products";
import { toast } from "sonner";

export default function UserDashboard() {
  const [, navigate] = useLocation();
  const { user, updateProfile, logout } = useAuth();
  const { orders, products, coupons, siteSettings, refreshStore, isSyncing } = useStore();
  const { savedIds, toggleSaved, addToCart, applyCoupon } = useCart();

  const [activeTab, setActiveTab] = useState<"saved" | "promos" | "profile">("saved");

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    cityLga: user?.cityLga || "",
    state: user?.state || "Lagos State",
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || "",
        cityLga: user.cityLga || "",
        state: user.state || "Lagos State",
      });
    }
  }, [user]);

  // Orders from GET /api/store are already securely scoped to the logged-in customer
  const userOrders = useMemo(() => {
    if (!user) return [];
    return orders;
  }, [orders, user]);

  const savedProducts = useMemo(
    () => products.filter((p) => savedIds.includes(p.id)),
    [products, savedIds]
  );

  const activeCoupons = useMemo(() => coupons.filter((c) => c.active), [coupons]);

  if (!user || user.role !== "user") {
    return (
      <div className="site-shell">
        <Navbar />
        <main className="page-width" style={{ padding: "72px 0" }}>
          <div className="empty-state">
            <UserIcon size={28} />
            <h3>Sign in to your Hacienda&apos;s Farm account</h3>
            <p>View your live order status, saved cuts, and delivery address book.</p>
            <div style={{ marginTop: "18px" }}>
              <Link href="/login" className="primary-button">
                Sign In / Create Account <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile(profileForm);
  };

  const handleSignOut = async () => {
    await logout();
    navigate("/");
  };

  const getStepProgress = (status: string) => {
    if (status === "Delivered") return 4;
    if (status === "Out for Delivery") return 3;
    if (status === "Butcher Prep" || status === "Payment Confirmed") return 2;
    return 1;
  };

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-header">
          <div className="page-width user-dash-header">
            <div>
              <span className="eyebrow">MY ACCOUNT</span>
              <h1>Welcome, {user.name}</h1>
              <p>
                {user.email}
                {user.phone ? ` · ${user.phone}` : ""}
              </p>
            </div>

            <div className="user-dash-header-actions">
              <button
                type="button"
                className="admin-btn-ghost"
                onClick={() => {
                  refreshStore();
                  toast.success("Orders & catalog synced");
                }}
                disabled={isSyncing}
              >
                <RefreshCw size={14} className={isSyncing ? "spin-icon" : ""} /> Sync
              </button>
              <Link href="/shop" className="admin-btn-primary">
                <ShoppingBag size={14} /> Shop
              </Link>
              <button type="button" className="admin-btn-danger-outline" onClick={handleSignOut}>
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="page-width user-dash-workspace">
          <aside className="admin-sidebar">
            <Link href="/orders" className="admin-nav-item">
              <Package size={16} />
              <span>My Orders</span>
              <b className="admin-nav-count">{userOrders.length}</b>
            </Link>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "saved" ? "active" : ""}`}
              onClick={() => setActiveTab("saved")}
            >
              <Heart size={16} />
              <span>Saved Items</span>
              <b className="admin-nav-count">{savedProducts.length}</b>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "promos" ? "active" : ""}`}
              onClick={() => setActiveTab("promos")}
            >
              <Tag size={16} />
              <span>Promo Codes</span>
              <b className="admin-nav-count">{activeCoupons.length}</b>
            </button>

            <button
              type="button"
              className={`admin-nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <MapPin size={16} />
              <span>Delivery Profile</span>
            </button>
          </aside>

          <div className="admin-main">
            <div className="admin-kpi-grid admin-kpi-grid-3">
              <Link href="/orders" className="admin-kpi-card">
                <div className="admin-kpi-top">
                  <span>My Orders</span>
                  <Package size={15} color="var(--green)" />
                </div>
                <strong>{userOrders.length}</strong>
                <small>Open dedicated orders page →</small>
              </Link>

              <div className="admin-kpi-card" onClick={() => setActiveTab("saved")}>
                <div className="admin-kpi-top">
                  <span>Saved</span>
                  <Heart size={15} color="var(--green)" />
                </div>
                <strong>{savedProducts.length}</strong>
                <small>Quick reorder list</small>
              </div>

              <div className="admin-kpi-card" onClick={() => setActiveTab("promos")}>
                <div className="admin-kpi-top">
                  <span>Active Promos</span>
                  <Tag size={15} color="var(--green)" />
                </div>
                <strong>{activeCoupons.length}</strong>
                <small>Free delivery &ge; {formatNaira(siteSettings.freeShippingThreshold)}</small>
              </div>
            </div>

            {activeTab === "saved" && (
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h2>Saved Items ({savedProducts.length})</h2>
                    <p>Tap Add anytime for fast reordering.</p>
                  </div>
                </div>

                {savedProducts.length === 0 ? (
                  <div className="empty-state">
                    <Heart size={26} />
                    <h3>No saved items yet</h3>
                    <p>Tap the heart icon on any product in the shop to save it here.</p>
                    <Link href="/shop" className="primary-button" style={{ marginTop: "14px" }}>
                      Browse Shop <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : (
                  <div className="admin-products-list">
                    {savedProducts.map((product) => (
                      <div key={product.id} className="admin-product-row">
                        <div className="admin-product-main">
                          <img src={product.image} alt={product.name} className="admin-product-thumb" />
                          <div className="admin-product-meta">
                            <span className="admin-cat-tag">{product.categoryLabel}</span>
                            <h4>{product.name}</h4>
                            <p>
                              {formatNaira(product.price)} ({product.priceNote}) · {product.weight}
                            </p>
                          </div>
                        </div>
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="admin-btn-primary"
                            onClick={() => addToCart(product)}
                            disabled={!product.inStock}
                          >
                            <Plus size={14} /> Add
                          </button>
                          <button
                            type="button"
                            className="admin-btn-ghost"
                            onClick={() => toggleSaved(product)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "promos" && (
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h2>Promo Codes ({activeCoupons.length})</h2>
                    <p>Apply a discount directly to your basket.</p>
                  </div>
                </div>

                <div className="admin-quick-cards">
                  {activeCoupons.map((c) => (
                    <div key={c.code} className="admin-quick-card">
                      <div className="promo-card-top">
                        <span className="admin-cat-tag">{c.code}</span>
                        <strong>{c.discountPercent}% OFF</strong>
                      </div>
                      <h3>{c.description}</h3>
                      <p>Valid on organic chicken, cuts, and fresh farm eggs.</p>
                      <div className="admin-quick-actions">
                        <button
                          type="button"
                          className="admin-btn-primary"
                          onClick={() => {
                            applyCoupon(c.code);
                            navigate("/cart");
                          }}
                        >
                          <Check size={14} /> Apply
                        </button>
                        <button
                          type="button"
                          className="admin-btn-ghost"
                          onClick={() => {
                            navigator.clipboard.writeText(c.code);
                            toast.success(`Copied ${c.code}`);
                          }}
                        >
                          <Copy size={13} /> Copy
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="admin-panel">
                <div className="admin-panel-header">
                  <div>
                    <h2>Delivery Profile</h2>
                    <p>Used to pre-fill your checkout details automatically.</p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile} className="admin-form-grid">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone / WhatsApp *</label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      required
                    />
                  </div>

                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Street Delivery Address</label>
                    <input
                      type="text"
                      placeholder="Street address"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>Area / LGA</label>
                    <input
                      type="text"
                      placeholder="e.g. Obadore / Alimosho"
                      value={profileForm.cityLga}
                      onChange={(e) => setProfileForm({ ...profileForm, cityLga: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label>State</label>
                    <select
                      value={profileForm.state}
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                    >
                      <option value="Lagos State">Lagos State</option>
                      <option value="Ogun State">Ogun State</option>
                    </select>
                  </div>

                  <div style={{ gridColumn: "1 / -1" }}>
                    <button type="submit" className="admin-btn-primary">
                      <Check size={14} /> Save Profile
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
