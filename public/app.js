/**
 * THE ASTROLISH — Application Logic & Celestial Calculations
 * Phục vụ:
 * - Form tra cứu Bản đồ sao (#natalChartForm) và kết nối tài khoản AstrolishAccount
 * - Tương tác thẻ hành tinh & đồng bộ Live Transits (/thong-diep-hom-nay.html)
 * - Bộ lọc & tìm kiếm bài viết (/tram-kien-thuc.html)
 */

const PASTEL_PALETTE = [
  { color: '#B7889A', glow: 'rgba(183, 136, 154, 0.65)' },
  { color: '#E8C0CF', glow: 'rgba(232, 192, 207, 0.7)' },
  { color: '#254E35', glow: 'rgba(37, 78, 53, 0.55)' },
  { color: '#D4A5B8', glow: 'rgba(212, 165, 184, 0.6)' },
  { color: '#5A6B60', glow: 'rgba(90, 107, 96, 0.5)' },
  { color: '#A37486', glow: 'rgba(163, 116, 134, 0.6)' }
];

function initRandomPastelButtons() {
  const buttons = document.querySelectorAll('.btn-pastel-highlight, .btn-stroke-oval-draw');
  buttons.forEach((btn) => {
    const applyRandomPastel = () => {
      const pick = PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];
      btn.style.setProperty('--btn-highlight-color', pick.color);
      btn.style.setProperty('--btn-highlight-glow', pick.glow);
    };
    applyRandomPastel();
    btn.addEventListener('mouseenter', applyRandomPastel);
  });
}

