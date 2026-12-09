# FreshPlate Desktop 4.0 — Flutter migration source package

**Cloud build (no local Visual Studio):** See [GITHUB-BUILD.md](GITHUB-BUILD.md). A manually triggered GitHub Actions workflow is included.


This package is a **native Flutter/Dart desktop client**, plus the existing FreshPlate 3 trusted JavaScript business engine and an extended Node gateway. It is not a WebView wrapper. It is not an already-compiled installer. The original web application is included under `gateway/` as a fallback/reference, including its original features and documentation. No credentials, cloud data, or compiled Windows binaries are included.

## Quick start: build on Windows once

1. Install the current stable **Flutter SDK** and add its `bin` directory to PATH: https://docs.flutter.dev/platform-integration/windows/setup
2. Install **Visual Studio** (not just VS Code), selecting **Desktop development with C++**. Install Windows SDK and MSVC toolset through that workload. Run `flutter doctor -v` and resolve Windows toolchain errors.
3. Install **Node.js 22 LTS or newer**, including npm: https://nodejs.org/. Node must support `node:sqlite` (`node -e "require('node:sqlite')"`).
4. Install **Inno Setup 6**: https://jrsoftware.org/isinfo.php. Optional for a portable release; required for setup.exe.
5. Extract the ZIP. Open PowerShell in the `freshplate-desktop` folder. Run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\build-windows.ps1
```

The script creates the standard Flutter Windows runner if missing, restores dependencies, runs gateway tests, runs Flutter analysis and unit tests, builds a Windows x64 release, bundles Node and the gateway, and invokes Inno Setup if installed. It stops on build errors. The output is `dist\FreshPlate-Setup.exe` (when Inno Setup is installed), and `dist\FreshPlate-portable.zip`. Windows release build requires internet to resolve development dependencies. If Visual C++ runtime is missing on a target PC, install the current Microsoft x64 redistributable (https://learn.microsoft.com/en-us/cpp/windows/latest-supported-vc-redist). The compiled bundle can run without installing Flutter or Node separately.

For development, after the above preparation, `flutter run -d windows` from the project root. `flutter analyze` and `flutter test` can be run independently. The source package has not been compiled here; Windows build may expose SDK or plugin compatibility issues. The build script deliberately fails rather than packaging a broken executable.

## First launch: persistent local demonstration

Open FreshPlate from the installed shortcut or portable `freshplate_desktop.exe`. The application starts its bundled local gateway automatically. Choose **Start new order** for kiosk guests. Demo staff login usernames: `admin`, `counter`, `picker`, `customer`; password: `fresh123`. These accounts are intentionally insecure and for demonstrations only. A connected Firebase database cannot be opened in demo mode after linking. In Firebase mode, the demo login is disabled.

The first launch creates the local database at `D:\FreshPlate\Database\freshplate.db` when a D: drive exists. If it does not, the default is `%LOCALAPPDATA%\FreshPlate\Database\freshplate.db`. If D: exists but is not writable, create/grant access to `D:\FreshPlate` or change the data path in configuration. It also creates `Receipts`, `Backups`, and `Config` folders under the data root. The actual launcher configuration is `%LOCALAPPDATA%\FreshPlate\Config\desktop.json`, so it can be found even when the data root changes. Keep the same Windows user account on the shop host or configure each user appropriately.

The kiosk resets on successful return from the print dialog, or with **Next customer**, or after 3 minutes of pointer inactivity. The previously confirmed order remains in SQLite. A failed/cancelled print does not delete an order. A PDF archive is attempted at confirmation, and receipt printing uses the Windows print dialog (A5 layout, not a custom 80 mm driver). USB QR scanners that act as keyboards can type the printed receipt code into the cashier input. Use the public pickup display for order codes only. The next guest receives a new gateway session, and cannot view earlier customers' order history through the app.

## Firebase connection (single authoritative shop host)

The gateway writes to SQLite first, atomically committing catalogue changes, changed orders and an outbox event. A background process pushes outbox revisions to Firestore when connected, retrying every five seconds after failure. It never automatically replaces SQLite with cloud state. Staff workstations use the local shop host; they do not maintain independent writable stock databases. This avoids duplicate offline inventory consumption. Cloud synchronization is one-way (SQLite to Firestore), not a multi-master database. Cloud backup restore and migration are manual procedures, not an automated feature.

1. Create a project at https://console.firebase.google.com/ (Spark plan is suitable for a small demo subject to quota).
2. Create **Cloud Firestore**, production mode. Publish the supplied `gateway/firestore.rules`. The trusted Admin SDK uses IAM, not direct client access.
3. Enable Email/Password in **Authentication**. Create admin, counter and picker staff accounts. Optional customer accounts may be created for non-kiosk shopping. Copy each UID and create a document in Firestore collection `roles` whose ID is the UID and fields are `name` (string), `role` (one of `admin`, `counter`, `picker`, `customer`). Do not allow customers to set their own roles.
4. Register a web app to get the Firebase Web API key and project ID. Under Project Settings > Service accounts, generate a private service account JSON key if permitted. Keep the JSON in a private folder on the shop host, not in the app, installer or repository. Restrict the file with Windows ACLs. Never copy it to kiosks or staff clients. Production systems should use least-privilege credentials rather than distributing owner keys.
5. Close FreshPlate and stop its gateway with `scripts\stop-gateway.ps1` (in the installed/portable folder this is `stop-gateway.ps1`). Edit `%LOCALAPPDATA%\FreshPlate\Config\desktop.json` to match the following example (replace the sample values). JSON requires escaped backslashes.

```json
{
  "gatewayUrl": "http://127.0.0.1:8080",
  "dataPath": "D:\\FreshPlate",
  "firebase": true,
  "projectId": "your-firebase-project-id",
  "webApiKey": "your-firebase-web-api-key",
  "serviceAccountPath": "D:\\FreshPlateSecrets\\service-account.json",
  "host": "127.0.0.1",
  "port": 8080
}
```

6. Relaunch. Sign in with Firebase staff email/password. The local database is initialized if absent. If converting demo records in the existing database, the initial mirror includes those orders; use a new empty data folder for real shop deployment. Initial migration with more than 450 orders requires manual batching. Firestore records are namespaced by a persistent local UUID in `desktopStores/{storeId}`. Individual orders are stored in its `orders` subcollection; recent inventory movements in `ledger/recent`; new per-revision changes in `events`. The admin dashboard displays the SQLite path, sync queue count and latest sync/error. Do not edit mirrored catalogue/orders directly in Firestore; the local host remains authoritative.

**Offline behavior:** internet outage does not interrupt local orders while the shop gateway is running. Previously signed-in staff sessions continue up to their 12-hour expiry, and guest sessions need no internet. New Firebase staff sign-ins, expired sessions and sign-ins following a gateway restart need internet. No insecure cached password bypass is provided. After cloud access returns the outbox resumes in order. If the gateway itself or LAN fails, remote stations cannot transact. Do not create an independent offline database per station.

## Multiple physical stations

For local demonstration, open multiple instances of the desktop client on the same PC and sign in to different roles. Each instance uses its own cookie jar. The gateway stays running independently when the desktop window is closed. On a controlled private LAN, configure the host to listen on `0.0.0.0` and allow inbound TCP 8080 on the private firewall; the host's own gatewayUrl remains localhost. Install the client on other PCs, set their gatewayUrl to the host's LAN address (e.g. `http://192.168.1.20:8080`) and restart; the remote clients do not start local gateway. You can run `display.html` from the web fallback on a monitor, or use native pickup display.

