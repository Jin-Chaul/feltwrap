// js/filters.js

const FilterState = {
  search:     '',
  categories: [],
  colors:     [],
  brands:     [],
  finishes:   [],
  years:      [],
  sort:       'newest', // 'newest' | 'oldest' | 'name-az' | 'name-za'

  toggle(group, value) {
    const arr = this[group];
    if (!Array.isArray(arr)) return;
    const idx = arr.indexOf(value);
    if (idx === -1) arr.push(value);
    else arr.splice(idx, 1);
  },

  reset() {
    this.search     = '';
    this.categories = [];
    this.colors     = [];
    this.brands     = [];
    this.finishes   = [];
    this.years      = [];
    this.sort       = 'newest';
  },

  isActive(group, value) {
    return Array.isArray(this[group]) && this[group].includes(value);
  },

  totalCount() {
    return this.categories.length + this.colors.length +
           this.brands.length + this.finishes.length + this.years.length +
           (this.search.trim() ? 1 : 0);
  },
};

/**
 * OR within group, AND between groups.
 * Text search matches brand / model / designName (case-insensitive).
 */
function applyFilters(items, state) {
  const q = state.search.trim().toLowerCase();

  let result = items.filter(item => {
    if (q) {
      const haystack = `${item.brand} ${item.model} ${item.designName}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (state.categories.length > 0 && !state.categories.includes(item.category)) return false;
    if (state.colors.length    > 0 && !state.colors.some(c => item.colors.includes(c))) return false;
    if (state.brands.length    > 0 && !state.brands.includes(item.brand)) return false;
    if (state.finishes.length  > 0 && !state.finishes.includes(item.finish)) return false;
    if (state.years.length     > 0 && !state.years.includes(item.releaseDate.slice(0, 4))) return false;
    return true;
  });

  result.sort((a, b) => {
    switch (state.sort) {
      case 'oldest':  return new Date(a.releaseDate) - new Date(b.releaseDate);
      case 'name-az': return `${a.brand} ${a.model}`.localeCompare(`${b.brand} ${b.model}`);
      case 'name-za': return `${b.brand} ${b.model}`.localeCompare(`${a.brand} ${a.model}`);
      default:        return new Date(b.releaseDate) - new Date(a.releaseDate);
    }
  });

  return result;
}
