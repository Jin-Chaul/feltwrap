// js/filters.js
// ============================================================
// 필터링 & 정렬 로직 — UI와 분리된 순수 함수/상태 모듈
// ============================================================

const FilterState = {
  categories: [],
  types:      [],
  finishes:   [],
  vehicles:   [],
  sort:       'newest', // 'newest' | 'oldest'

  toggle(group, value) {
    const arr = this[group];
    const idx = arr.indexOf(value);
    if (idx === -1) arr.push(value);
    else arr.splice(idx, 1);
  },

  reset() {
    this.categories = [];
    this.types      = [];
    this.finishes   = [];
    this.vehicles   = [];
    this.sort       = 'newest';
  },

  isActive(group, value) {
    return this[group].includes(value);
  },

  hasAny() {
    return (
      this.categories.length > 0 ||
      this.types.length > 0 ||
      this.finishes.length > 0 ||
      this.vehicles.length > 0
    );
  },

  totalCount() {
    return (
      this.categories.length +
      this.types.length +
      this.finishes.length +
      this.vehicles.length
    );
  },
};

/**
 * 필터 상태에 따라 아이템을 필터링하고 정렬하여 반환
 * @param {Array}  items  - GALLERY_ITEMS 배열
 * @param {Object} state  - FilterState
 * @returns {Array}
 */
function applyFilters(items, state) {
  let result = items.filter(item => {
    if (state.categories.length > 0 && !state.categories.includes(item.category)) return false;
    if (state.types.length      > 0 && !state.types.includes(item.type))           return false;
    if (state.finishes.length   > 0 && !state.finishes.includes(item.finish))      return false;
    if (state.vehicles.length   > 0 && !state.vehicles.includes(item.vehicle))     return false;
    return true;
  });

  result.sort((a, b) => {
    const da = new Date(a.date);
    const db = new Date(b.date);
    return state.sort === 'oldest' ? da - db : db - da;
  });

  return result;
}
