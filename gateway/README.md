# FreshPlate 3.0 — Firebase & self-service kiosk

**Start here:** [FIREBASE-SETUP.md](FIREBASE-SETUP.md) contains complete setup, credentials safety, role assignment, kiosk operation, and limits. Open `index.html` for offline demo, or run `server/server.cjs` with Node and Firebase credentials for connected mode. See `TEST-RESULTS-v3.txt` for the actual verification scope. The v2 documentation below describes retained offline features; connected-mode differences are explained in the new setup guide.

New pages: `kiosk.html` and `display.html`. New scripts: `js/kiosk.js`, `js/cloud.js`. The `server/` folder contains a trusted Firebase Admin SDK gateway and a memory-mode test option. `firestore.rules` denies direct browser access. No keys or secrets are included.

---

# FreshPlate 2.0 — Smart Dish-to-Cart Supershop System

FreshPlate 2.0 upgrades the original offline-first, browser-based FreshPlate project. It retains recipe search, portion scaling, budget controls, shared grocery cart, QR receipts, simulated payments, queue tracking, order history, admin analytics and theme controls, and adds role-specific workspaces, planning tools, product sales, expiry-aware inventory and promotions.

## Run without installing anything

1. Extract `freshplate-v2.zip` completely. Open the `freshplate-v2` folder.
2. Open `index.html` in a recent Chrome or Edge browser. No npm, Python, server or internet connection is required for normal operation.
3. Sign in using one of the demo accounts. Select **Sign out** before changing roles in the same tab.
4. For separate role stations, open `index.html` in four tabs in the same browser profile and sign in independently. Each tab has its own role session. If your browser restricts local-file storage/synchronization, sign out and sign into the next role in the same tab instead. Separate HTML entry points are included; local-file entry points redirect to the protected route in the canonical `index.html` workspace so that the file origin does not change when switching views.

### Demo accounts

| Username | Password | Workspace |
|---|---|---|
| customer | fresh123 | Dish shop, meal planners, products, discounts, cart and order tracker |
| counter | fresh123 | Cashier, receipt lookup and payment |
| picker | fresh123 | Picking queue, smart route, bag labels and pickup |
| admin | fresh123 | Dashboard, stock, inventory, discounts, recipes, reports, users and settings |

The role buttons on the sign-in page fill the username; enter the password to sign in. Unlike FreshPlate 1.0, navigation does not bypass login. Unauthorized page routes and manually typed hashes are redirected to login (signed out) or the current role's own dashboard (signed in). The public landing page is available to everyone. Sign-out clears the tab's session and transient views, not saved store records. There is no real payment gateway.

**Security boundary:** this is a frontend-only role-based access demonstration. Credentials, inventory and orders live in localStorage and are not protected from browser developer tools, source modification, or people with access to the same browser profile. Customer records use one shared demo customer workspace, not per-customer account isolation. Do not use this as a production POS or enter confidential information. Real authentication, server-side authorization, customer record isolation, password hashing and transactions require a backend.

## What's new in version 2.0

### Customer workspace

