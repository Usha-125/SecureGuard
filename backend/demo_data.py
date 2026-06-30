"""
Demo Data Generator for Dell SecureAI Guard
Populates the database with sample governance events for dashboard demo
"""

import sqlite3
import json
import random
from datetime import datetime, timedelta

DB_PATH = "governance.db"

PLATFORMS = ["ChatGPT", "Copilot", "Claude"]
RISK_LEVELS = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
DECISIONS = ["MODIFY", "SUBMIT_ANYWAY", "CANCEL"]
CATEGORIES = [
    "AWS API Key",
    "JWT Token",
    "Password in URL",
    "GitHub Personal Access Token",
    "Slack Token",
    "SSH Private Key",
    "Google API Key",
    "Generic API Key",
    "High Entropy Token",
    "RSA private key"
]
USERS = ["john.doe", "alice.smith", "bob.johnson", "carol.white", "david.brown"]

def generate_demo_data(num_events=50):
    """Generate sample governance events"""
    events = []
    now = datetime.now()
    
    for i in range(num_events):
        risk_level = random.choices(RISK_LEVELS, weights=[0.3, 0.3, 0.25, 0.15])[0]
        
        # Score based on risk level
        if risk_level == "CRITICAL":
            score = random.randint(10, 40)
        elif risk_level == "HIGH":
            score = random.randint(41, 60)
        elif risk_level == "MEDIUM":
            score = random.randint(61, 80)
        else:
            score = random.randint(81, 95)
        
        # Number of categories based on risk
        num_categories = 1 if risk_level == "LOW" else random.randint(1, 3)
        categories = random.sample(CATEGORIES, num_categories)
        
        # Decision influenced by risk level
        if risk_level == "CRITICAL":
            decision = random.choices(DECISIONS, weights=[0.3, 0.1, 0.6])[0]
        elif risk_level == "HIGH":
            decision = random.choices(DECISIONS, weights=[0.5, 0.2, 0.3])[0]
        else:
            decision = random.choices(DECISIONS, weights=[0.4, 0.5, 0.1])[0]
        
        # Generate preview
        preview = f"Detected {categories[0]} in prompt..."
        
        event = {
            "username": random.choice(USERS),
            "timestamp": (now - timedelta(minutes=random.randint(0, 1440))).isoformat(),
            "platform": random.choice(PLATFORMS),
            "risk_level": risk_level,
            "score": score,
            "categories": categories,
            "decision": decision,
            "preview": preview
        }
        events.append(event)
    
    # Sort by timestamp
    events.sort(key=lambda x: x["timestamp"], reverse=True)
    return events

def populate_database():
    """Populate database with demo data"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Initialize database if table doesn't exist
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS governance_events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            timestamp TEXT,
            platform TEXT,
            risk_level TEXT,
            score INTEGER,
            categories TEXT,
            decision TEXT,
            preview TEXT
        )
    """)
    
    # Clear existing data
    cursor.execute("DELETE FROM governance_events")
    
    # Generate and insert demo data
    events = generate_demo_data(50)
    
    for event in events:
        cursor.execute("""
            INSERT INTO governance_events 
            (username, timestamp, platform, risk_level, score, categories, decision, preview)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            event["username"],
            event["timestamp"],
            event["platform"],
            event["risk_level"],
            event["score"],
            json.dumps(event["categories"]),
            event["decision"],
            event["preview"]
        ))
    
    conn.commit()
    conn.close()
    
    print(f"✅ Generated {len(events)} demo governance events")
    print(f"✅ Database populated at: {DB_PATH}")

if __name__ == "__main__":
    populate_database()
