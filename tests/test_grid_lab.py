"""Unit tests for GridPulse MY dataset, SQLite queries, NETR simulator & Monte Carlo risk."""

from __future__ import annotations

from pathlib import Path
import unittest

from grid_lab.analytics import (
    build_sqlite_db,
    load_grid_data,
    monte_carlo_reserve_risk,
    run_sql_query,
    simulate_grid_scenario,
)

SQL_FILE = Path(__file__).resolve().parents[1] / "sql" / "grid_queries.sql"


class TestGridPulseLab(unittest.TestCase):
    def test_dataset_integrity(self) -> None:
        rows = load_grid_data()
        self.assertEqual(len(rows), 48)
        y30 = [r for r in rows if r["year"] == 2030]
        self.assertEqual(len(y30), 6)
        johor_mw = sum(r["grid_demand_mw"] for r in y30 if r["state"] == "Johor")
        tot_mw = sum(r["grid_demand_mw"] for r in y30)
        self.assertGreater(johor_mw / tot_mw, 0.70)

    def test_all_six_sql_queries_in_sqlite(self) -> None:
        raw = SQL_FILE.read_text(encoding="utf-8")
        cleaned = [ln for ln in raw.splitlines() if not ln.strip().startswith("--")]
        stmts = [s.strip() for s in "\n".join(cleaned).split(";") if s.strip()]
        self.assertEqual(len(stmts), 6)
        conn = build_sqlite_db()
        try:
            for idx, stmt in enumerate(stmts, 1):
                res = run_sql_query(stmt, conn=conn)
                self.assertGreater(res["row_count"], 0, msg=f"Q{idx} returned 0 rows")
        finally:
            conn.close()

    def test_grid_scenarios_monotonicity(self) -> None:
        base = simulate_grid_scenario(ai_growth_mult=1.0, solar_bess_gw=2.0, coal_phaseout_pct=15.0)
        crunch = simulate_grid_scenario(ai_growth_mult=1.65, solar_bess_gw=0.5, coal_phaseout_pct=45.0, target_pue=1.45)
        green = simulate_grid_scenario(ai_growth_mult=1.2, solar_bess_gw=6.5, coal_phaseout_pct=30.0, target_pue=1.18)

        self.assertEqual(base["verdict"], "NETR ON TRACK")
        self.assertEqual(crunch["verdict"], "GRID CRUNCH RISK")
        self.assertGreater(green["y2030"]["re_pct"], base["y2030"]["re_pct"])
        self.assertLess(crunch["y2030"]["reserve_margin_pct"], base["y2030"]["reserve_margin_pct"])

    def test_monte_carlo_ordering(self) -> None:
        mc = monte_carlo_reserve_risk(n_runs=600)
        self.assertLess(mc["p05_margin_pct"], mc["mean_margin_pct"])
        self.assertLess(mc["mean_margin_pct"], mc["p95_margin_pct"])
        self.assertGreaterEqual(mc["prob_below_20_pct"], mc["prob_crunch_15_pct"])


if __name__ == "__main__":
    unittest.main()