**Security:** plain HTTP is only acceptable for isolated demonstrations. Staff credentials and sessions need HTTPS/TLS for real deployment, with certificate validation, reverse proxy, firewall, rate limiting, hardened host and least-privilege IAM. Do not expose port 8080 to the public internet. A public kiosk needs Windows kiosk-mode/OS access restrictions so customers cannot inspect receipt archives, switch applications, or open local files. The application itself is not an OS kiosk lockdown. Local demo passwords and local SQLite are not protected against a person with filesystem access. Card, bKash and Nagad transactions remain simulated records.

## Backups and data retention

Use `powershell -NoProfile -ExecutionPolicy Bypass -File .\backup.ps1` in the installed folder, or `scripts\backup.ps1` in source. It uses SQLite `VACUUM INTO` to create a consistent live copy, then integrity-checks it. Keep backups on a different physical disk or secure external backup destination as well; a D: partition on the same physical drive is not disaster protection. Keep the database and its `-wal`/`-shm` files together. Do not copy just the live `.db` file. Close all clients and stop the gateway before any restore or upgrades. Never run two primary hosts from a cloned database; cloud revision conflicts deliberately stop synchronization. Manual restore needs a coordinated cloud revision reconciliation, not simply overwriting the current database. Uninstall does not remove the data root. The local database contains the latest order snapshots, catalogue, audit revisions and a durable outbox. The original inventory UI retains its 2,000 most recent movement rows; new audit revisions persist separately. No automatic purge is implemented.

