// ===== export.js — 이미지 저장 (html2canvas) =====
import { AppState } from "./state.js";

export async function saveAsImage() {
  const target = document.getElementById("capture-area");
  if (!target) {
    alert("캡처 영역을 찾을 수 없습니다.");
    return;
  }

  // 캡처 전 숨길 요소들
  const hideEls = document.querySelectorAll(".item-controls, #item-count-bar");
  hideEls.forEach((el) => (el.style.visibility = "hidden"));

  const btn = document.getElementById("btn-save-img");
  btn.disabled = true;
  btn.textContent = "저장 중...";

  try {
    if (!window.html2canvas) {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    }

    const canvas = await window.html2canvas(target, {
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      scale: 2,
      logging: false,
    });

    const s = AppState.settings;
    const format = s.saveFormat === "jpeg" ? "jpeg" : "png";
    const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
    const ext = format;

    const year = s.listYear || "2026";
    const quarter = s.listQuarter || "2";

    const link = document.createElement("a");
    link.download = `${year}년_${quarter}분기_애니목록.${ext}`;
    link.href = canvas.toDataURL(mimeType, format === "jpeg" ? 0.92 : undefined);
    link.click();

    showToast(`이미지가 ${ext.toUpperCase()}로 저장되었습니다!`, "success");
  } catch (err) {
    console.error(err);
    alert("이미지 저장 중 오류가 발생했습니다.\n\n" + err.message);
  } finally {
    hideEls.forEach((el) => (el.style.visibility = ""));
    btn.disabled = false;
    btn.textContent = "🖼️ 이미지 저장";
  }
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error("스크립트 로드 실패: " + src));
    document.head.appendChild(s);
  });
}

// ===== 토스트 알림 =====
export function showToast(message, type = "info", onConfirm = null, onCancel = null) {
  return new Promise((resolve) => {
    // 기존 토스트 제거
    document.querySelectorAll(".toast-popup").forEach((t) => t.remove());

    const toast = document.createElement("div");
    toast.className = `toast-popup toast-${type}`;

    const isConfirm = onConfirm !== null;

    toast.innerHTML = `
      <div class="toast-body">
        <span class="toast-icon">${type === "success" ? "✅" : type === "danger" ? "🗑️" : "ℹ️"}</span>
        <span class="toast-msg">${message}</span>
      </div>
      ${isConfirm
        ? `<div class="toast-actions">
            <button class="toast-btn toast-confirm">삭제</button>
            <button class="toast-btn toast-cancel">취소</button>
          </div>`
        : ""}
    `;

    document.body.appendChild(toast);

    // 자동 사라짐 (확인 없을 때만)
    let autoTimer;
    if (!isConfirm) {
      autoTimer = setTimeout(() => {
        toast.classList.add("toast-hide");
        setTimeout(() => toast.remove(), 300);
        resolve(false);
      }, 2000);
    }

    if (isConfirm) {
      toast.querySelector(".toast-confirm").addEventListener("click", () => {
        toast.classList.add("toast-hide");
        setTimeout(() => toast.remove(), 300);
        if (onConfirm) onConfirm();
        resolve(true);
      });
      toast.querySelector(".toast-cancel").addEventListener("click", () => {
        toast.classList.add("toast-hide");
        setTimeout(() => toast.remove(), 300);
        if (onCancel) onCancel();
        resolve(false);
      });
    }

    // 애니메이션
    requestAnimationFrame(() => toast.classList.add("toast-show"));
  });
}
