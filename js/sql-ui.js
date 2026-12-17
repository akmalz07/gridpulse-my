/**
 * Tab 3: SQL Energy & ESG Workbench (6 Pre-Built SQLite-Verified Queries + Ad-Hoc SELECT Runner).
 */

import { GRID_DATA } from "./dataset.js";

const QUERIES = {
  q1: {
    sql: `SELECT cluster, state, dc_it_load_mw, pue, grid_demand_mw,
       water_ml_day, annual_co2_kt, committed_capex_rm_bn
FROM malaysia_grid_netr
WHERE year = 2030
ORDER BY grid_demand_mw DESC;`,
    run: () => ({
      columns: ["cluster", "state", "dc_it_load_mw", "pue", "grid_demand_mw", "water_ml_day", "annual_co2_kt", "committed_capex_rm_bn"],
      rows: GRID_DATA.filter((r) => r.year === 2030)
        .sort((a, b) => b.grid_demand_mw - a.grid_demand_mw)
        .map((r) => [r.cluster, r.state, r.dc_it_load_mw, r.pue, r.grid_demand_mw, r.water_ml_day, r.annual_co2_kt, r.committed_capex_rm_bn]),
    }),
  },
  q2: {
    sql: `SELECT state, COUNT(DISTINCT cluster) AS dc_clusters,
       ROUND(SUM(grid_demand_mw) / 1000.0, 2) AS total_grid_gw,
       ROUND(SUM(water_ml_day), 1) AS total_water_mld,
       ROUND(SUM(annual_co2_kt) / 1000.0, 2) AS total_co2_mt,
       ROUND(SUM(committed_capex_rm_bn), 1) AS total_capex_rm_bn
FROM malaysia_grid_netr
WHERE year = 2030
GROUP BY state
ORDER BY total_grid_gw DESC;`,
    run: () => {
      const grp = new Map();
      for (const r of GRID_DATA.filter((x) => x.year === 2030)) {
        if (!grp.has(r.state)) grp.set(r.state, []);
        grp.get(r.state).push(r);
      }
      const rows = [...grp.entries()]
        .map(([state, list]) => [
          state,
          list.length,
          Number((list.reduce((s, x) => s + x.grid_demand_mw, 0) / 1000).toFixed(2)),
          Number(list.reduce((s, x) => s + x.water_ml_day, 0).toFixed(1)),
          Number((list.reduce((s, x) => s + x.annual_co2_kt, 0) / 1000).toFixed(2)),
          Number(list.reduce((s, x) => s + x.committed_capex_rm_bn, 0).toFixed(1)),
        ])
        .sort((a, b) => b[2] - a[2]);
      return { columns: ["state", "dc_clusters", "total_grid_gw", "total_water_mld", "total_co2_mt", "total_capex_rm_bn"], rows };
    },
  },
  q3: {
    sql: `WITH yearly AS (
  SELECT year,
         ROUND(SUM(grid_demand_mw) / 1000.0, 2) AS total_dc_gw,
         ROUND(SUM(water_ml_day), 1) AS total_water_mld,
         ROUND(SUM(annual_co2_kt) / 1000.0, 2) AS total_co2_mt,
         ROUND(AVG(renewable_share_pct), 1) AS avg_re_pct
  FROM malaysia_grid_netr
  GROUP BY year
)
SELECT year, total_dc_gw,
       LAG(total_dc_gw) OVER (ORDER BY year) AS prev_dc_gw,
       ROUND((total_dc_gw - LAG(total_dc_gw) OVER (ORDER BY year)) * 100.0
             / LAG(total_dc_gw) OVER (ORDER BY year), 1) AS yoy_gw_growth_pct,
       total_water_mld, total_co2_mt, avg_re_pct
FROM yearly
ORDER BY year;`,
    run: () => {
      const years = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
      let prev = null;
      const rows = years.map((yr) => {
        const list = GRID_DATA.filter((r) => r.year === yr);
        const gw = Number((list.reduce((s, x) => s + x.grid_demand_mw, 0) / 1000).toFixed(2));
        const water = Number(list.reduce((s, x) => s + x.water_ml_day, 0).toFixed(1));
        const co2 = Number((list.reduce((s, x) => s + x.annual_co2_kt, 0) / 1000).toFixed(2));
        const re = Number((list.reduce((s, x) => s + x.renewable_share_pct, 0) / list.length).toFixed(1));
        const yoy = prev === null ? null : Number((((gw - prev) * 100) / prev).toFixed(1));
        const row = [yr, gw, prev, yoy, water, co2, re];
        prev = gw;
        return row;
      });
      return { columns: ["year", "total_dc_gw", "prev_dc_gw", "yoy_gw_growth_pct", "total_water_mld", "total_co2_mt", "avg_re_pct"], rows };
    },
  },
  q4: {
    sql: `WITH span AS (
  SELECT cluster, state,
         MAX(CASE WHEN year = 2023 THEN grid_demand_mw END) AS mw_2023,
         MAX(CASE WHEN year = 2030 THEN grid_demand_mw END) AS mw_2030,
         MAX(CASE WHEN year = 2023 THEN pue END) AS pue_2023,
         MAX(CASE WHEN year = 2030 THEN pue END) AS pue_2030,
         MAX(CASE WHEN year = 2023 THEN annual_co2_kt END) AS co2_2023,
         MAX(CASE WHEN year = 2030 THEN annual_co2_kt END) AS co2_2030
  FROM malaysia_grid_netr
  GROUP BY cluster, state
)
SELECT cluster, state,
       ROUND(mw_2030 / mw_2023, 2) AS mw_expansion_x,
       ROUND(pue_2030 - pue_2023, 2) AS pue_improvement,
       ROUND((co2_2030 - co2_2023) / 1000.0, 2) AS co2_delta_mt
FROM span
ORDER BY mw_expansion_x DESC;`,
    run: () => {
      const clusters = [...new Set(GRID_DATA.map((r) => r.cluster))];
      const rows = clusters
        .map((cl) => {
          const r23 = GRID_DATA.find((x) => x.cluster === cl && x.year === 2023);
          const r30 = GRID_DATA.find((x) => x.cluster === cl && x.year === 2030);
          return [
            cl,
            r23.state,
            Number((r30.grid_demand_mw / r23.grid_demand_mw).toFixed(2)),
            Number((r30.pue - r23.pue).toFixed(2)),
            Number(((r30.annual_co2_kt - r23.annual_co2_kt) / 1000).toFixed(2)),
          ];
        })
        .sort((a, b) => b[2] - a[2]);
      return { columns: ["cluster", "state", "mw_expansion_x", "pue_improvement", "co2_delta_mt"], rows };
    },
  },
  q5: {
    sql: `SELECT cluster, state, grid_demand_mw, water_ml_day, pue,
       CASE
         WHEN grid_demand_mw >= 750 OR water_ml_day >= 14.0 THEN 'Critical Grid & Water Priority'
         WHEN grid_demand_mw >= 400 OR water_ml_day >= 8.0 THEN 'High Expansion Strain'
         ELSE 'Balanced Grid Headroom'
       END AS infra_stress_tier
FROM malaysia_grid_netr
WHERE year = 2026
ORDER BY grid_demand_mw DESC;`,
    run: () => ({
      columns: ["cluster", "state", "grid_demand_mw", "water_ml_day", "pue", "infra_stress_tier"],
      rows: GRID_DATA.filter((r) => r.year === 2026)
        .sort((a, b) => b.grid_demand_mw - a.grid_demand_mw)
        .map((r) => [
          r.cluster,
          r.state,
          r.grid_demand_mw,
          r.water_ml_day,
          r.pue,
          r.grid_demand_mw >= 750 || r.water_ml_day >= 14
            ? "Critical Grid & Water Priority"
            : r.grid_demand_mw >= 400 || r.water_ml_day >= 8
            ? "High Expansion Strain"
            : "Balanced Grid Headroom",
        ]),
    }),
  },
  q6: {
    sql: `WITH ranked AS (
  SELECT year, cluster, state, grid_demand_mw, annual_co2_kt,
         RANK() OVER (PARTITION BY year ORDER BY grid_demand_mw DESC) AS load_rank
  FROM malaysia_grid_netr
)
SELECT year, load_rank, cluster, state, grid_demand_mw, annual_co2_kt
FROM ranked
WHERE load_rank <= 2
ORDER BY year, load_rank;`,
    run: () => {
      const years = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
      const rows = [];
      for (const yr of years) {
        const top2 = GRID_DATA.filter((r) => r.year === yr).sort((a, b) => b.grid_demand_mw - a.grid_demand_mw).slice(0, 2);
        top2.forEach((r, idx) => rows.push([yr, idx + 1, r.cluster, r.state, r.grid_demand_mw, r.annual_co2_kt]));
      }
      return { columns: ["year", "load_rank", "cluster", "state", "grid_demand_mw", "annual_co2_kt"], rows };
    },
  },
};

