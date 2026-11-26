import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";
import { OrderStatus, useStore } from "../contexts/StoreContext";
import { formatNaira } from "../data/products";
import { toast } from "sonner";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type OrderFilter = "all" | "active" | "delivered";

export default function OrdersPage() {
  const { user, isLoading } = useAuth();
  const { orders, refreshStore, isSyncing } = useStore();
  const { addToCart } = useCart();
  const [filter, setFilter] = useState<OrderFilter>("all");

  const getStepProgress = (status: OrderStatus) => {
    if (status === "Delivered") return 4;
    if (status === "Out for Delivery") return 3;
    if (status === "Butcher Prep" || status === "Payment Confirmed") return 2;
    return 1;
  };

  const userOrders = useMemo(() => {
    if (!user) return [];
    const emailLower = user.email.toLowerCase();
    const phoneDigits = user.phone.replace(/\D/g, "");
    return orders.filter((o) => {
      if (o.userId && o.userId === user.id) return true;
      if (o.customer.email && o.customer.email.toLowerCase() === emailLower) return true;
      const orderPhoneDigits = o.customer.phone.replace(/\D/g, "");
      if (phoneDigits && orderPhoneDigits && orderPhoneDigits.endsWith(phoneDigits.slice(-10))) {
        return true;
      }
      return false;
    });
  }, [orders, user]);

  const activeOrdersCount = useMemo(
    () =>
      userOrders.filter(
        (o) => o.paymentStatus !== "Delivered" && o.paymentStatus !== "Cancelled"
      ).length,
    [userOrders]
  );

  const deliveredOrdersCount = useMemo(
    () => userOrders.filter((o) => o.paymentStatus === "Delivered").length,
    [userOrders]
  );

  const filteredOrders = useMemo(() => {
    if (filter === "active") {
      return userOrders.filter(
        (o) => o.paymentStatus !== "Delivered" && o.paymentStatus !== "Cancelled"
      );
    }
    if (filter === "delivered") {
      return userOrders.filter((o) => o.paymentStatus === "Delivered");
    }
    return userOrders;
  }, [userOrders, filter]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="site-shell">
        <Navbar />

        <main className="orders-page-main">
          <div className="page-header">
            <div className="page-width orders-page-head">
              <div>
                <div className="breadcrumb-row">
                  <Link href="/">Home</Link>
                  <span>/</span>
                  <Link href="/dashboard">Account</Link>
                  <span>/</span>
                  <span>My Orders</span>
                </div>
                <h1>My Orders</h1>
                <p>Live preparation and delivery updates from Hacienda&apos;s Farm appear here automatically.</p>
              </div>

              {user && (
                <div className="orders-page-actions">
                  <Link href="/dashboard" className="admin-btn-ghost">
                    <ArrowLeft size={14} /> Account
                  </Link>
                  <button
                    type="button"
                    className="admin-btn-ghost"
                    onClick={async () => {
                      await refreshStore();
                      toast.success("Orders synced");
                    }}
                    disabled={isSyncing}
                  >
                    <RefreshCw size={14} className={isSyncing ? "spin-icon" : ""} /> Sync
                  </button>
                  <Link href="/shop" className="admin-btn-primary">
                    <Plus size={14} /> New Order
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div className="page-width orders-page-body">
            {isLoading ? (
              <div className="empty-state">
                <p>Loading your orders...</p>
              </div>
            ) : !user ? (
              <div className="empty-state">
                <span className="cart-empty-icon">
                  <Package size={22} />
                </span>
                <h3>Sign in to track your orders</h3>
                <p>View live dressing, dispatch, and delivery updates for all your orders.</p>
                <Link href="/login" className="primary-button" style={{ marginTop: "18px" }}>
                  Sign In <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <>
                <div className="orders-filter-bar" role="tablist" aria-label="Filter orders">
                  {[
                    { id: "all" as OrderFilter, label: "All Orders", count: userOrders.length },
                    { id: "active" as OrderFilter, label: "In Progress", count: activeOrdersCount },
                    { id: "delivered" as OrderFilter, label: "Delivered", count: deliveredOrdersCount },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={filter === tab.id}
                      className={`orders-filter-pill ${filter === tab.id ? "active" : ""}`}
                      onClick={() => setFilter(tab.id)}
                    >
                      <span>{tab.label}</span>
                      <b>{tab.count}</b>
                    </button>
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={filter}
                    className="orders-page-list"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: EASE }}
                  >
                    {filteredOrders.length === 0 ? (
                      <div className="empty-state">
                        <span className="cart-empty-icon">
                          <ShoppingBag size={22} />
                        </span>
                        <h3>
                          {filter === "all"
                            ? "No orders yet"
                            : filter === "active"
                            ? "No orders in progress"
                            : "No delivered orders yet"}
                        </h3>
                        <p>
                          {filter === "all"
                            ? "Place your first order of fresh organic chicken and track every step here."
                            : "Switch tabs to view your other orders or start a new order."}
                        </p>
                        <Link href="/shop" className="primary-button" style={{ marginTop: "16px" }}>
                          Browse Shop <ArrowRight size={15} />
                        </Link>
                      </div>
                    ) : (
                      filteredOrders.map((order) => {
                        const step = getStepProgress(order.paymentStatus);
                        const isCancelled = order.paymentStatus === "Cancelled";
                        return (
                          <article key={order.orderId} className="order-standalone-card">
                            <div className="admin-order-header">
                              <div>
                                <div className="order-card-title-row">
                                  <strong className="admin-order-ref">{order.orderId}</strong>
                                  <span
                                    className={`admin-order-pill ${
                                      isCancelled ? "is-cancelled" : ""
                                    }`}
                                  >
                                    {order.paymentStatus}
                                  </span>
                                  <span className="admin-order-date">
                                    {new Date(order.createdAt).toLocaleDateString("en-NG", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </span>
                                </div>
                                <div className="admin-order-customer">
                                  {order.customer.address}, {order.customer.cityLga} ·{" "}
                                  {order.customer.deliverySlot}
                                </div>
                              </div>

                              <div className="admin-order-controls">
                                <div className="admin-order-total">{formatNaira(order.total)}</div>
                                <button
                                  type="button"
                                  className="admin-btn-ghost"
                                  onClick={() => {
                                    order.items.forEach((it) => {
                                      addToCart(it.product, {
                                        quantity: it.quantity,
                                        cutOption: it.selectedCut as any,
                                        specialNote: it.specialNote,
                                      });
                                    });
                                  }}
                                >
                                  <RefreshCw size={13} /> Reorder
                                </button>
                              </div>
                            </div>

                            {!isCancelled && (
                              <div className="tracking-steps-horizontal order-standalone-steps">
                                <div className={`tracking-step-item ${step >= 1 ? "active" : ""}`}>
                                  <div className="step-circle">1</div>
                                  <span>Received</span>
                                </div>
                                <div className={`tracking-step-item ${step >= 2 ? "active" : ""}`}>
                                  <div className="step-circle">2</div>
                                  <span>Dressing</span>
                                </div>
                                <div className={`tracking-step-item ${step >= 3 ? "active" : ""}`}>
                                  <div className="step-circle">3</div>
                                  <span>Dispatch</span>
                                </div>
                                <div className={`tracking-step-item ${step >= 4 ? "active" : ""}`}>
                                  <div className="step-circle">4</div>
                                  <span>Delivered</span>
                                </div>
                              </div>
                            )}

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
                                    </small>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </article>
                        );
                      })
                    )}
                  </motion.div>
                </AnimatePresence>
              </>
            )}
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
