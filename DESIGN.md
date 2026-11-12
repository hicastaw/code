---
name: Nova
description: Vietnamese electronics store where every page is one interface class of the course design, built only from MUI components and dressed as the product box.
colors:
  cobalt: "#2b44d6"
  cobalt-deep: "#1f33a8"
  cobalt-light: "#4a5fe0"
  cobalt-tint: "#eef1fd"
  cobalt-tint-hover: "#e1e6fb"
  cobalt-pale: "#c7d0ff"
  ink: "#111418"
  ink-soft: "#30353d"
  muted: "#5c6370"
  carton-white: "#ffffff"
  photo-stage: "#fafafa"
  soft: "#f1f3f5"
  hairline: "#e1e4e8"
  field-hover: "#9aa1ab"
  star-amber: "#e08a00"
  ok: "#047857"
  ok-bg: "#e6f6ef"
  error: "#c81e1e"
  error-bg: "#fdecec"
  error-line: "#f7c6c6"
  warn: "#8a5300"
  warn-bg: "#fbf3e4"
typography:
  display:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "40px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
  price-lg:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "28px"
    fontWeight: 700
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  price:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  body:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 500
    lineHeight: 1.5
  meta:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label-caps:
    fontFamily: "Inter, Roboto, Segoe UI, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    letterSpacing: "0.06em"
  mono:
    fontFamily: "Roboto Mono, Consolas, monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  box: "4px"
  control: "6px"
  none: "0px"
spacing:
  xs: "4px"
  sm: "8px"
  grid-gap: "10px"
  card: "14px"
  md: "16px"
  lg: "24px"
  section: "32px"
  hero: "36px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.carton-white}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "42px"
    typography: "{typography.body}"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-deep}"
  button-outline:
    backgroundColor: "{colors.carton-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 18px"
    height: "42px"
  button-outline-hover:
    backgroundColor: "{colors.soft}"
  button-dark:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.carton-white}"
    rounded: "{rounded.box}"
    padding: "0 16px"
    height: "34px"
  button-ghost:
    backgroundColor: "{colors.carton-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "0 12px"
    height: "34px"
  text-field:
    backgroundColor: "{colors.carton-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  header-search:
    backgroundColor: "{colors.carton-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "46px"
  product-card:
    backgroundColor: "{colors.carton-white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.box}"
    padding: "{spacing.card}"
  side-menu-item-selected:
    backgroundColor: "{colors.cobalt-tint}"
    textColor: "{colors.cobalt}"
  status-chip:
    rounded: "{rounded.box}"
    height: "24px"
    typography: "{typography.mono}"
  code-card:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.cobalt-pale}"
    rounded: "{rounded.box}"
    padding: "20px"
---

# Design System: Nova

## Overview

**Creative North Star: "The Product Box"**

Every page reads like the white carton an electronic device ships in: the real product photo on the front face, the spec label printed on the side, one cobalt sleeve as the brand. The ground is white, boxes are drawn with hairline edges, text and prices are printed in ink, and a single cobalt does every job a brand colour does: the primary action, selection, focus, the sleeve column and the square after the wordmark. It refuses the coloured retail header band and the promo-banner storefront.

The storefront is dense and calm, a shelf of boxes in a five-column grid; the office pages (sales, warehouse, admin) live in the same white world, with the cobalt sleeve running down their side menu. Hierarchy comes from size and weight of one family, Inter, never from colour fields. Product data stays in the English of the dataset; every piece of interface copy is Vietnamese.

The system is also a course artifact: each page is exactly one interface class of the analysis/design model, built only from MUI components, and every control carries the attribute it shows. The design-mapping overlay is part of the visual system, not a debugging aid.

**Key Characteristics:**
- White carton ground with hairline box edges; depth by line, not by shadow.
- Ink for text, prices and the 2px header search frame; cobalt as the only brand and action colour.
- Product cards are boxes: photo stage, ink rule, caps side label, two-line name, ink bold price.
- The spec table is printed as a 2px ink box label.
- 4px corners on boxes, 6px on buttons and fields; the wordmark square and sleeve are square.
- Amber rating stars are the single allowed non-cobalt accent; state colours appear only in chips and alerts.

