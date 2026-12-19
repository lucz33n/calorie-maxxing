"""Saves your profile, food log and plan to data/data.json."""
import json, os

DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "data")
DATA = os.path.join(DATA_DIR, "data.json")


def load():
    try:
        with open(DATA, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {"profile": {}, "log": {}, "plan": None}


def save(d):
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(DATA, "w", encoding="utf-8") as f:
        json.dump(d, f, indent=1)