- **Budget menu generator:** enter people, maximum spend, diet, cuisine and optional dessert. Generates up to eight in-stock meal combinations whose pickup estimate fits the budget. The algorithm enumerates eligible main/side/dessert combinations, merges identical ingredients, applies current pack prices, stock and default tax/discounts, and ranks feasible choices by course count then budget utilization. Use a menu to replace the current cart (confirmation required). The estimate assumes a fresh pickup cart, no coupon, loyalty redemption or service charge; checkout can change these settings and still enforces its final budget.
- **Weekly planner:** editable seven-day breakfast/lunch/dinner schedule, with rice/bread accompaniments for selected curries. Select meal frequency, diet, family size and budget. Review the consolidated grocery list, edit courses, skip meals, save plans and copy lists.
- **Monthly shopping planner:** choose 28–31 days, family size, meals and budget. Produces a recipe-based grocery forecast plus suggested editable toiletries and household quantities (soap, detergent, dishwashing liquid, toothpaste, tissue and shampoo). Add any available store products as extras. The estimates are illustrative and should be adjusted for household consumption and existing pantry stock. Full-period estimate and weekly shopping options use pack rounding; the sum of weekly quotes can exceed the whole-month quote because packs are rounded separately and first-order discounts can change. Extras are placed in week 1; weekly budgets are proportional to the number of days, editable in checkout. Buy perishables closer to their cooking date.
- **Ramadan planner:** choose 29 or 30 days, Sehri, Iftar or both. Includes adjustable accompaniments and Iftar main/drink selections; weekly shopping available. No claims of nutritional or medical completeness.
- **Guest & party planner:** choose up to 500 guests, budget, diet and up to six editable courses (main, rice/bread, dessert, side, starter and drink). Stock and actual bill are validated at checkout.
- **Product catalogue:** 69 demo products, including seven household essentials, with available quantities, aisle, pack size, current prices, low-expiry reminders, product search, department/availability filters and direct cart addition. Products can be bought independently or together with recipes.
- **Customer discounts:** separate page with published, active, in-stock offers, regular and reduced standard pack prices, expiry reminders and direct cart addition. Product promotions apply automatically in all recipe and product carts. Existing receipts retain their original prices. Cart bills display product-offer savings (already included in subtotal) separately from first-order/coupon discounts; they are not subtracted twice.
- **Saved plans:** save and reopen plans from Meal planners. The original saved cart plans and favorites continue to work. Plan drafts are temporary until saved.

### Picker workspace

- **Smart Route:** preview a route for new orders, or calculate the remaining route during picking. A schematic store floor plan displays entrance, packing station, numbered aisles, numbered stops and path. BFS computes the shortest legal walks between aisle locations on a graph with front/back cross-aisles and vertical aisles; subset dynamic programming optimizes the stop sequence for up to 12 required aisles (nearest-neighbour heuristic for larger layouts). Uncollected items are displayed in suggested aisle order. This is a demo layout, not a measured physical shop floor; route estimates are grid steps, not metres or live location. Recalculation assumes the picker starts at the entrance because actual location is not measured.

### Admin workspace

- **Shop stock:** separate stock page with physical on-hand, saleable, reserved and available quantities, prices, pack sizes, aisles, low-stock and out-of-stock alerts. Receive stock as dated batches. Edit catalogue metadata; use batch receiving and removal rather than directly editing existing stock.
- **Inventory & expiry:** list all active lots, near-expiry lots (0–7 days remaining) and expired lots. Record received amounts in whole packs, expiry dates and removals. Expired lots are excluded from saleable quantities automatically. Removing stock cannot take away stock needed by pending reservations. Initial lot dates are illustrative relative demo dates, not actual product shelf-life claims. Enter actual printed dates and follow storage/safety requirements in a real store.
- **FEFO stock deduction:** on payment, consume the earliest-expiring saleable lots first, update physical stock and log inventory movements. Pending checkout reserves product-level quantities; stock is deducted only once on payment, and order expiry releases reservations. This is a demo, not a transactional warehouse database or batch-level pre-picking allocation system.
- **Discount management:** near-expiry lots have an **Add to discounts** action. Set the percentage, end date and reason; this publishes a product-wide promotion (not a lot-exclusive offer) on the customer Discounts page. For near-expiry offers, the initial end date is the lot's expiry and the form prevents going beyond it. Admin can also publish general offers, edit offers and withdraw offers. Expired offers stop applying. Product promotions can combine with the original first-order/coupon logic (the larger of first-order and coupon is used). Expired goods are never added to new checkouts.
- **Inventory activity:** recent receiving, removal, sales and offer activity with CSV export; original sales dashboard, order export, recipe editor, user management, VAT/settings, 20 sample orders and reset remain available.

## Try the full demo

1. Sign in as `admin` → **Inventory & expiry** → pick a product under Expiring soon → **Add to discounts** → publish 20% or 25% off. Open **Shop stock** to inspect current quantities or receive another batch.
2. Sign in as `customer` → **Discounts** → add the promoted product. Alternatively use **Meal planners** → **Budget menu** or **Monthly shopping** to build a plan. Set a sufficient budget and review the cart. Click Confirm order; the QR and receipt code appear.
3. Sign in as `counter` → select the awaiting payment order, enter enough cash or choose simulated Card/bKash/Nagad → Confirm payment.
4. Sign in as `picker` → Preview smart route → Start picking → check all items → Mark as packed → close/print the bag label → Mark ready.
5. Sign in as `customer` to see the tracker ready at Counter 2. Admin sees updated sales, stock and movement activity.

