# Hadienas Farm — Implementation Plan

## Product scope

Build a polished, responsive public storefront for Hadienas Farm, a premium poultry sales and delivery business serving Nigeria. The first release is a storefront experience with believable catalogue content, category discovery, cart interactions, ordering guidance, bulk-order lead capture CTA, and trust-building content. The initialized backend and database remain available for future catalogue, inventory, account, delivery, payment, and admin workflows.

## Implementation approach

- Use the existing React/Vite starter and keep the public page in `client/src/pages/Home.tsx` with reusable data structures for categories, products, benefits, steps, and testimonials.
- Keep the first release intentionally front-end focused: local sample product data, category filtering, search field, cart count, cart drawer, add-to-cart feedback, and a bulk-order call-to-action.
- Use local image assets in `client/public/images/` so the preview does not depend on third-party image hosts.
- Keep routing simple with the existing Wouter setup and declare the home route in `public/manus-routes.json`.
- Preserve the supplied Express/tRPC/Drizzle structure for a later backend phase; no mock database writes are needed for this storefront pass.

## Design direction

### Design Movement

Editorial farm-to-table commerce: quiet luxury and modern grocery utility, expressed through generous margins, tactile photography, and confident but restrained green accents.

### Core Principles

1. Make the buying path obvious: browse, choose, add, deliver.
2. Use photography and typography as the primary brand expression.
3. Keep green for actions, trust cues, and key brand moments.
4. Use motion to create rhythm and feedback, never distraction.

### Color Philosophy

Warm off-white surfaces create a calm, hygienic base. Deep evergreen establishes trust and agricultural provenance, while a brighter leaf green is reserved for actions and active states. Ink-like charcoal keeps the interface editorial and legible.

### Layout Paradigm

A split editorial composition anchors the hero and alternates full-width bands with asymmetric content blocks. Product rows are compact, while image-led category cards and offset callouts create a less generic storefront rhythm than a centered grid-only layout.

### Signature Elements

- A circular leaf-and-wing brand mark paired with a compact wordmark.
- Olive “fresh today” availability chips and small eyebrow labels.
- Softly rounded image frames with a thin inner border, echoing farm packaging and produce labels.

### Interaction Philosophy

Every interactive element should communicate its state clearly. Buttons use concise action copy, filters update the visible catalogue immediately, the cart count responds to each add, and the cart drawer keeps the next step one click away.

### Animation

Use short fade-up reveals on section entry, gentle image scale on hover, and a small cart pulse when a product is added. Avoid perpetual motion, parallax, gradients, glowing buttons, or animation that delays ordering.

### Typography System

Use Manrope for wordmarks, display headings, prices, and high-confidence labels. Use DM Sans for body copy, metadata, navigation, and utility text. Headings are compact and editorial rather than oversized; product prices and delivery cues get the strongest contrast.

### Brand Essence

Premium poultry, made easy to order and dependable to receive. Personality: fresh, assured, neighbourly.

### Brand Voice

Headlines are direct and warm. CTAs say exactly what happens next.

- “Fresh poultry. Quality you can trust.”
- “Choose your cut. We’ll handle the rest.”

### Wordmark & Logo

A minimal circular badge combines a leaf vein with a simplified poultry wing. The wordmark sits beside it in a compact, slightly tracked uppercase treatment so the brand reads like a considered food label, not a generic marketplace.

### Signature Brand Color

Hadienas Leaf — `#356B45`, used as the ownable action and trust color.

## Project structure

- `client/src/pages/Home.tsx`: public storefront UI, local content data, interaction state, and section composition.
- `client/src/index.css`: design tokens, responsive layout, typography, motion, and component styling.
- `client/src/App.tsx`: route composition and providers.
- `client/public/images/`: selected poultry and farm imagery used by the storefront.
- `client/public/manus-routes.json`: declared page route manifest.
- `server/`, `drizzle/`: initialized platform foundation reserved for the next phase of catalogue, account, delivery, payment, and admin implementation.
