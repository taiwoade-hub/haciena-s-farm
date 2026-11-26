import { ArrowRight, Copy, Tag } from "lucide-react";
import { Link } from "wouter";
import { PromoBanner, useStore } from "../../contexts/StoreContext";
import { toast } from "sonner";

export default function PromoBannerStrip({ placement }: { placement: "home" | "shop" }) {
  const { banners } = useStore();

  const activeBanners = banners.filter(
    (b) => b.active && (b.placement === placement || b.placement === "both")
  );

  if (activeBanners.length === 0) return null;

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Promo code ${code} copied`, {
      description: "Apply it in your basket or at checkout.",
    });
  };

  return (
    <section className="page-width promo-banners-wrap" aria-label="Farm offers">
      <div className="promo-banners-stack">
        {activeBanners.map((banner: PromoBanner) => (
          <div key={banner.id} className={`store-promo-banner theme-${banner.theme}`}>
            <div className="store-promo-copy">
              <div className="store-promo-topline">
                <span className="store-promo-badge">{banner.badge || "FARM OFFER"}</span>
                {banner.promoCode && (
                  <button
                    type="button"
                    className="store-promo-code-chip"
                    onClick={() => handleCopyCode(banner.promoCode!)}
                    title="Click to copy promo code"
                  >
                    <Tag size={11} /> Code: <strong>{banner.promoCode}</strong> <Copy size={11} />
                  </button>
                )}
              </div>

              <h3>{banner.title}</h3>
              <p>{banner.subtitle}</p>

              <div className="store-promo-actions">
                <Link href={banner.ctaLink || "/shop"} className="store-promo-cta">
                  {banner.ctaText || "Shop Now"} <ArrowRight size={14} />
                </Link>
              </div>
            </div>

            {banner.image && (
              <div className="store-promo-visual">
                <img src={banner.image} alt={banner.title} />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