## Colors

One saturated hue on white and ink, with state colours confined to small status surfaces.

### Primary
- **Sleeve Cobalt** (cobalt): primary buttons, the hero sleeve column (28px), the office side-menu sleeve, the square after the "nova" wordmark, focus outline (2px, offset 2px), focused field border, input caret, links and icons in the delivery box, progress bar, active and completed stepper icons, selected pagination.
- **Cobalt Deep** (cobalt-deep): primary button hover and the info/status ink (confirmed, packed, in delivery; neutral outMessage notes).
- **Cobalt Tint** (cobalt-tint): the only tinted surface: selected side-menu item, selected variant and payment option, info chip and note background, design-mapping tags. Its hover/selection step is cobalt-tint-hover, also used for text selection and the header search focus ring.
- **Pale Cobalt** (cobalt-pale): mono code readouts (order code, tracking code) printed on ink code cards, and the wordmark square when drawn on a dark ground.

### Tertiary
- **Rating Amber** (star-amber): filled MUI Rating stars only; empty stars are hairline. It never appears on buttons, prices, surfaces or text.

### Neutral
- **Print Ink** (ink): all body text, headings, prices (card and detail), the 2px header search frame, the ink rule under each card photo, the spec table frame, outline-button borders, the dark "Tìm" button, avatars, tooltips, the code cards.
- **Ink Soft** (ink-soft): unselected side-menu items, header icon buttons, plain chip text.
- **Muted Grey** (muted): secondary text, placeholders, the caps side label, table head text.
- **Carton White** (carton-white): page ground, header, category row, cards, fields, footer.
- **Photo Stage** (photo-stage): the faint grey stage behind hero and gallery photos and thumbnails, table heads, Facts panels, the bottom footer strip.
- **Soft** (soft): hover fill of outline buttons and menu items, plain chips, empty-state icon tiles, the close button of dialogs.
- **Hairline** (hairline): every box edge, divider, table rule, header and category-row bottom border, unselected variant border, empty stars.
- **Field Hover** (field-hover): field border on hover, scrollbar thumb, dashed upload border at rest.

### State
- **ok / ok-bg**: delivered, active, success chips and success notes.
- **error / error-bg / error-line**: cancelled, locked, failed chips, error alerts, out-of-stock badge, the danger button (tinted at rest, solid error on hover).
- **warn / warn-bg**: pending payment, pending confirmation, pending chips.

### Named Rules
**The One Sleeve Rule.** Cobalt is the only brand and action colour. No second accent: no red for sale, no green for buy, no gradient. Prices are ink, never cobalt.

**The Tint-Means-Selected Rule.** The only tinted surface is cobalt-tint, and it means selected, informational, or design-mapping. Sections and cards are never tinted for decoration.

**The Star Exception Rule.** Amber exists for rating stars and nothing else.

## Typography

**Display Font:** Inter (with Roboto, Segoe UI, Arial, sans-serif), weights 400, 500, 600, 700
**Body Font:** Inter
**Label/Mono Font:** Roboto Mono (with Consolas), only for interface-class names, SKUs, order and tracking codes, and design-mapping tags.

