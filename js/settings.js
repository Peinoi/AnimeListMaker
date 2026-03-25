// ===== settings.js — 설정 패널 =====
import { AppState, DEFAULT_SETTINGS } from "./state.js";
import { applySettings } from "./render.js";

export function initSettings() {
  const panel = document.getElementById("settings-panel");
  const overlay = document.getElementById("settings-overlay");

  document.getElementById("btn-settings").addEventListener("click", () => {
    panel.classList.add("open");
    overlay.classList.add("open");
    renderSettings();
  });

  overlay.addEventListener("click", closeSettings);

  function closeSettings() {
    panel.classList.remove("open");
    overlay.classList.remove("open");
    AppState.save();
  }

  // 전역으로 노출
  window._closeSettings = closeSettings;
}

export function renderSettings() {
  const s = AppState.settings;
  const panel = document.getElementById("settings-panel");

  panel.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
      <span style="font-size:15px;font-weight:600;color:#e2e8f0;">⚙️ 설정</span>
      <button class="btn btn-sm btn-outline-secondary" id="btn-settings-close">✕</button>
    </div>

    <h5>📐 아이템 크기</h5>
    ${row("이미지 너비 (px)", `<input type="number" id="s-imgWidth" value="${s.imgWidth}" min="50" max="200">`)}
    ${row("이미지 높이 (px)", `<input type="number" id="s-imgHeight" value="${s.imgHeight}" min="60" max="300">`)}
    ${row("열 개수", `<input type="number" id="s-cols" value="${s.cols}" min="1" max="12">`)}
    ${row("아이템 간격 (px)", `<input type="number" id="s-itemGap" value="${s.itemGap}" min="0" max="30">`)}

    <h5>🔤 리스트 제목</h5>
    ${row("년도", `<input type="text" id="s-listYear" value="${s.listYear}">`)}
    ${row("분기", `<select id="s-listQuarter">
      ${["1","2","3","4"].map(q => `<option value="${q}" ${s.listQuarter === q ? "selected" : ""}>${q}분기</option>`).join("")}
    </select>`)}
    ${row("제목", `<input type="text" id="s-listTitle" value="${escHtml(s.listTitle)}">`)}

    <h5>📝 푸터 텍스트</h5>
    ${row("푸터 내용", `<input type="text" id="s-footerContent" value="${escHtml(s.footerContent)}">`)}

    <h5>🎨 메인 헤더</h5>
    ${row("배경색", `<input type="color" id="s-mainHeaderBg" value="${s.mainHeaderBg}">`)}
    ${row("폰트색", `<input type="color" id="s-mainHeaderText" value="${s.mainHeaderText}">`)}
    ${row("폰트 크기", `<input type="number" id="s-mainHeaderFontSize" value="${s.mainHeaderFontSize}" min="14" max="60">`)}
    ${row("굵기", `<select id="s-mainHeaderFontWeight">
      <option value="400" ${s.mainHeaderFontWeight === "400" ? "selected" : ""}>보통</option>
      <option value="600" ${s.mainHeaderFontWeight === "600" ? "selected" : ""}>굵음</option>
      <option value="700" ${s.mainHeaderFontWeight === "700" ? "selected" : ""}>매우 굵음</option>
    </select>`)}

    <h5>🖼️ 메인 영역</h5>
    ${row("배경색", `<input type="color" id="s-mainBg" value="${s.mainBg}">`)}
    ${row("폰트색", `<input type="color" id="s-mainText" value="${s.mainText}">`)}
    ${row("폰트 크기", `<input type="number" id="s-mainFontSize" value="${s.mainFontSize}" min="9" max="20">`)}
    ${row("굵기", `<select id="s-mainFontWeight">
      <option value="400" ${s.mainFontWeight === "400" ? "selected" : ""}>보통</option>
      <option value="600" ${s.mainFontWeight === "600" ? "selected" : ""}>굵음</option>
      <option value="700" ${s.mainFontWeight === "700" ? "selected" : ""}>매우 굵음</option>
    </select>`)}

    <h5>📝 푸터</h5>
    ${row("배경색", `<input type="color" id="s-footerBg" value="${s.footerBg}">`)}
    ${row("폰트색", `<input type="color" id="s-footerText" value="${s.footerText}">`)}
    ${row("폰트 크기", `<input type="number" id="s-footerFontSize" value="${s.footerFontSize}" min="9" max="20">`)}

    <h5>💾 저장 형식</h5>
    ${row("이미지 포맷", `<select id="s-saveFormat">
      <option value="png" ${s.saveFormat === "png" ? "selected" : ""}>PNG (고품질)</option>
      <option value="jpeg" ${s.saveFormat === "jpeg" ? "selected" : ""}>JPEG (작은 용량)</option>
    </select>`)}

    <div style="margin-top:20px;">
      <button class="btn btn-primary w-100 btn-sm" id="btn-apply-settings">적용</button>
    </div>
    <div style="margin-top:8px;">
      <button class="btn btn-outline-danger w-100 btn-sm" id="btn-reset-settings">초기화</button>
    </div>
  `;

  document.getElementById("btn-settings-close").addEventListener("click", () => {
    if (window._closeSettings) window._closeSettings();
  });

  document.getElementById("btn-apply-settings").addEventListener("click", () => {
    collectSettings();
    applySettings();
    AppState.save();
  });

  document.getElementById("btn-reset-settings").addEventListener("click", () => {
    if (!confirm("설정을 초기화할까요?")) return;
    Object.assign(AppState.settings, { ...DEFAULT_SETTINGS });
    renderSettings();
    applySettings();
    AppState.save();
  });

  // 색상 실시간 미리보기
  panel.querySelectorAll('input[type="color"]').forEach((el) => {
    el.addEventListener("input", () => {
      collectSettings();
      applySettings();
    });
  });
}

function collectSettings() {
  const get = (id) => document.getElementById(id);
  const s = AppState.settings;
  const fields = {
    imgWidth: ["s-imgWidth", Number],
    imgHeight: ["s-imgHeight", Number],
    cols: ["s-cols", Number],
    itemGap: ["s-itemGap", Number],
    listYear: ["s-listYear", String],
    listQuarter: ["s-listQuarter", String],
    listTitle: ["s-listTitle", String],
    mainHeaderBg: ["s-mainHeaderBg", String],
    mainHeaderText: ["s-mainHeaderText", String],
    mainHeaderFontSize: ["s-mainHeaderFontSize", Number],
    mainHeaderFontWeight: ["s-mainHeaderFontWeight", String],
    mainBg: ["s-mainBg", String],
    mainText: ["s-mainText", String],
    mainFontSize: ["s-mainFontSize", Number],
    mainFontWeight: ["s-mainFontWeight", String],
    footerBg: ["s-footerBg", String],
    footerText: ["s-footerText", String],
    footerFontSize: ["s-footerFontSize", Number],
    footerContent: ["s-footerContent", String],
    saveFormat: ["s-saveFormat", String],
  };
  for (const [key, [id, cast]] of Object.entries(fields)) {
    const el = get(id);
    if (el) s[key] = cast(el.value);
  }
}

function row(label, inputHtml) {
  return `<div class="setting-row"><label>${label}</label>${inputHtml}</div>`;
}

function escHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}
