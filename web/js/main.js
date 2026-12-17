/**
 * GridPulse MY entry point — tab controller & module bootstrap.
 */

import { initDemandTab } from "./demand-ui.js";
import { initNetrTab } from "./netr-sim-ui.js";
import { initGridSQLTab } from "./sql-ui.js";

function setupTabs() {
  const buttons = document.querySelectorAll(".nav-tab");
  const panels = document.querySelectorAll(".tab-panel");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle("active", p.id === `tab-${target}`);
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupTabs();
  initDemandTab();
  initNetrTab();
  initGridSQLTab();
});