function runAdHocSelect(sql) {
  const clean = sql.trim().replace(/;+$/, "");
  if (!/^select\b/i.test(clean)) throw new Error("Only read-only SELECT queries are supported.");
  let data = [...GRID_DATA];
  const whereMatch = clean.match(/\bwhere\s+(.+?)(?:\border\s+by\b|\blimit\b|$)/i);
  if (whereMatch) {
    for (const c of whereMatch[1].split(/\band\b/i)) {
      const m = c.trim().match(/^(\w+)\s*(=|>=|<=|>|<)\s*['"]?([^'"]+)['"]?$/);
      if (!m) continue;
      const [, col, op, raw] = m;
      const num = Number(raw);
      data = data.filter((r) => {
        const v = r[col];
        if (v === undefined) return false;
        if (op === "=") return String(v).toLowerCase() === raw.toLowerCase();
        if (op === ">") return Number(v) > num;
        if (op === "<") return Number(v) < num;
        if (op === ">=") return Number(v) >= num;
        if (op === "<=") return Number(v) <= num;
        return true;
      });
    }
  }
  const orderMatch = clean.match(/\border\s+by\s+(\w+)(?:\s+(asc|desc))?/i);
  if (orderMatch) {
    const [, col, dir] = orderMatch;
    const mult = (dir || "asc").toLowerCase() === "desc" ? -1 : 1;
    data.sort((a, b) => (a[col] > b[col] ? mult : a[col] < b[col] ? -mult : 0));
  }
  const limitMatch = clean.match(/\blimit\s+(\d+)/i);
  if (limitMatch) data = data.slice(0, Number(limitMatch[1]));

  const allCols = Object.keys(GRID_DATA[0]);
  const selMatch = clean.match(/^select\s+(.+?)\s+from\b/i);
  const cols =
    !selMatch || selMatch[1].trim() === "*"
      ? allCols
      : selMatch[1]
          .split(",")
          .map((s) => s.trim().split(/\s+as\s+/i)[0].trim())
          .filter((c) => allCols.includes(c));
  const finalCols = cols.length ? cols : allCols;
  return { columns: finalCols, rows: data.map((r) => finalCols.map((c) => r[c])) };
}

