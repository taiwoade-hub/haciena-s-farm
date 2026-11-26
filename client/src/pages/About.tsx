import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  Heart,
  Leaf,
  MapPin,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import Footer from "../components/layout/Footer";
import Navbar from "../components/layout/Navbar";
import { useStore } from "../contexts/StoreContext";

const pillars = [
  {
    icon: ShieldCheck,
    title: "Organic Nutrition",
    text: "Our birds eat natural maize, soybean protein, and herbal supplements — never synthetic growth boosters or hormones.",
  },
  {
    icon: Users,
    title: "Hygienic Preparation",
    text: "Trained farm staff dress, wash, and portion every bird in a clean environment, including thoroughly desanded gizzards.",
  },
  {
    icon: Truck,
    title: "Chilled Delivery",
    text: "Packed in sealed food-grade bags and dispatched in insulated coolers across Lagos, or ready for pickup in Obadore.",
  },
  {
    icon: Heart,
    title: "Honest Weights",
    text: "Transparent live and dressed weights with responsive customer care by phone and WhatsApp on every order.",
  },
];

type GalleryCategory =
  | "All"
  | "Clean Housing & Hygiene"
  | "Hands-On Care & Weighing"
  | "Freshly Dressed Chicken"
  | "Farm Overview";

interface FarmPhoto {
  src: string;
  alt: string;
  title: string;
  caption: string;
  category: Exclude<GalleryCategory, "All">;
  focusTop?: boolean;
  isGraphic?: boolean;
}

const farmGallery: FarmPhoto[] = [
  {
    src: "/images/about/poultry-house-wide.jpg",
    alt: "Spacious, well-ventilated organic poultry house with clean bedding and feeders",
    title: "Spacious, Well-Ventilated Pens",
    caption:
      "Our broilers roam freely on clean deep-litter bedding with natural daylight, fresh air, and constant access to clean water.",
    category: "Clean Housing & Hygiene",
  },
  {
    src: "/images/about/staff-weighing-broilers.jpg",
    alt: "Farm staff member weighing healthy organic broilers on a digital scale",
    title: "Honest Digital Weighing & Records",
    caption:
      "Every batch is weighed on our calibrated farm scale and logged by hand so you always get transparent, honest weights.",
    category: "Hands-On Care & Weighing",
    focusTop: true,
  },
  {
    src: "/images/about/dressed-whole-birds.jpg",
    alt: "Freshly dressed whole organic chickens thoroughly washed and cleaned",
    title: "Freshly Dressed, Spotless & Chemical-Free",
    caption:
      "Processed fresh each morning — thoroughly washed, cleanly dressed, and completely free from preservatives or artificial enhancers.",
    category: "Freshly Dressed Chicken",
  },
  {
    src: "/images/about/sanitizing-pen.jpg",
    alt: "Staff washing and sanitizing the concrete poultry house floor",
    title: "Strict Biosecurity & Pen Sanitization",
    caption:
      "Between flocks, our team scrubs and sanitizes every concrete floor and pen wall to keep disease out naturally.",
    category: "Clean Housing & Hygiene",
  },
  {
    src: "/images/about/staff-sunlit-pen.jpg",
    alt: "Smiling farm attendant holding a healthy organic broiler inside the sunlit pen",
    title: "Raised With Daily Care",
    caption:
      "Healthy, active birds raised by dedicated farm attendants who monitor feed, water, and comfort every single day.",
    category: "Hands-On Care & Weighing",
    focusTop: true,
  },
  {
    src: "/images/about/fresh-dressed-closeup.jpg",
    alt: "Close-up of clean, freshly dressed organic chicken ready for portioning",
    title: "Clean, Natural Skin & Firm Meat",
    caption:
      "Natural grain and herbal nutrition produces firm, flavorful chicken with clean skin — never water-injected or bleached.",
    category: "Freshly Dressed Chicken",
  },
  {
    src: "/images/about/poultry-house-scale.jpg",
    alt: "Inside the poultry pen showing the digital scale, feeders, drinkers, and healthy flock",
    title: "Clean Feeders & Fresh Water Stations",
    caption:
      "Multiple clean feeding and drinking stations ensure every bird grows evenly without crowding or stress.",
    category: "Clean Housing & Hygiene",
  },
  {
    src: "/images/about/staff-inspecting-flock.jpg",
    alt: "Farm attendant inspecting live broilers next to the digital scale inside the pen",
    title: "Health & Weight Checks at Every Stage",
    caption:
      "Regular hands-on inspections keep our flock strong without relying on routine antibiotics or synthetic boosters.",
    category: "Hands-On Care & Weighing",
    focusTop: true,
  },
  {
    src: "/images/about/clean-chicken-prep.jpg",
    alt: "Close-up of freshly cleaned and dressed organic chicken portions",
    title: "Ready for Your Kitchen",
    caption:
      "Carefully cleaned, rinsed, and prepared to your cut preference so you can cook straight away with confidence.",
    category: "Freshly Dressed Chicken",
  },
  {
    src: "/images/about/poultry-pen-mesh.jpg",
    alt: "View through wire mesh into the airy, naturally lit poultry pen",
    title: "Airy Mesh-Screened Housing",
    caption:
      "Open wire-mesh walls let fresh Lagos breezes flow through while keeping predators and pests safely outside.",
    category: "Clean Housing & Hygiene",
  },
  {
    src: "/images/about/staff-care-broiler.jpg",
    alt: "Farm attendant checking a healthy broiler near the weighing station",
    title: "Individual Bird Quality Check",
    caption:
      "Before any bird is selected for an order, our team checks its vitality, cleanliness, and target weight.",
    category: "Hands-On Care & Weighing",
    focusTop: true,
  },
  {
    src: "/images/about/heritage-rooster.jpg",
    alt: "Farm attendant holding a healthy brown heritage rooster outdoors at the farm",
    title: "Healthy Heritage & Layer Stock",
    caption:
      "Alongside our fast-growing organic broilers, we care for hardy, vibrant heritage birds in open-air pens.",
    category: "Farm Overview",
    focusTop: true,
  },
  {
    src: "/images/about/farm-flyer.jpg",
    alt: "Hacienda's Farm official overview flyer showing organic chicken, broilers, turkey, fish, and Lagos address",
    title: "Hacienda's Farm — Quality & Quantity",
    caption:
      "Organic chicken, 4-week broilers, turkey, fish production, and halal-processed poultry — delivered swiftly across Lagos.",
    category: "Farm Overview",
    isGraphic: true,
  },
];

