/**
 * Tab 1: Johor AI Data Center Surge, Generation Mix, Water Footprint & Ledger.
 */

import { CLUSTER_COLORS, GRID_DATA } from "./dataset.js";

export function initDemandTab() {
  const yearSel = document.getElementById("grid-year");
  const kpiGw = document.getElementById("kpi-dc-gw");
  const kpiGrowth = document.getElementById("kpi-dc-growth");
  const kpiJohorSh = document.getElementById("kpi-johor-share");
  const kpiJohorGw = document.getElementById("kpi-johor-gw");
  const kpiWater = document.getElementById("kpi-water-mld");
  const kpiCo2 = document.getElementById("kpi-co2-mt");
  const kpiCi = document.getElementById("kpi-ci-sub");
  const kpiCapex = document.getElementById("kpi-capex-rm");

  const rampCanvas = document.getElementById("dc-ramp-canvas");
  const mixCanvas = document.getElementById("grid-mix-canvas");
  const tbody = document.getElementById("grid-tbody");

  const clusterOrder = Object.keys(CLUSTER_COLORS);

  function drawStackedRamp(activeYear) {
    const ctx = rampCanvas.getContext("2d");
    const w = rampCanvas.width;
    const h = rampCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const years = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
    const padL = 52, padR = 16, padT = 40, padB = 34;
    const pw = w - padL - padR, ph = h - padT - padB;
    const maxY = 8.0;

    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    ctx.fillStyle = "#8aa7b8";
    ctx.font = '500 10px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    for (let v = 0; v <= 8; v += 2) {
      const y = padT + (1 - v / maxY) * ph;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillText(`${v}.0 GW`, padL - 6, y + 3);
    }

    const colW = pw / years.length;
    const barW = colW * 0.56;

    years.forEach((yr, idx) => {
      const x = padL + idx * colW + (colW - barW) / 2;
      const yrRows = GRID_DATA.filter((r) => r.year === yr);
      let cumGw = 0;

      for (const cl of clusterOrder) {
        const row = yrRows.find((r) => r.cluster === cl);
        if (!row) continue;
        const yBot = padT + (1 - cumGw / maxY) * ph;
        cumGw += row.grid_demand_mw / 1000;
        const yTop = padT + (1 - cumGw / maxY) * ph;
        ctx.fillStyle = CLUSTER_COLORS[cl];
        ctx.globalAlpha = yr === activeYear ? 0.96 : 0.65;
        ctx.fillRect(x, yTop, barW, Math.max(1, yBot - yTop));
      }
      ctx.globalAlpha = 1;

      if (yr === activeYear) {
        const yTop = padT + (1 - cumGw / maxY) * ph;
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x - 1, yTop - 1, barW + 2, padT + ph - yTop + 2);
      }

      ctx.fillStyle = yr === activeYear ? "#fff" : "#8aa7b8";
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`${cumGw.toFixed(1)}G`, x + barW / 2, padT + (1 - cumGw / maxY) * ph - 6);
      ctx.fillText(String(yr), x + barW / 2, h - 10);
    });

    // Top compact legend
    const shortLabels = ["Sedenak (JH)", "Nusajaya (JH)", "Kempas (JH)", "Cyberjaya", "KL", "Penang"];
    ctx.font = '600 9px "Inter", sans-serif';
    ctx.textAlign = "left";
    let lx = padL;
    clusterOrder.forEach((cl, i) => {
      ctx.fillStyle = CLUSTER_COLORS[cl];
      ctx.fillRect(lx, 10, 8, 8);
      ctx.fillStyle = "#cbd5e1";
      ctx.fillText(shortLabels[i], lx + 11, 17);
      lx += shortLabels[i].length * 5.6 + 22;
    });
  }

  function drawMixAndWater(rows) {
    const ctx = mixCanvas.getContext("2d");
    const w = mixCanvas.width;
    const h = mixCanvas.height;
    ctx.clearRect(0, 0, w, h);

    // Top bar: Peninsular Generation Mix
    const padL = 148, padR = 24;
    const pw = w - padL - padR;
    const sample = rows[0];
    ctx.fillStyle = "#cbd5e1";
    ctx.font = '700 10.5px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText(`Peninsular Power Mix (${sample.year}): Coal ${sample.coal_share_pct}% · Gas ${sample.gas_share_pct}% · NETR Solar/RE ${sample.renewable_share_pct}%`, 16, 20);

    const mixY = 30, mixH = 24;
    const segs = [
      [sample.coal_share_pct, "#fb7185", "Coal"],
      [sample.gas_share_pct, "#f59e0b", "CCGT Gas"],
      [sample.renewable_share_pct, "#34d399", "Solar/RE"],
    ];
    let sx = 16;
    const mixW = w - 32;
    for (const [pct, col, lbl] of segs) {
      const bw = (pct / 100) * mixW;
      ctx.fillStyle = col;
      ctx.fillRect(sx, mixY, bw, mixH);
      if (pct >= 12) {
        ctx.fillStyle = "#040b10";
        ctx.font = '700 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${lbl} ${pct}%`, sx + bw / 2, mixY + mixH / 2);
      }
      sx += bw;
    }

    // Bottom bars: Cooling Water Demand (MLD) per Cluster
    ctx.fillStyle = "#8aa7b8";
    ctx.font = '600 10px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Cluster Cooling Water Footprint (Million Litres / Day)", 16, 78);

    const maxW = Math.max(20, ...rows.map((r) => r.water_ml_day)) * 1.15;
    const startY = 92;
    const rowH = (h - startY - 16) / rows.length;
    const barH = Math.min(22, rowH * 0.58);

    rows.forEach((r, idx) => {
      const y = startY + idx * rowH + (rowH - barH) / 2;
      ctx.fillStyle = "#d8eef8";
      ctx.font = '600 10.5px "Inter", sans-serif';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(r.cluster.split(" (")[0], padL - 10, y + barH / 2 - 4);
      ctx.fillStyle = r.state === "Johor" ? "#f59e0b" : "#8aa7b8";
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.fillText(r.state, padL - 10, y + barH / 2 + 7);

      const bw = (r.water_ml_day / maxW) * pw;
      ctx.fillStyle = r.state === "Johor" ? "#38bdf8" : "#64748b";
      ctx.globalAlpha = 0.88;
      ctx.fillRect(padL, y, Math.max(3, bw), barH);
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#e2f1f8";
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = "left";
      ctx.fillText(`${r.water_ml_day.toFixed(1)} MLD`, padL + bw + 6, y + barH / 2);
    });
  }

  function render() {
    const yr = parseInt(yearSel.value, 10);
    const rows = GRID_DATA.filter((r) => r.year === yr).sort((a, b) => b.grid_demand_mw - a.grid_demand_mw);
    const base23 = GRID_DATA.filter((r) => r.year === 2023).reduce((s, r) => s + r.grid_demand_mw, 0) / 1000;

    const totGw = rows.reduce((s, r) => s + r.grid_demand_mw, 0) / 1000;
    const johorGw = rows.filter((r) => r.state === "Johor").reduce((s, r) => s + r.grid_demand_mw, 0) / 1000;
    const totWater = rows.reduce((s, r) => s + r.water_ml_day, 0);
    const totCo2Mt = rows.reduce((s, r) => s + r.annual_co2_kt, 0) / 1000;
    const totCapex = rows.reduce((s, r) => s + r.committed_capex_rm_bn, 0);

    kpiGw.textContent = `${totGw.toFixed(2)} GW`;
    kpiGrowth.textContent = yr === 2023 ? "2023 baseline year" : `${(totGw / base23).toFixed(1)}× vs 2023 (${base23.toFixed(2)} GW)`;
    kpiJohorSh.textContent = `${((johorGw / totGw) * 100).toFixed(1)}%`;
    kpiJohorGw.textContent = `${johorGw.toFixed(2)} GW across 3 Johor hubs`;
    kpiWater.textContent = `${totWater.toFixed(1)} MLD`;
    kpiCo2.textContent = `${totCo2Mt.toFixed(2)} Mt`;
    kpiCi.textContent = `Grid intensity: ${rows[0].carbon_intensity_kg_mwh} kg/MWh`;
    kpiCapex.textContent = `RM ${totCapex.toFixed(1)}B`;

    drawStackedRamp(yr);
    drawMixAndWater(rows);

    tbody.innerHTML = "";
    for (const r of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${r.cluster}</strong></td>
        <td class="${r.state === "Johor" ? "gold-txt" : ""}">${r.state}</td>
        <td>${r.dc_it_load_mw.toLocaleString()} MW</td>
        <td>${r.pue.toFixed(2)}</td>
        <td class="emerald-txt"><strong>${r.grid_demand_mw.toFixed(1)} MW</strong></td>
        <td class="cyan-txt">${r.water_ml_day.toFixed(1)} MLD</td>
        <td class="rose-txt">${(r.annual_co2_kt / 1000).toFixed(2)} Mt</td>
        <td class="violet-txt">RM ${r.committed_capex_rm_bn.toFixed(1)}B</td>
      `;
      tbody.appendChild(tr);
    }
  }

  document.getElementById("btn-export-grid-csv").addEventListener("click", () => {
    const cols = Object.keys(GRID_DATA[0]);
    const csv = [cols.join(","), ...GRID_DATA.map((r) => cols.map((c) => r[c]).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "gridpulse_malaysia_netr_2023_2030.csv";
    a.click();
  });

  yearSel.addEventListener("change", render);
  render();
}
