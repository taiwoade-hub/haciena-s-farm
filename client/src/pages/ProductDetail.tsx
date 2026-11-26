import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useRoute } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import ProductCard from "../components/shop/ProductCard";
import { useCart } from "../contexts/CartContext";
import { useStore } from "../contexts/StoreContext";
import { CutOption, formatNaira, toWhatsAppUrl } from "../data/products";

export default function ProductDetail() {
  const [, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
  const { addToCart, isSaved, toggleSaved } = useCart();
  const { products, siteSettings } = useStore();

  const product = products.find((p) => p.id === params?.id);

  const [activeImage, setActiveImage] = useState(product?.image || "/images/farm-flock.jpg");
  const [selectedCut, setSelectedCut] = useState<CutOption | null>(
    product?.cutOptions && product.cutOptions.length > 0 ? product.cutOptions[0] : null
  );
  const [quantity, setQuantity] = useState(1);
  const [specialNote, setSpecialNote] = useState("");
  const [activeTab, setActiveTab] = useState<"specs" | "highlights" | "storage">("specs");

  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      setSelectedCut(
        product.cutOptions && product.cutOptions.length > 0 ? product.cutOptions[0] : null
      );
      setQuantity(1);
      setSpecialNote("");
      setActiveTab("specs");
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="site-shell">
        <Navbar />
        <main className="page-width" style={{ padding: "80px 0" }}>
          <div className="empty-state">
            <h3>Product Not Found</h3>
            <p>This item doesn&apos;t exist or is no longer listed.</p>
            <Link href="/shop" className="primary-button" style={{ marginTop: "18px" }}>
              Back to Shop <ArrowRight size={15} />
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const saved = isSaved(product.id);
  const extraCutPrice = selectedCut?.extraPrice || 0;
  const unitPrice = product.price + extraCutPrice;
  const itemTotal = unitPrice * quantity;

  const handleAddToCart = () => {
    if (!product.inStock) return;
    addToCart(product, {
      cutOption: selectedCut,
      quantity,
      specialNote,
    });
  };

  const handleBuyNow = () => {
    if (!product.inStock) return;
    addToCart(product, {
      cutOption: selectedCut,
      quantity,
      specialNote,
    });
    navigate("/checkout");
  };

  const waOrderText = `Hello Hacienda's Farm! I'd like to order ${quantity}x ${product.name}${
    selectedCut ? ` (${selectedCut.label})` : ""
  }${specialNote.trim() ? ` — Note: ${specialNote.trim()}` : ""}. Total: ${formatNaira(itemTotal)}.`;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.category === "whole"))
    .slice(0, 3);

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-width detail-page-wrap">
          <div className="breadcrumb-row">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/shop">Shop</Link>
            <span>/</span>
            <Link href={`/shop?category=${product.category}`}>{product.categoryLabel}</Link>
            <span>/</span>
            <span>{product.name}</span>
          </div>

          <Link href="/shop" className="back-shop-link detail-back-link">
            <ArrowLeft size={15} /> Back to Shop
          </Link>

          <div className="product-detail-grid">
            {/* GALLERY */}
            <div className="gallery-wrap">
              <div className="main-preview-frame">
                <img src={activeImage} alt={product.name} />
                {product.badge && <span className="product-badge">{product.badge}</span>}
                <button
                  type="button"
                  className={`heart-button ${saved ? "is-saved" : ""}`}
                  aria-label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                  onClick={() => toggleSaved(product)}
                >
                  <Heart size={16} fill={saved ? "currentColor" : "none"} />
                </button>
              </div>

              {product.gallery && product.gallery.length > 1 && (
                <div className="thumbnail-strip">
                  {product.gallery.map((img, idx) => (
                    <button
                      type="button"
                      key={idx}
                      className={`thumbnail-btn ${activeImage === img ? "active" : ""}`}
                      onClick={() => setActiveImage(img)}
                      aria-label={`View photo ${idx + 1}`}
                    >
                      <img src={img} alt={`${product.name} view ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}

              <div className="guarantee-badges-grid">
                <div className="guarantee-item">
                  <ShieldCheck size={17} />
                  <div>
                    <strong>100% Organic</strong>
                    <small>No hormones or additives</small>
                  </div>
                </div>
                <div className="guarantee-item">
                  <Truck size={17} />
                  <div>
                    <strong>Chilled Delivery</strong>
                    <small>Fresh from Obadore, Lagos</small>
                  </div>
                </div>
              </div>
            </div>

            {/* PRODUCT INFO */}
            <div className="product-info-panel">
              <div className="detail-meta-row">
                <span className={`availability ${product.inStock ? "" : "out"}`}>
                  <span />
                  {product.inStock
                    ? `In Stock (${product.stockCount} available)`
                    : "Currently Sold Out"}
                </span>
                <span className="detail-meta-sep">·</span>
                <span className="detail-rating">
                  <Star size={13} fill="currentColor" /> {product.rating} ({product.reviewCount})
                </span>
              </div>

              <h1>{product.name}</h1>
              <p className="detail-description">{product.longDescription}</p>

              <div className="pricing-block">
                <span className="current-price">{formatNaira(unitPrice)}</span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="original-price">{formatNaira(product.originalPrice)}</span>
                )}
                <span className="price-note">
                  {product.priceNote} · {product.weight}
                </span>
              </div>

              {product.cutOptions && product.cutOptions.length > 0 && (
                <div className="cut-selection-box">
                  <h4>
                    <span>Custom Butcher Cut</span>
                    <small>Free standard cuts</small>
                  </h4>
                  <div className="cut-options-grid">
                    {product.cutOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`cut-option-btn ${selectedCut?.id === opt.id ? "selected" : ""}`}
                        onClick={() => setSelectedCut(opt)}
                      >
                        <div>
                          <strong>{opt.label}</strong>
                          <small>{opt.description}</small>
                        </div>
                        {opt.extraPrice ? (
                          <span className="cut-option-price">+{formatNaira(opt.extraPrice)}</span>
                        ) : (
                          <span className="cut-free-label">Free</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="form-group" style={{ marginTop: "16px" }}>
                <label htmlFor="butcher-note">Kitchen Note (Optional)</label>
                <input
                  id="butcher-note"
                  type="text"
                  value={specialNote}
                  onChange={(e) => setSpecialNote(e.target.value)}
                  placeholder="e.g., Pack gizzard and liver separately"
                />
              </div>

              <div className="quantity-add-row">
                <div className="large-stepper">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    disabled={!product.inStock}
                  >
                    <Minus size={15} />
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Increase quantity"
                    disabled={!product.inStock}
                  >
                    <Plus size={15} />
                  </button>
                </div>

                <button
                  type="button"
                  className="primary-button detail-add-btn"
                  onClick={handleAddToCart}
                  disabled={!product.inStock}
                >
                  <ShoppingBag size={16} />
                  {product.inStock
                    ? `Add to Basket · ${formatNaira(itemTotal)}`
                    : "Sold Out"}
                </button>

                {product.inStock && (
                  <button
                    type="button"
                    className="outline-button detail-buy-btn"
                    onClick={handleBuyNow}
                  >
                    Buy Now
                  </button>
                )}
              </div>

              <a
                href={toWhatsAppUrl(siteSettings.whatsappNumber, waOrderText)}
                target="_blank"
                rel="noreferrer"
                className="outline-button full-width detail-wa-btn"
              >
                <MessageCircle size={15} /> Order Directly on WhatsApp ({siteSettings.whatsappDisplay})
              </a>

              <div className="dispatch-note">
                <Clock size={15} />
                <span>
                  Order before <strong>11:00 AM</strong> for same-day delivery in Lagos, or pick up
                  at {siteSettings.farmLocation}.
                </span>
              </div>

              <div>
                <div className="specs-tabs-bar" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "specs"}
                    className={`specs-tab-btn ${activeTab === "specs" ? "active" : ""}`}
                    onClick={() => setActiveTab("specs")}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "highlights"}
                    className={`specs-tab-btn ${activeTab === "highlights" ? "active" : ""}`}
                    onClick={() => setActiveTab("highlights")}
                  >
                    Highlights
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === "storage"}
                    className={`specs-tab-btn ${activeTab === "storage" ? "active" : ""}`}
                    onClick={() => setActiveTab("storage")}
                  >
                    Storage
                  </button>
                </div>

                <div className="specs-tab-body">
                  {activeTab === "specs" && (
                    <table className="specs-table">
                      <tbody>
                        <tr>
                          <td>Farm Origin</td>
                          <td>{product.specifications.origin}</td>
                        </tr>
                        <tr>
                          <td>Feed</td>
                          <td>{product.specifications.feedType}</td>
                        </tr>
                        <tr>
                          <td>Preparation</td>
                          <td>{product.specifications.dressingStyle}</td>
                        </tr>
                        <tr>
                          <td>Shelf Life</td>
                          <td>{product.specifications.shelfLife}</td>
                        </tr>
                        <tr>
                          <td>Packaging</td>
                          <td>{product.specifications.packaging}</td>
                        </tr>
                      </tbody>
                    </table>
                  )}

                  {activeTab === "highlights" && (
                    <ul className="highlights-list">
                      {product.highlights.map((h, i) => (
                        <li key={i}>
                          <Check size={15} />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {activeTab === "storage" && (
                    <p className="storage-copy">
                      Refrigerate at 0°C–4°C if cooking within 48 hours of delivery. For longer
                      storage, keep sealed in the freezer at -18°C and thaw slowly in the fridge
                      overnight for tender meat.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {relatedProducts.length > 0 && (
            <section className="related-section">
              <div className="section-heading-row">
                <div>
                  <span className="eyebrow">MORE FROM THE FARM</span>
                  <h2>You may also like</h2>
                </div>
                <Link href="/shop" className="text-link">
                  View all <ArrowRight size={15} />
                </Link>
              </div>

              <div className="product-grid">
                {relatedProducts.map((rel) => (
                  <ProductCard key={rel.id} product={rel} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
