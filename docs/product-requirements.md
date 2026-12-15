# Product Requirements Document (PRD) — Waypoint

## 1. Overview
**Waypoint** is an offline-first, privacy-preserving travel bucket-list application. Users save places they discover across social media, videos, articles, and recommendations, and receive a local proximity reminder when physically nearby—even without an internet connection.

## 2. Core Principles
- **Offline-First:** Place metadata and geographic coordinates are persisted locally on-device (`Room` on Android, `localStorage` + Service Worker cache on Web).
- **Private by Default:** Location checks execute strictly on the user's device. Coordinates and travel history are never transmitted to external servers.
- **Best-Effort Proximity:** Background location checks respect OS battery constraints and user-configured reminder radii.

## 3. MVP Functional Requirements
1. **Place Management (CRUD):** Add, view, edit, mark visited, and delete saved places (`id`, `name`, `latitude`, `longitude`, `notes`, `sourceUrl`, `createdAt`, `isVisited`, `lastNotifiedAt`).
2. **Uncertain Coordinates ("Needs Pin"):** Places without exact coordinates remain valid entries with nullable `latitude`/`longitude` and are excluded from proximity checks until pinned.
3. **Configurable Proximity Radius:** Default reminder radius of **500 m** (adjustable from 100 m to 5 km) using Haversine great-circle distance.
4. **Notification Cooldown:** Prevent alert fatigue by enforcing a cooldown period (e.g., 6 hours) or visited-state suppression once a nearby reminder fires.
5. **Portable Data Backup:** Local JSON export and import so users can transfer saved places between devices without cloud accounts.

## 4. Non-Goals (Out of Scope for v1)
- Automated scraping of third-party social platforms
- Cloud accounts, authentication, or real-time sync
- Turn-by-turn navigation or downloadable offline vector map tiles