const galleryCategories: GalleryCategory[] = [
  "All",
  "Clean Housing & Hygiene",
  "Hands-On Care & Weighing",
  "Freshly Dressed Chicken",
  "Farm Overview",
];

export default function About() {
  const { siteSettings } = useStore();
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visiblePhotos =
    activeCategory === "All"
      ? farmGallery
      : farmGallery.filter((photo) => photo.category === activeCategory);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setLightboxIndex(null);
      } else if (event.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (event.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, visiblePhotos.length]);

  const activePhoto = lightboxIndex !== null ? visiblePhotos[lightboxIndex] : null;

  return (
    <div className="site-shell">
      <Navbar />

      <main>
        <div className="page-header">
          <div className="page-width">
            <div className="breadcrumb-row">
              <Link href="/">Home</Link>
              <span>/</span>
              <span>About</span>
            </div>
            <h1>About Hacienda&apos;s Farm</h1>
            <p>
              Fresh, clean organic chicken raised with care in Obadore, Lagos — delivered straight
              from our farm to your kitchen.
            </p>
          </div>
        </div>

        <div className="page-width about-page-body">
          <div className="about-story-grid">
            <div className="about-story-copy">
              <span className="eyebrow">OUR STORY</span>
              <h2>Clean organic chicken, raised the right way.</h2>
              <p>
                Hacienda&apos;s Farm was built on a straightforward promise: families and kitchens
                in Lagos deserve fresh, clean organic chicken without the stress of open markets,
                uncertain bird health, or messy preparation.
              </p>
              <p>
                Located at <strong>{siteSettings.farmLocation}</strong>, we raise healthy broilers
                and layers in clean, well-ventilated pens on natural grain feed. Every dressed bird
                is prepared fresh each morning, thoroughly cleaned, and cut to your preference.
              </p>

              <div className="about-address-chip">
                <MapPin size={15} />
                <span>{siteSettings.farmLocation}</span>
              </div>

              <div className="about-cta-row">
                <Link href="/shop" className="primary-button">
                  Shop Organic Chicken <ArrowRight size={15} />
                </Link>
                <Link href="/contact" className="outline-button">
                  Contact &amp; Directions
                </Link>
              </div>
            </div>

            <div className="about-image-frame">
              <img
                src="/images/farm-flock.jpg"
                alt="Healthy organic chickens at Hacienda's Farm in Obadore, Lagos"
              />
            </div>
          </div>

          <section className="about-pillars-section">
            <div className="section-heading-row" style={{ marginBottom: "24px" }}>
              <div>
                <span className="eyebrow">OUR STANDARDS</span>
                <h2>Four things we never compromise on.</h2>
              </div>
            </div>

            <div className="about-pillars-grid">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div className="pillar-card" key={pillar.title}>
                    <span className="standard-icon">
                      <Icon size={18} />
                    </span>
                    <h3>{pillar.title}</h3>
                    <p>{pillar.text}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="about-gallery-section" aria-label="Inside Hacienda's Farm">
            <div className="about-gallery-header">
              <div>
                <span className="eyebrow">
                  <Sparkles size={12} /> INSIDE OUR FARM
                </span>
                <h2>Real pens, real people, truly organic chicken.</h2>
                <p className="about-gallery-subtitle">
                  Take a transparent look inside our Obadore farm — from sanitized, airy pens and
                  honest digital weighing to freshly dressed, chemical-free chicken ready for your
                  kitchen.
                </p>
              </div>
            </div>

            <div className="about-gallery-filters" role="tablist" aria-label="Filter farm photos">
              {galleryCategories.map((category) => {
                const count =
                  category === "All"
                    ? farmGallery.length
                    : farmGallery.filter((p) => p.category === category).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === category}
                    className={`about-filter-pill ${
                      activeCategory === category ? "is-active" : ""
                    }`}
                    onClick={() => {
                      setActiveCategory(category);
                      setLightboxIndex(null);
                    }}
                  >
                    <span>{category}</span>
                    <span style={{ opacity: 0.78 }}>({count})</span>
                  </button>
                );
              })}
            </div>

            <div className="about-gallery-grid">
              {visiblePhotos.map((photo, idx) => (
                <button
                  key={photo.src}
                  type="button"
                  className="about-photo-card"
                  onClick={() => setLightboxIndex(idx)}
                >
                  <div className="about-photo-media">
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      loading="lazy"
                      className={`${photo.focusTop ? "is-top" : ""} ${
                        photo.isGraphic ? "is-graphic" : ""
                      }`.trim()}
                    />
                    <span className="about-photo-zoom" aria-hidden="true">
                      <Expand size={14} />
                    </span>
                  </div>
                  <div className="about-photo-body">
                    <span className="about-photo-tag">{photo.category}</span>
                    <h3>{photo.title}</h3>
                    <p>{photo.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <div className="about-bottom-banner">
            <div>
              <span className="eyebrow">
                <Leaf size={12} /> READY TO ORDER?
              </span>
              <h3>Taste the difference of fresh, clean organic chicken.</h3>
            </div>
            <Link href="/shop" className="primary-button">
              Browse the Farm Stand <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </main>

      {activePhoto && lightboxIndex !== null && (
        <div
          className="about-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setLightboxIndex(null)}
        >
          <div className="about-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="about-lightbox-close"
              aria-label="Close photo"
              onClick={() => setLightboxIndex(null)}
            >
              <X size={18} />
            </button>

            <div className="about-lightbox-stage">
              <img src={activePhoto.src} alt={activePhoto.alt} />
              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="about-lightbox-nav prev"
                    aria-label="Previous photo"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="about-lightbox-nav next"
                    aria-label="Next photo"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % visiblePhotos.length)
                    }
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="about-lightbox-caption">
              <div className="about-lightbox-meta">
                <span className="about-photo-tag">{activePhoto.category}</span>
                <span className="about-lightbox-counter">
                  {lightboxIndex + 1} / {visiblePhotos.length}
                </span>
              </div>
              <h3>{activePhoto.title}</h3>
              <p>{activePhoto.caption}</p>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
