# ATELIER RAIL
An original premium streetwear storefront with a continuous, physical-feeling clothing rack. Built as a multi-route React single-page application.

## Run locally (Windows, macOS, Linux)
Install Node.js 22 or newer and Git, then open this folder inside VS Code. Open Terminal and run:

```bash
npm ci
npm run dev
```
Open the localhost URL printed by Vite (usually http://localhost:5173). Save a source file to see changes immediately.

```bash
npm test       # animation math unit tests
npm run build  # optimized app in dist/
npm run preview # preview the production build
```

## Learn the stack
| Technology | Why we use it |
|---|---|
| React | Components, route state, product state, size selection, cart |
| Tailwind CSS 4 | Utility classes for layout, spacing and responsive presentation |
| CSS | Custom rail positioning, design system, responsive media queries and 3D styles |
| Framer Motion | Shared layoutId transitions, product flip, overlays and cart drawer |
| Vite | Fast local development and optimized production bundle |
| JavaScript | Wraparound mathematics, interpolation, pointer events, data and cart logic |
| Lucide | Lightweight consistent icon components |
| Inter | Locally bundled typeface, no third-party font request |
| Git / GitHub | Commits, code history, collaboration and Pages deployment |

## Source map
- `src/main.jsx` — app shell, hash routes, page components, cart and dialogs.
- `src/Rail.jsx` — requestAnimationFrame animation loop, pointer/wheel controls, keyboard browsing.
- `src/physics.js` — pure reusable interpolation and transform functions.
- `src/products.js` — all fifteen product concepts, variant colors and prices.
- `src/style.css` — visual system and media queries.
- `public/garments/` — eight generated transparent WebP product assets (front/back pairs), used for 15 variations.
- `tests/physics.test.js` — verifies the core geometry and interpolation.
- `.github/workflows/deploy.yml` — GitHub Pages deployment pipeline.

## How the clothing rail works
No horizontal scroll container is used. Each garment is absolutely positioned and updated through a single animation frame loop.

1. **Input:** Pointer movement updates the target x-position. Wheel and trackpad events change that same target. A release retains velocity and applies a 0.94 decay per 60 Hz frame.
2. **Smooth glide:** `current = lerp(current, target, .08)`. The code adjusts the coefficient to elapsed time, helping maintain consistent motion across different screen refresh rates. Hover reduces the coefficient and suspends the slow idle drift.
3. **Infinite wrap:** Every object's x-position is wrapped with modulo arithmetic against the total rail length, so the same 15 DOM nodes circulate forever.
4. **Depth:** The normalized distance from screen center is clamped to [-1,1]. As it approaches either edge, Y rotation goes toward ±75°, scale approaches 0.85 and horizontal scale approaches 0.35. The center scales to 1.15. Small translateY and velocity-dependent swing add physicality.
5. **Performance:** DOM refs receive compositor-friendly transforms and opacity; React is updated only when the viewed item changes. A ResizeObserver updates rail measurements only on resizing. Reduced-motion users get no automatic motion.
6. **Product detail:** Framer Motion shares a layoutId between a selected rail item and the detail visual. A two-faced CSS 3D flip displays separate front/back assets.
7. **Cart:** React state merges products of the same size; quantity updates recalculate subtotal immediately. Local storage retains the bag after refresh.

Actual frame rate depends on hardware, browser, viewport and device thermal limits; the animation targets smooth 60 Hz rather than guaranteeing 60 fps.

## Routes
`#/home` rail, `#/collection` searchable/filterable product list, `#/product/01` through `#/product/15`, `#/studio`, `#/contact`, `#/account`, and `#/checkout`. Hash routes work on static hosting, including a GitHub project subpath, without rewrite rules.

## Deploy on GitHub Pages
1. Create a public GitHub repository called atelier-rail. Initialize with README if you want to use the connector or create it empty if pushing from the terminal.
2. Commit the source (do not commit node_modules or secrets). For an empty repository:
```bash
git init -b main
git add .
git commit -m "Build Atelier Rail storefront and infinite clothing rail"
git remote add origin https://github.com/YOUR-USERNAME/atelier-rail.git
git push -u origin main
```
If the repository already has commits, clone it first and copy this project's files into the clone before committing; do not force-push.
3. Open Settings > Pages > Build and deployment. Select GitHub Actions as source.
4. From Actions, run “Deploy to GitHub Pages” if it has not run automatically. The workflow installs dependencies, tests, builds, uploads dist and deploys.
5. Open the verified site URL shown in the Pages settings.

## Production limitations
This is a frontend portfolio/demo, not a live business. The collection and pricing are sample content, not verified inventory. The contact, account and checkout experiences validate locally only; no payment, real order, shipping quotation, emails or authentication is implemented. For production connect a commerce platform such as Shopify or an authenticated API with payment-provider hosted checkout, inventory, shipping, taxes, real policies and accessibility/performance testing. Replace the generated product imagery and sample size data with actual catalog photography and measurements.

## Collection expansion (v2)
The showroom now contains 76 catalog entries across six collections: original hoodies and sweatshirts (15), winter coats (15), shirts and tees (15), footwear (15), trousers (8), and accessories (8). The generated cutout assets represent 20 base silhouettes with 76 sample color/model variants. Women-specific coats, shirts and footwear are included; many other styles are unisex.

Use `#/rail/winter/women`, `#/rail/shirts/women`, or `#/rail/footwear/women` to browse the women's selections directly. Clothing and trousers retain the hanging rail; shoes and accessories have a floating carousel with reduced depth rotation and subtle vertical drift. The collection list supports category, gender, new arrivals, sale and price filters. Product details include front/reverse imagery, color variants, zoom, context-appropriate size options (shoe EU/US/UK), cart and persistent wishlist. The theme and recently viewed history are retained in local storage. Size conversions, sale pricing, and product data are illustrative, not an actual merchant catalog. Checkout, contact, and account remain demo-only; no server or payment gateway is configured.

## Deployment reliability (v2.1)
Vite's editable HTML entry is now `src/index.html`. The repository root contains a production snapshot (`index.html`, `assets/`, `garments/`), so the site also works when Pages serves the branch directly instead of the Actions artifact. All paths are relative to the GitHub Pages project subfolder. The app displays a recovery message if its module fails to start, instead of a blank page.

After changing any source or product artwork, run `npm run sync:static` to regenerate the root snapshot, then commit the changes. `npm run build` and `npm run check:static` verify the snapshot in CI before the Pages deployment. Use `npm run dev` for editing, and `npm run preview` to test the regular production build.

## Full-stack commerce v3
This release keeps the same storefront and introduces individually written product details, a full-screen pan/pinch zoom gallery, Supabase Auth, a database-backed catalog and wishlist, a private role-protected admin dashboard, transactional cash-on-delivery (COD) checkout, order history, discounts and moderated verified-purchase reviews.

### Activate Supabase (new project)
1. Create a Supabase project in your own organization. Apply `supabase/migrations/202612260001_store.sql` and then `202612260002_catalog.sql` using migrations or the SQL editor. The second migration seeds all 76 concept products with **zero stock** and unverified specifications. Checkout is closed by default.
2. In Auth URL configuration, use the production site URL `https://bachahussain.github.io/atelier-rail/` and allow redirects to the exact site URL (including password recovery at `?recovery=1`). Configure confirmation email delivery and test account creation/reset. For production set up a suitable SMTP provider.
3. Configure `public/store-config.json` with the actual project URL and **publishable key** (legacy anon key if necessary). Never commit service-role keys, database passwords, merchant secrets, or SMTP credentials. The publishable key is intentionally public; all private data relies on row-level security.
4. Run `npm run sync:static`, then commit the updated public config and generated root config with the new snapshot. GitHub Actions builds and validates the deployment.
5. Sign up for a real store-owner account, confirm the email, then assign administrator privileges from the Supabase SQL editor using the verified user ID: `insert into public.store_admins(user_id) values ('ACTUAL-USER-UUID');`. Do not grant admin privileges through browser state or public user metadata.
6. Visit `#/admin`. Verify each product's actual price, imagery, materials, dimensions and variants; enter actual stock. Configure delivery country, shipping fee and applicable tax, merchant return policy, and shipping arrangements. Only then enable COD checkout in Settings.
7. Test a real order using your own approved account and inventory in a test environment. Confirm order status updates, stock decrements, cancellation restoration, and account isolation before launching. The customer pays on delivery; online cards/wallets remain disabled until an eligible merchant account and secure server-side integration are available.

### Security and local testing
`npm test` runs animation/catalog tests plus a PGlite PostgreSQL-engine integration test using minimal mocked Supabase auth/storage schemas. It verifies RLS, admin gates, server pricing, discounts and taxes, stock reservation, idempotent order requests, price-change rollback and cancellation. It does not replace testing the hosted Supabase Auth/Storage configuration. `npm run check:static` checks generated artifacts after building. No private credentials or live customer records are included.

### Known scope
The order flow implements real COD when connected and explicitly enabled. Online payments, refunds, automated invoices/email receipts, shipping carrier APIs, tax jurisdiction automation and production merchant policies need additional integration. Dashboard customer and analytics views cover the first 1,000 fetched records; larger catalogs require pagination and reporting queries.

### Physical showroom and shoe-packing animation

The rail uses `requestAnimationFrame` and modular positions (no native horizontal scroll container). `Rail.jsx` measures the viewport on resize, interpolates velocity and depth, and exposes a pause button. The showroom's steel rod, vertical supports, wooden base, floor and display plinth are CSS layers. Product cutouts use transparent WebP images.

`ShoePacking.jsx` uses a native accessible dialog, CSS 3D carton faces, a hinged lid, a two-sided shoe image and synchronized motion. Drag or use the arrow buttons to inspect the box angle; replay or inspect open box. This is a 3D carton with two-view image-based shoe rotation, not a scanned shoe mesh. Reduced-motion preferences show the packed state immediately.

The VIP catalog adds 32 independent original concept silhouettes and 32 alternate color studies. `src/vip-catalog.js` contains descriptions, fit and material notes; `202612260003_vip_catalog.sql` adds the records without overwriting existing products or stock. Concept images/specifications and alternate color filters must be verified against actual merchandise before sale. New products start with zero stock.


## VELMORA storefront upgrade

The public storefront is now branded **VELMORA**. The repository and Pages URL retain their existing paths so bookmarks and the Supabase integration continue to work.

- The original homepage is unchanged structurally; category showrooms have cinematic arrivals and gentle garment swing.
- Search is a ranked local-catalog search with synonym matching, product thumbnails, recent searches and price/color/size/category filters. No external AI service or search-history transmission.
- Product pages include complementary outfit recommendations, front/back thumbnails, a magnified material-detail crop and full-screen zoom.
- The fit assistant uses clearly labeled illustrative charts; replace these with verified measurements before accepting orders.
- Footwear packing is CSS spatial animation using front/back artwork, an open carton, tissue, and a closing lid. It is not a true scanned 3D shoe model.
- The existing Supabase inventory verification and real-checkout protections are unchanged.

### Phase 1 — Editorial shopping and mobile experience

- **Lookbook** (`#/lookbook`): two original WebP editorial concepts with seven interactive product hotspots, linked to the catalog. Positions and product IDs are in `src/editorial.js`.
- **Styling room** (`#/fitting-room` or `#/fitting-room/01`): an adjustable 2D styling overlay with optional local photo, never sent to the server. It is not a true AI try-on or a sizing tool; photos and styling references are illustrative.
- **Mobile**: fixed five-item navigation, a size-aware sticky purchase action and touch swipes for product front/back views. The original rail stays on the home page.
- React manages the selected products, image references and overlay controls; Framer Motion supplies editorial transitions; CSS/Tailwind handles the responsive layout. Editorial WebP images are optimized for the web.
- The database inventory/preview distinction and checkout safeguards are unchanged. Run `npm test`, `npm run sync:static`, and `npm run check:static` before publishing.

### Phase 1 refinement — direct styling & kraft packaging

The lookbook and styling room share a single direct-manipulation editor. Gender-specific garments automatically select the corresponding model; unisex items retain the current model. Filter by audience/category, click any garment, drag its overlay, or pull the resize handle. Keyboard arrows and +/- are supported. Reference photos are original illustrative assets; this is not a real fit prediction or generative try-on. The footwear packing preview uses a dimensional kraft-style carton with folded lid edges, tissue lining, VELMORA printing and a Hussain developer signature. It uses 2D product views rather than a true shoe mesh.

### Virtual boutique Studio

The Studio route (`#/studio`) now presents an original architectural room photograph with two live, shoppable garment racks. Each rail glides continuously with gentle hanger swing and depth turns; hover/focus or the pause button stops movement, and selecting a piece opens its product detail. Mobile visitors can switch between enlarged views of the coat and shirt bays. The interior décor is illustrative, not additional purchasable inventory. The classic home rail is unchanged.

The Studio uses a full-bleed responsive stage, a compact toolbar, and aspect-ratio-preserving room/garment scaling. Wide displays show both bays; portrait displays offer full-width coat and shirt views. On ultrawide screens a minimum stage height prevents the racks and footwear shelves from being cropped away.

## Merchant Studio — Phase 2A
Visit `#/admin` after signing in as an authorized store administrator. The dedicated merchant workspace uses live Supabase rows protected by existing RLS. The overview offers 7/30/90-day reporting, collected paid order totals by order creation date, fulfilment pipeline, outstanding COD, low-stock alerts (published products in active categories with five or fewer units), ranked products by non-cancelled ordered units, and recent orders. No sample sales are inserted. Catalog and order lists support search, filters and 15-row pages; database reads use 500-row pages. Payment-date accounting, server-side reporting for very large stores, checkout redesign and white-label branding are separate future work. Do not enable COD until inventory and delivery settings are verified.

### Couture merchant identity and authentication
- Customer sign-up at `#/account`; approved store owners sign in directly at `#/admin`. Registration alone never grants admin access. The administrator membership is assigned explicitly only after email verification.
- In Supabase Authentication → URL Configuration, set Site URL to `https://bachahussain.github.io/atelier-rail/`, and add exact Redirect URLs `https://bachahussain.github.io/atelier-rail/` and `https://bachahussain.github.io/atelier-rail/?recovery=1`. A localhost fallback indicates the site URL or redirect allowlist is wrong. Do not disable verification. Previously clicked confirmation links can successfully verify the address even when the redirect fails; sign in normally afterwards.
- Apply the brand customization migration. The admin Customization section updates the singleton public settings row protected by existing admin-only RLS. Name, tagline, logo (HTTPS or administrator upload), brand colors and public contact are saved for all visitors. The existing USD checkout currency, payments, and fixed photographic showroom artwork are intentionally unchanged. Brand colors modify the light storefront theme; dark mode remains independently readable. A logo upload is public, so upload only the intended public logo.
- The wishlist is a saved-product list with category filtering and price ordering. Guest and authenticated wishlists are separate; authenticated changes persist to Supabase.

### Owner-only administration and production authentication
- Apply the owner access migration. In the database, mark exactly one existing, verified administrator as `is_owner=true` using a trusted database administrator. Do not publish the owner address or bootstrap this role from customer signup. The owner can grant or revoke full staff access in Team access; verified customers have no administrative permissions by default.
- Public sign-up and password recovery require a production SMTP provider. Supabase's built-in mailer is a restricted testing service; it cannot reliably deliver to public customers. In the Supabase dashboard, configure Authentication → SMTP Settings using a verified sender and provider credentials stored only on the server. Configure Authentication → URL Configuration with the production URLs above, retain email confirmation, and set sensible rate limits; do not remove abuse protections.
- For numeric email codes as well as links, include `{{ .Token }}` in both the confirmation and recovery email templates alongside `{{ .ConfirmationURL }}`. The storefront supports both links and one-time code verification. Test with a new external customer address and independently test recovery before enabling public checkout. A browser cooldown reduces repeated requests but does not replace server-side limits.

## Phase 3 — commerce operations
The store preserves its original rail by default. Customization now supports the home collection, rail/editorial layout, editable heading, announcement, typography, social links and search description. Currency remains USD and the fixed room photography is unchanged. Category visibility remains in Categories.

Customers can save addresses privately, use them at COD checkout, see the actual five-stage order journey and print an order receipt (not a tax invoice). Orders remain locked until the owner verifies actual inventory and delivery settings. Guest checkout and online payments remain unimplemented, not simulated.

The new Inventory workspace handles SKU/barcode search, stock receipts, manual in-store sales, adjustments and recent movement history. A server transaction prevents overselling; receipts can have a supplier/reference note. It is not a complete point-of-sale payment or supplier purchasing system. Reports show paid online revenue by order date, recorded manual sale values and recorded expenses, with CSV and printable PDF via browser. Recorded net is not accounting profit. Marketing preferences are optional, saved per account, and counted in the merchant workspace. Automated emails, ad analytics and rewards redemptions need integrations and business rules; none are faked. The personal stylist uses deterministic catalog filters and ranking, not an external AI model.

### Phase 3A: configure actual email delivery
1. Obtain a domain you control, add it to https://resend.com/domains and follow the domain-specific DNS verification instructions. No domain has been purchased or configured by this project.
2. Create a sending-only Resend API key privately. In Supabase Authentication → SMTP Settings set sender name VELMORA, sender address from the verified domain, host smtp.resend.com, port 465, username resend, password the Resend key. Keep the key server-side; never commit it.
3. Set the production Site URL and redirect allowlist in Authentication → URL Configuration as documented above. Keep email confirmation enabled; configure reasonable mail rate limits. Disable provider link tracking for authentication mail.
4. Paste the branded templates in supabase/email-templates/ into the matching confirmation and password-reset settings. They provide both a one-time code and a link. Test sign-up with a fresh external email and password recovery; update the sender name/template before rebranding.
5. The frontend and template files are ready, but actual mail delivery still requires this setup. Do not advertise email verification as functional until the external delivery test passes.

## Phase 4 — no new paid services
- **Visual builder:** use Admin → Visual builder to select a template, add, reorder, hide or edit home sections, preview three viewport sizes, save a private draft and publish. Public home stays unchanged until publication. The real rail animation runs on the storefront; the editor shows a simplified thumbnail preview. Branding remains in Customization.
- **POS:** use Admin → POS to find stocked variants by name/SKU/barcode, add quantities and record cash or a payment already collected on an external terminal. Server-side pricing, atomic stock movements and a unique request identifier prevent overselling and duplicate receipts. This does not process cards or compute tax-inclusive pricing; confirm local requirements before use. Print a receipt after the transaction.
- **Analytics:** paid online order metrics, repeat buyers, daily order values and catalog categories. Reports handles stock-movement sale revenue, expenses and exports. No invented visitor, funnel or ad statistics.
- **Campaigns:** permission-aware audience counts, private draft creation, copy and deletion. No sending or scheduling until a verified sender is available.
- **Stylist:** deterministic local catalog suggestions, compare two products, build an outfit; no AI API. The local styling room can save a garment placement (not the uploaded photo) on the current device. Neither feature claims to predict exact fit.
- **Store reuse:** this is a single-store app. Give each future business its own fork, its own Supabase project and its own verified owner, then customize branding/layout and real catalog. Do not copy the live customer database or production credentials. No shared tenant platform or paid service is provisioned.
- Apply migration `202612270007_visual_builder_pos.sql` before using the new admin tools. Keep checkout disabled until actual inventory, product details and delivery are verified. Production email and online payment remain separate integrations.

## Phase 5A — luxury storefront design studio
Open Admin → Visual builder. Choose a signature rail, private boutique, fashion editorial, gallery collection or quiet luxury template. Templates change homepage sections in the editor only, not the currently published site. Select a section to edit its heading, copy and category; modular featured, collection and campaign sections support alignment and color treatments. Campaign, story and concierge sections support uploaded JPG/PNG/WebP photographs (maximum 5 MB), alt text, placement and internal calls to action. Uploaded images use the existing **public** product-image bucket, so do not upload private customer photos or confidential assets.

Use Desktop/Tablet/Mobile to preview the page at three widths. Mobile can independently control section visibility and order, spacing, heading size, grid columns and automatic rail/showroom speed. Desktop and tablet share their layout configuration. The preview is a scaled static approximation; actual garment motion runs on the storefront and respects reduced-motion preferences. The Menus tab edits and reorders approved internal main-navigation/footer links, switches between classic and centered desktop headers and selects a compact or editorial footer. Core search, cart, account and admin permissions stay independent of the navigation. Base brand settings remain in Customization; optional palette and headline overrides are saved in the visual builder.

Save draft stores both layout and theme privately under existing admin RLS. Publish saves the draft and updates the public layout/theme together; Restore published design reloads the live configuration into the editor. The homepage is deliberately unchanged until an owner publishes. Migration `202612280008_storefront_theme.sql` adds two bounded JSON columns without changing inventory, payments, authentication, or live layout. No new service, subscription or API key is needed.

## Phase 6A — cinematic welcome
On every homepage load or refresh, visitors see a full-screen, responsive boutique entrance inspired by the approved pink-marble mockup. The photo is an optimized local WebP background; the brand name, heading and controls are actual accessible HTML. Framer Motion animates the initial reveal and transition into the existing shop. Enter the store and Skip intro open the rail; Explore the collection opens collections. Dismissal lasts only until a full page reload; regular in-app navigation does not replay it. Reloading public shopping pages also replays the entrance, while direct product links and account, checkout and admin routes remain uninterrupted. Replay via the footer or `#/entrance`. Reduced-motion preferences disable the cinematic movement. No new external media provider, paid API or database change is required.

### Phase 6B — Cinematic category entrances

Three original full-screen editorial entrances use independent optimized desktop and mobile WebP images, HTML typography and Framer Motion. The Men, Women and Footwear navigation opens the respective explicit cinematic route, with Explore and Skip both taking the customer to the corresponding real collection or footwear studio, and Back to the store immediately returning to the rail. Existing product links and in-collection filters stay direct. The original entrance and its refresh behavior are unchanged. The Collections page also links to all three introductions. The visual builder supports the three new destinations. No additional API, schema or paid service is required.

### Low-bandwidth storefront and responsive performance

The public storefront now paints its cinematic entrance and local catalog without waiting for Supabase. The live catalog and branding hydrate in the background; checkout still requires verified inventory and the existing authentication rules. Account, admin, fitting room, showroom, packing and product-zoom code is split into separately loaded chunks. The first screen has a lightweight branded loading state and route failures have a retry action.

The rail requests only visible/nearby product images, lazily decodes list images, avoids work for hidden objects, and suspends per-frame updates outside the viewport. Data Saver / 2G / 3G visitors start with motion paused and a reduced frame budget but may choose to play the showroom. Existing mobile/desktop layouts remain intact, with an additional narrow-screen guard. Responsive entrance photos select mobile images at 600px and below.

Large artwork was recompressed in WebP while preserving its dimensions and framing (main entrance 165→85 KiB, mobile 66→39 KiB, footwear boutique 326→128 KiB, garment boutique 114→70 KiB). Transparent product assets were already small and remain unchanged for sharp detail/zoom. For future large assets, use the optional Pillow-based `python scripts/optimize-images.py` on an original source copy, visually review each output, then `npm run sync:static`. Avoid repeatedly recompressing already optimized files.

Run `npm test`, `npm run build`, and `npm run check:static` before deploying. Public preview is not proof of verified stock, real payment, or backend availability. 
