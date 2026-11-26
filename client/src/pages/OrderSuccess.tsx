import {
  ArrowRight,
  Building,
  CheckCircle2,
  Copy,
  MessageCircle,
  Printer,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useSearch } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useStore } from "../contexts/StoreContext";
import { formatNaira, toWhatsAppUrl } from "../data/products";
import { toast } from "sonner";

export default function OrderSuccess() {
  const { siteSettings } = useStore();
  const searchString = useSearch();
  const [order, setOrder] = useState<any>(null);
  const [fallbackRef] = useState(() => {
    const params = new URLSearchParams(searchString);
    return params.get("ref") || "";
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("haciendas_last_order");
      if (saved) {
        setOrder(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  const orderId = order?.orderId || fallbackRef || "HCF-ORDER";
  const totalAmount = order?.total ?? 0;

  const stepProgress =
    order?.paymentStatus === "Delivered"
      ? 4
      : order?.paymentStatus === "Out for Delivery"
      ? 3
      : order?.paymentStatus === "Butcher Prep" || order?.paymentStatus === "Payment Confirmed"
      ? 2
      : 1;

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied`);
  };

  const whatsappMessage = `Hello Hacienda's Farm! I just placed an order (Ref: ${orderId}).${
    totalAmount > 0 ? ` Total: ${formatNaira(totalAmount)}.` : ""
  } Recipient: ${order?.customer?.fullName || "Customer"}. Please confirm my delivery slot.`;

  return (
    <div className="site-shell">
      <Navbar />

      <main className="page-width order-success-main">
        <div className="order-success-card">
          <div className="success-icon-wrap">
            <CheckCircle2 size={32} strokeWidth={2} />
          </div>

          <span className="eyebrow">ORDER CONFIRMED</span>
          <h1>Thank you, {order?.customer?.fullName?.split(" ")[0] || "Customer"}!</h1>
          <p className="order-success-lead">
            Your order has been received at Hacienda&apos;s Farm, Obadore. Our team is preparing
            your fresh organic chicken.
          </p>

          <div className="order-ref-pill">
            <span>Reference:</span>
            <strong>{orderId}</strong>
            <button
              type="button"
              className="copy-pill"
              onClick={() => handleCopy(orderId, "Order reference")}
            >
              <Copy size={11} /> Copy
            </button>
          </div>

          <div className="tracking-steps-horizontal">
            <div className={`tracking-step-item ${stepProgress >= 1 ? "active" : ""}`}>
              <div className="step-circle">1</div>
              <span>Received</span>
            </div>
            <div className={`tracking-step-item ${stepProgress >= 2 ? "active" : ""}`}>
              <div className="step-circle">2</div>
              <span>Dressing</span>
            </div>
            <div className={`tracking-step-item ${stepProgress >= 3 ? "active" : ""}`}>
              <div className="step-circle">3</div>
              <span>Packed</span>
            </div>
            <div className={`tracking-step-item ${stepProgress >= 4 ? "active" : ""}`}>
              <div className="step-circle">4</div>
              <span>Dispatched</span>
            </div>
          </div>

          {order?.paymentMethod?.includes("Bank Transfer") && (
            <div className="bank-transfer-card" style={{ textAlign: "left", margin: "24px 0" }}>
              <div className="bank-reminder-title">
                <Building size={15} /> Bank Transfer Details
              </div>
              <p className="bank-transfer-lead">
                Send <strong>{formatNaira(totalAmount)}</strong> with narration{" "}
                <strong>{orderId}</strong>:
              </p>
              <div className="bank-details-grid">
                <div className="bank-detail-item">
                  <small>Bank</small>
                  <strong>{siteSettings.bankName}</strong>
                </div>
                <div className="bank-detail-item">
                  <small>Account Number</small>
                  <strong>{siteSettings.accountNumber}</strong>
                </div>
                <div className="bank-detail-item">
                  <small>Account Name</small>
                  <strong>{siteSettings.accountName}</strong>
                </div>
                <div className="bank-detail-item">
                  <small>Narration</small>
                  <strong style={{ color: "var(--green)" }}>{orderId}</strong>
                </div>
              </div>
            </div>
          )}

          {order && (
            <div className="receipt-box">
              <h4>Order Breakdown</h4>
              {order.items?.map((item: any) => (
                <div key={item.cartItemId} className="receipt-item-row">
                  <div>
                    <strong>{item.product.name}</strong> × {item.quantity}
                    {item.selectedCut && (
                      <span className="receipt-cut">({item.selectedCut.label})</span>
                    )}
                  </div>
                  <strong>{formatNaira(item.unitPrice * item.quantity)}</strong>
                </div>
              ))}

              <div className="receipt-meta">
                <div className="receipt-meta-row">
                  <span>Address</span>
                  <span>{order.customer?.address || siteSettings.farmLocation}</span>
                </div>
                <div className="receipt-meta-row">
                  <span>Window</span>
                  <span>{order.customer?.deliverySlot || "Morning Dispatch"}</span>
                </div>
                <div className="receipt-meta-row">
                  <span>Payment</span>
                  <strong>{order.paymentMethod}</strong>
                </div>
                <div className="receipt-total-row">
                  <span>Total</span>
                  <span>{formatNaira(totalAmount)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="order-success-actions">
            <a
              href={toWhatsAppUrl(siteSettings.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              className="primary-button full-width"
            >
              <MessageCircle size={16} /> Confirm Delivery on WhatsApp
            </a>

            <div className="order-success-secondary-row">
              <button type="button" onClick={() => window.print()} className="outline-button">
                <Printer size={15} /> Print Receipt
              </button>
              <Link href="/shop" className="outline-button">
                Continue Shopping <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
