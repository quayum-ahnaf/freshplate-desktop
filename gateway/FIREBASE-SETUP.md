# FreshPlate 3.0 — Firebase setup (Spark plan)

## Choose a mode

* **Offline demo:** extract the ZIP and open `index.html` directly. Original localStorage demo plus kiosk and order display; no install. Do not use it for real private data or security.
* **Connected Firebase pilot:** one trusted computer runs the included Node.js gateway. All terminals use the gateway URL, rather than opening individual HTML files. Staff sign in with Firebase Authentication. Guest kiosks use a fresh, isolated server session for each customer. Firebase stores the authoritative store and order records. No Cloud Functions, App Hosting, paid database plan or cloud VM is required for this LAN pilot. Internet is needed on the gateway. The computer must remain on.
* **Gateway memory test:** same UI and API with temporary RAM storage, no Firebase account, no npm install required. Never use it for real orders.

## 1. Create the Firebase project

1. Visit https://console.firebase.google.com/ and sign in to your Google account.
2. Create a project (e.g. `freshplate-shop`). Google Analytics is optional. Stay on the Spark (no-cost) plan.
3. Under Build / Firestore Database, create the default **Standard edition** database in production mode. Choose a location appropriate for your shop; database location cannot easily be changed afterward.
4. Open Firestore **Rules**, paste the complete `firestore.rules` file from this ZIP, and publish. Do not enable test mode or allow all reads/writes. The trusted Node gateway uses the Admin SDK through IAM; browsers never have direct database access.
5. In Build / Authentication, get started and enable Email/Password sign-in. Add accounts for the admin, cashier and picker (and optionally regular customer accounts) under Users. Use different strong passwords. Copy each account's UID.
6. In Firestore Data, create a collection named `roles`. For each staff or member UID, create one document with its **document ID equal to that exact UID** and two string fields: `role` and `name`.

| Example document path | `role` string | `name` string |
|---|---|---|
| `roles/ADMIN_UID` | `admin` | Shop Administrator |
| `roles/CASHIER_UID` | `counter` | Cashier 1 |
| `roles/PICKER_UID` | `picker` | Picker 1 |
| `roles/MEMBER_UID` (optional) | `customer` | Member name |

The guest kiosk does not need a Firebase account or role document. Never allow customers to assign their own roles.

## 2. Get the gateway credentials

In Firebase project settings, General, register a Web app if needed and copy the project's `apiKey` and `projectId` from its configuration. The Web API key is used only for Firebase Auth sign-in in the gateway. It is not a service-account key.

Under Project settings / Service accounts, generate a new private key (if your organization permits it). Save the downloaded JSON **outside this web project**, e.g. `C:\FreshPlateSecrets\service-account.json` or `~/freshplate-secrets/service-account.json`. Do not upload it to GitHub, paste it into a chat, or place it in a browser JS file. Restrict its filesystem permissions. For a deployed production service, prefer managed credentials instead of a long-lived key.

## 3. Start the gateway

Install Node.js 20+ (prefer a supported LTS) from https://nodejs.org/. Open a terminal in the extracted `freshplate-v3/server` folder. Run `npm install` once (internet required). In Windows PowerShell:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = 'C:\FreshPlateSecrets\service-account.json'
$env:FIREBASE_PROJECT_ID = 'YOUR_PROJECT_ID'
$env:FIREBASE_WEB_API_KEY = 'YOUR_WEB_API_KEY'
npm start
```

In Linux/macOS:

```bash
export GOOGLE_APPLICATION_CREDENTIALS="$HOME/freshplate-secrets/service-account.json"
export FIREBASE_PROJECT_ID='YOUR_PROJECT_ID'
export FIREBASE_WEB_API_KEY='YOUR_WEB_API_KEY'
npm start
```

Visit `http://localhost:8080/` (or `http://127.0.0.1:8080/`). The first successful connection creates sample product, dish and batch data if `freshplate/store` is absent. Existing cloud records are not overwritten at startup. Check the connection banner says Firebase Firestore, not offline or memory mode.

Use one dedicated device or browser profile per role. Session cookies are shared by tabs in one browser profile, so use separate profiles (or a separate browser) if testing multiple roles on one PC. For multiple devices on a private LAN, set `HOST=0.0.0.0` before `npm start` (PowerShell: `$env:HOST='0.0.0.0'`). Find the server's LAN IP, permit the port in your firewall only on your trusted private network, and open `http://SERVER_LAN_IP:8080/` on each device. This simple HTTP listener is for controlled testing. **Do not expose it to the public internet or use real passwords/personal data over unencrypted LAN HTTP.** For actual deployment, use an HTTPS reverse proxy, set `FP_SECURE_COOKIE=1`, protect kiosk access and rate-limit requests. Auth sessions are kept in the gateway process and must be renewed on restart; Firestore data survives restart.

