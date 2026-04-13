/**
 * i18n.js — Centralized bilingual dictionary (EN / HI)
 * + SpeechSynthesis read-aloud helper
 * Load this FIRST on every page.
 */

// ── Translation dictionary ─────────────────────────────────────
const TRANSLATIONS = {
  en: {
    /* Header */
    appName:           "AgroHelp",
    appTagline:        "Smart Farming Assistant",
    navDashboard:      "Dashboard",
    navChatbot:        "AI Assistant",
    navSMS:            "SMS Alerts",
    navWaste:          "Waste Classifier",
    navLogout:         "Logout",

    /* Login page */
    loginTitle:        "Welcome, Farmer! 👋",
    loginSubtitle:     "Complete all 3 steps to access your dashboard.",
    step1Title:        "Step 1 — Your Details",
    yourName:          "Your Name *",
    namePlaceholder:   "e.g. Ramesh Kumar",
    language:          "Preferred Language",
    saveInfo:          "💾 Save My Info",
    step2Title:        "Step 2 & 3 — Find & Save Your Farm",
    searchPlaceholder: "Type your village or city",
    searchBtn:         "🔍 Search",
    clickMap:          "📍 Click anywhere on the map to drop your farm pin",
    saveLocation:      "📌 Save This Location (Step 3)",
    goDashboard:       "🚀 Go to Dashboard →",
    alreadyLoggedIn:   "✅ Already logged in — continue below",
    accountCreated:    "✅ Account created!",
    welcomeBack:       "🔁 Welcome back!",
    nameRequired:      "❌ Please enter your name",

    /* Dashboard */
    dashTitle:         "Farm Dashboard",
    welcome:           "Welcome",
    analytics:         "📊 Analytics",
    analyticsDesc:     "Live weather, soil health & crop recommendations",
    chatbot:           "🤖 AI Assistant",
    chatbotDesc:       "Ask questions about crops, pests & farming advice",
    smsAlerts:         "📱 SMS Alerts",
    smsDesc:           "Subscribe to farm advisory messages",
    wasteClassifier:   "♻️ Waste Classifier",
    wasteDesc:         "Upload a photo to identify & manage farm waste",

    /* Weather */
    liveWeather:       "🌤️ Live Weather",
    temperature:       "Temperature",
    wind:              "Wind km/h",
    humidity:          "Humidity",
    rainChance:        "Rain Chance",
    loadingWeather:    "⏳ Fetching weather data…",

    /* Soil */
    soilData:          "🌱 Soil Data",
    soilPH:            "Soil pH",
    organicCarbon:     "Organic Carbon (g/kg)",
    loadingSoil:       "⏳ Loading soil data…",

    /* Crops */
    cropRecs:          "🌾 Crop Recommendations",
    avoidNow:          "⚠️ Avoid now:",
    seasonalAdvice:    "💡 Seasonal advice:",
    loadingCrops:      "⏳ Loading crop advice…",

    /* Alerts */
    smartAlerts:       "⚠️ Smart Farm Alerts",

    /* Chatbot */
    chatTitle:         "🤖 AI Farm Assistant",
    chatGreeting:      "👋 Hello! I'm your Smart Farming Assistant. Ask me anything — crop diseases, irrigation, pest control, soil, government schemes!",
    chatPlaceholder:   "Ask about crops, pests, weather, soil…",
    sendBtn:           "Send",
    typing:            "Typing…",

    /* SMS */
    smsTitle:          "📱 SMS Alert Subscription",
    phoneLabel:        "📞 Phone Number",
    phonePlaceholder:  "+91 9876543210",
    cropLabel:         "🌾 Your Crop",
    langLabel:         "🌐 Language",
    subscribeBtn:      "📲 Subscribe to Alerts",
    testAlertBtn:      "🔔 Send Test Alert Now",

    /* Waste */
    wasteTitle:        "♻️ Farm Waste Classifier",
    uploadPhoto:       "📷 Upload a Farm Waste Photo",
    clickChoose:       "Click here to choose a photo",
    classifyBtn:       "🔍 Classify This Waste",
    tryAgain:          "📷 Classify Another Image",
    analysing:         "⏳ Analysing…",

    /* Common */
    noLocation:        "⚠️ No farm location set. Please go back to login.",
    loadingDots:       "Loading…",
    error:             "Error",
    saved:             "Saved!",
    saving:            "Saving…",
  },

  hi: {
    /* Header */
    appName:           "एग्रोहेल्प",
    appTagline:        "स्मार्ट खेती सहायक",
    navDashboard:      "डैशबोर्ड",
    navChatbot:        "AI सहायक",
    navSMS:            "SMS अलर्ट",
    navWaste:          "कचरा वर्गीकरण",
    navLogout:         "लॉगआउट",

    /* Login page */
    loginTitle:        "स्वागत है, किसान! 👋",
    loginSubtitle:     "डैशबोर्ड खोलने के लिए 3 कदम पूरे करें।",
    step1Title:        "कदम 1 — आपका विवरण",
    yourName:          "आपका नाम *",
    namePlaceholder:   "जैसे: रमेश कुमार",
    language:          "पसंदीदा भाषा",
    saveInfo:          "💾 जानकारी सहेजें",
    step2Title:        "कदम 2 & 3 — खेत ढूंढें और सहेजें",
    searchPlaceholder: "अपना गाँव या शहर टाइप करें",
    searchBtn:         "🔍 खोजें",
    clickMap:          "📍 अपना खेत पिन करने के लिए मानचित्र पर क्लिक करें",
    saveLocation:      "📌 यह स्थान सहेजें (कदम 3)",
    goDashboard:       "🚀 डैशबोर्ड पर जाएं →",
    alreadyLoggedIn:   "✅ पहले से लॉग इन — नीचे जारी रखें",
    accountCreated:    "✅ खाता बनाया गया!",
    welcomeBack:       "🔁 वापसी पर स्वागत है!",
    nameRequired:      "❌ कृपया अपना नाम दर्ज करें",

    /* Dashboard */
    dashTitle:         "खेती डैशबोर्ड",
    welcome:           "स्वागत",
    analytics:         "📊 विश्लेषण",
    analyticsDesc:     "लाइव मौसम, मिट्टी की सेहत और फसल सिफारिशें",
    chatbot:           "🤖 AI सहायक",
    chatbotDesc:       "फसल, कीट और खेती की सलाह के लिए प्रश्न पूछें",
    smsAlerts:         "📱 SMS अलर्ट",
    smsDesc:           "खेती सलाह के लिए संदेश की सदस्यता लें",
    wasteClassifier:   "♻️ कचरा वर्गीकरण",
    wasteDesc:         "खेत के कचरे की पहचान के लिए फोटो अपलोड करें",

    /* Weather */
    liveWeather:       "🌤️ लाइव मौसम",
    temperature:       "तापमान",
    wind:              "हवा km/h",
    humidity:          "आर्द्रता",
    rainChance:        "वर्षा संभावना",
    loadingWeather:    "⏳ मौसम डेटा लाया जा रहा है…",

    /* Soil */
    soilData:          "🌱 मिट्टी डेटा",
    soilPH:            "मिट्टी pH",
    organicCarbon:     "जैव कार्बन (g/kg)",
    loadingSoil:       "⏳ मिट्टी डेटा लोड हो रहा है…",

    /* Crops */
    cropRecs:          "🌾 फसल सिफारिशें",
    avoidNow:          "⚠️ अभी बचें:",
    seasonalAdvice:    "💡 मौसमी सलाह:",
    loadingCrops:      "⏳ फसल सलाह लोड हो रहा है…",

    /* Alerts */
    smartAlerts:       "⚠️ स्मार्ट खेती अलर्ट",

    /* Chatbot */
    chatTitle:         "🤖 AI खेती सहायक",
    chatGreeting:      "👋 नमस्ते! मैं आपका स्मार्ट खेती सहायक हूं। कुछ भी पूछें — फसल रोग, सिंचाई, कीट नियंत्रण, मिट्टी, सरकारी योजनाएं!",
    chatPlaceholder:   "फसल, कीट, मौसम, मिट्टी के बारे में पूछें…",
    sendBtn:           "भेजें",
    typing:            "टाइप हो रहा है…",

    /* SMS */
    smsTitle:          "📱 SMS अलर्ट सदस्यता",
    phoneLabel:        "📞 फोन नंबर",
    phonePlaceholder:  "+91 9876543210",
    cropLabel:         "🌾 आपकी फसल",
    langLabel:         "🌐 भाषा",
    subscribeBtn:      "📲 अलर्ट सदस्यता लें",
    testAlertBtn:      "🔔 अभी टेस्ट अलर्ट भेजें",

    /* Waste */
    wasteTitle:        "♻️ खेत कचरा वर्गीकरण",
    uploadPhoto:       "📷 खेत कचरे की फोटो अपलोड करें",
    clickChoose:       "फोटो चुनने के लिए यहाँ क्लिक करें",
    classifyBtn:       "🔍 कचरे की पहचान करें",
    tryAgain:          "📷 दूसरी तस्वीर वर्गीकृत करें",
    analysing:         "⏳ विश्लेषण हो रहा है…",

    /* Common */
    noLocation:        "⚠️ खेत का स्थान नहीं मिला। कृपया लॉगिन पेज पर जाएं।",
    loadingDots:       "लोड हो रहा है…",
    error:             "त्रुटि",
    saved:             "सहेजा!",
    saving:            "सहेजा जा रहा है…",
  }
};

