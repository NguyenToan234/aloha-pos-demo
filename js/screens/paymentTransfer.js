// Screens: Payment & Comp/Discount (App 5 & 6), Cash Keypad, Card Keypad, Transfer Table Flow (App 7)

import {
  COMP_PROGRAMS,
  PAYMENT_CARD_METHODS,
  PAYMENT_QUICK_AMOUNTS,
  PROMO_PROGRAMS,
} from "../data.js";
import {
  calcCheckTotals,
  formatMoney,
  getActiveCheck,
  getActiveTable,
} from "../state.js";

// Shared Left Bill Summary Panel for Payment / Cash Keypad / Card Keypad
function renderPaymentCheckColumn(table, check, totals, showTabs = true) {
  const itemsHtml = check.items
    .map((it) => {
      const modsHtml = (it.modifiers || [])
        .map((m) => `<div class="chk-item-mod">${m}</div>`)
        .join("");
      return `
        <div class="chk-item-block item-sent">
          <div class="chk-item-row">
            <span class="chk-item-name">${it.name}</span>
            <span class="chk-item-price">${formatMoney(it.price)}</span>
          </div>
          ${modsHtml}
        </div>
      `;
    })
    .join("");

  const discountsHtml = (totals.computedDiscounts || [])
    .map(
      (d) => `
      <div class="pay-summary-row pay-red">
        <span>${d.name}</span>
        <span>-${formatMoney(d.amount)}</span>
      </div>
    `
    )
    .join("");

  const paymentsHtml = (check.payments || [])
    .map(
      (p) => `
      <div class="pay-summary-row pay-red">
        <span>${p.label}${p.cardNumber ? ` #${p.cardNumber}` : ""}</span>
        <span>${formatMoney(p.amount, true)}</span>
      </div>
    `
    )
    .join("");

  const tabsHtml = showTabs
    ? `
      <div class="check-tabs-bar">
        ${table.checks
          .map(
            (c, idx) => `
            <button class="check-tab-btn ${idx === table.activeCheckIdx ? "active" : ""} ${c.closed ? "closed" : ""}" data-action="switch-check" data-idx="${idx}">
              ${c.checkNumber}${c.closed ? " ✓" : ""}
            </button>
          `
          )
          .join("")}
      </div>
    `
    : "";

  return `
    <div class="pay-check-col">
      <div class="check-window pay-check-window">
        <div class="check-window-header">
          <span class="chk-hdr-title">Table ${table.tableId}/Check ${check.checkNumber}</span>
          <span class="chk-hdr-guests">${table.guests}</span>
        </div>

        <div class="check-window-scroll pay-items-scroll">
          ${itemsHtml}
        </div>

        <div class="pay-totals-box">
          <div class="pay-item-count">${totals.itemCount} Items</div>
          ${discountsHtml}
          <div class="pay-summary-row pay-red">
            <span>Subtotal</span>
            <span>${formatMoney(totals.subtotal)}</span>
          </div>
          <div class="pay-summary-row pay-red">
            <span>Tax${check.taxExempt ? " (Exempt)" : ""}</span>
            <span>${formatMoney(totals.tax)}</span>
          </div>
          ${
            totals.gratuity > 0
              ? `
            <div class="pay-summary-row pay-red">
              <span>Gratuity (${Math.round((check.gratuityRate || 0) * 100)}%)</span>
              <span>${formatMoney(totals.gratuity)}</span>
            </div>
          `
              : ""
          }
          <div class="pay-summary-row pay-red pay-total-line">
            <span>Total</span>
            <span>${formatMoney(totals.total)}</span>
          </div>
          ${paymentsHtml}
          ${
            totals.change > 0
              ? `
            <div class="pay-summary-row pay-red pay-balance-line">
              <span>Change</span>
              <span>${formatMoney(totals.change, true)}</span>
            </div>
          `
              : `
            <div class="pay-summary-row pay-red pay-balance-line">
              <span>Balance Due</span>
              <span>${formatMoney(totals.balanceDue, true)}</span>
            </div>
          `
          }
        </div>

        ${tabsHtml}
      </div>
    </div>
  `;
}

// 5.1 - 5.4 & 6 Main Payment / Promo / Comp Screen
export function renderPaymentScreen(state) {
  const table = getActiveTable(state);
  const check = getActiveCheck(state);
  if (!table || !check) return "";

  const totals = calcCheckTotals(check);
  const isSettled = totals.balanceDue <= 0 && (check.payments.length > 0 || totals.total === 0);

  let rightPanelHtml = "";

  if (state.paymentTab === "comp") {
    rightPanelHtml = `
      <div class="comp-grid">
        ${COMP_PROGRAMS.map((c) => {
          const active = (check.discounts || []).some((d) => d.id === c.id);
          return `
            <button class="pay-method-btn comp-btn ${active ? "active-comp" : ""}" data-action="apply-comp" data-compid="${c.id}">
              ${c.label}
            </button>
          `;
        }).join("")}
      </div>
    `;
  } else if (state.paymentTab === "promo") {
    rightPanelHtml = `
      <div class="comp-grid">
        ${PROMO_PROGRAMS.map((p) => {
          const active = (check.discounts || []).some((d) => d.id === p.id);
          return `
            <button class="pay-method-btn comp-btn ${active ? "active-comp" : ""}" data-action="apply-promo" data-promoid="${p.id}">
              ${p.label}
            </button>
          `;
        }).join("")}
      </div>
    `;
  } else {
    // Default Payment Tab matching PDF Page 18
    rightPanelHtml = `
      <div class="pay-methods-3col">
        <div class="pay-col">
          <button class="pay-method-btn" data-action="pay-cash">Cash</button>
          <button class="pay-method-btn" data-action="pay-exact-cash">Exact Cash</button>
          <button class="pay-method-btn" data-action="pay-voucher">NSHvoucher</button>
          <div class="pay-col-spacer"></div>
          <button class="pay-method-btn" data-action="pay-card" data-method="PAYOO">Payoo</button>
          <button class="pay-method-btn" data-action="pay-card" data-method="PAYOO_QR">Payoo</button>
        </div>

        <div class="pay-col">
          ${PAYMENT_QUICK_AMOUNTS.map(
            (q) =>
              `<button class="pay-method-btn" data-action="pay-quick-cash" data-amount="${q.amount}">${q.label}</button>`
          ).join("")}
        </div>

        <div class="pay-col">
          ${PAYMENT_CARD_METHODS.map(
            (m) =>
              `<button class="pay-method-btn" data-action="pay-card" data-method="${m.id}">${m.label}</button>`
          ).join("")}
        </div>
      </div>
    `;
  }

  return `
    <div class="pos-screen pos-bg-wave payment-screen">
      <div class="pay-top-bar">
        <div class="pay-top-left">
          <button class="aloha-table-icon-btn" data-action="back-floor" title="Back to Floor Plan">
            <span class="table-glyph">┬</span>
          </button>
          <button class="aloha-top-btn" data-action="print-bill">Print</button>
          <button class="aloha-top-btn" data-action="print-all-bills">Print All</button>
        </div>

        <button class="aloha-exit-pill pay-exit-btn" data-action="exit-payment">Exit</button>

        <div class="pay-top-right">
          <button class="aloha-order-mode-btn ${state.paymentTab === "payment" ? "pay-tab-active" : ""}" data-paytab="payment">Payment</button>
          <button class="aloha-order-mode-btn ${state.paymentTab === "promo" ? "pay-tab-active" : ""}" data-paytab="promo">Promo</button>
          <button class="aloha-order-mode-btn ${state.paymentTab === "comp" ? "pay-tab-active" : ""}" data-paytab="comp">Comp</button>
        </div>
      </div>

      <div class="pay-main-area">
        ${renderPaymentCheckColumn(table, check, totals, true)}

        <div class="pay-center-close-slot">
          ${
            isSettled
              ? `<button class="pay-center-close-btn" data-action="close-check-final">Close</button>`
              : ""
          }
        </div>

        <div class="pay-right-panel">
          ${rightPanelHtml}
        </div>
      </div>

      <div class="pay-bottom-bar">
        <div class="pay-bottom-left">
          <button class="aloha-fn-btn" data-action="pay-delete-last">Delete</button>
          <button class="aloha-fn-btn" data-action="pay-adjust">Adjust</button>
        </div>
        <button class="aloha-fn-btn pay-equal-btn" data-action="pay-equal">Equal<br>Pay</button>
        <div class="pay-bottom-right">
          <button class="aloha-fn-btn" data-action="pay-promo-num">Promo #</button>
          <button class="aloha-fn-btn ${check.taxExempt ? "btn-toggled" : ""}" data-action="toggle-tax-exempt">Tax<br>Exempt</button>
          <button class="aloha-fn-btn ${check.gratuityRate > 0 ? "btn-toggled" : ""}" data-action="toggle-gratuity">Add/Edit<br>Gratuity</button>
        </div>
      </div>
    </div>
  `;
}

// 5.3 Cash Amount Entry Keypad Screen (PDF Page 19 & 22)
export function renderCashKeypadScreen(state) {
  const table = getActiveTable(state);
  const check = getActiveCheck(state);
  if (!table || !check) return "";

  const totals = calcCheckTotals(check);
  const amtNum = Number(state.cashKeypadBuffer || 0);

  return `
    <div class="pos-screen pos-bg-wave pay-keypad-screen">
      <div class="pay-main-area pay-keypad-layout">
        ${renderPaymentCheckColumn(table, check, totals, false)}

        <div class="pay-keypad-right">
          <div class="pay-keypad-title">Cash</div>
          <div class="pay-keypad-field">
            Amount: ${formatMoney(amtNum, true)}◄
          </div>

          <div class="pay-quick-fill-row">
            <button class="quick-fill-chip" data-action="cash-fill" data-val="${totals.balanceDue}">Exact (${formatMoney(totals.balanceDue)})</button>
            <button class="quick-fill-chip" data-action="cash-fill" data-val="1000000">1,000,000</button>
            <button class="quick-fill-chip" data-action="cash-fill" data-val="2000000">2,000,000</button>
            <button class="quick-fill-chip" data-action="cash-fill" data-val="5000000">5,000,000</button>
          </div>

          <div class="aloha-numpad pay-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-action="cash-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-action="cash-key" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-action="cash-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-action="pay-ok">OK</button>
          </div>

          <button class="wave-cancel-btn" data-action="pay-keypad-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

// 5.4 Card Payment Entry Keypad Screen (PDF Page 23)
export function renderCardKeypadScreen(state) {
  const table = getActiveTable(state);
  const check = getActiveCheck(state);
  if (!table || !check) return "";

  const totals = calcCheckTotals(check);
  const method = state.cardKeypadMethod || { id: "MASTER", label: "MASTER" };
  const amtNum = Number(state.cardKeypadAmount || 0);
  const tipNum = Number(state.cardKeypadTip || 0);

  return `
    <div class="pos-screen pos-bg-wave pay-keypad-screen">
      <div class="pay-main-area pay-keypad-layout">
        ${renderPaymentCheckColumn(table, check, totals, false)}

        <div class="pay-keypad-right">
          <div class="pay-keypad-title">${method.label}</div>

          <div class="card-fields-group">
            <button class="card-field-btn ${state.cardKeypadFocus === "amount" ? "focused" : ""}" data-action="card-focus" data-field="amount">
              Amount: ${formatMoney(amtNum, true)}${state.cardKeypadFocus === "amount" ? "◄" : ""}
            </button>
            <button class="card-field-btn ${state.cardKeypadFocus === "tip" ? "focused" : ""}" data-action="card-focus" data-field="tip">
              Tip: ${formatMoney(tipNum, true)}${state.cardKeypadFocus === "tip" ? "◄" : ""}
            </button>
            <button class="card-field-btn ${state.cardKeypadFocus === "card" ? "focused" : ""}" data-action="card-focus" data-field="card">
              Card # : ${state.cardKeypadNumber || ""}${state.cardKeypadFocus === "card" ? "◄" : ""}
            </button>
          </div>

          <div class="pay-quick-fill-row">
            <button class="quick-fill-chip" data-action="card-demo-num">Auto Fill Demo Card #</button>
          </div>

          <div class="aloha-numpad pay-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-action="card-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-action="card-key" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-action="card-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-action="card-ok">OK</button>
          </div>

          <button class="wave-cancel-btn" data-action="pay-keypad-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

// 7.4 Enter Table/Tab to Receive Transfer (QWERTY Keyboard - PDF Page 28)
export function renderTransferTabScreen(state) {
  const tabName = state.transferDraft?.tabName || "";
  const row1 = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  const row2 = ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"];
  const row3 = ["A", "S", "D", "F", "G", "H", "J", "K", "L"];
  const row4 = ["/", "Z", "X", "C", "V", "B", "N", "M", ".", "-"];

  return `
    <div class="pos-screen pos-bg-wave qwerty-screen">
      <div class="wave-screen-title">Enter Table/Tab to Receive Transfer</div>
      <div class="qwerty-display">Tab Name: ${tabName}◄</div>

      <div class="qwerty-keyboard">
        <div class="qwerty-row">${row1.map((k) => `<button class="q-key" data-action="tab-key" data-key="${k}">${k}</button>`).join("")}</div>
        <div class="qwerty-row">${row2.map((k) => `<button class="q-key" data-action="tab-key" data-key="${k}">${k}</button>`).join("")}</div>
        <div class="qwerty-row qwerty-row-3">${row3.map((k) => `<button class="q-key" data-action="tab-key" data-key="${k}">${k}</button>`).join("")}</div>
        <div class="qwerty-row">${row4.map((k) => `<button class="q-key" data-action="tab-key" data-key="${k}">${k}</button>`).join("")}</div>
        <div class="qwerty-row qwerty-row-bottom">
          <button class="q-key q-wide" data-action="tab-key" data-key="CLEAR">Clear</button>
          <button class="q-key q-space" data-action="tab-key" data-key=" ">Space</button>
          <button class="q-key q-wide" data-action="tab-key" data-key="BACK">Backspace</button>
        </div>
      </div>

      <div class="mod-bottom-bar">
        <button class="mod-ok-btn" data-action="tab-ok"><span class="icon-check">✔</span> OK</button>
        <button class="mod-cancel-btn" data-action="transfer-cancel"><span class="icon-cross">✖</span> Cancel</button>
      </div>
    </div>
  `;
}

// 7.5 Transfer Xfers Screen (- Xfers - & - Open Tables - PDF Page 28)
export function renderTransferXfersScreen(state) {
  const draft = state.transferDraft;
  if (!draft) return "";

  const openTables = Object.values(state.tables).filter(
    (t) => t.tableId !== draft.fromTableId && t.checks.some((c) => !c.closed)
  );

  return `
    <div class="pos-screen pos-bg-wave xfers-screen">
      <div class="xfers-top-bar">
        <div class="xfers-emp-name">${state.currentEmployee?.name || "TESTING MANAGER"}</div>
        <button class="aloha-exit-pill" data-action="transfer-cancel">Exit</button>
        <div></div>
      </div>

      <div class="xfers-subtitle">Touch table to combine, or New Table</div>

      <div class="xfers-columns">
        <div class="xfers-col">
          <div class="xfers-col-title">- Xfers -</div>
          <button
            class="xfer-card ${draft.selectedXfer ? "selected" : ""}"
            data-action="xfer-select-card"
          >
            <div class="xfer-card-icon">
              <div class="xfer-badge-num">10002</div>
              <div class="xfer-table-sym">┬</div>
            </div>
            <div class="xfer-card-info">
              <div class="xfer-card-title">Table ${draft.fromTableId} - ${draft.tabName || "?"}</div>
              <div class="xfer-card-from">FROM: ${draft.toEmployeeName || "TESTING MANAGER"}</div>
            </div>
          </button>
        </div>

        <div class="xfers-col">
          <div class="xfers-col-title">- Open Tables -</div>
          <div class="open-tables-list">
            ${
              openTables.length === 0
                ? `<div class="xfers-empty-note">(No other open tables)</div>`
                : openTables
                    .map(
                      (t, i) => `
                  <button class="open-tbl-chip" data-action="xfer-combine-target" data-target="${t.tableId}">
                    <div class="open-tbl-icon">
                      <span class="ot-num">${t.tableId}</span>
                      <span class="ot-code">1000${i + 5}</span>
                    </div>
                    <span class="ot-label">TBL ${t.tableId}</span>
                  </button>
                `
                    )
                    .join("")
            }
          </div>
        </div>
      </div>

      <div class="xfers-bottom-bar">
        <div class="xfers-left-btns">
          <button class="aloha-table-icon-btn xfer-tbl-btn" data-action="xfer-new-order" title="New Table">
            <span class="table-glyph">┬</span>
          </button>
          <button class="xfer-new-order-btn ${draft.selectedXfer ? "ready" : ""}" data-action="xfer-new-order">
            🧾 New Order
          </button>
        </div>
        <button class="mod-cancel-btn" data-action="transfer-cancel"><span class="icon-cross">✖</span> Cancel</button>
        <div></div>
      </div>
    </div>
  `;
}

// 7.6 Enter Table Number Screen (PDF Page 29)
export function renderTransferTableNumScreen(state) {
  const num = state.transferDraft?.newTableId || "";

  return `
    <div class="pos-screen pos-bg-wave guest-count-screen">
      <div class="wave-screen-title">Enter Table Number</div>

      <div class="guest-count-body">
        <div class="guest-white-panel"></div>

        <div class="guest-right-panel">
          <div class="guest-info-line">Table: ${num}◄</div>

          <div class="aloha-numpad guest-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-action="tnum-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-action="tnum-key" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-action="tnum-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-action="tnum-ok">OK</button>
          </div>

          <button class="wave-cancel-btn" data-action="transfer-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;
}
