// Aloha POS Demo - Core State Management & Business Logic

import {
  EMPLOYEES,
  STORE_INFO,
  MENU_ITEMS,
} from "./data.js";

const STORAGE_KEY = "aloha_pos_demo_state_v1";

let nextUid = 1000;
export function genId(prefix = "id") {
  nextUid += 1;
  return `${prefix}_${Date.now().toString(36)}_${nextUid}`;
}

export function formatMoney(amount, withCurrency = false) {
  const num = Math.round(Number(amount || 0) * 100) / 100;
  const formatted = num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return withCurrency ? `VND${formatted}` : formatted;
}

export function formatMoneyCompact(amount) {
  return Math.round(Number(amount || 0)).toLocaleString("en-US");
}

export function createInitialState() {
  return {
    screen: "login", // login | clockin | floorplan | specialFunctions | financial | cashDrawers | selectEmployee | guestCount | menu | modifiers | payment | cashKeypad | cardKeypad | transferTab | transferXfers | transferTableNum | splitChecks
    area: "GF_DINING", // GF_DINING | TAKE_OUT
    currentEmployee: null, // employee object
    clockedInIds: [], // employee IDs who have clocked in this shift
    loginBuffer: "",
    loginError: "",

    // Cash Drawers
    cashDrawers: {
      1: { name: "Cash_1 Drawer 1", employee: null, total: 0, isOpen: false },
      2: { name: "Cash_1 Drawer 2", employee: null, total: 0, isOpen: false },
    },
    activeDrawerAssign: null, // 1 or 2

    // Select Employee reusable context ("drawer" | "transfer")
    selectEmpMode: null,
    selectEmpSearch: "",
    selectEmpChosenId: "100",

    // Tables map: tableId -> { tableId, guests, serverId, serverName, orderType, checks: [Check], activeCheckIdx }
    tables: {},
    activeTableId: null,

    // Guest Count modal/screen context
    guestCountTargetTable: null,
    guestCountBuffer: "",
    guestCountMode: "open", // "open" | "edit" | "transferFinish"

    // Menu screen UI state
    menuCategoryPage: 0,
    activeCategory: "STARTERS",
    selectedItemUid: null,
    showQuantityModal: false,
    quantityBuffer: "",

    // Modifiers screen UI state
    modifyingItemUid: null,
    activeModGroup: "SEAT_MOD",
    modSnapshot: null, // backup for Cancel

    // Payment screen UI state
    paymentTab: "payment", // "payment" | "promo" | "comp"
    cashKeypadBuffer: "",
    cardKeypadMethod: null,
    cardKeypadAmount: "",
    cardKeypadTip: "0",
    cardKeypadNumber: "",
    cardKeypadFocus: "card", // "amount" | "tip" | "card"

    // Floorplan red Change Due alert
    changeDueAlert: null, // { amount, tableId }

    // Floorplan Combine / Detach mode
    floorMode: null, // null | "combine" | "detach" | "transferQuick"
    combineSourceTable: null,

    // Transfer flow state (Appendix 7)
    transferDraft: null, // { fromTableId, checkIdx, toEmployeeId, toEmployeeName, tabName, selectedXfer: boolean, newTableId: string }

    // Split Checks state (Appendix 8.5)
    splitDraft: null, // { tableId, checks: [{ checkNumber, items: [...] }], selectedUids: [...] }

    // Demo & Training Bar state
    activeScenarioId: null,
    guidedMode: true,
    demoBarCollapsed: false,
    receiptPreview: null, // { type: 'KITCHEN' | 'BILL' | 'CLOSED', title, lines, meta }
    toast: null, // { text, type }
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    return { ...createInitialState(), ...parsed, toast: null };
  } catch {
    return createInitialState();
  }
}

export function saveState(state) {
  try {
    const toSave = { ...state, toast: null };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore quota errors
  }
}

export function createEmptyCheck(checkNumber = 1) {
  return {
    id: genId("chk"),
    checkNumber,
    items: [], // { uid, itemId, name, price, station, sent: bool, modifiers: string[], movedInSplit?: bool }
    discounts: [], // { id, name, rate, amount }
    payments: [], // { id, method, label, amount, tip, cardNumber }
    taxExempt: false,
    gratuityRate: 0,
    printed: false,
    closed: false,
    orderType: "DINE IN",
  };
}

