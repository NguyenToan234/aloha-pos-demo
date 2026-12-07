// Virtual Kitchen Ticket & Guest Bill Receipt Generator

import { STORE_INFO } from "./data.js";
import { calcCheckTotals, formatMoney } from "./state.js";

function nowStr() {
  const d = new Date();
  return d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export function buildKitchenReceipt(table, check, sentItems, orderType = "SEND ORDER") {
  const kitchenItems = sentItems.filter((i) => i.station !== "BAR");
  const barItems = sentItems.filter((i) => i.station === "BAR");

  return {
    type: "KITCHEN",
    title: "KITCHEN / BAR ORDER TICKET",
    subtitle: `${STORE_INFO.brand} (${STORE_INFO.branch})`,
    orderType,
    tableId: table.tableId,
    checkNumber: check.checkNumber,
    guests: table.guests,
    server: table.serverName,
    time: nowStr(),
    kitchenItems,
    barItems,
  };
}

export function buildGuestBillReceipt(table, check, isFinal = false) {
  const totals = calcCheckTotals(check);
  return {
    type: isFinal ? "CLOSED" : "BILL",
    title: isFinal ? "OFFICIAL PAYMENT RECEIPT" : "GUEST CHECK (PROFORMA BILL)",
    subtitle: `${STORE_INFO.brand} — ${STORE_INFO.subtitle}`,
    branch: STORE_INFO.branch,
    tableId: table.tableId,
    checkNumber: check.checkNumber,
    guests: table.guests,
    server: table.serverName,
    time: nowStr(),
    items: check.items,
    discounts: totals.computedDiscounts,
    payments: check.payments,
    totals,
    taxExempt: check.taxExempt,
    formatted: {
      subtotal: formatMoney(totals.subtotal),
      tax: formatMoney(totals.tax),
      gratuity: formatMoney(totals.gratuity),
      total: formatMoney(totals.total),
      paidTotal: formatMoney(totals.paidTotal),
      balanceDue: formatMoney(totals.balanceDue, true),
      change: formatMoney(totals.change, true),
    },
  };
}
