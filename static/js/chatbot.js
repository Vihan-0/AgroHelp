/**
 * chatbot.js — AI Farm Assistant
 * Uses OpenRouter (GPT-3.5-turbo) with rich farming context from DB + localStorage
 * Falls back gracefully if API fails
 */

const OPENROUTER_API_KEY = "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";
const MODEL              = "openai/gpt-3.5-turbo";

let conversationHistory = [];
let farmContext         = null;

// ── Build system prompt with real user data ────────────────────
async function buildSystemPrompt() {
  const name     = localStorage.getItem("user_name") || "Farmer";
  const lang     = localStorage.getItem("lang")      || "en";
  const lat      = parseFloat(localStorage.getItem("lat"));
  const lon      = parseFloat(localStorage.getItem("lon"));
  const userId   = localStorage.getItem("user_id");

  let contextLines = [
    `Farmer's name: ${name}`,
    `Language preference: ${lang === "hi" ? "Hindi" : "English"}`,
  ];

  if (!isNaN(lat) && !isNaN(lon)) {
    contextLines.push(`Farm location: Lat ${lat.toFixed(4)}, Lon ${lon.toFixed(4)}`);
  }

  // Live weather context
  if (window.currentWeather) {
    const w = window.currentWeather;
    contextLines.push(`Current weather: ${w.temp}°C, Wind: ${w.wind}km/h, Humidity: ${w.humidity}%, Rain chance: ${w.rainChance}%, Condition: ${w.desc}`);
  }

  // Crop history from DB
  if (userId) {
    try {
      const res = await fetch(`/get_crop_history?user_id=${userId}`);
      if (res.ok) {
        const crops = await res.json();
        if (crops.length) {
          contextLines.push(`Recent crops grown: ${crops.slice(0, 5).map(c => c.crop).join(", ")}`);
        }
      }
    } catch (_) {}
  }

  const langInstr = lang === "hi"
    ? "IMPORTANT: Respond ONLY in Hindi (Devanagari script). Keep answers clear and practical."
    : "Respond in clear, simple English. Avoid jargon.";

  return `You are a highly knowledgeable Smart Farming Assistant for Indian farmers.
${langInstr}

Current farmer context:
${contextLines.join("\n")}

Your expertise covers: crop diseases & treatment, irrigation scheduling, fertilizer advice,
pest identification & management, soil health, weather impact on farming, post-harvest handling,
government schemes (PM-Kisan, PMFBY, Kisan Credit Card), market prices guidance, and
organic/sustainable farming methods.

Give specific, actionable advice. Be warm and respectful. Keep responses under 200 words unless
a detailed explanation is needed. Use bullet points only when listing steps.`;
}

// ── DOM Setup ──────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", async function () {
  const chatInput    = document.getElementById("chat-input");
  const chatSend     = document.getElementById("chat-send");
  const chatMessages = document.getElementById("chat-messages");

  if (!chatInput || !chatSend || !chatMessages) return;

  // Build context once
  farmContext = await buildSystemPrompt();

  // Greeting in correct language
  const greeting = t("chatGreeting");
  addMessage(chatMessages, greeting, "bot");

  chatSend.addEventListener("click", () => sendMessage(chatInput, chatMessages));
  chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(chatInput, chatMessages);
    }
  });
});

async function sendMessage(chatInput, chatMessages) {
  const text = chatInput.value.trim();
  if (!text) return;

  addMessage(chatMessages, text, "user");
  chatInput.value = "";

  // Add to history
  conversationHistory.push({ role: "user", content: text });

  const typingEl = addTypingIndicator(chatMessages);

  try {
    // Re-build context each time to get fresh weather
    if (window.currentWeather) farmContext = await buildSystemPrompt();

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method:  "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": window.location.origin,
        "X-Title":      "AgroHelp Farming Assistant"
      },
      body: JSON.stringify({
        model:    MODEL,
        messages: [
          { role: "system", content: farmContext || "You are a helpful farming assistant." },
          ...conversationHistory.slice(-8)  // last 4 exchanges
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`API ${response.status}: ${errText.slice(0, 80)}`);
    }

    const data  = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) throw new Error("Empty response from AI");

    conversationHistory.push({ role: "assistant", content: reply });

    typingEl.remove();
    const msgEl = addMessage(chatMessages, reply, "bot");

    // Add voice button to bot messages
    const voiceBtn = document.createElement("button");
    voiceBtn.className   = "voice-btn";
    voiceBtn.title       = "Read aloud";
    voiceBtn.textContent = "🔊";
    voiceBtn.onclick = () => {
      if (voiceBtn.classList.contains("speaking")) {
        stopSpeak();
        voiceBtn.classList.remove("speaking");
      } else {
        document.querySelectorAll(".voice-btn.speaking").forEach(b => b.classList.remove("speaking"));
        const u = speak(reply);
        voiceBtn.classList.add("speaking");
        if (u) u.onend = () => voiceBtn.classList.remove("speaking");
      }
    };
    msgEl.appendChild(voiceBtn);

    // Save crop mentions to DB
    saveCropMentions(text + " " + reply);

  } catch (err) {
    console.error("Chatbot error:", err);
    typingEl.remove();
    const fallback = getFallback(text);
    addMessage(chatMessages, fallback, "bot");
  }
}