// DỮ LIỆU Ý NGHĨA 10 HÀNH TINH (PLANET KNOWLEDGE REGISTRY)
const PLANET_KNOWLEDGE = {
  sun: {
    title: '☉ Mặt Trời (Sun) · Ngọn Lửa Bản Ngã & Ý Chí',
    posFallback: '24° 15\' Bạch Dương (Aries)',
    isRetro: false,
    desc: 'Mặt Trời chiếu rọi vào trung tâm ý thức, thúc đẩy lòng dũng cảm, sự tự tin và khát khao khẳng định giá trị bản thân trong hiện tại.',
    keywords: 'Ý chí, Bản sắc cốt lõi, Sức sống, Tự tin tỏa sáng.',
    advice: 'Hãy đặt ra một mục tiêu rõ ràng và can đảm dấn thân, vũ trụ đang ủng hộ sự tự chủ của bạn.'
  },
  moon: {
    title: '☽ Mặt Trăng (Moon) · Thủy Triều Cảm Xúc & Trực Giác',
    posFallback: '08° 42\' Cự Giải (Cancer)',
    isRetro: false,
    desc: 'Mặt Trăng kết nối với nguồn cội, ký ức tuổi thơ và những nhu cầu tinh thần thầm kín nhất để tái nạp năng lượng bình yên.',
    keywords: 'Cảm xúc, Nhu cầu an toàn, Trực giác, Nuôi dưỡng tâm hồn.',
    advice: 'Dành buổi tối nay cho một không gian yên tĩnh, lắng nghe trực giác và chăm sóc cơ thể dịu dàng.'
  },
  mercury: {
    title: '☿ Sao Thủy (Mercury) · Cầu Nối Ngôn Từ & Tư Duy',
    posFallback: '16° 50\' Song Ngư (Pisces)',
    isRetro: false,
    desc: 'Sao Thủy điều hướng cách não bộ tiếp nhận thông tin, diễn đạt ý niệm và kết nối những mẩu đối thoại thường nhật.',
    keywords: 'Giao tiếp, Phân tích, Ý tưởng mới, Học hỏi không ngừng.',
    advice: 'Viết ra những suy nghĩ lộn xộn trong đầu vào sổ tay; từng trang viết sẽ giúp bạn gỡ rối tâm trí.'
  },
  venus: {
    title: '♀ Sao Kim (Venus) · Vẻ Đẹp, Tình Yêu & Giá Trị Nghệ Thuật',
    posFallback: '03° 18\' Kim Ngưu (Taurus)',
    isRetro: false,
    desc: 'Sao Kim ngự trị cảm giác hưởng thụ cái đẹp, tình cảm lứa đôi, gu thẩm mỹ và cách bạn trân trọng giá trị đồng tiền.',
    keywords: 'Tình yêu, Thẩm mỹ, Sự hòa hợp, Giá trị bản thân.',
    advice: 'Hãy tự thưởng cho mình một bữa ăn ngon hoặc một món quà nhỏ thủ công mang lại niềm vui ấm áp.'
  },
  mars: {
    title: '♂ Sao Hỏa (Mars) · Động Lực Hành Động & Bản Lĩnh',
    posFallback: '27° 33\' Cự Giải (Cancer)',
    isRetro: false,
    desc: 'Sao Hỏa là ngọn đuốc thắp sáng lòng nhiệt huyết, khả năng tự vệ và quyết tâm vượt qua mọi chướng ngại vật.',
    keywords: 'Hành động, Bản lĩnh, Đam mê, Quyết đoán.',
    advice: 'Biến những ý tưởng còn nằm trên giấy thành hành động thực tế đầu tiên ngay hôm nay.'
  },
  jupiter: {
    title: '♃ Sao Mộc (Jupiter) · May Mắn, Trí Tuệ & Sự Mở Rộng',
    posFallback: '19° 05\' Song Tử (Gemini)',
    isRetro: false,
    desc: 'Hành tinh của những cơ hội lớn, sự lạc quan và hành trình mở rộng chân trời tri thức qua những trải nghiệm thực tế.',
    keywords: 'Thịnh vượng, Lạc quan, Học hỏi, Phước lành.',
    advice: 'Mở rộng góc nhìn và đón nhận những cơ hội hợp tác mới với tâm thế rộng mở, hào phóng.'
  },
  saturn: {
    title: '♄ Sao Thổ (Saturn) · Thử Thách Thời Gian, Kỷ Luật & Cấu Trúc',
    posFallback: '25° 40\' Song Ngư (Pisces)',
    isRetro: true,
    desc: 'Hành tinh của nguyên tắc và giới hạn trên bầu trời, mang đến những bài học về sự kiên nhẫn, ranh giới cá nhân và thành quả vững bền.',
    keywords: 'Kỷ luật, Trách nhiệm, Kiên nhẫn, Nền tảng vững chắc.',
    advice: 'Đừng nản lòng trước những chậm trễ; điều gì cần thời gian xây đắp thì sẽ tồn tại bền lâu nhất.'
  },
  uranus: {
    title: '♅ Sao Thiên Vương (Uranus) · Đột Phá, Tự Do & Đổi Mới',
    posFallback: '26° 12\' Kim Ngưu (Taurus)',
    isRetro: false,
    desc: 'Cú hích bất ngờ của vũ trụ phá vỡ những lối mòn cũ kỹ, giải phóng tiềm năng sáng tạo và hướng đến tương lai tự do.',
    keywords: 'Đột phá, Tự do, Khác biệt, Ý tưởng tiên phong.',
    advice: 'Dám khác biệt và dũng cảm thử nghiệm một cách làm hoàn toàn mới mẻ.'
  },
  neptune: {
    title: '♆ Sao Hải Vương (Neptune) · Giấc Mơ, Nghệ Thuật & Trực Giác',
    posFallback: '27° 58\' Song Ngư (Pisces)',
    isRetro: false,
    desc: 'Hành tinh của cảm hứng nghệ thuật bất tận, lòng trắc ẩn và sự kết nối sâu thẳm với cõi vô thức.',
    keywords: 'Trực giác, Giấc mơ, Nghệ thuật, Chữa lành.',
    advice: 'Hãy lắng nghe thanh âm tinh tế từ trái tim và tin tưởng vào trực giác của bạn.'
  },
  pluto: {
    title: '♇ Sao Diêm Vương (Pluto) · Tái Sinh, Chuyển Hóa & Sức Mạnh Nội Tại',
    posFallback: '01° 44\' Bảo Bình (Aquarius)',
    isRetro: true,
    desc: 'Ngọn lửa tôi luyện của sự tái sinh, giúp buông bỏ những điều cũ kỹ để tái sinh một phiên bản mạnh mẽ hơn bao giờ hết.',
    keywords: 'Chuyển hóa, Tái sinh, Chiều sâu, Bản lĩnh kiên cường.',
    advice: 'Mọi sự kết thúc đều mở ra một khởi đầu mới với nội lực kiên cường hơn.'
  }
};

