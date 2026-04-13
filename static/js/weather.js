/**
 * weather.js — Open-Meteo API (FREE, no key needed)
 * Exports window.currentWeather for crops.js / chatbot.js
 */

const WMO_CODES = {
  0:"☀️ Clear sky", 1:"🌤️ Mainly clear", 2:"⛅ Partly cloudy", 3:"☁️ Overcast",
  45:"🌫️ Foggy", 48:"🌫️ Icing fog",
  51:"🌦️ Light drizzle", 53:"🌦️ Drizzle", 55:"🌧️ Heavy drizzle",
  61:"🌧️ Slight rain", 63:"🌧️ Moderate rain", 65:"🌧️ Heavy rain",
  71:"❄️ Light snow", 73:"❄️ Moderate snow", 75:"❄️ Heavy snow",
  80:"🌦️ Showers", 81:"🌧️ Moderate showers", 82:"⛈️ Violent showers",
  95:"⛈️ Thunderstorm", 96:"⛈️ Thunderstorm + hail", 99:"⛈️ Thunderstorm + hail"
};

window.currentWeather = null;

async function loadWeather() {
  const lat = parseFloat(localStorage.getItem("lat"));
  const lon = parseFloat(localStorage.getItem("lon"));
  const el  = document.getElementById("weather-content");
  if (!el) return;

  if (isNaN(lat) || isNaN(lon)) {
    el.innerHTML = `<div class="banner banner-warn">
      ⚠️ <strong>${t("noLocation")}</strong>
      <br><a href="/">← ${t("navDashboard")}</a>
    </div>`;
    return;
  }

  el.innerHTML = `<div style="color:var(--text-light);font-size:13px;">${t("loadingWeather")}</div>`;

  try {
    const url = "https://api.open-meteo.com/v1/forecast"
      + `?latitude=${lat}&longitude=${lon}`
      + "&current_weather=true"
      + "&hourly=relative_humidity_2m,precipitation_probability"
      + "&forecast_days=1&timezone=auto";

    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    if (!data.current_weather) throw new Error("No current_weather in response");

    const cw       = data.current_weather;
    const humidity   = data.hourly?.relative_humidity_2m?.[0] ?? "—";
    const rainChance = data.hourly?.precipitation_probability?.[0] ?? "—";
    const desc       = WMO_CODES[cw.weathercode] || "🌡️ Code " + cw.weathercode;

    window.currentWeather = {
      temp:       cw.temperature,
      wind:       cw.windspeed,
      code:       cw.weathercode,
      desc,
      humidity,
      rainChance
    };

    el.innerHTML = `
      <div class="stat-row">
        <div class="stat-card">
          <div class="stat-val">${cw.temperature}°C</div>
          <div class="stat-label">${t("temperature")}</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${cw.windspeed}</div>
          <div class="stat-label">${t("wind")}</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${humidity}%</div>
          <div class="stat-label">${t("humidity")}</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${rainChance}%</div>
          <div class="stat-label">${t("rainChance")}</div>
        </div>
      </div>
      <div style="margin-top:14px;font-size:16px;font-weight:700;color:var(--green-700);">${desc}</div>
      <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
        Source: Open-Meteo · Free · Updated now
      </div>
    `;

    // Trigger dependent sections
    if (typeof loadCrops  === "function") loadCrops();
    if (typeof loadAlerts === "function") loadAlerts();

  } catch (err) {
    el.innerHTML = `
      <div class="banner banner-error">
        ❌ <strong>Weather failed to load</strong><br>
        ${err.message}<br>
        <small>Check internet connection. Open-Meteo is free and requires no API key.</small>
      </div>`;
    // Still run crops/alerts with fallback
    if (typeof loadCrops  === "function") loadCrops();
    if (typeof loadAlerts === "function") loadAlerts();
  }
}

document.addEventListener("DOMContentLoaded", loadWeather);