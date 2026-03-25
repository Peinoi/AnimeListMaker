// ===== app.js — 앱 진입점 =====
import { AppState, DEFAULT_SETTINGS } from "./state.js";
import { applySettings, renderGrid, createItemEl } from "./render.js";
import { initSettings } from "./settings.js";
import { initDragOnGrid, initDragOnItem } from "./drag.js";
import { saveAsImage, showToast } from "./export.js";

// drag 모듈 전역 노출 (render.js에서 사용)
import * as dragModule from "./drag.js";
window._dragModule = dragModule;

function init() {
  AppState.load();
  renderGrid();
  initDragOnGrid();
  applySettings();
  initSettings();

  // ===== + 버튼: 아이템 추가 =====
  document.getElementById("btn-add-item").addEventListener("click", () => {
    AppState.addItem();
    const item = AppState.items[AppState.items.length - 1];
    const el = createItemEl(item);
    document.getElementById("anime-grid").appendChild(el);
    initDragOnItem(el);
    applySettings();
    AppState.save();
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  // ===== - 버튼: 마지막 아이템 삭제 =====
  document.getElementById("btn-remove-item").addEventListener("click", () => {
    if (AppState.items.length === 0) return;

    const last = AppState.items[AppState.items.length - 1];
    const hasContent = AppState.hasContent(last);

    if (!hasContent) {
      // 내용 없으면 바로 삭제
      doRemoveLast(last);
    } else {
      // 내용 있으면 토스트로 확인
      showToast(
        `"${last.title}" 아이템을 삭제할까요?`,
        "danger",
        () => doRemoveLast(last),
        null
      );
    }
  });

  function doRemoveLast(item) {
    const grid = document.getElementById("anime-grid");
    const el = grid.querySelector(`[data-id="${item.id}"]`);
    AppState.removeItem(item.id);
    if (el) {
      el.style.transition = "opacity 0.2s";
      el.style.opacity = "0";
      setTimeout(() => el.remove(), 200);
    }
    applySettings();
    AppState.save();
  }

  // ===== 이미지 저장 =====
  document.getElementById("btn-save-img").addEventListener("click", saveAsImage);
}

document.addEventListener("DOMContentLoaded", init);
