# Waypoint_travel_cofriend

Waypoint is an offline-first travel bucket-list app. Save places you want to visit, then get a reminder when you’re nearby—even without internet, as long as the place is saved on your device and location services are enabled.

## The problem

People discover places through social media, videos, films, websites, and friends, then forget about them when they travel nearby. Waypoint keeps those places in one list and helps travelers notice when they are close.

## Product principles

- **Offline first:** Saved place details and coordinates are stored on the device.
- **Useful in the moment:** Waypoint checks whether you are near saved places and can notify you.
- **Easy to save:** A place can be added manually, with support for sharing a link or location into the app later.
- **Private by default:** Location is used to provide nearby reminders and is not shared.

> Offline proximity depends on the device having the saved place data and coordinates, location services being enabled, and the operating system allowing the app to run location checks. Background alerts can be delayed or limited by battery settings and platform rules.

## MVP

The first version should focus on:

1. Add a place with a name, coordinates, and optional notes or source link.
2. View, edit, and remove saved places.
3. Store places locally so the list works without internet.
4. Check proximity to saved places and show a notification when the user is nearby.
5. Explain location permissions clearly and let the user control reminder distance.

Social media imports, account sync, collaborative lists, and offline maps can come later.

## Recommended starting stack

**Recommendation: Android-first with Kotlin and Jetpack Compose**, if Android is the first target.

- Kotlin and Compose provide a native Android app experience.
- Android’s location, local storage, and notification APIs are directly available.
- Starting on one platform keeps the MVP smaller while we learn which proximity and saving flows work best.

If iPhone support is needed from the beginning, consider **Flutter**. It can share much of the interface and app logic across Android and iOS, but location permissions and background behavior still need platform-specific implementation and testing.

The platform and stack are still open decisions until we agree on the target devices.

## Initial project structure

The structure below is a starting point; adjust it to the selected platform:

```text
waypoint/
├── README.md
├── docs/
│   ├── product-requirements.md
│   └── implementation-plan.md
└── app/                 # Application source, after choosing a platform
Initial data model
A saved place should contain enough information for nearby checks to work offline:
- id: stable local identifier
- name: place name
- latitude and longitude: coordinates
- notes: optional personal context
- sourceUrl: optional link where the place was discovered
- createdAt: when it was saved
- isVisited: whether the user has marked it visited
Coordinates should be confirmed or editable when an imported link does not identify a precise location.
Implementation plan
Phase 1: Product decisions
- Choose Android-first or cross-platform.
- Agree on the default nearby reminder distance and whether users can change it.
- Decide how a place with an uncertain location should be represented.
Phase 2: Local place list
- Create the app shell and basic navigation.
- Add, view, edit, and delete places.
- Store place data locally and handle app restarts.
Phase 3: Nearby reminders
- Request location permission with a clear explanation.
- Compare the device location with saved coordinates.
- Add notifications and controls for reminder distance and visited places.
- Show a useful state when permission is off or location accuracy is low.
Phase 4: Real-device validation
- Test with location services enabled and internet disconnected.
- Test foreground and background behavior on supported devices.
- Check battery impact, duplicate reminders, and permission-denied flows.
Key risks and constraints
- Mobile operating systems limit background location work to protect battery and privacy. Nearby alerts should be described as best effort, not guaranteed.
- GPS accuracy varies with buildings, weather, device settings, and surroundings.
- A shared social link may not contain a reliable place name or coordinate; the user may need to confirm the location.
- Downloading offline maps can require substantial storage and may involve separate licensing or provider terms.
Not in the first release
- Social network scraping or automatic extraction from every platform
- User accounts and cloud synchronization
- Shared or collaborative lists
- Turn-by-turn navigation
- Downloadable map regions
Contributing
Waypoint is at the idea and early setup stage. Once the platform is selected, this section can document how to install dependencies, run the app, and contribute changes.