## Calculation & persistence

Recipe quantities use `quantity per person × people × portion multiplier × (1 + wastage/100)` plus the spice setting, if applicable. Schedule quantities multiply by meal occurrences; duplicate ingredients merge before rounding `buy = ceil(need/pack size) × pack size`. Direct product and extras quantities are in base units (grams, millilitres, pieces). Prices are illustrative Bangladeshi taka per pack. Brand tiers and active product discounts adjust the pack price. Coupon/first-order discounts and loyalty redemption reduce the taxable subtotal; VAT, service and delivery are then added according to settings. A confirmed receipt snapshots the final bill.

The existing `freshplate-v1` localStorage key is retained to support upgrades within the same origin; a migration seeds dated lots and missing household essentials, and adds Steamed Rice to the recipe catalogue once. New data includes `batches`, `promotions`, `movements`, `schedules` and migration flag. Physical stock equals the sum of all remaining batch quantities; saleable stock excludes expired lots. Available = saleable minus unpaid reservations (floored at zero). Login state is kept separately in sessionStorage (with in-memory fallback). BroadcastChannel plus storage events and periodic refresh synchronize the shared store state. Cross-tab local-file behavior varies by browser; simultaneous writes can race, so this is not a production database. Existing orders and saved data are preserved when the upgraded application shares the previous storage origin, but different file paths may have different browser storage.

## File tree

```
freshplate-v2/
  index.html                 # public landing
  login.html                 # role sign-in
  customer.html              # original dish shop / cart / tracker
  planners.html              # planning hub / saved schedules
  menu.html                  # budget menu generator
  weekly.html                # weekly planner
  monthly.html               # monthly shopping planner
  ramadan.html               # Ramadan planner
  guest.html                 # guest planner
  products.html              # product catalogue
  discounts.html             # customer discount channel
  counter.html               # cashier
  picker.html                # staff queue / smart route
  admin.html                 # admin dashboard
  stock.html                 # stock management
  inventory.html             # expiry, batches and movement log
  promotions.html            # admin discount management
  css/style.css
  js/data.js                 # recipe and product catalogue
  js/app.js                  # storage, live synchronization, utilities
  js/cart.js                 # ingredient scaling, merging, pricing
  js/billing.js              # order/payment/receipt/QR
  js/queue.js                # staff and tracker
  js/ui.js                   # original page rendering and editors
  js/inventory.js            # lots, stock, promotions, FEFO, ledger
  js/planner.js              # menu generation and editable schedules
  js/route.js                # graph search, route optimization, map
  js/catalogue.js            # products and discount views
  js/auth.js                 # role sessions, route and navigation guards
  libs/qr.js                 # bundled MIT QR library
  libs/LICENSE
  assets/icon.svg
  manifest.json / sw.js
  tests/core.test.js         # original regression checks
  tests/v2_core.test.js      # upgraded logic checks
  tests/v2_browser.py        # Chromium browser UI integration tests
  TEST-RESULTS.txt
  README.md
```

## Testing and limitations

19 original regression checks, 22 new algorithm/inventory checks and 26 browser integration checks passed at packaging time. The Chromium test inlines local assets into an HTML document because file and network URL navigation is blocked by the test environment. Therefore the full integrated single-document UI workflow is verified, but direct file navigation, true multi-tab synchronization, camera hardware, voice recognition, and PWA installation were not independently tested. The manual role demo is supported in a single tab. Browser storage must be enabled to persist across reopen; if unavailable, data remains in memory for the current document only.

The original offline constraints remain: partial Bangla UI translation (new pages primarily English), system font fallbacks, native CSS charts, browser print/PNG receipt, simulated payments, QR camera scanner only on supporting browsers, optional online WhatsApp/YouTube links, optional PWA service worker when served over localhost/HTTPS. No dependency installation is required to run. Developer tests optionally require Node.js or Python Playwright + Chromium; they are not app dependencies.

Future production upgrades: real database with atomic stock transactions, secure API/authentication and per-user permissions, batch-specific reserved quantities and picking verification, store-map configuration, verified nutritional database, actual supplier data, real payment gateways, delivery and notifications, and hosted cross-device synchronization.