/**
 * TÍNH TOÁN DỮ LIỆU BẢN ĐỒ SAO LOCAL FALLBACK KHI OFFLINE
 */
function generateFallbackChart(payload) {
  const signs = [
    { id: 'aries', nameVi: 'Bạch Dương', symbol: '♈' },
    { id: 'taurus', nameVi: 'Kim Ngưu', symbol: '♉' },
    { id: 'gemini', nameVi: 'Song Tử', symbol: '♊' },
    { id: 'cancer', nameVi: 'Cự Giải', symbol: '♋' },
    { id: 'leo', nameVi: 'Sư Tử', symbol: '♌' },
    { id: 'virgo', nameVi: 'Xử Nữ', symbol: '♍' },
    { id: 'libra', nameVi: 'Thiên Bình', symbol: '♎' },
    { id: 'scorpio', nameVi: 'Bọ Cạp', symbol: '♏' },
    { id: 'sagittarius', nameVi: 'Nhân Mã', symbol: '♐' },
    { id: 'capricorn', nameVi: 'Ma Kết', symbol: '♑' },
    { id: 'aquarius', nameVi: 'Bảo Bình', symbol: '♒' },
    { id: 'pisces', nameVi: 'Song Ngư', symbol: '♓' }
  ];

  const monthSignIdx = (payload.month - 1) % 12;
  const sunSign = signs[monthSignIdx];
  const moonSign = signs[(monthSignIdx + 4) % 12];
  const acSign = signs[(monthSignIdx + Math.floor(payload.hour / 2)) % 12];
  const mcSign = signs[(monthSignIdx + 9) % 12];

  const planetsList = [
    { id: 'Sun', nameVi: 'Mặt Trời', symbol: '☉', signId: sunSign.id, signNameVi: sunSign.nameVi, signSymbol: sunSign.symbol, degree: payload.day % 30, minute: payload.minute % 60, formattedVi: `${payload.day % 30}° ${payload.minute % 60}' ${sunSign.nameVi}`, formattedShortVi: `${payload.day % 30}° ${sunSign.symbol}`, longitude: monthSignIdx * 30 + (payload.day % 30), house: 1, houseNameVi: 'Nhà 1 (Bản ngã)', isRetrograde: false },
    { id: 'Moon', nameVi: 'Mặt Trăng', symbol: '☽', signId: moonSign.id, signNameVi: moonSign.nameVi, signSymbol: moonSign.symbol, degree: 14, minute: 28, formattedVi: `14° 28' ${moonSign.nameVi}`, formattedShortVi: `14° ${moonSign.symbol}`, longitude: ((monthSignIdx + 4) % 12) * 30 + 14, house: 4, houseNameVi: 'Nhà 4 (Tâm hồn)', isRetrograde: false },
    { id: 'Mercury', nameVi: 'Sao Thủy', symbol: '☿', signId: sunSign.id, signNameVi: sunSign.nameVi, signSymbol: sunSign.symbol, degree: (payload.day + 5) % 30, minute: 12, formattedVi: `${(payload.day + 5) % 30}° 12' ${sunSign.nameVi}`, formattedShortVi: `${(payload.day + 5) % 30}° ${sunSign.symbol}`, longitude: monthSignIdx * 30 + ((payload.day + 5) % 30), house: 2, houseNameVi: 'Nhà 2 (Tài chính)', isRetrograde: false },
    { id: 'Venus', nameVi: 'Sao Kim', symbol: '♀', signId: signs[(monthSignIdx + 1) % 12].id, signNameVi: signs[(monthSignIdx + 1) % 12].nameVi, signSymbol: signs[(monthSignIdx + 1) % 12].symbol, degree: 8, minute: 45, formattedVi: `08° 45' ${signs[(monthSignIdx + 1) % 12].nameVi}`, formattedShortVi: `08° ${signs[(monthSignIdx + 1) % 12].symbol}`, longitude: ((monthSignIdx + 1) % 12) * 30 + 8, house: 3, houseNameVi: 'Nhà 3 (Kết nối)', isRetrograde: false },
    { id: 'Mars', nameVi: 'Sao Hỏa', symbol: '♂', signId: signs[(monthSignIdx + 2) % 12].id, signNameVi: signs[(monthSignIdx + 2) % 12].nameVi, signSymbol: signs[(monthSignIdx + 2) % 12].symbol, degree: 21, minute: 10, formattedVi: `21° 10' ${signs[(monthSignIdx + 2) % 12].nameVi}`, formattedShortVi: `21° ${signs[(monthSignIdx + 2) % 12].symbol}`, longitude: ((monthSignIdx + 2) % 12) * 30 + 21, house: 5, houseNameVi: 'Nhà 5 (Đam mê)', isRetrograde: false },
    { id: 'Jupiter', nameVi: 'Sao Mộc', symbol: '♃', signId: signs[(monthSignIdx + 5) % 12].id, signNameVi: signs[(monthSignIdx + 5) % 12].nameVi, signSymbol: signs[(monthSignIdx + 5) % 12].symbol, degree: 16, minute: 30, formattedVi: `16° 30' ${signs[(monthSignIdx + 5) % 12].nameVi}`, formattedShortVi: `16° ${signs[(monthSignIdx + 5) % 12].symbol}`, longitude: ((monthSignIdx + 5) % 12) * 30 + 16, house: 9, houseNameVi: 'Nhà 9 (Tri thức)', isRetrograde: false },
    { id: 'Saturn', nameVi: 'Sao Thổ', symbol: '♄', signId: signs[(monthSignIdx + 7) % 12].id, signNameVi: signs[(monthSignIdx + 7) % 12].nameVi, signSymbol: signs[(monthSignIdx + 7) % 12].symbol, degree: 25, minute: 54, formattedVi: `25° 54' ${signs[(monthSignIdx + 7) % 12].nameVi}`, formattedShortVi: `25° ${signs[(monthSignIdx + 7) % 12].symbol}`, longitude: ((monthSignIdx + 7) % 12) * 30 + 25, house: 10, houseNameVi: 'Nhà 10 (Sự nghiệp)', isRetrograde: true }
  ];

  const housesList = Array.from({ length: 12 }, (_, i) => {
    const s = signs[(monthSignIdx + i) % 12];
    return {
      house: i + 1,
      signId: s.id,
      signNameVi: s.nameVi,
      signSymbol: s.symbol,
      longitude: ((monthSignIdx + i) % 12) * 30 + 5,
      formattedShortVi: `05° ${s.symbol}`
    };
  });

  return {
    metadata: {
      name: payload.name || 'Khách Lữ Hành Vũ Trụ',
      placeName: payload.placeName || 'TP. Hồ Chí Minh',
      localDateTime: {
        formattedVi: `${payload.day}/${payload.month}/${payload.year} ${String(payload.hour).padStart(2, '0')}:${String(payload.minute).padStart(2, '0')}`
      }
    },
    angles: {
      AC: { signId: acSign.id, signNameVi: acSign.nameVi, formattedShortVi: `12° ${acSign.symbol}`, longitude: 42 },
      MC: { signId: mcSign.id, signNameVi: mcSign.nameVi, formattedShortVi: `24° ${mcSign.symbol}`, longitude: 294 }
    },
    planets: planetsList,
    houses: housesList,
    aspects: [
      { point1: planetsList[0], point2: planetsList[1], isMajor: true, orb: 2.1, nature: 'harmonious', aspectNameVi: 'Tam Hợp (Trine)' },
      { point1: planetsList[0], point2: planetsList[4], isMajor: true, orb: 3.5, nature: 'challenging', aspectNameVi: 'Vuông Góc (Square)' }
    ]
  };
}

