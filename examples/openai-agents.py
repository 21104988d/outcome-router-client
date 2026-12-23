"""OutcomeRouter as an OpenAI Agents SDK tool. pip install openai-agents requests"""
import os, requests
from agents import function_tool

BASE = "https://outcome-router-production.up.railway.app"
KEY = os.environ["OUTCOME_ROUTER_API_KEY"]

@function_tool
def enrich_contact(name: str, company: str, domain: str) -> dict:
    """Buy verified contact enrichment; charged only on success."""
    r = requests.post(f"{BASE}/v1/buy", timeout=60,
        headers={"authorization": f"Bearer {KEY}"},
        json={"outcome_type": "contact_enrichment",
              "input": {"name": name, "company": company, "domain": domain}})
    r.raise_for_status()
    return r.json()["result"]
