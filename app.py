from flask import Flask, request, jsonify, send_from_directory
from db import get_db_connection, init_db
import os

app = Flask(__name__, static_folder="static")

# =========================
# 🔐 TWILIO CONFIG (optional)
# Set these env vars or replace with real credentials to send real SMS
# =========================
ACCOUNT_SID   = os.environ.get("TWILIO_SID",    "ACe178ac3cd7bd975b8a13472173e1a220")
AUTH_TOKEN    = os.environ.get("TWILIO_TOKEN",  "e13080ddec64777f2821d8b7f39d656e")
TWILIO_NUMBER = os.environ.get("TWILIO_NUMBER", "+16626647347")

# Only import Twilio if real credentials are set
_twilio_enabled = (ACCOUNT_SID != "YOUR_SID" and AUTH_TOKEN != "YOUR_AUTH_TOKEN")
if _twilio_enabled:
    try:
        from twilio.rest import Client as TwilioClient
        twilio_client = TwilioClient(ACCOUNT_SID, AUTH_TOKEN)
        print("✅ Twilio enabled")
    except ImportError:
        twilio_client = None
        _twilio_enabled = False
        print("⚠️  twilio package not installed — running in SMS simulation mode")
else:
    twilio_client = None
    print("📱 SMS running in simulation mode (no Twilio credentials set)")


# =========================
# 🌐 SERVE PAGES
# =========================
@app.route("/")
def home():
    return send_from_directory("static", "index.html")

@app.route("/dashboard")
def dashboard():
    return send_from_directory("static", "dashboard.html")

@app.route("/chatbot")
def chatbot():
    return send_from_directory("static", "chatbot.html")

@app.route("/sms")
def sms_page():
    return send_from_directory("static", "sms.html")

@app.route("/waste")
def waste():
    return send_from_directory("static", "waste.html")


# =========================
# 👤 USER — LOGIN + SIGNUP
# =========================
@app.route("/save_user", methods=["POST"])
def save_user():
    data     = request.get_json(silent=True) or {}
    name     = (data.get("name") or "").strip()
    language = data.get("language", "en")

    if not name:
        return jsonify({"error": "Name is required"}), 400

    conn = get_db_connection()
    c    = conn.cursor()

    c.execute("SELECT id, name, language FROM users WHERE name = ?", (name,))
    existing = c.fetchone()

    if existing:
        # LOGIN: update language preference
        c.execute("UPDATE users SET language = ? WHERE id = ?", (language, existing["id"]))
        conn.commit()
        user_id = existing["id"]
        status  = "login"
    else:
        # SIGNUP: new user
        c.execute(
            "INSERT INTO users (name, language) VALUES (?, ?)",
            (name, language)
        )
        conn.commit()
        user_id = c.lastrowid
        status  = "signup"

    conn.close()
    return jsonify({"user_id": user_id, "user_name": name, "status": status})


# =========================
# 📍 LOCATION
# =========================
@app.route("/save_location", methods=["POST"])
def save_location():
    data = request.get_json(silent=True) or {}
    try:
        user_id = int(data["user_id"])
        lat     = float(data["lat"])
        lon     = float(data["lon"])
    except (KeyError, ValueError, TypeError):
        return jsonify({"error": "user_id, lat, and lon are required numbers"}), 400

    conn = get_db_connection()
    c    = conn.cursor()
    c.execute(
        "INSERT INTO locations (user_id, lat, lon) VALUES (?, ?, ?)",
        (user_id, lat, lon)
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "saved"})


# =========================
# 🌾 CROP HISTORY
# =========================
@app.route("/save_crop", methods=["POST"])
def save_crop():
    data    = request.get_json(silent=True) or {}
    user_id = data.get("user_id")
    crop    = (data.get("crop") or "").strip()

    if not user_id or not crop:
        return jsonify({"error": "user_id and crop required"}), 400

    conn = get_db_connection()
    c    = conn.cursor()
    c.execute(
        "INSERT INTO crop_history (user_id, crop) VALUES (?, ?)",
        (int(user_id), crop)
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "saved"})


@app.route("/get_crop_history", methods=["GET"])
def get_crop_history():
    user_id = request.args.get("user_id")
    if not user_id:
        return jsonify([])

    conn = get_db_connection()
    c    = conn.cursor()
    c.execute(
        "SELECT crop, created FROM crop_history WHERE user_id = ? ORDER BY created DESC LIMIT 20",
        (user_id,)
    )
    rows = c.fetchall()
    conn.close()
    return jsonify([dict(row) for row in rows])


