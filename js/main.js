// js/main.js
// ============================================================
// 렌더링 & 이벤트 핸들링
// ============================================================

// 카테고리별 뱃지 색상
const CAT_COLORS = {
  car:   { bg: 'rgba(79,160,74,0.12)',  color: '#2a6626' },
  bike:  { bg: 'rgba(204,140,0,0.12)',  color: '#7a5200' },
  point: { bg: 'rgba(0,120,200,0.12)',  color: '#005580' },
  ad:    { bg: 'rgba(200,60,30,0.12)',  color: '#801e08' },
};

const GROUP_LABELS = {
  categories: '카테고리',
  types:      '랩핑 유형',
  finishes:   '마감재',
  vehicles:   '차종',
};

let allItems    = [];
let filterOpts  = {};

// ── 날짜 포맷 ─────────────────────────────────────────────

function fmtDate(str) {
  const d = new Date(str);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

// ── 카드 렌더 ─────────────────────────────────────────────

function renderCard(item) {
  const c = CAT_COLORS[item.category] || CAT_COLORS.car;
  return `
    <a class="gallery-card" href="${item.url}" target="_blank" rel="noopener noreferrer">
      <div class="gallery-card__thumb">
        <img src="${item.image}" alt="${item.title}" loading="lazy"
             onerror="this.closest('.gallery-card__thumb').classList.add('img-error')">
        <div class="gallery-card__hover">
          <span class="gallery-card__cta">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
              <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
            </svg>
            블로그에서 보기
          </span>
        </div>
      </div>
      <div class="gallery-card__body">
        <div class="gallery-card__badges">
          <span class="badge-cat" style="background:${c.bg};color:${c.color}">${item.categoryLabel}</span>
          <span class="badge-type">${item.typeLabel}</span>
        </div>
        <h3 class="gallery-card__title">${item.title}</h3>
        <div class="gallery-card__foot">
          <span class="gallery-card__finish">${item.finishLabel}</span>
          <span class="gallery-card__date">${fmtDate(item.date)}</span>
        </div>
      </div>
    </a>`;
}

function renderEmpty() {
  return `
    <div class="gallery-empty">
      <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#c0c7bc" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
        <polyline points="21 15 16 10 5 21"/>
      </svg>
      <p>조건에 맞는 작업물이 없습니다.</p>
      <button class="btn-reset" onclick="resetAll()">필터 초기화</button>
    </div>`;
}

// ── 그리드 갱신 ───────────────────────────────────────────

function renderGallery(items) {
  const grid  = document.getElementById('galleryGrid');
  const count = document.getElementById('resultCount');
  count.textContent = `${items.length}개의 작업물`;
  grid.innerHTML = items.length ? items.map(renderCard).join('') : renderEmpty();
}

// ── 활성 필터 태그 ────────────────────────────────────────

function renderActiveTags() {
  const wrap = document.getElementById('activeTags');
  if (!wrap) return;

  const tags = [];
  ['categories', 'types', 'finishes', 'vehicles'].forEach(grp => {
    FilterState[grp].forEach(val => {
      const opt = filterOpts[grp]?.find(o => o.value === val);
      if (opt) tags.push({ grp, val, label: opt.label });
    });
  });

  if (!tags.length) { wrap.hidden = true; return; }

  wrap.hidden = false;
  wrap.innerHTML = tags.map(t => `
    <span class="active-tag">
      <span class="active-tag__group">${GROUP_LABELS[t.grp]}</span>
      ${t.label}
      <button class="active-tag__del"
              data-grp="${t.grp}" data-val="${t.val}"
              aria-label="${t.label} 제거">×</button>
    </span>`).join('') +
    `<button class="active-tag active-tag--clear" onclick="resetAll()">전체 초기화</button>`;

  wrap.querySelectorAll('.active-tag__del').forEach(btn => {
    btn.addEventListener('click', () => {
      FilterState.toggle(btn.dataset.grp, btn.dataset.val);
      syncCheckbox(btn.dataset.grp, btn.dataset.val);
      refresh();
    });
  });
}

// ── 필터 뱃지 수 ─────────────────────────────────────────

function updateBadge() {
  const n = FilterState.totalCount();
  const b = document.getElementById('filterBadge');
  if (!b) return;
  b.textContent = n;
  b.hidden = n === 0;
}

// ── 사이드바 렌더 ─────────────────────────────────────────

function renderSidebar(opts) {
  const el = document.getElementById('filterSidebar');
  if (!el) return;

  const groups = [
    { key: 'categories', label: '카테고리',  items: opts.categories },
    { key: 'types',      label: '랩핑 유형', items: opts.types },
    { key: 'finishes',   label: '마감재',    items: opts.finishes },
    { key: 'vehicles',   label: '차종',      items: opts.vehicles },
  ];

  el.innerHTML = `
    <div class="sidebar__head">
      <span class="sidebar__title">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="11" y1="18" x2="13" y2="18"/>
        </svg>
        필터
      </span>
      <button class="sidebar__reset-btn" id="sidebarReset">초기화</button>
    </div>
    ${groups.map(g => `
      <div class="filter-group">
        <button class="filter-group__toggle">
          <span>${g.label}</span>
          <svg class="chevron" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>
        <div class="filter-group__body">
          ${g.items.map(opt => `
            <label class="filter-item ${opt.count === 0 ? 'is-empty' : ''}">
              <input type="checkbox" class="filter-cb" hidden
                     data-grp="${g.key}" value="${opt.value}"
                     ${FilterState.isActive(g.key, opt.value) ? 'checked' : ''}>
              <span class="filter-item__box"></span>
              <span class="filter-item__lbl">${opt.label}</span>
              <span class="filter-item__cnt">${opt.count}</span>
            </label>`).join('')}
        </div>
      </div>`).join('')}`;

  el.querySelector('#sidebarReset')?.addEventListener('click', resetAll);

  el.querySelectorAll('.filter-cb').forEach(cb => {
    cb.addEventListener('change', () => {
      FilterState.toggle(cb.dataset.grp, cb.value);
      refresh();
    });
  });

  el.querySelectorAll('.filter-group__toggle').forEach(btn => {
    btn.addEventListener('click', () => btn.closest('.filter-group').classList.toggle('collapsed'));
  });
}

// ── 전체 갱신 ─────────────────────────────────────────────

function refresh() {
  renderGallery(applyFilters(allItems, FilterState));
  renderActiveTags();
  updateBadge();
}

// ── 헬퍼 ──────────────────────────────────────────────────

function syncCheckbox(grp, val) {
  const cb = document.querySelector(`.filter-cb[data-grp="${grp}"][value="${val}"]`);
  if (cb) cb.checked = FilterState.isActive(grp, val);
}

function resetAll() {
  FilterState.reset();
  document.querySelectorAll('.filter-cb').forEach(cb => { cb.checked = false; });
  refresh();
}

// ── 정렬 ──────────────────────────────────────────────────

function bindSort() {
  document.getElementById('sortSelect')?.addEventListener('change', e => {
    FilterState.sort = e.target.value;
    refresh();
  });
}

// ── 모바일 사이드바 ────────────────────────────────────────

function bindMobile() {
  const btn     = document.getElementById('mobileFilterBtn');
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const close   = document.getElementById('sidebarCloseBtn');

  function openSidebar()  { sidebar?.classList.add('is-open');    overlay?.classList.add('is-visible');    document.body.style.overflow = 'hidden'; }
  function closeSidebar() { sidebar?.classList.remove('is-open'); overlay?.classList.remove('is-visible'); document.body.style.overflow = ''; }

  btn?.addEventListener('click', openSidebar);
  close?.addEventListener('click', closeSidebar);
  overlay?.addEventListener('click', closeSidebar);
}

// ── 드롭다운 네비 ─────────────────────────────────────────

function bindNavDropdown() {
  document.querySelectorAll('.has-dropdown').forEach(li => {
    li.addEventListener('mouseenter', () => li.classList.add('open'));
    li.addEventListener('mouseleave', () => li.classList.remove('open'));
  });
}

// ── INIT ──────────────────────────────────────────────────

async function init() {
  try {
    const [items, opts] = await Promise.all([getGalleryData(), getFilterOptions()]);
    allItems   = items;
    filterOpts = opts;

    renderSidebar(opts);
    renderGallery(applyFilters(allItems, FilterState));
    bindSort();
    bindMobile();
    bindNavDropdown();
  } catch (err) {
    console.error('갤러리 로드 실패:', err);
  }
}

document.addEventListener('DOMContentLoaded', init);