// ── Save detected crops to history ────────────────────────────
async function saveCropMentions(text) {
  const userId = localStorage.getItem("user_id");
  if (!userId) return;
  const CROPS = ["wheat","rice","maize","cotton","tomato","potato","soybean",
                 "groundnut","sugarcane","barley","mustard","onion","garlic",
                 "bajra","sorghum","chickpea","lentil","mung","ginger","turmeric"];
  const found = CROPS.filter(c => text.toLowerCase().includes(c));
  for (const crop of found.slice(0, 3)) {
    try {
      await fetch("/save_crop", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ user_id: parseInt(userId), crop })
      });
    } catch (_) {}
  }
}

// ── Fallback answers when API fails ───────────────────────────
function getFallback(input) {
  const i = input.toLowerCase();
  const lang = localStorage.getItem("lang") || "en";
  const isHi = lang === "hi";

  const answers = {
    crop:       isHi ? "🌾 आपके तापमान और मिट्टी के अनुसार गेहूं, चावल, या मक्का उगाएं।"
                     : "🌾 Based on your season, try wheat, rice, or maize. Check the Crop Recommendations card for real-time advice.",
    soil:       isHi ? "🌱 अधिकांश फसलों के लिए आदर्श pH 6–7 है। जैव खाद डालें।"
                     : "🌱 Ideal soil pH is 6–7 for most crops. Add organic compost to improve fertility.",
    water:      isHi ? "💧 सुबह या शाम को पानी दें — वाष्पीकरण कम होगा।"
                     : "💧 Water early morning or evening to reduce evaporation loss.",
    pest:       isHi ? "🐛 नीम तेल का छिड़काव करें। स्थानीय KVK से संपर्क करें।"
                     : "🐛 Try neem oil spray first. Contact your local Krishi Vigyan Kendra (KVK) for specific pest ID.",
    fertilizer: isHi ? "🌿 फसल के अनुसार NPK उर्वरक का उपयोग करें। मिट्टी परीक्षण कराएं।"
                     : "🌿 Use NPK fertilizer based on your crop stage. A soil test gives the most accurate recommendation.",
    weather:    isHi ? "🌤️ मौसम कार्ड में वर्तमान तापमान देखें।"
                     : "🌤️ Check the Weather card for live temperature and rain forecast at your farm location.",
    scheme:     isHi ? "📋 PM-किसान, PMFBY, किसान क्रेडिट कार्ड — अपने नजदीकी CSC केंद्र पर जाएं।"
                     : "📋 PM-Kisan gives ₹6,000/year. PMFBY covers crop loss. Apply at your nearest CSC center or pmkisan.gov.in.",
  };

  for (const [key, ans] of Object.entries(answers)) {
    if (i.includes(key)) return ans;
  }

  return isHi
    ? "🤖 अभी AI से जुड़ने में समस्या है। कृपया बाद में पुनः प्रयास करें।"
    : "🤖 AI is temporarily unavailable. Please try again shortly. Meanwhile, check the Weather and Crop Recommendation cards above.";
}

// ── UI helpers ─────────────────────────────────────────────────
function addMessage(container, text, sender) {
  const div = document.createElement("div");
  div.className = "msg-bubble " + (sender === "user" ? "msg-user" : "msg-bot");
  div.innerText = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}

function addTypingIndicator(container) {
  const div = document.createElement("div");
  div.className   = "msg-typing";
  div.innerHTML   = `<span style="letter-spacing:3px;font-size:18px;color:var(--text-light);">•••</span>`;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
  return div;
}