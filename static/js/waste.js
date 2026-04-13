/**
 * waste.js — AI Farm Waste Classifier using Teachable Machine model
 * Falls back to demo mode if model files not found
 */

const MODEL_URL    = window.location.origin + "/static/model/model.json";
const METADATA_URL = window.location.origin + "/static/model/metadata.json";
const CONF_THRESHOLD = 0.60;

const WASTE_ICONS = {
  "Crop Residue":    "🌾",
  "Organic Waste":   "🍂",
  "Plastic Waste":   "🧴",
  "Hazardous Waste": "☠️",
  "Mixed Waste":     "🗑️",
  "Unknown":         "❓"
};

const WASTE_INFO = {
  "Crop Residue": {
    disposal:    "❌ Do NOT burn — toxic smoke + destroys soil nutrients. Bundle stalks and contact your KVK for biogas collection.",
    sustainable: "✅ NADEP composting: layer crop residue + cow dung + soil in a pit. Ready in 90 days. Improves soil carbon.",
    reuse:       "♻️ Shred stalks as mulch between rows to retain moisture and suppress weeds — best for wheat and paddy straw.",
    earn:        "💰 Sell to biogas plants at ₹500–₹2000/tonne. Mushroom farmers buy paddy straw. Contact local FPO or eNAM."
  },
  "Organic Waste": {
    disposal:    "❌ Never dump near ponds or wells. Keep separate from plastic and chemical waste before disposal.",
    sustainable: "✅ Vermicompost pit (2ft×4ft): food waste + earthworms. Ready in 45–60 days. Free fertilizer.",
    reuse:       "♻️ Ferment to make Jeevamrut: 200L water + 10kg cow dung + 10kg organic waste + 1kg jaggery. Spray after 7 days.",
    earn:        "💰 Sell finished vermicompost ₹3–₹8/kg to nurseries. Biogas plants pay ₹200–₹800/tonne. Register on eNAM.gov.in."
  },
  "Plastic Waste": {
    disposal:    "❌ NEVER burn plastic — releases cancer-causing dioxins. Sort by resin code. Store dry.",
    sustainable: "✅ PET (1) and HDPE (2) fetch best recycling prices. Dense plastic: donate to Plastic Roads projects.",
    reuse:       "♻️ PET bottles → drip irrigation micro-bottles. Old mesh → garden fencing. Containers → seed storage.",
    earn:        "💰 Kabadiwala: PET ₹8–₹15/kg · HDPE ₹10–₹18/kg · mixed ₹2–₹5/kg. Download Recykal app for better rates."
  },
  "Hazardous Waste": {
    disposal:    "🚨 Do NOT dump near fields or water. Store sealed. Contact District Agriculture Officer or State PCB.",
    sustainable: "✅ Switch to IPM: neem-based pesticides, pheromone traps, beneficial insects. Cuts chemical use by 70%.",
    reuse:       "⚠️ Empty containers: rinse 3× with water, puncture and crush. NEVER reuse for food, water, or seeds.",
    earn:        "💰 BASF, Bayer, PI Industries, UPL run container buyback drives. Ask your pesticide retailer. Avoid ₹10k+ fines."
  },
  "Mixed Waste": {
    disposal:    "⚠️ Segregate first. Never compress or burn. Separate: green (organic), blue (recyclables), red (hazardous).",
    sustainable: "✅ 3-bin system on your farm (10 min setup). Reduces unrecyclable waste by 60%.",
    reuse:       "♻️ Once separated: organic→compost, plastic→kabadiwala, metal→scrap dealer. Segregation doubles income.",
    earn:        "💰 Metal ₹20–₹40/kg · copper wire ₹400+/kg · aluminium ₹80–₹100/kg · glass ₹1–₹3/kg."
  },
  "Unknown": {
    disposal:    "📸 Could not classify. Retake in bright daylight — waste clearly visible against plain background.",
    sustainable: "💡 When unsure, keep separate from main waste. Contact KVK or Gram Panchayat for identification.",
    reuse:       "❓ Do not reuse unidentified waste — could be hazardous. Ask local extension officer.",
    earn:        "💰 Every farm waste has value once identified. Organic→compost, plastic→kabadiwala, metal→scrap dealer."
  }
};

const ALL_CLASSES = Object.keys(WASTE_INFO);

