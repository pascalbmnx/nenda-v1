# NENDA — Tanzania Smart Bus Booking Experience

NENDA is a complete **frontend-only** bus booking demo built with HTML5, CSS3 and vanilla JavaScript (ES6+). It lets visitors explore Tanzanian routes, filter locally generated bus schedules, choose seats on an interactive coach map, complete a clearly labelled payment simulation, and keep a boarding-pass style ticket offline.

> **Important:** NENDA does not sell tickets, process payments, contact bus operators, or provide real GPS tracking. Every booking, payment method, journey stage and map movement is a local simulation stored on the device.

## Run the project

Because the app uses ES modules, it must be served over HTTP (not opened as a `file://` page).

### VS Code Live Server

1. Install the **Live Server** extension in VS Code.
2. Open the `nenda/` folder in VS Code.
3. Right-click `index.html` and choose **Open with Live Server**.
4. The app opens at `http://127.0.0.1:5500/` (or the port shown by Live Server).

### Local static server (alternative)

From the `nenda/` directory, run any static server. For example, with Node.js installed only as a development server tool:

```sh
npx serve .
```

Then open the printed local URL. No build step, bundler, package installation or backend is required for the application itself.

## Offline access

When the app is served from `localhost` or HTTPS, the service worker caches the application shell. Once cached:

- all pages and modules open without a network connection;
- previously created tickets remain available from IndexedDB (or the LocalStorage fallback);
- QR codes and PDF tickets are generated locally, with no external library or network request.

The tracking page loads Leaflet/OpenStreetMap assets from a CDN when online. When offline or when the CDN is unavailable, it automatically switches to a built-in SVG map simulation.

## Project structure

```text
nenda/
├── index.html                 # Application shell and module entry point
├── manifest.json              # PWA manifest
├── service-worker.js          # Offline shell cache
├── README.md
├── assets/
│   ├── icons/nenda-mark.svg   # Favicon and manifest icon
│   ├── images/                # Reserved for future artwork
│   ├── buses/                 # Reserved for future bus artwork
│   └── destinations/          # Reserved for future destination artwork
├── css/
│   ├── design-system.css      # Tokens, typography, spacing, utilities
│   ├── themes.css             # Light and dark themes
│   ├── main.css               # Layout and shell
│   ├── components.css         # Cards, forms, navigation, ticket UI
│   ├── animations.css         # Keyframes, transitions, reduced motion
│   └── responsive.css         # Desktop, tablet and mobile breakpoints
└── js/
    ├── app.js                 # Bootstrap and preferences
    ├── router.js              # Hash router with mount/cleanup lifecycle
    ├── i18n.js                # English and Swahili translations
    ├── data/
    │   ├── destinations.js     # 18 cities, terminals and helpers
    │   ├── operators.js        # Operators, categories, amenities, fees
    │   ├── routes.js           # Curated and generated routes
    │   ├── buses.js            # Deterministic schedules and seat pricing
    │   └── content.js          # Editorial content, FAQ, stages, seeds
    ├── services/
    │   ├── storage.js          # LocalStorage + IndexedDB abstraction
    │   ├── search.js           # Search, filters and sorting
    │   ├── booking.js          # Booking lifecycle and ticket records
    │   ├── tracking.js         # User-controlled local movement simulation
    │   ├── qr.js               # Dependency-free QR SVG generator
    │   └── pdf.js              # Dependency-free PDF writer
    ├── components/
    │   ├── navbar.js           # Header, drawers, dropdowns, footer, bottom nav
    │   ├── seat-selector.js    # Interactive coach seat map
    │   ├── ticket.js           # Boarding pass and journey timeline
    │   ├── notifications.js    # Local notification lists
    │   └── ui.js               # SVG icons, artwork, modals, toasts, helpers
    └── pages/
        ├── home.js             # Homepage and fare calculator
        ├── search.js           # Results, filters and details
        ├── seats.js            # Seat selection page
        ├── booking.js          # Passenger details and checkout
        ├── tickets.js          # Ticket collection
        ├── ticket.js           # Digital ticket view
        ├── tracking.js         # Leaflet/OSM simulation page
        ├── profile.js          # Dashboard and preferences
        ├── routes.js           # Route explorer
        └── help.js             # FAQ and local support form
```

## Data and persistence

- **LocalStorage:** preferences, profile, recent searches, saved routes, notifications, checklist, support messages, occupied seats and tracking state.
- **IndexedDB:** ticket records for offline access, with a LocalStorage fallback if IndexedDB is unavailable.
- All application data lives in `js/data/`. Pages render from those modules and services rather than hardcoded UI strings.
- The `storage.js` service is the only persistence boundary, so it can later be replaced with a REST client without rewriting page components.

## Testing checklist

1. **Homepage and navigation** — hero headline, animated bus, desktop links, mobile bottom bar, profile dropdown, notification panel, theme switcher and all CTAs work.
2. **Destination selection** — search by city or terminal, select departure/arrival, swap locations, and open popular routes.
3. **Bus search** — results are generated for the selected route/date and each card shows operator, times, terminals, price, seats, category, amenities and rating.
4. **Filters and sorting** — price range, departure time, operator, category, minimum seats and every sort option update the list; empty and loading states appear correctly.
5. **Seat selection** — driver, entrance, aisle, occupied, premium and available seats render; selection/deselection and the passenger limit work.
6. **Passenger form validation** — required fields, email format, Tanzanian phone formats and the simulation acknowledgement are validated with inline errors.
7. **Booking creation** — confirmation dialog creates a unique local reference and a notification; no payment is claimed as real.
8. **Ticket generation** — boarding-pass layout, QR code, fare breakdown, reference and simulated status are shown.
9. **Ticket download and printing** — PDF download works offline and the print action uses the print stylesheet.
10. **Journey progress** — eight stages, animated bus, progress percentage and the user-controlled advance action work.
11. **Tracking simulation** — Leaflet/OSM map or offline SVG fallback, start/pause/reset, speed control, route selection and clear simulation labels work.
12. **LocalStorage persistence** — reload the page and confirm profile, preferences, recent searches, saved routes, checklist and occupied seats remain.
13. **Profile management** — edit the profile, change preferences, export local data and delete local booking records.
14. **Light and dark themes** — switch from the header, profile or footer; the choice survives reload.
15. **English and Swahili switching** — switch from the header, profile dropdown or footer; interface text updates and survives reload.
16. **Responsive mobile interface** — check 360–430 px widths for the top bar, bottom navigation, cards, seat map and ticket; there should be no horizontal overflow.
17. **Offline access** — load the app once, go offline, reopen it and view a saved ticket, QR code and PDF download.

## Accessibility notes

- Keyboard-accessible controls, visible focus rings and a skip link.
- Dialogs trap focus and close with Escape; toasts use live regions.
- SVG icons include accessible labels where they carry meaning.
- Reduced motion is respected from the OS preference or the dashboard toggle.

## Limitations by design

- No backend, account system, real inventory, payments or operator notifications.
- Seat occupancy and schedules are deterministic local simulations; no random booking statuses.
- Map coordinates are approximate and movement is explicitly labelled as a simulation, never real GPS.
