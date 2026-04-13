/**
 * soil.js — FINAL FIXED VERSION (auto-run + timeout + robust parsing)
 */

async function loadSoil() {
  const lat = parseFloat(localStorage.getItem("lat"));
  const lon = parseFloat(localStorage.getItem("lon"));
  const el  = document.getElementById("soil-content");

  if (!el) return;

  // No location
  if (isNaN(lat) || isNaN(lon)) {
    el.innerHTML = `
      <div class="banner banner-warn">
        ⚠️ ${t("noLocation")}
      </div>
    `;
    return;
  }

  // Loading state
  el.innerHTML = `
    <div style="color:var(--text-light);font-size:13px;">
      ⏳ ${t("loadingSoil")}
    </div>
  `;

  try {
    const url = `https://rest.isric.org/soilgrids/v2.0/properties/query`
      + `?lon=${lon}&lat=${lat}`
      + `&property=phh2o&property=soc`
      + `&depth=0-5cm&value=mean`;

    // ⏱ Timeout protection (8s)
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const data = await res.json();
    console.log("SOIL API RESPONSE:", data);

    const layers = data?.properties?.layers || [];

    let ph = null;
    let soc = null;

    layers.forEach(layer => {
      const depth = layer.depths?.[0];
      const mean  = depth?.values?.mean;

      if (mean === undefined || mean === null) return;

      if (layer.name === "phh2o") {
        ph = (mean / 10).toFixed(1);
      }

      if (layer.name === "soc") {
        soc = (mean / 10).toFixed(1);
      }
    });

    if (ph === null && soc === null) {
      throw new Error("No soil data available");
    }

    const phAdvice = getPHAdvice(ph);

    el.innerHTML = `
      <div class="stat-row">
        <div class="stat-card" style="background:var(--soil-100);border-color:#d7ccc8;">
          <div class="stat-val" style="color:var(--soil-600);">${ph ?? "—"}</div>
          <div class="stat-label">${t("soilPH")}</div>
        </div>

        <div class="stat-card" style="background:var(--soil-100);border-color:#d7ccc8;">
          <div class="stat-val" style="color:var(--soil-600);">${soc ?? "—"}</div>
          <div class="stat-label">${t("organicCarbon")}</div>
        </div>
      </div>

      <div style="margin-top:12px;font-size:13px;color:var(--text-mid);">
        ${phAdvice}
      </div>

      <div style="font-size:11px;color:var(--text-muted);margin-top:8px;">
        Source: ISRIC SoilGrids · 0–5 cm depth · Free API
      </div>
    `;

  } catch (err) {
    console.error("Soil error:", err);

    el.innerHTML = `
      <div style="font-size:13px;color:var(--text-mid);">
        ⚠️ <strong>Soil data unavailable</strong><br>
        <small>${err.message}</small><br><br>

        <strong>General advisory:</strong><br>
        Most soils have pH between 6.0–7.5.<br>
        Add organic compost to improve fertility.
      </div>
    `;
  }
}


// pH advice
function getPHAdvice(ph) {
  const v = parseFloat(ph);

  if (isNaN(v)) return "💡 Test your soil pH locally for accurate advice.";

  if (v < 5.5) return `🔴 Acidic soil (pH ${v}). Add lime.`;
  if (v < 6.5) return `🟡 Slightly acidic (pH ${v}). Good for maize, potato.`;
  if (v < 7.5) return `🟢 Neutral (pH ${v}). Suitable for most crops.`;
  if (v < 8.5) return `🟡 Slightly alkaline (pH ${v}). Add organic matter.`;

  return `🔴 Highly alkaline (pH ${v}). Use gypsum.`;
}


// ✅ AUTO RUN FIX (THIS WAS YOUR MAIN ISSUE)
document.addEventListener("DOMContentLoaded", loadSoil);