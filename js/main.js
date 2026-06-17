// js/main.js

const ITEMS_PER_PAGE = 9;

let allItems     = [];
let filterOpts   = {};
let filteredItems = [];
let visibleCount  = ITEMS_PER_PAGE;

// ── 날짜 포맷 ─────────────────────────────────────────────
function fmtDate(str) {
  const d = new Date(str + 'T00:00:00');
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

// ── 아이템별 옵션 카운트 ──────────────────────────────────
function computeCounts(items) {
  const counts = { categories: {}, colors: {}, brands: {}, finishes: {}, years: {} };
  items.forEach(item => {
    counts.categories[item.category] = (counts.categories[item.category] || 0) + 1;
    item.colors.forEach(c => { counts.colors[c] = (counts.colors[c] || 0) + 1; });
    counts.brands[item.brand]   = (counts.brands[item.brand]   || 0) + 1;
    counts.finishes[item.finish] = (counts.finishes[item.finish] || 0) + 1;
    const y = item.releaseDate.slice(0, 4);
    counts.years[y] = (counts.years[y] || 0) + 1;
  });
  return counts;
}

// ── 카드 렌더 ─────────────────────────────────────────────
function renderCard(item) {
  return `
    <div class="gallery-card">
      <div class="gallery-card__thumb">
        <img src="${item.imageUrl}" alt="${item.brand} ${item.model}" loading="lazy"
             onerror="this.closest('.gallery-card__thumb').classList.add('img-error')">
        <span class="gallery-card__watermark">FELT_WRAP</span>
      </div>
      <div class="gallery-card__body">
        <p class="gallery-card__caption">${item.brand} ${item.model} &mdash; ${item.designName}</p>
        <div class="gallery-card__meta">
          <span class="gallery-card__cat">${item.category}</span>
          <span class="gallery-card__date">${fmtDate(item.releaseDate)}</span>
        </div>
      </div>
    </div>`;
}

function renderEmpty() {
  return `
    <div class="gallery-empty">
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#444"
           stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/>
        <circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      <p>조건에 맞는 작업물이 없습니다.</p>
      <button class="btn-reset" onclick="resetAll()">필터 초기화</button>
    </div>`;
}

// ── 그리드 렌더 ───────────────────────────────────────────
function renderGallery() {
  const grid    = document.getElementById('galleryGrid');
  const loadBtn = document.getElementById('loadMoreBtn');

  if (!filteredItems.length) {
    grid.innerHTML = renderEmpty();
    if (loadBtn) loadBtn.hidden = true;
    return;
  }

  grid.innerHTML = filteredItems.slice(0, visibleCount).map(renderCard).join('');

  if (loadBtn) {
    const remaining = filteredItems.length - visibleCount;
    loadBtn.hidden = remaining <= 0;
    loadBtn.textContent = `더 보기 (${remaining}개 더)`;
  }
}

// ── 카운트 갱신 ───────────────────────────────────────────
function updateResultCount() {
  const toolbar = document.getElementById('resultCount');
  if (toolbar) toolbar.textContent = `${filteredItems.length}개의 작업물`;

  const sidebar = document.getElementById('sidebarResultCount');
  if (sidebar) sidebar.textContent = filteredItems.length;
}

function updateBadge() {
  const b = document.getElementById('filterBadge');
  if (!b) return;
  const n = FilterState.totalCount();
  b.textContent = n;
  b.hidden = n === 0;
}

// ── 전체 갱신 ─────────────────────────────────────────────
function refresh() {
  filteredItems = applyFilters(allItems, FilterState);
  visibleCount  = ITEMS_PER_PAGE;
  renderGallery();
  updateResultCount();
  updateBadge();
}

// ── 사이드바 렌더 ─────────────────────────────────────────
function renderSidebar(opts) {
  const el = document.getElementById('filterSidebar');
  if (!el) return;

  const counts = computeCounts(allItems);

  const swatchHtml = opts.colors.map(c => `
    <button class="color-swatch${FilterState.isActive('colors', c.id) ? ' is-active' : ''}"
            data-color="${c.id}" title="${c.label}"
            style="background:${c.hex}" aria-label="${c.label}"></button>`).join('');

  const brandHtml = opts.brands.map(b => `
    <label class="filter-item">
      <input type="checkbox" class="filter-cb" hidden data-grp="brands" value="${b}"
             ${FilterState.isActive('brands', b) ? 'checked' : ''}>
      <span class="filter-item__box"></span>
      <span class="filter-item__lbl">${b}</span>
      <span class="filter-item__cnt">${counts.brands[b] || 0}</span>
    </label>`).join('');

  const catHtml = opts.categories.map(c => `
    <label class="filter-item">
      <input type="checkbox" class="filter-cb" hidden data-grp="categories" value="${c}"
             ${FilterState.isActive('categories', c) ? 'checked' : ''}>
      <span class="filter-item__box"></span>
      <span class="filter-item__lbl">${c}</span>
      <span class="filter-item__cnt">${counts.categories[c] || 0}</span>
    </label>`).join('');

  const finishHtml = opts.finishes.map(f => `
    <label class="filter-item">
      <input type="checkbox" class="filter-cb" hidden data-grp="finishes" value="${f}"
             ${FilterState.isActive('finishes', f) ? 'checked' : ''}>
      <span class="filter-item__box"></span>
      <span class="filter-item__lbl">${f}</span>
      <span class="filter-item__cnt">${counts.finishes[f] || 0}</span>
    </label>`).join('');

  const yearHtml = opts.years.map(y => `
    <label class="filter-item">
      <input type="checkbox" class="filter-cb" hidden data-grp="years" value="${y}"
             ${FilterState.isActive('years', y) ? 'checked' : ''}>
      <span class="filter-item__box"></span>
      <span class="filter-item__lbl">${y}</span>
      <span class="filter-item__cnt">${counts.years[y] || 0}</span>
    </label>`).join('');

  el.innerHTML = `
    <button class="sidebar__close" id="sidebarCloseBtn" aria-label="닫기">&times;</button>

    <div class="sidebar__head">
      <span class="sidebar__title">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="6" x2="20" y2="6"/>
          <line x1="8" y1="12" x2="16" y2="12"/>
          <line x1="11" y1="18" x2="13" y2="18"/>
        </svg>
        필터
      </span>
      <span class="sidebar__result-count">
        <span id="sidebarResultCount">${filteredItems.length}</span>개
      </span>
    </div>

    <div class="sidebar__search">
      <input type="search" id="searchInput" class="search-input"
             placeholder="브랜드, 모델, 디자인명…"
             value="${FilterState.search}">
    </div>

    <div class="sidebar__sort">
      <select id="sortSelect" class="sort-select">
        <option value="newest"  ${FilterState.sort === 'newest'  ? 'selected' : ''}>최신순</option>
        <option value="oldest"  ${FilterState.sort === 'oldest'  ? 'selected' : ''}>오래된순</option>
        <option value="name-az" ${FilterState.sort === 'name-az' ? 'selected' : ''}>이름순 (A→Z)</option>
        <option value="name-za" ${FilterState.sort === 'name-za' ? 'selected' : ''}>이름순 (Z→A)</option>
      </select>
    </div>

    <div class="sidebar__reset-wrap">
      <button class="sidebar__reset-btn" id="sidebarReset">전체 초기화</button>
    </div>

    ${makeGroup('카테고리', `<div class="cb-list">${catHtml}</div>`)}

    <div class="filter-group">
      <button class="filter-group__toggle">
        <span>색상</span>${chevronSvg()}
      </button>
      <div class="filter-group__body">
        <div class="color-swatches">${swatchHtml}</div>
      </div>
    </div>

    <div class="filter-group">
      <button class="filter-group__toggle">
        <span>브랜드</span>${chevronSvg()}
      </button>
      <div class="filter-group__body">
        <div class="brand-list">${brandHtml}</div>
      </div>
    </div>

    ${makeGroup('마감재', `<div class="cb-list">${finishHtml}</div>`)}

    <div class="filter-group">
      <button class="filter-group__toggle">
        <span>출시연도</span>${chevronSvg()}
      </button>
      <div class="filter-group__body">
        <div class="year-grid">${yearHtml}</div>
      </div>
    </div>`;

  bindSidebarEvents();
}

function chevronSvg() {
  return `<svg class="chevron" width="13" height="13" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>`;
}

function makeGroup(label, bodyHtml) {
  return `
    <div class="filter-group">
      <button class="filter-group__toggle">
        <span>${label}</span>${chevronSvg()}
      </button>
      <div class="filter-group__body">${bodyHtml}</div>
    </div>`;
}

// ── 사이드바 이벤트 ───────────────────────────────────────
function bindSidebarEvents() {
  const el = document.getElementById('filterSidebar');
  if (!el) return;

  let debounceTimer;
  el.querySelector('#searchInput')?.addEventListener('input', e => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      FilterState.search = e.target.value;
      refresh();
    }, 250);
  });

  el.querySelector('#sortSelect')?.addEventListener('change', e => {
    FilterState.sort = e.target.value;
    refresh();
  });

  el.querySelector('#sidebarReset')?.addEventListener('click', resetAll);

  el.querySelectorAll('.filter-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      FilterState.toggle(cb.dataset.grp, cb.value);
      refresh();
    });
  });

  el.querySelectorAll('.color-swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      FilterState.toggle('colors', btn.dataset.color);
      btn.classList.toggle('is-active', FilterState.isActive('colors', btn.dataset.color));
      refresh();
    });
  });

  el.querySelectorAll('.filter-group__toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.filter-group').classList.toggle('collapsed');
    });
  });
}

