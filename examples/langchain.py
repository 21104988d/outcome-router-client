"""OutcomeRouter as a LangChain tool. pip install langchain-core requests"""
import os, requests
from langchain_core.tools import tool

BASE = "https://outcome-router-production.up.railway.app"
KEY = os.environ["OUTCOME_ROUTER_API_KEY"]  # free: POST /v1/sandbox/accounts

@tool
def buy_research(question: str) -> dict:
    """Buy a verified web-research outcome; charged only on success."""
    r = requests.post(f"{BASE}/v1/buy", timeout=60,
        headers={"authorization": f"Bearer {KEY}"},
        json={"outcome_type": "web_research", "input": {"question": question}})
    r.raise_for_status()
    return r.json()["result"]
