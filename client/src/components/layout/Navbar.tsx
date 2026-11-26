import {
  ArrowRight,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Search,
  ShoppingBag,
  User as UserIcon,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../../contexts/AuthContext";
import { useCart } from "../../contexts/CartContext";
import { useStore } from "../../contexts/StoreContext";
import { formatNaira, toTelUrl, toWhatsAppUrl } from "../../data/products";
import { useIsMobileViewport } from "../../hooks/useMobile";

export default function Navbar() {
  const [location, navigate] = useLocation();
  const { cartCount, openDrawer } = useCart();
  const { products, announcement, siteSettings } = useStore();
  const { user } = useAuth();
  const isMobileViewport = useIsMobileViewport();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const searchResults = searchTerm.trim()
    ? products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.categoryLabel.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const handleSelectProduct = (id: string) => {
    setSearchOpen(false);
    setSearchTerm("");
    navigate(`/product/${id}`);
  };

  // Customer-only header experience: never expose admin cues on user side
  const isCustomerSignedIn = Boolean(user && user.role === "user");
  const accountHref = isCustomerSignedIn ? "/dashboard" : "/login";
  const userInitials = isCustomerSignedIn && user
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("")
    : "";

  return (
    <>
      {announcement.enabled && (
        <div className="announcement-bar">
          <div className="announcement-inner">
            <span className="announcement-text">{announcement.text}</span>
            <Link href={announcement.ctaLink || "/shop"} className="announcement-cta">
              {announcement.ctaText || "Shop now"} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      )}

      <header className="site-header" ref={headerRef}>
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Hacienda's Farm home">
            <span className="brand-mark">
              <img src="/images/hacienda-logo.png" alt="" className="brand-logo-img" />
            </span>
            <span className="brand-name">
              <strong>Hacienda&apos;s Farm</strong>
              <small>ORGANIC CHICKEN · LAGOS</small>
            </span>
          </Link>

          <nav className="desktop-nav-bar" aria-label="Main navigation">
            <Link href="/" className={location === "/" ? "active" : ""}>
              Home
            </Link>
            <Link
              href="/shop"
              className={location.startsWith("/shop") || location.startsWith("/product") ? "active" : ""}
            >
              Shop
            </Link>
            <Link href="/about" className={location === "/about" ? "active" : ""}>
              About
            </Link>
            <Link href="/contact" className={location === "/contact" ? "active" : ""}>
              Contact
            </Link>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              aria-label="Search organic chicken"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen((prev) => !prev);
              }}
            >
              <Search size={17} />
            </button>

            <a
              href={toWhatsAppUrl(siteSettings.whatsappNumber)}
              target="_blank"
              rel="noreferrer"
              className="header-phone-link"
              aria-label={`WhatsApp Hacienda's Farm on ${siteSettings.whatsappDisplay}`}
            >
              <Phone size={14} />
              <span>{siteSettings.whatsappDisplay}</span>
            </a>

            <Link
              href={accountHref}
              className={`account-pill ${isCustomerSignedIn ? "is-signed-in" : ""}`}
              title={isCustomerSignedIn && user ? `Signed in as ${user.name}` : "Sign in or create account"}
            >
              {isCustomerSignedIn && user ? (
                <>
                  <span className="account-avatar">{userInitials}</span>
                  <span>{user.name.split(" ")[0]}</span>
                </>
              ) : (
                <>
                  <UserIcon size={14} />
                  <span>Sign in</span>
                </>
              )}
            </Link>

            <button
              type="button"
              className="cart-button"
              onClick={() => {
                if (isMobileViewport) {
                  setMenuOpen(false);
                  setSearchOpen(false);
                  navigate("/cart");
                } else {
                  openDrawer();
                }
              }}
              aria-label={`Open basket with ${cartCount} items`}
            >
              <ShoppingBag size={16} />
              <span className="cart-button-label">Basket</span>
              <b>{cartCount}</b>
            </button>

            <button
              type="button"
              className="mobile-menu-button"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((prev) => !prev);
              }}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {/* Modern Mobile Menu Drawer (excludes items already in bottom nav bar) */}
        {menuOpen && (
          <div className="mobile-menu-sheet" role="dialog" aria-label="Mobile menu">
            <nav className="mobile-menu-links">
              <Link href="/about" className={location === "/about" ? "active" : ""}>
                About Our Farm
              </Link>
              <Link href="/contact" className={location === "/contact" ? "active" : ""}>
                Contact &amp; Wholesale
              </Link>
            </nav>

            <div className="mobile-menu-footer">
              <div className="mobile-menu-address">
                <MapPin size={14} />
                <span>{siteSettings.farmLocation}</span>
              </div>
              <div className="mobile-menu-contact-row">
                <a
                  href={toTelUrl(siteSettings.whatsappNumber)}
                  className="outline-button mobile-menu-action"
                >
                  <Phone size={14} /> {siteSettings.whatsappDisplay}
                </a>
                <a
                  href={toWhatsAppUrl(
                    siteSettings.whatsappNumber,
                    "Hello Hacienda's Farm, I would like to order fresh organic chicken."
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="primary-button mobile-menu-action"
                >
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Search Dropdown */}
        {searchOpen && (
          <div className="search-panel" role="search">
            <div className="search-input-row">
              <Search size={16} />
              <input
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search organic chicken, drumsticks, eggs, gizzards..."
                aria-label="Search organic chicken"
              />
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSearchOpen(false);
                }}
                aria-label="Close search"
              >
                <X size={16} />
              </button>
            </div>

            {searchTerm.trim() && (
              <div className="search-results-list">
                {searchResults.length === 0 ? (
                  <div className="search-empty">
                    No items found for &ldquo;{searchTerm}&rdquo;
                  </div>
                ) : (
                  searchResults.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className="search-result-item"
                      onClick={() => handleSelectProduct(item.id)}
                    >
                      <img src={item.image} alt={item.name} />
                      <div className="search-result-meta">
                        <strong>{item.name}</strong>
                        <small>
                          {item.weight} · {item.categoryLabel}
                        </small>
                      </div>
                      <span className="search-result-price">{formatNaira(item.price)}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </header>
    </>
  );
}
