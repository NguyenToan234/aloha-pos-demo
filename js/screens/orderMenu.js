// Screens: Guest Count (App 3.1), Order Menu Screen (App 3.2-3.3, 4, 8.1-8.4), Modifiers (App 3.3), Split Checks (App 8.5)

import {
  MENU_CATEGORIES,
  MENU_ITEMS,
  MODIFIER_GROUPS,
} from "../data.js";
import {
  formatMoney,
  getActiveCheck,
  getActiveTable,
} from "../state.js";

// 3.1b Enter Guest Count Screen (also reused at end of Transfer Table)
export function renderGuestCountScreen(state) {
  const tableId = state.guestCountTargetTable || state.activeTableId || "12";
  const countVal = state.guestCountBuffer || "";

  return `
    <div class="pos-screen pos-bg-wave guest-count-screen">
      <div class="wave-screen-title">Enter Guest Count</div>

      <div class="guest-count-body">
        <div class="guest-white-panel"></div>

        <div class="guest-right-panel">
          <div class="guest-info-line">Table: ${tableId}</div>
          <div class="guest-info-line"># Guests : ${countVal}◄</div>

          <div class="aloha-numpad guest-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-action="guest-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-action="guest-key" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-action="guest-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-action="guest-ok">OK</button>
          </div>

          <button class="wave-cancel-btn" data-action="guest-cancel">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

// Helper: Check Items Window (left column of Menu Screen)
function renderCheckWindow(table, check, selectedItemUid) {
  const itemsHtml =
    check.items.length === 0
      ? `<div class="check-empty-msg">No items ordered yet.<br>Select items from the menu →</div>`
      : check.items
          .map((it) => {
            const isSelected = it.uid === selectedItemUid;
            const sentCls = it.sent ? "item-sent" : "item-unsent";
            const dividerCls = it.itemId === "course_div" || it.isDivider ? "item-course-divider" : "";
            const modsHtml = (it.modifiers || [])
              .map((m) => `<div class="chk-item-mod">${m}</div>`)
              .join("");

            return `
              <div class="chk-item-block ${sentCls} ${dividerCls} ${isSelected ? "item-selected" : ""}" data-action="select-item" data-uid="${it.uid}">
                <div class="chk-item-row">
                  <span class="chk-item-name">${it.name}</span>
                  <span class="chk-item-price">${formatMoney(it.price)}</span>
                </div>
                ${modsHtml}
              </div>
            `;
          })
          .join("");

  const tabsHtml = table.checks
    .map((c, idx) => {
      const isActive = idx === table.activeCheckIdx;
      const closedTag = c.closed ? " ✓" : "";
      return `
        <button class="check-tab-btn ${isActive ? "active" : ""} ${c.closed ? "closed" : ""}" data-action="switch-check" data-idx="${idx}">
          ${c.checkNumber}${closedTag}
        </button>
      `;
    })
    .join("");

  return `
    <div class="menu-check-col">
      <div class="check-window">
        <div class="check-window-header">
          <span class="chk-hdr-title">Table ${table.tableId}/Check ${check.checkNumber}</span>
          <span class="chk-hdr-guests">${table.guests}</span>
        </div>
        <div class="check-window-scroll">
          ${itemsHtml}
        </div>
        <div class="check-tabs-bar">
          ${tabsHtml}
        </div>
      </div>
    </div>
  `;
}

// 3.2 - 3.3 & 4 & 8.1-8.4 Main Order Menu Screen
export function renderMenuScreen(state) {
  const table = getActiveTable(state);
  const check = getActiveCheck(state);
  if (!table || !check) return "";

  const visibleCats = MENU_CATEGORIES.filter((c) => c.page === state.menuCategoryPage);
  const items = MENU_ITEMS[state.activeCategory] || [];

  // Count how many of each menu itemId are currently on this check
  const countMap = {};
  check.items.forEach((it) => {
    countMap[it.itemId] = (countMap[it.itemId] || 0) + 1;
  });

  const catButtonsHtml = visibleCats
    .map(
      (cat) => `
      <button
        class="submenu-cat-btn ${state.activeCategory === cat.id ? "active" : ""}"
        data-action="select-cat"
        data-cat="${cat.id}"
      >
        ${cat.label}
      </button>
    `
    )
    .join("");

  const itemButtonsHtml = items
    .map((item) => {
      const cnt = countMap[item.id] || 0;
      const isRecentlyOrdered = check.items.length > 0 && check.items[check.items.length - 1].itemId === item.id;
      const isDivider = item.isDivider || item.id === "course_div";
      return `
        <button
          class="menu-item-btn ${isRecentlyOrdered ? "just-ordered" : ""} ${isDivider ? "menu-divider-btn" : ""}"
          data-action="add-menu-item"
          data-itemid="${item.id}"
        >
          ${cnt > 0 ? `<span class="item-count-badge">${cnt}</span>` : ""}
          <span class="menu-item-name">${item.name}</span>
          <span class="menu-item-price-tag">${item.subLabel ? item.subLabel : item.price > 0 ? (item.price / 1000).toFixed(0) + "k" : "0"}</span>
        </button>
      `;
    })
    .join("");

  const courseDivCount = countMap["course_div"] || 0;

  const quantityModal = state.showQuantityModal
    ? `
      <div class="pos-modal-backdrop">
        <div class="qty-modal-box">
          <div class="qty-modal-left">
            <div class="qty-modal-title">Enter Quantity</div>
            <div class="qty-modal-value">${state.quantityBuffer || ""}◄</div>
            <button class="wave-cancel-btn qty-cancel" data-action="qty-cancel">Cancel</button>
          </div>
          <div class="aloha-numpad qty-numpad">
            ${["1", "2", "3", "4", "5", "6", "7", "8", "9"]
              .map((k) => `<button class="numpad-key" data-action="qty-key" data-key="${k}">${k}</button>`)
              .join("")}
            <button class="numpad-key numpad-clear" data-action="qty-key" data-key="CLEAR">Clear</button>
            <button class="numpad-key" data-action="qty-key" data-key="0">0</button>
            <button class="numpad-key numpad-ok" data-action="qty-ok">OK</button>
          </div>
        </div>
      </div>
    `
    : "";

  return `
    <div class="pos-screen pos-bg-wave menu-screen">
      <div class="menu-top-bar">
        <div class="menu-top-left">
          <button class="aloha-table-icon-btn" data-action="back-floor" title="Back to Floor Plan">
            <span class="table-glyph">┬</span>
          </button>
          <button class="aloha-top-btn" data-action="delete-all">Delete All</button>
          <button class="aloha-top-btn" data-action="open-split">Split</button>
          <button class="aloha-top-btn" data-action="edit-guests"># Guests</button>
        </div>

        <button class="aloha-done-pill menu-done-btn" data-action="back-floor">Done</button>

        <div class="menu-top-right">
          <button class="aloha-order-mode-btn" data-action="send-order" data-mode="SEND ORDER">SEND ORDER</button>
          <button class="aloha-order-mode-btn" data-action="send-order" data-mode="TAKE OUT">TAKE OUT</button>
          <button class="aloha-order-mode-btn" data-action="send-order" data-mode="DELIVERY">DELIVERY</button>
          <button class="aloha-order-mode-btn" data-action="send-order" data-mode="GRAB">GRAB</button>
        </div>
      </div>

      <div class="menu-main-area">
        ${renderCheckWindow(table, check, state.selectedItemUid)}

        <div class="menu-submenu-col">
          ${
            state.menuCategoryPage > 0
              ? `<button class="cat-nav-btn" data-action="cat-page" data-page="0">▲</button>`
              : ""
          }
          <div class="submenu-list">
            ${catButtonsHtml}
          </div>
          <button class="cat-nav-btn" data-action="cat-page" data-page="${state.menuCategoryPage === 0 ? 1 : 0}">
            ${state.menuCategoryPage === 0 ? "▼" : "▲"}
          </button>
        </div>

        <div class="menu-items-col">
          <div class="menu-items-grid">
            ${itemButtonsHtml}
          </div>
          <div class="menu-items-footer-row">
            <div class="menu-brand-watermark">S&amp;W DINING Menu</div>
            <button
              class="menu-item-btn menu-divider-btn menu-pinned-divider"
              data-action="add-menu-item"
              data-itemid="course_div"
              title="Chia Course (Fine Dining Course Divider)"
            >
              ${courseDivCount > 0 ? `<span class="item-count-badge">${courseDivCount}</span>` : ""}
              <span class="menu-item-name">----------------</span>
              <span class="menu-item-price-tag">CHIA COURSE</span>
            </button>
          </div>
        </div>
      </div>

      <div class="menu-bottom-bar">
        <div class="menu-bottom-left-btns">
          <button class="aloha-fn-btn" data-action="open-payment">Close</button>
          <button class="aloha-fn-btn" data-action="add-check">Add</button>
          <button class="aloha-fn-btn" data-action="start-transfer">Transfer</button>
        </div>
        <div class="menu-bottom-right-btns">
          <button class="aloha-fn-btn" data-action="get-check">Get Check</button>
          <button class="aloha-fn-btn" data-action="show-recipe">Recipe</button>
          <button class="aloha-fn-btn" data-action="open-qty">Quantity</button>
          <button class="aloha-fn-btn" data-action="repeat-item">Repeat</button>
          <button class="aloha-fn-btn" data-action="open-modify">Modify</button>
          <button class="aloha-fn-btn" data-action="delete-item">Delete</button>
          <button class="aloha-fn-btn" data-action="reprint-check">Reprint Check</button>
        </div>
      </div>

      ${quantityModal}
    </div>
  `;
}

// 3.3 Item Modifiers Screen
export function renderModifiersScreen(state) {
  const table = getActiveTable(state);
  const check = getActiveCheck(state);
  if (!table || !check) return "";

  const item = check.items.find((i) => i.uid === state.modifyingItemUid);
  if (!item) return "";

  const groups = [MODIFIER_GROUPS.SEAT_MOD, MODIFIER_GROUPS.TEMP_MOD, MODIFIER_GROUPS.FOOD_MOD];
  const currentGroup = MODIFIER_GROUPS[state.activeModGroup] || MODIFIER_GROUPS.SEAT_MOD;

  return `
    <div class="pos-screen pos-bg-wave modifiers-screen">
      <div class="mod-top-title">Modify ${item.name}</div>

      <div class="mod-main-area">
        <div class="mod-left-col">
          <div class="check-window mod-check-window">
            <div class="check-window-header">
              <span class="chk-hdr-title">Table ${table.tableId}/Check ${check.checkNumber}</span>
              <span class="chk-hdr-guests">${table.guests}</span>
            </div>
            <div class="check-window-scroll mod-item-preview">
              <div class="chk-item-block item-sent">
                <div class="chk-item-row">
                  <span class="chk-item-name">${item.name}</span>
                  <span class="chk-item-price">${formatMoney(item.price)}</span>
                </div>
                ${(item.modifiers || [])
                  .map(
                    (m, idx) =>
                      `<div class="chk-item-mod mod-removable" data-action="remove-mod" data-modidx="${idx}">
                        <span>${m}</span>
                        <span class="mod-x">×</span>
                      </div>`
                  )
                  .join("")}
              </div>
            </div>
          </div>

          <div class="mod-left-btns">
            <button class="aloha-fn-btn" data-action="mod-group" data-group="FOOD_MOD">Modify</button>
            <button class="aloha-fn-btn" data-action="mod-delete-last">Delete</button>
            <button class="aloha-fn-btn" data-action="mod-special">Special</button>
          </div>
        </div>

        <div class="mod-groups-col">
          ${groups
            .map(
              (g) => `
              <button
                class="mod-group-btn ${state.activeModGroup === g.id ? "active" : ""}"
                data-action="mod-group"
                data-group="${g.id}"
              >
                ${g.label}
              </button>
            `
            )
            .join("")}
        </div>

        <div class="mod-options-col">
          <div class="mod-optional-title">Choose Optional Modifiers</div>
          <div class="mod-prefix-row">
            <button class="mod-prefix-btn" data-action="toggle-mod" data-mod="ADD">ADD</button>
            <button class="mod-prefix-btn" data-action="toggle-mod" data-mod="EXTRA">Extra</button>
          </div>

          <div class="mod-options-grid">
            ${currentGroup.options
              .map((opt) => {
                const isSelected = (item.modifiers || []).includes(opt);
                return `
                  <button
                    class="mod-option-btn ${isSelected ? "selected" : ""}"
                    data-action="toggle-mod"
                    data-mod="${opt}"
                  >
                    ${opt}
                  </button>
                `;
              })
              .join("")}
          </div>

          <div class="mod-clear-row">
            <button class="mod-clear-btn" data-action="mod-clear-all">Clear</button>
          </div>
        </div>
      </div>

      <div class="mod-bottom-bar">
        <button class="mod-ok-btn" data-action="mod-ok">
          <span class="icon-check">✔</span> OK
        </button>
        <button class="mod-cancel-btn" data-action="mod-cancel">
          <span class="icon-cross">✖</span> Cancel
        </button>
      </div>
    </div>
  `;
}

// 8.5 Split Checks Screen
export function renderSplitChecksScreen(state) {
  const draft = state.splitDraft;
  if (!draft) return "";

  const colsHtml = draft.checks
    .map((chk, colIdx) => {
      const itemsHtml = chk.items
        .map((it) => {
          const isSelected = draft.selectedUids.includes(it.uid);
          const movedCls = it.movedInSplit ? "split-item-moved" : "";
          const modsHtml = (it.modifiers || [])
            .map((m) => `<div class="chk-item-mod">${m}</div>`)
            .join("");
          return `
            <div
              class="split-item-block ${isSelected ? "split-selected" : ""} ${movedCls}"
              data-action="split-toggle-item"
              data-uid="${it.uid}"
              data-col="${colIdx}"
            >
              <div class="chk-item-row">
                <span class="chk-item-name">${it.name}</span>
                <span class="chk-item-price">${formatMoney(it.price)}</span>
              </div>
              ${modsHtml}
            </div>
          `;
        })
        .join("");

      return `
        <div class="split-check-col" data-action="split-drop-col" data-col="${colIdx}">
          <div class="split-col-header">
            <span>Table ${draft.tableId}/Check ${chk.checkNumber}</span>
            <span>${draft.guests}</span>
          </div>
          <div class="split-col-body">
            ${
              chk.items.length === 0
                ? `<div class="split-col-empty">Tap selected items, then tap here to move</div>`
                : itemsHtml
            }
          </div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="pos-screen pos-bg-wave split-checks-screen">
      <div class="split-top-bar">
        <div></div>
        <div class="wave-screen-title split-title">Split Checks</div>
        <button class="split-items-btn" data-action="split-by-seat" title="Quick auto-split by SEAT">Split<br>by Seat</button>
      </div>

      <div class="split-columns-wrap">
        ${colsHtml}
      </div>

      <div class="split-bottom-bar">
        <button class="aloha-fn-btn split-action-btn" data-action="split-combine">Combine</button>
        <button class="aloha-fn-btn split-action-btn" data-action="split-add">Add</button>
        <button class="mod-ok-btn split-ok-btn" data-action="split-ok">
          <span class="icon-check">✔</span> OK
        </button>
        <button class="mod-cancel-btn split-cancel-btn" data-action="split-cancel">
          <span class="icon-cross">✖</span> Cancel
        </button>
      </div>
    </div>
  `;
}
