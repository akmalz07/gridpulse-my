/**
 * Tab 2: TNB Peninsular Reserve Margin Trajectory & 1,000-Run Monte Carlo Reliability Lab.
 */

import { runGridMonteCarlo, simulateGridScenario } from "./dataset.js";

const PRESETS = {
  baseline: { ai: 1.0, re: 2.0, coal: 15, pue: 1.28, ctax: 45 },
  boom: { ai: 1.55, re: 1.0, coal: 25, pue: 1.34, ctax: 60 },
  green: { ai: 1.2, re: 6.5, coal: 30, pue: 1.18, ctax: 80 },
  crunch: { ai: 1.65, re: 0.5, coal: 45, pue: 1.45, ctax: 100 },
};

export function initNetrTab() {
  const presetSel = document.getElementById("netr-preset");
  const slAi = document.getElementById("gp-ai");
  const slRe = document.getElementById("gp-re");
  const slCoal = document.getElementById("gp-coal");
  const slPue = document.getElementById("gp-pue");
  const slCtax = document.getElementById("gp-ctax");

  const valAi = document.getElementById("gp-ai-val");
  const valRe = document.getElementById("gp-re-val");
  const valCoal = document.getElementById("gp-coal-val");
  const valPue = document.getElementById("gp-pue-val");
  const valCtax = document.getElementById("gp-ctax-val");

  const verdictCard = document.getElementById("gp-verdict-card");
  const verdictEl = document.getElementById("gp-verdict");
  const verdictSub = document.getElementById("gp-verdict-sub");
  const rm30El = document.getElementById("gp-rm-30");
  const peakSub = document.getElementById("gp-peak-sub");
  const re30El = document.getElementById("gp-re-30");
  const coalSub = document.getElementById("gp-coal-sub");
  const co2El = document.getElementById("gp-co2-30");
  const taxSub = document.getElementById("gp-tax-sub");
  const mcProbEl = document.getElementById("gp-mc-prob");
  const mcP05El = document.getElementById("gp-mc-p05");
  const mcBadge = document.getElementById("grid-mc-badge");

  const lineCanvas = document.getElementById("reserve-line-canvas");
  const mcCanvas = document.getElementById("grid-mc-canvas");

  function getParams() {
    return {
      aiMult: Number(slAi.value),
      solarBessGw: Number(slRe.value),
      coalRetirePct: Number(slCoal.value),
      targetPue: Number(slPue.value),
      carbonPrice: Number(slCtax.value),
    };
  }

  function syncLabels() {
    valAi.textContent = `${Number(slAi.value).toFixed(2)}×`;
    valRe.textContent = `+${Number(slRe.value).toFixed(1)} GW`;
    valCoal.textContent = `${slCoal.value}%`;
    valPue.textContent = Number(slPue.value).toFixed(2);
    valCtax.textContent = `RM ${slCtax.value}/t`;
  }

  function drawReserveTrajectory(traj) {
    const ctx = lineCanvas.getContext("2d");
    const w = lineCanvas.width;
    const h = lineCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 48, padR = 22, padT = 26, padB = 34;
    const pw = w - padL - padR, ph = h - padT - padB;
    const minY = Math.min(0, ...traj.map((t) => t.marginPct)) - 3;
    const maxY = Math.max(42, ...traj.map((t) => t.marginPct) + 4);
    const yOf = (v) => padT + (1 - (v - minY) / (maxY - minY)) * ph;

    // Danger zone (<15%)
    const y15 = yOf(15);
    const yBot = padT + ph;
    if (y15 < yBot) {
      ctx.fillStyle = "rgba(251, 113, 133, 0.12)";
      ctx.fillRect(padL, Math.max(padT, y15), pw, Math.max(0, yBot - Math.max(padT, y15)));
    }

    // Horizontal grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    ctx.fillStyle = "#8aa7b8";
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "right";
    for (let v = Math.ceil(minY / 10) * 10; v <= maxY; v += 10) {
      const y = yOf(v);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.fillText(`${v}%`, padL - 6, y + 3);
    }

    // 20% Safe Threshold & 15% Crunch Line
    const drawHLine = (val, col, label) => {
      const y = yOf(val);
      if (y < padT || y > yBot) return;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = "right";
      ctx.fillText(label, w - padR - 4, y - 4);
    };
    drawHLine(20, "#f59e0b", "20% TNB Safe Floor");
    drawHLine(15, "#fb7185", "15% Grid Crunch Zone");

    // Trajectory line
    const xOf = (i) => padL + (i / (traj.length - 1)) * pw;
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    traj.forEach((t, i) => {
      const x = xOf(i), y = yOf(t.marginPct);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Points & labels
    traj.forEach((t, i) => {
      const x = xOf(i), y = yOf(t.marginPct);
      ctx.fillStyle = t.marginPct < 15 ? "#fb7185" : t.marginPct < 20 ? "#f59e0b" : "#34d399";
      ctx.beginPath(); ctx.arc(x, y, 4.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#040b10"; ctx.lineWidth = 1.5; ctx.stroke();

      ctx.fillStyle = "#e2f1f8";
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.fillText(`${t.marginPct.toFixed(1)}%`, x, y - 9);
      ctx.fillStyle = "#8aa7b8";
      ctx.fillText(String(t.year), x, h - 10);
    });
  }

  function drawMonteCarlo(mc) {
    const ctx = mcCanvas.getContext("2d");
    const w = mcCanvas.width;
    const h = mcCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const padL = 42, padR = 20, padT = 34, padB = 34;
    const pw = w - padL - padR, ph = h - padT - padB;
    const minV = Math.min(mc.min, 10);
    const maxV = Math.max(mc.max, 26);
    const span = Math.max(8, maxV - minV);
    const bins = 28;
    const counts = new Uint32Array(bins);
    for (let i = 0; i < mc.samples.length; i++) {
      const b = Math.min(bins - 1, Math.max(0, Math.floor(((mc.samples[i] - minV) / span) * bins)));
      counts[b]++;
    }
    const maxC = Math.max(1, ...counts);
    const bw = pw / bins;

    ctx.strokeStyle = "rgba(148, 163, 184, 0.13)";
    for (let i = 0; i <= 4; i++) {
      const y = padT + (i / 4) * ph;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    }

    for (let b = 0; b < bins; b++) {
      const mid = minV + ((b + 0.5) / bins) * span;
      const bh = (counts[b] / maxC) * ph;
      const x = padL + b * bw;
      const y = padT + ph - bh;
      ctx.fillStyle =
        mid < 15
          ? "rgba(251, 113, 133, 0.85)"
          : mid < 20
          ? "rgba(245, 158, 11, 0.82)"
          : "rgba(52, 211, 153, 0.78)";
      ctx.fillRect(x + 1, y, Math.max(2, bw - 2), bh);
    }

    const xOf = (val) => padL + ((val - minV) / span) * pw;
    const marks = [
      { v: 15, col: "#fb7185", lbl: "15% Crunch", dy: 12 },
      { v: 20, col: "#f59e0b", lbl: "20% Floor", dy: 24 },
      { v: mc.mean, col: "#ffffff", lbl: `Mean ${mc.mean.toFixed(1)}%`, dy: 12 },
    ];
    for (const m of marks) {
      if (m.v < minV || m.v > maxV) continue;
      const x = xOf(m.v);
      ctx.strokeStyle = m.col;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ph); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = m.col;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = x > w - 80 ? "right" : x < padL + 60 ? "left" : "center";
      ctx.fillText(m.lbl, x, m.dy);
    }

    ctx.fillStyle = "#8aa7b8";
    ctx.font = '500 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    for (let i = 0; i <= 4; i++) {
      const val = minV + (i / 4) * span;
      ctx.fillText(`${val.toFixed(0)}%`, padL + (i / 4) * pw, h - 10);
    }
  }

  function render() {
    syncLabels();
    const p = getParams();
    const sim = simulateGridScenario(p);
    const mc = runGridMonteCarlo({ ...p, nRuns: 1000 });
    const y30 = sim.y30;

    verdictEl.textContent =
      sim.verdict === "NETR ON TRACK" ? "ON TRACK" : sim.verdict === "TIGHT / RE GAP" ? "TIGHT GRID" : "CRUNCH RISK";
    verdictEl.className = `kpi-value mono ${
      sim.verdict === "NETR ON TRACK" ? "emerald-txt" : sim.verdict === "TIGHT / RE GAP" ? "gold-txt" : "rose-txt"
    }`;
    verdictSub.textContent =
      sim.verdict === "NETR ON TRACK"
        ? "Safe reserve ≥20% & NETR RE ≥31%"
        : sim.verdict === "TIGHT / RE GAP"
        ? "Margin dips <20% or RE lags target"
        : "Reserve breaches 15% crunch floor!";
    verdictCard.style.borderColor =
      sim.verdict === "NETR ON TRACK"
        ? "rgba(52,211,153,0.45)"
        : sim.verdict === "TIGHT / RE GAP"
        ? "rgba(245,158,11,0.45)"
        : "rgba(251,113,133,0.55)";

    rm30El.textContent = `${y30.marginPct.toFixed(1)}%`;
    peakSub.textContent = `Peak ${y30.peakGw.toFixed(1)} GW / Cap ${y30.capGw.toFixed(1)} GW`;
    re30El.textContent = `${y30.rePct.toFixed(1)}%`;
    coalSub.textContent = `Coal ${y30.coalPct.toFixed(1)}% · Gas ${y30.gasPct.toFixed(1)}%`;
    co2El.textContent = `${y30.dcCo2Mt.toFixed(1)} Mt`;
    taxSub.textContent = `Carbon cost: RM ${Math.round(y30.taxRmM).toLocaleString()}M/yr`;
    mcProbEl.textContent = `${mc.probBelow20.toFixed(1)}%`;
    mcP05El.textContent = `5% Worst-Case: ${mc.p05.toFixed(1)}%`;
    mcBadge.textContent = `Mean: ${mc.mean.toFixed(1)}% · P(<15%): ${mc.probBelow15.toFixed(0)}%`;

    drawReserveTrajectory(sim.trajectory);
    drawMonteCarlo(mc);
  }

  presetSel.addEventListener("change", () => {
    const cfg = PRESETS[presetSel.value];
    if (!cfg) return;
    slAi.value = cfg.ai;
    slRe.value = cfg.re;
    slCoal.value = cfg.coal;
    slPue.value = cfg.pue;
    slCtax.value = cfg.ctax;
    render();
  });

  [slAi, slRe, slCoal, slPue, slCtax].forEach((el) => el.addEventListener("input", render));
  document.getElementById("btn-rerun-grid-mc").addEventListener("click", render);

  render();
}