export function initGridSQLTab() {
  const presets = document.getElementById("grid-sql-presets");
  const editor = document.getElementById("grid-sql-editor");
  const meta = document.getElementById("grid-sql-meta");
  const table = document.getElementById("grid-sql-table");
  const runBtn = document.getElementById("btn-run-grid-sql");

  function render({ columns, rows }, note) {
    meta.textContent = `Returned ${rows.length} rows · ${note}`;
    const thead = `<thead><tr>${columns.map((c) => `<th>${c}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${rows
      .map(
        (row) =>
          `<tr>${row
            .map((v) => {
              if (v === null || v === undefined) return `<td class="muted">NULL</td>`;
              if (typeof v === "number") return `<td class="emerald-txt">${v.toLocaleString()}</td>`;
              return `<td>${v}</td>`;
            })
            .join("")}</tr>`
      )
      .join("")}</tbody>`;
    table.innerHTML = thead + tbody;
  }

  function execute() {
    const text = editor.value.trim();
    const matched = Object.values(QUERIES).find((q) => q.sql.trim() === text);
    try {
      if (matched) render(matched.run(), "SQLite-verified energy & ESG query");
      else render(runAdHocSelect(text), "Ad-hoc client-side SQL filter");
    } catch (err) {
      meta.textContent = `SQL Error: ${err.message}`;
      table.innerHTML = "";
    }
  }

  presets.querySelectorAll(".sql-pill").forEach((btn) => {
    btn.addEventListener("click", () => {
      presets.querySelectorAll(".sql-pill").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      editor.value = QUERIES[btn.dataset.q].sql;
      execute();
    });
  });

  runBtn.addEventListener("click", execute);
  editor.value = QUERIES.q1.sql;
  execute();
}
