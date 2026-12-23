"""OutcomeRouter as an AutoGen function tool. pip install autogen-agentchat requests"""
import os, requests

BASE = "https://outcome-router-production.up.railway.app"
KEY = os.environ["OUTCOME_ROUTER_API_KEY"]

def buy_outcome(outcome_type: str, question: str) -> dict:
    """Buy a verified outcome (web_research/deep_research); charged only on success."""
    r = requests.post(f"{BASE}/v1/buy", timeout=120,
        headers={"authorization": f"Bearer {KEY}"},
        json={"outcome_type": outcome_type, "input": {"question": question}})
    r.raise_for_status()
    return r.json()["result"]
