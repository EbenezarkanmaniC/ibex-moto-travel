# IbexMoto Global Explorations

A static HTML/CSS/JS website for **IbexMoto** — a premium motorcycle tour operator specialising in Ladakh and Himalayan expeditions. Hosted on [Vercel](https://vercel.com) at [ibexmoto.com](https://ibexmoto.com).

---

## Table of Contents

- [Project Overview](#project-overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Pages & Routes](#pages--routes)
- [Key Features](#key-features)
- [Getting Started (Local Dev)](#getting-started-local-dev)
- [Deployment](#deployment)
- [CSS Architecture](#css-architecture)
- [JavaScript Modules](#javascript-modules)
- [Images & Assets](#images--assets)
- [SEO & Performance](#seo--performance)
- [Known Conventions](#known-conventions)

---

## Project Overview

IbexMoto is a Ladakh-based motorcycle tour company. This website serves as the primary marketing and booking platform. It is a **zero-framework, hand-coded static site** — no React, Vue, or build steps. Every page is a plain `.html` file with shared components (header/footer) injected via lightweight vanilla JS.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Markup | Plain HTML5 |
| Styling | Custom CSS (`style.css`) + Bootstrap 5 grid (`boostrap.css`) |
| Animations | WOW.js + Animate.css |
| Sliders | Swiper.js |
| Lightbox | Fancybox |
| JS Utilities | jQuery (minimal usage) |
| Fonts / Icons | Custom icomoon icon font (`fonts/font-icons.css`) |
| Hosting | Vercel (static) |
| Routing | `vercel.json` rewrites + redirect rules |

---

## Project Structure

```
ibexmoto/
├── index.html                        # Home page (video hero)
├── aboutus.html                      # About Us (legacy; routed via /about)
├── bloggrid.html                     # Blog listing (routed via /journal)
├── 404.html                          # Custom 404 page
├── header.html                       # Shared header (injected via JS)
├── footer.html                       # Shared footer (injected via JS)
├── vercel.json                       # Routing, redirects, cache headers
├── robots.txt                        # Crawler permissions
├── sitemap.xml                       # XML sitemap
│
├── about/
│   └── index.html                    # About page (clean URL: /about/)
│
├── contact/
│   └── index.html                    # Contact page (/contact/)
│
├── tours/
│   ├── index.html                    # Tours listing (/tours/)
│   ├── ladhak-expedition/
│   │   └── index.html                # Ladakh Expedition detail (/tours/ladhak-expedition/)
│   └── himalayan-expedition/
│       └── index.html                # Himalayan Expedition detail (/tours/himalayan-expedition/)
│
├── journal/
│   ├── index.html                    # Journal/blog index (/journal/)
│   ├── timing-the-mountains/
│   ├── riding-two-up-guide/
│   ├── best-motorcycles-ladakh-expedition/
│   ├── acclimatization-at-high-altitude/
│   ├── essential-gear-ladakh-motorcycle-trip/
│   └── manali-leh-vs-srinagar-leh/
│
├── css/
│   ├── style.css                     # Main stylesheet (all custom styles)
│   ├── boostrap.css                  # Bootstrap 5 grid/utilities
│   ├── animate.css                   # WOW.js animations
│   └── swiper-bundle.min.css         # Swiper slider styles
│
├── js/
│   ├── main.js                       # Core JS: scroll, header, back-to-top, breadcrumbs
│   ├── shared-header.js              # Dynamically injects header.html into every page
│   ├── shared-footer.js              # Dynamically injects footer.html into every page
│   ├── swiper.js                     # Swiper instance configurations
│   ├── bootstrap.bundle.min.js       # Bootstrap JS bundle
│   ├── fancybox.umd.js               # Lightbox for image galleries
│   ├── jquery.min.js                 # jQuery
│   ├── swiper-bundle.min.js          # Swiper core
│   └── wow.min.js                    # WOW.js scroll animation trigger
│
├── fonts/
│   ├── font-icons.css                # icomoon icon font declarations
│   └── fonts.css                     # Web font face declarations
│
└── images/
    ├── backgrounds/                  # Section background images
    ├── banner/                       # Hero/banner images
    ├── icons/                        # SVG and PNG icon assets
    ├── locations/                    # Location/destination photos
    ├── logo/                         # Logo variants (webp, png, app icon)
    └── vacation/                     # Tour/expedition gallery images
```

---

## Pages & Routes

| Clean URL | File |
|---|---|
| `/` | `index.html` |
| `/about/` | `about/index.html` |
| `/contact/` | `contact/index.html` |
| `/tours/` | `tours/index.html` |
| `/tours/ladhak-expedition/` | `tours/ladhak-expedition/index.html` |
| `/tours/himalayan-expedition/` | `tours/himalayan-expedition/index.html` |
| `/journal/` | `journal/index.html` |
| `/journal/timing-the-mountains/` | `journal/timing-the-mountains/index.html` |
| `/journal/riding-two-up-guide/` | `journal/riding-two-up-guide/index.html` |
| `/journal/best-motorcycles-ladakh-expedition/` | `journal/best-motorcycles-ladakh-expedition/index.html` |
| `/journal/acclimatization-at-high-altitude/` | `journal/acclimatization-at-high-altitude/index.html` |
| `/journal/essential-gear-ladakh-motorcycle-trip/` | `journal/essential-gear-ladakh-motorcycle-trip/index.html` |
| `/journal/manali-leh-vs-srinagar-leh/` | `journal/manali-leh-vs-srinagar-leh/index.html` |

Legacy `.html` routes (e.g. `/blogdetail1.html`) are 301 redirected via `vercel.json`.

---

## Key Features

### Shared Header & Footer
`header.html` and `footer.html` are loaded dynamically by `shared-header.js` and `shared-footer.js` using synchronous `XMLHttpRequest`. This keeps markup DRY without a build step. The injected header has `id="header"` and is fully controllable via CSS and JS.

### Sticky Scroll Header
On scroll past 50px, `main.js` adds the `.scrolled` class to `#header`. Pages can override header styles (colour, weight) for their own hero context using inline `<style>` blocks scoped to `.header` and `.header.scrolled`.

### Home Page Hero Video
The home page uses a full-width autoplay video hero with a grey semi-transparent overlay (`rgba(80,80,80,0.45)`). Before scrolling, nav links, logo text, and the mobile toggle icon are rendered in `--three-color` (cream `#F0E7D2`) for readability against the dark video. After scrolling they revert to the standard dark colours.

### Tour Terms & Conditions Gate
Tour detail pages (`ladhak-expedition`, `himalayan-expedition`) include a booking modal with a scroll-to-unlock terms gate on **mobile only**. On desktop (≥768px), the checkbox is unlocked immediately when the modal opens. The reading progress bar and "Read till the end" prompt are hidden on desktop via CSS.

### Back-to-Top with Reading Progress
A circular progress ring (`.border-progress`) around the back-to-top button tracks page scroll position using a CSS custom property (`--progress-angle`). On desktop (≥768px) the ring is hidden; it is visible only on mobile.

### View Map Anchors
"View Map" buttons on tour pages use site-base-relative URL anchors (`tours/ladhak-expedition/#tour-map`) to keep the correct tour path on production and GitHub Pages.

### Java Brochure Requests
The Java page has an inline **Get Your Broucher** card instead of a booking form or brochure popup. It collects solo rider/with pillion, the primary traveller's name and age (18+), optional pillion name and age when applicable, preferred itinerary direction(s), motorcycle choice, location, email, an international WhatsApp number, and explicit, unchecked-by-default consent to brochure-related communication. A motorcycle photo carousel above the exclusions is display-only; the actual choice is made in the form. After the server acknowledges saving the details, WhatsApp opens a structured message containing the details and request reference. The visitor must press **Send**.

**Deployment prerequisite:** Update the existing Google Apps Script web app with [lead-webhook.gs](./lead-webhook.gs) and deploy a new version of its existing deployment before publishing the frontend. Keep the configured web app URL unchanged. It must allow public requests; test both GET and POST from the deployed site. The frontend requires `supports_brochure_requests` and `supported_brochure_form_versions` to include version 4 before submitting, so an older deployment cannot silently discard the new fields. Versions 2 and 3 remain supported. It requires a readable JSON acknowledgement and reports errors rather than claiming an unconfirmed save.

The script uses the **Broucher contact** tab in the existing spreadsheet, creating it if needed. It preserves the first eight columns and existing rows, appending **Name**, **Age**, **Location**, **Email**, **Rider / Pillion**, **Pillion Name**, **Pillion Age**, **Preferred Route(s)**, and **Selected Motorcycle** in columns I-Q. New requests include these details along with a server-generated request reference, number, consent statement and server timestamp, source page, and **Pending manual confirmation** status. Older phone-only clients remain supported. No OTP is sent, and opening WhatsApp does not verify ownership or prove a message was sent.

When a message arrives, staff should match its request reference and **actual sender's number** against the saved request. Only then change the status to **Manually confirmed** and send the brochure. A typed number or prefilled message alone is not proof of ownership. If the sender differs, confirm the correct number and consent before updating the sheet or delivering the brochure.

---

## Getting Started (Local Dev)

No build step is required. Serve the files with any static server.

**Using npm (recommended):**
```bash
npm install
npm start
# Opens at http://localhost:3000
```

**Using Python (no install):**
```bash
python3 -m http.server 3000
# Opens at http://localhost:3000
```

**Using VS Code:**
Install the [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) extension and click **Go Live** in the status bar.

> **Note:** `header.html` and `footer.html` are fetched via XHR. Running from `file://` will fail due to CORS. Always use a local server.

---

## Deployment

### Hosting paths

The HTML base URL defaults to `/` for localhost and the production domain. On
GitHub Pages it is set before styles and images load to `/ibex-moto-travel/`
(or `/ibex-moto-travel-prod/` for that repository name). Keep local asset and
navigation URLs relative to this base, including links inside the shared header
and footer. Root-relative paths such as `/css/style.css` bypass the project folder
and return 404 on GitHub Pages.

Shared component requests use the same base. Route matching removes the project
prefix so navigation highlighting and Java booking details work on all
three hosts. Local previews and GitHub Pages map clean navigation links to the
physical HTML pages; Vercel continues to use its rewrite configuration.

The Java expedition page has separate 11-day itineraries for each batch.
Its images, booking prices and terms are still placeholders.

Run `npm run test:hosting` to verify these hosting paths without a local server.

The site is deployed automatically on **Vercel** via Git push to the main branch.

```bash
git add .
git commit -m "your message"
git push origin main
```

Vercel reads `vercel.json` for:
- **Rewrites** — maps clean URLs (`/about/`) to actual files (`about/index.html`)
- **Redirects** — 301s from old `.html` blog URLs to new clean paths
- **Cache Headers** — sets `Cache-Control: public, max-age=31536000, immutable` on `/css/`, `/js/`, `/images/`, `/fonts/`

---

## CSS Architecture

All custom styles live in `css/style.css`. CSS custom properties (variables) are defined in `:root`:

| Variable | Value | Usage |
|---|---|---|
| `--primary-color` | `#C96A37` | Orange/burnt sienna — CTAs, accents |
| `--secondary-color` | `#2F5A49` | Dark green — logo, headings |
| `--three-color` | `#F0E7D2` | Cream — hero text on video, logo text |
| `--four-color` | `#E6DDC7` | Light cream — backgrounds |
| `--heading-color` | (dark) | Default heading/nav text |
| `--white` | `#F0E7D2` | Same as `--three-color` |

Page-specific overrides are written as inline `<style>` blocks inside the relevant `index.html` file, scoped to avoid bleed across pages.

---

## JavaScript Modules

| File | Responsibility |
|---|---|
| `main.js` | Header scroll class, back-to-top progress, breadcrumb generation, preloader |
| `shared-header.js` | XHR fetch + DOM injection of `header.html` |
| `shared-footer.js` | XHR fetch + DOM injection of `footer.html` |
| `swiper.js` | Swiper carousel configurations for various sections |
| `fancybox.umd.js` | Image/gallery lightbox |
| `wow.min.js` | Triggers `animate.css` classes on scroll into view |

---

## Images & Assets

- Use `.webp` format for all photos. Provide `srcset` with `1x` and `2x` variants (`logo-146.webp`, `logo-292.webp`).
- Icons are SVG files in `images/icons/`.
- Logo variants: `logo-146.webp` (display), `logo-146.png` (favicon). Use near-square logo for favicon — avoid wide banner logos.
- Append a query string version (`?v=YYYYMMDD-N`) when updating cached assets (e.g. favicon, JS, CSS) to bust CDN cache on Vercel.

---

## SEO & Performance

- Each page has a `<link rel="canonical">` tag.
- `robots.txt` allows all crawlers; sitemap at `/sitemap.xml`.
- Critical layout CSS (`boostrap.css`, `style.css`) is loaded as standard `<link rel="stylesheet">` on the home page to prevent CLS.
- Hero video uses `autoplay muted playsinline loop` attributes. On slow connections, a poster image is shown until the video loads.
- Long-lived `Cache-Control` headers are set via `vercel.json` for all static assets.

---

## Known Conventions

- **Never** use `file://` to open pages locally — always use a server (XHR fails otherwise).
- Page-specific CSS goes in an inline `<style>` block at the top of that page's `<head>`, not in `style.css`.
- When adding a new tour or journal page, add a corresponding rewrite entry to `vercel.json`.
- Bump the `?v=` query string on `shared-header.js` and `shared-footer.js` references whenever `header.html` or `footer.html` is updated, to force cache invalidation.
