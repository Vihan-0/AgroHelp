/**
 * map.js — Leaflet map for farm location selection
 * Uses OpenStreetMap + Nominatim (both free, no API key needed)
 */

const DEFAULT_LAT  = 20.5937;
const DEFAULT_LON  = 78.9629;
const DEFAULT_ZOOM = 5;

let map, marker;
let selectedLat = null;
let selectedLon = null;

// Wait for ALL resources (CSS included) so Leaflet reads correct height
window.addEventListener("load", initMap);

function initMap() {
  const mapDiv = document.getElementById("map");
  if (!mapDiv) return;

  map = L.map("map", {
    center:     [DEFAULT_LAT, DEFAULT_LON],
    zoom:       DEFAULT_ZOOM,
    zoomControl: true
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom:    19,
    attribution: '© <a href="https://openstreetmap.org">OpenStreetMap</a>'
  }).addTo(map);

  // Force re-layout (fixes grey tiles)
  [100, 400, 1000].forEach(ms => setTimeout(() => map.invalidateSize(), ms));

  // Restore previously saved location
  const savedLat = parseFloat(localStorage.getItem("lat"));
  const savedLon = parseFloat(localStorage.getItem("lon"));
  if (!isNaN(savedLat) && !isNaN(savedLon)) {
    placeMarker(savedLat, savedLon);
    map.setView([savedLat, savedLon], 13);
    const coordEl = document.getElementById("coord-display");
    if (coordEl) coordEl.textContent =
      `✅ Saved: ${savedLat.toFixed(5)}°N, ${savedLon.toFixed(5)}°E (click map to change)`;
    const saveLocBtn = document.getElementById("save-loc-btn");
    if (saveLocBtn) saveLocBtn.disabled = false;
    // Show dash button if user+location both saved
    if (localStorage.getItem("user_id")) showDashButton();
  }

  // Click to pin
  map.on("click", e => placeMarker(e.latlng.lat, e.latlng.lng));
}

function placeMarker(lat, lon) {
  selectedLat = lat;
  selectedLon = lon;
  if (marker) {
    marker.setLatLng([lat, lon]);
  } else {
    marker = L.marker([lat, lon], { draggable: true }).addTo(map);
    marker.on("dragend", e => {
      const pos = e.target.getLatLng();
      updateCoords(pos.lat, pos.lng);
    });
  }
  updateCoords(lat, lon);
  const saveLocBtn = document.getElementById("save-loc-btn");
  if (saveLocBtn) saveLocBtn.disabled = false;
}

function updateCoords(lat, lon) {
  selectedLat = lat;
  selectedLon = lon;
  const coordEl = document.getElementById("coord-display");
  if (coordEl) coordEl.textContent =
    `📍 Selected: ${lat.toFixed(5)}°N, ${lon.toFixed(5)}°E  ← Click "Save This Location"`;
}

// ── Nominatim search ───────────────────────────────────────────
document.addEventListener("DOMContentLoaded", function () {
  const searchBtn   = document.getElementById("search-btn");
  const searchInput = document.getElementById("location-search");
  const searchMsg   = document.getElementById("search-msg");

  if (searchBtn)   searchBtn.addEventListener("click", doSearch);
  if (searchInput) searchInput.addEventListener("keydown", e => { if (e.key === "Enter") doSearch(); });

  async function doSearch() {
    const query = searchInput ? searchInput.value.trim() : "";
    if (!query) return;
    if (searchBtn) { searchBtn.disabled = true; searchBtn.textContent = "Searching…"; }
    if (searchMsg) searchMsg.className = "hidden";

    try {
      const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q="
        + encodeURIComponent(query);
      const res = await fetch(url, { headers: { "Accept-Language": "en-IN,en" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const results = await res.json();

      if (!results.length) {
        showMsg(searchMsg, "❌ Location not found. Try: Village, District, State", "error");
        return;
      }

      const lat  = parseFloat(results[0].lat);
      const lon  = parseFloat(results[0].lon);
      const name = results[0].display_name.split(",").slice(0, 3).join(", ");

      map.setView([lat, lon], 13);
      placeMarker(lat, lon);
      showMsg(searchMsg, "✅ Found: " + name, "success");

    } catch (err) {
      showMsg(searchMsg, "❌ Search failed: " + err.message, "error");
    } finally {
      if (searchBtn) { searchBtn.disabled = false; searchBtn.textContent = t("searchBtn"); }
    }
  }
});

// ── Save location ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", function () {
  const saveLocBtn = document.getElementById("save-loc-btn");
  const locMsg     = document.getElementById("loc-msg");
  if (!saveLocBtn) return;

  saveLocBtn.addEventListener("click", async function () {
    if (selectedLat === null) {
      showMsg(locMsg, "❌ Click the map to select your farm first.", "error");
      return;
    }
    const userId = localStorage.getItem("user_id");
    if (!userId) {
      showMsg(locMsg, "❌ Please complete Step 1 — save your name first.", "error");
      return;
    }

    saveLocBtn.disabled    = true;
    saveLocBtn.textContent = t("saving");

    try {
      const res = await fetch("/save_location", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ user_id: parseInt(userId), lat: selectedLat, lon: selectedLon })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      localStorage.setItem("lat", selectedLat);
      localStorage.setItem("lon", selectedLon);

      showMsg(locMsg,
        `✅ Farm location saved! (${selectedLat.toFixed(4)}, ${selectedLon.toFixed(4)})`,
        "success");

      showDashButton();

    } catch (err) {
      showMsg(locMsg, "❌ Save failed: " + err.message, "error");
    } finally {
      saveLocBtn.disabled    = false;
      saveLocBtn.textContent = t("saveLocation");
    }
  });
});

function showDashButton() {
  const sec = document.getElementById("dash-section");
  if (sec) sec.classList.remove("hidden");
}

function showMsg(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className   = (type === "error" ? "error-msg" : "success-msg") + " mt-8";
  el.classList.remove("hidden");
}