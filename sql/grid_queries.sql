-- GridPulse MY: Production SQL Energy, AI Data Center & NETR ESG Analytics Queries (SQLite / PostgreSQL)
-- Table: malaysia_grid_netr (6 Malaysian AI data center clusters x 8 years, 2023-2030)

-- Q1: 2030 Malaysia AI Data Center Power & Water Leaderboard
SELECT
    cluster,
    state,
    dc_it_load_mw,
    pue,
    grid_demand_mw,
    water_ml_day,
    annual_co2_kt,
    committed_capex_rm_bn
FROM malaysia_grid_netr
WHERE year = 2030
ORDER BY grid_demand_mw DESC;

-- Q2: State-Level AI Power Share, Water Footprint & Capex by 2030 (GROUP BY)
SELECT
    state,
    COUNT(DISTINCT cluster) AS dc_clusters,
    ROUND(SUM(grid_demand_mw) / 1000.0, 2) AS total_grid_gw,
    ROUND(SUM(water_ml_day), 1) AS total_water_mld,
    ROUND(SUM(annual_co2_kt) / 1000.0, 2) AS total_co2_mt,
    ROUND(SUM(committed_capex_rm_bn), 1) AS total_capex_rm_bn
FROM malaysia_grid_netr
WHERE year = 2030
GROUP BY state
ORDER BY total_grid_gw DESC;

-- Q3: Peninsular Annual AI Data Center Gigawatt Ramp & YoY Growth (CTE + LAG Window)
WITH yearly AS (
    SELECT
        year,
        ROUND(SUM(grid_demand_mw) / 1000.0, 2) AS total_dc_gw,
        ROUND(SUM(water_ml_day), 1) AS total_water_mld,
        ROUND(SUM(annual_co2_kt) / 1000.0, 2) AS total_co2_mt,
        ROUND(AVG(renewable_share_pct), 1) AS avg_re_pct
    FROM malaysia_grid_netr
    GROUP BY year
)
SELECT
    year,
    total_dc_gw,
    LAG(total_dc_gw) OVER (ORDER BY year) AS prev_dc_gw,
    ROUND((total_dc_gw - LAG(total_dc_gw) OVER (ORDER BY year)) * 100.0
          / LAG(total_dc_gw) OVER (ORDER BY year), 1) AS yoy_gw_growth_pct,
    total_water_mld,
    total_co2_mt,
    avg_re_pct
FROM yearly
ORDER BY year;

-- Q4: Cluster Decarbonization & PUE Efficiency Shift (2023 -> 2030 CTE)
WITH span AS (
    SELECT
        cluster,
        state,
        MAX(CASE WHEN year = 2023 THEN grid_demand_mw END) AS mw_2023,
        MAX(CASE WHEN year = 2030 THEN grid_demand_mw END) AS mw_2030,
        MAX(CASE WHEN year = 2023 THEN pue END) AS pue_2023,
        MAX(CASE WHEN year = 2030 THEN pue END) AS pue_2030,
        MAX(CASE WHEN year = 2023 THEN annual_co2_kt END) AS co2_2023,
        MAX(CASE WHEN year = 2030 THEN annual_co2_kt END) AS co2_2030
    FROM malaysia_grid_netr
    GROUP BY cluster, state
)
SELECT
    cluster,
    state,
    ROUND(mw_2030 / mw_2023, 2) AS mw_expansion_x,
    ROUND(pue_2030 - pue_2023, 2) AS pue_improvement,
    ROUND((co2_2030 - co2_2023) / 1000.0, 2) AS co2_delta_mt
FROM span
ORDER BY mw_expansion_x DESC;

-- Q5: Cooling Water & Substation Grid Stress Classification (2026 Snapshot, CASE WHEN)
SELECT
    cluster,
    state,
    grid_demand_mw,
    water_ml_day,
    pue,
    CASE
        WHEN grid_demand_mw >= 750 OR water_ml_day >= 14.0 THEN 'Critical Grid & Water Priority'
        WHEN grid_demand_mw >= 400 OR water_ml_day >= 8.0 THEN 'High Expansion Strain'
        ELSE 'Balanced Grid Headroom'
    END AS infra_stress_tier
FROM malaysia_grid_netr
WHERE year = 2026
ORDER BY grid_demand_mw DESC;

-- Q6: Top 2 Highest-Power AI Clusters Ranked Every Year (RANK Window Function)
WITH ranked AS (
    SELECT
        year,
        cluster,
        state,
        grid_demand_mw,
        annual_co2_kt,
        RANK() OVER (PARTITION BY year ORDER BY grid_demand_mw DESC) AS load_rank
    FROM malaysia_grid_netr
)
SELECT year, load_rank, cluster, state, grid_demand_mw, annual_co2_kt
FROM ranked
WHERE load_rank <= 2
ORDER BY year, load_rank;
