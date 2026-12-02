/* ==========================================================================
   THE ASTROLISH — GAMECORE VIEW ENGINE (FINAL CLEAN)
   Pure Black & Neon Blue Cosmic Experience (Star Cursor, Serene Flow)
   ========================================================================== */

(function () {
  'use strict';

  const MONO = '\uFE0E'; // Ép buộc font glyph đơn sắc, không biến thành emoji hệ điều hành

  const PLANET_FILES = {
    sun: '[Home]-Sun.png',
    moon: '[Home]-Moon.png',
    mercury: '[Home]-Mercury.png',
    venus: '[Home]-Venus.png',
    mars: '[Home]-MARS.png',
    jupiter: '[Home]-Jupiter.png',
    saturn: '[Home]-Saturn.png',
    uranus: '[Home]-Uranus.png',
    neptune: '[Home]-Neptune.png',
    pluto: '[Home]-Pluto.png'
  };

  const getPlanetImg = (k) => `/planets/${PLANET_FILES[k] || '[Home]-Sun.png'}`;

  const PLANET_META = {
    sun: {
      g: '☉',
      vi: 'Mặt Trời',
      arch: 'Tâm Điểm Bản Ngã',
      traits: ['Ý CHÍ', 'SÁNG TẠO', 'DŨNG KHÍ'],
      dialogue: 'Mặt Trời soi rọi nguồn năng lượng cốt lõi, định hình cái tôi và khát khao khẳng định sự tồn tại giữa vũ trụ.',
      facts: [
        'Mặt Trời chiếm tới 99.86% toàn bộ khối lượng của cả Thái Dương Hệ.',
        'Trong chiêm tinh học, Mặt Trời quản chiếu cung Sư Tử và Ngôi Nhà Thứ 5 của sự sáng tạo.',
        'Ánh sáng từ bề mặt Mặt Trời mất khoảng 8 phút 20 giây để chạm đến Trái Đất.',
        'Bản đồ sao xem Mặt Trời là chiếc la bàn định hình ý chí và động lực sống.'
      ]
    },
    moon: {
      g: '☽',
      vi: 'Mặt Trăng',
      arch: 'Nhịp Thủy Triều Cảm Xúc',
      traits: ['TRỰC GIÁC', 'DỊU DÀNG', 'KÝ ỨC'],
      dialogue: 'Mặt Trăng cai quản thế giới nội tâm sâu thẳm, ký ức tuổi thơ và bản năng tự vệ dịu êm bên trong bạn.',
      facts: [
        'Mặt Trăng luôn hướng một mặt duy nhất về phía Trái Đất do hiện tượng khóa thủy triều.',
        'Trong bản đồ sao, Mặt Trăng đại diện cho phản xạ cảm xúc tức thời và cảm giác an toàn.',
        'Thủy triều đại dương và chu kỳ sinh học của muôn loài đều vận hành theo nhịp trăng.',
        'Mặt Trăng là hành tinh cai quản cung Cự Giải và Nhà Thứ 4 của cội nguồn gia đình.'
      ]
    },
    mercury: {
      g: '☿',
      vi: 'Sao Thủy',
      arch: 'Mạch Dẫn Tư Duy',
      traits: ['NHANH TRÍ', 'GIAO TIẾP', 'TÒ MÒ'],
      dialogue: 'Sao Thủy chi phối cách não bộ tiếp nhận thông tin, phân tích dữ liệu và kết nối với thế giới xung quanh.',
      facts: [
        'Sao Thủy là hành tinh chuyển động nhanh nhất quanh Mặt Trời với chu kỳ chỉ 88 ngày.',
        'Hiện tượng Thủy Tinh Nghịch Hành (Mercury Retrograde) nhắc nhở con người chậm lại để xem xét.',
        'Sao Thủy cai quản hai cung hoàng đạo: Song Tử (giao tiếp) và Xử Nữ (phân tích).',
        'Ban ngày ở Sao Thủy có thể lên đến 430°C trong khi ban đêm tụt xuống -180°C.'
      ]
    },
    venus: {
      g: '♀',
      vi: 'Sao Kim',
      arch: 'Thanh Âm Hòa Điệu',
      traits: ['YÊU THƯƠNG', 'MỸ CẢM', 'HÒA HỢP'],
      dialogue: 'Sao Kim dẫn dắt gu thẩm mỹ, cách bạn đón nhận tình yêu và trân quý những giá trị tinh tế của cuộc sống.',
      facts: [
        'Sao Kim là hành tinh quay ngược chiều tự quay so với hầu hết các hành tinh khác.',
        'Dù không gần Mặt Trời nhất, Sao Kim là hành tinh nóng nhất Thái Dương Hệ vì hiệu ứng nhà kính cực độ.',
        'Trong chiêm tinh, Sao Kim là chủ quản của Kim Ngưu (giá trị vật chất) và Thiên Bình (mối quan hệ).',
        'Bầu trời Sao Kim dày đặc mây axit sunfuric phản chiếu ánh sáng rực rỡ như một vì sao mai.'
      ]
    },
    mars: {
      g: '♂',
      vi: 'Sao Hỏa',
      arch: 'Ngọn Lửa Hành Động',
      traits: ['HÀNH ĐỘNG', 'NĂNG LƯỢNG', 'QUYẾT TÂM'],
      dialogue: 'Sao Hỏa thắp lên ngọn lửa hành động, lòng quả cảm và khả năng vượt qua mọi rào cản thử thách.',
      facts: [
        'Núi lửa Olympus Mons trên Sao Hỏa cao gấp gần 3 lần đỉnh Everest của Trái Đất.',
        'Màu đỏ đặc trưng của Sao Hỏa đến từ lớp oxit sắt (gỉ sét) bao phủ khắp bề mặt hành tinh.',
        'Sao Hỏa cai quản cung Bạch Dương và tượng trưng cho năng lượng nguyên sơ, bộc phát.',
        'Sao Hỏa có 2 vệ tinh tự nhiên mang tên Phobos (Nỗi sợ) và Deimos (Kinh hoàng).'
      ]
    },
    jupiter: {
      g: '♃',
      vi: 'Sao Mộc',
      arch: 'Chân Trời Hưng Thịnh',
      traits: ['MAY MẮN', 'RỘNG MỞ', 'TRI THỨC'],
      dialogue: 'Sao Mộc mang đến sự lạc quan, trí tuệ triết học và những cơ hội phát triển vượt bậc trong hành trình đời người.',
      facts: [
        'Sao Mộc có cơn bão khổng lồ Great Red Spot đã tồn tại hàng trăm năm qua.',
        'Sao Mộc đóng vai trò như một chiếc khiên chắn hấp dẫn, hút các mảnh thiên thạch bảo vệ Trái Đất.',
        'Trong chiêm tinh học phương Tây, Sao Mộc là đại cát tinh (Greater Benefic) mang đến phúc lành.',
        'Sao Mộc sở hữu hơn 90 vệ tinh tự nhiên, trong đó Ganymede lớn hơn cả Sao Thủy.'
      ]
    },
    saturn: {
      g: '♄',
      vi: 'Sao Thổ',
      arch: 'Trục Kỷ Luật Thời Gian',
      traits: ['KỶ LUẬT', 'BỀN BỈ', 'TRÁCH NHIỆM'],
      dialogue: 'Sao Thổ đại diện cho giới hạn, cấu trúc kiên cố và những bài học nghiệp quả giúp bản thân trưởng thành.',
      facts: [
        'Vành đai Sao Thổ gồm hàng triệu mảnh băng và đá chuyển động nhịp nhàng như một tác phẩm nghệ thuật.',
        'Mật độ trung bình của Sao Thổ nhẹ hơn cả nước; nếu có một đại dương đủ lớn, nó sẽ nổi bồng bềnh.',
        'Chu kỳ Sao Thổ hồi vị (Saturn Return) ở tuổi 28–30 là cột mốc trưởng thành quan trọng của mỗi người.',
        'Sao Thổ cai quản cung Ma Kết và Nhà Thứ 10 của sự nghiệp và danh tiếng xã hội.'
      ]
    },
    uranus: {
      g: '♅',
      vi: 'Thiên Vương',
      arch: 'Xung Lực Đột Phá',
      traits: ['ĐỘT PHÁ', 'ĐỘC LẬP', 'CÁCH TÂN'],
      dialogue: 'Sao Thiên Vương kích hoạt trực giác siêu thức, những ý tưởng cách mạng và nguồn cảm hứng bất ngờ.',
      facts: [
        'Sao Thiên Vương quay nghiêng hẳn 98 độ, khiến hành tinh này như đang lăn tròn trên quỹ đạo.',
        'Khí quyển của Sao Thiên Vương chứa nhiều mêtan khiến nó có sắc xanh lơ huyền ảo.',
        'Hành tinh này cai quản cung Bảo Bình và cuộc cách mạng công nghệ, tư tưởng nhân loại.',
        'Đây là hành tinh đầu tiên được phát hiện bằng kính thiên văn vào năm 1781 bởi William Herschel.'
      ]
    },
    neptune: {
      g: '♆',
      vi: 'Hải Vương',
      arch: 'Cõi Mộng & Trực Giác',
      traits: ['MỘNG MƠ', 'THẤU CẢM', 'HUYỀN BÍ'],
      dialogue: 'Sao Hải Vương xóa nhòa ranh giới thực tại, khơi dậy tình thương vô điều kiện và tiềm năng nghệ thuật thi vị.',
      facts: [
        'Sao Hải Vương là hành tinh lộng gió nhất Hệ Mặt Trời với những cơn gió vượt vận tốc 2.000 km/h.',
        'Mất tới gần 165 năm Trái Đất để Sao Hải Vương hoàn thành một vòng quay quanh Mặt Trời.',
        'Trong chiêm tinh học, Hải Vương Tinh quản chiếu cung Song Ngư và thế giới tâm linh màu nhiệm.',
        'Vệ tinh Triton của Hải Vương Tinh có những mạch nước ngầm phun trào nitơ lỏng vào không gian.'
      ]
    },
    pluto: {
      g: '♇',
      vi: 'Diêm Vương',
      arch: 'Năng Lượng Tái Sinh',
      traits: ['BIẾN ĐỔI', 'SÂU SẮC', 'QUYỀN LỰC'],
      dialogue: 'Sao Diêm Vương đào sâu vào những góc khuất tâm lý, thúc đẩy sự lột xác toàn diện và quyền năng nội tại mãnh liệt.',
      facts: [
        'Sao Diêm Vương sở hữu một đồng bằng băng hình trái tim khổng lồ tên là Tombaugh Regio.',
        'Quỹ đạo của Sao Diêm Vương hình elip rất dẹt và nghiêng 17 độ so với mặt phẳng hoàng đạo.',
        'Sao Diêm Vương cai quản cung Bọ Cạp và Nhà Thứ 8 của sự chuyển hóa và hồi sinh.',
        'Khoảng cách từ Sao Diêm Vương đến Mặt Trời xa tới mức ánh sáng mất hơn 4.5 giờ để tới nơi.'
      ]
    }
  };

  const ORDER = Object.keys(PLANET_META);
  const liveCoords = {
    sun: { deg: 5, min: 18, sign: 'Nhân Mã', signSymbol: '♐', retro: false },
    moon: { deg: 14, min: 42, sign: 'Cự Giải', signSymbol: '♋', retro: false },
    mercury: { deg: 21, min: 9, sign: 'Nhân Mã', signSymbol: '♐', retro: false },
    venus: { deg: 18, min: 34, sign: 'Ma Kết', signSymbol: '♑', retro: false },
    mars: { deg: 4, min: 51, sign: 'Sư Tử', signSymbol: '♌', retro: false },
    jupiter: { deg: 17, min: 26, sign: 'Song Tử', signSymbol: '♊', retro: true },
    saturn: { deg: 12, min: 58, sign: 'Song Ngư', signSymbol: '♓', retro: false },
    uranus: { deg: 24, min: 45, sign: 'Kim Ngưu', signSymbol: '♉', retro: true },
    neptune: { deg: 27, min: 14, sign: 'Song Ngư', signSymbol: '♓', retro: true },
    pluto: { deg: 0, min: 29, sign: 'Bảo Bình', signSymbol: '♒', retro: false }
  };
  let activeIndex = 0;
  let autoTimer = null;
  const CYCLE_MS = 12000; // CHU KỲ 12 GIÂY CHUYỂN HÀNH TINH

  const $ = (id) => document.getElementById(id);

  /* ==========================================================================
   * 1. CON TRỎ CHUỘT HÌNH THOI NHỌN (STAR DIAMOND CURSOR)
   * ========================================================================== */
  function initStarCursor() {
    const cursor = $('starCursor');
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

    const hoverTargets = 'a, button, input, select, textarea, [role="button"], .gc-glyphs-bar button, .gc-dock button, .gc-prompt-card, .gc-cta-banner__btn, .gc-footer-link';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.add('is-hovering');
      }
    }, { passive: true });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        cursor.classList.remove('is-hovering');
      }
    }, { passive: true });
  }

  /* ==========================================================================
   * 3. TYPEWRITER DIALOGUE BOX (Tốc độ gõ chữ 40ms)
   * ========================================================================== */
  const dialogName = $('gcDialogName');
  const dialogCoord = $('gcDialogCoord');
  const dialogText = $('gcDialogText');
  let typeInterval = null;
  let dialogQueue = [];
  let queueIndex = 0;

  function sayDialog(title, lines) {
    dialogQueue = Array.isArray(lines) ? lines : [lines];
    queueIndex = 0;
    if (dialogName) dialogName.textContent = title;
    typeLine(dialogQueue[0] || '');
  }

  function typeLine(str) {
    if (!dialogText) return;
    clearInterval(typeInterval);
    let i = 0;
    dialogText.textContent = '';
    typeInterval = setInterval(() => {
      dialogText.textContent = str.slice(0, ++i);
      if (i >= str.length) {
        clearInterval(typeInterval);
      }
    }, 40);
  }

  const nextBtn = $('gcDialogNext');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const currentFullText = dialogQueue[queueIndex] || '';
      if (dialogText && dialogText.textContent.length < currentFullText.length) {
        clearInterval(typeInterval);
        dialogText.textContent = currentFullText;
        return;
      }
      queueIndex = (queueIndex + 1) % dialogQueue.length;
      typeLine(dialogQueue[queueIndex]);
    });
  }

  /* ==========================================================================
   * 4. TRẠM TRI THỨC THIÊN VĂN (LIVESTREAM FACTS - Khoảng cách 5.5s, giữ 9s)
   * ========================================================================== */
  const liveFeed = $('gcLiveFeed');
  const livePlanetTitle = $('gcLivePlanetTitle');

  const STREAM_USERS = [
    'CosmicVoyager', 'StarSeeker_99', 'AstroNomad', 'EclipseWatcher',
    'NebulaDrifter', 'Starlight_Oracle', 'ZenithWalker', 'CelestialMind',
    'QuantumMystic', 'PulsarObserver', 'LunaChronicle', 'SolarKnight'
  ];

  let lastRandomFactText = '';

  function pushLiveFact() {
    if (!liveFeed) return;
    // Chọn ngẫu nhiên 1 hành tinh bất kỳ trong toàn bộ 10 thiên thể (không phụ thuộc hành tinh đang hiển thị)
    const randomKey = ORDER[Math.floor(Math.random() * ORDER.length)];
    const meta = PLANET_META[randomKey];
    if (!meta || !meta.facts || !meta.facts.length) return;

    let randomFact = meta.facts[Math.floor(Math.random() * meta.facts.length)];
    if (randomFact === lastRandomFactText && meta.facts.length > 1) {
      randomFact = meta.facts[(meta.facts.indexOf(randomFact) + 1) % meta.facts.length];
    }
    lastRandomFactText = randomFact;

    const randomUser = STREAM_USERS[Math.floor(Math.random() * STREAM_USERS.length)];

    if (livePlanetTitle) {
      livePlanetTitle.textContent = `${meta.g}${MONO} ${meta.vi.toUpperCase()}`;
    }

    const bubble = document.createElement('div');
    bubble.className = 'gc-chat-bubble';
    bubble.innerHTML = `
      <span class="gc-chat-author">✦ @${randomUser} · <b>${meta.g}${MONO} ${meta.vi}</b></span>
      <div>${randomFact}</div>
    `;

    liveFeed.appendChild(bubble);

    // Tự động gỡ bỏ bong bóng chat sau khi hiển thị đủ 9s
    setTimeout(() => {
      if (bubble.parentNode) {
        bubble.parentNode.removeChild(bubble);
      }
    }, 9000);
  }

  // Khởi động chu kỳ đưa tri thức ngẫu nhiên của tất cả các hành tinh lên mỗi 5.5 giây
  setInterval(() => {
    pushLiveFact();
  }, 5500);

  /* ==========================================================================
   * 5. ĐỒNG BỘ HÀNH TINH CHÍNH GIỮA & CÁC CHỈ SỐ
   * ========================================================================== */
  function switchPlanet(keyOrIndex) {
    if (typeof keyOrIndex === 'number') {
      activeIndex = (keyOrIndex + ORDER.length) % ORDER.length;
    } else {
      const idx = ORDER.indexOf(keyOrIndex);
      if (idx !== -1) activeIndex = idx;
    }

    const key = ORDER[activeIndex];
    const meta = PLANET_META[key];
    const coord = liveCoords[key];

    // A. Đổi ảnh chính giữa với hiệu ứng smooth transition
    const heroImg = $('gcHeroImg');
    if (heroImg) {
      heroImg.classList.add('is-switching');
      setTimeout(() => {
        heroImg.src = getPlanetImg(key);
        heroImg.alt = meta.vi;
        heroImg.classList.remove('is-switching');
      }, 350);
    }

    // A2. Báo cho trình xem 3D (planets-3d/planet-viewer.js) đổi hành tinh
    window.__astrolishPlanet = key;
    window.dispatchEvent(new CustomEvent('astrolish:planet', { detail: { key } }));

    // B. Cột trái: thông số tinh gọn chữ to rõ (đã bỏ quote)
    if ($('gcCleanGlyph')) $('gcCleanGlyph').textContent = meta.g + MONO;
    if ($('gcCleanName')) $('gcCleanName').textContent = meta.vi;
    if ($('gcCleanArch')) $('gcCleanArch').textContent = meta.arch;
    if ($('gcCleanTraits')) {
      $('gcCleanTraits').innerHTML = meta.traits.map((t) => `<span>${t}</span>`).join('');
    }

    // C. Cập nhật active state trên thanh glyphs
    document.querySelectorAll('.gc-glyphs-bar button').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.k === key);
    });

    // D. Đồng bộ ô chat phía dưới
    const formattedCoord = coord ? `${coord.deg}°${String(coord.min).padStart(2, '0')}' ${coord.sign}` : 'Đang đồng bộ tọa độ...';
    if (dialogCoord) dialogCoord.textContent = formattedCoord;

    sayDialog(`${meta.vi.toUpperCase()} · ${meta.arch.toUpperCase()}`, [
      meta.dialogue,
      `Vị trí thiên văn thời gian thực: ${formattedCoord}${coord && coord.retro ? ' (Nghịch hành)' : ' (Thuận hành)'}.`
    ]);

    // Bơm ngay 1 fact ngẫu nhiên vào feed nếu feed đang trống
    if (liveFeed && liveFeed.children.length === 0) {
      pushLiveFact();
    }

    // Reset lại timer 12s
    resetAutoCycle();
  }

  /* ==========================================================================
   * 6. AUTO-CYCLE MỖI 12 GIÂY CHẠY NGẦM ÊM ÁI
   * ========================================================================== */
  function resetAutoCycle() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      switchPlanet(activeIndex + 1);
    }, CYCLE_MS);
  }

  /* ==========================================================================
   * 7. THANH GLYPHS CỘT PHẢI & NÚT ĐIỀU HƯỚNG
   * ========================================================================== */
  const glyphsContainer = $('gcGlyphs');
  if (glyphsContainer) {
    glyphsContainer.innerHTML = ORDER.map((k) =>
      `<button type="button" data-k="${k}" title="${PLANET_META[k].vi}">${PLANET_META[k].g}${MONO}</button>`
    ).join('');

    glyphsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (btn && btn.dataset.k) {
        switchPlanet(btn.dataset.k);
      }
    });
  }

  /* ==========================================================================
   * 8. MODAL TRA CỨU BẢN ĐỒ SAO, ĐIỀU HƯỚNG DOCK & TÀI KHOẢN "HỒ SƠ"
   * ========================================================================== */
  const modal = $('gcModal');
  const accModal = $('gcAccountModal');
  const ACC_USERS_KEY = 'astrolish_accounts_v1';
  const ACC_SESSION_KEY = 'astrolish_active_user_v1';
  const MAX_CHARTS_PER_USER = 3;
  let pendingBirthPayload = null;
  let editingChartId = null;
  let isAuthActionInProgress = false;

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACC_USERS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [];
  }

  function saveAccounts(list) {
    try {
      localStorage.setItem(ACC_USERS_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function normalizeBirthPlaceKey(place) {
    return String(place || '')
      .replace(/,\s*việt nam/i, '')
      .replace(/^(tp\.?|thành phố)\s*/i, '')
      .trim()
      .toLowerCase();
  }

  function normalizeDateKey(dateStr) {
    const raw = String(dateStr || '').trim();
    if (!raw) return '';
    const dmy = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (dmy) {
      return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    const ymd = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (ymd) {
      return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
    }
    return raw;
  }

  function normalizeTimeKey(timeStr) {
    const raw = String(timeStr || '').trim();
    const hm = raw.match(/^(\d{1,2}):(\d{1,2})/);
    if (hm) {
      return `${hm[1].padStart(2, '0')}:${hm[2].padStart(2, '0')}`;
    }
    return raw;
  }

  function mergeOrdersList(...lists) {
    const map = new Map();
    lists.flat().forEach((ord) => {
      if (!ord || (!ord.invoiceCode && !ord.docId)) return;
      const key = ord.invoiceCode || ord.docId;
      const prev = map.get(key) || {};
      map.set(key, { ...prev, ...ord, docId: ord.docId || prev.docId || '' });
    });
    return Array.from(map.values()).sort((a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0));
  }

  function persistOrdersToLocalRegistrations(orders) {
    if (!Array.isArray(orders) || !orders.length) return;
    try {
      const prevRaw = localStorage.getItem('astrolish_registrations_v1');
      const prev = prevRaw ? JSON.parse(prevRaw) : [];
      const merged = mergeOrdersList(Array.isArray(prev) ? prev : [], orders);
      localStorage.setItem('astrolish_registrations_v1', JSON.stringify(merged));
    } catch (_) {}
  }

  function findMatchingOrderForChart(chartPayload, extraOrders = []) {
    if (!chartPayload) return null;
    const targetDate = `${String(chartPayload.year || '').padStart(4, '0')}-${String(chartPayload.month || '').padStart(2, '0')}-${String(chartPayload.day || '').padStart(2, '0')}`;
    const targetTime = `${String(chartPayload.hour ?? '').padStart(2, '0')}:${String(chartPayload.minute ?? '').padStart(2, '0')}`;
    const targetPlace = normalizeBirthPlaceKey(chartPayload.placeName);

    const regOrders = [];
    try {
      const regRaw = localStorage.getItem('astrolish_registrations_v1');
      if (regRaw) {
        const parsed = JSON.parse(regRaw);
        if (Array.isArray(parsed)) regOrders.push(...parsed);
      }
    } catch (_) {}

    const activeUser = getActiveUser();
    const accs = loadAccounts();
    const curAcc = accs.find(
      (a) => a.email && activeUser?.email && a.email.toLowerCase() === activeUser.email.toLowerCase()
    );
    const allOrders = mergeOrdersList(regOrders, curAcc?.orders || [], extraOrders || []);

    return (
      allOrders.find((o) => {
        if (!o || !o.invoiceCode || o.status === 'cancelled') return false;
        const oDate = normalizeDateKey(o.birthDate);
        const oTime = normalizeTimeKey(o.birthTime);
        if (oDate !== targetDate || oTime !== targetTime) return false;
        const oPlace = normalizeBirthPlaceKey(o.birthPlace);
        return !oPlace || !targetPlace || oPlace === targetPlace;
      }) || null
    );
  }

  async function fetchRemoteOrdersForUser(fb, fbUser) {
    if (!fb || !fb.db || !fb.query || !fb.where || !fb.getDocs || !fbUser?.email) return [];
    const emailKey = fbUser.email.toLowerCase();
    const tasks = [
      fb
        .getDocs(fb.query(fb.collection(fb.db, 'registrations'), fb.where('ownerEmail', '==', emailKey)))
        .catch(() => null)
    ];
    if (fbUser.uid) {
      tasks.push(
        fb
          .getDocs(fb.query(fb.collection(fb.db, 'registrations'), fb.where('ownerUid', '==', fbUser.uid)))
          .catch(() => null)
      );
    }
    const snaps = await Promise.all(tasks);
    const found = [];
    snaps.forEach((snap) => {
      if (!snap) return;
      snap.forEach((docSnap) => {
        found.push({ ...(docSnap.data() || {}), docId: docSnap.id });
      });
    });
    return mergeOrdersList(found);
  }

  function isSameBirthCoord(a, b) {
    if (!a || !b) return false;
    return (
      Number(a.day) === Number(b.day) &&
      Number(a.month) === Number(b.month) &&
      Number(a.year) === Number(b.year) &&
      Number(a.hour) === Number(b.hour) &&
      Number(a.minute) === Number(b.minute) &&
      normalizeBirthPlaceKey(a.placeName) === normalizeBirthPlaceKey(b.placeName)
    );
  }

  function dedupeChartsList(list) {
    if (!Array.isArray(list)) return [];
    const result = [];
    for (const item of list) {
      const existingIdx = result.findIndex((c) => isSameBirthCoord(c, item));
      if (existingIdx === -1) {
        result.push(item);
      } else {
        const existing = result[existingIdx];
        const existingIsDefault = !existing.name || existing.name === 'Khách Lữ Hành Vũ Trụ';
        const newIsCustom = item.name && item.name !== 'Khách Lữ Hành Vũ Trụ';
        if (existingIsDefault && newIsCustom) {
          result[existingIdx] = { ...existing, ...item, id: existing.id || item.id };
        }
      }
    }
    return result;
  }

  function upsertLocalAccount(accObj) {
    if (!accObj || !accObj.email) return;
    const emailKey = accObj.email.toLowerCase();
    const accounts = loadAccounts();
    const idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    const role = accObj.role || 'customer';
    const rawCharts = dedupeChartsList(Array.isArray(accObj.charts) ? accObj.charts : []);
    const normalized = {
      uid: accObj.uid || '',
      name: accObj.name || (role === 'admin' ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
      email: emailKey,
      role,
      registeredVia: accObj.registeredVia || (role === 'admin' ? 'firebase-console' : 'web'),
      createdAt: accObj.createdAt || new Date().toISOString(),
      charts: role === 'admin' ? rawCharts : rawCharts.slice(0, MAX_CHARTS_PER_USER),
      orders: Array.isArray(accObj.orders) ? accObj.orders : (idx !== -1 && Array.isArray(accounts[idx].orders) ? accounts[idx].orders : [])
    };
    if (idx === -1) {
      accounts.unshift(normalized);
    } else {
      accounts[idx] = { ...accounts[idx], ...normalized };
    }
    saveAccounts(accounts);
    return normalized;
  }

  function waitForFirebase(timeoutMs = 5000) {
    if (window.AstrolishFirebase) return Promise.resolve(window.AstrolishFirebase);
    return new Promise((resolve) => {
      let settled = false;
      const done = (fb) => {
        if (settled) return;
        settled = true;
        window.removeEventListener('astrolish-firebase-ready', onReady);
        resolve(fb || window.AstrolishFirebase || null);
      };
      const onReady = (e) => done(e?.detail || window.AstrolishFirebase);
      window.addEventListener('astrolish-firebase-ready', onReady, { once: true });
      setTimeout(() => done(window.AstrolishFirebase || null), timeoutMs);
    });
  }

  // Đồng bộ tài khoản & danh sách bản đồ sao lên Cloud Firestore (KHÔNG BAO GIỜ ghi đè role/registeredVia trên hồ sơ đã tồn tại)
  async function syncAccountToFirebase(accObj, { isNewCustomer = false } = {}) {
    if (!accObj || !accObj.email) return false;
    const fb = await waitForFirebase();
    if (!fb || !fb.db) return false;
    try {
      const emailKey = accObj.email.toLowerCase();
      const userRef = fb.doc(fb.db, 'users', emailKey);
      const isAdmin = accObj.role === 'admin';
      const chartsList = Array.isArray(accObj.charts) ? accObj.charts : [];
      const basePayload = {
        uid: accObj.uid || fb.auth?.currentUser?.uid || '',
        name: accObj.name || (isAdmin ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
        email: emailKey,
        charts: isAdmin ? chartsList : chartsList.slice(0, MAX_CHARTS_PER_USER),
        updatedAt: fb.serverTimestamp()
      };

      let docExists = false;
      if (!isNewCustomer && fb.getDoc) {
        try {
          const existingSnap = await fb.getDoc(userRef);
          docExists = existingSnap.exists();
        } catch (readErr) {
          fb.notifySyncError?.('đọc hồ sơ trước khi lưu', readErr);
          return false;
        }
      }

      if (docExists) {
        // Hồ sơ đã có sẵn -> chỉ cập nhật thông tin & danh sách lá số, giữ nguyên tuyệt đối role/registeredVia
        await fb.setDoc(userRef, basePayload, { merge: true });
      } else if (isNewCustomer || !isAdmin) {
        // Tạo mới hồ sơ khách hàng (tuyệt đối không tự ghi role: 'admin' từ trình duyệt)
        await fb.setDoc(
          userRef,
          {
            ...basePayload,
            role: 'customer',
            registeredVia: 'web',
            createdAt: accObj.createdAt || new Date().toISOString()
          },
          { merge: true }
        );
      } else {
        // Tài khoản đang mang cờ admin ở local nhưng chưa có hồ sơ trên Firestore -> không tự tạo từ client
        return false;
      }
      return true;
    } catch (err) {
      fb.notifySyncError?.('lưu hồ sơ tài khoản', err);
      return false;
    }
  }

  async function pullAllAccountsFromFirebase() {
    const fb = await waitForFirebase();
    if (!fb || !fb.db) return;
    try {
      const snap = await fb.getDocs(fb.collection(fb.db, 'users'));
      const localList = loadAccounts();
      const mapByEmail = new Map();
      localList.forEach((a) => {
        if (a && a.email) mapByEmail.set(a.email.toLowerCase(), a);
      });
      snap.forEach((docSnap) => {
        const d = docSnap.data();
        if (d && (d.email || docSnap.id)) {
          const emailKey = (d.email || docSnap.id).toLowerCase();
          const isConsoleAdmin = d.role === 'admin';
          mapByEmail.set(emailKey, {
            uid: d.uid || '',
            name: d.name || (isConsoleAdmin ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
            email: emailKey,
            role: isConsoleAdmin ? 'admin' : 'customer',
            registeredVia: d.registeredVia || (isConsoleAdmin ? 'firebase-console' : 'web'),
            charts: Array.isArray(d.charts) ? (isConsoleAdmin ? d.charts : d.charts.slice(0, MAX_CHARTS_PER_USER)) : [],
            orders: Array.isArray(d.orders) ? d.orders : []
          });
        }
      });
      const merged = Array.from(mapByEmail.values());
      saveAccounts(merged);
    } catch (err) {
      fb.notifySyncError?.('tải danh sách tài khoản', err);
    }
  }

  async function syncSingleUserFromFirebase(fbUser, preferredName = '', { fastTimeoutMs = 1500 } = {}) {
    if (!fbUser || !fbUser.email) return null;
    const emailKey = fbUser.email.toLowerCase();
    const localAcc = loadAccounts().find((a) => a.email && a.email.toLowerCase() === emailKey);
    // FAIL-CLOSED: Mặc định luôn là 'customer', chỉ cấp quyền admin khi Firestore có role === 'admin'
    const defaultRole = localAcc?.role === 'admin' ? 'admin' : 'customer';
    const fallbackName =
      preferredName ||
      fbUser.displayName ||
      localAcc?.name ||
      (defaultRole === 'admin' ? 'Quản Trị Viên' : emailKey.split('@')[0] || 'Khách Lữ Hành');
    const fb = await waitForFirebase(2500);

    let accObj = {
      uid: fbUser.uid || '',
      name: fallbackName,
      email: emailKey,
      role: defaultRole,
      registeredVia: defaultRole === 'admin' ? 'firebase-console' : 'web',
      createdAt: new Date().toISOString(),
      charts: localAcc?.charts || [],
      orders: Array.isArray(localAcc?.orders) ? localAcc.orders : []
    };

    const applyRemoteSnap = (snap, regOrders = []) => {
      if (snap && snap.exists()) {
        const d = snap.data() || {};
        // Chỉ cấp quyền Admin khi document trên Firestore ghi rõ role === 'admin'
        const isConsoleAdmin = d.role === 'admin';
        const resolvedRole = isConsoleAdmin ? 'admin' : 'customer';
        const resolvedVia = d.registeredVia || (isConsoleAdmin ? 'firebase-console' : 'web');
        const resolvedName =
          preferredName ||
          (isConsoleAdmin && (!d.name || d.name === 'Khách Lữ Hành' || d.name === emailKey.split('@')[0])
            ? fbUser.displayName || 'Quản Trị Viên'
            : d.name || fallbackName);

        const mergedOrders = mergeOrdersList(Array.isArray(d.orders) ? d.orders : [], regOrders);
        persistOrdersToLocalRegistrations(mergedOrders);

        accObj = {
          uid: fbUser.uid || d.uid || '',
          name: resolvedName,
          email: emailKey,
          role: resolvedRole,
          registeredVia: resolvedVia,
          createdAt: d.createdAt || accObj.createdAt,
          charts: Array.isArray(d.charts) ? (resolvedRole === 'admin' ? d.charts : d.charts.slice(0, MAX_CHARTS_PER_USER)) : [],
          orders: mergedOrders
        };

        if ((!d.uid && fbUser.uid) || (!d.email) || (preferredName && d.name !== resolvedName)) {
          syncAccountToFirebase(accObj);
        }
      } else if (snap && typeof snap.exists === 'function' && !snap.exists()) {
        // FAIL-CLOSED: Chưa có document trên Firestore -> tuyệt đối không tự suy đoán là admin
        const mergedOrders = mergeOrdersList(accObj.orders || [], regOrders);
        persistOrdersToLocalRegistrations(mergedOrders);
        accObj.role = 'customer';
        accObj.registeredVia = 'web';
        accObj.orders = mergedOrders;
      }
      return upsertLocalAccount(accObj) || accObj;
    };

    if (fb && fb.db && fb.getDoc) {
      const userRef = fb.doc(fb.db, 'users', emailKey);
      const getDocPromise = Promise.all([
        fb.getDoc(userRef),
        fetchRemoteOrdersForUser(fb, fbUser).catch(() => [])
      ]);
      const effectiveTimeoutMs = localAcc ? fastTimeoutMs : Math.max(fastTimeoutMs, 5500);
      try {
        const res = await Promise.race([
          getDocPromise,
          new Promise((resolve) => setTimeout(() => resolve('__TIMEOUT__'), effectiveTimeoutMs))
        ]);
        if (res === '__TIMEOUT__') {
          getDocPromise
            .then(([lateSnap, lateRegOrders]) => {
              const updated = applyRemoteSnap(lateSnap, lateRegOrders);
              if (updated) {
                setActiveUser({
                  uid: fbUser.uid,
                  name: updated.name,
                  email: updated.email,
                  role: updated.role
                });
                if (accModal && accModal.classList.contains('is-open')) {
                  renderAccountDashboard();
                }
              }
            })
            .catch((lateErr) => fb.notifySyncError?.('đọc hồ sơ tài khoản', lateErr));
        } else {
          const [snap, regOrders] = res;
          applyRemoteSnap(snap, regOrders);
        }
      } catch (err) {
        fb.notifySyncError?.('đọc hồ sơ tài khoản', err);
      }
    }

    const saved = upsertLocalAccount(accObj) || accObj;
    if (saved.role === 'admin') {
      pullAllAccountsFromFirebase().then(() => {
        if (accModal && accModal.classList.contains('is-open')) {
          renderAccountDashboard();
        }
      });
    }
    return saved;
  }

  function getActiveUser() {
    try {
      const raw = localStorage.getItem(ACC_SESSION_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function setActiveUser(userObj) {
    try {
      if (userObj) {
        localStorage.setItem(ACC_SESSION_KEY, JSON.stringify(userObj));
      } else {
        localStorage.removeItem(ACC_SESSION_KEY);
      }
    } catch (_) {}
    const dockLabel = $('gcMyChartDockLabel');
    if (dockLabel) {
      dockLabel.textContent = userObj && userObj.role === 'admin' ? 'QUẢN TRỊ (ADMIN)' : 'HỒ SƠ';
    }
    syncSaveCheckboxHint();
  }

  function getUserChartsCount(email) {
    if (!email) return 0;
    const accounts = loadAccounts();
    const acc = accounts.find((a) => a.email && a.email.toLowerCase() === email.toLowerCase());
    return (acc?.charts || []).length;
  }

  function syncSaveCheckboxHint() {
    const hint = $('gcSaveProfileHint');
    const saveCb = $('inputSaveProfile');
    const user = getActiveUser();
    if (!hint) return;
    if (user) {
      const count = getUserChartsCount(user.email);
      if (editingChartId) {
        hint.textContent = `(Đang chỉnh sửa bản đồ sao đã lưu của ${user.name || user.email} — thông tin mới sẽ ghi đè trực tiếp vào lá số này)`;
        if (saveCb) saveCb.checked = true;
      } else if (user.role === 'admin') {
        hint.textContent = `(Admin: ${user.name || user.email} · Đã lưu ${count} bản đồ sao — không giới hạn số lượng)`;
      } else if (count >= MAX_CHARTS_PER_USER) {
        hint.textContent = `(Tài khoản ${user.email} đã đạt giới hạn tối đa ${MAX_CHARTS_PER_USER}/${MAX_CHARTS_PER_USER} bản đồ sao. Hãy xóa hoặc bấm "Sửa" lá số cũ trong "Hồ sơ")`;
        if (saveCb) saveCb.checked = false;
      } else {
        hint.textContent = `(Đang đăng nhập: ${user.name || user.email} · Đã lưu ${count}/${MAX_CHARTS_PER_USER} bản đồ sao — thông tin sinh sẽ được lưu vào tài khoản của bạn)`;
      }
    } else {
      hint.textContent = `(Mỗi tài khoản email được lưu tối đa ${MAX_CHARTS_PER_USER} bản đồ sao. Nếu chưa đăng nhập, hệ thống sẽ mở bước tạo tài khoản)`;
    }
  }

  function saveBirthProfileToUser(email, payload) {
    if (!email || !payload) return { ok: false, reason: 'invalid' };
    const emailKey = email.toLowerCase();
    const accounts = loadAccounts();
    let idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    if (idx === -1) {
      const active = getActiveUser();
      if (!active || !active.email || active.email.toLowerCase() !== emailKey) {
        return { ok: false, reason: 'not_found' };
      }
      accounts.unshift({
        uid: active.uid || '',
        name: active.name || 'Khách Lữ Hành',
        email: emailKey,
        role: active.role || 'customer',
        charts: []
      });
      idx = 0;
    }

    accounts[idx].charts = dedupeChartsList(accounts[idx].charts || []);
    const sameCoordIdx = accounts[idx].charts.findIndex((c) => isSameBirthCoord(c, payload));
    if (sameCoordIdx !== -1) {
      const existing = accounts[idx].charts[sameCoordIdx];
      const keepName =
        payload.name && payload.name !== 'Khách Lữ Hành Vũ Trụ'
          ? payload.name
          : existing.name || payload.name;
      accounts[idx].charts[sameCoordIdx] = {
        ...existing,
        ...payload,
        name: keepName,
        id: existing.id || 'chart_' + Date.now(),
        savedAt: new Date().toLocaleDateString('vi-VN')
      };
      saveAccounts(accounts);
      const syncPromise = syncAccountToFirebase(accounts[idx]);
      syncSaveCheckboxHint();
      return { ok: true, updated: true, count: accounts[idx].charts.length, syncPromise };
    }

    const isAdminAccount = accounts[idx].role === 'admin' || getActiveUser()?.role === 'admin';
    if (!isAdminAccount && accounts[idx].charts.length >= MAX_CHARTS_PER_USER) {
      return {
        ok: false,
        reason: 'limit_reached',
        message: `Mỗi khách hàng (email) chỉ được lưu tối đa ${MAX_CHARTS_PER_USER} bản đồ sao. Bạn đã lưu đủ ${MAX_CHARTS_PER_USER}/${MAX_CHARTS_PER_USER} bản đồ sao, vui lòng xóa bớt 1 bản đồ sao cũ trước khi lưu mới.`
      };
    }

    const chartEntry = {
      id: 'chart_' + Date.now(),
      savedAt: new Date().toLocaleDateString('vi-VN'),
      ...payload
    };
    accounts[idx].charts.unshift(chartEntry);
    saveAccounts(accounts);
    const syncPromise = syncAccountToFirebase(accounts[idx]);
    syncSaveCheckboxHint();
    return { ok: true, count: accounts[idx].charts.length, syncPromise };
  }

  function updateChartForUser(email, chartId, payload) {
    if (!email || !chartId || !payload) return { ok: false, reason: 'invalid' };
    const emailKey = email.toLowerCase();
    const accounts = loadAccounts();
    const idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    if (idx === -1 || !Array.isArray(accounts[idx].charts)) {
      return saveBirthProfileToUser(email, payload);
    }

    const chartIdx = accounts[idx].charts.findIndex((c, i) => (c.id || `chart_${i}`) === chartId);
    if (chartIdx === -1) {
      return saveBirthProfileToUser(email, payload);
    }

    accounts[idx].charts[chartIdx] = {
      ...accounts[idx].charts[chartIdx],
      ...payload,
      id: chartId,
      savedAt: new Date().toLocaleDateString('vi-VN')
    };
    editingChartId = null;
    saveAccounts(accounts);
    const syncPromise = syncAccountToFirebase(accounts[idx]);
    syncSaveCheckboxHint();
    return { ok: true, updated: true, count: accounts[idx].charts.length, syncPromise };
  }

  function deleteChartFromUser(email, chartId) {
    if (!email || !chartId) return;
    const accounts = loadAccounts();
    const idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === email.toLowerCase());
    if (idx !== -1 && Array.isArray(accounts[idx].charts)) {
      accounts[idx].charts = accounts[idx].charts.filter((c, i) => (c.id || `chart_${i}`) !== chartId);
      saveAccounts(accounts);
      syncAccountToFirebase(accounts[idx]);
      syncSaveCheckboxHint();
    }
  }

  function populateBirthModalForm(chartData) {
    if (!chartData) return;
    if ($('inputName')) $('inputName').value = chartData.name || '';
    if ($('inputGender')) $('inputGender').value = chartData.gender || 'female';
    if ($('inputDay')) $('inputDay').value = chartData.day || 15;
    if ($('inputMonth')) $('inputMonth').value = String(chartData.month || 10);
    if ($('inputYear')) $('inputYear').value = chartData.year || 1998;
    if ($('inputHour')) $('inputHour').value = chartData.hour ?? 14;
    if ($('inputMinute')) $('inputMinute').value = chartData.minute ?? 30;
    if ($('inputPlaceName')) $('inputPlaceName').value = chartData.placeName || 'TP. Hồ Chí Minh, Việt Nam';
    if ($('inputLatitude')) $('inputLatitude').value = chartData.latitude || 10.7769;
    if ($('inputLongitude')) $('inputLongitude').value = chartData.longitude || 106.7009;
    if (window.AstrolishVNLocations && $('inputPresetPlace')) {
      const cleanName = String(chartData.placeName || '').replace(', Việt Nam', '').trim();
      const matched = window.AstrolishVNLocations.find(cleanName);
      if (matched) {
        $('inputPresetPlace').value = matched.optionValue;
        $('inputPresetPlace').dispatchEvent(new Event('change'));
      }
    }
  }

  window.AstrolishAccount = {
    MAX_CHARTS_PER_USER,
    getActiveUser,
    getUserChartsCount,
    saveBirthProfileToUser,
    updateChartForUser,
    getEditingChartId: () => editingChartId,
    openAccountWithMessage(message) {
      closeModal();
      openAccountModal('login', false);
      showAccUserNotice(message, true);
    },
    requireAccountForSaving(payload) {
      pendingBirthPayload = payload;
      closeModal();
      openAccountModal('register', true);
    }
  };

  const openModal = (keepEditingState = false) => {
    if (modal) {
      if (keepEditingState !== true) {
        editingChartId = null;
      }
      const calcBtnSpan = $('btnCalculateChart')?.querySelector('span');
      if (calcBtnSpan) {
        calcBtnSpan.textContent = editingChartId
          ? '✦ LƯU THAY ĐỔI & XEM BẢN ĐỒ SAO ✦'
          : '✦ TRA CỨU BẢN ĐỒ SAO ✦';
      }
      syncSaveCheckboxHint();
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    }
  };
  const closeModal = () => {
    if (modal) {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    }
  };

  function switchAccountTab(tabName) {
    const loginForm = $('gcLoginForm');
    const regForm = $('gcRegisterForm');
    const msgEl = $('gcAccMessage');
    if (msgEl) msgEl.hidden = true;
    document.querySelectorAll('.gc-acc-tab').forEach((t) => {
      t.classList.toggle('is-active', t.getAttribute('data-acc-tab') === tabName);
    });
    if (loginForm) loginForm.hidden = tabName !== 'login';
    if (regForm) regForm.hidden = tabName !== 'register';
  }

  function renderAccountDashboard() {
    const user = getActiveUser();
    const guestView = $('gcAccGuestView');
    const userView = $('gcAccUserView');
    const banner = $('gcAccPendingBanner');
    if (!guestView || !userView) return;

    if (!user) {
      guestView.hidden = false;
      userView.hidden = true;
      return;
    }

    guestView.hidden = true;
    userView.hidden = false;
    if (banner) banner.hidden = true;

    const roleBadge = $('gcAccRoleBadge');
    const welcomeName = $('gcAccWelcomeName');
    const emailLine = $('gcAccUserEmail');
    const savedList = $('gcAccSavedList');

    const isAdmin = user.role === 'admin';
    if (roleBadge) {
      roleBadge.textContent = isAdmin ? '✦ QUẢN TRỊ VIÊN (ADMIN)' : '✦ TÀI KHOẢN KHÁCH HÀNG';
      roleBadge.classList.toggle('is-admin', isAdmin);
    }
    if (welcomeName) {
      if (isAdmin) {
        welcomeName.innerHTML =
          '<span class="gc-acc-welcome-prefix">QUẢN TRỊ HỆ THỐNG</span><span class="gc-acc-welcome-name">BẢNG QUẢN TRỊ DỮ LIỆU SINH</span>';
        welcomeName.title = 'BẢNG QUẢN TRỊ DỮ LIỆU SINH';
      } else {
        const displayName = (user.name || 'BẠN').toUpperCase();
        const safeDisplay = displayName
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        welcomeName.innerHTML = `<span class="gc-acc-welcome-prefix">HỒ SƠ CỦA</span><span class="gc-acc-welcome-name">${safeDisplay}</span>`;
        welcomeName.title = `HỒ SƠ CỦA ${displayName}`;
      }
      // Tự động co nhẹ cỡ chữ nếu tên tài khoản quá dài để luôn hiển thị trọn vẹn trên đúng 1 dòng
      requestAnimationFrame(() => {
        const nameEl = welcomeName.querySelector('.gc-acc-welcome-name');
        if (!nameEl) return;
        nameEl.style.fontSize = '';
        const maxW = welcomeName.clientWidth;
        if (maxW > 0 && nameEl.scrollWidth > maxW) {
          const curSize = parseFloat(window.getComputedStyle(nameEl).fontSize) || 18;
          const fitted = Math.max(11, Math.floor((curSize * maxW) / nameEl.scrollWidth));
          nameEl.style.fontSize = `${fitted}px`;
        }
      });
    }
    if (emailLine) {
      emailLine.textContent = isAdmin
        ? 'Quản lý toàn bộ tài khoản khách hàng và dữ liệu ngày giờ sinh đã lưu trên hệ thống.'
        : `Tài khoản: ${user.email}`;
    }

    if (!savedList) return;
    const accounts = loadAccounts();

    if (isAdmin) {
      const newChartBtnEl = $('gcAccNewChartBtn');
      if (newChartBtnEl) {
        newChartBtnEl.textContent = '+ LẬP & LƯU LÁ SỐ MỚI (KHÔNG GIỚI HẠN)';
        newChartBtnEl.classList.remove('is-disabled');
      }

      const allCharts = [];
      accounts.forEach((acc) => {
        (acc.charts || []).forEach((c) => {
          allCharts.push({ accountEmail: acc.email, accountName: acc.name, ...c });
        });
      });

      const adminShortcutHTML = `
        <div class="gc-acc-card" style="border-color: rgba(244, 180, 26, 0.45); background: rgba(244, 180, 26, 0.06); margin-bottom: 14px;">
          <div class="gc-acc-card__info">
            <strong style="color: #f4b41a;">✦ TRANG QUẢN TRỊ ĐƠN ĐĂNG KÝ GIẢI MÃ (ADMIN DASHBOARD)</strong>
            <span>Quản lý danh sách đơn đăng ký, doanh thu và cập nhật trạng thái xử lý đơn hàng.</span>
          </div>
          <a href="/admin.html" class="gc-acc-open-chart" style="text-decoration: none; display: inline-flex; align-items: center;">MỞ DASHBOARD →</a>
        </div>
      `;

      if (!accounts.length) {
        savedList.innerHTML = `
          ${adminShortcutHTML}
          <div class="gc-acc-empty">Chưa có tài khoản khách hàng nào đăng ký lưu dữ liệu sinh.</div>
        `;
        return;
      }

      savedList.innerHTML = `
        ${adminShortcutHTML}
        <div class="gc-acc-section-head">DANH SÁCH KHÁCH HÀNG &amp; HỒ SƠ ĐÃ LƯU (${accounts.length} TÀI KHOẢN · ${allCharts.length} LÁ SỐ)</div>
        ${accounts
          .map((acc) => {
            const charts = acc.charts || [];
            const roleTag = acc.role === 'admin' ? ' · <b style="color:#f4b41a">ADMIN</b>' : '';
            return `
              <div class="gc-acc-card">
                <div class="gc-acc-card__info">
                  <strong>${acc.name} <small>(${acc.email}${roleTag})</small></strong>
                  <span>Đã lưu ${charts.length} hồ sơ bản đồ sao</span>
                  ${charts
                    .map((c, idx) => {
                      const cid = c.id || `chart_${idx}`;
                      return `<div class="gc-acc-subchart" style="display:flex; align-items:center; justify-content:space-between; gap:8px;">
                        <span>✦ <b>${c.name}</b> — ${String(c.day).padStart(2, '0')}/${String(c.month).padStart(2, '0')}/${c.year} ${String(c.hour).padStart(2, '0')}:${String(c.minute).padStart(2, '0')} · ${c.placeName}</span>
                        <button type="button" class="gc-acc-admin-del-chart" data-owner-email="${acc.email}" data-chart-id="${cid}" title="Xóa lá số này" style="padding: 2px 7px; border-radius: 6px; border: 1px solid rgba(255, 107, 107, 0.35); background: rgba(255, 107, 107, 0.1); color: #ff8a8a; font-size: 11px;">✕</button>
                      </div>`;
                    })
                    .join('')}
                </div>
                ${
                  charts[0]
                    ? `<button type="button" class="gc-acc-open-chart" data-chart='${JSON.stringify(charts[0]).replace(/'/g, '&#39;')}'>MỞ LÁ SỐ →</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      `;
    } else {
      const currentAcc = accounts.find((a) => a.email && a.email.toLowerCase() === user.email.toLowerCase());
      const charts = currentAcc?.charts || [];
      const isFull = charts.length >= MAX_CHARTS_PER_USER;

      const newChartBtnEl = $('gcAccNewChartBtn');
      if (newChartBtnEl) {
        newChartBtnEl.textContent = isFull
          ? `ĐÃ ĐẠT TỐI ĐA ${MAX_CHARTS_PER_USER}/${MAX_CHARTS_PER_USER} LÁ SỐ`
          : `+ LẬP & LƯU LÁ SỐ MỚI (${charts.length}/${MAX_CHARTS_PER_USER})`;
        newChartBtnEl.classList.toggle('is-disabled', isFull);
      }

      if (!charts.length) {
        savedList.innerHTML = `
          <div class="gc-acc-empty">
            Bạn chưa lưu bản đồ sao nào trong tài khoản (tối đa ${MAX_CHARTS_PER_USER} bản đồ sao / email). Hãy bấm <strong>"+ Lập &amp; Lưu lá số mới"</strong> để tạo và lưu trữ dữ liệu sinh của bạn.
          </div>
        `;
        return;
      }

      savedList.innerHTML = `
        <div class="gc-acc-section-head">
          <span>DỮ LIỆU BẢN ĐỒ SAO ĐÃ LƯU</span>
          ${isFull ? `<span class="gc-acc-limit-tag">Đã đạt giới hạn 3 bản đồ sao · Bạn có thể Sửa hoặc Xóa lá số bên dưới</span>` : ''}
        </div>
        ${charts
          .map((c, idx) => {
            const chartId = c.id || `chart_${idx}`;
            const safeChartObj = { ...c, id: chartId };
            const serialized = JSON.stringify(safeChartObj).replace(/'/g, '&#39;');
            const safeName = String(c.name || 'Bản đồ sao').replace(/"/g, '&quot;');
            const matchedOrder = findMatchingOrderForChart(c, currentAcc?.orders || []);
            const orderBadgeHtml = matchedOrder
              ? `<span style="display:inline-flex;align-items:center;gap:6px;margin-top:4px;font-family:var(--f-mono);font-size:11px;color:#4ecdc4;">✦ Đã đăng ký giải mã (${matchedOrder.invoiceCode})</span>`
              : '';
            return `
          <div class="gc-acc-card">
            <div class="gc-acc-card__info">
              <strong>✦ ${c.name}</strong>
              <span>Ngày sinh: ${String(c.day).padStart(2, '0')}/${String(c.month).padStart(2, '0')}/${c.year} lúc ${String(c.hour).padStart(2, '0')}:${String(c.minute).padStart(2, '0')} · Nơi sinh: ${c.placeName}</span>
              ${orderBadgeHtml}
            </div>
            <div class="gc-acc-card__btns" style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="gc-acc-open-chart" data-chart='${serialized}'>XEM BẢN ĐỒ SAO →</button>
              <button type="button" class="gc-acc-edit-chart" data-chart-id="${chartId}" data-chart='${serialized}' title="Sửa thông tin bản đồ sao này" style="padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(244, 180, 26, 0.45); background: rgba(244, 180, 26, 0.12); color: #f4b41a; font-family: var(--f-mono); font-size: 11px; font-weight: 600;">✎ SỬA</button>
              <button type="button" class="gc-acc-del-chart" data-chart-id="${chartId}" data-chart-name="${safeName}" title="Xóa bản đồ sao này" style="padding: 8px 12px; border-radius: 8px; border: 1px solid rgba(255, 107, 107, 0.4); background: rgba(255, 107, 107, 0.12); color: #ff6b6b; font-family: var(--f-mono); font-size: 11px; font-weight: 600;">🗑 XÓA</button>
            </div>
          </div>`;
          })
          .join('')}
      `;
    }
  }

  function openAccountModal(defaultTab = 'login', isFromPendingSave = false) {
    if (!accModal) return;
    const banner = $('gcAccPendingBanner');
    if (banner) banner.hidden = !isFromPendingSave;

    if (pendingBirthPayload && $('accRegName') && !$('accRegName').value) {
      $('accRegName').value = pendingBirthPayload.name || '';
    }

    switchAccountTab(defaultTab);
    renderAccountDashboard();
    accModal.classList.add('is-open');
    accModal.setAttribute('aria-hidden', 'false');

    // Đồng bộ ngầm dữ liệu mới nhất từ Firebase Firestore về
    const activeUser = getActiveUser();
    const fb = window.AstrolishFirebase;
    if (activeUser && activeUser.role === 'admin') {
      pullAllAccountsFromFirebase().then(() => {
        renderAccountDashboard();
      });
    } else if (fb?.auth?.currentUser) {
      syncSingleUserFromFirebase(fb.auth.currentUser).then((accObj) => {
        if (accObj) {
          setActiveUser({
            uid: fb.auth.currentUser.uid,
            name: accObj.name,
            email: accObj.email,
            role: accObj.role
          });
        }
        renderAccountDashboard();
      });
    }
  }

  function closeAccountModal() {
    if (!accModal) return;
    accModal.classList.remove('is-open');
    accModal.setAttribute('aria-hidden', 'true');
  }

  const secondaryBtn = $('gcSecondary');
  const closeBtn = $('gcModalClose');
  const accCloseBtn = $('gcAccountModalClose');

  if (secondaryBtn) secondaryBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (accCloseBtn) accCloseBtn.addEventListener('click', closeAccountModal);

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  if (accModal) {
    accModal.addEventListener('click', (e) => {
      if (e.target === accModal) closeAccountModal();
    });
  }

  document.querySelectorAll('.gc-acc-tab').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      switchAccountTab(tabBtn.getAttribute('data-acc-tab'));
    });
  });

  function showAccMsg(text, isError = true) {
    const msgEl = $('gcAccMessage');
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = 'gc-acc-msg ' + (isError ? 'is-err' : 'is-ok');
    msgEl.hidden = false;
  }

  function showAccUserNotice(text, isError = true) {
    const savedList = $('gcAccSavedList');
    if (!savedList) return;
    const oldNotice = savedList.querySelector('.gc-acc-inline-notice');
    if (oldNotice) oldNotice.remove();
    const div = document.createElement('div');
    div.className = 'gc-acc-msg gc-acc-inline-notice ' + (isError ? 'is-err' : 'is-ok');
    div.textContent = text;
    savedList.prepend(div);
  }

  function getFirebaseAuthErrorMessage(err, mode = 'login') {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-email':
        return 'Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Email hoặc mật khẩu chưa chính xác. Nếu chưa có tài khoản, hãy chuyển sang tab "Tạo tài khoản mới".';
      case 'auth/email-already-in-use':
        return 'Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.';
      case 'auth/weak-password':
        return 'Mật khẩu quá yếu. Vui lòng nhập mật khẩu có ít nhất 6 ký tự.';
      case 'auth/user-disabled':
        return 'Tài khoản này đã bị vô hiệu hóa.';
      case 'auth/too-many-requests':
        return 'Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.';
      case 'auth/network-request-failed':
        return 'Lỗi kết nối mạng tới máy chủ xác thực. Vui lòng thử lại.';
      default:
        return mode === 'register'
          ? 'Không thể tạo tài khoản. Vui lòng kiểm tra thông tin và thử lại.'
          : 'Đăng nhập không thành công. Vui lòng kiểm tra lại email và mật khẩu.';
    }
  }

  async function completePendingBirthRedirect(userEmail) {
    if (!pendingBirthPayload) return false;
    const payload = pendingBirthPayload;
    pendingBirthPayload = null;
    const res = saveBirthProfileToUser(userEmail, payload);
    if (res && !res.ok && res.reason === 'limit_reached') {
      renderAccountDashboard();
      showAccUserNotice(res.message, true);
      return true;
    }
    if (res && res.syncPromise) {
      await res.syncPromise;
    }
    try {
      sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(payload));
    } catch (_) {}
    const qs = new URLSearchParams(payload).toString();
    window.location.href = `/ban-do-sao.html?${qs}`;
    return true;
  }

  const loginForm = $('gcLoginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = ($('accLoginId')?.value || '').trim();
      const pass = $('accLoginPass')?.value || '';
      const submitBtn = loginForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn?.querySelector('span');
      const originalLabel = submitSpan ? submitSpan.textContent : '';
      const modalBox = accModal?.querySelector('.gc-modal__box');

      if (!email || !pass) {
        showAccMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = '✦ ĐANG ĐĂNG NHẬP...';
      window.AstrolishAuthLoader?.show(
        modalBox,
        'ĐANG XÁC THỰC TÀI KHOẢN...',
        'Đang kết nối vệ tinh The Astrolish để mở khóa hồ sơ của bạn.'
      );
      isAuthActionInProgress = true;

      try {
        const fb = await waitForFirebase(2500);
        if (!fb || !fb.auth || !fb.signInWithEmailAndPassword) {
          showAccMsg('Hệ thống xác thực Firebase chưa sẵn sàng. Vui lòng tải lại trang.');
          return;
        }

        const cred = await fb.signInWithEmailAndPassword(fb.auth, email, pass);
        window.AstrolishAuthLoader?.show(
          modalBox,
          'XÁC THỰC THÀNH CÔNG!',
          'Đang mở khóa dữ liệu hồ sơ bản đồ sao...'
        );
        const accObj = await syncSingleUserFromFirebase(cred.user, '', { fastTimeoutMs: 1500 });
        const resolvedRole = accObj?.role === 'admin' ? 'admin' : 'customer';
        const activeUser = {
          uid: cred.user.uid,
          name:
            accObj?.name ||
            cred.user.displayName ||
            (resolvedRole === 'admin' ? 'Quản Trị Viên' : (cred.user.email || email).split('@')[0]),
          email: accObj?.email || (cred.user.email || email).toLowerCase(),
          role: resolvedRole
        };
        setActiveUser(activeUser);

        // Nếu đăng nhập bằng tài khoản Admin -> tự động mở trang Admin Dashboard trong tab mới
        let adminTabBlocked = false;
        if (activeUser.role === 'admin') {
          const adminWin = window.open('/admin.html', '_blank', 'noopener');
          if (!adminWin) adminTabBlocked = true;
        }

        if (await completePendingBirthRedirect(activeUser.email)) return;
        renderAccountDashboard();
        if (activeUser.role === 'admin') {
          showAccUserNotice(
            adminTabBlocked
              ? '✦ Đăng nhập Admin thành công! Trình duyệt đang chặn tự mở tab mới — bạn hãy bấm nút "MỞ DASHBOARD →" bên dưới nhé.'
              : '✦ Đăng nhập Admin thành công! Trang Quản Trị (Admin Dashboard) đã được tự động mở trong tab mới.',
            false
          );
        }
      } catch (err) {
        showAccMsg(getFirebaseAuthErrorMessage(err, 'login'));
      } finally {
        isAuthActionInProgress = false;
        window.AstrolishAuthLoader?.hide(modalBox);
        if (submitBtn) submitBtn.disabled = false;
        if (submitSpan && originalLabel) submitSpan.textContent = originalLabel;
      }
    });
  }

  const regForm = $('gcRegisterForm');
  if (regForm) {
    regForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = ($('accRegName')?.value || '').trim();
      const email = ($('accRegEmail')?.value || '').trim();
      const pass = $('accRegPass')?.value || '';
      const confirm = $('accRegPassConfirm')?.value || '';
      const modalBox = accModal?.querySelector('.gc-modal__box');

      if (pass !== confirm) {
        showAccMsg('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại.');
        return;
      }
      if (pass.length < 6) {
        showAccMsg('Mật khẩu tài khoản phải có tối thiểu 6 ký tự.');
        return;
      }

      const submitBtn = regForm.querySelector('button[type="submit"]');
      const submitSpan = submitBtn?.querySelector('span');
      const originalLabel = submitSpan ? submitSpan.textContent : '';
      if (submitBtn) submitBtn.disabled = true;
      if (submitSpan) submitSpan.textContent = '✦ ĐANG TẠO TÀI KHOẢN...';
      window.AstrolishAuthLoader?.show(
        modalBox,
        'ĐANG KHỞI TẠO TÀI KHOẢN...',
        'Đang thiết lập trạm lưu trữ bản đồ sao dành riêng cho bạn.'
      );
      isAuthActionInProgress = true;

      try {
        const fb = await waitForFirebase(2500);
        if (!fb || !fb.auth || !fb.createUserWithEmailAndPassword) {
          showAccMsg('Hệ thống xác thực Firebase chưa sẵn sàng. Vui lòng tải lại trang.');
          return;
        }

        const cred = await fb.createUserWithEmailAndPassword(fb.auth, email, pass);
        const emailKey = (cred.user.email || email).toLowerCase();
        const newAcc = {
          uid: cred.user.uid,
          name: name || 'Khách Lữ Hành',
          email: emailKey,
          role: 'customer',
          registeredVia: 'web',
          createdAt: new Date().toISOString(),
          charts: []
        };
        upsertLocalAccount(newAcc);
        // Đảm bảo tạo mới hồ sơ role: 'customer', registeredVia: 'web' lên Firestore
        await Promise.race([
          syncAccountToFirebase(newAcc, { isNewCustomer: true }),
          new Promise((resolve) => setTimeout(resolve, 3500))
        ]);

        const activeUser = {
          uid: cred.user.uid,
          name: newAcc.name,
          email: newAcc.email,
          role: newAcc.role
        };
        setActiveUser(activeUser);

        if (await completePendingBirthRedirect(newAcc.email)) return;
        renderAccountDashboard();
      } catch (err) {
        showAccMsg(getFirebaseAuthErrorMessage(err, 'register'));
      } finally {
        isAuthActionInProgress = false;
        window.AstrolishAuthLoader?.hide(modalBox);
        if (submitBtn) submitBtn.disabled = false;
        if (submitSpan && originalLabel) submitSpan.textContent = originalLabel;
      }
    });
  }

  const logoutBtn = $('gcAccLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      isAuthActionInProgress = true;
      try {
        const fb = await waitForFirebase(1500);
        if (fb && fb.auth && fb.signOut) {
          await fb.signOut(fb.auth);
        }
      } catch (_) {
      } finally {
        isAuthActionInProgress = false;
        try {
          sessionStorage.removeItem('astrolish_natal_payload');
          sessionStorage.removeItem('astrolish_natal_result');
          sessionStorage.removeItem('astrolish_order_chart_ctx');
        } catch (_) {}
        setActiveUser(null);
        renderAccountDashboard();
        switchAccountTab('login');
      }
    });
  }

  function initFirebaseAuthSync() {
    const fb = window.AstrolishFirebase;
    if (!fb || !fb.auth || !fb.onAuthStateChanged) return;
    fb.onAuthStateChanged(fb.auth, async (fbUser) => {
      if (isAuthActionInProgress) return;
      if (fbUser && fbUser.email) {
        const accObj = await syncSingleUserFromFirebase(fbUser);
        if (accObj) {
          setActiveUser({
            uid: fbUser.uid,
            name: accObj.name,
            email: accObj.email,
            role: accObj.role
          });
        }
      } else {
        setActiveUser(null);
      }
      if (accModal && accModal.classList.contains('is-open')) {
        renderAccountDashboard();
      }
    });
  }

  if (window.AstrolishFirebase) {
    initFirebaseAuthSync();
  } else {
    window.addEventListener('astrolish-firebase-ready', initFirebaseAuthSync, { once: true });
  }

  const newChartBtn = $('gcAccNewChartBtn');
  if (newChartBtn) {
    newChartBtn.addEventListener('click', () => {
      const user = getActiveUser();
      if (user && user.role !== 'admin') {
        const count = getUserChartsCount(user.email);
        if (count >= MAX_CHARTS_PER_USER) {
          showAccUserNotice(
            `Tài khoản của bạn đã đạt giới hạn tối đa ${MAX_CHARTS_PER_USER} bản đồ sao. Vui lòng xóa bớt 1 bản đồ sao bên dưới trước khi tạo mới.`,
            true
          );
          return;
        }
      }
      closeAccountModal();
      const saveCb = $('inputSaveProfile');
      if (saveCb) saveCb.checked = true;
      openModal();
    });
  }

  const savedListEl = $('gcAccSavedList');
  if (savedListEl) {
    savedListEl.addEventListener('click', (e) => {
      const delBtn = e.target.closest('.gc-acc-del-chart');
      if (delBtn) {
        const user = getActiveUser();
        const chartId = delBtn.getAttribute('data-chart-id');
        const chartName = delBtn.getAttribute('data-chart-name') || 'này';
        if (user && chartId) {
          if (confirm(`Bạn có chắc chắn muốn xóa bản đồ sao "${chartName}" khỏi danh sách đã lưu không?`)) {
            deleteChartFromUser(user.email, chartId);
            renderAccountDashboard();
            showAccUserNotice(`✦ Đã xóa bản đồ sao "${chartName}" khỏi danh sách của bạn.`, false);
          }
        }
        return;
      }

      const editBtn = e.target.closest('.gc-acc-edit-chart');
      if (editBtn) {
        try {
          const chartPayload = JSON.parse(editBtn.getAttribute('data-chart'));
          editingChartId = editBtn.getAttribute('data-chart-id') || chartPayload.id;
          populateBirthModalForm(chartPayload);
          const saveCb = $('inputSaveProfile');
          if (saveCb) saveCb.checked = true;
          closeAccountModal();
          openModal(true);
        } catch (_) {}
        return;
      }

      const adminDelBtn = e.target.closest('.gc-acc-admin-del-chart');
      if (adminDelBtn) {
        const ownerEmail = adminDelBtn.getAttribute('data-owner-email');
        const chartId = adminDelBtn.getAttribute('data-chart-id');
        if (ownerEmail && chartId && confirm('Xóa bản đồ sao này khỏi tài khoản?')) {
          deleteChartFromUser(ownerEmail, chartId);
          renderAccountDashboard();
        }
        return;
      }

      const btn = e.target.closest('.gc-acc-open-chart');
      if (!btn) return;
      try {
        const chartPayload = JSON.parse(btn.getAttribute('data-chart'));
        sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(chartPayload));

        // Kiểm tra xem bản đồ sao này đã có hồ sơ đăng ký giải mã nào chưa (cả localStorage lẫn đơn đã đồng bộ từ Firestore)
        const matchedOrder = findMatchingOrderForChart(chartPayload);

        const qsObj = {
          name: chartPayload.name,
          gender: chartPayload.gender || 'female',
          day: chartPayload.day,
          month: chartPayload.month,
          year: chartPayload.year,
          hour: chartPayload.hour,
          minute: chartPayload.minute,
          placeName: chartPayload.placeName,
          latitude: chartPayload.latitude,
          longitude: chartPayload.longitude,
          timezone: chartPayload.timezone || 7
        };
        if (matchedOrder) {
          qsObj.fromOrder = '1';
          qsObj.orderCode = matchedOrder.invoiceCode;
          if (matchedOrder.docId) qsObj.orderId = matchedOrder.docId;
        }
        const qs = new URLSearchParams(qsObj).toString();
        window.location.href = `/ban-do-sao.html?${qs}`;
      } catch (_) {}
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeAccountModal();
    }
  });

  // Action dock click listeners (1. LỘ TRÌNH -> 2. NGHỊCH HÀNH -> 3. TRẠM KIẾN THỨC -> 4. HỒ SƠ)
  const dock = document.querySelector('.gc-dock');
  if (dock) {
    dock.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      document.querySelectorAll('.gc-dock button').forEach((b) => b.classList.toggle('is-on', b === btn));
      const act = btn.dataset.act;
      if (act === 'journey') {
        window.location.href = '/theo-doi-don-hang.html';
      } else if (act === 'chart') {
        openModal();
      } else if (act === 'retrogrades') {
        window.location.href = '/nghich-hanh.html';
      } else if (act === 'knowledge') {
        window.location.href = '/tram-kien-thuc.html';
      } else if (act === 'my-chart') {
        openAccountModal('login', false);
      }
    });
  }

  /* ==========================================================================
   * 9. KẾT NỐI SKY EPHEMERIS VÀ MARQUEE TICKER (100vw)
   * ========================================================================== */
  function renderTicker(planets) {
    const track = $('gcTickerTrack');
    if (!track) return;

    const html = planets.map((p, i) =>
      `<span class="gc-ticker__item"><b>${p.symbol}${MONO}</b> ${p.degree}°${String(p.minute).padStart(2, '0')}' <b>${p.signSymbol}${MONO}</b></span>` +
      (i < planets.length - 1 ? `<span class="gc-ticker__sep">✦${MONO}</span>` : '')
    ).join('') + `<span class="gc-ticker__sep">✦${MONO}</span>`;

    const wrapper = document.createElement('div');
    wrapper.style.display = 'flex';
    wrapper.innerHTML = html;
    track.innerHTML = '';
    track.appendChild(wrapper);

    const unitWidth = wrapper.getBoundingClientRect().width || 1;
    const repeats = Math.max(2, Math.ceil(window.innerWidth / unitWidth) + 1);
    const fullSequence = html.repeat(repeats);

    track.innerHTML = `
      <div style="display:flex">${fullSequence}</div>
      <div style="display:flex" aria-hidden="true">${fullSequence}</div>
    `;
    track.style.animationDuration = `${Math.max(65, (unitWidth * repeats) / 35)}s`;
  }

  async function loadSkyData() {
    try {
      const res = await fetch('/api/astrology/current-transits');
      const json = await res.json();
      if (json.success && json.data && json.data.planets) {
        json.data.planets.forEach((p) => {
          const id = String(p.id).toLowerCase();
          liveCoords[id] = {
            deg: p.degree,
            min: p.minute,
            sign: p.signNameVi,
            signSymbol: p.signSymbol,
            retro: !!p.isRetrograde
          };
        });
        renderTicker(json.data.planets);

        const currentKey = ORDER[activeIndex];
        const currentCoord = liveCoords[currentKey];
        if (currentCoord) {
          const formatted = `${currentCoord.deg}°${String(currentCoord.min).padStart(2, '0')}' ${currentCoord.sign}`;
          if (dialogCoord) dialogCoord.textContent = formatted;
          if (dialogQueue.length > 1) {
            dialogQueue[1] = `Vị trí thiên văn thời gian thực: ${formatted}${currentCoord.retro ? ' (Nghịch hành)' : ' (Thuận hành)'}.`;
          }
        }
      }
    } catch (_) {
      const fallbackList = ORDER.map((k) => ({
        symbol: PLANET_META[k].g,
        degree: liveCoords[k]?.deg ?? 0,
        minute: liveCoords[k]?.min ?? 0,
        signSymbol: liveCoords[k]?.signSymbol || '♈'
      }));
      renderTicker(fallbackList);
    }
  }

  /* ==========================================================================
   * 10. SECTION 2 (QUOTE APPEAR TEXT) & SECTION 3 (PROMPT CTA CARDS)
   * ========================================================================== */
  function initAppearQuoteAndSections() {
    const quoteEl = $('gcAppearQuote');
    if (quoteEl) {
      const rawText = (quoteEl.getAttribute('data-quote') || quoteEl.textContent || '').trim();
      const highlightSet = new Set(
        (quoteEl.getAttribute('data-highlights') || '')
          .split(',')
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      );

      const words = rawText.split(/\s+/);
      quoteEl.innerHTML = words
        .map((w, idx) => {
          const clean = w.replace(/[.,;!?—""''()]/g, '').toLowerCase();
          const isHl = highlightSet.has(clean);
          const delay = Math.min(idx * 38, 1250);
          return `<span class="gc-qword ${isHl ? 'is-accent' : ''}" style="--q-delay:${delay}ms">${w}</span>`;
        })
        .join(' ');
    }

    // Gắn sự kiện click & bàn phím cho các thẻ câu hỏi gợi mở và nút CTA ở Section 3 / Footer
    document.querySelectorAll('[data-prompt-act]').forEach((el) => {
      const trigger = () => {
        const act = el.getAttribute('data-prompt-act');
        if (act === 'retrogrades') {
          window.location.href = '/nghich-hanh.html';
        } else {
          openModal();
        }
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    });

    // IntersectionObserver cho hiệu ứng Appear Text ở Section 2 và Reveal Cards ở Section 3
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
            } else if (entry.boundingClientRect.top > 0) {
              entry.target.classList.remove('is-inview');
            }
          });
        },
        { threshold: 0.18, rootMargin: '0px 0px -60px 0px' }
      );

      const targets = document.querySelectorAll(
        '.gc-sec-quote, .gc-prompts-head, .gc-prompt-card, .gc-cta-banner'
      );
      targets.forEach((t, i) => {
        if (t.classList.contains('gc-prompt-card')) {
          t.style.setProperty('--card-delay', `${(i % 3) * 110}ms`);
        }
        io.observe(t);
      });
    } else {
      document
        .querySelectorAll('.gc-sec-quote, .gc-prompts-head, .gc-prompt-card, .gc-cta-banner')
        .forEach((t) => t.classList.add('is-inview'));
    }

    // Hiệu ứng Curtain Reveal cho bảng Footer nằm ở layer dưới lớp màn .gc-page-curtain
    // + Hiệu ứng chuyển động màu nền nhẹ nhàng giữa các phần trên Trang Chủ khi cuộn xuống
    const curtain = document.querySelector('.gc-page-curtain');
    const footer = $('gcRevealFooter');
    const footerPanel = $('gcFooterPanel');

    if (curtain) {
      const updateHomeScrollBg = () => {
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const maxScroll = Math.max(1, curtain.offsetHeight - window.innerHeight * 0.65);
        const p = Math.max(0, Math.min(1, scrollY / maxScroll));

        // Tính hệ số hòa trộn cho 3 tầng: Hero (t1) -> Quote (t2) -> Prompts CTA (t3)
        const quoteBell = Math.max(0, 1 - Math.abs(p - 0.48) * 2.2);
        const promptRise = Math.max(0, Math.min(1, (p - 0.42) / 0.58));

        curtain.style.setProperty('--home-scroll-p', p.toFixed(3));
        curtain.style.setProperty('--home-quote-glow', quoteBell.toFixed(3));
        curtain.style.setProperty('--home-prompt-glow', promptRise.toFixed(3));
      };

      updateHomeScrollBg();
      window.addEventListener('scroll', updateHomeScrollBg, { passive: true });
      window.addEventListener('resize', updateHomeScrollBg, { passive: true });
    }

    if (curtain && footer) {
      const syncFooterSpace = () => {
        if (window.innerWidth <= 980) {
          curtain.style.removeProperty('--footer-reveal-h');
          if (footerPanel) {
            footerPanel.style.transform = '';
            footerPanel.style.opacity = '';
          }
          return;
        }
        const fh = footer.offsetHeight || 500;
        curtain.style.setProperty('--footer-reveal-h', `${fh}px`);
      };

      const updateFooterParallax = () => {
        if (window.innerWidth <= 980 || !footerPanel) return;
        const fh = footer.offsetHeight || 500;
        const rect = curtain.getBoundingClientRect();
        // Khi đáy của .gc-page-curtain đi lên khỏi đáy viewport, progress tăng từ 0 -> 1
        const uncovered = Math.max(0, Math.min(fh, window.innerHeight - rect.bottom));
        const progress = fh > 0 ? uncovered / fh : 1;
        const yOffset = (1 - progress) * 72;
        const scale = 0.94 + progress * 0.06;
        footerPanel.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
        footerPanel.style.opacity = String((0.35 + progress * 0.65).toFixed(3));
      };

      syncFooterSpace();
      updateFooterParallax();
      window.addEventListener('resize', () => {
        syncFooterSpace();
        updateFooterParallax();
      }, { passive: true });
      window.addEventListener('scroll', updateFooterParallax, { passive: true });
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => {
          syncFooterSpace();
          updateFooterParallax();
        }).observe(footer);
      }
    }
  }

  /* ==========================================================================
   * 11. KHỞI CHẠY HỆ THỐNG
   * ========================================================================== */
  initStarCursor();
  initAppearQuoteAndSections();
  switchPlanet('sun');
  loadSkyData();
  setInterval(loadSkyData, 60000);

  // Hỗ trợ đường dẫn /?tra-cuu=1 từ Trạm Kiến Thức (hoặc các trang con) để mở thẳng bảng nhập ngày giờ sinh
  try {
    const startParams = new URLSearchParams(window.location.search);
    if (startParams.get('tra-cuu') === '1') {
      openModal();
      startParams.delete('tra-cuu');
      const remainQs = startParams.toString();
      const cleanUrl = remainQs ? `${window.location.pathname}?${remainQs}` : window.location.pathname;
      if (window.history && window.history.replaceState) {
        window.history.replaceState({}, '', cleanUrl);
      }
    }
  } catch (_) {}
})();
