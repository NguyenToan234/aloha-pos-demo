// Main Application Controller - Handles all Aloha POS Interactions

import {
  COMP_PROGRAMS,
  EMPLOYEES,
  MENU_CATEGORIES,
  PAYMENT_CARD_METHODS,
  PROMO_PROGRAMS,
  STORE_INFO,
} from "./data.js";
import { getActiveGuidance, renderDemoBar } from "./demoBar.js";
import { buildGuestBillReceipt, buildKitchenReceipt } from "./receipts.js";
import { renderPOSScreen, renderReceiptModal } from "./render.js";
import {
  calcCheckTotals,
  createEmptyCheck,
  createInitialState,
  findMenuItemById,
  formatMoney,
  genId,
  getActiveCheck,
  getActiveTable,
  getTableStatus,
  loadScenarioIntoState,
  loadState,
  saveState,
} from "./state.js";

let state = loadState();
let toastTimer = null;

function showToast(text, type = "info") {
  state.toast = { text, type };
  renderApp();
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = null;
    renderApp();
  }, 3000);
}

function updateAndRender(persist = true) {
  if (persist) saveState(state);
  renderApp();
}

function renderApp() {
  const barEl = document.getElementById("demo-bar-root");
  const posEl = document.getElementById("pos-root");
  const modalEl = document.getElementById("modal-root");
  const toastEl = document.getElementById("toast-root");

  if (barEl) barEl.innerHTML = renderDemoBar(state);
  if (posEl) posEl.innerHTML = renderPOSScreen(state);
  if (modalEl) modalEl.innerHTML = renderReceiptModal(state.receiptPreview);
  if (toastEl) {
    toastEl.innerHTML = state.toast
      ? `<div class="pos-toast toast-${state.toast.type || "info"}">${state.toast.text}</div>`
      : "";
  }

  // Apply guided mode visual highlight
  const guidance = getActiveGuidance(state);
  if (guidance && guidance.highlight && posEl) {
    try {
      const targets = posEl.querySelectorAll(guidance.highlight);
      targets.forEach((el) => el.classList.add("guide-highlight-pulse"));
    } catch {
      // ignore selector errors
    }
  }
}

function ensureTableExists(tableId, guests = 2) {
  if (!state.tables[tableId]) {
    state.tables[tableId] = {
      tableId,
      guests,
      serverId: state.currentEmployee?.id || "100",
      serverName: state.currentEmployee?.name || "TESTING MANAGER",
      checks: [createEmptyCheck(1)],
      activeCheckIdx: 0,
    };
  }
  return state.tables[tableId];
}

function openTableForOrder(tableId) {
  const status = getTableStatus(state, tableId);
  if (status === "empty") {
    state.guestCountTargetTable = tableId;
    state.guestCountBuffer = "3";
    state.guestCountMode = "open";
    state.screen = "guestCount";
  } else {
    state.activeTableId = tableId;
    const tbl = state.tables[tableId];
    // Focus first non-closed check if current is closed
    const firstOpen = tbl.checks.findIndex((c) => !c.closed);
    if (firstOpen >= 0 && tbl.checks[tbl.activeCheckIdx]?.closed) {
      tbl.activeCheckIdx = firstOpen;
    }
    state.selectedItemUid = null;
    state.screen = "menu";
  }
  updateAndRender();
}

function recordCashDrawerAmount(amount) {
  const empId = state.currentEmployee?.id;
  for (const num of [1, 2]) {
    const d = state.cashDrawers[num];
    if (d.employee && d.employee.id === empId) {
      d.total = Math.max(0, (d.total || 0) + amount);
      return;
    }
  }
  // Fallback to Drawer 1 if assigned to anyone
  if (state.cashDrawers[1].employee) {
    state.cashDrawers[1].total = Math.max(0, (state.cashDrawers[1].total || 0) + amount);
  }
}

