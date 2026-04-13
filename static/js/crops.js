/**
 * crops.js — Rule-based crop recommendation + smart alert engine
 * Called after weather.js loads, or independently after 3s timeout
 */

function loadCrops() {
  const el   = document.getElementById("crop-content");
  if (!el) return;
  const temp = window.currentWeather?.temp ?? null;
  const rec  = getCropRecommendations(temp);

  el.innerHTML = `
    <div style="font-size:13px;color:var(--text-light);margin-bottom:10px;">
      ${temp !== null
        ? `${t("temperature")}: <strong>${temp}°C</strong>`
        : "General advice (set location for real-time data)"}
    </div>
    <div class="crop-chips">
      ${rec.crops.map(c => `<div class="crop-chip">🌿 ${c}</div>`).join("")}
    </div>
    <div style="margin-top:14px;font-size:13px;color:var(--text-mid);">
      <strong>${t("seasonalAdvice")}</strong><br>${rec.advice}
    </div>
    <div style="margin-top:10px;font-size:13px;">
      <strong>${t("avoidNow")}</strong>
      ${rec.avoid.map(c => `<span style="color:var(--red-500);margin-right:8px;">✗ ${c}</span>`).join("")}
    </div>
  `;
}

function getCropRecommendations(temp) {
  if (temp === null) {
    return {
      crops:  ["Wheat", "Rice", "Maize", "Sorghum", "Chickpea"],
      avoid:  ["None identified without weather data"],
      advice: "Set your farm location to get temperature-based recommendations."
    };
  }
  if (temp < 5) return {
    crops:  ["Barley", "Peas", "Mustard", "Spinach"],
    avoid:  ["Rice", "Cotton", "Maize", "Tomato"],
    advice: "Very cold. Protect from frost — use poly-tunnels or straw mulch."
  };
  if (temp < 15) return {
    crops:  ["Wheat", "Barley", "Mustard", "Peas", "Potato", "Carrot"],
    avoid:  ["Rice", "Cotton", "Banana", "Sugarcane"],
    advice: "Cool weather — ideal for rabi crops. Ensure adequate irrigation."
  };
  if (temp < 25) return {
    crops:  ["Wheat", "Maize", "Tomato", "Onion", "Cabbage", "Groundnut"],
    avoid:  ["Rice (needs heat)", "Jute"],
    advice: "Mild temperature — excellent growing conditions. Monitor for aphids."
  };
  if (temp < 35) return {
    crops:  ["Rice", "Maize", "Cotton", "Sugarcane", "Soybean", "Groundnut"],
    avoid:  ["Barley", "Peas (bolt in heat)"],
    advice: "Warm kharif season. Ensure consistent irrigation. Watch pest pressure."
  };
  return {
    crops:  ["Cotton", "Sorghum", "Pearl Millet (Bajra)", "Sesame"],
    avoid:  ["Wheat", "Potato", "Cabbage", "Lettuce"],
    advice: "High heat stress! Water early morning or evening. Use mulching to conserve moisture."
  };
}

function loadAlerts() {
  const el    = document.getElementById("alert-content");
  if (!el) return;
  const temp  = window.currentWeather?.temp      ?? null;
  const wind  = window.currentWeather?.wind      ?? null;
  const rain  = window.currentWeather?.rainChance ?? null;
  const alerts = generateAlerts(temp, wind, rain);

  if (!alerts.length) {
    el.innerHTML = `<div style="color:var(--green-700);font-size:13px;">✅ No urgent alerts. Conditions look good!</div>`;
    return;
  }
  el.innerHTML = alerts.map(a => `
    <div class="alert-box ${a.type === 'error' ? 'alert-error' : ''}">
      <strong>${a.icon} ${a.title}</strong>${a.detail}
    </div>
  `).join("");
}

function generateAlerts(temp, wind, rain) {
  const alerts = [];
  if (temp !== null) {
    if (temp >= 38) alerts.push({
      icon: "🔴", title: "Extreme Heat Alert",
      detail: " Irrigate immediately (morning/evening). Apply mulch. Avoid spraying pesticides.",
      type: "error"
    });
    else if (temp >= 33) alerts.push({
      icon: "🟡", title: "High Temperature Warning",
      detail: " Check soil moisture. Cotton and rice can tolerate but watch for wilting."
    });
    if (temp <= 2) alerts.push({
      icon: "🔵", title: "Frost Risk",
      detail: " Cover young seedlings with straw or cloth. Avoid watering at night."
    });
    else if (temp <= 8) alerts.push({
      icon: "🔵", title: "Cold Stress Warning",
      detail: " Delay transplanting rice. Protect potato and tomato seedlings."
    });
  }
  if (wind !== null && wind >= 40) alerts.push({
    icon: "💨", title: "High Wind Alert",
    detail: ` ${wind} km/h — do NOT spray pesticides or fertilisers. Stake tall crops.`
  });
  if (rain !== null && rain >= 70) alerts.push({
    icon: "🌧️", title: "Heavy Rain Expected",
    detail: " Delay harvesting if possible. Check drainage. Avoid field entry when wet."
  });
  if (!alerts.length && temp !== null) alerts.push({
    icon: "✅", title: "Conditions Stable",
    detail: ` Temperature ${temp}°C — no immediate stress. Continue normal schedule.`
  });
  return alerts;
}

// Independent fallback: run after 3s if weather hasn't loaded yet
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(() => {
    const el = document.getElementById("crop-content");
    if (el && el.textContent.includes("Loading")) loadCrops();
    const ael = document.getElementById("alert-content");
    if (ael && ael.textContent.includes("Loading")) loadAlerts();
  }, 3000);
});