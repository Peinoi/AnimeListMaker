// ===== render.js — 그리드/아이템 렌더링 & CSS 변수 적용 =====
import { AppState } from "./state.js";

const SOURCE_LABELS = { manga: "만화", lnovel: "라노벨", original: "오리지널" };
const SOURCE_CLASSES = {
  manga: "badge-manga",
  lnovel: "badge-lnovel",
  original: "badge-original",
};
const DAY_OPTIONS = ["월", "화", "수", "목", "금", "토", "일"];

export function applySettings() {
  const s = AppState.settings;
  const root = document.documentElement;
  root.style.setProperty("--item-img-width", s.imgWidth + "px");
  root.style.setProperty("--item-img-height", s.imgHeight + "px");
  root.style.setProperty("--item-gap", s.itemGap + "px");
  root.style.setProperty("--cols", s.cols);
  root.style.setProperty("--main-header-bg", s.mainHeaderBg);
  root.style.setProperty("--main-header-text", s.mainHeaderText);
  root.style.setProperty("--main-header-font-size", s.mainHeaderFontSize + "px");
  root.style.setProperty("--main-header-font-weight", s.mainHeaderFontWeight);
  root.style.setProperty("--main-bg", s.mainBg);
  root.style.setProperty("--main-text", s.mainText);
  root.style.setProperty("--main-font-size", s.mainFontSize + "px");
  root.style.setProperty("--main-font-weight", s.mainFontWeight);
  root.style.setProperty("--footer-bg", s.footerBg);
  root.style.setProperty("--footer-text", s.footerText);
  root.style.setProperty("--footer-font-size", s.footerFontSize + "px");

  const titleEl = document.getElementById("list-title");
  if (titleEl)
    titleEl.textContent = `${s.listYear}년 ${s.listQuarter}분기 ${s.listTitle}`;

  const footerEl = document.getElementById("main-footer");
  if (footerEl) footerEl.textContent = s.footerContent;

  const countEl = document.getElementById("item-count-display");
  if (countEl) countEl.textContent = `아이템 ${AppState.items.length}개`;
}

export function renderGrid() {
  const grid = document.getElementById("anime-grid");
  grid.innerHTML = "";
  AppState.items.forEach((item) => {
    grid.appendChild(createItemEl(item));
  });
  applySettings();
}

