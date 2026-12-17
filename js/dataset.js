/**
 * GridPulse MY — 6-Cluster x 8-Year (2023-2030) Malaysia AI Data Center, TNB Grid & NETR Engine.
 */

const RAW_CSV = `cluster,state,year,dc_it_load_mw,pue,grid_demand_mw,water_ml_day,coal_share_pct,gas_share_pct,renewable_share_pct,carbon_intensity_kg_mwh,annual_co2_kt,committed_capex_rm_bn
Sedenak Tech Park (STeP),Johor,2023,145,1.46,211.7,4.2,52.0,39.0,9.0,575,1066.3,12.5
Sedenak Tech Park (STeP),Johor,2024,265,1.42,376.3,7.3,50.0,39.5,10.5,556,1832.8,24.8
Sedenak Tech Park (STeP),Johor,2025,440,1.38,607.2,11.4,47.5,40.0,12.5,534,2840.2,39.0
Sedenak Tech Park (STeP),Johor,2026,680,1.34,911.2,16.6,44.5,40.5,15.0,510,4070.9,54.5
Sedenak Tech Park (STeP),Johor,2027,920,1.31,1205.2,21.4,41.0,41.0,18.0,482,5088.7,68.0
Sedenak Tech Park (STeP),Johor,2028,1160,1.28,1484.8,25.6,37.5,41.0,21.5,454,5905.1,81.5
Sedenak Tech Park (STeP),Johor,2029,1380,1.26,1738.8,29.1,34.0,41.0,25.0,428,6519.3,94.0
Sedenak Tech Park (STeP),Johor,2030,1580,1.24,1959.2,31.8,30.0,41.0,29.0,398,6830.7,106.0
Nusajaya Tech Park,Johor,2023,115,1.48,170.2,3.5,52.0,39.0,9.0,575,857.3,10.2
Nusajaya Tech Park,Johor,2024,220,1.44,316.8,6.3,50.0,39.5,10.5,556,1543.0,21.5
Nusajaya Tech Park,Johor,2025,380,1.40,532.0,10.2,47.5,40.0,12.5,534,2488.6,34.8
Nusajaya Tech Park,Johor,2026,575,1.35,776.3,14.5,44.5,40.5,15.0,510,3468.2,49.2
Nusajaya Tech Park,Johor,2027,790,1.32,1042.8,18.8,41.0,41.0,18.0,482,4403.0,63.5
Nusajaya Tech Park,Johor,2028,995,1.29,1283.6,22.5,37.5,41.0,21.5,454,5104.9,76.0
Nusajaya Tech Park,Johor,2029,1190,1.27,1511.3,25.8,34.0,41.0,25.0,428,5666.4,88.0
Nusajaya Tech Park,Johor,2030,1360,1.25,1700.0,28.4,30.0,41.0,29.0,398,5927.0,99.5
Kempas & Kulai AI Belt,Johor,2023,65,1.50,97.5,2.0,52.0,39.0,9.0,575,491.1,6.4
Kempas & Kulai AI Belt,Johor,2024,145,1.45,210.3,4.2,50.0,39.5,10.5,556,1024.3,14.8
Kempas & Kulai AI Belt,Johor,2025,275,1.40,385.0,7.5,47.5,40.0,12.5,534,1801.0,25.5
Kempas & Kulai AI Belt,Johor,2026,445,1.36,605.2,11.4,44.5,40.5,15.0,510,2703.8,38.4
Kempas & Kulai AI Belt,Johor,2027,630,1.32,831.6,15.1,41.0,41.0,18.0,482,3511.2,51.0
Kempas & Kulai AI Belt,Johor,2028,820,1.29,1057.8,18.6,37.5,41.0,21.5,454,4206.9,63.2
Kempas & Kulai AI Belt,Johor,2029,990,1.27,1257.3,21.5,34.0,41.0,25.0,428,4714.0,74.5
Kempas & Kulai AI Belt,Johor,2030,1150,1.25,1437.5,23.9,30.0,41.0,29.0,398,5011.8,85.0
Cyberjaya Core DC Hub,Selangor,2023,215,1.52,326.8,6.1,52.0,39.0,9.0,575,1646.1,16.8
Cyberjaya Core DC Hub,Selangor,2024,275,1.49,409.8,7.5,50.0,39.5,10.5,556,1996.0,21.4
Cyberjaya Core DC Hub,Selangor,2025,355,1.45,514.8,9.2,47.5,40.0,12.5,534,2408.1,27.6
Cyberjaya Core DC Hub,Selangor,2026,450,1.42,639.0,11.1,44.5,40.5,15.0,510,2854.8,34.2
Cyberjaya Core DC Hub,Selangor,2027,540,1.39,750.6,12.8,41.0,41.0,18.0,482,3169.3,41.0
Cyberjaya Core DC Hub,Selangor,2028,630,1.36,856.8,14.2,37.5,41.0,21.5,454,3407.5,47.8
Cyberjaya Core DC Hub,Selangor,2029,715,1.34,958.1,15.5,34.0,41.0,25.0,428,3592.2,54.0
Cyberjaya Core DC Hub,Selangor,2030,795,1.32,1049.4,16.6,30.0,41.0,29.0,398,3658.6,60.2
Bukit Jalil & Klang Valley,Kuala Lumpur,2023,125,1.55,193.8,3.6,52.0,39.0,9.0,575,976.2,9.8
Bukit Jalil & Klang Valley,Kuala Lumpur,2024,155,1.52,235.6,4.3,50.0,39.5,10.5,556,1147.5,12.6
Bukit Jalil & Klang Valley,Kuala Lumpur,2025,195,1.48,288.6,5.2,47.5,40.0,12.5,534,1350.0,16.0
Bukit Jalil & Klang Valley,Kuala Lumpur,2026,245,1.45,355.3,6.2,44.5,40.5,15.0,510,1587.3,20.2
Bukit Jalil & Klang Valley,Kuala Lumpur,2027,295,1.42,418.9,7.1,41.0,41.0,18.0,482,1768.8,24.5
Bukit Jalil & Klang Valley,Kuala Lumpur,2028,345,1.39,479.6,8.0,37.5,41.0,21.5,454,1907.4,28.8
Bukit Jalil & Klang Valley,Kuala Lumpur,2029,395,1.37,541.2,8.8,34.0,41.0,25.0,428,2029.1,33.0
Bukit Jalil & Klang Valley,Kuala Lumpur,2030,440,1.35,594.0,9.4,30.0,41.0,29.0,398,2070.9,37.2
Penang & Northern Edge,Pulau Pinang,2023,40,1.50,60.0,1.1,52.0,39.0,9.0,575,302.2,3.4
Penang & Northern Edge,Pulau Pinang,2024,58,1.47,85.3,1.5,50.0,39.5,10.5,556,415.5,5.1
Penang & Northern Edge,Pulau Pinang,2025,85,1.43,121.6,2.1,47.5,40.0,12.5,534,568.8,7.4
Penang & Northern Edge,Pulau Pinang,2026,120,1.40,168.0,2.9,44.5,40.5,15.0,510,750.6,10.5
Penang & Northern Edge,Pulau Pinang,2027,160,1.37,219.2,3.7,41.0,41.0,18.0,482,925.5,14.0
Penang & Northern Edge,Pulau Pinang,2028,205,1.34,274.7,4.5,37.5,41.0,21.5,454,1092.5,17.8
Penang & Northern Edge,Pulau Pinang,2029,255,1.31,334.1,5.3,34.0,41.0,25.0,428,1252.6,21.8
Penang & Northern Edge,Pulau Pinang,2030,305,1.28,390.4,6.1,30.0,41.0,29.0,398,1361.1,26.0`;

