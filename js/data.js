// js/data.js
// ============================================================
// 데이터 레이어 — 추후 fetch('/api/gallery') 로 교체 예정
// getGalleryData(), getFilterOptions() 함수 인터페이스는 유지
// ============================================================

const GALLERY_ITEMS = [
  {
    id: 1,
    title: '쏘렌토 고광택 전체랩핑',
    category: 'car',
    categoryLabel: '자동차랩핑',
    type: 'full',
    typeLabel: '전체랩핑',
    finish: 'gloss',
    finishLabel: '고광택',
    vehicle: 'suv',
    vehicleLabel: 'SUV',
    brand: 'KIA',
    image: 'images/KakaoTalk_20260608_145751699_26.jpg',
    url: 'https://blog.naver.com/feltwrap/224309813856',
    date: '2026-06-08',
  },
  {
    id: 2,
    title: 'BMW 5시리즈 사틴블랙 전체랩핑',
    category: 'car',
    categoryLabel: '자동차랩핑',
    type: 'full',
    typeLabel: '전체랩핑',
    finish: 'satin',
    finishLabel: '사틴',
    vehicle: 'sedan',
    vehicleLabel: '세단',
    brand: 'BMW',
    image: 'images/KakaoTalk_20260608_145401394.jpg',
    url: 'https://blog.naver.com/feltwrap/224309578443',
    date: '2026-06-08',
  },
  {
    id: 3,
    title: '모하비 생활보호 PPF 작업',
    category: 'car',
    categoryLabel: '자동차랩핑',
    type: 'ppf',
    typeLabel: 'PPF',
    finish: 'ppf',
    finishLabel: 'PPF',
    vehicle: 'suv',
    vehicleLabel: 'SUV',
    brand: 'KIA',
    image: 'images/KakaoTalk_20260608_145218739.jpg',
    url: 'https://blog.naver.com/feltwrap/224309547627',
    date: '2026-06-08',
  },
  {
    id: 4,
    title: '[양주랩핑] 리와코 랩핑, 데칼랩핑',
    category: 'bike',
    categoryLabel: '바이크랩핑',
    type: 'decal',
    typeLabel: '데칼랩핑',
    finish: 'decal',
    finishLabel: '데칼',
    vehicle: 'bike',
    vehicleLabel: '바이크',
    brand: '',
    image: 'images/KakaoTalk_20260521_183615892.jpg',
    url: 'https://blog.naver.com/feltwrap/224293417310',
    date: '2026-05-22',
  },
  {
    id: 5,
    title: '산타페 TM 크롬죽이기',
    category: 'car',
    categoryLabel: '자동차랩핑',
    type: 'partial',
    typeLabel: '부분랩핑',
    finish: 'chrome',
    finishLabel: '크롬죽이기',
    vehicle: 'suv',
    vehicleLabel: 'SUV',
    brand: 'Hyundai',
    image: 'images/KakaoTalk_20260511_172336594_08.jpg',
    url: 'https://blog.naver.com/feltwrap/224281991585',
    date: '2026-05-11',
  },
];

const FILTER_OPTIONS = {
  categories: [
    { value: 'car',   label: '자동차랩핑', count: 4 },
    { value: 'bike',  label: '바이크랩핑', count: 1 },
    { value: 'point', label: '포인트랩핑', count: 0 },
    { value: 'ad',    label: '광고랩핑',   count: 0 },
  ],
  types: [
    { value: 'full',    label: '전체랩핑',   count: 3 },
    { value: 'partial', label: '부분랩핑',   count: 1 },
    { value: 'ppf',     label: 'PPF',        count: 1 },
    { value: 'decal',   label: '데칼랩핑',   count: 1 },
  ],
  finishes: [
    { value: 'gloss',  label: '고광택',     count: 1 },
    { value: 'satin',  label: '사틴',       count: 1 },
    { value: 'matte',  label: '무광',       count: 0 },
    { value: 'ppf',    label: 'PPF',        count: 1 },
    { value: 'chrome', label: '크롬죽이기', count: 1 },
    { value: 'decal',  label: '데칼',       count: 1 },
  ],
  vehicles: [
    { value: 'suv',   label: 'SUV',    count: 3 },
    { value: 'sedan', label: '세단',   count: 1 },
    { value: 'bike',  label: '바이크', count: 1 },
  ],
};

/**
 * 갤러리 아이템 조회
 * 백엔드 연동 시 교체:
 *   return fetch('/api/gallery').then(r => r.json());
 */
function getGalleryData() {
  return Promise.resolve(GALLERY_ITEMS);
}

/**
 * 필터 옵션 조회
 * 백엔드 연동 시 교체:
 *   return fetch('/api/gallery/filters').then(r => r.json());
 */
function getFilterOptions() {
  return Promise.resolve(FILTER_OPTIONS);
}
