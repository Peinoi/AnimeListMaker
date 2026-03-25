// ===== drag.js — 드래그 앤 드롭 =====
import { AppState } from "./state.js";

let dragSrcId = null;

export function initDragOnGrid() {
  const grid = document.getElementById("anime-grid");
  grid.querySelectorAll(".anime-item").forEach((el) => initDragOnItem(el));
}

export function initDragOnItem(el) {
  el.addEventListener("dragstart", onDragStart);
  el.addEventListener("dragend", onDragEnd);
  el.addEventListener("dragover", onDragOver);
  el.addEventListener("dragleave", onDragLeave);
  el.addEventListener("drop", onDrop);
}

function onDragStart(e) {
  dragSrcId = parseInt(this.dataset.id);
  this.classList.add("dragging");
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/plain", dragSrcId);
}

function onDragEnd() {
  this.classList.remove("dragging");
  document.querySelectorAll(".anime-item").forEach((el) => el.classList.remove("drag-over"));
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  const targetId = parseInt(this.dataset.id);
  if (dragSrcId !== null && dragSrcId !== targetId) {
    this.classList.add("drag-over");
  }
}

function onDragLeave() {
  this.classList.remove("drag-over");
}

function onDrop(e) {
  e.preventDefault();
  this.classList.remove("drag-over");
  const targetId = parseInt(this.dataset.id);
  if (dragSrcId === null || dragSrcId === targetId) return;

  AppState.moveItem(dragSrcId, targetId);
  AppState.save();

  const grid = document.getElementById("anime-grid");
  const srcEl = grid.querySelector(`[data-id="${dragSrcId}"]`);
  const tgtEl = grid.querySelector(`[data-id="${targetId}"]`);
  if (!srcEl || !tgtEl) return;

  const srcIdx = [...grid.children].indexOf(srcEl);
  const tgtIdx = [...grid.children].indexOf(tgtEl);

  if (srcIdx < tgtIdx) {
    grid.insertBefore(srcEl, tgtEl.nextSibling);
  } else {
    grid.insertBefore(srcEl, tgtEl);
  }

  dragSrcId = null;
}
