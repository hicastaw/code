# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
- **Customers** of Nova, a Vietnamese online retailer of consumer electronics (phones, headphones, speakers,
  smartwatches, tablets, cameras, keyboards, mice, laptops, power banks). They search, compare variants, add to the
  cart, check out with VNPay or cash on delivery, and follow the result.
- **Sales Staff** confirm or cancel pending orders; **Warehouse Staff** pick, pack, weigh and hand parcels to GHN;
  the **Administrator** manages staff accounts. All roles share one login page.
- The site is judged by the course lecturer at the individual demos (12/11 and 19/11/2026). It must work like a real
  shop that customers and staff use for real: complete, polished, distinctive, and above all faithful to the design.

## Product Purpose
Nova is the working system of a course essay (PTTKHTTM, PTIT) whose Chapter 4 designs 23 interface classes in five
modules (Search Products, Place Order, Process Order, Fulfil Order, Manage Staff Accounts). The web app shows each
interface class as one page; success is a complete purchase-to-delivery flow that a lecturer can trace back to the
design class diagrams.

## Positioning
- **Multimodal search (AI-2):** keyword, image (MobileNet v2, similarity ≥ 0.65) and Vietnamese voice (Web Speech API).
- **Trained recommendations (AI-1):** item-based collaborative filtering trained on 111,072 real purchases; beats the
  popular-products baseline (P@10 0.0209 vs 0.0156, NDCG@10 0.0898 vs 0.0708).
- **Design-to-code traceability:** every page is the component of the interface class with the same name; the
  "Ánh xạ thiết kế" toggle shows the attribute name next to each control.
- **Real data:** 300 products, 49,232 customers and their ratings and reviews from Amazon Reviews 2023.

## Operating Context
- Shown live in a browser at `http://localhost:3000` (`npm run web`), on a laptop, often projected.
- The four demo accounts are offered on the login page (an.nv, dung.pt, binh.tt, admin).
- VNPay runs as a local simulator and GHN in sandbox mode when no merchant account is configured.
- Screens are also captured into Chapter 5 (Code Demo) of the essay at 1440 × 900.

## Capabilities and Constraints
- **Only MUI components** (`@mui/material`, `@emotion/react`, `@emotion/styled`) on top of React 19 + Vite. No raw HTML
  or SVG elements in the page code and no other UI library (no icon packages).
- **Must match the design:** each page component maps 1:1 to its interface class; its controls are exactly the
  class attributes (in/out/sub/inout/outsub) and carry `data-attr`. No attribute may be added or removed without an
  entry in `tieu_luan/notes/design-changes.md`. Page layout (header, side menu) is not an interface class (D3).
- All business logic lives in the generated classes under `src/`; the UI only renders the server snapshot and sends
  button presses.
- UI copy is Vietnamese; product names, descriptions and reviews stay in the original English of the dataset.

## Brand Commitments
- Name **Nova**.
- Visual direction (user decision, 08/11/2026): "the product box", a white, calm store that reads like the carton a
  device ships in, one cobalt brand colour, ink prices. It replaced the amber category-standard look (too close to
  Thế Giới Di Động) and the navy "Đêm sao" skin (too many competing colours). Never copy a competitor's logo, name or
  brand colours.

## Evidence on Hand
- Product photos: `public/products/amz/` (300, real). Catalogue, purchases, reviews, model: `db/amazon-*.json`.
- AI-1 evaluation: README and essay Table 4.20. Design: `tieu_luan/latex/figures/layer-*.png`, `design-class.png`.
- Absent and not to be invented: stock levels (set equally by the import), testimonials, sales figures.

## Product Principles
1. The design is the contract: a page shows its class, all of it, and nothing the class does not have.
2. Every flow finishes: no dead end between search and delivered parcel, for any role.
3. AI is visible where it acts: search modes and "similar products" are first-class, never hidden.
4. Real data stays honest: no fabricated claims, ratings or stock signals.
