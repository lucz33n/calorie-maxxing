"""Talks to Ollama. Change MODEL to switch models."""
import json, re, urllib.request

MODEL = "qwen3:8b"


def ask(messages, as_json=False):
    body = {"model": MODEL, "messages": messages, "stream": False, "think": False,
            "options": {"num_ctx": 8192, "temperature": 0.4}}
    if as_json:
        body["format"] = "json"
    req = urllib.request.Request("http://localhost:11434/api/chat", json.dumps(body).encode(),
                                 {"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            text = json.load(r)["message"]["content"]
    except OSError:
        raise RuntimeError("Can't reach Ollama. Make sure the Ollama app is running.")
    return re.sub(r"<think>.*?</think>", "", text, flags=re.S).strip()


def parse(text):
    try:
        return json.loads(text)
    except Exception:
        m = re.search(r"\{.*\}", text, re.S)
        return json.loads(m.group(0)) if m else {}