## Implemented native screens and behavior

- Native Material 3 desktop UI, role-specific navigation, light/dark toggle; English/Bangla recipe and product names with tolerant search.
- Kiosk, recipes, products, active discounts, cart; servings, portion and waste calculation, dietary filters, brand/substitute/manual ingredient options, optional item removal, budget enforcement, QR receipt, PDF archive and printing, scheduled pickup/delivery and coupon input.
- Budget-based menu generator, weekly/monthly/Ramadan/guest planners using the original FreshPlate algorithms. Editable meal rows, monthly household extras, weekly or full-period shopping and consolidated lists. Existing server pricing and stock checks are reused.
- Cashier lookup/payment/change; picker checklist, priority/wait display, route preview drawn with Flutter CustomPainter, bag labels and ready/completed status; public code-only pickup display.
- Admin dashboard, stock and expiry, dated batches, FEFO deductions, near-expiry discounts, order history, CSV export, recipe editor, VAT/wastage/expiry settings and database health.

## Not fully ported / not verified

This is a substantial native migration source package, not a complete feature-for-feature certified rewrite. Backend remains JavaScript/Node, not Dart. The original v3 web source remains available as reference/fallback. Native UI still lacks saved favorite/meal-plan persistence, nutrition panel and detailed allergen display, automated cheapest-substitute optimization, voice/camera scanning, cooking timer, festival recommendation UI, full Bangla translation, some original admin user/coupon/demo-generation/reset controls, direct silent thermal printing, and mobile-specific/PWA/share integrations. Firebase-connected staff role creation is through Firebase Console. Native desktop UI is not compiled or visually verified in this Linux environment. Test results refer to actual Node/SQLite and HTTP tests and a mock cloud; no live Firebase or physical devices were tested. Windows installer script is provided, not an executable. User has to build and test it on Windows. Real multi-branch cloud-first synchronization, secure offline staff authentication, database restore automation, encrypted-at-rest local storage, complete immutable audit identities and large-store scaling are future production tasks.

## Repository layout

```
freshplate-desktop/
  lib/                  Native Flutter UI and API/receipt code
  pubspec.yaml          Flutter dependencies
  test/                 Flutter utility test (run on Windows)
  gateway/              Original v3 web code and trusted gateway
    server/             SQLite store, Firebase mirror, API and tests
  installer/            Inno Setup script
  scripts/              Build, backup, stop-gateway PowerShell scripts
  TEST-RESULTS.txt      Actual test output and verification boundaries
  README.md             This guide
```