/**
 * ĐỒNG BỘ DỮ LIỆU HÀNH TINH THỜI GIAN THỰC (LIVE TRANSITS CHO TRANG THÔNG ĐIỆP HÔM NAY)
 */
async function loadLiveTransitsData() {
  if (!document.querySelector('.planet-track-item')) return;
  try {
    const res = await fetch('/api/astrology/current-transits');
    const json = await res.json();
    if (json.success && json.data?.planets) {
      json.data.planets.forEach((p) => {
        const idLower = p.id.toLowerCase();
        const posEl = document.getElementById(`pos-${idLower}`);
        if (posEl) {
          posEl.textContent = `${p.degree}° ${p.minute}' ${p.signNameVi}`;
        }
        if (PLANET_KNOWLEDGE[idLower]) {
          PLANET_KNOWLEDGE[idLower].posFallback = `${p.degree}° ${p.minute}' ${p.signNameVi}`;
          PLANET_KNOWLEDGE[idLower].isRetro = p.isRetrograde || false;
        }
      });
    }
  } catch (_) {
    Object.keys(PLANET_KNOWLEDGE).forEach((k) => {
      const posEl = document.getElementById(`pos-${k}`);
      if (posEl && PLANET_KNOWLEDGE[k]) {
        posEl.textContent = PLANET_KNOWLEDGE[k].posFallback;
      }
    });
  }
}

