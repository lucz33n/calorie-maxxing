"""Run with: python server/main.py"""
import json, os, re, socket
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from llm import ask, parse
from prompts import context, system
from storage import load, save

PORT = 8000
WEB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "web")


class H(BaseHTTPRequestHandler):
    def out(self, obj, code=200, ctype="application/json"):
        b = obj.encode() if isinstance(obj, str) else json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(b)))
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if self.path == "/api/data":
            return self.out(load())
        rel = self.path.split("?")[0].lstrip("/") or "index.html"
        f = os.path.normpath(os.path.join(WEB, rel))
        if not f.startswith(WEB) or not os.path.isfile(f):
            return self.out({"error": "not found"}, 404)
        kind = {".html": "text/html", ".css": "text/css", ".js": "text/javascript"}.get(os.path.splitext(f)[1], "text/plain")
        with open(f, "rb") as fh:
            self.out(fh.read().decode("utf-8"), ctype=kind + "; charset=utf-8")

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or "{}")
        try:
            if self.path == "/api/data":
                save(body)
                self.out({"ok": True})
            elif self.path == "/api/chat":
                msgs = [{"role": "system", "content": system(load()["profile"])}] + body["messages"][-12:]
                self.out({"reply": ask(msgs)})
            elif self.path == "/api/estimate":
                q = f'Estimate calories and grams of protein for: "{body["food"]}". Reply ONLY with JSON: {{"cal":0,"protein":0}}'
                self.out(parse(ask([{"role": "user", "content": q}], True)))
            elif self.path == "/api/plan":
                p = load()["profile"]
                goal = int(re.sub(r"\D", "", str(p.get("goal") or "")) or 3000)
                q = (context(p) + f" Make a 7-day meal prep plan with Breakfast, Lunch, Snack 1 and Snack 2 each day "
                     f"(no dinner; assume dinner at home is about 800 calories). The meals together should total about "
                     f"{goal - 800} calories and plenty of protein per day. Reuse meals across days so prep is easy. "
                     'Reply ONLY with JSON: {"days":[{"day":"Mon","meals":[{"type":"Breakfast","name":"...","cal":700,'
                     '"protein":35}]}],"grocery":["item with quantity"]}'
                     + (f" Extra request: {body['note']}" if body.get("note") else ""))
                plan = parse(ask([{"role": "user", "content": q}], True))
                if "days" not in plan:
                    raise RuntimeError("The model returned a messy plan. Try again.")
                self.out(plan)
            else:
                self.out({"error": "not found"}, 404)
        except Exception as e:
            self.out({"error": str(e)}, 500)

    def log_message(self, *a):
        pass


def lan():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError:
        return "your-pc-ip"
    finally:
        s.close()


if __name__ == "__main__":
    print(f"\nOn this PC:                 http://localhost:{PORT}")
    print(f"On your phone (same Wi-Fi): http://{lan()}:{PORT}\n")
    ThreadingHTTPServer(("0.0.0.0", PORT), H).serve_forever()
