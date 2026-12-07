// Screens: Login (App 1), Clock-In (App 1), Floor Plan GF DINING, Special Functions, Financial, Cash Drawers (App 2), Select Employee

import {
  EMPLOYEES,
  FLOOR_TABLES_GF,
  FLOOR_TABLES_TAKEOUT,
  STORE_INFO,
} from "../data.js";
import { formatMoney, getTableStatus } from "../state.js";

function getClockTimeStr() {
  const d = new Date();
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function getDayAndDate() {
  const d = new Date();
  const weekday = d.toLocaleDateString("en-US", { weekday: "long" });
  const dateStr = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return { weekday, dateStr };
}

// 1.1a Login Screen (Enter Employee Number)
export function renderLoginScreen(state) {
  const dots = state.loginBuffer ? "•".repeat(state.loginBuffer.length) : "...";
  const timeStr = getClockTimeStr();

  return `
    <div class="pos-screen pos-bg-login">
      <div class="login-top-bar">
        <button class="aloha-exit-pill" data-action="login-exit">Exit</button>
        <button class="aloha-site-info-btn" data-action="site-info">Site Info</button>
      </div>

      <div class="login-title">Enter Employee Number</div>

      <div class="login-body">
        <div class="login-side-msg login-side-left">
          <div>WELCOME TO</div>
          <div>${STORE_INFO.brand}</div>
          <div>${STORE_INFO.subtitle}</div>
          <div class="login-stars">***********************</div>
        </div>

        <div class="login-keypad-wrap">
          <div class="aloha-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-key="OK">OK</button>
          </div>
          <div class="login-dots ${state.loginError ? "has-error" : ""}">
            ${state.loginError ? state.loginError : dots}
          </div>
          <div class="login-quick-hint">Demo Staff ID: <b>100</b> (Manager) · <b>101</b> (Server) · <b>102</b> (Cashier)</div>
        </div>

        <div class="login-side-msg login-side-right">
          <div>ALWAYS CHECK YOUR</div>
          <div>DOB AT THE START OF</div>
          <div>YOUR DAILY OPERATION</div>
        </div>
      </div>

      <div class="login-statusbar">
        <div class="lsb-left">${timeStr}</div>
        <div class="lsb-center">
          <div class="lsb-master">Master</div>
          <div class="lsb-dob">DOB: ${STORE_INFO.dob} &nbsp;&nbsp; SysDate: ${STORE_INFO.dob}</div>
        </div>
        <div class="lsb-right">${STORE_INFO.station}</div>
      </div>
    </div>
  `;
}

// 1.1b Clock-In Confirmation Screen
export function renderClockInScreen(state) {
  const emp = state.currentEmployee || EMPLOYEES[0];
  const timeStr = getClockTimeStr();
  const { weekday, dateStr } = getDayAndDate();

  return `
    <div class="pos-screen pos-bg-wave clockin-screen">
      <div class="clockin-right-actions">
        <button class="aloha-red-rect-btn" data-action="clockin-exit">Exit</button>
        <button class="aloha-clockin-btn" data-action="clock-in">
          <span class="clock-icon-circle">🕒</span>
          <span>Clock In</span>
        </button>
      </div>

      <div class="clockin-center-info">
        <div class="clockin-emp-name">${emp.name}</div>
        <div class="clockin-time">${timeStr}</div>
        <div class="clockin-day">${weekday}</div>
        <div class="clockin-date">${dateStr}</div>
      </div>

      <div class="clockin-jobcode-wrap">
        <button class="aloha-jobcode-btn" data-action="clock-in">
          <span class="jobcode-badge">👔</span>
          <span>${emp.jobCode}</span>
        </button>
      </div>
    </div>
  `;
}

// 1.2 Floor Plan Screen (GF DINING / TAKE OUT AREA)
export function renderFloorPlanScreen(state) {
  const emp = state.currentEmployee || EMPLOYEES[0];
  const isTakeOut = state.area === "TAKE_OUT";
  const tablesList = isTakeOut ? FLOOR_TABLES_TAKEOUT : FLOOR_TABLES_GF;
  const timeStr = getClockTimeStr();

  const tablesHtml = tablesList
    .map((t) => {
      const status = getTableStatus(state, t.id);
      const tblData = state.tables[t.id];
      const isCombineSource = state.floorMode === "combine" && state.combineSourceTable === t.id;
      const statusCls =
        status === "printed"
          ? "tbl-printed"
          : status === "occupied"
          ? "tbl-occupied"
          : "tbl-empty";

      const checkCount = tblData ? tblData.checks.filter((c) => !c.closed).length : 0;

      return `
        <button
          class="floor-table shape-${t.shape} ${statusCls} ${isCombineSource ? "tbl-combine-selected" : ""}"
          style="left:${t.x}%; top:${t.y}%; width:${t.w}%; height:${t.h}%;"
          data-table="${t.id}"
          title="Table ${t.label} (${status})"
        >
          <span class="tbl-label">${t.label}</span>
          ${
            status === "printed"
              ? `<span class="tbl-bill-icon" title="Bill Printed">🧾</span>`
              : ""
          }
          ${
            checkCount > 1
              ? `<span class="tbl-chk-badge">${checkCount}</span>`
              : ""
          }
        </button>
      `;
    })
    .join("");

  const modeBanner = state.floorMode
    ? `<div class="floor-mode-banner">
        ${
          state.floorMode === "combine"
            ? state.combineSourceTable
              ? `COMBINE TABLES: Selected Table ${state.combineSourceTable} → Touch destination occupied table to combine (or click Combine Tables again to cancel)`
              : `COMBINE TABLES: Touch first occupied table to combine`
            : state.floorMode === "transferQuick"
            ? `TRANSFER TABLES: Touch an occupied table to transfer`
            : `DETACH TABLES: Select table to view or split checks`
        }
       </div>`
    : "";

  const changeDueModal = state.changeDueAlert
    ? `
      <div class="change-due-overlay" data-action="dismiss-change-due">
        <div class="change-due-box">
          <div class="change-due-icon">⚠️</div>
          <div class="change-due-text">Change due to guest: ${formatMoney(state.changeDueAlert.amount, true)}</div>
          <div class="change-due-sub">(Touch anywhere on this dialog to close)</div>
        </div>
      </div>
    `
    : "";

  return `
    <div class="pos-screen floorplan-screen">
      <div class="floorplan-main">
        <div class="floorplan-canvas">
          <div class="floor-area-title">${isTakeOut ? "TAKE OUT AREA" : "GF DINING"}</div>
          ${modeBanner}
          ${
            !isTakeOut
              ? `
                <svg class="floor-wall-svg" viewBox="0 0 1000 760" preserveAspectRatio="none">
                  <line x1="488" y1="0" x2="848" y2="388" stroke="#ffffff" stroke-width="6" />
                </svg>
                <button class="floor-inner-exit" data-action="floor-exit">Exit</button>
                <div class="floor-host-stand">
                  <span>H</span><span>O</span><span>S</span><span>T</span>
                </div>
              `
              : ""
          }
          ${tablesHtml}
        </div>

        <div class="floorplan-sidebar">
          <button class="fp-fn-btn fp-maroon" data-action="wwt-screen">WWT<br>Screen</button>
          <button class="fp-fn-btn fp-teal ${state.floorMode === "combine" ? "fp-active-mode" : ""}" data-action="combine-tables">Combine<br>Tables</button>
          <button class="fp-fn-btn fp-teal ${state.floorMode === "detach" ? "fp-active-mode" : ""}" data-action="detach-tables">Detach<br>Tables</button>
          <button class="fp-fn-btn fp-teal ${state.floorMode === "transferQuick" ? "fp-active-mode" : ""}" data-action="transfer-tables-floor">Transfer<br>Tables</button>
          <button class="fp-fn-btn fp-teal-dark" data-action="clock-out">Clock Out</button>
          <button class="fp-fn-btn fp-navy ${isTakeOut ? "fp-area-active" : ""}" data-action="area-takeout">TAKE OUT<br>AREA</button>
          <button class="fp-fn-btn fp-orange ${!isTakeOut ? "fp-area-active" : ""}" data-action="area-dining">DINING<br>AREA</button>
          <button class="fp-fn-btn fp-orange" data-action="manager-func">MANAGER<br>FUNCTION</button>
          <button class="fp-fn-btn fp-exit-red" data-action="floor-exit">Exit</button>
        </div>
      </div>

      <div class="floorplan-footer">
        <div class="fp-foot-spacer"></div>
        <div class="fp-foot-cell">${emp.shortName}</div>
        <div class="fp-foot-cell">${emp.jobCode}</div>
        <div class="fp-foot-cell fp-foot-time">${timeStr}</div>
      </div>

      ${changeDueModal}
    </div>
  `;
}

// 2.1 Special Functions Screen
export function renderSpecialFunctionsScreen() {
  return `
    <div class="pos-screen pos-bg-wave special-fn-screen">
      <div class="top-center-exit-bar">
        <button class="aloha-exit-pill" data-action="special-exit">Exit</button>
      </div>
      <div class="wave-screen-title">Special<br>Functions</div>

      <div class="special-fn-grid">
        <button class="wave-tile-btn" data-action="special-info" data-label="Reports">Reports</button>
        <button class="wave-tile-btn" data-action="open-financial">Financial</button>
        <button class="wave-tile-btn" data-action="special-info" data-label="Alerts">Alerts</button>
        <button class="wave-tile-btn" data-action="special-info" data-label="Employee">Employee</button>
        <button class="wave-tile-btn" data-action="special-info" data-label="System">System</button>
      </div>
    </div>
  `;
}

// 2.2 Financial Screen
export function renderFinancialScreen() {
  const grid = [
    { label: "Void Items", action: "fin-info" },
    { label: "Assign Promo", action: "fin-info" },
    { label: "Transfer Tables", action: "fin-transfer" },
    { label: "Cash Drawers", action: "open-cash-drawers" },
    { label: "Item Availability", action: "fin-info" },

    { label: "Adjust Payments", action: "fin-info" },
    { label: "Assign Comp", action: "fin-info" },
    { label: "Force Transfer", action: "fin-info" },
    null,
    null,

    { label: "Open Closed Check", action: "fin-info" },
    { label: "Assign Gratuity", action: "fin-info" },
    { label: "View Tables", action: "fin-view-tables" },
    null,
    null,

    { label: "Reprint Check", action: "fin-info" },
    { label: "Assign Menu", action: "fin-info" },
    null,
    null,
    { label: "Print ALL Open checks", action: "fin-print-all" },

    null,
    null,
    { label: "Edit Events", action: "fin-info" },
    null,
    null,
  ];

  return `
    <div class="pos-screen pos-bg-wave financial-screen">
      <div class="top-center-exit-bar">
        <button class="aloha-exit-pill" data-action="financial-exit">Exit</button>
      </div>
      <div class="wave-screen-title">Financial</div>

      <div class="financial-grid">
        ${grid
          .map((item) =>
            item
              ? `<button class="fin-btn" data-action="${item.action}" data-label="${item.label}">${item.label}</button>`
              : `<div class="fin-btn-blank"></div>`
          )
          .join("")}
      </div>

      <div class="financial-bottom-row">
        <div></div>
        <button class="fin-back-btn" data-action="financial-back">Back</button>
        <div class="fin-scroll-btn">▼</div>
      </div>
    </div>
  `;
}

// 2.3 Cash Drawers Screen
export function renderCashDrawersScreen(state) {
  const d1 = state.cashDrawers[1];
  const d2 = state.cashDrawers[2];

  const renderCol = (num, d) => `
    <div class="drawer-col">
      <div class="drawer-header">${d.name}</div>
      <div class="drawer-box">
        ${
          d.employee
            ? `<div class="drawer-emp-row selected">${d.employee.name}</div>`
            : `<div class="drawer-empty-note">(Unassigned)</div>`
        }
      </div>
      <div class="drawer-controls">
        <button class="drawer-btn" data-action="drawer-open-${num}">${d.isOpen ? "Opened ✓" : "Open"}</button>
        <button class="drawer-btn drawer-amt">${formatMoney(d.total, true)}</button>
        <button class="drawer-btn" data-action="drawer-checkout-${num}">Checkout</button>
        <button class="drawer-btn" data-action="drawer-transfer-${num}">Transfer</button>
        <button class="drawer-btn" data-action="assign-drawer-${num}">Assign</button>
        <div class="drawer-btn-empty"></div>
      </div>
    </div>
  `;

  return `
    <div class="pos-screen pos-bg-wave cash-drawers-screen">
      <div class="top-center-exit-bar">
        <button class="aloha-done-pill" data-action="drawer-done">Done</button>
      </div>

      <div class="drawers-container">
        ${renderCol(1, d1)}
        ${renderCol(2, d2)}
      </div>

      <div class="drawer-unassign-row">
        <button class="drawer-unassign-btn" data-action="drawer-unassign">Unassign</button>
      </div>
    </div>
  `;
}

// Reusable Select Employee Screen (Cash Drawer Assign & Transfer Table)
export function renderSelectEmployeeScreen(state) {
  const title =
    state.selectEmpMode === "transfer"
      ? "Select Employee to Receive Transfer"
      : "Select Employee";

  const q = (state.selectEmpSearch || "").toUpperCase();
  const filtered = EMPLOYEES.filter(
    (e) => e.id.includes(q) || e.name.toUpperCase().includes(q)
  );
  const chosen = EMPLOYEES.find((e) => e.id === state.selectEmpChosenId) || filtered[0] || EMPLOYEES[0];

  const keys = [
    "0", "1", "A", "B", "C", "D", "E", "F",
    "2", "3", "G", "H", "I", "J", "K", "L",
    "4", "5", "M", "N", "O", "P", "Q", "R",
    "6", "7", "S", "T", "U", "V", "W", "X",
    "8", "9", "Y", "Z", "Backspace", "Clear", "OK",
  ];

  return `
    <div class="pos-screen pos-bg-wave select-emp-screen">
      <div class="select-emp-title">${title}</div>

      <div class="select-emp-body">
        <div class="select-emp-list">
          ${filtered
            .map(
              (e) => `
              <button
                class="emp-list-row ${chosen && chosen.id === e.id ? "active" : ""}"
                data-action="pick-emp"
                data-empid="${e.id}"
              >
                <span class="emp-row-id">${e.id}</span>
                <span class="emp-row-name">${e.name}</span>
              </button>
            `
            )
            .join("")}
        </div>

        <div class="select-emp-right">
          <div class="emp-search-display">Search: ${state.selectEmpSearch || ""}◄</div>
          <div class="emp-chosen-label">${chosen ? `${chosen.id} ${chosen.name}` : ""}</div>

          <div class="emp-alpha-keypad">
            ${keys
              .map((k) => {
                if (k === "Backspace") {
                  return `<button class="alpha-key alpha-wide" data-action="emp-key" data-key="BACK">Backspace</button>`;
                }
                if (k === "Clear") {
                  return `<button class="alpha-key alpha-clear" data-action="emp-key" data-key="CLEAR">Clear</button>`;
                }
                if (k === "OK") {
                  return `<button class="alpha-key alpha-ok" data-action="emp-ok">OK</button>`;
                }
                return `<button class="alpha-key" data-action="emp-key" data-key="${k}">${k}</button>`;
              })
              .join("")}
          </div>

          <div class="emp-cancel-row">
            <button class="wave-cancel-btn" data-action="emp-cancel">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  `;
}
