// Main POS Screen Dispatcher & Receipt Preview Modal Renderer

import {
  renderCashDrawersScreen,
  renderClockInScreen,
  renderFinancialScreen,
  renderFloorPlanScreen,
  renderLoginScreen,
  renderSelectEmployeeScreen,
  renderSpecialFunctionsScreen,
} from "./screens/authFloor.js";
import {
  renderGuestCountScreen,
  renderMenuScreen,
  renderModifiersScreen,
  renderSplitChecksScreen,
} from "./screens/orderMenu.js";
import {
  renderCardKeypadScreen,
  renderCashKeypadScreen,
  renderPaymentScreen,
  renderTransferTabScreen,
  renderTransferTableNumScreen,
  renderTransferXfersScreen,
} from "./screens/paymentTransfer.js";
import { formatMoney } from "./state.js";

export function renderPOSScreen(state) {
  switch (state.screen) {
    case "login":
      return renderLoginScreen(state);
    case "clockin":
      return renderClockInScreen(state);
    case "floorplan":
      return renderFloorPlanScreen(state);
    case "specialFunctions":
      return renderSpecialFunctionsScreen(state);
    case "financial":
      return renderFinancialScreen(state);
    case "cashDrawers":
      return renderCashDrawersScreen(state);
    case "selectEmployee":
      return renderSelectEmployeeScreen(state);
    case "guestCount":
      return renderGuestCountScreen(state);
    case "menu":
      return renderMenuScreen(state);
    case "modifiers":
      return renderModifiersScreen(state);
    case "payment":
      return renderPaymentScreen(state);
    case "cashKeypad":
      return renderCashKeypadScreen(state);
    case "cardKeypad":
      return renderCardKeypadScreen(state);
    case "transferTab":
      return renderTransferTabScreen(state);
    case "transferXfers":
      return renderTransferXfersScreen(state);
    case "transferTableNum":
      return renderTransferTableNumScreen(state);
    case "splitChecks":
      return renderSplitChecksScreen(state);
    default:
      return renderLoginScreen(state);
  }
}

export function renderReceiptModal(receipt) {
  if (!receipt) return "";

  if (receipt.type === "KITCHEN") {
    const renderSection = (label, items) => {
      if (!items.length) return "";
      return `
        <div class="rcpt-section">
          <div class="rcpt-sec-title">*** ${label} PRINTER ***</div>
          ${items
            .map((it) => {
              if (it.itemId === "course_div" || it.isDivider) {
                return `<div class="rcpt-course-sep">--------- NEXT COURSE ---------</div>`;
              }
              return `
              <div class="rcpt-k-item">
                <div>1  ${it.name}</div>
                ${(it.modifiers || []).map((m) => `<div class="rcpt-k-mod">   &gt;&gt; ${m}</div>`).join("")}
              </div>
            `;
            })
            .join("")}
        </div>
      `;
    };

    return `
      <div class="rcpt-backdrop" data-action="close-receipt">
        <div class="rcpt-paper" onclick="event.stopPropagation()">
          <div class="rcpt-header">
            <div class="rcpt-brand">${receipt.title}</div>
            <div class="rcpt-sub">${receipt.subtitle}</div>
            <div class="rcpt-divider">================================</div>
            <div class="rcpt-meta">
              <span>Order: <b>${receipt.orderType}</b></span>
              <span>Time: ${receipt.time}</span>
            </div>
            <div class="rcpt-meta">
              <span>Table: <b>${receipt.tableId} / Check ${receipt.checkNumber}</b></span>
              <span>Guests: ${receipt.guests}</span>
            </div>
            <div class="rcpt-meta"><span>Server: ${receipt.server}</span></div>
            <div class="rcpt-divider">--------------------------------</div>
          </div>

          ${renderSection("KITCHEN", receipt.kitchenItems)}
          ${renderSection("BAR", receipt.barItems)}

          <div class="rcpt-divider">================================</div>
          <div class="rcpt-footer-note">Sent to Kitchen / Bar Printer successfully!</div>
          <button class="rcpt-close-btn" data-action="close-receipt">Close Preview</button>
        </div>
      </div>
    `;
  }

  // Guest Bill / Official Receipt
  return `
    <div class="rcpt-backdrop" data-action="close-receipt">
      <div class="rcpt-paper" onclick="event.stopPropagation()">
        <div class="rcpt-header">
          <div class="rcpt-brand">SMITH &amp; WOLLENSKY</div>
          <div class="rcpt-sub">AMERICA'S STEAKHOUSE — SAIGON</div>
          <div class="rcpt-bill-tag">${receipt.title}</div>
          <div class="rcpt-divider">================================</div>
          <div class="rcpt-meta">
            <span>Table: <b>${receipt.tableId} / Chk ${receipt.checkNumber}</b></span>
            <span>Guests: ${receipt.guests}</span>
          </div>
          <div class="rcpt-meta">
            <span>Server: ${receipt.server}</span>
            <span>${receipt.time}</span>
          </div>
          <div class="rcpt-divider">--------------------------------</div>
        </div>

        <div class="rcpt-items-list">
          ${receipt.items
            .map((it) => {
              if (it.itemId === "course_div" || it.isDivider) {
                return `<div class="rcpt-row rcpt-course-bill"><span>----------------</span><span>0.00</span></div>`;
              }
              return `
              <div class="rcpt-row">
                <span>1 ${it.name}</span>
                <span>${formatMoney(it.price)}</span>
              </div>
              ${(it.modifiers || []).map((m) => `<div class="rcpt-mod-line">   ${m}</div>`).join("")}
            `;
            })
            .join("")}
        </div>

        <div class="rcpt-divider">--------------------------------</div>
        ${(receipt.discounts || [])
          .map(
            (d) => `
            <div class="rcpt-row rcpt-disc">
              <span>${d.name}</span>
              <span>-${formatMoney(d.amount)}</span>
            </div>
          `
          )
          .join("")}
        <div class="rcpt-row"><span>Subtotal</span><span>${receipt.formatted.subtotal}</span></div>
        <div class="rcpt-row"><span>VAT (10%)${receipt.taxExempt ? " [EXEMPT]" : ""}</span><span>${receipt.formatted.tax}</span></div>
        ${
          receipt.totals.gratuity > 0
            ? `<div class="rcpt-row"><span>Gratuity</span><span>${receipt.formatted.gratuity}</span></div>`
            : ""
        }
        <div class="rcpt-row rcpt-total"><span>TOTAL</span><span>${receipt.formatted.total}</span></div>

        ${(receipt.payments || [])
          .map(
            (p) => `
            <div class="rcpt-row">
              <span>${p.label}${p.cardNumber ? ` #${p.cardNumber.slice(-4)}` : ""}</span>
              <span>${formatMoney(p.amount)}</span>
            </div>
          `
          )
          .join("")}

        ${
          receipt.totals.change > 0
            ? `<div class="rcpt-row rcpt-total"><span>CHANGE</span><span>${receipt.formatted.change}</span></div>`
            : `<div class="rcpt-row rcpt-total"><span>BALANCE DUE</span><span>${receipt.formatted.balanceDue}</span></div>`
        }

        <div class="rcpt-divider">================================</div>
        <div class="rcpt-footer-note">Thank you for dining with us!</div>
        <button class="rcpt-close-btn" data-action="close-receipt">Close Preview</button>
      </div>
    </div>
  `;
}