function handleAction(action, target) {
  // === DEMO TOOLBAR ACTIONS ===
  if (action === "toggle-demo-bar") {
    state.demoBarCollapsed = !state.demoBarCollapsed;
    updateAndRender();
    return;
  }
  if (action === "toggle-guided") {
    state.guidedMode = !state.guidedMode;
    updateAndRender();
    return;
  }
  if (action === "reset-demo") {
    state = createInitialState();
    saveState(state);
    showToast("Da khoi phuc lai toan bo du lieu POS ban dau!", "success");
    return;
  }
  if (action === "load-scenario") {
    const scId = target.dataset.scenario;
    state = loadScenarioIntoState(scId);
    saveState(state);
    showToast("Da nap kich ban demo! Lam theo huong dan tren thanh mau vang.", "success");
    return;
  }
  if (action === "toggle-fullscreen") {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
    return;
  }
  if (action === "close-receipt") {
    state.receiptPreview = null;
    updateAndRender();
    return;
  }

  // === SCREEN 1: LOGIN & CLOCK-IN ===
  if (action === "site-info") {
    showToast(`${STORE_INFO.brand} (${STORE_INFO.branch}) · ${STORE_INFO.systemName} · DOB ${STORE_INFO.dob}`, "info");
    return;
  }
  if (action === "login-exit") {
    state.loginBuffer = "";
    state.loginError = "";
    showToast("POS Terminal is on Lock / Login Screen.", "info");
    updateAndRender();
    return;
  }
  if (action === "clockin-exit") {
    state.screen = "login";
    state.loginBuffer = "";
    state.currentEmployee = null;
    updateAndRender();
    return;
  }
  if (action === "clock-in") {
    if (state.currentEmployee) {
      if (!state.clockedInIds.includes(state.currentEmployee.id)) {
        state.clockedInIds.push(state.currentEmployee.id);
      }
      state.screen = "floorplan";
      saveState(state);
      showToast(`Clocked In: ${state.currentEmployee.name} (${state.currentEmployee.jobCode})`, "success");
    }
    return;
  }

  // === FLOOR PLAN ACTIONS ===
  if (action === "floor-exit") {
    state.screen = "login";
    state.loginBuffer = "";
    state.floorMode = null;
    state.combineSourceTable = null;
    updateAndRender();
    return;
  }
  if (action === "clock-out") {
    if (state.currentEmployee) {
      state.clockedInIds = state.clockedInIds.filter((id) => id !== state.currentEmployee.id);
      const name = state.currentEmployee.name;
      state.currentEmployee = null;
      state.screen = "login";
      state.loginBuffer = "";
      saveState(state);
      showToast(`Clocked Out successfully: ${name}`, "info");
    }
    return;
  }
  if (action === "area-takeout") {
    state.area = "TAKE_OUT";
    state.floorMode = null;
    updateAndRender();
    return;
  }
  if (action === "area-dining") {
    state.area = "GF_DINING";
    state.floorMode = null;
    updateAndRender();
    return;
  }
  if (action === "wwt-screen") {
    showToast("Working With Tables (WWT) — Select any table on floor plan to manage orders.", "info");
    return;
  }
  if (action === "combine-tables") {
    state.floorMode = state.floorMode === "combine" ? null : "combine";
    state.combineSourceTable = null;
    updateAndRender();
    return;
  }
  if (action === "detach-tables") {
    state.floorMode = state.floorMode === "detach" ? null : "detach";
    state.combineSourceTable = null;
    updateAndRender();
    return;
  }
  if (action === "transfer-tables-floor") {
    state.floorMode = state.floorMode === "transferQuick" ? null : "transferQuick";
    state.combineSourceTable = null;
    updateAndRender();
    return;
  }
  if (action === "dismiss-change-due") {
    state.changeDueAlert = null;
    updateAndRender();
    return;
  }
  if (action === "manager-func") {
    state.floorMode = null;
    state.screen = "specialFunctions";
    updateAndRender();
    return;
  }

  // === APPENDIX 2: SPECIAL FUNCTIONS / FINANCIAL / CASH DRAWERS ===
  if (action === "special-exit" || action === "financial-exit") {
    state.screen = "floorplan";
    updateAndRender();
    return;
  }
  if (action === "special-info" || action === "fin-info") {
    const lbl = target.dataset.label || "Function";
    showToast(`${lbl}: Manager utility function (demo preview).`, "info");
    return;
  }
  if (action === "open-financial") {
    state.screen = "financial";
    updateAndRender();
    return;
  }
  if (action === "financial-back") {
    state.screen = "specialFunctions";
    updateAndRender();
    return;
  }
  if (action === "fin-view-tables") {
    state.screen = "floorplan";
    updateAndRender();
    return;
  }
  if (action === "fin-transfer") {
    state.screen = "floorplan";
    state.floorMode = "transferQuick";
    showToast("Select an occupied table to transfer.", "info");
    updateAndRender();
    return;
  }
  if (action === "fin-print-all") {
    const openTables = Object.values(state.tables).filter((t) => t.checks.some((c) => !c.closed));
    showToast(`Printed all ${openTables.length} open check(s) to cashier printer.`, "success");
    return;
  }
  if (action === "open-cash-drawers") {
    state.screen = "cashDrawers";
    updateAndRender();
    return;
  }
  if (action === "drawer-done") {
    state.screen = "financial";
    saveState(state);
    showToast("Cash Drawer assignment saved!", "success");
    return;
  }
  if (action === "assign-drawer-1" || action === "assign-drawer-2") {
    state.activeDrawerAssign = action === "assign-drawer-1" ? 1 : 2;
    state.selectEmpMode = "drawer";
    state.selectEmpSearch = "";
    state.selectEmpChosenId = state.currentEmployee?.id || "100";
    state.screen = "selectEmployee";
    updateAndRender();
    return;
  }
  if (action === "drawer-open-1" || action === "drawer-open-2") {
    const num = action.endsWith("1") ? 1 : 2;
    state.cashDrawers[num].isOpen = true;
    saveState(state);
    showToast(`${state.cashDrawers[num].name} popped open!`, "success");
    return;
  }
  if (action === "drawer-checkout-1" || action === "drawer-checkout-2") {
    const num = action.endsWith("1") ? 1 : 2;
    const d = state.cashDrawers[num];
    showToast(`${d.name} Checkout Summary: ${formatMoney(d.total, true)}`, "info");
    return;
  }
  if (action === "drawer-transfer-1" || action === "drawer-transfer-2") {
    showToast("Select Assign to reassign drawer ownership.", "info");
    return;
  }
  if (action === "drawer-unassign") {
    state.cashDrawers[1].employee = null;
    state.cashDrawers[2].employee = null;
    saveState(state);
    showToast("Unassigned employees from Cash Drawers.", "info");
    return;
  }

  // === SELECT EMPLOYEE (Shared: Cash Drawer & Transfer Table) ===
  if (action === "pick-emp") {
    state.selectEmpChosenId = target.dataset.empid;
    updateAndRender(false);
    return;
  }
  if (action === "emp-key") {
    const k = target.dataset.key;
    if (k === "CLEAR") state.selectEmpSearch = "";
    else if (k === "BACK") state.selectEmpSearch = state.selectEmpSearch.slice(0, -1);
    else state.selectEmpSearch += k;
    updateAndRender(false);
    return;
  }
  if (action === "emp-cancel") {
    if (state.selectEmpMode === "drawer") {
      state.screen = "cashDrawers";
    } else {
      state.transferDraft = null;
      state.screen = "menu";
    }
    updateAndRender();
    return;
  }
  if (action === "emp-ok") {
    const emp = EMPLOYEES.find((e) => e.id === state.selectEmpChosenId) || EMPLOYEES[0];
    if (state.selectEmpMode === "drawer") {
      const dNum = state.activeDrawerAssign || 1;
      state.cashDrawers[dNum].employee = emp;
      state.screen = "cashDrawers";
      saveState(state);
      showToast(`Assigned ${emp.name} to ${state.cashDrawers[dNum].name}. Press Done to save.`, "success");
    } else if (state.selectEmpMode === "transfer") {
      state.transferDraft.toEmployeeId = emp.id;
      state.transferDraft.toEmployeeName = emp.name;
      state.screen = "transferTab";
      updateAndRender();
    }
    return;
  }

  // === APPENDIX 3: GUEST COUNT ===
  if (action === "guest-key") {
    const k = target.dataset.key;
    if (k === "CLEAR") state.guestCountBuffer = "";
    else if (state.guestCountBuffer.length < 2) state.guestCountBuffer += k;
    updateAndRender(false);
    return;
  }
  if (action === "guest-cancel") {
    if (state.guestCountMode === "edit") {
      state.screen = "menu";
    } else if (state.guestCountMode === "transferFinish") {
      state.transferDraft = null;
      state.screen = "menu";
    } else {
      state.screen = "floorplan";
    }
    updateAndRender();
    return;
  }
  if (action === "guest-ok") {
    const guests = Math.max(1, parseInt(state.guestCountBuffer || "1", 10) || 1);
    if (state.guestCountMode === "open") {
      const tblId = state.guestCountTargetTable;
      ensureTableExists(tblId, guests);
      state.tables[tblId].guests = guests;
      state.activeTableId = tblId;
      state.selectedItemUid = null;
      state.screen = "menu";
      updateAndRender();
    } else if (state.guestCountMode === "edit") {
      const tbl = getActiveTable(state);
      if (tbl) tbl.guests = guests;
      state.screen = "menu";
      updateAndRender();
    } else if (state.guestCountMode === "transferFinish") {
      // Complete Transfer Table (Appendix 7 step 7-8)
      const draft = state.transferDraft;
      const fromTbl = state.tables[draft.fromTableId];
      const newId = draft.newTableId;
      if (fromTbl && newId) {
        if (newId !== draft.fromTableId) {
          const movedTable = {
            ...fromTbl,
            tableId: newId,
            guests,
            serverId: draft.toEmployeeId || fromTbl.serverId,
            serverName: draft.toEmployeeName || fromTbl.serverName,
          };
          state.tables[newId] = movedTable;
          delete state.tables[draft.fromTableId];
        } else {
          fromTbl.guests = guests;
        }
        state.activeTableId = newId;
        state.transferDraft = null;
        state.screen = "menu";
        saveState(state);
        showToast(`Transferred Table ${draft.fromTableId} → Table ${newId} successfully!`, "success");
      }
    }
    return;
  }

  // === ORDER MENU SCREEN (App 3, 4, 8.1-8.4) ===
  if (action === "back-floor") {
    // If table has 0 items across all checks, free it automatically
    const tbl = getActiveTable(state);
    if (tbl) {
      const totalItems = tbl.checks.reduce((s, c) => s + c.items.length, 0);
      if (totalItems === 0) {
        delete state.tables[tbl.tableId];
      }
    }
    state.screen = "floorplan";
    state.selectedItemUid = null;
    updateAndRender();
    return;
  }
  if (action === "cat-page") {
    const pg = Number(target.dataset.page || 0);
    state.menuCategoryPage = pg;
    const firstCat = MENU_CATEGORIES.find((c) => c.page === pg);
    if (firstCat) state.activeCategory = firstCat.id;
    updateAndRender();
    return;
  }
  if (action === "select-cat") {
    state.activeCategory = target.dataset.cat;
    updateAndRender();
    return;
  }
  if (action === "switch-check") {
    const tbl = getActiveTable(state);
    if (tbl) {
      tbl.activeCheckIdx = Number(target.dataset.idx || 0);
      state.selectedItemUid = null;
      updateAndRender();
    }
    return;
  }
  if (action === "select-item") {
    const uid = target.dataset.uid;
    state.selectedItemUid = state.selectedItemUid === uid ? null : uid;
    updateAndRender(false);
    return;
  }
  if (action === "add-menu-item") {
    const check = getActiveCheck(state);
    if (!check || check.closed) {
      showToast("This check is already closed. Switch to an open check or press Add.", "warn");
      return;
    }
    const itemDef = findMenuItemById(target.dataset.itemid);
    if (!itemDef) return;

    const newItem = {
      uid: genId("itm"),
      itemId: itemDef.id,
      name: itemDef.name,
      price: itemDef.price,
      station: itemDef.station,
      isDivider: Boolean(itemDef.isDivider),
      sent: false,
      modifiers: [],
    };
    check.items.push(newItem);
    state.selectedItemUid = newItem.uid;

    if (itemDef.autoMod) {
      state.modifyingItemUid = newItem.uid;
      state.activeModGroup = itemDef.hasTemp ? "TEMP_MOD" : "SEAT_MOD";
      state.modSnapshot = [...newItem.modifiers];
      state.screen = "modifiers";
    }
    updateAndRender();
    return;
  }
  if (action === "edit-guests") {
    const tbl = getActiveTable(state);
    if (!tbl) return;
    state.guestCountTargetTable = tbl.tableId;
    state.guestCountBuffer = String(tbl.guests);
    state.guestCountMode = "edit";
    state.screen = "guestCount";
    updateAndRender();
    return;
  }
  if (action === "delete-all") {
    const check = getActiveCheck(state);
    if (!check) return;
    const before = check.items.length;
    check.items = check.items.filter((i) => i.sent);
    const removed = before - check.items.length;
    state.selectedItemUid = null;
    saveState(state);
    if (removed > 0) {
      showToast(`Deleted ${removed} unsent item(s). Sent (black) items require Manager Void.`, "info");
    } else {
      showToast("No unsent (blue) items to delete.", "warn");
    }
    return;
  }
  if (action === "send-order") {
    const tbl = getActiveTable(state);
    const check = getActiveCheck(state);
    if (!tbl || !check) return;
    const mode = target.dataset.mode || "SEND ORDER";
    const unsent = check.items.filter((i) => !i.sent);
    if (unsent.length === 0) {
      showToast("All items have already been sent to Kitchen / Bar!", "info");
      return;
    }
    unsent.forEach((i) => {
      i.sent = true;
    });
    check.orderType = mode;
    state.selectedItemUid = null;
    state.receiptPreview = buildKitchenReceipt(tbl, check, unsent, mode);
    saveState(state);
    showToast(`${mode}: Sent ${unsent.length} item(s) to Kitchen / Bar (items turned BLACK).`, "success");
    return;
  }

  // === APPENDIX 8.1 REPEAT ===
  if (action === "repeat-item") {
    const check = getActiveCheck(state);
    if (!check || check.closed || check.items.length === 0) {
      showToast("No item on check to repeat.", "warn");
      return;
    }
    const source =
      check.items.find((i) => i.uid === state.selectedItemUid) ||
      check.items[check.items.length - 1];
    const cloned = {
      ...source,
      uid: genId("itm"),
      sent: false,
      modifiers: [...(source.modifiers || [])],
    };
    check.items.push(cloned);
    state.selectedItemUid = cloned.uid;
    saveState(state);
    showToast(`Repeated: ${cloned.name}`, "success");
    return;
  }

  // === APPENDIX 8.2 QUANTITY ===
  if (action === "open-qty") {
    const check = getActiveCheck(state);
    if (!check || check.closed || check.items.length === 0) {
      showToast("Order or select an item first before pressing Quantity.", "warn");
      return;
    }
    state.showQuantityModal = true;
    state.quantityBuffer = "";
    updateAndRender(false);
    return;
  }
  if (action === "qty-key") {
    const k = target.dataset.key;
    if (k === "CLEAR") state.quantityBuffer = "";
    else if (state.quantityBuffer.length < 2) state.quantityBuffer += k;
    updateAndRender(false);
    return;
  }
  if (action === "qty-cancel") {
    state.showQuantityModal = false;
    state.quantityBuffer = "";
    updateAndRender(false);
    return;
  }
  if (action === "qty-ok") {
    const qty = parseInt(state.quantityBuffer || "1", 10);
    const check = getActiveCheck(state);
    state.showQuantityModal = false;
    state.quantityBuffer = "";
    if (!check || isNaN(qty) || qty < 1) {
      updateAndRender(false);
      return;
    }
    const source =
      check.items.find((i) => i.uid === state.selectedItemUid) ||
      check.items[check.items.length - 1];
    if (source && qty > 1) {
      for (let n = 1; n < Math.min(qty, 20); n++) {
        check.items.push({
          ...source,
          uid: genId("itm"),
          sent: false,
          modifiers: [...(source.modifiers || [])],
        });
      }
      saveState(state);
      showToast(`Quantity set to ${qty} for ${source.name}.`, "success");
    } else {
      updateAndRender();
    }
    return;
  }

  // === APPENDIX 8.3 DELETE ===
  if (action === "delete-item") {
    const check = getActiveCheck(state);
    if (!check || check.items.length === 0) {
      showToast("No items to delete.", "warn");
      return;
    }
    let idx = check.items.findIndex((i) => i.uid === state.selectedItemUid);
    if (idx === -1) idx = check.items.length - 1;
    const item = check.items[idx];
    if (item.sent) {
      showToast(`Cannot Delete "${item.name}" — already sent to Kitchen (black). Use Manager Void.`, "warn");
      return;
    }
    check.items.splice(idx, 1);
    state.selectedItemUid = null;
    saveState(state);
    showToast(`Deleted: ${item.name}`, "info");
    return;
  }

  // === APPENDIX 8.4 ADD CHECK ===
  if (action === "add-check") {
    const tbl = getActiveTable(state);
    if (!tbl) return;
    const nextNum = tbl.checks.length + 1;
    tbl.checks.push(createEmptyCheck(nextNum));
    tbl.activeCheckIdx = tbl.checks.length - 1;
    state.selectedItemUid = null;
    saveState(state);
    showToast(`Created Table ${tbl.tableId}/Check ${nextNum}`, "success");
    return;
  }

  // === EXTRA MENU BOTTOM UTILITIES ===
  if (action === "open-modify") {
    const check = getActiveCheck(state);
    if (!check || check.items.length === 0) {
      showToast("Select an item on the check to modify.", "warn");
      return;
    }
    const targetItem =
      check.items.find((i) => i.uid === state.selectedItemUid) ||
      check.items[check.items.length - 1];
    state.modifyingItemUid = targetItem.uid;
    state.activeModGroup = "SEAT_MOD";
    state.modSnapshot = [...(targetItem.modifiers || [])];
    state.screen = "modifiers";
    updateAndRender();
    return;
  }
  if (action === "get-check") {
    state.screen = "floorplan";
    updateAndRender();
    return;
  }
  if (action === "show-recipe") {
    const check = getActiveCheck(state);
    const it = check?.items.find((i) => i.uid === state.selectedItemUid) || check?.items[check.items.length - 1];
    showToast(
      it
        ? `Recipe [${it.name}]: Prepared fresh per S&W Saigon FOH standard. Station: ${it.station}.`
        : "Select an item to view Recipe notes.",
      "info"
    );
    return;
  }
  if (action === "reprint-check") {
    const tbl = getActiveTable(state);
    const check = getActiveCheck(state);
    if (tbl && check) {
      state.receiptPreview = buildGuestBillReceipt(tbl, check, check.closed);
      updateAndRender();
    }
    return;
  }

  // === MODIFIERS SCREEN ACTIONS ===
  if (action === "mod-group") {
    state.activeModGroup = target.dataset.group;
    updateAndRender(false);
    return;
  }
  if (action === "toggle-mod") {
    const check = getActiveCheck(state);
    const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
    if (!item) return;
    const mod = target.dataset.mod;
    item.modifiers = item.modifiers || [];
    // If SEAT modifier, replace previous SEAT
    if (mod.startsWith("SEAT ")) {
      item.modifiers = item.modifiers.filter((m) => !m.startsWith("SEAT "));
      item.modifiers.push(mod);
    } else {
      const idx = item.modifiers.indexOf(mod);
      if (idx >= 0) item.modifiers.splice(idx, 1);
      else item.modifiers.push(mod);
    }
    updateAndRender();
    return;
  }
  if (action === "remove-mod") {
    const check = getActiveCheck(state);
    const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
    if (!item) return;
    const idx = Number(target.dataset.modidx);
    item.modifiers.splice(idx, 1);
    updateAndRender();
    return;
  }
  if (action === "mod-delete-last") {
    const check = getActiveCheck(state);
    const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
    if (item && item.modifiers.length) {
      item.modifiers.pop();
      updateAndRender();
    }
    return;
  }
  if (action === "mod-clear-all") {
    const check = getActiveCheck(state);
    const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
    if (item) {
      item.modifiers = [];
      updateAndRender();
    }
    return;
  }
  if (action === "mod-special") {
    const note = prompt("Enter Special Kitchen Note (khong dau):", "IT MUOI / KHONG HANH");
    if (note && note.trim()) {
      const check = getActiveCheck(state);
      const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
      if (item) {
        item.modifiers.push(note.trim().toUpperCase());
        updateAndRender();
      }
    }
    return;
  }
  if (action === "mod-ok") {
    state.modifyingItemUid = null;
    state.modSnapshot = null;
    state.screen = "menu";
    updateAndRender();
    return;
  }
  if (action === "mod-cancel") {
    const check = getActiveCheck(state);
    const item = check?.items.find((i) => i.uid === state.modifyingItemUid);
    if (item && state.modSnapshot) {
      item.modifiers = [...state.modSnapshot];
    }
    state.modifyingItemUid = null;
    state.modSnapshot = null;
    state.screen = "menu";
    updateAndRender();
    return;
  }

  // === APPENDIX 8.5: SPLIT CHECKS ===
  if (action === "open-split") {
    const tbl = getActiveTable(state);
    if (!tbl) return;
    state.splitDraft = {
      tableId: tbl.tableId,
      guests: tbl.guests,
      checks: tbl.checks.map((c) => ({
        id: c.id,
        checkNumber: c.checkNumber,
        items: c.items.map((it) => ({ ...it, modifiers: [...(it.modifiers || [])] })),
      })),
      selectedUids: [],
    };
    state.screen = "splitChecks";
    updateAndRender();
    return;
  }
  if (action === "split-add") {
    if (!state.splitDraft) return;
    if (state.splitDraft.checks.length >= 4) {
      showToast("Maximum 4 split check columns visible at once in demo.", "warn");
      return;
    }
    const nextNum = state.splitDraft.checks.length + 1;
    state.splitDraft.checks.push({
      id: genId("chk"),
      checkNumber: nextNum,
      items: [],
    });
    updateAndRender(false);
    return;
  }
  if (action === "split-combine") {
    if (!state.splitDraft || state.splitDraft.checks.length <= 1) return;
    const allItems = state.splitDraft.checks.flatMap((c) =>
      c.items.map((it) => ({ ...it, movedInSplit: false }))
    );
    state.splitDraft.checks = [{ id: state.splitDraft.checks[0].id, checkNumber: 1, items: allItems }];
    state.splitDraft.selectedUids = [];
    updateAndRender(false);
    return;
  }
  if (action === "split-by-seat") {
    if (!state.splitDraft) return;
    const allItems = state.splitDraft.checks
      .flatMap((c) => c.items)
      .filter((it) => it.itemId !== "course_div" && !it.isDivider);
    const seatBuckets = { 1: [], 2: [], 3: [] };
    allItems.forEach((it) => {
      const seatMod = (it.modifiers || []).find((m) => m.startsWith("SEAT "));
      const seatNum = seatMod ? parseInt(seatMod.replace("SEAT ", ""), 10) : 1;
      const bucket = seatNum >= 1 && seatNum <= 3 ? seatNum : 1;
      seatBuckets[bucket].push({ ...it, movedInSplit: bucket !== 1 });
    });
    state.splitDraft.checks = [1, 2, 3].map((num) => ({
      id: genId("chk"),
      checkNumber: num,
      items: seatBuckets[num],
    }));
    state.splitDraft.selectedUids = [];
    showToast("Auto-split items into Check 1 (SEAT 1), Check 2 (SEAT 2), Check 3 (SEAT 3)!", "success");
    return;
  }
  if (action === "split-toggle-item") {
    const uid = target.dataset.uid;
    if (!state.splitDraft) return;
    const idx = state.splitDraft.selectedUids.indexOf(uid);
    if (idx >= 0) state.splitDraft.selectedUids.splice(idx, 1);
    else state.splitDraft.selectedUids.push(uid);
    updateAndRender(false);
    return;
  }
  if (action === "split-drop-col") {
    if (!state.splitDraft || state.splitDraft.selectedUids.length === 0) return;
    const destIdx = Number(target.dataset.col);
    const destCol = state.splitDraft.checks[destIdx];
    if (!destCol) return;

    const toMove = [];
    state.splitDraft.checks.forEach((col, cIdx) => {
      if (cIdx === destIdx) return;
      col.items = col.items.filter((it) => {
        if (state.splitDraft.selectedUids.includes(it.uid)) {
          toMove.push({ ...it, movedInSplit: true });
          return false;
        }
        return true;
      });
    });
    if (toMove.length > 0) {
      destCol.items.push(...toMove);
      state.splitDraft.selectedUids = [];
      updateAndRender(false);
    }
    return;
  }
  if (action === "split-ok") {
    const tbl = getActiveTable(state);
    if (tbl && state.splitDraft) {
      const nonEmpty = state.splitDraft.checks.filter((c) => c.items.length > 0);
      const finalList = nonEmpty.length > 0 ? nonEmpty : [state.splitDraft.checks[0]];
      tbl.checks = finalList.map((c, idx) => {
        const existing = tbl.checks.find((orig) => orig.id === c.id);
        const base = existing ? { ...existing } : createEmptyCheck(idx + 1);
        base.checkNumber = idx + 1;
        base.items = c.items.map((it) => {
          const clean = { ...it };
          delete clean.movedInSplit;
          return clean;
        });
        return base;
      });
      tbl.activeCheckIdx = 0;
      state.splitDraft = null;
      state.screen = "menu";
      saveState(state);
      showToast(`Split completed! Table ${tbl.tableId} now has ${tbl.checks.length} separate checks.`, "success");
    }
    return;
  }
  if (action === "split-cancel") {
    state.splitDraft = null;
    state.screen = "menu";
    updateAndRender();
    return;
  }

  // === APPENDIX 5 & 6: PAYMENT & COMP ===
  if (action === "open-payment") {
    const check = getActiveCheck(state);
    if (!check || check.items.length === 0) {
      showToast("Order at least 1 item before closing/paying check.", "warn");
      return;
    }
    state.paymentTab = "payment";
    state.screen = "payment";
    updateAndRender();
    return;
  }
  if (action === "exit-payment") {
    state.screen = "menu";
    updateAndRender();
    return;
  }
  if (action === "print-bill" || action === "print-all-bills") {
    const tbl = getActiveTable(state);
    const check = getActiveCheck(state);
    if (!tbl || !check) return;
    if (action === "print-all-bills") {
      tbl.checks.forEach((c) => {
        c.printed = true;
      });
    } else {
      check.printed = true;
    }
    state.receiptPreview = buildGuestBillReceipt(tbl, check, false);
    saveState(state);
    showToast("Guest Check printed! Table now shows bill icon on Floor Plan.", "success");
    return;
  }
  if (action === "pay-cash") {
    state.cashKeypadBuffer = "";
    state.screen = "cashKeypad";
    updateAndRender();
    return;
  }
  if (action === "cash-key") {
    const k = target.dataset.key;
    if (k === "CLEAR") state.cashKeypadBuffer = "";
    else if (state.cashKeypadBuffer.length < 10) state.cashKeypadBuffer += k;
    updateAndRender(false);
    return;
  }
  if (action === "cash-fill") {
    state.cashKeypadBuffer = String(Math.round(Number(target.dataset.val || 0)));
    updateAndRender(false);
    return;
  }
  if (action === "pay-ok") {
    const check = getActiveCheck(state);
    const amt = Number(state.cashKeypadBuffer || 0);
    if (!check || amt <= 0) {
      showToast("Please enter a valid cash amount.", "warn");
      return;
    }
    check.payments.push({
      id: genId("pay"),
      method: "CASH",
      label: "Cash",
      amount: amt,
      tip: 0,
      cardNumber: "",
    });
    state.cashKeypadBuffer = "";
    state.screen = "payment";
    saveState(state);
    showToast(`Applied Cash payment: ${formatMoney(amt, true)}`, "success");
    return;
  }
  if (action === "pay-exact-cash") {
    const check = getActiveCheck(state);
    if (!check) return;
    const totals = calcCheckTotals(check);
    if (totals.balanceDue <= 0) return;
    check.payments.push({
      id: genId("pay"),
      method: "CASH",
      label: "Cash",
      amount: totals.balanceDue,
      tip: 0,
      cardNumber: "",
    });
    saveState(state);
    showToast(`Exact Cash applied: ${formatMoney(totals.balanceDue, true)}. Press Close in center!`, "success");
    return;
  }
  if (action === "pay-quick-cash") {
    const check = getActiveCheck(state);
    const amt = Number(target.dataset.amount || 0);
    if (!check || amt <= 0) return;
    check.payments.push({
      id: genId("pay"),
      method: "CASH",
      label: "Cash",
      amount: amt,
      tip: 0,
      cardNumber: "",
    });
    saveState(state);
    showToast(`Cash applied: ${formatMoney(amt, true)}`, "success");
    return;
  }
  if (action === "pay-voucher") {
    const check = getActiveCheck(state);
    if (!check) return;
    const totals = calcCheckTotals(check);
    const voucherAmt = Math.min(500000, totals.balanceDue);
    if (voucherAmt <= 0) return;
    check.payments.push({
      id: genId("pay"),
      method: "VOUCHER",
      label: "NSHvoucher",
      amount: voucherAmt,
      tip: 0,
      cardNumber: "",
    });
    saveState(state);
    showToast(`Applied NSHvoucher: ${formatMoney(voucherAmt, true)}`, "success");
    return;
  }
  if (action === "pay-card") {
    const check = getActiveCheck(state);
    if (!check) return;
    const totals = calcCheckTotals(check);
    const methodId = target.dataset.method;
    const methodObj = PAYMENT_CARD_METHODS.find((m) => m.id === methodId) || {
      id: methodId,
      label: methodId === "PAYOO" ? "Payoo" : methodId,
      needsCard: true,
    };

    if (!methodObj.needsCard) {
      // Direct QR payment
      if (totals.balanceDue <= 0) return;
      check.payments.push({
        id: genId("pay"),
        method: methodObj.id,
        label: methodObj.label,
        amount: totals.balanceDue,
        tip: 0,
        cardNumber: "QR-PAID",
      });
      saveState(state);
      showToast(`${methodObj.label} confirmed: ${formatMoney(totals.balanceDue, true)}. Press Close!`, "success");
      return;
    }

    state.cardKeypadMethod = methodObj;
    state.cardKeypadAmount = String(Math.round(totals.balanceDue));
    state.cardKeypadTip = "0";
    state.cardKeypadNumber = "";
    state.cardKeypadFocus = "card";
    state.screen = "cardKeypad";
    updateAndRender();
    return;
  }
  if (action === "card-focus") {
    state.cardKeypadFocus = target.dataset.field;
    updateAndRender(false);
    return;
  }
  if (action === "card-demo-num") {
    state.cardKeypadNumber = "545464546546546";
    updateAndRender(false);
    return;
  }
  if (action === "card-key") {
    const k = target.dataset.key;
    const field = state.cardKeypadFocus;
    const prop =
      field === "amount"
        ? "cardKeypadAmount"
        : field === "tip"
        ? "cardKeypadTip"
        : "cardKeypadNumber";
    if (k === "CLEAR") state[prop] = "";
    else if (state[prop].length < 16) state[prop] += k;
    updateAndRender(false);
    return;
  }
  if (action === "card-ok") {
    const check = getActiveCheck(state);
    const amt = Number(state.cardKeypadAmount || 0);
    if (!check || amt <= 0) {
      showToast("Please enter a valid payment amount.", "warn");
      return;
    }
    check.payments.push({
      id: genId("pay"),
      method: state.cardKeypadMethod?.id || "MASTER",
      label: state.cardKeypadMethod?.label || "MASTER",
      amount: amt,
      tip: Number(state.cardKeypadTip || 0),
      cardNumber: state.cardKeypadNumber || "545464546546546",
    });
    state.screen = "payment";
    saveState(state);
    showToast(`${state.cardKeypadMethod?.label || "Card"} payment added! Press Close in center.`, "success");
    return;
  }
  if (action === "pay-keypad-cancel") {
    state.screen = "payment";
    updateAndRender();
    return;
  }
  if (action === "apply-comp" || action === "apply-promo") {
    const check = getActiveCheck(state);
    if (!check) return;
    const list = action === "apply-comp" ? COMP_PROGRAMS : PROMO_PROGRAMS;
    const id = action === "apply-comp" ? target.dataset.compid : target.dataset.promoid;
    const prog = list.find((p) => p.id === id);
    if (!prog) return;

    const existsIdx = check.discounts.findIndex((d) => d.id === prog.id);
    if (existsIdx >= 0) {
      check.discounts.splice(existsIdx, 1);
      saveState(state);
      showToast(`Removed discount: ${prog.name}`, "info");
    } else {
      check.discounts = [{ id: prog.id, name: prog.name, rate: prog.rate }];
      saveState(state);
      showToast(`Applied ${prog.name} to check!`, "success");
    }
    return;
  }
  if (action === "pay-delete-last") {
    const check = getActiveCheck(state);
    if (!check) return;
    if (check.payments.length > 0) {
      const removed = check.payments.pop();
      saveState(state);
      showToast(`Removed payment: ${removed.label}`, "info");
    } else if (check.discounts.length > 0) {
      const removed = check.discounts.pop();
      saveState(state);
      showToast(`Removed discount: ${removed.name}`, "info");
    } else {
      showToast("No payments or discounts to delete.", "warn");
    }
    return;
  }
  if (action === "pay-adjust") {
    showToast("Adjust Payment: Delete and re-enter the desired payment amount.", "info");
    return;
  }
  if (action === "pay-equal") {
    const check = getActiveCheck(state);
    if (!check) return;
    const totals = calcCheckTotals(check);
    const tbl = getActiveTable(state);
    const parts = Math.max(2, tbl?.guests || 2);
    const perGuest = Math.round(totals.balanceDue / parts);
    showToast(`Equal Pay (${parts} guests): ${formatMoney(perGuest, true)} / guest`, "info");
    return;
  }
  if (action === "pay-promo-num") {
    state.paymentTab = "promo";
    updateAndRender();
    return;
  }
  if (action === "toggle-tax-exempt") {
    const check = getActiveCheck(state);
    if (!check) return;
    check.taxExempt = !check.taxExempt;
    saveState(state);
    showToast(check.taxExempt ? "Tax Exempt ENABLED (0% VAT)." : "Tax Exempt DISABLED (10% VAT).", "info");
    return;
  }
  if (action === "toggle-gratuity") {
    const check = getActiveCheck(state);
    if (!check) return;
    check.gratuityRate = check.gratuityRate > 0 ? 0 : 0.05;
    saveState(state);
    showToast(check.gratuityRate > 0 ? "Added 5% Service Gratuity." : "Removed Service Gratuity.", "info");
    return;
  }
  if (action === "close-check-final") {
    const tbl = getActiveTable(state);
    const check = getActiveCheck(state);
    if (!tbl || !check) return;

    const totals = calcCheckTotals(check);
    check.closed = true;

    // Record net cash revenue in active Cash Drawer
    const cashPaid = check.payments
      .filter((p) => p.method === "CASH")
      .reduce((s, p) => s + p.amount, 0);
    const netCash = Math.max(0, cashPaid - totals.change);
    if (netCash > 0) recordCashDrawerAmount(netCash);

    const remainingOpenIdx = tbl.checks.findIndex((c) => !c.closed);
    if (remainingOpenIdx >= 0) {
      tbl.activeCheckIdx = remainingOpenIdx;
      state.screen = "menu";
      saveState(state);
      showToast(
        `Check ${check.checkNumber} closed! Remaining open check: Check ${tbl.checks[remainingOpenIdx].checkNumber}.`,
        "success"
      );
    } else {
      const closedTableId = tbl.tableId;
      delete state.tables[closedTableId];
      state.activeTableId = null;
      state.screen = "floorplan";
      if (totals.change > 0) {
        state.changeDueAlert = { amount: totals.change, tableId: closedTableId };
      } else {
        showToast(`Table ${closedTableId} closed & paid in full!`, "success");
      }
      saveState(state);
      renderApp();
    }
    return;
  }

  // === APPENDIX 7: TRANSFER TABLE FLOW ===
  if (action === "start-transfer") {
    const tbl = getActiveTable(state);
    if (!tbl) return;
    state.transferDraft = {
      fromTableId: tbl.tableId,
      toEmployeeId: state.currentEmployee?.id || "100",
      toEmployeeName: state.currentEmployee?.name || "TESTING MANAGER",
      tabName: "",
      selectedXfer: false,
      newTableId: "",
    };
    state.selectEmpMode = "transfer";
    state.selectEmpSearch = "";
    state.selectEmpChosenId = state.currentEmployee?.id || "100";
    state.screen = "selectEmployee";
    updateAndRender();
    return;
  }
  if (action === "tab-key") {
    if (!state.transferDraft) return;
    const k = target.dataset.key;
    if (k === "CLEAR") state.transferDraft.tabName = "";
    else if (k === "BACK") state.transferDraft.tabName = state.transferDraft.tabName.slice(0, -1);
    else if (state.transferDraft.tabName.length < 14) state.transferDraft.tabName += k;
    updateAndRender(false);
    return;
  }
  if (action === "tab-ok") {
    if (!state.transferDraft) return;
    if (!state.transferDraft.tabName.trim()) {
      state.transferDraft.tabName = "11";
    }
    state.transferDraft.selectedXfer = false;
    state.screen = "transferXfers";
    updateAndRender();
    return;
  }
  if (action === "xfer-select-card") {
    if (!state.transferDraft) return;
    state.transferDraft.selectedXfer = true;
    updateAndRender(false);
    return;
  }
  if (action === "xfer-combine-target") {
    const destId = target.dataset.target;
    const draft = state.transferDraft;
    if (!draft || !destId) return;
    const fromTbl = state.tables[draft.fromTableId];
    const destTbl = state.tables[destId];
    if (fromTbl && destTbl) {
      fromTbl.checks.forEach((chk) => {
        chk.checkNumber = destTbl.checks.length + 1;
        destTbl.checks.push(chk);
      });
      destTbl.guests += fromTbl.guests;
      delete state.tables[draft.fromTableId];
      state.activeTableId = destId;
      state.transferDraft = null;
      state.screen = "menu";
      saveState(state);
      showToast(`Combined Table ${draft.fromTableId} into Table ${destId}!`, "success");
    }
    return;
  }
  if (action === "xfer-new-order") {
    if (!state.transferDraft) return;
    state.transferDraft.selectedXfer = true;
    state.transferDraft.newTableId = state.transferDraft.tabName.replace(/[^0-9]/g, "") || "11";
    state.screen = "transferTableNum";
    updateAndRender();
    return;
  }
  if (action === "tnum-key") {
    if (!state.transferDraft) return;
    const k = target.dataset.key;
    if (k === "CLEAR") state.transferDraft.newTableId = "";
    else if (state.transferDraft.newTableId.length < 4) state.transferDraft.newTableId += k;
    updateAndRender(false);
    return;
  }
  if (action === "tnum-ok") {
    if (!state.transferDraft) return;
    const newId = state.transferDraft.newTableId.trim();
    if (!newId) {
      showToast("Please enter destination table number (e.g. 11).", "warn");
      return;
    }
    const fromTbl = state.tables[state.transferDraft.fromTableId];
    state.guestCountTargetTable = newId;
    state.guestCountBuffer = String(fromTbl?.guests || 2);
    state.guestCountMode = "transferFinish";
    state.screen = "guestCount";
    updateAndRender();
    return;
  }
  if (action === "transfer-cancel") {
    state.transferDraft = null;
    state.screen = "menu";
    updateAndRender();
    return;
  }
}