// ── Helpers ────────────────────────────────────────────────────
function getLang() {
  return localStorage.getItem("lang") || "en";
}

function t(key) {
  const lang = getLang();
  return (TRANSLATIONS[lang] && TRANSLATIONS[lang][key])
    || TRANSLATIONS["en"][key]
    || key;
}

// Apply translations to elements with data-i18n attribute
function applyTranslations() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (el.tagName === "INPUT" && (el.type === "text" || el.type === "tel")) {
      el.placeholder = val;
    } else if (el.tagName === "TEXTAREA") {
      el.placeholder = val;
    } else {
      el.textContent = val;
    }
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    el.placeholder = t(el.getAttribute("data-i18n-ph"));
  });
}

// ── Read-aloud (SpeechSynthesis) ───────────────────────────────
let currentUtterance = null;

function speak(text, lang) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang  = (lang || getLang()) === "hi" ? "hi-IN" : "en-US";
  utter.rate  = 0.92;
  utter.pitch = 1;
  currentUtterance = utter;
  window.speechSynthesis.speak(utter);
  return utter;
}

function stopSpeak() {
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// Attach to any button with data-speak attribute
function setupSpeakButtons() {
  document.querySelectorAll("[data-speak-target]").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.getAttribute("data-speak-target"));
      if (!target) return;
      if (btn.classList.contains("speaking")) {
        stopSpeak();
        btn.classList.remove("speaking");
        btn.title = "Read aloud";
      } else {
        document.querySelectorAll(".voice-btn.speaking").forEach(b => {
          b.classList.remove("speaking"); b.title = "Read aloud";
        });
        const u = speak(target.innerText);
        btn.classList.add("speaking");
        btn.title = "Stop";
        if (u) u.onend = () => btn.classList.remove("speaking");
      }
    });
  });
}

// Auto-run when DOM ready
document.addEventListener("DOMContentLoaded", () => {
  applyTranslations();
  setupSpeakButtons();
});