/**
 * STAR DIAMOND CURSOR — con chuột hình ngôi sao dạng hình thoi nhọn (chỉ gắn khi chưa được gắn bởi gamecore.js)
 */
function initStarCursor() {
  const cursor = document.getElementById('starCursor');
  if (!cursor || cursor.dataset.cursorBound || window.matchMedia('(hover: none)').matches) return;
  cursor.dataset.cursorBound = '1';

  window.addEventListener('mousemove', (e) => {
    cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    if (!cursor.classList.contains('is-visible')) {
      cursor.classList.add('is-visible');
    }
  }, { passive: true });

  document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

  const hoverTargets = 'a, button, input, select, textarea, [role="button"], .planet-track-item, .binder-tab-btn, .bookmark-tab';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
  }, { passive: true });
}

/**
 * LIQUID GRADIENT HOVER CHO BUTTON
 */
function initButtonGlowHighlight() {
  const btnSelector = '.btn-stroke-oval-draw, .binder-tab-btn, button[type="submit"]';
  const states = new WeakMap();
  let active = null;
  let rafId = 0;

  function ensure(btn) {
    let s = states.get(btn);
    if (!s) {
      s = { tx: 0, ty: 0, x1: 0, y1: 0, x2: 0, y2: 0, init: false };
      states.set(btn, s);
    }
    return s;
  }

  function tick() {
    rafId = 0;
    if (!active) return;
    const s = ensure(active);
    s.x1 += (s.tx - s.x1) * 0.2;
    s.y1 += (s.ty - s.y1) * 0.2;
    s.x2 += (s.tx - s.x2) * 0.07;
    s.y2 += (s.ty - s.y2) * 0.07;
    active.style.setProperty('--lq-x1', `${s.x1.toFixed(1)}px`);
    active.style.setProperty('--lq-y1', `${s.y1.toFixed(1)}px`);
    active.style.setProperty('--lq-x2', `${s.x2.toFixed(1)}px`);
    active.style.setProperty('--lq-y2', `${s.y2.toFixed(1)}px`);
    rafId = requestAnimationFrame(tick);
  }

  document.addEventListener('mouseover', (e) => {
    const btn = e.target.closest(btnSelector);
    if (!btn || btn === active) return;
    active = btn;
    const rect = btn.getBoundingClientRect();
    const s = ensure(btn);
    s.tx = e.clientX - rect.left;
    s.ty = e.clientY - rect.top;
    if (!s.init) {
      s.x1 = s.x2 = s.tx;
      s.y1 = s.y2 = s.ty;
      s.init = true;
    }
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('mousemove', (e) => {
    if (!active) return;
    const rect = active.getBoundingClientRect();
    const s = ensure(active);
    s.tx = e.clientX - rect.left;
    s.ty = e.clientY - rect.top;
  }, { passive: true });

  document.addEventListener('mouseout', (e) => {
    if (!active) return;
    const to = e.relatedTarget;
    if (to && active.contains(to)) return;
    if (e.target.closest(btnSelector) === active) {
      active = null;
    }
  }, { passive: true });
}

function initApp() {
  initStarCursor();
  initButtonGlowHighlight();
  initRandomPastelButtons();

  // 1. Tương tác Thẻ Hành Tinh (/thong-diep-hom-nay.html)
  const planetItems = document.querySelectorAll('.planet-track-item');
  const detailCard = document.getElementById('planetDetailCard');
  const cardTitle = document.getElementById('cardPlanetTitle');
  const cardRetro = document.getElementById('cardRetroBadge');
  const cardPosDesc = document.getElementById('cardPlanetPosDesc');
  const cardKeywords = document.getElementById('cardPlanetKeywords');
  const cardAdvice = document.getElementById('cardPlanetAdvice');

  planetItems.forEach((item) => {
    item.addEventListener('click', () => {
      planetItems.forEach((i) => i.classList.remove('is-selected'));
      item.classList.add('is-selected');

      const planetKey = item.dataset.planet;
      const info = PLANET_KNOWLEDGE[planetKey];
      if (info && detailCard) {
        cardTitle.textContent = info.title;
        cardPosDesc.textContent = `Tọa độ hiện tại: ${info.posFallback}. ${info.desc}`;
        cardKeywords.textContent = info.keywords;
        cardAdvice.textContent = info.advice;

        if (info.isRetro) {
          cardRetro.innerHTML = `<span style="display:inline-block; padding:0.25rem 0.75rem; background:#ffebee; color:#c62828; border-radius:12px; font-size:0.8rem; font-weight:600;">Nghịch Hành (Retrograde)</span>`;
        } else {
          cardRetro.innerHTML = `<span style="display:inline-block; padding:0.25rem 0.75rem; background:#e8f5e9; color:#2e7d32; border-radius:12px; font-size:0.8rem; font-weight:600;">Thuận Hành (Direct)</span>`;
        }

        detailCard.classList.remove('is-visible');
        void detailCard.offsetWidth;
        detailCard.classList.add('is-visible');
      }
    });
  });

  // 2. Lọc & Tìm Kiếm Bài Viết (/tram-kien-thuc.html)
  const binderBtns = document.querySelectorAll('.binder-tab-btn');
  const searchInput = document.getElementById('knowledgeSearchInput');
  const articleCards = document.querySelectorAll('.clipping-article-card');

  const filterArticles = () => {
    const activeCat = document.querySelector('.binder-tab-btn.is-active')?.dataset.cat || 'all';
    const query = (searchInput?.value || '').toLowerCase().trim();

    articleCards.forEach((card) => {
      const cardCat = card.dataset.cat;
      const text = card.textContent.toLowerCase();
      const matchCat = activeCat === 'all' || cardCat === activeCat;
      const matchQuery = !query || text.includes(query);
      card.style.display = matchCat && matchQuery ? 'flex' : 'none';
    });
  };

  binderBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      binderBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      filterArticles();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', filterArticles);
  }

  // 3. Form Tra Cứu Bản Đồ Sao (#natalChartForm trên trang chủ)
  const natalForm = document.getElementById('natalChartForm');
  const presetPlace = document.getElementById('inputPresetPlace');
  const placeNameInput = document.getElementById('inputPlaceName');
  const latInput = document.getElementById('inputLatitude');
  const lonInput = document.getElementById('inputLongitude');

  if (presetPlace) {
    presetPlace.addEventListener('change', () => {
      const val = presetPlace.value;
      if (val === 'custom') return;
      const parts = val.split(',');
      if (parts.length >= 3) {
        latInput.value = Number(parts[0]).toFixed(4);
        lonInput.value = Number(parts[1]).toFixed(4);
        placeNameInput.value = `${parts.slice(2).join(',').trim()}, Việt Nam`;
      }
    });
  }

  if (natalForm) {
    natalForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const payload = {
        name: document.getElementById('inputName')?.value?.trim() || 'Khách Lữ Hành Vũ Trụ',
        gender: document.getElementById('inputGender')?.value || 'female',
        day: Number(document.getElementById('inputDay')?.value || 15),
        month: Number(document.getElementById('inputMonth')?.value || 10),
        year: Number(document.getElementById('inputYear')?.value || 1998),
        hour: Number(document.getElementById('inputHour')?.value || 14),
        minute: Number(document.getElementById('inputMinute')?.value || 30),
        placeName: placeNameInput?.value || 'TP. Hồ Chí Minh',
        latitude: Number(latInput?.value || 10.7769),
        longitude: Number(lonInput?.value || 106.7009),
        timezone: 7
      };

      const wantSaveProfile = document.getElementById('inputSaveProfile')?.checked;
      const editingChartId = window.AstrolishAccount?.getEditingChartId?.();
      if ((wantSaveProfile || editingChartId) && window.AstrolishAccount) {
        const currentUser = window.AstrolishAccount.getActiveUser();
        if (!currentUser) {
          window.AstrolishAccount.requireAccountForSaving(payload);
          return;
        } else if (editingChartId && window.AstrolishAccount.updateChartForUser) {
          const updateRes = window.AstrolishAccount.updateChartForUser(
            currentUser.email,
            editingChartId,
            payload
          );
          if (updateRes?.syncPromise) {
            try {
              await Promise.race([
                updateRes.syncPromise,
                new Promise((r) => setTimeout(r, 1500))
              ]);
            } catch (_) {}
          }
        } else {
          const saveRes = window.AstrolishAccount.saveBirthProfileToUser(currentUser.email, payload);
          if (saveRes && !saveRes.ok && saveRes.reason === 'limit_reached') {
            window.AstrolishAccount.openAccountWithMessage(saveRes.message);
            return;
          }
          if (saveRes?.syncPromise) {
            try {
              await Promise.race([
                saveRes.syncPromise,
                new Promise((r) => setTimeout(r, 1500))
              ]);
            } catch (_) {}
          }
        }
      }

      const submitBtn = document.getElementById('btnCalculateChart');
      const originalText = submitBtn ? submitBtn.innerHTML : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        const textSpan = submitBtn.querySelector('span:last-child');
        if (textSpan) textSpan.textContent = 'Đang tính toán...';
      }

      try {
        const res = await fetch('/api/astrology/natal-chart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success && json.data) {
          try {
            sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(payload));
            sessionStorage.setItem('astrolish_natal_result', JSON.stringify(json.data));
          } catch (_) {}
          const qs = new URLSearchParams(payload).toString();
          window.location.href = `/ban-do-sao.html?${qs}`;
          return;
        }
        throw new Error('Fallback sang engine local');
      } catch (_) {
        const localChart = generateFallbackChart(payload);
        try {
          sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(payload));
          sessionStorage.setItem('astrolish_natal_result', JSON.stringify(localChart));
        } catch (_) {}
        const qs = new URLSearchParams(payload).toString();
        window.location.href = `/ban-do-sao.html?${qs}`;
        return;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
          initRandomPastelButtons();
        }
      }
    });
  }

  loadLiveTransitsData();
}

document.addEventListener('DOMContentLoaded', initApp);