export function getActiveTable(state) {
  if (!state.activeTableId) return null;
  return state.tables[state.activeTableId] || null;
}

export function getActiveCheck(state) {
  const tbl = getActiveTable(state);
  if (!tbl || !tbl.checks.length) return null;
  const idx = Math.min(tbl.activeCheckIdx || 0, tbl.checks.length - 1);
  return tbl.checks[idx];
}

export function calcCheckTotals(check) {
  if (!check) {
    return {
      itemCount: 0,
      grossSubtotal: 0,
      discountTotal: 0,
      subtotal: 0,
      tax: 0,
      gratuity: 0,
      total: 0,
      paidTotal: 0,
      balanceDue: 0,
      change: 0,
    };
  }
  const itemCount = check.items.length;
  const grossSubtotal = check.items.reduce((sum, it) => sum + Number(it.price || 0), 0);

  let discountTotal = 0;
  const computedDiscounts = (check.discounts || []).map((d) => {
    const amt = Math.round(grossSubtotal * d.rate);
    discountTotal += amt;
    return { ...d, amount: amt };
  });
  if (discountTotal > grossSubtotal) discountTotal = grossSubtotal;

  const subtotal = Math.max(0, grossSubtotal - discountTotal);
  const tax = check.taxExempt ? 0 : Math.round(subtotal * STORE_INFO.taxRate);
  const gratuity = Math.round(subtotal * (check.gratuityRate || 0));
  const total = subtotal + tax + gratuity;

  const paidTotal = (check.payments || []).reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balanceDue = Math.max(0, total - paidTotal);
  const change = Math.max(0, paidTotal - total);

  return {
    itemCount,
    grossSubtotal,
    computedDiscounts,
    discountTotal,
    subtotal,
    tax,
    gratuity,
    total,
    paidTotal,
    balanceDue,
    change,
  };
}

export function getTableStatus(state, tableId) {
  const tbl = state.tables[tableId];
  if (!tbl) return "empty";
  const openChecks = tbl.checks.filter((c) => !c.closed);
  if (openChecks.length === 0) return "empty";
  const anyPrinted = openChecks.some((c) => c.printed);
  if (anyPrinted) return "printed";
  const anyItems = openChecks.some((c) => c.items.length > 0);
  return anyItems ? "occupied" : "occupied";
}

export function hasUnsentItems(check) {
  if (!check) return false;
  return check.items.some((it) => !it.sent);
}

// Helper to create rich sample Table 12 matching the PDF manual (Vietnamese ASCII names)
function buildSampleTable12(sent = true) {
  const check1 = createEmptyCheck(1);
  const sampleItems = [
    { itemId: "st7", name: "TOM CHIEN CAY", price: 195000, station: "KITCHEN", modifiers: ["SEAT 1"] },
    { itemId: "st6", name: "GAN NGONG AP CHAO", price: 320000, station: "KITCHEN", modifiers: ["SEAT 2"] },
    { itemId: "st4", name: "BO SONG TARTARE", price: 220000, station: "KITCHEN", modifiers: ["SEAT 3"] },
    { itemId: "course_div", name: "----------------", price: 0, station: "KITCHEN", isDivider: true, modifiers: [] },
    { itemId: "ss3", name: "SUP HANH TAY", price: 135000, station: "KITCHEN", modifiers: ["SEAT 1"] },
    { itemId: "ss5", name: "SALAD CAESAR", price: 160000, station: "KITCHEN", modifiers: ["SEAT 2"] },
    { itemId: "ss8", name: "SALAD WOLENSKY", price: 180000, station: "KITCHEN", modifiers: ["SEAT 3"] },
    { itemId: "course_div", name: "----------------", price: 0, station: "KITCHEN", isDivider: true, modifiers: [] },
    { itemId: "fc1", name: "TOM HUM & CA TUYET", price: 680000, station: "KITCHEN", modifiers: ["M. WELL", "SEAT 1"] },
    { itemId: "da1", name: "BO TOMAHAWK", price: 1850000, station: "KITCHEN", modifiers: ["WELL DONE", "SEAT 2"] },
    { itemId: "sk1", name: "THAN NOI ROSSINI", price: 980000, station: "KITCHEN", modifiers: ["WELL DONE", "SEAT 3"] },
    { itemId: "course_div", name: "----------------", price: 0, station: "KITCHEN", isDivider: true, modifiers: [] },
  ];
  check1.items = sampleItems.map((it) => ({
    uid: genId("itm"),
    ...it,
    sent,
  }));

  return {
    tableId: "12",
    guests: 3,
    serverId: "100",
    serverName: "TESTING MANAGER",
    checks: [check1],
    activeCheckIdx: 0,
  };
}

