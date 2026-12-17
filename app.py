"""Zero-dependency HTTP & SQLite Energy/ESG Analytics API server for GridPulse MY.

Run:
    python app.py
Then open http://127.0.0.1:8088 in your browser.
"""

from __future__ import annotations

import argparse
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import urllib.parse

from grid_lab.analytics import (
    load_grid_data,
    monte_carlo_reserve_risk,
    run_sql_query,
    simulate_grid_scenario,
)

WEB_DIR = Path(__file__).resolve().parent / "web"


class GridPulseHandler(SimpleHTTPRequestHandler):
    extensions_map = {
        **SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript; charset=utf-8",
        ".mjs": "application/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".html": "text/html; charset=utf-8",
    }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(WEB_DIR), **kwargs)

    def _send_json(self, payload: dict, status: int = 200) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def do_GET(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        if parsed.path == "/api/health":
            self._send_json({"status": "ok", "engine": "sqlite-numpy-gridpulse-my"})
            return
        if parsed.path == "/api/data":
            self._send_json({"rows": load_grid_data()})
            return
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urllib.parse.urlparse(self.path)
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        try:
            data = json.loads(body.decode("utf-8"))
        except json.JSONDecodeError:
            self._send_json({"error": "Invalid JSON body"}, status=400)
            return

        try:
            if parsed.path == "/api/scenario":
                res = simulate_grid_scenario(
                    ai_growth_mult=float(data.get("ai_growth_mult", 1.0)),
                    solar_bess_gw=float(data.get("solar_bess_gw", 2.0)),
                    coal_phaseout_pct=float(data.get("coal_phaseout_pct", 15.0)),
                    target_pue=float(data.get("target_pue", 1.28)),
                    carbon_price_rm_t=float(data.get("carbon_price_rm_t", 45.0)),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/montecarlo":
                res = monte_carlo_reserve_risk(
                    ai_growth_mult=float(data.get("ai_growth_mult", 1.0)),
                    solar_bess_gw=float(data.get("solar_bess_gw", 2.0)),
                    coal_phaseout_pct=float(data.get("coal_phaseout_pct", 15.0)),
                    target_pue=float(data.get("target_pue", 1.28)),
                    n_runs=min(2000, int(data.get("n_runs", 1000))),
                )
                self._send_json(res)
                return

            if parsed.path == "/api/sql":
                self._send_json(run_sql_query(str(data.get("sql", ""))))
                return

            self._send_json({"error": "Not found"}, status=404)
        except Exception as exc:
            self._send_json({"error": str(exc)}, status=400)


def main() -> None:
    parser = argparse.ArgumentParser(description="Run GridPulse MY web server.")
    parser.add_argument("--host", default="127.0.0.1", help="Bind address")
    parser.add_argument("--port", type=int, default=8088, help="Port number")
    args = parser.parse_args()

    os.chdir(str(Path(__file__).resolve().parent))
    server = ThreadingHTTPServer((args.host, args.port), GridPulseHandler)
    print(f"GridPulse MY running at http://{args.host}:{args.port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down GridPulse MY.")
        server.server_close()


if __name__ == "__main__":
    main()
