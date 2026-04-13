/**
 * auth.js — Login / Signup handler
 * Works with /save_user (login+signup merged), stores user in localStorage
 */

document.addEventListener("DOMContentLoaded", function () {
  const saveBtn = document.getElementById("save-user-btn");
  const msgBox  = document.getElementById("user-msg");

  // Auto-detect saved user
  const savedId   = localStorage.getItem("user_id");
  const savedName = localStorage.getItem("user_name");
  const savedLang = localStorage.getItem("lang");

  if (savedId && savedName) {
    if (msgBox) msgBox.innerHTML = `<span class="success-msg">${t("alreadyLoggedIn")} (${savedName})</span>`;
    // Pre-fill name if field empty
    const nameInput = document.getElementById("name-input");
    if (nameInput && !nameInput.value) nameInput.value = savedName;
    const langSelect = document.getElementById("lang-select");
    if (langSelect && savedLang) langSelect.value = savedLang;
  }

  if (!saveBtn) return;

  saveBtn.addEventListener("click", async () => {
    const name = document.getElementById("name-input").value.trim();
    const lang = document.getElementById("lang-select").value;

    if (!name) {
      msgBox.innerHTML = `<span class="error-msg">${t("nameRequired")}</span>`;
      return;
    }

    saveBtn.disabled    = true;
    saveBtn.textContent = t("saving");

    try {
      const res = await fetch("/save_user", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ name, language: lang })
      });

      if (!res.ok) throw new Error("Server error " + res.status);
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      // Persist in localStorage
      localStorage.setItem("user_id",   data.user_id);
      localStorage.setItem("user_name", data.user_name || name);
      localStorage.setItem("lang",      lang);

      const msg = data.status === "signup" ? t("accountCreated") : t("welcomeBack");
      msgBox.innerHTML = `<span class="success-msg">${msg}</span>`;

      // Re-apply translations since lang might have changed
      applyTranslations();

    } catch (err) {
      msgBox.innerHTML = `<span class="error-msg">❌ ${err.message}</span>`;
      console.error("Auth error:", err);
    } finally {
      saveBtn.disabled    = false;
      saveBtn.textContent = t("saveInfo");
    }
  });
});

function logout() {
  localStorage.clear();
  window.location.href = "/";
}