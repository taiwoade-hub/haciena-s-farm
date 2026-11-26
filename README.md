# Hacienda's Farm — Organic Chicken & Farm Eggs Storefront

A modern, full-stack e-commerce web application for **Hacienda's Farm** in **Obadore, Lagos** — built for ordering fresh, hygienically dressed organic chicken, custom butcher cuts, farm-fresh eggs, and bulk event crates with same-day chilled Lagos delivery.

**Live Website:** [https://taiwoade-hub.github.io/haciena-s-farm/](https://taiwoade-hub.github.io/haciena-s-farm/)

---

## Highlights & Features

### Storefront & Shopping Experience
- **Clean Organic Catalog:** Browse live organic broilers, whole dressed chicken, prime cuts & gizzards, fresh farm eggs, smoked poultry, and bulk crates with instant search, category filters, and sorting.
- **Free Custom Butcher Cuts:** Customers can choose whole birds, 4 quarters, 8 family pieces, or curry cuts with optional preparation notes on each product page.
- **Tailored Mobile & Desktop Basket:**
  - **Desktop:** Slide-over basket drawer plus full basket view with delivery-area estimator and promo codes.
  - **Mobile:** Dedicated, clean full-page mobile basket (`/cart`) with pill quantity steppers, free-delivery progress tracker, and sticky checkout bar — paired with a clutter-free bottom navigation bar and non-duplicating mobile menu.
- **Streamlined Checkout:** Supports Cash / POS on Delivery, Direct Bank Transfer, and Paystack online checkout, with server-verified pricing, stock enforcement, and order confirmation receipts.

### Customer Accounts & Order Tracking
- **Smooth Authentication:** Animated Sign In / Sign Up transitions with persistent customer sessions across page refreshes until explicit sign-out.
- **Standalone My Orders Page (`/orders`):** Clean, dedicated order-tracking page across desktop, tablet, and mobile with status filters (*All*, *In Progress*, *Delivered*), a live 4-step preparation tracker (*Received → Dressing → Dispatch → Delivered*), and one-tap reordering.
- **Customer Dashboard (`/dashboard`):** Manage saved items, active promo codes, and saved Lagos delivery details.

### Operations & Admin Portal
- **Private Operations Console:** Hidden behind a configurable non-standard route (standard `/admin` paths return `404`), protected by multi-factor access-key verification, strict rate limiting, automatic logout on page refresh, and a hard cap of 2 administrator accounts.
- **Real-Time Order Dispatch:** Live unattended-order alert badges, bank transfer verification, and one-click order status updates synced directly to customer order tracking.
- **Drag-and-Drop Media & Catalog Control:** Manage products, stock levels, pricing, categories, promotional banners, homepage hero content, delivery zones, promo codes, and store settings using a clean drag-and-drop image uploader with strict MIME/size validation.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 7, Tailwind CSS v4, Framer Motion, Wouter, Lucide Icons, Sonner |
| **Backend** | Node.js, Express, tRPC, `scrypt` password hashing, timing-safe token & access-key verification |
| **Testing & Tooling** | Vitest, TypeScript (`tsc --noEmit`), Prettier, `gh-pages` |

---

## Project Structure

```text
hadienas/
├── client/
│   ├── index.html                 # Entry HTML & favicons
│   ├── public/                    # Brand logo, favicons, and farm photography
│   └── src/
│       ├── components/            # Navbar, MobileNav, Footer, CartDrawer, ProductCard, AdminImageDropzone
│       ├── contexts/              # AuthContext, StoreContext, CartContext, ThemeContext
│       ├── pages/                 # Home, Shop, ProductDetail, CartPage, Checkout, OrdersPage,
│       │                          # UserDashboard, AuthPage, About, Contact, OrderSuccess, SuperAdmin
│       └── index.css              # Design tokens, responsive layouts, and component styling
├── server/
│   ├── _core/                     # Express server, security headers, Vite middleware
│   ├── database.ts                # Auth, sessions, rate limiting, server-verified orders & store API
│   └── database.test.ts           # Auth isolation, anti-tampering, and role-cap integration tests
├── shared/
│   └── defaultStore.ts            # Shared catalog, categories, delivery zones, and store types
└── vite.config.ts                 # Vite config + GitHub Pages subpath & 404 SPA fallback plugin
```

---

## Getting Started

### Prerequisites
- **Node.js** `18+`
- **pnpm** `10+` (or `npm`)

### Install Dependencies
```bash
pnpm install
```

### Run Locally (Full-Stack Dev Server)
```bash
pnpm dev
```
The app starts at `http://localhost:3014`.

### Typecheck & Run Tests
```bash
pnpm check
pnpm test
```

### Production Build & Deployment
Build for full-stack Node hosting:
```bash
pnpm build
pnpm start
```

Deploy static storefront to **GitHub Pages**:
```bash
npm run deploy
```

---

## Environment Configuration (Optional)

For custom production deployments, you can override defaults via environment variables:
- `PORT` — Server listening port (default: `3014`)
- `VITE_ADMIN_PATH` — Custom private route path for the operations portal
- `ADMIN_ACCESS_KEY` — Server-verified security access key for administrator sign-in
- `VITE_BASE_PATH` — Subpath base URL when hosting under a repository path (e.g. `/haciena-s-farm/`)

---

## Contact

**Hacienda's Farm** — 18, Oyetunde Adeboyege St., Obadore, Lagos.
