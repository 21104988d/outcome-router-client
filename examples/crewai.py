"""OutcomeRouter as a CrewAI tool. pip install crewai requests"""
import os, requests
from crewai.tools import tool

BASE = "https://outcome-router-production.up.railway.app"
KEY = os.environ["OUTCOME_ROUTER_API_KEY"]

@tool("Buy verified company brief")
def company_brief(company: str) -> dict:
    """Buy a verified company brief with citations; charged only on success."""
    r = requests.post(f"{BASE}/v1/buy", timeout=60,
        headers={"authorization": f"Bearer {KEY}"},
        json={"outcome_type": "company_brief", "input": {"company": company}})
    r.raise_for_status()
    return r.json()["result"]
