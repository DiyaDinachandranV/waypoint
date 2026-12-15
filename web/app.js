const STORAGE_KEY = "waypoint_places_v1";

let places = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const form = document.getElementById("place-form");
const listEl = document.getElementById("places-list");
const countEl = document.getElementById("count");
const radiusInput = document.getElementById("radius");
const radiusVal = document.getElementById("radius-val");
const statusBox = document.getElementById("status-box");
const networkBadge = document.getElementById("network-badge");

// Register Service Worker for full offline PWA support
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => {
      console.warn("SW registration failed:", err);
    });
  });
}

function updateNetworkStatus() {
  if (!networkBadge) return;
  networkBadge.textContent = navigator.onLine
    ? "Offline-First PWA • Online"
    : "Offline Mode • Local Storage Active";
}
window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
updateNetworkStatus();

function savePlaces() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
  renderPlaces();
}

function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function renderPlaces() {
  countEl.textContent = places.length;
  if (places.length === 0) {
    listEl.innerHTML = `<p class="hint">No saved places yet. Add your first waypoint above.</p>`;
    return;
  }

  listEl.innerHTML = places
    .map((p) => {
      const hasCoords = p.latitude !== null && p.longitude !== null;
      const coordText = hasCoords
        ? `${p.latitude.toFixed(4)}, ${p.longitude.toFixed(4)}`
        : `<span class="tag">Needs Pin</span>`;

      return `
        <div class="place-item ${p.isVisited ? "visited" : ""}">
          <div>
            <strong>${p.name}</strong>
            <div class="place-meta">
              ${coordText}
              ${p.notes ? ` • ${p.notes}` : ""}
              ${p.sourceUrl ? ` • <a href="${p.sourceUrl}" target="_blank" style="color:var(--accent)">Link</a>` : ""}
            </div>
          </div>
          <div class="place-actions">
            <button class="btn secondary small" onclick="toggleVisited('${p.id}')">
              ${p.isVisited ? "Undo" : "Visited"}
            </button>
            <button class="btn danger small" onclick="deletePlace('${p.id}')">Delete</button>
          </div>
        </div>
      `;
    })
    .join("");
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const latRaw = document.getElementById("lat").value.trim();
  const lngRaw = document.getElementById("lng").value.trim();

  places.unshift({
    id: crypto.randomUUID(),
    name: document.getElementById("name").value.trim(),
    latitude: latRaw !== "" ? parseFloat(latRaw) : null,
    longitude: lngRaw !== "" ? parseFloat(lngRaw) : null,
    notes: document.getElementById("notes").value.trim(),
    sourceUrl: document.getElementById("sourceUrl").value.trim(),
    createdAt: new Date().toISOString(),
    isVisited: false,
  });

  form.reset();
  savePlaces();
});

document.getElementById("use-current-loc").addEventListener("click", () => {
  if (!navigator.geolocation) return alert("Geolocation not supported.");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      document.getElementById("lat").value = pos.coords.latitude.toFixed(6);
      document.getElementById("lng").value = pos.coords.longitude.toFixed(6);
    },
    (err) => alert("Location error: " + err.message)
  );
});

radiusInput.addEventListener("input", () => {
  radiusVal.textContent = `${radiusInput.value} m`;
});

document.getElementById("check-proximity").addEventListener("click", () => {
  if (!navigator.geolocation) {
    statusBox.textContent = "Geolocation is not supported by this browser.";
    return;
  }
  statusBox.className = "status-box";
  statusBox.textContent = "Checking GPS location...";

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const radius = parseInt(radiusInput.value, 10);

      const nearby = places.filter((p) => {
        if (p.isVisited || p.latitude === null || p.longitude === null) return false;
        return distanceMeters(latitude, longitude, p.latitude, p.longitude) <= radius;
      });

      if (nearby.length > 0) {
        statusBox.className = "status-box nearby";
        statusBox.textContent = `Nearby (${nearby.length}): ${nearby.map((n) => n.name).join(", ")}`;
      } else {
        statusBox.textContent = `No unvisited places within ${radius} m of (${latitude.toFixed(4)}, ${longitude.toFixed(4)}).`;
      }
    },
    (err) => {
      statusBox.textContent = `Permission/GPS error: ${err.message}`;
    },
    { enableHighAccuracy: true }
  );
});

window.toggleVisited = (id) => {
  places = places.map((p) => (p.id === id ? { ...p, isVisited: !p.isVisited } : p));
  savePlaces();
};

window.deletePlace = (id) => {
  places = places.filter((p) => p.id !== id);
  savePlaces();
};

document.getElementById("export-json").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(places, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "waypoint-places.json";
  a.click();
});

document.getElementById("import-json").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (!Array.isArray(imported)) throw new Error("Invalid format");
      const existingIds = new Set(places.map((p) => p.id));
      const newEntries = imported.filter((p) => p.id && p.name && !existingIds.has(p.id));
      places = [...newEntries, ...places];
      savePlaces();
      alert(`Imported ${newEntries.length} new place(s).`);
    } catch {
      alert("Could not import JSON. Make sure it is a valid Waypoint backup file.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

document.getElementById("clear-all").addEventListener("click", () => {
  if (confirm("Remove all saved places from this browser?")) {
    places = [];
    savePlaces();
  }
});

renderPlaces();