# =========================
# ♻️ WASTE LOGS
# =========================
@app.route("/save_waste_log", methods=["POST"])
def save_waste_log():
    data       = request.get_json(silent=True) or {}
    user_id    = data.get("user_id")
    waste_type = data.get("waste_type")
    confidence = data.get("confidence")

    if not waste_type:
        return jsonify({"error": "waste_type required"}), 400

    conn = get_db_connection()
    c    = conn.cursor()
    c.execute(
        "INSERT INTO waste_logs (user_id, waste_type, confidence) VALUES (?, ?, ?)",
        (user_id, waste_type, confidence)
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "saved"})


# =========================
# 📱 SMS — BUILD MESSAGE
# =========================
def build_sms(crop, language, lat=None, lon=None):
    """Build a contextual SMS advisory based on crop, language, and location."""
    loc_line = f"📍 Location: {float(lat):.4f}°, {float(lon):.4f}°" \
               if lat and lon else "📍 Set your farm location for local advice"

    if language == "hi":
        return f"""🌾 स्मार्ट खेती अलर्ट — AgroHelp
फसल: {crop.title()}
{loc_line}

सलाह:
• सिंचाई का ध्यान रखें
• मौसम की जांच करें
• कीट नियंत्रण करें
• मिट्टी की नमी बनाए रखें

PM-किसान: pmkisan.gov.in
AgroHelp — आपका स्मार्ट खेती साथी"""
    else:
        return f"""🌾 Smart Farming Alert — AgroHelp
Crop: {crop.title()}
{loc_line}

Advisory:
• Monitor irrigation & soil moisture
• Check weather before spraying
• Watch for pest pressure
• Maintain crop records

PM-Kisan: pmkisan.gov.in
AgroHelp — Your Smart Farm Partner"""


@app.route("/subscribe_sms", methods=["POST"])
def subscribe_sms():
    data     = request.get_json(silent=True) or {}
    phone    = (data.get("phone") or "").strip()
    crop     = data.get("crop", "general")
    language = data.get("language", "en")
    user_id  = data.get("user_id", 0)
    lat      = data.get("lat")
    lon      = data.get("lon")

    if not phone:
        return jsonify({"error": "Phone number required"}), 400

    sms_text = build_sms(crop, language, lat, lon)

    # Save subscription to DB
    conn = get_db_connection()
    c    = conn.cursor()
    c.execute(
        "INSERT INTO sms_subscriptions (user_id, phone, crop, language, lat, lon) VALUES (?, ?, ?, ?, ?, ?)",
        (user_id, phone, crop, language,
         float(lat) if lat else None,
         float(lon) if lon else None)
    )
    conn.commit()
    sub_id = c.lastrowid
    conn.close()

    # Print simulated SMS to terminal (always)
    print("\n" + "="*50)
    print(f"📱 SIMULATED SMS → {phone}")
    print("="*50)
    print(sms_text)
    print("="*50 + "\n")

    # Try real Twilio if enabled
    if _twilio_enabled and twilio_client:
        try:
            msg = twilio_client.messages.create(
                body=sms_text, from_=TWILIO_NUMBER, to=phone
            )
            return jsonify({
                "status":  "sent",
                "sid":     msg.sid,
                "message": sms_text,
                "subscription_id": sub_id
            })
        except Exception as e:
            print(f"⚠️  Twilio send failed: {e}")
            # Fall through to simulation response

    return jsonify({
        "status":          "simulated",
        "message":         sms_text,
        "simulated_sms":   sms_text,
        "subscription_id": sub_id
    })


@app.route("/test_sms", methods=["POST"])
def test_sms():
    data  = request.get_json(silent=True) or {}
    phone = data.get("phone", "0000000000")
    crop  = data.get("crop", "general")
    lang  = localStorage_lang = "en"

    msg = build_sms(crop, lang)
    print(f"\n📱 TEST SMS → {phone}\n{msg}\n")

    if _twilio_enabled and twilio_client:
        try:
            m = twilio_client.messages.create(
                body="AgroHelp Test: " + msg[:100],
                from_=TWILIO_NUMBER,
                to=phone
            )
            return jsonify({"status": "sent", "sid": m.sid, "message": msg})
        except Exception as e:
            return jsonify({"status": "simulated", "message": msg, "error": str(e)})

    return jsonify({"status": "simulated", "message": msg})


# =========================
# 🚀 RUN
# =========================
if __name__ == "__main__":
    init_db()
    print("✅ Database initialized")
    print("🌾 AgroHelp starting on http://127.0.0.1:5000")
    app.run(debug=True)