export const CLUSTER_COLORS = {
  "Sedenak Tech Park (STeP)": "#34d399",
  "Nusajaya Tech Park": "#10b981",
  "Kempas & Kulai AI Belt": "#f59e0b",
  "Cyberjaya Core DC Hub": "#38bdf8",
  "Bukit Jalil & Klang Valley": "#a78bfa",
  "Penang & Northern Edge": "#fb7185",
};

const PEN_PEAK = { 2023: 18.9, 2024: 19.3, 2025: 19.7, 2026: 20.1, 2027: 20.5, 2028: 20.9, 2029: 21.3, 2030: 21.7 };
const PEN_CAP = { 2023: 26.2, 2024: 27.0, 2025: 28.0, 2026: 29.4, 2027: 31.0, 2028: 32.6, 2029: 34.4, 2030: 36.2 };

export const GRID_DATA = (() => {
  const lines = RAW_CSV.trim().split("\n");
  const headers = lines[0].split(",");
  const strCols = new Set(["cluster", "state"]);
  return lines.slice(1).map((line) => {
    const vals = line.split(",");
    const r = {};
    headers.forEach((h, i) => {
      r[h] = strCols.has(h) ? vals[i] : Number(vals[i]);
    });
    return r;
  });
})();

export function simulateGridScenario({ aiMult, solarBessGw, coalRetirePct, targetPue, carbonPrice }) {
  const years = [2023, 2024, 2025, 2026, 2027, 2028, 2029, 2030];
  const trajectory = years.map((yr) => {
    const yrRows = GRID_DATA.filter((r) => r.year === yr);
    const prog = (yr - 2023) / 7;
    const baseIt = yrRows.reduce((s, r) => s + r.dc_it_load_mw, 0);
    const basePue = yrRows.reduce((s, r) => s + r.pue, 0) / yrRows.length;
    const effPue = basePue + (targetPue - 1.28) * prog;
    const dcGw = (baseIt * (1 + (aiMult - 1) * prog) * effPue) / 1000;
    const peakGw = PEN_PEAK[yr] + dcGw;
    const capGw = Math.max(18, PEN_CAP[yr] + solarBessGw * 0.55 * prog - 8.5 * (coalRetirePct / 100) * prog);
    const marginPct = ((capGw - peakGw) / Math.max(1, peakGw)) * 100;

    let rePct = Math.min(65, yrRows[0].renewable_share_pct + solarBessGw * 2.4 * prog);
    let coalPct = Math.max(4, yrRows[0].coal_share_pct * (1 - (coalRetirePct / 100) * prog) - solarBessGw * 0.8 * prog);
    let gasPct = Math.max(10, 100 - rePct - coalPct);
    const norm = rePct + coalPct + gasPct;
    rePct = (rePct / norm) * 100;
    coalPct = (coalPct / norm) * 100;
    gasPct = (gasPct / norm) * 100;

    const ci = (coalPct * 910 + gasPct * 415 + rePct * 28) / 100;
    const dcCo2Mt = (dcGw * 8.76 * 0.82 * ci) / 1000;
    const taxRmM = dcCo2Mt * carbonPrice;

    return {
      year: yr,
      dcGw,
      peakGw,
      capGw,
      marginPct,
      coalPct,
      gasPct,
      rePct,
      ci,
      dcCo2Mt,
      taxRmM,
    };
  });

  const y30 = trajectory[trajectory.length - 1];
  const minMargin = Math.min(...trajectory.map((t) => t.marginPct));
  const verdict = minMargin < 15 ? "GRID CRUNCH RISK" : minMargin < 20 || y30.rePct < 31 ? "TIGHT / RE GAP" : "NETR ON TRACK";
  return { verdict, minMargin, y30, trajectory };
}

