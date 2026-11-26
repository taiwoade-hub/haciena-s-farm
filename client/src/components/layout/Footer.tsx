import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "wouter";
import { useStore } from "../../contexts/StoreContext";
import { toTelUrl, toWhatsAppUrl } from "../../data/products";

export default function Footer() {
  const { siteSettings } = useStore();

  return (
    <footer className="site-footer" id="footer">
      <div className="page-width footer-top">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <img src="/images/hacienda-logo.png" alt="" className="brand-logo-img" />
            </span>
            <span className="brand-name">
              <strong>Hacienda&apos;s Farm</strong>
              <small>FRESH ORGANIC CHICKEN</small>
            </span>
          </Link>
          <p>
            Fresh, clean organic chicken raised naturally and dressed daily in Obadore, Lagos.
            Zero hormones, zero shortcuts.
          </p>
          <div className="footer-actions">
            <a
              href={toWhatsAppUrl(
                siteSettings.whatsappNumber,
                "Hello Hacienda's Farm, I would like to place an order for fresh organic chicken."
              )}
              target="_blank"
              rel="noreferrer"
              className="outline-button footer-wa-btn"
            >
              <MessageCircle size={15} />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="footer-column">
          <h4>Shop</h4>
          <Link href="/shop">All Organic Poultry</Link>
          <Link href="/shop?category=live">Live Organic Chicken</Link>
          <Link href="/shop?category=whole">Whole Dressed Chicken</Link>
          <Link href="/shop?category=cuts">Chicken Cuts &amp; Gizzards</Link>
          <Link href="/shop?category=eggs">Fresh Farm Eggs</Link>
          <Link href="/shop?category=bulk">Bulk &amp; Event Crates</Link>
        </div>

        <div className="footer-column">
          <h4>Customer Care</h4>
          <Link href="/about">About Our Farm</Link>
          <Link href="/contact">Contact &amp; Wholesale</Link>
          <Link href="/cart">Order Basket</Link>
          <Link href="/orders">My Orders</Link>
          <Link href="/login">Sign In</Link>
        </div>

        <div className="footer-column footer-contact">
          <h4>Visit &amp; Contact</h4>
          <div className="footer-contact-item">
            <MapPin size={15} />
            <span>{siteSettings.farmLocation}</span>
          </div>
          <a href={toTelUrl(siteSettings.whatsappNumber)} className="footer-contact-item">
            <Phone size={15} />
            <span>{siteSettings.whatsappDisplay}</span>
          </a>
          <a href={`mailto:${siteSettings.supportEmail}`} className="footer-contact-item">
            <Mail size={15} />
            <span>{siteSettings.supportEmail}</span>
          </a>
          <p className="footer-hours">Open: {siteSettings.dispatchHours}</p>
        </div>
      </div>

      <div className="page-width footer-bottom">
        <span>© {new Date().getFullYear()} Hacienda&apos;s Farm. All rights reserved.</span>
        <span>Fresh, clean organic chicken · Obadore, Lagos.</span>
      </div>
    </footer>
  );
}
