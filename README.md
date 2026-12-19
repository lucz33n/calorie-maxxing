# Bulk Planner

A local meal planner and calorie tracker for gaining weight. Runs on your own computer with
Ollama (qwen3:8b). Works on your phone over home Wi-Fi.

## Run it
1. Make sure Ollama is running.
2. `python server/main.py`
3. Open http://localhost:8000 (the window also prints a phone address).

## Folders
- `server/` Python backend: `main.py` (web server), `llm.py` (Ollama), `prompts.py` (what the AI knows about you), `storage.py` (saving)
- `web/` the app you see: `index.html`, `css/style.css`, `js/app.js`
- `data/` your personal profile and food log. Created automatically, never uploaded to GitHub.