function handleLoginKey(key) {
  state.loginError = "";
  if (key === "CLEAR") {
    state.loginBuffer = "";
    updateAndRender(false);
    return;
  }
  if (key === "OK") {
    const emp = EMPLOYEES.find((e) => e.id === state.loginBuffer);
    if (!emp) {
      state.loginError = "Invalid Employee ID! Try 100, 101, or 102";
      state.loginBuffer = "";
      updateAndRender(false);
      return;
    }
    state.currentEmployee = emp;
    state.loginBuffer = "";
    if (state.clockedInIds.includes(emp.id)) {
      state.screen = "floorplan";
    } else {
      state.screen = "clockin";
    }
    updateAndRender();
    return;
  }
  if (state.loginBuffer.length < 6) {
    state.loginBuffer += key;
    updateAndRender(false);
  }
}

function handleFloorTableClick(tableId) {
  const status = getTableStatus(state, tableId);

  if (state.floorMode === "combine") {
    if (status === "empty") {
      showToast("Combine Tables requires two occupied tables.", "warn");
      return;
    }
    if (!state.combineSourceTable) {
      state.combineSourceTable = tableId;
      updateAndRender(false);
      return;
    }
    if (state.combineSourceTable === tableId) {
      state.combineSourceTable = null;
      updateAndRender(false);
      return;
    }
    const src = state.tables[state.combineSourceTable];
    const dst = state.tables[tableId];
    if (src && dst) {
      src.checks.forEach((chk) => {
        chk.checkNumber = dst.checks.length + 1;
        dst.checks.push(chk);
      });
      dst.guests += src.guests;
      delete state.tables[state.combineSourceTable];
      const fromId = state.combineSourceTable;
      state.floorMode = null;
      state.combineSourceTable = null;
      saveState(state);
      showToast(`Combined Table ${fromId} into Table ${tableId}!`, "success");
    }
    return;
  }

  if (state.floorMode === "transferQuick") {
    if (status === "empty") {
      showToast("Please select an occupied (green) table to transfer.", "warn");
      return;
    }
    state.floorMode = null;
    state.activeTableId = tableId;
    handleAction("start-transfer", document.body);
    return;
  }

  if (state.floorMode === "detach") {
    state.floorMode = null;
    if (status === "empty") {
      showToast("Select an occupied table with checks to detach/split.", "warn");
      updateAndRender();
      return;
    }
    state.activeTableId = tableId;
    handleAction("open-split", document.body);
    return;
  }

  openTableForOrder(tableId);
}

