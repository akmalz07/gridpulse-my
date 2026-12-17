"""Peninsular Malaysia TNB Grid Reserve Margin, Johor AI Surge & NETR Carbon Analytics Engine."""

from __future__ import annotations

import csv
from pathlib import Path
import sqlite3
from typing import Dict, List, Optional
import numpy as np

DATA_CSV = Path(__file__).resolve().parent.parent / "data" / "malaysia_grid_netr.csv"

# Peninsular Malaysia baseline non-DC peak demand (GW) & planned firm capacity (GW), 2023-2030
PENINSULAR_BASE_PEAK_GW = {
    2023: 18.9,
    2024: 19.3,
    2025: 19.7,
    2026: 20.1,
    2027: 20.5,
    2028: 20.9,
    2029: 21.3,
    2030: 21.7,
}

PENINSULAR_BASE_CAP_GW = {
    2023: 26.2,
    2024: 27.0,
    2025: 28.0,
    2026: 29.4,
    2027: 31.0,
    2028: 32.6,
    2029: 34.4,
    2030: 36.2,
}


def load_grid_data(csv_path: Path = DATA_CSV) -> List[Dict[str, object]]:
    rows: List[Dict[str, object]] = []
    with open(csv_path, "r", encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            rows.append(
                {
                    "cluster": r["cluster"],
                    "state": r["state"],
                    "year": int(r["year"]),
                    "dc_it_load_mw": float(r["dc_it_load_mw"]),
                    "pue": float(r["pue"]),
                    "grid_demand_mw": float(r["grid_demand_mw"]),
                    "water_ml_day": float(r["water_ml_day"]),
                    "coal_share_pct": float(r["coal_share_pct"]),
                    "gas_share_pct": float(r["gas_share_pct"]),
                    "renewable_share_pct": float(r["renewable_share_pct"]),
                    "carbon_intensity_kg_mwh": float(r["carbon_intensity_kg_mwh"]),
                    "annual_co2_kt": float(r["annual_co2_kt"]),
                    "committed_capex_rm_bn": float(r["committed_capex_rm_bn"]),
                }
            )
    return rows


def build_sqlite_db(rows: Optional[List[Dict[str, object]]] = None) -> sqlite3.Connection:
    data = rows if rows is not None else load_grid_data()
    conn = sqlite3.connect(":memory:")
    conn.row_factory = sqlite3.Row
    conn.execute(
        """
        CREATE TABLE malaysia_grid_netr (
            cluster TEXT NOT NULL,
            state TEXT NOT NULL,
            year INTEGER NOT NULL,
            dc_it_load_mw REAL NOT NULL,
            pue REAL NOT NULL,
            grid_demand_mw REAL NOT NULL,
            water_ml_day REAL NOT NULL,
            coal_share_pct REAL NOT NULL,
            gas_share_pct REAL NOT NULL,
            renewable_share_pct REAL NOT NULL,
            carbon_intensity_kg_mwh REAL NOT NULL,
            annual_co2_kt REAL NOT NULL,
            committed_capex_rm_bn REAL NOT NULL
        )
        """
    )
    conn.executemany(
        """
        INSERT INTO malaysia_grid_netr VALUES (
            :cluster, :state, :year, :dc_it_load_mw, :pue, :grid_demand_mw,
            :water_ml_day, :coal_share_pct, :gas_share_pct, :renewable_share_pct,
            :carbon_intensity_kg_mwh, :annual_co2_kt, :committed_capex_rm_bn
        )
        """,
        data,
    )
    conn.commit()
    return conn


def run_sql_query(sql: str, conn: Optional[sqlite3.Connection] = None) -> Dict[str, object]:
    cleaned = sql.strip().rstrip(";")
    first = cleaned.split()[0].upper() if cleaned else ""
    if first not in ("SELECT", "WITH"):
        raise ValueError("Only read-only SELECT / WITH queries are permitted.")
    own = conn is None
    db = conn if conn is not None else build_sqlite_db()
    try:
        cur = db.execute(cleaned)
        cols = [d[0] for d in cur.description] if cur.description else []
        res = [dict(r) for r in cur.fetchall()]
        return {"columns": cols, "rows": res, "row_count": len(res)}
    finally:
        if own:
            db.close()


def simulate_grid_scenario(
    ai_growth_mult: float = 1.0,        # 0.6x to 1.8x AI DC GW surge
    solar_bess_gw: float = 2.0,         # 0 to 8 GW extra NETR solar + BESS by 2030
    coal_phaseout_pct: float = 15.0,    # 0% to 60% early coal retirement by 2030
    target_pue: float = 1.28,           # 1.15 (liquid cooling) to 1.55 (air cooling)
    carbon_price_rm_t: float = 45.0,    # RM 0 to RM 150 per tonne CO2e
) -> Dict[str, object]:
    """Project Peninsular Malaysia reserve margin, RE mix & AI Scope-2 carbon liability (2023-2030)."""
    rows = load_grid_data()
    years = sorted({int(r["year"]) for r in rows})
    trajectory = []

    for yr in years:
        yr_rows = [r for r in rows if r["year"] == yr]
        prog = max(0.0, (yr - 2023) / 7.0)  # 0.0 in 2023 -> 1.0 in 2030

        base_it_mw = sum(float(r["dc_it_load_mw"]) for r in yr_rows)
        base_pue = sum(float(r["pue"]) for r in yr_rows) / len(yr_rows)
        eff_pue = base_pue + (target_pue - 1.28) * prog
        dc_gw = (base_it_mw * (1.0 + (ai_growth_mult - 1.0) * prog) * eff_pue) / 1000.0

        total_peak_gw = PENINSULAR_BASE_PEAK_GW[yr] + dc_gw

        # Firm capacity adjustment: extra solar+BESS contributes ~55% firm peak credit; early coal retirement removes ~8.5 GW * pct
        added_firm_re = solar_bess_gw * 0.55 * prog
        retired_coal_gw = 8.5 * (coal_phaseout_pct / 100.0) * prog
        firm_cap_gw = max(18.0, PENINSULAR_BASE_CAP_GW[yr] + added_firm_re - retired_coal_gw)

        reserve_margin_pct = ((firm_cap_gw - total_peak_gw) / max(1.0, total_peak_gw)) * 100.0

        # Generation mix & carbon intensity
        base_coal = float(yr_rows[0]["coal_share_pct"])
        base_re = float(yr_rows[0]["renewable_share_pct"])
        re_pct = min(65.0, base_re + solar_bess_gw * 2.4 * prog)
        coal_pct = max(4.0, base_coal * (1.0 - (coal_phaseout_pct / 100.0) * prog) - solar_bess_gw * 0.8 * prog)
        gas_pct = max(10.0, 100.0 - re_pct - coal_pct)
        norm = re_pct + coal_pct + gas_pct
        re_pct, coal_pct, gas_pct = (re_pct / norm) * 100.0, (coal_pct / norm) * 100.0, (gas_pct / norm) * 100.0

        # Weighted grid CO2 intensity (kg/MWh): Coal ~910, CCGT Gas ~415, Solar/Hydro ~28
        ci_kg_mwh = (coal_pct * 910.0 + gas_pct * 415.0 + re_pct * 28.0) / 100.0
        dc_twh = dc_gw * 8.76 * 0.82  # 82% data center utilization factor
        dc_co2_mt = (dc_twh * ci_kg_mwh) / 1000.0
        carbon_cost_rm_m = dc_co2_mt * carbon_price_rm_t

        trajectory.append(
            {
                "year": yr,
                "dc_gw": round(dc_gw, 2),
                "total_peak_gw": round(total_peak_gw, 2),
                "firm_cap_gw": round(firm_cap_gw, 2),
                "reserve_margin_pct": round(reserve_margin_pct, 1),
                "coal_pct": round(coal_pct, 1),
                "gas_pct": round(gas_pct, 1),
                "re_pct": round(re_pct, 1),
                "carbon_intensity_kg_mwh": round(ci_kg_mwh, 1),
                "dc_co2_mt": round(dc_co2_mt, 2),
                "carbon_cost_rm_m": round(carbon_cost_rm_m, 1),
            }
        )

    y2030 = trajectory[-1]
    min_rm = min(t["reserve_margin_pct"] for t in trajectory)
    if min_rm < 15.0:
        verdict = "GRID CRUNCH RISK"
    elif min_rm < 20.0 or y2030["re_pct"] < 31.0:
        verdict = "TIGHT MARGIN / RE GAP"
    else:
        verdict = "NETR ON TRACK"

    return {
        "verdict": verdict,
        "min_reserve_margin_pct": min_rm,
        "y2030": y2030,
        "trajectory": trajectory,
    }


def monte_carlo_reserve_risk(
    ai_growth_mult: float = 1.0,
    solar_bess_gw: float = 2.0,
    coal_phaseout_pct: float = 15.0,
    target_pue: float = 1.28,
    n_runs: int = 1000,
    seed: Optional[int] = 42,
) -> Dict[str, float]:
    """1,000-run Monte Carlo simulating 2030 Peninsular Grid Reserve Margin under AI & weather shocks."""
    rng = np.random.default_rng(seed)
    rows_2030 = [r for r in load_grid_data() if r["year"] == 2030]
    base_it_mw = sum(float(r["dc_it_load_mw"]) for r in rows_2030)

    ai_m = np.clip(rng.normal(ai_growth_mult, 0.18, size=n_runs), 0.5, 2.2)
    heatwave_gw = np.clip(rng.normal(0.0, 0.75, size=n_runs), -1.5, 2.4)
    re_delay_gw = np.clip(rng.normal(solar_bess_gw, 1.1, size=n_runs), 0.0, 10.0)

    dc_gw = (base_it_mw * ai_m * target_pue) / 1000.0
    peak_gw = PENINSULAR_BASE_PEAK_GW[2030] + dc_gw + heatwave_gw
    cap_gw = np.maximum(18.0, PENINSULAR_BASE_CAP_GW[2030] + re_delay_gw * 0.55 - 8.5 * (coal_phaseout_pct / 100.0))
    margins = ((cap_gw - peak_gw) / peak_gw) * 100.0

    return {
        "mean_margin_pct": round(float(np.mean(margins)), 1),
        "p05_margin_pct": round(float(np.percentile(margins, 5)), 1),
        "p95_margin_pct": round(float(np.percentile(margins, 95)), 1),
        "prob_below_20_pct": round(float(np.mean(margins < 20.0) * 100.0), 1),
        "prob_crunch_15_pct": round(float(np.mean(margins < 15.0) * 100.0), 1),
    }
