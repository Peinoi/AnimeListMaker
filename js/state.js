// ===== state.js — 앱 전체 상태 관리 =====

const DEFAULT_SETTINGS = {
  imgWidth: 90,
  imgHeight: 116,
  itemGap: 6,
  cols: 7,

  mainHeaderBg: "#16213e",
  mainHeaderText: "#e2e8f0",
  mainHeaderFontSize: 28,
  mainHeaderFontWeight: "700",

  mainBg: "#0f3460",
  mainText: "#e2e8f0",
  mainFontSize: 13,
  mainFontWeight: "400",

  footerBg: "#1a1a2e",
  footerText: "#94a3b8",
  footerFontSize: 13,
  footerContent: "© 2026 애니 목록표",

  listYear: "2026",
  listQuarter: "2",
  listTitle: "애니 목록",

  saveFormat: "png", // png | jpeg
};

function makeItem(id) {
  return {
    id,
    title: "애니메이션 제목",
    airDate: "",
    day: "",
    time: "",
    source: "manga",
    imgUrl: "",
    imgData: "", // base64 로컬 이미지
  };
}

function makeDefaultItems(count = 20) {
  return Array.from({ length: count }, (_, i) => makeItem(i + 1));
}

const AppState = {
  settings: { ...DEFAULT_SETTINGS },
  items: makeDefaultItems(20),
  nextId: 21,

  getNewId() {
    return this.nextId++;
  },

  addItem() {
    this.items.push(makeItem(this.getNewId()));
  },

  removeItem(id) {
    this.items = this.items.filter((it) => it.id !== id);
  },

  updateItem(id, patch) {
    const item = this.items.find((it) => it.id === id);
    if (item) Object.assign(item, patch);
  },

  moveItem(fromId, toId) {
    const from = this.items.findIndex((it) => it.id === fromId);
    const to = this.items.findIndex((it) => it.id === toId);
    if (from === -1 || to === -1 || from === to) return;
    const [moved] = this.items.splice(from, 1);
    this.items.splice(to, 0, moved);
  },

  hasContent(item) {
    return !!(item.imgUrl || item.imgData || item.airDate || item.day || item.time ||
      (item.title && item.title !== "애니메이션 제목"));
  },

  save() {
    try {
      localStorage.setItem(
        "animeListState",
        JSON.stringify({
          settings: this.settings,
          items: this.items,
          nextId: this.nextId,
        })
      );
    } catch (e) {
      console.warn("save failed", e);
    }
  },

  load() {
    try {
      const raw = localStorage.getItem("animeListState");
      if (!raw) return false;
      const data = JSON.parse(raw);
      this.settings = { ...DEFAULT_SETTINGS, ...data.settings };
      this.items = data.items || makeDefaultItems(20);
      this.nextId = data.nextId || 21;
      return true;
    } catch (e) {
      return false;
    }
  },
};

export { AppState, DEFAULT_SETTINGS };
