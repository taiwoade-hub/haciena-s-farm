import {
  ArrowLeft,
  ArrowRight,
  Building,
  Copy,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { useStore } from "../contexts/StoreContext";
import { formatNaira } from "../data/products";
import { toast } from "sonner";

export default function Checkout() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { deliveryZones, siteSettings, recordOrder } = useStore();
  const {
    cart,
    cartCount,
    subtotal,
    deliveryZone,
    setDeliveryZoneId,
    deliveryFee,
    isFreeShipping,
    appliedCoupon,
    discountAmount,
    total,
    clearCart,
  } = useCart();

  const [fullName, setFullName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [email, setEmail] = useState(user?.email || "");
  const [address, setAddress] = useState(user?.address || "");
  const [cityLga, setCityLga] = useState(user?.cityLga || "");
  const [state, setState] = useState(user?.state || "Lagos State");
  const [deliverySlot, setDeliverySlot] = useState("Morning Dispatch (8:00 AM – 12:00 PM)");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"cod" | "transfer" | "paystack">("cod");
  const [senderBank, setSenderBank] = useState("");
  const [senderName, setSenderName] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const [orderRef] = useState(() => `HCF-${Math.floor(100000 + Math.random() * 900000)}`);

  useEffect(() => {
    if (user) {
      setFullName((v) => v || user.name || "");
      setPhone((v) => v || user.phone || "");
      setEmail((v) => v || user.email || "");
      setAddress((v) => v || user.address || "");
      setCityLga((v) => v || user.cityLga || "");
      setState((v) => v || user.state || "Lagos State");
    }
  }, [user]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  const isPickup = deliveryZone.id === "farm-pickup";

  const validateForm = () => {
    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return false;
    }
    if (!phone.trim() || phone.replace(/\D/g, "").length < 10) {
      toast.error("Please enter a valid phone or WhatsApp number");
      return false;
    }
    if (!isPickup && !address.trim()) {
      toast.error("Please enter your delivery street address");
      return false;
    }
    if (paymentMethod === "transfer" && (!senderBank.trim() || !senderName.trim())) {
      toast.error("Please enter your sender bank and account name for verification");
      return false;
    }
    return true;
  };

  const handleProcessOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    if (cart.length === 0) {
      toast.error("Your basket is empty");
      navigate("/shop");
      return;
    }

    setIsProcessing(true);

    const methodLabel =
      paymentMethod === "paystack"
        ? "Paystack Online (Card / USSD)"
        : paymentMethod === "transfer"
        ? `Direct Bank Transfer (${siteSettings.bankName})`
        : "Cash / POS on Delivery";

    setTimeout(() => {
      completeOrder(methodLabel);
    }, 500);
  };

  const completeOrder = async (paymentMethodLabel: string) => {
    const orderData = {
      orderId: orderRef,
      userId: user?.id,
      createdAt: new Date().toISOString(),
      customer: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: isPickup ? siteSettings.farmLocation : address.trim(),
        cityLga: isPickup ? "Obadore" : cityLga.trim() || "Lagos",
        state,
        deliverySlot,
        deliveryNotes: deliveryNotes.trim(),
        senderBank: paymentMethod === "transfer" ? senderBank.trim() : undefined,
        senderName: paymentMethod === "transfer" ? senderName.trim() : undefined,
      },
      items: cart,
      cartCount,
      subtotal,
      deliveryFee,
      couponCode: appliedCoupon?.code,
      discountAmount,
      total,
      deliveryZone,
      paymentMethod: paymentMethodLabel,
      paymentStatus: (paymentMethod === "transfer"
        ? "Verification Pending"
        : "Payment Confirmed") as "Verification Pending" | "Payment Confirmed",
    };

    const result = await recordOrder(orderData);
    if (!result.ok) {
      setIsProcessing(false);
      toast.error(result.error || "Could not place order. Please review your basket.");
      return;
    }

    setIsCompleted(true);
    localStorage.setItem("haciendas_last_order", JSON.stringify(result.order || orderData));
    clearCart();
    setIsProcessing(false);
    toast.success("Order placed successfully");
    navigate(`/order-success?ref=${(result.order || orderData).orderId}`);
  };

  if (cart.length === 0 && !isCompleted) {
    return (
      <div className="site-shell">
        <Navbar />
        <main className="page-width" style={{ padding: "64px 0" }}>
          <div className="empty-state">
            <h3>Your basket is empty</h3>
            <p>Add fresh organic chicken before proceeding to checkout.</p>
            <Link href="/shop" className="primary-button" style={{ marginTop: "18px" }}>
              Browse Shop <ArrowRight size={15} />
            </Link>
          </div>
        </main>
        <Footer />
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
              <Link href="/cart">Basket</Link>
              <span>/</span>
              <span>Checkout</span>
            </div>
            <h1>Checkout</h1>
            <p>No account required — enter your details and we&apos;ll prepare your fresh batch.</p>
          </div>
        </div>

        <div className="page-width">
          <form onSubmit={handleProcessOrder} className="checkout-layout">
            <div className="checkout-forms-col">
              {/* STEP 1: CONTACT */}
              <div className="checkout-form-section">
                <h3>
                  <span className="step-badge-num">1</span>
                  Contact Details
                </h3>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="chk-name">Full Name *</label>
                    <input
                      id="chk-name"
                      type="text"
                      placeholder="e.g. Adebayo Johnson"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="chk-phone">Phone / WhatsApp Number *</label>
                    <input
                      id="chk-phone"
                      type="tel"
                      placeholder="e.g. 0916 242 3414"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="chk-email">Email Address (Optional)</label>
                  <input
                    id="chk-email"
                    type="email"
                    placeholder="For receipt updates"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              {/* STEP 2: DELIVERY OR PICKUP */}
              <div className="checkout-form-section">
                <h3>
                  <span className="step-badge-num">2</span>
                  Delivery or Obadore Pickup
                </h3>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="chk-zone">Delivery Area / Pickup</label>
                    <select
                      id="chk-zone"
                      value={deliveryZone.id}
                      onChange={(e) => setDeliveryZoneId(e.target.value)}
                    >
                      {deliveryZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.label.split("(")[0].trim()} — {z.price === 0 ? "Free" : formatNaira(z.price)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="chk-slot">Preferred Window</label>
                    <select
                      id="chk-slot"
                      value={deliverySlot}
                      onChange={(e) => setDeliverySlot(e.target.value)}
                    >
                      <option value="Morning Dispatch (8:00 AM – 12:00 PM)">
                        Morning (8:00 AM – 12:00 PM)
                      </option>
                      <option value="Afternoon Dispatch (1:00 PM – 5:00 PM)">
                        Afternoon (1:00 PM – 5:00 PM)
                      </option>
                      <option value="Next Day Priority Morning">Next Day Morning</option>
                    </select>
                  </div>
                </div>

                {isPickup ? (
                  <div className="payment-info-panel">
                    <div className="payment-info-header">
                      <strong>Farm Gate Pickup (Free)</strong>
                      <span className="payment-tag-pill">Ready in 1 hr</span>
                    </div>
                    <p style={{ margin: 0 }}>
                      Pickup address: <strong>{siteSettings.farmLocation}</strong>. Call{" "}
                      <strong>{siteSettings.whatsappDisplay}</strong> when you arrive.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="form-group">
                      <label htmlFor="chk-address">Street Address / House Number *</label>
                      <input
                        id="chk-address"
                        type="text"
                        placeholder="e.g. 18, Oyetunde Adeboyege St., Obadore"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-grid-2">
                      <div className="form-group">
                        <label htmlFor="chk-city">Area / LGA</label>
                        <input
                          id="chk-city"
                          type="text"
                          placeholder="e.g. Obadore / Alimosho / Ikeja"
                          value={cityLga}
                          onChange={(e) => setCityLga(e.target.value)}
                        />
                      </div>
                      <div className="form-group">
                        <label htmlFor="chk-state">State</label>
                        <select id="chk-state" value={state} onChange={(e) => setState(e.target.value)}>
                          <option value="Lagos State">Lagos State</option>
                          <option value="Ogun State">Ogun State</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                <div className="form-group" style={{ marginTop: "14px" }}>
                  <label htmlFor="chk-notes">Delivery Note (Optional)</label>
                  <input
                    id="chk-notes"
                    type="text"
                    placeholder="Landmark, gate code, or special request"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                  />
                </div>
              </div>

              {/* STEP 3: PAYMENT */}
              <div className="checkout-form-section">
                <h3>
                  <span className="step-badge-num">3</span>
                  Payment Method
                </h3>

                <div className="payment-method-selector">
                  <button
                    type="button"
                    className={`payment-method-tab ${paymentMethod === "cod" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("cod")}
                  >
                    <Truck size={18} />
                    <strong>On Delivery</strong>
                    <small>Cash or POS</small>
                  </button>

                  <button
                    type="button"
                    className={`payment-method-tab ${paymentMethod === "transfer" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("transfer")}
                  >
                    <Building size={18} />
                    <strong>Bank Transfer</strong>
                    <small>Direct Transfer</small>
                  </button>

                  <button
                    type="button"
                    className={`payment-method-tab ${paymentMethod === "paystack" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("paystack")}
                  >
                    <CreditCard size={18} />
                    <strong>Card / USSD</strong>
                    <small>Paystack</small>
                  </button>
                </div>

                {paymentMethod === "cod" && (
                  <div className="payment-info-panel">
                    <div className="payment-info-header">
                      <strong>Pay on Delivery or Pickup</strong>
                      <span className="payment-tag-pill">POS &amp; Cash</span>
                    </div>
                    <p style={{ margin: 0 }}>
                      Inspect your fresh organic chicken upon arrival and pay by cash, transfer, or
                      POS.
                    </p>
                  </div>
                )}

                {paymentMethod === "transfer" && (
                  <div className="bank-transfer-card">
                    <h4>Direct Bank Transfer Details</h4>
                    <p className="bank-transfer-lead">
                      Transfer <strong>{formatNaira(total)}</strong> using reference{" "}
                      <strong>{orderRef}</strong>:
                    </p>

                    <div className="bank-details-grid">
                      <div className="bank-detail-item">
                        <small>Bank Name</small>
                        <strong>{siteSettings.bankName}</strong>
                      </div>
                      <div className="bank-detail-item">
                        <small>Account Number</small>
                        <div className="copy-inline-row">
                          <strong>{siteSettings.accountNumber}</strong>
                          <button
                            type="button"
                            className="copy-pill"
                            onClick={() => handleCopy(siteSettings.accountNumber, "Account number")}
                          >
                            <Copy size={11} /> Copy
                          </button>
                        </div>
                      </div>
                      <div className="bank-detail-item">
                        <small>Account Name</small>
                        <strong>{siteSettings.accountName}</strong>
                      </div>
                      <div className="bank-detail-item">
                        <small>Reference</small>
                        <div className="copy-inline-row">
                          <strong style={{ color: "var(--green)" }}>{orderRef}</strong>
                          <button
                            type="button"
                            className="copy-pill"
                            onClick={() => handleCopy(orderRef, "Order reference")}
                          >
                            <Copy size={11} /> Copy
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="transfer-sender-box">
                      <strong className="transfer-sender-title">Sender Details *</strong>
                      <div className="form-grid-2">
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="chk-sbank">Your Bank *</label>
                          <input
                            id="chk-sbank"
                            type="text"
                            placeholder="e.g. Zenith / GTBank / OPay"
                            value={senderBank}
                            onChange={(e) => setSenderBank(e.target.value)}
                          />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                          <label htmlFor="chk-sname">Account Name *</label>
                          <input
                            id="chk-sname"
                            type="text"
                            placeholder="Name on sending account"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === "paystack" && (
                  <div className="payment-info-panel">
                    <div className="payment-info-header">
                      <strong>Paystack Online Checkout</strong>
                      <span className="payment-tag-pill">Card / USSD</span>
                    </div>
                    <p>Pay securely using Visa, Mastercard, Verve, or Bank USSD.</p>
                    <div className="paystack-secure-badge">
                      <Lock size={14} />
                      <span>Encrypted checkout with instant order confirmation</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ORDER SUMMARY */}
            <div className="checkout-summary-col">
              <div className="order-summary-card">
                <div className="checkout-review-header">
                  <h3>Order Review</h3>
                  <Link href="/cart" className="text-link">
                    Edit ({cartCount})
                  </Link>
                </div>

                <div className="checkout-items-scroll">
                  {cart.map((item) => (
                    <div key={item.cartItemId} className="checkout-mini-item">
                      <img src={item.product.image} alt={item.product.name} />
                      <div className="checkout-mini-copy">
                        <strong>{item.product.name}</strong>
                        <span>
                          Qty {item.quantity}
                          {item.selectedCut ? ` · ${item.selectedCut.label}` : ""}
                        </span>
                      </div>
                      <b className="checkout-mini-price">
                        {formatNaira(item.unitPrice * item.quantity)}
                      </b>
                    </div>
                  ))}
                </div>

                <div className="summary-line">
                  <span>Subtotal</span>
                  <strong>{formatNaira(subtotal)}</strong>
                </div>

                <div className="summary-line">
                  <span>Delivery</span>
                  <strong>
                    {isFreeShipping && deliveryZone.price > 0 ? (
                      <span style={{ color: "var(--green)" }}>FREE</span>
                    ) : deliveryFee === 0 ? (
                      "Free Pickup"
                    ) : (
                      formatNaira(deliveryFee)
                    )}
                  </strong>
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

                <button
                  type="submit"
                  className="primary-button full-width"
                  style={{ marginTop: "18px" }}
                  disabled={isProcessing}
                >
                  {isProcessing
                    ? "Placing Order..."
                    : `Place Order · ${formatNaira(total)}`}
                  {!isProcessing && <ArrowRight size={15} />}
                </button>

                <div className="checkout-back-row">
                  <Link href="/cart" className="back-shop-link">
                    <ArrowLeft size={13} /> Back to basket
                  </Link>
                </div>

                <div className="paystack-secure-badge" style={{ marginTop: "14px" }}>
                  <ShieldCheck size={15} />
                  <span>Fresh, clean organic chicken guarantee</span>
                </div>
              </div>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
