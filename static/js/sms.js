/**
 * sms.js — SMS Alert Subscription
 * Pulls crop history + location from DB, sends contextual advisory SMS
 */

document.addEventListener("DOMContentLoaded", async function () {
  const smsSubscribeBtn = document.getElementById("sms-subscribe-btn");
  const smsTestBtn      = document.getElementById("sms-test-btn");
  const smsResult       = document.getElementById("sms-result");

  if (!smsSubscribeBtn && !smsTestBtn) return;

  // Pre-fill crop from last crop history if available
  const userId = localStorage.getItem("user_id");
  if (userId) {
    try {
      const res = await fetch(`/get_crop_history?user_id=${userId}`);
      if (res.ok) {
        const crops = await res.json();
        if (crops.length) {
          const cropSelect = document.getElementById("sms-crop");
          const lastCrop   = crops[0].crop.toLowerCase();
          if (cropSelect) {
            for (const opt of cropSelect.options) {
              if (opt.value === lastCrop) { opt.selected = true; break; }
            }
          }
        }
      }
    } catch (_) {}
  }

  // Pre-select saved language
  const savedLang = localStorage.getItem("lang");
  if (savedLang) {
    const langSel = document.getElementById("sms-lang");
    if (langSel) langSel.value = savedLang;
  }

  // ── Subscribe ────────────────────────────────────────────────
  if (smsSubscribeBtn) {
    smsSubscribeBtn.addEventListener("click", async () => {
      const phone    = document.getElementById("sms-phone")?.value.trim();
      const crop     = document.getElementById("sms-crop")?.value  || "general";
      const language = document.getElementById("sms-lang")?.value  || "en";
      const uId      = parseInt(localStorage.getItem("user_id") || "0");
      const lat      = localStorage.getItem("lat");
      const lon      = localStorage.getItem("lon");

      if (!phone) {
        showSmsResult(smsResult, "❌ Please enter your phone number.", "error");
        return;
      }

      smsSubscribeBtn.disabled    = true;
      smsSubscribeBtn.textContent = t("saving");

      try {
        const res = await fetch("/subscribe_sms", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ phone, crop, language, user_id: uId, lat, lon })
        });
        if (!res.ok) throw new Error("Server error " + res.status);
        const data = await res.json();
        if (data.error) throw new Error(data.error);

        // Show simulated SMS preview
        const msgText = data.message || data.simulated_sms || "(SMS sent)";
        smsResult.innerHTML = `
          <div class="success-msg mt-8">✅ Subscribed successfully!</div>
          <div class="sms-preview">${escapeHtml(msgText)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
            📋 This SMS will also appear in your Flask terminal (simulated mode).
            Add real Twilio credentials in app.py to send actual SMS.
          </div>
        `;

      } catch (err) {
        showSmsResult(smsResult, `❌ Failed: ${err.message}`, "error");
      } finally {
        smsSubscribeBtn.disabled    = false;
        smsSubscribeBtn.textContent = t("subscribeBtn");
      }
    });
  }

  // ── Test SMS ─────────────────────────────────────────────────
  if (smsTestBtn) {
    smsTestBtn.addEventListener("click", async () => {
      const phone = document.getElementById("sms-phone")?.value.trim() || "0000000000";
      const crop  = document.getElementById("sms-crop")?.value || "general";

      smsTestBtn.disabled    = true;
      smsTestBtn.textContent = "Sending…";

      try {
        const res = await fetch("/test_sms", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({ phone, crop })
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        const msg  = data.message || data.simulated_sms || "Test message sent!";

        smsResult.innerHTML = `
          <div class="success-msg mt-8">✅ Test alert sent!</div>
          <div class="sms-preview">${escapeHtml(msg)}</div>
        `;
      } catch (err) {
        showSmsResult(smsResult, `❌ Test failed: ${err.message}`, "error");
      } finally {
        smsTestBtn.disabled    = false;
        smsTestBtn.textContent = t("testAlertBtn");
      }
    });
  }
});

function showSmsResult(container, text, type) {
  if (!container) return;
  container.innerHTML = `<div class="${type === "error" ? "error-msg" : "success-msg"} mt-8">${text}</div>`;
}

function escapeHtml(text) {
  return (text || "")
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/\n/g, "<br>");
}