**Character:** One neutral, screen-built grotesque (the face of Tiki and Shopify's admin) carries everything, so prices, SKUs and tables read cleanly; hierarchy comes from a fixed role scale, never from ad-hoc sizes. Chosen by the user on 08/11/2026 from a five-face specimen (Be Vietnam Pro, Inter, IBM Plex Sans, Plus Jakarta Sans, Archivo).

### Hierarchy
The whole UI uses ten sizes: 40, 28, 24, 20, 18, 16, 15, 14, 13, 12 (plus the 10.5px mapping tag).
- **Display** (700, 40px desktop / 28px mobile, 1.1, -0.03em): the storefront hero headline only, balanced wrap.
- **Headline** (700, 28px / 24px mobile, 1.2, -0.02em): every page title (one h1 per page, PageHead or MUI h3/h4); dialog titles are 24px.
- **Section title** (700, 20px, -0.01em): sentence-case section titles ("Sản phẩm nổi bật", "Thông số kỹ thuật"), with a muted 13px note on the right.
- **Title** (600, 16px, 1.4): card and section headings; the product name on the detail page is 20px / 18px mobile, 600.
- **Price** (700, 18px card / 28px detail, tabular numbers): always ink.
- **Body** (400, 15px, 1.55; description 1.7): measure stays under 75 characters.
- **Body small / UI** (500, 14px): menus, tables, buttons (600, 14px; large 15px), category row.
- **Meta** (400, 13px, muted): notes, helper text, dates.
- **Label caps** (600, 12px, 0.06em, uppercase, muted): only the "CATEGORY · BRAND" side label of a product card.

Small text is never 700: names and labels at 12-14px use 600. Secondary text is coloured through `sx` (`color: "text.secondary"`); the Typography `color` prop is not used.

### Named Rules
**The Sentence-Case Rule.** Titles, buttons and tabs are sentence case (MUI button textTransform none). Uppercase is reserved for the card side label.

**The Tabular Price Rule.** Prices, quantities, table cells and chips use tabular numbers.

## Layout

MUI `lg` container (1200px content, visible at 1440px with wide margins). The shop shell stacks a sticky white header (68px desktop: wordmark left, ink-framed search up to 640px, cart and account right), a 10-name category row (desktop only), the page, and a white footer with a 4-column grid over a photo-stage strip that names the interface class.

The product grid is 2 / 3 / 4 / 5 columns (xs / sm / md / lg) with a 10px gap. Card padding is 14px. Sections sit 32px apart. The storefront hero is a box 300px tall: 28px cobalt sleeve, photo stage, copy column (36px padding) ending in a three-cell fact row under a 2px ink rule. The detail page is a 7fr / 5fr split with sticky gallery and buy panel at desktop.

The office shell shares the white header and adds a 264px sticky side menu at `lg`, which collapses to a horizontal menu row with a 4px cobalt top edge below `lg`. Main content pads 16px / 32px.

On mobile the header wraps: the search field drops to a full-width second row; the category row hides; the hero sleeve becomes a 12px top band.

## Elevation & Depth

Flat. Boxes are separated by hairline borders (1px hairline) and, on hover or focus of a product card, by the edge turning ink. Shadows appear only on floating layers: dialogs and the error snackbar use one deep, soft drop. The cobalt sleeves are drawn as inset box-shadows, which is a fill technique, not depth.

### Shadow Vocabulary
- **Pop** (`box-shadow: 0 24px 60px -16px rgba(17, 24, 39, 0.35)`): dialogs and the top error snackbar only.

### Named Rules
**The Edge-Not-Shadow Rule.** A box at rest has a hairline edge and no shadow; its hover state darkens the edge to ink. Shadows belong to things that float above the page.

## Shapes

Nearly square: 4px on boxes (cards, papers, chips, alerts, table frames, thumbnails, the dark search button), 6px on buttons, fields, the header search, dialogs, variant toggles and tooltips. The cobalt sleeve, the wordmark square and the ink rule are hard-edged rectangles. Dashed borders mark two things only: empty states (hairline dashes) and the image drop zone (2px field-hover dashes, ink on drag).

## Components

### Buttons
Printed, flat and plain; sentence-case bold labels.
- **Shape:** gently squared (6px), heights 34 / 42 / 52px (small / medium / large).
- **Primary:** cobalt fill, white text, 18px side padding; hover cobalt-deep. Used for the one main action of a view (add to cart, place order, search in the office).
- **Outline (secondary):** white with a 1px ink border and ink text; hover fills soft. Used for alternative actions such as the image and voice search modes.
- **Dark:** ink fill, white text, hover black; the "Tìm" button inside the header search (34px, 4px corners).
- **Ghost:** white with a hairline border, hover ink border; low-priority toggles like "Xem thêm".
- **Danger:** error-bg fill, error text and error-line border, turning solid error on hover.
- **Focus:** 2px cobalt outline, offset 2px. No elevation, ripple disabled only in screenshots.

### Chips
- **Style:** MUI small Chip, 24px tall, 4px corners, 12px weight 500, no border.
- **State palette:** warn (pending), cobalt-tint with cobalt-deep (confirmed, packed, in delivery), ok (delivered, active, success), error (cancelled, locked, failed), soft with ink-soft (plain counts).

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** carton-white; photo-stage for photo, gallery and fact panels.
- **Shadow Strategy:** none at rest (see Elevation & Depth).
- **Border:** 1px hairline; product cards turn ink on hover/focus.
- **Internal Padding:** 14px on product cards, 16-20px on panels, 28-32px in dialogs.

### Inputs / Fields
- **Style:** MUI outlined TextField with a shrunk label (weight 500), white fill, hairline border, 6px corners.
- **Focus:** border becomes cobalt at 1.5px; caret is cobalt.
- **Hover:** border field-hover.
- **Error:** inline FormError alert next to the submit button for form views; other views use the top snackbar.

### Navigation
- **Header:** white, hairline bottom border, wordmark "nova" (30px, 800, -0.04em) with a 10px cobalt square.
- **Category row:** 10 names, 14px weight 600 ink, hover cobalt, no underline.
- **Breadcrumbs:** 13.5px muted with "›", last crumb bold ink.
- **Office side menu:** 264px column with the 28px cobalt sleeve on its left edge; items 14.5px weight 500 ink-soft, hover soft, selected cobalt-tint fill with cobalt bold text.

### Header Search (signature)
A 46px white field with a 2px ink frame and 6px corners holding a search icon, the keyword input, mic and camera icon buttons, and the ink "Tìm" button. Focus adds a 3px cobalt-tint-hover ring. It is the primary action of the storefront and carries all three search modes.

### Product Card (signature)
The box: square photo (contain, white stage, slow 1.04 zoom on hover), a 1px ink rule, the caps side label "CATEGORY · BRAND" in muted, a two-line clamped name (14px, 500), the ink price (19px, 800) with "Từ" when there are several variants, and a muted variant count. Out-of-stock shows an error badge in the photo's top-left corner.

### Spec Table (signature)
"Thông số kỹ thuật" is printed as the side label of the box: a small MUI Table inside a 2px ink frame with 4px corners and hairline row rules.

### Ink Code Card
Order and tracking codes are shown on an ink card (4px corners, no border) with the code in Roboto Mono, 26-28px bold, wide tracking, in pale cobalt.

### Design-Mapping Tag
When "Ánh xạ thiết kế" is on, every attribute shows a tag: Roboto Mono 10.5px, cobalt text on cobalt-tint, 1px dashed ink border, 2px corners. The toggle is an ink extended Fab bottom-right with a status dot (cobalt on, muted off).

## Do's and Don'ts

### Do:
- **Do** build every element from MUI components; no raw HTML elements for UI.
- **Do** make each page exactly one interface class with exactly its attributes: every control carries `data-attr`, every attribute has its `<T>` mapping tag, and any change to a class or attribute is logged in `tieu_luan/notes/design-changes.md`.
- **Do** write UI copy in Vietnamese and keep product names, descriptions and reviews in the dataset's English.
- **Do** keep cobalt (#2b44d6) as the only action colour and print prices in ink.
- **Do** draw boxes with 1px hairline edges and 4px corners; buttons and fields at 6px.
- **Do** show product photos on white or photo-stage with `contain`, never cropped.
- **Do** use the amber MUI Rating stars for ratings and the state chip palette for order, account and payment status.
- **Do** respect reduced motion: entrance (rise, 360ms, 35ms stagger), ripple and wave animations switch off.

### Don't:
- **Don't** invent claims, discounts, prices, ratings or counts; every number shown comes from the data.
- **Don't** add eyebrows or kickers above titles; the caps style belongs to the card side label only.
- **Don't** use gradients, glows, or a coloured header band.
- **Don't** introduce a second accent colour; amber is for stars, state colours are for chips and alerts.
- **Don't** tint sections or cards for decoration; cobalt-tint means selected or informational.
- **Don't** put shadows on resting boxes or use shadow as a hover effect; hover darkens the edge to ink.
- **Don't** uppercase buttons, tabs or titles.
