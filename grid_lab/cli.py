"""CLI executive report for GridPulse MY."""

from __future__ import annotations

from .analytics import load_grid_data, monte_carlo_reserve_risk, simulate_grid_scenario


def main() -> None:
    rows = load_grid_data()
    y30 = [r for r in rows if r["year"] == 2030]
    johor_gw = sum(r["grid_demand_mw"] for r in y30 if r["state"] == "Johor") / 1000.0
    tot_gw = sum(r["grid_demand_mw"] for r in y30) / 1000.0

    base = simulate_grid_scenario(ai_growth_mult=1.0, solar_bess_gw=2.0, coal_phaseout_pct=15.0)
    boom = simulate_grid_scenario(ai_growth_mult=1.55, solar_bess_gw=1.0, coal_phaseout_pct=25.0)
    green = simulate_grid_scenario(ai_growth_mult=1.2, solar_bess_gw=6.5, coal_phaseout_pct=30.0, target_pue=1.18)
    mc = monte_carlo_reserve_risk(ai_growth_mult=1.25, solar_bess_gw=2.0, coal_phaseout_pct=15.0)

    print("=== GridPulse MY: Johor AI Data Centers, TNB Grid & NETR Analytics ===")
    print(f"2030 Baseline AI Load : {tot_gw:.2f} GW (Johor alone: {johor_gw:.2f} GW = {johor_gw/tot_gw*100:.1f}%)")
    print(f"NETR Baseline 2030    : Margin {base['y2030']['reserve_margin_pct']}% | RE {base['y2030']['re_pct']}% | Verdict: {base['verdict']}")
    print(f"Johor AI Hyper-Boom   : Margin {boom['y2030']['reserve_margin_pct']}% | CO2 {boom['y2030']['dc_co2_mt']} Mt | Verdict: {boom['verdict']}")
    print(f"NETR Green Grid Push  : Margin {green['y2030']['reserve_margin_pct']}% | RE {green['y2030']['re_pct']}% | Verdict: {green['verdict']}")
    print(
        f"Monte Carlo 2030 Risk : Mean Margin {mc['mean_margin_pct']}% (P5: {mc['p05_margin_pct']}%) | "
        f"P(<20% safe): {mc['prob_below_20_pct']}% | P(<15% crunch): {mc['prob_crunch_15_pct']}%"
    )


if __name__ == "__main__":
    main()