function gauss() {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function runGridMonteCarlo({ aiMult, solarBessGw, coalRetirePct, targetPue, nRuns = 1000 }) {
  const baseIt = GRID_DATA.filter((r) => r.year === 2030).reduce((s, r) => s + r.dc_it_load_mw, 0);
  const samples = new Float64Array(nRuns);
  let sum = 0, below20 = 0, below15 = 0;

  for (let i = 0; i < nRuns; i++) {
    const aiM = Math.max(0.5, Math.min(2.2, aiMult + gauss() * 0.18));
    const heatGw = Math.max(-1.5, Math.min(2.4, gauss() * 0.75));
    const reGw = Math.max(0, Math.min(10, solarBessGw + gauss() * 1.1));
    const dcGw = (baseIt * aiM * targetPue) / 1000;
    const peak = PEN_PEAK[2030] + dcGw + heatGw;
    const cap = Math.max(18, PEN_CAP[2030] + reGw * 0.55 - 8.5 * (coalRetirePct / 100));
    const m = ((cap - peak) / peak) * 100;
    samples[i] = m;
    sum += m;
    if (m < 20) below20++;
    if (m < 15) below15++;
  }
  const sorted = Float64Array.from(samples).sort();
  return {
    samples: sorted,
    mean: sum / nRuns,
    p05: sorted[Math.floor(nRuns * 0.05)],
    p95: sorted[Math.floor(nRuns * 0.95)],
    min: sorted[0],
    max: sorted[nRuns - 1],
    probBelow20: (below20 / nRuns) * 100,
    probBelow15: (below15 / nRuns) * 100,
  };
}
