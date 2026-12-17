# GridPulse MY 🇲🇾 — Johor AI Data Center Surge, TNB Grid Reserve & NETR ESG Analytics

An end-to-end **Energy, Infrastructure & ESG Analytics Case Study** tracking Malaysia's hyperscale AI data center boom across **Johor (Sedenak STeP, Nusajaya, Kempas–Kulai)**, **Cyberjaya**, **Klang Valley**, and **Penang** against **Tenaga Nasional Berhad (TNB) Peninsular grid reserve margins**, cooling water demand, and **Malaysia's National Energy Transition Roadmap (NETR)** 2030 decarbonization targets.

**Live Interactive Dashboard:** https://akmalz07.github.io/gridpulse-my/

## Key Analytical Findings

1. **Johor Captures 71.5% of Malaysia's AI Gigawatts by 2030**: National hyperscale AI data center grid demand scales from `1.06 GW` (2023) to `7.13 GW` (2030), with Johor alone reaching **5.10 GW** and drawing **84+ MLD of cooling water**.
2. **Coal Phase-Out Without BESS Risks a Grid Crunch**: Under a `1.55×` Johor AI hyper-boom with early coal retirement and lagging renewables, Peninsular Malaysia's reserve margin breaches the **20% safe reliability floor** and drops toward the **15% crunch zone**.
3. **NETR Solar + BESS + Liquid Cooling (`PUE 1.18`) Balances Growth & ESG**: Pairing `+6.5 GW` of LSS5/CRESS solar + BESS with liquid-cooled GPUs raises 2030 RE share past **44%**, maintains safe reserve margins, and cuts Scope 2 carbon tax exposure.

## Quickstart

```bash
# Run CLI energy & NETR summary
python -m grid_lab.cli

# Launch local dashboard + SQLite JSON API (http://127.0.0.1:8088)
python app.py

# Run full unit & server integration tests
python -m unittest discover -s tests -v
```