// Global Click Delegation
document.addEventListener("click", (e) => {
  // Login keypad keys
  const loginKeyEl = e.target.closest(".pos-bg-login [data-key]");
  if (loginKeyEl) {
    handleLoginKey(loginKeyEl.dataset.key);
    return;
  }

  // Payment top tabs
  const payTabEl = e.target.closest("[data-paytab]");
  if (payTabEl) {
    state.paymentTab = payTabEl.dataset.paytab;
    updateAndRender();
    return;
  }

  // Floor plan tables
  const tableEl = e.target.closest("[data-table]");
  if (tableEl) {
    handleFloorTableClick(tableEl.dataset.table);
    return;
  }

  // Split item selection takes priority over drop-col bubbling
  const splitItemEl = e.target.closest("[data-action='split-toggle-item']");
  if (splitItemEl) {
    handleAction("split-toggle-item", splitItemEl);
    return;
  }

  // General data-action elements
  const actionEl = e.target.closest("[data-action]");
  if (actionEl) {
    handleAction(actionEl.dataset.action, actionEl);
  }
});

// Physical Keyboard Support for Numeric Entry & Enter/Escape
document.addEventListener("keydown", (e) => {
  if (state.receiptPreview && e.key === "Escape") {
    state.receiptPreview = null;
    updateAndRender();
    return;
  }
  if (state.screen === "login") {
    if (/^[0-9]$/.test(e.key)) handleLoginKey(e.key);
    else if (e.key === "Enter") handleLoginKey("OK");
    else if (e.key === "Backspace" || e.key === "Escape") handleLoginKey("CLEAR");
  } else if (state.screen === "guestCount") {
    if (/^[0-9]$/.test(e.key)) handleAction("guest-key", { dataset: { key: e.key } });
    else if (e.key === "Enter") handleAction("guest-ok", { dataset: {} });
    else if (e.key === "Backspace") handleAction("guest-key", { dataset: { key: "CLEAR" } });
  } else if (state.screen === "cashKeypad") {
    if (/^[0-9]$/.test(e.key)) handleAction("cash-key", { dataset: { key: e.key } });
    else if (e.key === "Enter") handleAction("pay-ok", { dataset: {} });
    else if (e.key === "Backspace") handleAction("cash-key", { dataset: { key: "CLEAR" } });
  }
});

// Live Clock Refresh every 30s on Login / Clockin / Floorplan screens
setInterval(() => {
  if (["login", "clockin", "floorplan"].includes(state.screen)) {
    renderApp();
  }
}, 30000);

// Initial render
renderApp();