## 4. Use the kiosk

* Open `/kiosk.html` or choose Start self-service kiosk on Home. Touch to start, set a budget, shop, confirm order. A receipt appears only after the gateway confirms saving the order.
* Choose **Print & finish order**. When the print dialog finishes or closes, the browser creates a new guest session, clears the previous cart, receipt, budget, names, delivery details and saved plans from the kiosk view, and returns to its welcome screen. Browser APIs cannot confirm a physical printer successfully printed: print cancellation also triggers this reset. Use the receipt image or Finish without printing if you do not need paper. Staff can recover the order by code.
* **Next customer** discards the unfinished cart after confirmation. After 3 minutes of inactivity, the kiosk resets. Confirmed orders remain in the database. Avoid printing a customer's private address in a public area.
* Open `/display.html` for a public pickup screen (order IDs and preparation/ready status only). The counter and picker use their own accounts. The display refreshes about every 2 seconds.
* Use Chrome/Edge kiosk mode or a managed tablet to lock down the terminal. Ordinary browser pages do not enforce OS kiosk restrictions. Silent printing is not generally possible from a normal webpage; use printer settings and a managed kiosk browser on a dedicated terminal if needed. Verify your thermal printer paper width and test before use.

## 5. Database layout

| Firestore path | Purpose |
|---|---|
| `freshplate/store` | Product catalogue, recipes, batch stock, settings, promotions, inventory movement log (latest 2,000), order sequence and revision |
| `orders/{orderId}` | Separate permanent order document: items, bill, customer/guest owner, reservation deadline, payment details, picking checklist, status, receipt code |
| `roles/{firebaseUid}` | Trusted role and display name; create/update from Firebase Console only |

The gateway checks authorization, recalculates price and pack quantities on the server, validates stock and budget, performs Firestore transactions for changes, reserves unpaid orders, deducts FEFO stock on payment and cancels expired orders while running. Customers receive only their own order records and aggregated reservations. Staff share the order queue; picker/counter cannot change catalogue or each other's operations. Public display returns no names, addresses or payment amounts.

Firestore listeners maintain a cache on the gateway. Browsers poll the gateway every 2 seconds; these polls do not themselves issue Firestore reads. For this pilot, transactions read all current order documents to validate stock/reservations, so historical growth increases read usage. Each document has a 1 MiB size cap. Before scaling, split the catalogue/batches into per-product documents and use an active-order reservation index, archive order history, and add durable movement collections. Monitor Firestore Usage. Spark quota is not unlimited; avoid changing to Blaze unless you understand the charges.

## 6. Test without Firebase first

```powershell
# In server/ (Windows PowerShell)
$env:FP_MEMORY='1'
npm start
```

Linux/macOS: `FP_MEMORY=1 node server.cjs` (from `server/`). Demo credentials `admin`, `counter`, `picker`, `customer` all use `fresh123` in **memory mode only**. The offline demo also uses these. Remove `FP_MEMORY` before using Firebase (`Remove-Item Env:FP_MEMORY` or `unset FP_MEMORY`). Memory orders are discarded at restart.

## Boundaries and limitations

* Firebase project credentials are not supplied and a live project has not been connected/tested here. No account has been created on your behalf. The included adapter uses the Firebase Admin SDK; install and test against your own Spark project.
* Connected-mode loyalty redemption and first-order discounts are disabled (guest customers must not share a points account or get repeated first-order discounts). Existing coupons and product offers remain. Personal carts, favorites and saved planner drafts are browser-session data, not permanent Firebase member profiles. Confirmed orders, payment and inventory are stored centrally. Offline demo still uses its original local model.
* The gateway is a small single-process academic pilot, not production POS software. Payments remain simulated, no merchant gateway/card data is accepted. It requires HTTPS, stronger operational controls, audit and load tests, a real payment provider, backups, and retention/privacy policies before production. Direct database client rules are deny-all; Admin SDK credentials must never be exposed.
* The new kiosk supports browser print-dialog handoff, not guaranteed silent thermal printing. True offline across multiple devices is not supported: on failure, connected checkout is not confirmed. Original offline data is not automatically migrated to Firebase; initial cloud data is seeded independently. Use CSV exports for records that must be retained.

Official docs:
- https://firebase.google.com/docs/firestore/quotas
- https://firebase.google.com/docs/admin/setup
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/firestore/security/get-started
