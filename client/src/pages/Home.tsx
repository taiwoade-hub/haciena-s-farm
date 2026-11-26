import {
  ArrowRight,
  Check,
  Leaf,
  MapPin,
  PackageCheck,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "wouter";
import PromoBannerStrip from "../components/banners/PromoBannerStrip";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import ProductCard from "../components/shop/ProductCard";
import { useStore } from "../contexts/StoreContext";

const standards = [
  {
    icon: Leaf,
    title: "100% Organic Feed",
    text: "Raised on natural grains and clean water with zero hormones or synthetic boosters.",
  },
  {
    icon: ShieldCheck,
    title: "Spotless Hygiene",
    text: "Slaughtered fresh each morning, thoroughly washed, and packed in sealed food-grade bags.",
  },
  {
    icon: PackageCheck,
    title: "Free Custom Cuts",
    text: "Choose whole, 4 quarters, 8 family pieces, or curry cuts — portioned to order at no extra charge.",
  },
  {
    icon: Truck,
    title: "Same-Day Lagos Delivery",
    text: "Chilled dispatch from Obadore across Lagos, or free pickup directly at our farm gate.",
  },
];

const steps = [
  {
    number: "01",
    title: "Pick your chicken",
    text: "Choose live birds, whole dressed organic chicken, fresh cuts, or morning eggs.",
  },
  {
    number: "02",
    title: "Choose your cut",
    text: "Select whole, 4 quarters, 8 pieces, or small bites — portioned fresh to order.",
  },
  {
    number: "03",
    title: "Fresh to your door",
    text: "Pay online, by transfer, or on delivery. Packed chilled and delivered the same day.",
  },
];

const testimonials = [
  {
    initials: "OK",
    name: "Olumide K.",
    location: "Lekki Phase 1, Lagos",
    quote:
      "The chicken and gizzards arrived completely clean without a trace of sand. Fresh taste, neat packaging, and smooth delivery.",
  },
  {
    initials: "CA",
    name: "Chef Amaka N.",
    location: "Victoria Island, Lagos",
    quote:
      "Hacienda's Farm delivered 30 uniform dressed organic birds cut into 8 pieces each right on schedule for our event.",
  },
  {
    initials: "TB",
    name: "Tunde & Bisi O.",
    location: "Alimosho, Lagos",
    quote:
      "So easy to order and pick up near Obadore. Clean, hormone-free chicken that our whole family trusts.",
  },
];

export default function Home() {
  const { products, categories, hero, siteSettings } = useStore();
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const displayedProducts = useMemo(() => {
    if (activeCategory === "all") {
      return products.slice(0, 6);
    }
    return products.filter((product) => product.category === activeCategory);
  }, [activeCategory, products]);

  return (
    <div className="site-shell">
      <Navbar />

      <main id="top">
        {/* HERO SECTION */}
        <section className="hero-section page-width">
          <div className="hero-copy">
            <span className="eyebrow">{hero.eyebrow}</span>
            <h1>
              {hero.titleLine1}
              <br />
              <em>{hero.titleEmphasis}</em>
            </h1>
            <p className="hero-description">{hero.description}</p>

            <div className="hero-actions">
              <Link href={hero.primaryCtaLink || "/shop"} className="primary-button">
                {hero.primaryCtaText || "Shop Organic Chicken"} <ArrowRight size={15} />
              </Link>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric-item">
                <strong>100% Organic</strong>
                <span>Grain-fed, zero hormones</span>
              </div>
              <div className="hero-metric-item">
                <strong>Dressed Daily</strong>
                <span>Clean, kitchen-ready</span>
              </div>
              <div className="hero-metric-item">
                <strong>Obadore, Lagos</strong>
                <span>Same-day chilled delivery</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src={hero.heroImage || "/images/farm-flock.jpg"}
                alt="Fresh, clean organic chickens at Hacienda's Farm in Obadore, Lagos"
              />
            </div>
          </div>
        </section>

        {/* OPTIONAL PROMO BANNERS */}
        <PromoBannerStrip placement="home" />

        {/* FEATURED SHOP STAND */}
        <section className="shop-section page-width" id="shop">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">FARM STAND</span>
              <h2>Fresh from the farm today.</h2>
            </div>
            <Link className="text-link" href="/shop">
              View all {products.length} items <ArrowRight size={15} />
            </Link>
          </div>

          <div className="filter-pills" role="tablist" aria-label="Filter organic chicken by category">
            {[
              { label: "Popular", value: "all" },
              ...categories.map((c) => ({ label: c.name, value: c.slug })),
            ].map((pill) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === pill.value}
                key={pill.value}
                className={activeCategory === pill.value ? "selected" : ""}
                onClick={() => setActiveCategory(pill.value)}
              >
                {pill.label}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {displayedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          <div className="section-center-cta">
            <Link href="/shop" className="outline-button">
              Browse Complete Catalog ({products.length}) <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* CATEGORIES STRIP */}
        <section className="category-section page-width" id="categories">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">CATEGORIES</span>
              <h2>Shop by poultry type.</h2>
            </div>
          </div>

          <div className="category-grid">
            {categories.slice(0, 6).map((cat) => (
              <Link key={cat.slug} href={`/shop?category=${cat.slug}`} className="category-card">
                <div className="category-image">
                  <img src={cat.image} alt={cat.name} loading="lazy" />
                </div>
                <div className="category-copy">
                  <div className="category-copy-top">
                    <h3>{cat.name}</h3>
                    <span>{cat.itemCount ?? 0}</span>
                  </div>
                  <p>{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* WHY HACIENDA'S FARM (CLEAN LIGHT SURFACE) */}
        <section className="standards-section" id="about">
          <div className="page-width">
            <div className="section-heading-row">
              <div>
                <span className="eyebrow">WHY HACIENDA&apos;S FARM</span>
                <h2>Clean organic chicken, without guesswork.</h2>
              </div>
              <Link href="/about" className="text-link">
                Our farm story <ArrowRight size={15} />
              </Link>
            </div>

            <div className="standards-grid">
              {standards.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="standard-card" key={item.title}>
                    <span className="standard-icon">
                      <Icon size={18} />
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* SIMPLE 3-STEP ORDERING */}
        <section className="delivery-section page-width" id="how-it-works">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>Simple from farm to kitchen.</h2>
            </div>
          </div>

          <div className="steps-grid-3">
            {steps.map((step) => (
              <div className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* WHOLESALE & FARM LOCATION CALLOUT */}
        <section className="bulk-section page-width" id="bulk">
          <div className="bulk-card">
            <div className="bulk-image">
              <img
                src="/images/poultry-house.jpg"
                alt="Hacienda's Farm organic poultry facility in Obadore, Lagos"
                loading="lazy"
              />
            </div>
            <div className="bulk-copy">
              <span className="eyebrow">WHOLESALE &amp; FARM PICKUP</span>
              <h2>Events, caterers, or direct pickup in Obadore.</h2>
              <p>
                Order bulk crates of 10 to 500 organic chickens with free custom cuts, or walk in
                directly to our farm gate in Obadore, Lagos.
              </p>
              <div className="bulk-location-line">
                <MapPin size={15} />
                <span>{siteSettings.farmLocation}</span>
              </div>
              <div className="bulk-actions">
                <Link href="/shop?category=bulk" className="primary-button">
                  Order Bulk Crates <ArrowRight size={15} />
                </Link>
                <Link href="/contact" className="outline-button">
                  Contact Us
                </Link>
              </div>
              <div className="bulk-meta">
                <span>
                  <Check size={14} /> Wholesale pricing
                </span>
                <span>
                  <Check size={14} /> Free custom cuts
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* VERIFIED REVIEWS */}
        <section className="testimonial-section page-width">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow">CUSTOMER REVIEWS</span>
              <h2>Trusted by Lagos kitchens.</h2>
            </div>
          </div>

          <div className="testimonial-grid">
            {testimonials.map((item) => (
              <div key={item.name} className="testimonial-card">
                <div>
                  <div className="testimonial-stars" aria-label="5 out of 5 stars">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} size={13} fill="currentColor" />
                    ))}
                  </div>
                  <blockquote>&ldquo;{item.quote}&rdquo;</blockquote>
                </div>
                <div className="quote-author">
                  <span className="avatar">{item.initials}</span>
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.location}</small>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