function buildSampleTable26() {
  const check1 = createEmptyCheck(1);
  check1.items = [
    { uid: genId("itm"), itemId: "st3", name: "PHOMAI BURRATA", price: 165000, station: "KITCHEN", sent: true, modifiers: ["SEAT 1"] },
    { uid: genId("itm"), itemId: "wn1", name: "VANG DO PHAP (LY)", price: 260000, station: "BAR", sent: true, modifiers: ["SEAT 1"] },
  ];
  return {
    tableId: "26",
    guests: 2,
    serverId: "100",
    serverName: "TESTING MANAGER",
    checks: [check1],
    activeCheckIdx: 0,
  };
}

export function loadScenarioIntoState(scenarioId) {
  const st = createInitialState();
  const mgr = EMPLOYEES[0];
  st.activeScenarioId = scenarioId;
  st.guidedMode = true;

  if (scenarioId === "app1") {
    // Login & Clock-in fresh
    st.screen = "login";
    return st;
  }

  // All other scenarios start logged in & clocked in
  st.currentEmployee = mgr;
  st.clockedInIds = ["100"];
  st.cashDrawers[1].employee = mgr;

  if (scenarioId === "app2") {
    st.cashDrawers[1].employee = null;
    st.screen = "floorplan";
    return st;
  }

  if (scenarioId === "app3") {
    st.tables["26"] = buildSampleTable26();
    st.screen = "floorplan";
    return st;
  }

  if (scenarioId === "app4") {
    st.tables["12"] = buildSampleTable12(false); // Unsent items (blue)
    st.tables["26"] = buildSampleTable26();
    st.activeTableId = "12";
    st.activeCategory = "DESSERTS";
    st.menuCategoryPage = 1;
    st.screen = "menu";
    return st;
  }

  if (scenarioId === "app5" || scenarioId === "app6") {
    st.tables["12"] = buildSampleTable12(true); // Sent items (black)
    st.tables["26"] = buildSampleTable26();
    st.activeTableId = "12";
    st.activeCategory = "DESSERTS";
    st.menuCategoryPage = 1;
    st.screen = "menu";
    return st;
  }

  if (scenarioId === "app7") {
    st.tables["12"] = buildSampleTable12(true);
    st.tables["205"] = { ...buildSampleTable26(), tableId: "205" };
    st.tables["21"] = { ...buildSampleTable26(), tableId: "21" };
    st.activeTableId = "12";
    st.activeCategory = "DESSERTS";
    st.menuCategoryPage = 1;
    st.screen = "menu";
    return st;
  }

  if (scenarioId === "app8") {
    st.tables["12"] = buildSampleTable12(true);
    // Add one unsent item so user can also test Repeat / Quantity / Delete immediately
    st.tables["12"].checks[0].items.push({
      uid: genId("itm"),
      itemId: "ss2",
      name: "SUP TOM HUM",
      price: 190000,
      station: "KITCHEN",
      sent: false,
      modifiers: ["SEAT 1"],
    });
    st.activeTableId = "12";
    st.activeCategory = "SOUP_SALAD";
    st.menuCategoryPage = 0;
    st.screen = "menu";
    return st;
  }

  return st;
}

export function findMenuItemById(itemId) {
  for (const list of Object.values(MENU_ITEMS)) {
    const found = list.find((it) => it.id === itemId);
    if (found) return found;
  }
  return null;
}
