import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "wouter";
import { useCart } from "../../contexts/CartContext";
import { formatNaira } from "../../data/products";
import { useIsMobileViewport } from "../../hooks/useMobile";

export default function CartDrawer() {
  const [, navigate] = useLocation();
  const isMobileViewport = useIsMobileViewport();
  const {
    cart,
    cartCount,
    subtotal,
    isFreeShipping,
    remainingForFreeShipping,
    freeShippingProgress,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
  } = useCart();

  useEffect(() => {
    if (isMobileViewport && isDrawerOpen) {
      closeDrawer();
    }
  }, [isMobileViewport, isDrawerOpen, closeDrawer]);

  if (isMobileViewport) {
    return null;
  }

  const handleCheckout = () => {
    closeDrawer();
    navigate("/checkout");
  };

  const handleViewCart = () => {
    closeDrawer();
    navigate("/cart");
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            className="cart-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
          />
          <motion.aside
            className="cart-drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            aria-label="Order basket"
          >
            <div className="cart-header">
              <div>
                <span className="eyebrow">ORDER BASKET</span>
                <h2>
                  Your Basket <span>({cartCount})</span>
                </h2>
              </div>
              <button type="button" className="icon-button" onClick={closeDrawer} aria-label="Close basket">
                <X size={18} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="cart-empty">
                <span className="cart-empty-icon">
                  <ShoppingBag size={22} />
                </span>
                <h3>Your basket is empty</h3>
                <p>Add fresh organic chicken, custom cuts, or farm eggs to get started.</p>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    closeDrawer();
                    navigate("/shop");
                  }}
                >
                  Browse Shop <ArrowRight size={15} />
                </button>
              </div>
            ) : (
              <>
                <div className="cart-drawer-shipping">
                  <div className="cart-drawer-shipping-top">
                    <span>
                      <Truck size={14} /> Free Delivery
                    </span>
                    <span>
                      {isFreeShipping
                        ? "Unlocked!"
                        : `Add ${formatNaira(remainingForFreeShipping)} more`}
                    </span>
                  </div>
                  <div className="free-shipping-track">
                    <div
                      className="free-shipping-fill"
                      style={{ width: `${freeShippingProgress}%` }}
                    />
                  </div>
                </div>

                <div className="cart-lines">
                  {cart.map((item) => (
                    <div className="cart-line" key={item.cartItemId}>
                      <img src={item.product.image} alt={item.product.name} />
                      <div className="cart-line-copy">
                        <strong>{item.product.name}</strong>
                        <small>
                          {formatNaira(item.unitPrice)} · {item.product.weight}
                        </small>
                        {item.selectedCut && (
                          <span className="cut-pill-tag">Cut: {item.selectedCut.label}</span>
                        )}
                        <div className="quantity-control">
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
                      <div className="cart-line-right">
                        <strong>{formatNaira(item.unitPrice * item.quantity)}</strong>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartItemId)}
                          aria-label={`Remove ${item.product.name}`}
                          className="cart-remove-icon"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div className="cart-summary-row">
                    <span>Subtotal</span>
                    <strong>{formatNaira(subtotal)}</strong>
                  </div>
                  <p>
                    {isFreeShipping
                      ? "Qualifies for free delivery across Lagos."
                      : "Delivery fee calculated at checkout, or free pickup in Obadore."}
                  </p>
                  <div className="cart-summary-actions">
                    <button type="button" className="primary-button full-width" onClick={handleCheckout}>
                      Checkout <ArrowRight size={15} />
                    </button>
                    <button type="button" className="text-link cart-view-full" onClick={handleViewCart}>
                      View Full Basket &amp; Promo Codes
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