export function createItemEl(item) {
  const el = document.createElement("div");
  el.className = "anime-item";
  el.dataset.id = item.id;
  el.draggable = true;

  const imgSrc = item.imgData || item.imgUrl || "";

  el.innerHTML = `
    <div class="item-img-wrap">
      ${imgSrc
        ? `<img src="${escHtml(imgSrc)}" alt="${escHtml(item.title)}" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
        : ""}
      <div class="item-img-placeholder" style="${imgSrc ? "display:none" : ""}" data-action="img-click">
        <span class="icon">📁</span>
        <span>이미지 추가</span>
      </div>
      <input type="file" class="item-img-file-input" accept="image/*" data-action="img-file">
    </div>
    <div class="item-info">
      <div class="item-title">${escHtml(item.title || "제목 없음")}</div>
      <div class="item-meta">
        ${item.airDate ? `<div class="item-meta-row"><span class="meta-label">📅</span><span>${escHtml(item.airDate)}</span></div>` : ""}
        ${item.day || item.time ? `<div class="item-meta-row"><span class="meta-label">🕐</span><span>${[item.day ? item.day + "요일" : "", item.time].filter(Boolean).join(" ")}</span></div>` : ""}
        <div class="item-meta-row"><span class="item-source-badge ${SOURCE_CLASSES[item.source] || "badge-manga"}">${SOURCE_LABELS[item.source] || ""}</span></div>
      </div>
    </div>
    <div class="item-controls">
      <button class="item-btn" data-action="edit" title="편집">✏️</button>
      <button class="item-btn del" data-action="delete" title="삭제">✕</button>
    </div>
  `;

  // 이미지 클릭 → 파일 선택
  el.querySelector('[data-action="img-click"]').addEventListener("click", (e) => {
    e.stopPropagation();
    el.querySelector('[data-action="img-file"]').click();
  });

  // 이미지가 이미 있을 때도 클릭하면 교체 가능
  const existingImg = el.querySelector("img");
  if (existingImg) {
    existingImg.style.cursor = "pointer";
    existingImg.addEventListener("click", (e) => {
      e.stopPropagation();
      el.querySelector('[data-action="img-file"]').click();
    });
  }

  // 파일 input 변경
  el.querySelector('[data-action="img-file"]').addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      AppState.updateItem(item.id, { imgData: dataUrl, imgUrl: "" });
      AppState.save();
      const updatedItem = AppState.items.find((i) => i.id === item.id);
      refreshItem(el, updatedItem);
    };
    reader.readAsDataURL(file);
  });

  // 편집
  el.querySelector('[data-action="edit"]').addEventListener("click", (e) => {
    e.stopPropagation();
    openEditModal(item.id);
  });

  // 삭제
  el.querySelector('[data-action="delete"]').addEventListener("click", (e) => {
    e.stopPropagation();
    AppState.removeItem(item.id);
    el.remove();
    applySettings();
    AppState.save();
  });

  return el;
}

function refreshItem(el, item) {
  const newEl = createItemEl(item);
  el.replaceWith(newEl);
  if (window._dragModule) window._dragModule.initDragOnItem(newEl);
}

// ===== 편집 모달 =====
export function openEditModal(itemId) {
  const item = AppState.items.find((i) => i.id === itemId);
  if (!item) return;

  const overlay = document.getElementById("item-edit-overlay");
  overlay.style.display = "flex";
  overlay.innerHTML = `
    <div class="item-edit-modal">
      <h6>✏️ 아이템 편집</h6>
      <div class="edit-field">
        <label>제목</label>
        <input type="text" id="ef-title" value="${escHtml(item.title)}">
      </div>
      <div class="edit-field">
        <label>방영일 <span style="color:#64748b;font-size:10px;">(예: 2026.04.06)</span></label>
        <input type="text" id="ef-airDate" value="${escHtml(item.airDate)}" placeholder="2026.04.06">
      </div>
      <div class="edit-field edit-row-2">
        <div>
          <label>요일</label>
          <select id="ef-day">
            <option value="">-</option>
            ${DAY_OPTIONS.map((d) => `<option value="${d}" ${item.day === d ? "selected" : ""}>${d}</option>`).join("")}
          </select>
        </div>
        <div>
          <label>시간</label>
          <input type="text" id="ef-time" value="${escHtml(item.time)}" placeholder="23:00">
        </div>
      </div>
      <div class="edit-field">
        <label>원작</label>
        <div class="source-radio-group">
          <label class="source-radio"><input type="radio" name="ef-source" value="manga" ${item.source === "manga" ? "checked" : ""}> 만화</label>
          <label class="source-radio"><input type="radio" name="ef-source" value="lnovel" ${item.source === "lnovel" ? "checked" : ""}> 라노벨</label>
          <label class="source-radio"><input type="radio" name="ef-source" value="original" ${item.source === "original" ? "checked" : ""}> 오리지널</label>
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:16px;">
        <button class="btn btn-primary flex-fill btn-sm" id="ef-save">저장</button>
        <button class="btn btn-outline-secondary flex-fill btn-sm" id="ef-cancel">취소</button>
      </div>
    </div>
  `;

  document.getElementById("ef-save").addEventListener("click", () => {
    const sourceVal = document.querySelector('input[name="ef-source"]:checked')?.value || "manga";
    AppState.updateItem(itemId, {
      title: document.getElementById("ef-title").value,
      airDate: document.getElementById("ef-airDate").value,
      day: document.getElementById("ef-day").value,
      time: document.getElementById("ef-time").value,
      source: sourceVal,
    });
    AppState.save();
    closeEditModal();
    renderGrid();
    if (window._dragModule) window._dragModule.initDragOnGrid();
  });

  document.getElementById("ef-cancel").addEventListener("click", closeEditModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeEditModal();
  });
}

function closeEditModal() {
  const overlay = document.getElementById("item-edit-overlay");
  overlay.style.display = "none";
  overlay.innerHTML = "";
}

export function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
