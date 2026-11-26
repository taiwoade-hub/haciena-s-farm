import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useCart } from "../contexts/CartContext";
import { useStore } from "../contexts/StoreContext";
import { formatNaira } from "../data/products";
import { useIsMobileViewport } from "../hooks/useMobile";

export default function CartPage() {
  const [, navigate] = useLocation();
  const isMobileViewport = useIsMobileViewport();
  const { deliveryZones, coupons, siteSettings } = useStore();
  const {
    cart,
    cartCount,
    subtotal,
    deliveryZone,
    setDeliveryZoneId,
    deliveryFee,
    isFreeShipping,
    remainingForFreeShipping,
    freeShippingProgress,
    appliedCoupon,
    discountAmount,
    total,
    updateQuantity,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError("");
    const res = applyCoupon(couponInput);
    if (!res.success) {
      setCouponError(res.message);
    } else {
      setCouponInput("");
    }
  };

  const handleQuickCoupon = (code: string) => {
    setCouponError("");
    applyCoupon(code);
    setCouponInput("");
  };

  const handleMobileBack = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate("/shop");
    }
  };

  if (isMobileViewport) {
    const activeCoupons = coupons.filter((c) => c.active);

    return (
      <div className="mobile-basket-page">
        <header className="mobile-basket-topbar">
          <button
            type="button"
            className="mobile-basket-back"
            onClick={handleMobileBack}
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="mobile-basket-title">
            <h1>Basket</h1>
            {cartCount > 0 && <span className="mobile-basket-count">{cartCount}</span>}
          </div>

          {cart.length > 0 ? (
            <button type="button" className="mobile-basket-clear" onClick={clearCart}>
              Clear
            </button>
          ) : (
            <span className="mobile-basket-spacer" aria-hidden="true" />
          )}
        </header>

        {cart.length === 0 ? (
          <main className="mobile-basket-empty">
            <span className="mobile-basket-empty-icon">
              <ShoppingBag size={24} />
            </span>
            <h2>Your basket is empty</h2>
            <p>Add fresh organic chicken, custom cuts, or farm eggs to get started.</p>
            <Link href="/shop" className="primary-button mobile-basket-empty-cta">
              Browse Shop <ArrowRight size={15} />
            </Link>
          </main>
        ) : (
          <>
            <main className="mobile-basket-body">
              {/* Free delivery progress */}
              <div className="mobile-basket-shipping">
                <div className="mobile-basket-shipping-row">
                  <span className="mobile-basket-shipping-label">
                    <Truck size={14} />
                    {isFreeShipping
                      ? "Free Lagos delivery unlocked"
                      : `Add ${formatNaira(remainingForFreeShipping)} for free delivery`}
                  </span>
                  <strong>{Math.round(freeShippingProgress)}%</strong>
                </div>
                <div className="free-shipping-track">
                  <div
                    className="free-shipping-fill"
                    style={{ width: `${freeShippingProgress}%` }}
                  />
                </div>
              </div>

              {/* Clean item list */}
              <section className="mobile-basket-items" aria-label="Basket items">
                {cart.map((item) => (
                  <article key={item.cartItemId} className="mobile-basket-card">
                    <Link href={`/product/${item.product.id}`} className="mobile-basket-thumb">
                      <img src={item.product.image} alt={item.product.name} />
                    </Link>

                    <div className="mobile-basket-item-body">
                      <div className="mobile-basket-item-head">
                        <Link href={`/product/${item.product.id}`} className="mobile-basket-item-name">
                          {item.product.name}
                        </Link>
                        <button
                          type="button"
                          className="mobile-basket-remove"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.product.name}`}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="mobile-basket-item-sub">
                        {formatNaira(item.unitPrice)} · {item.product.weight}
                      </div>

                      {(item.selectedCut || item.specialNote) && (
                        <div className="mobile-basket-tags">
                          {item.selectedCut && (
                            <span className="cut-pill-tag">{item.selectedCut.label}</span>
                          )}
                          {item.specialNote && (
                            <span className="note-pill-tag">&ldquo;{item.specialNote}&rdquo;</span>
                          )}
                        </div>
                      )}

                      <div className="mobile-basket-item-foot">
                        <strong className="mobile-basket-line-price">
                          {formatNaira(item.unitPrice * item.quantity)}
                        </strong>

                        <div className="mobile-basket-stepper">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, -1)}
                            aria-label={`Decrease ${item.product.name} quantity`}
                          >
                            <Minus size={13} />
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, 1)}
                            aria-label={`Increase ${item.product.name} quantity`}
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </section>

              {/* Delivery area & Promo */}
              <section className="mobile-basket-section">
                <div className="mobile-basket-field">
                  <label htmlFor="mobile-cart-zone">Delivery Area</label>
                  <div className="select-wrapper">
                    <select
                      id="mobile-cart-zone"
                      value={deliveryZone.id}
                      onChange={(e) => setDeliveryZoneId(e.target.value)}
                      aria-label="Delivery Area"
                    >
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} — {z.price === 0 ? "Free" : formatNaira(z.price)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} />
                  </div>
                  <small className="zone-eta">Dispatch: {deliveryZone.time}</small>
                </div>

                <div className="mobile-basket-divider" />

                <div className="mobile-basket-field">
                  <label>Promo Code</label>
                  {appliedCoupon ? (
                    <div className="applied-coupon-pill">
                      <span>
                        <Tag size={13} /> {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)
                      </span>
                      <button type="button" onClick={removeCoupon} aria-label="Remove promo code">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <form onSubmit={handleApplyCoupon} className="coupon-box">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Enter code (e.g. FARM10)"
                        />
                        <button type="submit">Apply</button>
                      </form>
                      {activeCoupons.length > 0 && (
                        <div className="promo-hints">
                          {activeCoupons.slice(0, 3).map((c) => (
                            <button
                              key={c.code}
                              type="button"
                              onClick={() => handleQuickCoupon(c.code)}
                            >
                              {c.code} ({c.discountPercent}%)
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                  {couponError && <div className="coupon-error-msg">{couponError}</div>}
                </div>
              </section>

              {/* Price summary */}
              <section className="mobile-basket-section">
                <div className="mobile-basket-summary-row">
                  <span>Subtotal ({cartCount} {cartCount === 1 ? "item" : "items"})</span>
                  <strong>{formatNaira(subtotal)}</strong>
                </div>

                <div className="mobile-basket-summary-row">
                  <span>Delivery</span>
                  <strong>
                    {isFreeShipping && deliveryZone.price > 0 ? (
                      <span>
                        <s className="summary-strike">{formatNaira(deliveryZone.price)}</s>
                        <span style={{ color: "var(--green)" }}>FREE</span>
                      </span>
                    ) : deliveryFee === 0 ? (
                      "Free Pickup"
                    ) : (
                      formatNaira(deliveryFee)
                    )}
                  </strong>
                </div>

                {appliedCoupon && (
                  <div className="mobile-basket-summary-row" style={{ color: "var(--green)" }}>
                    <span>Discount ({appliedCoupon.code})</span>
                    <strong style={{ color: "var(--green)" }}>-{formatNaira(discountAmount)}</strong>
                  </div>
                )}

                <div className="mobile-basket-divider" />

                <div className="mobile-basket-summary-total">
                  <span>Total</span>
                  <strong>{formatNaira(total)}</strong>
                </div>
              </section>
            </main>

            {/* Sticky bottom checkout bar cleanly above mobile bottom dock */}
            <div className="mobile-basket-checkout-bar">
              <div className="mobile-basket-checkout-total">
                <span>Total</span>
                <strong>{formatNaira(total)}</strong>
              </div>
              <button
                type="button"
                className="primary-button mobile-basket-checkout-btn"
                onClick={() => navigate("/checkout")}
              >
                Checkout <ArrowRight size={15} />
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-header">
          <div className="page-width">
            <div className="breadcrumb-row">
              <Link href="/">Home</Link>
              <span>/</span>
              <Link href="/shop">Shop</Link>
              <span>/</span>
              <span>Basket</span>
            </div>
            <h1>Your Order Basket</h1>
            <p>Review your organic chicken selection and cuts before checkout.</p>
          </div>
        </div>

        <div className="page-width">
          {cart.length === 0 ? (
            <div className="empty-state" style={{ marginBottom: "72px", marginTop: 0 }}>
              <span className="cart-empty-icon">
                <ShoppingBag size={22} />
              </span>
              <h3>Your basket is empty</h3>
              <p>Add fresh organic chicken, cuts, or farm eggs to begin.</p>
              <Link href="/shop" className="primary-button" style={{ marginTop: "18px" }}>
                Browse Shop <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="cart-page-layout">
              <div className="cart-main-col">
                <div className="free-shipping-banner">
                  <div className="free-shipping-header">
                    <span>
                      <Truck size={15} /> Free Delivery Progress
                    </span>
                    <span>
                      {isFreeShipping
                        ? "Free delivery unlocked!"
                        : `Add ${formatNaira(remainingForFreeShipping)} more for free delivery`}
                    </span>
                  </div>
                  <div className="free-shipping-track">
                    <div
                      className="free-shipping-fill"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>

                <div className="cart-items-panel">
                  <div className="cart-panel-header">
                    <h3>Items ({cartCount})</h3>
                    <button type="button" className="clear-cart-btn" onClick={clearCart}>
                      Clear basket
                    </button>
                  </div>

                  <div className="cart-items-list">
                    {cart.map((item) => (
                      <div key={item.cartItemId} className="cart-item-row">
                        <Link href={`/product/${item.product.id}`} className="cart-item-thumb">
                          <img src={item.product.image} alt={item.product.name} />
                        </Link>

                        <div className="cart-item-info">
                          <div className="cart-item-top">
                            <div>
                              <Link href={`/product/${item.product.id}`}>
                                <strong className="cart-item-title">{item.product.name}</strong>
                              </Link>
                              <span className="cart-item-sub">
                                {formatNaira(item.unitPrice)} · {item.product.weight}
                              </span>
                            </div>
                            <strong className="cart-item-total">
                              {formatNaira(item.unitPrice * item.quantity)}
                            </strong>
                          </div>

                          {(item.selectedCut || item.specialNote) && (
                            <div className="cart-item-meta">
                              {item.selectedCut && (
                                <span className="cut-pill-tag">Cut: {item.selectedCut.label}</span>
                              )}
                              {item.specialNote && (
                                <span className="note-pill-tag">&ldquo;{item.specialNote}&rdquo;</span>
                              )}
                            </div>
                          )}

                          <div className="cart-item-actions">
                            <div className="quantity-control">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartItemId, -1)}
                                aria-label="Decrease quantity"
                              >
                                <Minus size={13} />
                              </button>
                              <span>{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.cartItemId, 1)}
                                aria-label="Increase quantity"
                              >
                                <Plus size={13} />
                              </button>
                            </div>

                            <button
                              type="button"
                              className="remove-item-btn"
                              onClick={() => removeFromCart(item.cartItemId)}
                            >
                              <Trash2 size={13} /> Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: "16px" }}>
                  <Link href="/shop" className="back-shop-link">
                    <ArrowLeft size={15} /> Continue shopping
                  </Link>
                </div>
              </div>

              <div className="order-summary-card">
                <h3>Order Summary</h3>

                <div className="summary-line">
                  <span>Subtotal ({cartCount} items)</span>
                  <strong>{formatNaira(subtotal)}</strong>
                </div>

                <div className="summary-zone-block">
                  <label htmlFor="cart-zone-select">Delivery Area</label>
                  <div className="select-wrapper">
                    <select
                      id="cart-zone-select"
                      value={deliveryZone.id}
                      onChange={(e) => setDeliveryZoneId(e.target.value)}
                      aria-label="Delivery Area"
                    >
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label} — {z.price === 0 ? "Free" : formatNaira(z.price)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={15} />
                  </div>
                  <small className="zone-eta">Estimated dispatch: {deliveryZone.time}</small>
                </div>

                <div className="summary-line">
                  <span>Delivery Fee</span>
                  <strong>
                    {isFreeShipping && deliveryZone.price > 0 ? (
                      <span>
                        <s className="summary-strike">{formatNaira(deliveryZone.price)}</s>
                        <span style={{ color: "var(--green)" }}>FREE</span>
                      </span>
                    ) : deliveryFee === 0 ? (
                      "Free Pickup"
                    ) : (
                      formatNaira(deliveryFee)
                    )}
                  </strong>
                </div>

                <div className="summary-coupon-block">
                  {appliedCoupon ? (
                    <div className="applied-coupon-pill">
                      <span>
                        <Tag size={13} /> {appliedCoupon.code} ({appliedCoupon.discountPercent}% off)
                      </span>
                      <button type="button" onClick={removeCoupon} aria-label="Remove promo code">
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <form onSubmit={handleApplyCoupon} className="coupon-box">
                        <input
                          type="text"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Promo code (e.g. FARM10)"
                        />
                        <button type="submit">Apply</button>
                      </form>
                      {coupons.filter((c) => c.active).length > 0 && (
                        <div className="promo-hints">
                          <span>Available:</span>
                          {coupons
                            .filter((c) => c.active)
                            .slice(0, 3)
                            .map((c) => (
                              <button
                                key={c.code}
                                type="button"
                                onClick={() => handleQuickCoupon(c.code)}
                              >
                                {c.code} ({c.discountPercent}%)
                              </button>
                            ))}
                        </div>
                      )}
                    </>
                  )}
                  {couponError && <div className="coupon-error-msg">{couponError}</div>}
                </div>

                {appliedCoupon && (
                  <div className="summary-line" style={{ color: "var(--green)" }}>
                    <span>Discount ({appliedCoupon.code})</span>
                    <strong style={{ color: "var(--green)" }}>-{formatNaira(discountAmount)}</strong>
                  </div>
                )}

                <div className="summary-line total">
                  <span>Total</span>
                  <strong>{formatNaira(total)}</strong>
                </div>

                <div className="summary-cta-stack">
                  <button
                    type="button"
                    className="primary-button full-width"
                    onClick={() => navigate("/checkout")}
                  >
                    Proceed to Checkout <ArrowRight size={15} />
                  </button>
                </div>

                <div className="cart-payment-note">
                  <ShieldCheck size={14} />
                  <span>Pay on Delivery, {siteSettings.bankName} &amp; Paystack</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
