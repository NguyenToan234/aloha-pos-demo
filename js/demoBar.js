// External Demo & Training Control Bar (Collapsible for pure POS Fullscreen presentation)

import { DEMO_SCENARIOS } from "./data.js";
import { getActiveCheck, hasUnsentItems } from "./state.js";

export function getActiveGuidance(state) {
  if (!state.guidedMode || !state.activeScenarioId) return null;
  const scenario = DEMO_SCENARIOS.find((s) => s.id === state.activeScenarioId);
  if (!scenario) return null;

  // Special case for Appendix 4 after sending items
  let effectiveScreen = state.screen;
  if (state.activeScenarioId === "app4" && state.screen === "menu") {
    const chk = getActiveCheck(state);
    if (chk && chk.items.length > 0 && !hasUnsentItems(chk)) {
      effectiveScreen = "menu-sent";
    }
  }

  const matched = scenario.steps.find((st) => st.screen === effectiveScreen);
  return {
    scenarioTitle: scenario.title,
    hint: matched
      ? matched.hint
      : `Dang o che do demo: ${scenario.title}. Ban co the thao tac tu do tren man hinh POS.`,
    highlight: matched ? matched.highlight : null,
  };
}

export function renderDemoBar(state) {
  if (state.demoBarCollapsed) {
    return `
      <div class="demo-bar-floating-pill">
        <button class="demo-mini-btn" data-action="toggle-demo-bar" title="Show Demo Toolbar">
          🎛️ Demo Controls
        </button>
      </div>
    `;
  }

  const guidance = getActiveGuidance(state);

  return `
    <header class="demo-toolbar">
      <div class="demo-toolbar-top">
        <div class="demo-brand-group">
          <span class="demo-badge">ALOHA POS DEMO</span>
          <span class="demo-subtitle">Smith &amp; Wollensky Saigon · FOH Simulator</span>
        </div>

        <div class="demo-actions-right">
          <button class="demo-ctl-btn ${state.guidedMode ? "active" : ""}" data-action="toggle-guided">
            ${state.guidedMode ? "💡 Huong dan: BAT" : "💡 Huong dan: TAT"}
          </button>
          <button class="demo-ctl-btn" data-action="toggle-fullscreen">⛶ Fullscreen</button>
          <button class="demo-ctl-btn" data-action="toggle-demo-bar">▲ An thanh</button>
          <button class="demo-ctl-btn danger" data-action="reset-demo">↺ Reset</button>
        </div>
      </div>

      <div class="demo-scenarios-row">
        <span class="demo-row-label">Nap nhanh kich ban:</span>
        <div class="demo-pills-wrap">
          ${DEMO_SCENARIOS.map(
            (sc) => `
            <button
              class="demo-scenario-pill ${state.activeScenarioId === sc.id ? "active" : ""}"
              data-action="load-scenario"
              data-scenario="${sc.id}"
              title="${sc.title}"
            >
              ${sc.short}
            </button>
          `
          ).join("")}
        </div>
      </div>

      ${
        guidance
          ? `
        <div class="demo-guide-banner">
          <span class="guide-tag">👉 ${guidance.scenarioTitle}</span>
          <span class="guide-text">${guidance.hint}</span>
        </div>
      `
          : ""
      }
    </header>
  `;
}
