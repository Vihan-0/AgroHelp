import sqlite3

DB_NAME = "farm.db"

def get_db_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db_connection()
    c = conn.cursor()

    # 👤 USERS
    c.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        name     TEXT UNIQUE NOT NULL,
        language TEXT DEFAULT 'en',
        created  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 📍 LOCATIONS
    c.execute("""
    CREATE TABLE IF NOT EXISTS locations (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id  INTEGER NOT NULL,
        lat      REAL NOT NULL,
        lon      REAL NOT NULL,
        created  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # 📱 SMS SUBSCRIPTIONS
    c.execute("""
    CREATE TABLE IF NOT EXISTS sms_subscriptions (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id  INTEGER,
        phone    TEXT NOT NULL,
        crop     TEXT,
        language TEXT DEFAULT 'en',
        lat      REAL,
        lon      REAL,
        created  TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 🌾 CROP HISTORY
    c.execute("""
    CREATE TABLE IF NOT EXISTS crop_history (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id  INTEGER NOT NULL,
        crop     TEXT NOT NULL,
        created  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
    """)

    # ♻️ WASTE LOGS
    c.execute("""
    CREATE TABLE IF NOT EXISTS waste_logs (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id    INTEGER,
        waste_type TEXT,
        confidence REAL,
        created    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()