// ── 리셋 ──────────────────────────────────────────────────
function resetAll() {
  FilterState.reset();
  renderSidebar(filterOpts);
  refresh();
}

// ── 모바일 사이드바 ────────────────────────────────────────
function bindMobile() {
  const btn     = document.getElementById('mobileFilterBtn');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('sidebarOverlay');

  function openSidebar()  {
    sidebar?.classList.add('is-open');
    overlay?.classList.add('is-visible');
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar() {
    sidebar?.classList.remove('is-open');
    overlay?.classList.remove('is-visible');
    document.body.style.overflow = '';
  }

  btn?.addEventListener('click', openSidebar);
  overlay?.addEventListener('click', closeSidebar);

  // Close button is rendered inside sidebar by renderSidebar()
  document.addEventListener('click', e => {
    if (e.target.closest('#sidebarCloseBtn')) closeSidebar();
  });
}

// ── 네비 드롭다운 ─────────────────────────────────────────
function bindNavDropdown() {
  document.querySelectorAll('.has-dropdown').forEach(li => {
    li.addEventListener('mouseenter', () => li.classList.add('open'));
    li.addEventListener('mouseleave', () => li.classList.remove('open'));
  });
}

// ── INIT ──────────────────────────────────────────────────
async function init() {
  try {
    const [items, opts] = await Promise.all([fetchGalleryItems(), fetchFilterOptions()]);
    allItems   = items;
    filterOpts = opts;
    filteredItems = applyFilters(allItems, FilterState);

    renderSidebar(opts);
    renderGallery();
    updateResultCount();
    updateBadge();
    bindMobile();
    bindNavDropdown();

    document.getElementById('loadMoreBtn')?.addEventListener('click', () => {
      visibleCount += ITEMS_PER_PAGE;
      renderGallery();
    });
  } catch (err) {
    console.error('갤러리 로드 실패:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
