"""
Dell SecureAI Guard - FastAPI Backend
Enterprise AI Prompt Governance API
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import sqlite3
import json
from collections import Counter

app = FastAPI(
    title="Dell SecureAI Guard API",
    description="Enterprise AI Prompt Governance Backend",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DB_PATH = "governance.db"

def init_db():
    """Initialize SQLite database with governance events table"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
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
    
    conn.commit()
    conn.close()

# Initialize database on startup
init_db()

# Pydantic models
class GovernanceEvent(BaseModel):
    username: str
    timestamp: str
    platform: str
    risk_level: str
    score: int
    categories: List[str]
    decision: str
    preview: str

class StatsResponse(BaseModel):
    total_events: int
    risky_prompts: int
    blocked_prompts: int
    avg_risk_score: float
    risk_distribution: dict
    platform_usage: dict
    governance_decisions: dict

class UserStats(BaseModel):
    username: str
    total_actions: int
    risky_actions: int
    avg_risk_score: float
    decisions: dict

@app.post("/event")
async def log_governance_event(event: GovernanceEvent):
    """
    Log a governance event (sanitized metadata only)
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            INSERT INTO governance_events 
            (username, timestamp, platform, risk_level, score, categories, decision, preview)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            event.username,
            event.timestamp,
            event.platform,
            event.risk_level,
            event.score,
            json.dumps(event.categories),
            event.decision,
            event.preview
        ))
        
        conn.commit()
        conn.close()
        
        return {"status": "success", "message": "Event logged"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/events")
async def get_events(limit: int = 100, platform: Optional[str] = None):
    """
    Fetch governance events history
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        if platform:
            cursor.execute("""
                SELECT * FROM governance_events 
                WHERE platform = ? 
                ORDER BY timestamp DESC 
                LIMIT ?
            """, (platform, limit))
        else:
            cursor.execute("""
                SELECT * FROM governance_events 
                ORDER BY timestamp DESC 
                LIMIT ?
            """, (limit,))
        
        rows = cursor.fetchall()
        conn.close()
        
        events = []
        for row in rows:
            events.append({
                "id": row[0],
                "username": row[1],
                "timestamp": row[2],
                "platform": row[3],
                "risk_level": row[4],
                "score": row[5],
                "categories": json.loads(row[6]),
                "decision": row[7],
                "preview": row[8]
            })
        
        return events
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/stats", response_model=StatsResponse)
async def get_stats():
    """
    Get analytics statistics
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Total events
        cursor.execute("SELECT COUNT(*) FROM governance_events")
        total_events = cursor.fetchone()[0]
        
        # Risky prompts (non-LOW risk)
        cursor.execute("SELECT COUNT(*) FROM governance_events WHERE risk_level != 'LOW'")
        risky_prompts = cursor.fetchone()[0]
        
        # Blocked prompts (CANCEL decision)
        cursor.execute("SELECT COUNT(*) FROM governance_events WHERE decision = 'CANCEL'")
        blocked_prompts = cursor.fetchone()[0]
        
        # Average risk score
        cursor.execute("SELECT AVG(score) FROM governance_events")
        avg_score = cursor.fetchone()[0] or 0
        
        # Risk distribution
        cursor.execute("SELECT risk_level, COUNT(*) FROM governance_events GROUP BY risk_level")
        risk_dist_rows = cursor.fetchall()
        risk_distribution = {row[0]: row[1] for row in risk_dist_rows}
        
        # Platform usage
        cursor.execute("SELECT platform, COUNT(*) FROM governance_events GROUP BY platform")
        platform_rows = cursor.fetchall()
        platform_usage = {row[0]: row[1] for row in platform_rows}
        
        # Governance decisions
        cursor.execute("SELECT decision, COUNT(*) FROM governance_events GROUP BY decision")
        decision_rows = cursor.fetchall()
        governance_decisions = {row[0]: row[1] for row in decision_rows}
        
        conn.close()
        
        return StatsResponse(
            total_events=total_events,
            risky_prompts=risky_prompts,
            blocked_prompts=blocked_prompts,
            avg_risk_score=round(avg_score, 2),
            risk_distribution=risk_distribution,
            platform_usage=platform_usage,
            governance_decisions=governance_decisions
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/users")
async def get_user_stats():
    """
    Get user analytics
    """
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT username, COUNT(*), 
                   AVG(score),
                   SUM(CASE WHEN risk_level != 'LOW' THEN 1 ELSE 0 END)
            FROM governance_events 
            GROUP BY username
        """)
        
        rows = cursor.fetchall()
        conn.close()
        
        users = []
        for row in rows:
            username = row[0]
            total = row[1]
            avg_score = row[2] or 0
            risky_count = row[3]
            
            # Get decision breakdown for this user
            conn = sqlite3.connect(DB_PATH)
            cursor = conn.cursor()
            cursor.execute("""
                SELECT decision, COUNT(*) 
                FROM governance_events 
                WHERE username = ? 
                GROUP BY decision
            """, (username,))
            decision_rows = cursor.fetchall()
            decisions = {row[0]: row[1] for row in decision_rows}
            conn.close()
            
            users.append(UserStats(
                username=username,
                total_actions=total,
                risky_actions=risky_count,
                avg_risk_score=round(avg_score, 2),
                decisions=decisions
            ))
        
        return users
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    """
    API health check
    """
    return {
        "service": "Dell SecureAI Guard API",
        "status": "operational",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
