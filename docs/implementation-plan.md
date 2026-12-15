# Implementation Plan — Waypoint

## Phase 1: Product Decisions & Architecture (Completed)
- **Primary Mobile Target:** Native Android using **Kotlin + Jetpack Compose + Room (SQLite)**.
- **Web Companion:** Vanilla HTML/CSS/JS Progressive Web App (PWA) deployed on Vercel (`https://waypoint-web-beta.vercel.app/`).
- **Default Proximity Rule:** 500 m radius, Haversine distance calculation, nullable coordinates (`Needs Pin` state).

## Phase 2: Offline-First Web Companion & PWA (Completed)
- Local persistence via `localStorage` + JSON export/import portability.
- Service Worker (`sw.js`) and `manifest.json` for full offline asset loading and home-screen installation.
- Browser Geolocation API integration for live proximity testing.

## Phase 3: Android Local Data Layer (`app/`)
- Configure Gradle (`Room`, `Coroutines`, `Lifecycle ViewModel`, `Play Services Location`, `WorkManager`).
- Implement `PlaceEntity`, `PlaceDao`, and `WaypointDatabase`.
- Implement pure Kotlin `DistanceCalculator.haversineMeters()` with unit tests.

## Phase 4: Android Compose UI & Proximity Worker
- Build `PlacesListScreen`, `AddEditPlaceScreen`, and `SettingsScreen`.
- Request `ACCESS_FINE_LOCATION` and `POST_NOTIFICATIONS` with clear rationale UI.
- Implement `ProximityCheckWorker` via `WorkManager` + `FusedLocationProviderClient` with notification cooldowns.

## Phase 5: Real-Device Offline Field Validation
- Test on physical Android hardware in Airplane Mode (GPS enabled, cellular/Wi-Fi disabled).
- Verify notification triggers, cooldown suppression, and battery impact across Android 12–15.