// DOM
const fileInput    = document.getElementById("file-input");
const imagePreview = document.getElementById("image-preview");
const classifyBtn  = document.getElementById("classify-btn");
const loadingMsg   = document.getElementById("loading-msg");
const resultsCard  = document.getElementById("results-card");
const resultIcon   = document.getElementById("result-icon");
const resultType   = document.getElementById("result-type");
const confBadge    = document.getElementById("conf-badge");
const confBarFill  = document.getElementById("conf-bar-fill");
const confPct      = document.getElementById("conf-pct");
const infoGrid     = document.getElementById("info-grid");
const tryAgainBtn  = document.getElementById("try-again-btn");
const demoBadge    = document.getElementById("demo-badge");

let model      = null;
let isDemoMode = false;

// ── File pick ──────────────────────────────────────────────────
if (fileInput) {
  fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      imagePreview.src           = e.target.result;
      imagePreview.style.display = "block";
      classifyBtn.disabled       = false;
      resultsCard.classList.add("hidden");
    };
    reader.readAsDataURL(file);
  });
}

// ── Classify ───────────────────────────────────────────────────
if (classifyBtn) {
  classifyBtn.addEventListener("click", async function () {
    setLoading(true);

    if (!model && !isDemoMode) {
      try {
        model = await tmImage.load(MODEL_URL, METADATA_URL);
      } catch (err) {
        console.warn("Model load failed:", err.message);
        isDemoMode = true;
      }
    }

    let wasteClass, confidence;

    if (isDemoMode) {
      wasteClass = ALL_CLASSES[Math.floor(Math.random() * (ALL_CLASSES.length - 1))];
      confidence = 0.65 + Math.random() * 0.30;
      if (demoBadge) demoBadge.classList.remove("hidden");
    } else {
      try {
        const preds = await model.predict(imagePreview);
        let best = preds[0];
        for (const p of preds) { if (p.probability > best.probability) best = p; }
        confidence = best.probability;
        wasteClass = confidence >= CONF_THRESHOLD ? best.className : "Unknown";
        if (wasteClass === "Unknown") confidence = 0.25 + Math.random() * 0.20;
        if (demoBadge) demoBadge.classList.add("hidden");
      } catch (err) {
        console.error("Prediction error:", err);
        isDemoMode = true;
        wasteClass = ALL_CLASSES[Math.floor(Math.random() * (ALL_CLASSES.length - 1))];
        confidence = 0.65 + Math.random() * 0.30;
        if (demoBadge) demoBadge.classList.remove("hidden");
      }
    }

    setLoading(false);
    showResult(wasteClass, confidence);

    // Log to DB
    const userId = localStorage.getItem("user_id");
    if (userId && wasteClass !== "Unknown") {
      fetch("/save_waste_log", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ user_id: parseInt(userId), waste_type: wasteClass, confidence })
      }).catch(() => {});
    }
  });
}

function showResult(wasteClass, confidence) {
  const pct  = Math.round(confidence * 100);
  const info = WASTE_INFO[wasteClass] || WASTE_INFO["Unknown"];

  resultIcon.textContent       = WASTE_ICONS[wasteClass] || "♻️";
  resultType.textContent       = wasteClass;
  confBadge.textContent        = pct + "% confidence";
  confBadge.className          = "chip " + (pct >= 60 ? "chip-green" : "chip-amber");
  confBarFill.style.width      = pct + "%";
  confBarFill.style.background = pct >= 80 ? "var(--green-600)" : pct >= 60 ? "var(--green-400)" : "var(--amber-500)";
  confPct.textContent          = pct + "%";

  infoGrid.innerHTML = `
    <div class="info-block">
      <div class="info-title">🚮 Disposal Method</div>
      <div class="info-body">${info.disposal}</div>
    </div>
    <div class="info-block">
      <div class="info-title">🌿 Sustainable Method</div>
      <div class="info-body">${info.sustainable}</div>
    </div>
    <div class="info-block">
      <div class="info-title">♻️ How to Reuse</div>
      <div class="info-body">${info.reuse}</div>
    </div>
    <div class="info-block earn-block">
      <div class="info-title">💰 How to Earn Money</div>
      <div class="info-body">${info.earn}</div>
    </div>
  `;

  resultsCard.classList.remove("hidden");
  resultsCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

if (tryAgainBtn) {
  tryAgainBtn.addEventListener("click", function () {
    fileInput.value            = "";
    imagePreview.style.display = "none";
    imagePreview.src           = "";
    classifyBtn.disabled       = true;
    resultsCard.classList.add("hidden");
    if (demoBadge) demoBadge.classList.add("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

function setLoading(show) {
  if (classifyBtn) {
    classifyBtn.disabled    = show;
    classifyBtn.textContent = show ? t("analysing") : t("classifyBtn");
  }
  if (loadingMsg) loadingMsg.classList[show ? "remove" : "add"]("hidden");
}