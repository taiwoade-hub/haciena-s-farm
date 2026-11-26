import { Home, ShoppingBag, Store, User as UserIcon } from "lucide-react";
import { Link, useLocation } from "wouter";
import { ADMIN_PORTAL_PATH } from "../../const";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";

export default function MobileNav() {
  const [location] = useLocation();
  const { cartCount } = useCart();
  const { user } = useAuth();

  // Hide mobile bottom dock on standalone fixed auth & private admin screens
  if (
    location === "/login" ||
    location === "/signup" ||
    location.startsWith(ADMIN_PORTAL_PATH)
  ) {
    return null;
  }

  const isCustomerSignedIn = Boolean(user && user.role === "user");
  const isHome = location === "/";
  const isShop = location.startsWith("/shop") || location.startsWith("/product");
  const isCart = location === "/cart" || location === "/checkout";
  const isAccount =
    location === "/dashboard" || location === "/account" || location === "/orders";

  return (
    <nav className="mobile-bottom-dock" aria-label="Mobile navigation">
      <Link href="/" className={`mobile-dock-item ${isHome ? "active" : ""}`}>
        <Home size={18} />
        <span>Home</span>
      </Link>

      <Link href="/shop" className={`mobile-dock-item ${isShop ? "active" : ""}`}>
        <Store size={18} />
        <span>Shop</span>
      </Link>

      <Link href="/cart" className={`mobile-dock-item ${isCart ? "active" : ""}`}>
        <div className="mobile-dock-badge-wrap">
          <ShoppingBag size={18} />
          {cartCount > 0 && <b className="mobile-dock-badge">{cartCount}</b>}
        </div>
        <span>Basket</span>
      </Link>

      <Link
        href={isCustomerSignedIn ? "/dashboard" : "/login"}
        className={`mobile-dock-item ${isAccount ? "active" : ""}`}
      >
        <UserIcon size={18} />
        <span>{isCustomerSignedIn ? "Account" : "Sign In"}</span>
      </Link>
    </nav>
  );
}
