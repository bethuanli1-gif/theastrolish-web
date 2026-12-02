/* ==========================================================================
   THE ASTROLISH — TRANG KẾT QUẢ BẢN ĐỒ SAO CÁ NHÂN (/ban-do-sao.html)
   Thiết kế Phẳng Cosmic Noir & Neon Blue + Vòng Tròn Lá Số Placidus SVG
   ========================================================================== */

(function () {
  'use strict';

  const MONO = '\uFE0E';
  const $ = (id) => document.getElementById(id);

  function normalizePlaceKey(place) {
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

  function findMatchingOrderForPayload(payload) {
    if (!payload) return null;
    const targetDate = `${String(payload.year || '').padStart(4, '0')}-${String(payload.month || '').padStart(2, '0')}-${String(payload.day || '').padStart(2, '0')}`;
    const targetTime = `${String(payload.hour ?? '').padStart(2, '0')}:${String(payload.minute ?? '').padStart(2, '0')}`;
    const targetPlace = normalizePlaceKey(payload.placeName);

    const candidates = [];
    try {
      const regRaw = localStorage.getItem('astrolish_registrations_v1');
      if (regRaw) {
        const list = JSON.parse(regRaw);
        if (Array.isArray(list)) candidates.push(...list);
      }
    } catch (_) {}
    try {
      const lastRaw = localStorage.getItem('astrolish_last_order_v1') || sessionStorage.getItem('astrolish_last_order_v1');
      if (lastRaw) candidates.push(JSON.parse(lastRaw));
    } catch (_) {}
    try {
      const activeRaw = localStorage.getItem('astrolish_active_user_v1');
      const accsRaw = localStorage.getItem('astrolish_accounts_v1');
      if (activeRaw && accsRaw) {
        const activeUser = JSON.parse(activeRaw);
        const accs = JSON.parse(accsRaw);
        const myAcc = Array.isArray(accs)
          ? accs.find((a) => a.email && activeUser?.email && a.email.toLowerCase() === activeUser.email.toLowerCase())
          : null;
        if (myAcc && Array.isArray(myAcc.orders)) {
          candidates.push(...myAcc.orders);
        }
      }
    } catch (_) {}

    return (
      candidates.find((ord) => {
        if (!ord || !ord.invoiceCode || ord.status === 'cancelled') return false;
        const ordDate = normalizeDateKey(ord.birthDate);
        const ordTime = normalizeTimeKey(ord.birthTime);
        const ordPlace = normalizePlaceKey(ord.birthPlace);
        const sameDateTime = ordDate === targetDate && ordTime === targetTime;
        if (!sameDateTime) return false;
        return !ordPlace || !targetPlace || ordPlace === targetPlace;
      }) || null
    );
  }

  function getActiveOrderContext(payload) {
    const params = new URLSearchParams(window.location.search);
    const urlFromOrder = params.get('fromOrder') === '1';
    const urlOrderCode = params.get('orderCode') || '';
    const urlOrderId = params.get('orderId') || '';

    let sessionCtx = null;
    try {
      const raw = sessionStorage.getItem('astrolish_order_chart_ctx');
      if (raw) sessionCtx = JSON.parse(raw);
    } catch (_) {}

    const matchesSessionCtx =
      sessionCtx &&
      sessionCtx.fromOrder &&
      payload &&
      Number(sessionCtx.day) === Number(payload.day) &&
      Number(sessionCtx.month) === Number(payload.month) &&
      Number(sessionCtx.year) === Number(payload.year) &&
      Number(sessionCtx.hour) === Number(payload.hour) &&
      Number(sessionCtx.minute) === Number(payload.minute);

    const matchedStoredOrder = findMatchingOrderForPayload(payload);

    if (urlFromOrder || matchesSessionCtx || matchedStoredOrder) {
      const code = urlOrderCode || sessionCtx?.orderCode || matchedStoredOrder?.invoiceCode || '';
      const id = urlOrderId || sessionCtx?.orderId || matchedStoredOrder?.docId || '';
      const qs = new URLSearchParams({
        ...(code ? { code } : {}),
        ...(id ? { id } : {})
      }).toString();
      return {
        isFromOrder: true,
        orderCode: code || '#AST',
        orderId: id,
        trackingUrl: `/theo-doi-don-hang.html${qs ? `?${qs}` : ''}`
      };
    }

    return { isFromOrder: false, orderCode: '', orderId: '', trackingUrl: '' };
  }

  function applyOrderContextToCtas(orderCtx) {
    if (!orderCtx || !orderCtx.isFromOrder) return;
    const deepCtaBtn = $('ncDeepCtaBtn');
    if (deepCtaBtn) {
      deepCtaBtn.href = orderCtx.trackingUrl;
      const spanEl = deepCtaBtn.querySelector('span');
      if (spanEl) {
        spanEl.textContent = `✦ XEM LỘ TRÌNH GIẢI MÃ (${orderCtx.orderCode})`;
      }
    }
    const inlineCta = document.querySelector('.nc-b3-inline-cta');
    if (inlineCta) {
      inlineCta.href = orderCtx.trackingUrl;
      const labelSpan = inlineCta.querySelector('span');
      const actionStrong = inlineCta.querySelector('.nc-b3-inline-cta__action');
      if (labelSpan) {
        labelSpan.textContent = `✦ Bản đồ sao này đã đăng ký giải mã (${orderCtx.orderCode}) — kiểm tra tiến trình giải mã`;
      }
      if (actionStrong) {
        actionStrong.textContent = 'Xem lộ trình giải mã →';
      }
    }
  }

  const SIGN_TRAITS_VI = {
    aries: {
      sunDesc: 'Nguồn năng lượng rực lửa của người mở đường, dấn thân với trái tim dũng cảm và ý chí tiên phong.',
      moonDesc: 'Thế giới cảm xúc nồng nhiệt, phản ứng nhanh nhạy và luôn khao khát sự tự chủ trong tâm hồn.',
      acDesc: 'Phong thái năng động, trực diện đầy sức sống và khí chất tự tin cuốn hút ngay từ ánh nhìn đầu tiên.'
    },
    taurus: {
      sunDesc: 'Tâm hồn yêu cái đẹp, trân trọng sự ổn định và biết cách kiến tạo giá trị bền vững theo năm tháng.',
      moonDesc: 'Cảm xúc ấm áp, chung thủy, tìm thấy bình yên qua những điều giản dị và sự gắn kết chân thật.',
      acDesc: 'Phong thái điềm tĩnh, dịu dàng, mang lại cảm giác an toàn và đáng tin cậy cho người đối diện.'
    },
    gemini: {
      sunDesc: 'Trí tò mò không giới hạn, khả năng kết nối ngôn từ sắc sảo và lăng kính đa chiều thú vị.',
      moonDesc: 'Tâm hồn nhạy bén với tri thức, cần sự sẻ chia trò chuyện và không ngừng làm mới tinh thần.',
      acDesc: 'Thần thái trẻ trung, linh hoạt, sắc bén và dễ dàng bắt nhịp với mọi câu chuyện.'
    },
    cancer: {
      sunDesc: 'Trái tim giàu lòng trắc ẩn, trực giác nhạy bén và tình yêu thương bao bọc những người thân yêu.',
      moonDesc: 'Đời sống nội tâm sâu lắng như thủy triều, lưu giữ trọn vẹn từng kỷ niệm và rung động tinh tế.',
      acDesc: 'Ánh nhìn hiền hòa, gần gũi, dễ khiến người đối diện cảm thấy ấm áp và muốn mở lòng.'
    },
    leo: {
      sunDesc: 'Trái tim ấm áp như Mặt Trời, giàu sức sáng tạo và luôn tỏa sáng bằng bản sắc độc đáo riêng.',
      moonDesc: 'Cảm xúc mãnh liệt, chân thành, hào phóng và khao khát được sẻ chia sự nồng ấm.',
      acDesc: 'Khí chất rạng ngời, đĩnh đạc và nguồn năng lượng tích cực lan tỏa khắp không gian.'
    },
    virgo: {
      sunDesc: 'Tư duy tỉ mỉ, tinh thần trách nhiệm cao và luôn âm thầm hoàn thiện mọi điều bằng sự tận tâm.',
      moonDesc: 'Cảm xúc gửi gắm qua sự quan tâm thực tế, chu đáo và thấu hiểu đến từng chi tiết nhỏ.',
      acDesc: 'Vẻ ngoài thanh lịch, chỉn chu, toát lên nét trí thức và sự điềm đạm cuốn hút.'
    },
    libra: {
      sunDesc: 'Tâm hồn nghệ sĩ yêu sự hài hòa, công bằng và vẻ đẹp tinh tế trong mọi mối quan hệ.',
      moonDesc: 'Nội tâm dịu dàng, yêu sự cân bằng và tìm thấy bình yên khi có sự đồng hành sẻ chia.',
      acDesc: 'Nét duyên dáng tự nhiên, gu thẩm mỹ tinh tế và cách ứng xử khéo léo, lịch thiệp.'
    },
    scorpio: {
      sunDesc: 'Ý chí kiên cường, trực giác thấu suốt bản chất vấn đề và năng lực tái sinh mạnh mẽ.',
      moonDesc: 'Thế giới cảm xúc sâu thẳm, mãnh liệt, trao gửi niềm tin trọn vẹn và sắt son.',
      acDesc: 'Ánh mắt có chiều sâu cuốn hút, thần thái trầm tĩnh ẩn chứa nội lực đầy bí ẩn.'
    },
    sagittarius: {
      sunDesc: 'Tinh thần phóng khoáng của người lữ hành, luôn hướng về chân lý, tri thức và những chân trời xa.',
      moonDesc: 'Trái tim lạc quan, yêu tự do, luôn tìm thấy ánh sáng hy vọng trong mọi hoàn cảnh.',
      acDesc: 'Phong thái cởi mở, nhiệt thành, mang theo nguồn cảm hứng tự do và niềm vui sống.'
    },
    capricorn: {
      sunDesc: 'Hoài bão lớn lao kết hợp cùng sự bền bỉ đáng nể, từng bước chinh phục những đỉnh cao sự nghiệp.',
      moonDesc: 'Nội tâm vững vàng, điềm tĩnh, là điểm tựa kiên cố và đáng tin cậy qua thử thách.',
      acDesc: 'Phong thái chững chạc, bản lĩnh, toát lên uy tín và sự trưởng thành sâu sắc.'
    },
    aquarius: {
      sunDesc: 'Tư duy độc lập, sáng tạo vượt thời đại và lý tưởng nhân văn hướng về tương lai.',
      moonDesc: 'Cảm xúc tự do, trân trọng sự khác biệt và cần không gian riêng để nuôi dưỡng ý tưởng.',
      acDesc: 'Khí chất độc đáo, thông minh, cởi mở và giữ trọn dấu ấn cá nhân không trộn lẫn.'
    },
    pisces: {
      sunDesc: 'Tâm hồn giàu chất thơ, lòng bao dung rộng lớn và sự kết nối sâu sắc với trực giác nghệ thuật.',
      moonDesc: 'Trái tim nhạy cảm, giàu sự thấu cảm và luôn lắng nghe những thanh âm tinh tế nhất.',
      acDesc: 'Vẻ ngoài dịu êm, mơ màng, ánh mắt giàu cảm xúc và sức hút đầy chất điện ảnh.'
    }
  };

  /* ---------- 1. Con trỏ ngôi sao kim cương ---------- */
  function initStarCursor() {
    const cursor = $('starCursor');
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    window.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      if (!cursor.classList.contains('is-visible')) cursor.classList.add('is-visible');
    }, { passive: true });

    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

    const hoverTargets = 'a, button, input, select, [role="button"], .nc-planet-card, .nc-aspect-card';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
    }, { passive: true });
  }

  /* ---------- 2. Vòng tròn Lá Số Placidus SVG (Cosmic Noir & Neon Blue Theme) ---------- */
  function buildCosmicWheelSVG(chart) {
    const size = 540;
    const cx = size / 2;
    const cy = size / 2;
    const rOuter = 232;
    const rSignInner = 186;
    const rHouseInner = 92;
    const rPlanet = 144;

    const acLon = chart.angles?.AC?.longitude ?? chart.houses?.[0]?.longitude ?? 0;
    const mcLon = chart.angles?.MC?.longitude ?? chart.houses?.[9]?.longitude ?? ((acLon + 270) % 360);
    const dcLon = chart.angles?.DC?.longitude ?? chart.houses?.[6]?.longitude ?? ((acLon + 180) % 360);
    const icLon = chart.angles?.IC?.longitude ?? chart.houses?.[3]?.longitude ?? ((mcLon + 180) % 360);

    const lonToRad = (lon) => ((180 - (lon - acLon)) * Math.PI) / 180;
    const polar = (r, rad) => ({ x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) });

    const signSymbols = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

    let signsSVG = '';
    for (let i = 0; i < 12; i++) {
      const aStart = lonToRad(i * 30);
      const aMid = lonToRad(i * 30 + 15);
      const p1 = polar(rSignInner, aStart);
      const p2 = polar(rOuter, aStart);
      const pSym = polar((rOuter + rSignInner) / 2, aMid);

      signsSVG += `
        <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="rgba(25, 181, 255, 0.22)" stroke-width="1" />
        <text x="${pSym.x.toFixed(1)}" y="${pSym.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="18.5" fill="#F4B41A" font-family="'Xanh Mono', monospace">${signSymbols[i]}${MONO}</text>
      `;
    }

    let housesSVG = '';
    (chart.houses || []).forEach((h, idx) => {
      const aCusp = lonToRad(h.longitude);
      const isAxis = h.house === 1 || h.house === 4 || h.house === 7 || h.house === 10;
      const p1 = polar(rHouseInner, aCusp);
      const p2 = polar(rSignInner, aCusp);

      const nextLon = chart.houses[(idx + 1) % 12].longitude;
      const diff = ((nextLon - h.longitude) % 360 + 360) % 360;
      const pNum = polar(rHouseInner + 18, lonToRad(h.longitude + diff / 2));

      housesSVG += `
        <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
              stroke="${isAxis ? 'rgba(247, 231, 180, 0.78)' : 'rgba(25, 181, 255, 0.16)'}"
              stroke-width="${isAxis ? '1.8' : '0.9'}" />
        <text x="${pNum.x.toFixed(1)}" y="${pNum.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="11.5" fill="rgba(247, 231, 180, 0.6)" font-family="'Gilroy VH', sans-serif" font-weight="500">${h.house}</text>
      `;
    });

    // Vẽ trục chính AC - DC và MC - IC nổi bật cùng nhãn
    const axisPoints = [
      { code: 'AC', lon: acLon, color: '#F4B41A' },
      { code: 'DC', lon: dcLon, color: '#F7E7B4' },
      { code: 'MC', lon: mcLon, color: '#19B5FF' },
      { code: 'IC', lon: icLon, color: '#F7E7B4' }
    ];

    let axesLabelsSVG = '';
    axisPoints.forEach((ax) => {
      const rad = lonToRad(ax.lon);
      const pTick1 = polar(rOuter, rad);
      const pTick2 = polar(rOuter + 8, rad);
      const pLabel = polar(rOuter + 21, rad);
      axesLabelsSVG += `
        <line x1="${pTick1.x.toFixed(1)}" y1="${pTick1.y.toFixed(1)}" x2="${pTick2.x.toFixed(1)}" y2="${pTick2.y.toFixed(1)}" stroke="${ax.color}" stroke-width="1.8" />
        <text x="${pLabel.x.toFixed(1)}" y="${pLabel.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="12.5" font-weight="600" letter-spacing="0.06em" fill="${ax.color}" font-family="'Gilroy VH', sans-serif">${ax.code}</text>
      `;
    });

    let aspectsSVG = '';
    (chart.aspects || [])
      .filter((a) => a.isMajor && a.orb <= 6.5)
      .slice(0, 18)
      .forEach((asp) => {
        const p1 = polar(rHouseInner - 3, lonToRad(asp.point1.longitude));
        const p2 = polar(rHouseInner - 3, lonToRad(asp.point2.longitude));
        const isHarm = asp.nature === 'harmonious';
        const strokeColor = isHarm ? 'rgba(25, 181, 255, 0.72)' : 'rgba(244, 180, 26, 0.68)';
        const dash = isHarm ? '' : '4 4';
        aspectsSVG += `
          <line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}"
                stroke="${strokeColor}" stroke-width="${isHarm ? '1.4' : '1.15'}" stroke-dasharray="${dash}" />
        `;
      });

    let planetsSVG = '';
    (chart.planets || []).forEach((p, idx) => {
      const angle = lonToRad(p.longitude);
      const rOffset = idx % 2 === 0 ? rPlanet + 12 : rPlanet - 12;
      const pos = polar(rOffset, angle);
      planetsSVG += `
        <g>
          <circle cx="${pos.x.toFixed(1)}" cy="${pos.y.toFixed(1)}" r="15" fill="#061022" stroke="${p.isRetrograde ? '#F4B41A' : '#19B5FF'}" stroke-width="1.4" />
          <text x="${pos.x.toFixed(1)}" y="${pos.y.toFixed(1)}" text-anchor="middle" dominant-baseline="central" font-size="15.5" fill="#F7E7B4" font-family="'Xanh Mono', monospace">${p.symbol}${MONO}</text>
        </g>
      `;
    });

    return `
      <svg viewBox="0 0 ${size} ${size}" class="nc-wheel-svg" role="img" aria-label="Bản đồ sao cá nhân Placidus">
        <circle cx="${cx}" cy="${cy}" r="${rOuter}" fill="rgba(6, 13, 28, 0.85)" stroke="rgba(25, 181, 255, 0.45)" stroke-width="1.5" />
        <circle cx="${cx}" cy="${cy}" r="${rSignInner}" fill="rgba(3, 7, 16, 0.92)" stroke="rgba(25, 181, 255, 0.25)" stroke-width="1" />
        <circle cx="${cx}" cy="${cy}" r="${rHouseInner}" fill="rgba(5, 11, 22, 0.96)" stroke="rgba(244, 180, 26, 0.3)" stroke-width="1" />
        ${signsSVG}
        ${housesSVG}
        ${aspectsSVG}
        ${planetsSVG}
        ${axesLabelsSVG}
      </svg>
    `;
  }

  /* ---------- 3. Render toàn bộ trang kết quả ---------- */
  function renderNatalPage(chart) {
    if (!chart) return;
    const { metadata, planets, angles, houses, aspects, elementModality } = chart;

    if ($('ncUserName')) {
      $('ncUserName').textContent = (metadata?.name || 'KHÁCH LỮ HÀNH VŨ TRỤ').toUpperCase();
    }
    if ($('ncUserMeta')) {
      const dt = metadata?.localDateTime?.formattedVi || '';
      const place = metadata?.placeName || 'Việt Nam';
      $('ncUserMeta').textContent = `${dt} · ${place}`;
    }

    // Đồng bộ tham số bản đồ sao hiện tại vào các nút CTA dẫn sang trang Đăng Ký (/dang-ky.html)
    const activePayload = getQueryPayload();
    try {
      sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(activePayload));
    } catch (_) {}
    const regQuery = new URLSearchParams({
      name: activePayload.name || '',
      day: activePayload.day || 15,
      month: activePayload.month || 10,
      year: activePayload.year || 1998,
      hour: activePayload.hour ?? 14,
      minute: activePayload.minute ?? 30,
      placeName: activePayload.placeName || 'TP. Hồ Chí Minh, Việt Nam',
      latitude: activePayload.latitude || 10.7769,
      longitude: activePayload.longitude || 106.7009
    }).toString();

    const deepCtaBtn = $('ncDeepCtaBtn');
    const orderCtx = getActiveOrderContext(activePayload);
    const targetCtaHref = orderCtx.isFromOrder ? orderCtx.trackingUrl : `/dang-ky.html?${regQuery}`;

    if (deepCtaBtn) {
      deepCtaBtn.href = targetCtaHref;
      const spanEl = deepCtaBtn.querySelector('span');
      if (spanEl) {
        spanEl.textContent = orderCtx.isFromOrder
          ? `✦ XEM LỘ TRÌNH GIẢI MÃ (${orderCtx.orderCode})`
          : '✦ ĐĂNG KÝ GIẢI ĐÁP CHUYÊN SÂU';
      }
    }

    // 1. Vòng tròn lá số
    if ($('ncWheelWrap')) {
      $('ncWheelWrap').innerHTML = buildCosmicWheelSVG(chart);
    }

    // 2. Bộ Ba Cốt Lõi (Sun, Moon, Ascendant)
    const sun = (planets || []).find((p) => p.id === 'Sun') || planets[0];
    const moon = (planets || []).find((p) => p.id === 'Moon') || planets[1];
    const ac = angles?.AC || { signNameVi: 'Bạch Dương', signSymbol: '♈', degree: 0, minute: 0, signId: 'aries' };

    const sunTraits = SIGN_TRAITS_VI[sun?.signId] || SIGN_TRAITS_VI.aries;
    const moonTraits = SIGN_TRAITS_VI[moon?.signId] || SIGN_TRAITS_VI.cancer;
    const acTraits = SIGN_TRAITS_VI[ac?.signId] || SIGN_TRAITS_VI.aries;

    if ($('ncBigThreeCol')) {
      $('ncBigThreeCol').innerHTML = `
        <article class="nc-b3-card is-gold rp-reveal">
          <div class="nc-b3-card__head">
            <span class="nc-b3-card__glyph">☉${MONO}</span>
            <div class="nc-b3-card__title-wrap">
              <span class="nc-b3-card__kicker">MẶT TRỜI (SUN) · BẢN NGÃ CỐT LÕI</span>
              <h3 class="nc-b3-card__name">${sun.signSymbol}${MONO} ${sun.signNameVi} · ${sun.degree}°${String(sun.minute).padStart(2, '0')}' <span class="nc-b3-card__sub">(${sun.houseNameVi})</span></h3>
            </div>
          </div>
          <p class="nc-b3-card__desc">${sunTraits.sunDesc}</p>
        </article>

        <article class="nc-b3-card is-neon rp-reveal" style="--rp-delay:90ms">
          <div class="nc-b3-card__head">
            <span class="nc-b3-card__glyph">☽${MONO}</span>
            <div class="nc-b3-card__title-wrap">
              <span class="nc-b3-card__kicker">MẶT TRĂNG (MOON) · THẾ GIỚI CẢM XÚC</span>
              <h3 class="nc-b3-card__name">${moon.signSymbol}${MONO} ${moon.signNameVi} · ${moon.degree}°${String(moon.minute).padStart(2, '0')}' <span class="nc-b3-card__sub">(${moon.houseNameVi})</span></h3>
            </div>
          </div>
          <p class="nc-b3-card__desc">${moonTraits.moonDesc}</p>
        </article>

        <article class="nc-b3-card rp-reveal" style="--rp-delay:180ms">
          <div class="nc-b3-card__head">
            <span class="nc-b3-card__glyph">AC</span>
            <div class="nc-b3-card__title-wrap">
              <span class="nc-b3-card__kicker">CUNG MỌC (ASCENDANT) · LỚP ÁO NĂNG LƯỢNG</span>
              <h3 class="nc-b3-card__name">${ac.signSymbol}${MONO} ${ac.signNameVi} · ${ac.degree}°${String(ac.minute).padStart(2, '0')}' <span class="nc-b3-card__sub">(Đỉnh Nhà 1)</span></h3>
            </div>
          </div>
          <p class="nc-b3-card__desc">${acTraits.acDesc}</p>
        </article>

        <a href="${targetCtaHref}" class="nc-b3-inline-cta rp-reveal" style="--rp-delay:240ms">
          <span>✦ ${orderCtx.isFromOrder ? `Bản đồ sao này đã đăng ký giải mã (${orderCtx.orderCode}) — kiểm tra tiến trình giải mã` : 'Khám phá ý nghĩa chuyên sâu từng hành tinh &amp; lời khuyên cho riêng bạn'}</span>
          <strong class="nc-b3-inline-cta__action">${orderCtx.isFromOrder ? 'Xem lộ trình giải mã →' : 'Đăng ký giải mã →'}</strong>
        </a>
      `;
    }

    // 3. Tọa độ 12 thiên thể (Thiết kế tiết chế, chữ to thoáng, nét mảnh dễ đọc)
    if ($('ncPlanetCountPill')) {
      $('ncPlanetCountPill').textContent = `${(planets || []).length} THIÊN THỂ`;
    }
    if ($('ncPlanetsGrid')) {
      $('ncPlanetsGrid').innerHTML = (planets || [])
        .map((p, idx) => {
          const delay = Math.min(idx * 40, 380);
          return `
            <article class="nc-planet-card rp-reveal ${p.isRetrograde ? 'is-retro' : ''}" style="--rp-delay:${delay}ms">
              <div class="nc-planet-card__main">
                <span class="nc-planet-card__glyph">${p.symbol}${MONO}</span>
                <div class="nc-planet-card__info">
                  <div class="nc-planet-card__title-row">
                    <h3 class="nc-planet-card__name">${p.nameVi}</h3>
                    ${p.isRetrograde ? `<span class="nc-planet-card__rx" title="Đang nghịch hành">℞ Nghịch hành</span>` : ''}
                  </div>
                  <span class="nc-planet-card__house">Nhà ${p.house || 1}</span>
                </div>
              </div>
              <div class="nc-planet-card__pos">
                <span class="nc-planet-card__sign">${p.signSymbol}${MONO} ${p.signNameVi}</span>
                <span class="nc-planet-card__deg">${p.degree}°${String(p.minute).padStart(2, '0')}'</span>
              </div>
            </article>
          `;
        })
        .join('');
    }

    // 4. Nguyên tố & 12 Đỉnh Nhà
    if ($('ncElementsGrid') && elementModality?.elementSummaryVi) {
      const elSum = elementModality.elementSummaryVi;
      const items = [
        { key: 'fire', icon: '🜂', label: 'Nguyên tố Lửa', count: elSum.fire?.count || 0, tone: 'is-gold' },
        { key: 'earth', icon: '🜃', label: 'Nguyên tố Đất', count: elSum.earth?.count || 0, tone: '' },
        { key: 'air', icon: '🜁', label: 'Nguyên tố Khí', count: elSum.air?.count || 0, tone: 'is-neon' },
        { key: 'water', icon: '🜄', label: 'Nguyên tố Nước', count: elSum.water?.count || 0, tone: 'is-neon' }
      ];
      $('ncElementsGrid').innerHTML = items
        .map(
          (el) => `
          <div class="nc-el-card rp-reveal ${el.tone}">
            <span class="nc-el-card__num">${el.count}</span>
            <span class="nc-el-card__label">${el.label}</span>
          </div>`
        )
        .join('');
    }

    if ($('ncHousesGrid') && houses) {
      const axisLabels = { 1: ' · AC', 4: ' · IC', 7: ' · DC', 10: ' · MC' };
      $('ncHousesGrid').innerHTML = houses
        .map(
          (h, idx) => `
          <div class="nc-house-card rp-reveal" style="--rp-delay:${Math.min(idx * 30, 320)}ms">
            <div class="nc-house-card__head">
              <span class="nc-house-card__num">Nhà ${h.house}${axisLabels[h.house] || ''}</span>
              <span class="nc-house-card__pos">${h.signSymbol}${MONO} ${h.signNameVi} · ${h.degree ?? parseInt(h.formattedShortVi, 10) ?? 0}°</span>
            </div>
            <p class="nc-house-card__desc">${h.descriptionVi || ''}</p>
          </div>`
        )
        .join('');
    }

    // 5. Các góc hợp chính (Tiết chế, bỏ các thông số phụ gây rối)
    const majorAspects = (aspects || []).filter((a) => a.isMajor);
    if ($('ncAspectCountPill')) {
      $('ncAspectCountPill').textContent = `${majorAspects.length} GÓC HỢP CHÍNH`;
    }
    if ($('ncAspectsGrid')) {
      $('ncAspectsGrid').innerHTML = majorAspects.length
        ? majorAspects
            .map(
              (a, idx) => `
              <div class="nc-aspect-card rp-reveal ${a.nature === 'harmonious' ? 'is-harm' : 'is-chal'}" style="--rp-delay:${Math.min(idx * 25, 320)}ms">
                <div class="nc-aspect-card__pair">
                  <span class="nc-aspect-card__planet"><b>${a.point1.symbol}${MONO}</b> ${a.point1.nameVi}</span>
                  <span class="nc-aspect-card__sym">${a.symbol}${MONO} ${a.aspectNameVi}</span>
                  <span class="nc-aspect-card__planet is-right"><b>${a.point2.symbol}${MONO}</b> ${a.point2.nameVi}</span>
                </div>
              </div>`
            )
            .join('')
        : '<div class="rp-loading">Không tìm thấy góc hợp chính nào.</div>';
    }

    applyOrderContextToCtas(getActiveOrderContext(activePayload));
    observeScrollReveals();
  }

  /* ---------- 4. Đọc tham số từ URL hoặc sessionStorage và gọi API ---------- */
  function getQueryPayload() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('year') && params.has('month') && params.has('day')) {
      return {
        name: params.get('name') || 'Khách Lữ Hành Vũ Trụ',
        gender: params.get('gender') || 'female',
        day: Number(params.get('day') || 15),
        month: Number(params.get('month') || 10),
        year: Number(params.get('year') || 1998),
        hour: Number(params.get('hour') ?? 14),
        minute: Number(params.get('minute') ?? 30),
        placeName: params.get('placeName') || 'TP. Hồ Chí Minh, Việt Nam',
        latitude: Number(params.get('latitude') || 10.7769),
        longitude: Number(params.get('longitude') || 106.7009),
        timezone: Number(params.get('timezone') || 7)
      };
    }
    try {
      const saved = sessionStorage.getItem('astrolish_natal_payload');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return {
      name: 'Khách Lữ Hành Vũ Trụ',
      gender: 'female',
      day: 15,
      month: 10,
      year: 1998,
      hour: 14,
      minute: 30,
      placeName: 'TP. Hồ Chí Minh, Việt Nam',
      latitude: 10.7769,
      longitude: 106.7009,
      timezone: 7
    };
  }

  function populateFormFromPayload(p) {
    if (!p) return;
    if ($('inputName')) $('inputName').value = p.name || 'Khách Lữ Hành Vũ Trụ';
    if ($('inputGender')) $('inputGender').value = p.gender || 'female';
    if ($('inputDay')) $('inputDay').value = p.day || 15;
    if ($('inputMonth')) $('inputMonth').value = String(p.month || 10);
    if ($('inputYear')) $('inputYear').value = p.year || 1998;
    if ($('inputHour')) $('inputHour').value = p.hour ?? 14;
    if ($('inputMinute')) $('inputMinute').value = p.minute ?? 30;
    if ($('inputPlaceName')) $('inputPlaceName').value = p.placeName || 'TP. Hồ Chí Minh, Việt Nam';
    if ($('inputLatitude')) $('inputLatitude').value = p.latitude || 10.7769;
    if ($('inputLongitude')) $('inputLongitude').value = p.longitude || 106.7009;
    if (window.AstrolishVNLocations && $('inputPresetPlace')) {
      const cleanName = String(p.placeName || '').replace(', Việt Nam', '').trim();
      const matched = window.AstrolishVNLocations.find(cleanName);
      if (matched) {
        $('inputPresetPlace').value = matched.optionValue;
        $('inputPresetPlace').dispatchEvent(new Event('change'));
      }
    }
  }

  async function calculateAndRender(payload) {
    populateFormFromPayload(payload);
    try {
      // Nếu vừa được tính sẵn từ trang chủ trong sessionStorage và khớp payload thì hiển thị tức thời
      const cachedRaw = sessionStorage.getItem('astrolish_natal_result');
      const cachedPayloadRaw = sessionStorage.getItem('astrolish_natal_payload');
      if (cachedRaw && cachedPayloadRaw && cachedPayloadRaw === JSON.stringify(payload)) {
        const cachedData = JSON.parse(cachedRaw);
        renderNatalPage(cachedData);
        return;
      }
    } catch (_) {}

    try {
      const res = await fetch('/api/astrology/natal-chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (json && json.success && json.data) {
        try {
          sessionStorage.setItem('astrolish_natal_payload', JSON.stringify(payload));
          sessionStorage.setItem('astrolish_natal_result', JSON.stringify(json.data));
        } catch (_) {}
        renderNatalPage(json.data);
      }
    } catch (err) {
      if ($('ncUserMeta')) {
        $('ncUserMeta').textContent = `Không thể tải dữ liệu bản đồ sao: ${err.message}`;
      }
    }
  }

  /* ---------- 5. Modal đổi thông tin sinh ngay trên trang (kèm Cảnh báo khi mở từ đơn đã gửi) ---------- */
  function initEditModal() {
    const modal = $('gcModal');
    const openBtn = $('ncEditBtn');
    const closeBtn = $('gcModalClose');
    const form = $('natalChartForm');
    const presetPlace = $('inputPresetPlace');

    const warnModal = $('ncOrderWarnModal');
    const warnClose = $('ncOrderWarnClose');
    const warnCancelBtn = $('ncWarnCancelBtn');
    const warnConfirmEditBtn = $('ncWarnConfirmEditBtn');
    const warnCreateNewBtn = $('ncWarnCreateNewBtn');

    let clearOrderAssociationOnSubmit = false;

    const openModal = (isCreateNewMode = false) => {
      if (!modal) return;
      const modalTitle = $('ncModalTitle');
      const modalLead = $('ncModalLead');
      const calcBtnSpan = $('btnCalculateChart')?.querySelector('span');

      if (isCreateNewMode) {
        clearOrderAssociationOnSubmit = true;
        if (modalTitle) modalTitle.textContent = 'Tạo một bản đồ sao mới';
        if (modalLead) modalLead.textContent = 'Nhập thông tin ngày giờ và nơi sinh mới để lập một bản đồ sao độc lập (không ảnh hưởng tới đơn đã gửi).';
        if (calcBtnSpan) calcBtnSpan.textContent = '✦ TẠO BẢN ĐỒ SAO MỚI ✦';
        if ($('inputName')) {
          $('inputName').value = '';
          $('inputName').placeholder = 'Nhập họ tên hoặc biệt danh cho lá số mới...';
        }
      } else {
        clearOrderAssociationOnSubmit = false;
        if (modalTitle) modalTitle.textContent = 'Giải mã bản đồ sao cá nhân';
        if (modalLead) modalLead.textContent = 'Nhập ngày giờ và nơi sinh chính xác để mở khóa bản đồ sao vũ trụ của bạn.';
        if (calcBtnSpan) calcBtnSpan.textContent = '✦ CẬP NHẬT BẢN ĐỒ SAO ✦';
        populateFormFromPayload(getQueryPayload());
      }

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    };

    const closeModal = () => {
      if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
      }
    };

    const openWarnModal = (orderCode) => {
      if (!warnModal) {
        openModal(false);
        return;
      }
      if ($('ncWarnOrderCode')) {
        $('ncWarnOrderCode').textContent = orderCode ? `(${orderCode})` : '';
      }
      warnModal.classList.add('is-open');
      warnModal.setAttribute('aria-hidden', 'false');
    };

    const closeWarnModal = () => {
      if (warnModal) {
        warnModal.classList.remove('is-open');
        warnModal.setAttribute('aria-hidden', 'true');
      }
    };

    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const orderCtx = getActiveOrderContext(getQueryPayload());
        if (orderCtx.isFromOrder) {
          openWarnModal(orderCtx.orderCode);
        } else {
          openModal(false);
        }
      });
    }

    if (warnClose) warnClose.addEventListener('click', closeWarnModal);
    if (warnCancelBtn) warnCancelBtn.addEventListener('click', closeWarnModal);
    if (warnConfirmEditBtn) {
      warnConfirmEditBtn.addEventListener('click', () => {
        closeWarnModal();
        openModal(false);
      });
    }
    if (warnCreateNewBtn) {
      warnCreateNewBtn.addEventListener('click', () => {
        closeWarnModal();
        openModal(true);
      });
    }
    if (warnModal) {
      warnModal.addEventListener('click', (e) => {
        if (e.target === warnModal) closeWarnModal();
      });
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeWarnModal();
      }
    });

    if (presetPlace) {
      presetPlace.addEventListener('change', () => {
        const val = presetPlace.value;
        if (val === 'custom') return;
        const parts = val.split(',');
        if (parts.length >= 3) {
          $('inputLatitude').value = Number(parts[0]).toFixed(4);
          $('inputLongitude').value = Number(parts[1]).toFixed(4);
          $('inputPlaceName').value = `${parts.slice(2).join(',').trim()}, Việt Nam`;
        }
      });
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
          name: $('inputName')?.value?.trim() || 'Khách Lữ Hành Vũ Trụ',
          gender: $('inputGender')?.value || 'female',
          day: Number($('inputDay')?.value || 15),
          month: Number($('inputMonth')?.value || 10),
          year: Number($('inputYear')?.value || 1998),
          hour: Number($('inputHour')?.value || 14),
          minute: Number($('inputMinute')?.value || 30),
          placeName: $('inputPlaceName')?.value || 'TP. Hồ Chí Minh, Việt Nam',
          latitude: Number($('inputLatitude')?.value || 10.7769),
          longitude: Number($('inputLongitude')?.value || 106.7009),
          timezone: 7
        };

        if (clearOrderAssociationOnSubmit) {
          try {
            sessionStorage.removeItem('astrolish_order_chart_ctx');
          } catch (_) {}
          clearOrderAssociationOnSubmit = false;
        }

        const qs = new URLSearchParams(payload).toString();
        window.history.replaceState(null, '', `/ban-do-sao.html?${qs}`);
        closeModal();
        await calculateAndRender(payload);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- 5B. Tài khoản, Cảnh báo chưa lưu khi về Trang chủ & Bắt buộc đăng nhập trước khi Đăng ký chuyên sâu ---------- */
  const ACC_USERS_KEY = 'astrolish_accounts_v1';
  const ACC_SESSION_KEY = 'astrolish_active_user_v1';
  const MAX_CHARTS_PER_USER = 3;

  function loadLocalAccounts() {
    try {
      const raw = localStorage.getItem(ACC_USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function saveLocalAccounts(list) {
    try {
      localStorage.setItem(ACC_USERS_KEY, JSON.stringify(list));
    } catch (_) {}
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

  function upsertLocalAccount(accObj) {
    if (!accObj || !accObj.email) return null;
    const emailKey = accObj.email.toLowerCase();
    const role = accObj.role || 'customer';
    const rawCharts = Array.isArray(accObj.charts) ? accObj.charts : [];
    const accounts = loadLocalAccounts();
    const idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    const normalized = {
      uid: accObj.uid || '',
      name: accObj.name || (role === 'admin' ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
      email: emailKey,
      role,
      registeredVia: accObj.registeredVia || (role === 'admin' ? 'firebase-console' : 'web'),
      createdAt: accObj.createdAt || new Date().toISOString(),
      charts: role === 'admin' ? rawCharts : rawCharts.slice(0, MAX_CHARTS_PER_USER)
    };
    if (idx === -1) {
      accounts.unshift(normalized);
    } else {
      accounts[idx] = { ...accounts[idx], ...normalized };
    }
    saveLocalAccounts(accounts);
    return normalized;
  }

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
        // Hồ sơ đã có sẵn -> không bao giờ ghi đè role/registeredVia
        await fb.setDoc(userRef, basePayload, { merge: true });
      } else if (isNewCustomer || !isAdmin) {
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
        return false;
      }
      return true;
    } catch (err) {
      fb.notifySyncError?.('lưu bản đồ sao lên Firestore', err);
      return false;
    }
  }

  async function syncSingleUserFromFirebase(fbUser, preferredName = '') {
    if (!fbUser || !fbUser.email) return null;
    const emailKey = fbUser.email.toLowerCase();
    const localAcc = loadLocalAccounts().find((a) => a.email && a.email.toLowerCase() === emailKey);
    // FAIL-CLOSED: Mặc định luôn là 'customer'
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
      charts: localAcc?.charts || []
    };

    if (fb && fb.db && fb.getDoc) {
      const waitMs = localAcc ? 2500 : 5000;
      try {
        const snap = await Promise.race([
          fb.getDoc(fb.doc(fb.db, 'users', emailKey)),
          new Promise((resolve) => setTimeout(() => resolve('__TIMEOUT__'), waitMs))
        ]);
        if (snap && snap !== '__TIMEOUT__' && snap.exists()) {
          const d = snap.data() || {};
          const isConsoleAdmin = d.role === 'admin';
          const resolvedRole = isConsoleAdmin ? 'admin' : 'customer';
          const resolvedVia = d.registeredVia || (isConsoleAdmin ? 'firebase-console' : 'web');
          accObj = {
            uid: fbUser.uid || d.uid || '',
            name: preferredName || d.name || fallbackName,
            email: emailKey,
            role: resolvedRole,
            registeredVia: resolvedVia,
            createdAt: d.createdAt || accObj.createdAt,
            charts: Array.isArray(d.charts)
              ? resolvedRole === 'admin'
                ? d.charts
                : d.charts.slice(0, MAX_CHARTS_PER_USER)
              : []
          };
        } else if (snap && snap !== '__TIMEOUT__' && typeof snap.exists === 'function' && !snap.exists()) {
          accObj.role = 'customer';
          accObj.registeredVia = 'web';
        }
      } catch (err) {
        fb.notifySyncError?.('đọc hồ sơ tài khoản', err);
      }
    }

    return upsertLocalAccount(accObj) || accObj;
  }

  function normalizeBirthPlaceKey(place) {
    return String(place || '').replace(/,\s*việt nam/i, '').trim().toLowerCase();
  }

  function isSameChartProfile(a, b) {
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

  async function saveCurrentChartForUser(userObj, payload) {
    if (!userObj || !userObj.email || !payload) return { ok: false };
    const emailKey = userObj.email.toLowerCase();
    const accounts = loadLocalAccounts();
    let idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    if (idx === -1) {
      accounts.unshift({
        uid: userObj.uid || '',
        name: userObj.name || 'Khách Lữ Hành',
        email: emailKey,
        role: userObj.role || 'customer',
        registeredVia: userObj.role === 'admin' ? 'firebase-console' : 'web',
        createdAt: new Date().toISOString(),
        charts: []
      });
      idx = 0;
    }

    accounts[idx].charts = Array.isArray(accounts[idx].charts) ? accounts[idx].charts : [];
    const existingIdx = accounts[idx].charts.findIndex((c) => isSameChartProfile(c, payload));
    if (existingIdx !== -1) {
      const existing = accounts[idx].charts[existingIdx];
      const bestName =
        payload.name && payload.name !== 'Khách Lữ Hành Vũ Trụ'
          ? payload.name
          : existing.name || payload.name;
      if (bestName !== existing.name) {
        accounts[idx].charts[existingIdx] = { ...existing, ...payload, name: bestName };
        saveLocalAccounts(accounts);
        syncAccountToFirebase(accounts[idx]);
      }
      return { ok: true, alreadySaved: true };
    }

    const isAdmin = accounts[idx].role === 'admin' || userObj.role === 'admin';
    if (!isAdmin && accounts[idx].charts.length >= MAX_CHARTS_PER_USER) {
      return { ok: false, reason: 'limit_reached' };
    }

    accounts[idx].charts.unshift({
      id: 'chart_' + Date.now(),
      savedAt: new Date().toLocaleDateString('vi-VN'),
      ...payload
    });
    saveLocalAccounts(accounts);
    await Promise.race([
      syncAccountToFirebase(accounts[idx]),
      new Promise((resolve) => setTimeout(resolve, 1800))
    ]);
    return { ok: true, saved: true };
  }

  function showSavedToast(htmlMsg) {
    const toast = $('ncSavedToast');
    if (!toast) return;
    toast.innerHTML = htmlMsg;
    toast.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.hidden = true;
    }, 5500);
  }

  function getAuthErrorVi(err, mode) {
    const code = err?.code || '';
    switch (code) {
      case 'auth/invalid-email':
        return 'Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Email hoặc mật khẩu chưa chính xác. Nếu chưa có tài khoản, hãy chọn tab "Tạo tài khoản mới".';
      case 'auth/email-already-in-use':
        return 'Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.';
      case 'auth/weak-password':
        return 'Mật khẩu quá yếu. Vui lòng nhập tối thiểu 6 ký tự.';
      case 'auth/too-many-requests':
        return 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.';
      default:
        return mode === 'register'
          ? 'Không thể tạo tài khoản lúc này. Vui lòng kiểm tra thông tin và thử lại.'
          : 'Đăng nhập chưa thành công. Vui lòng kiểm tra email và mật khẩu.';
    }
  }

  function initAccountAndNavigationGuards() {
    const unsavedModal = $('ncUnsavedWarnModal');
    const unsavedClose = $('ncUnsavedWarnClose');
    const unsavedStay = $('ncUnsavedStayBtn');
    const unsavedLeave = $('ncUnsavedLeaveBtn');
    const unsavedCreateAcc = $('ncUnsavedCreateAccBtn');

    const authModal = $('ncAuthGateModal');
    const authClose = $('ncAuthGateClose');
    const authBanner = $('ncAuthGateBanner');
    const authMsg = $('ncAuthGateMsg');
    const regForm = $('ncGateRegisterForm');
    const loginForm = $('ncGateLoginForm');

    let pendingLeaveHref = '/';
    let pendingPostAuthMode = 'save_only'; // 'save_only' | 'register_deep'
    let pendingDeepRegHref = '';

    const closeUnsavedModal = () => {
      if (!unsavedModal) return;
      unsavedModal.classList.remove('is-open');
      unsavedModal.setAttribute('aria-hidden', 'true');
    };
    const openUnsavedModal = (targetHref) => {
      if (!unsavedModal) return;
      pendingLeaveHref = targetHref || '/';
      unsavedModal.classList.add('is-open');
      unsavedModal.setAttribute('aria-hidden', 'false');
    };

    const showGateMsg = (text, isErr = true) => {
      if (!authMsg) return;
      authMsg.textContent = text;
      authMsg.className = 'gc-acc-msg ' + (isErr ? 'is-err' : 'is-ok');
      authMsg.hidden = false;
    };

    const switchGateTab = (tabName) => {
      if (authMsg) authMsg.hidden = true;
      document.querySelectorAll('[data-nc-auth-tab]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-nc-auth-tab') === tabName);
      });
      if (regForm) regForm.hidden = tabName !== 'register';
      if (loginForm) loginForm.hidden = tabName !== 'login';
    };

    const closeAuthModal = () => {
      if (!authModal) return;
      authModal.classList.remove('is-open');
      authModal.setAttribute('aria-hidden', 'true');
    };

    const openAuthModal = (mode = 'save_only', deepRegHref = '') => {
      if (!authModal) return;
      pendingPostAuthMode = mode;
      pendingDeepRegHref = deepRegHref || '';
      const payload = getQueryPayload();

      if ($('ncGateRegName') && !$('ncGateRegName').value && payload?.name && payload.name !== 'Khách Lữ Hành Vũ Trụ') {
        $('ncGateRegName').value = payload.name;
      }

      if (authBanner) {
        authBanner.innerHTML =
          mode === 'register_deep'
            ? '✦ Để <strong>Đăng ký giải mã chuyên sâu</strong>, bạn bắt buộc cần <strong>Tạo tài khoản</strong> (hoặc Đăng nhập) để lưu giữ hồ sơ bản đồ sao của bạn trước.'
            : '✦ Tạo tài khoản miễn phí ngay bên dưới để <strong>lưu trữ bản đồ sao hiện tại</strong> vào hồ sơ của bạn — không lo bị mất khi chuyển trang.';
      }

      switchGateTab('register');
      authModal.classList.add('is-open');
      authModal.setAttribute('aria-hidden', 'false');
    };

    document.querySelectorAll('[data-nc-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchGateTab(btn.getAttribute('data-nc-auth-tab')));
    });

    if (unsavedClose) unsavedClose.addEventListener('click', closeUnsavedModal);
    if (unsavedStay) unsavedStay.addEventListener('click', closeUnsavedModal);
    if (unsavedLeave) {
      unsavedLeave.addEventListener('click', () => {
        closeUnsavedModal();
        window.location.href = pendingLeaveHref || '/';
      });
    }
    if (unsavedCreateAcc) {
      unsavedCreateAcc.addEventListener('click', () => {
        closeUnsavedModal();
        openAuthModal('save_only', '');
      });
    }
    if (unsavedModal) {
      unsavedModal.addEventListener('click', (e) => {
        if (e.target === unsavedModal) closeUnsavedModal();
      });
    }

    if (authClose) authClose.addEventListener('click', closeAuthModal);
    if (authModal) {
      authModal.addEventListener('click', (e) => {
        if (e.target === authModal) closeAuthModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeUnsavedModal();
        closeAuthModal();
      }
    });

    // 1. Chặn bấm về Trang chủ khi khách CHƯA ĐĂNG NHẬP để cảnh báo mất bản đồ sao chưa lưu
    document.querySelectorAll('.rp-topbar a[href="/"], .rp-topbar a[href="/index.html"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const user = getActiveUser();
        const orderCtx = getActiveOrderContext(getQueryPayload());
        if (!user && !orderCtx.isFromOrder) {
          e.preventDefault();
          openUnsavedModal(link.getAttribute('href') || '/');
        }
      });
    });

    // 2. Bắt buộc Tạo tài khoản & Đăng nhập để lưu hồ sơ trước khi sang /dang-ky.html (Đăng ký chuyên sâu)
    document.addEventListener('click', async (e) => {
      const ctaLink = e.target.closest('#ncDeepCtaBtn, .nc-b3-inline-cta');
      if (!ctaLink) return;
      const href = ctaLink.getAttribute('href') || '';
      if (!href.includes('/dang-ky.html')) return; // Nếu đang dẫn sang /theo-doi-don-hang.html thì đi thẳng

      const user = getActiveUser();
      const payload = getQueryPayload();

      if (!user) {
        e.preventDefault();
        openAuthModal('register_deep', href);
        return;
      }

      // Tài khoản Admin KHÔNG tự động lưu lá số khi bấm sang trang Đăng ký chuyên sâu
      if (user.role === 'admin') {
        return;
      }

      // Khách hàng đã đăng nhập -> đảm bảo bản đồ sao hiện tại đã lưu vào hồ sơ trước khi sang trang đăng ký chuyên sâu
      e.preventDefault();
      await saveCurrentChartForUser(user, payload);
      window.location.href = href;
    });

    async function completeAuthFlow(activeUser) {
      setActiveUser(activeUser);
      const payload = getQueryPayload();
      const saveRes = await saveCurrentChartForUser(activeUser, payload);
      closeAuthModal();

      if (pendingPostAuthMode === 'register_deep' && pendingDeepRegHref) {
        window.location.href = pendingDeepRegHref;
        return;
      }

      if (saveRes?.reason === 'limit_reached') {
        showSavedToast(
          '✦ Đăng nhập thành công! Tài khoản của bạn đã lưu đủ 3/3 bản đồ sao. Hãy vào mục "Hồ sơ" ở Trang chủ để quản lý danh sách.'
        );
      } else {
        showSavedToast(
          '✦ Đã lưu bản đồ sao vào hồ sơ tài khoản của bạn thành công! Giờ bạn có thể yên tâm quay về Trang chủ hoặc đăng ký giải mã chuyên sâu.'
        );
      }
    }

    // 3. Submit Tạo tài khoản mới trên trang Bản đồ sao
    if (regForm) {
      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = ($('ncGateRegName')?.value || '').trim();
        const email = ($('ncGateRegEmail')?.value || '').trim();
        const pass = $('ncGateRegPass')?.value || '';
        const confirmPass = $('ncGateRegPassConfirm')?.value || '';
        const btn = $('ncGateRegSubmitBtn');
        const btnSpan = btn?.querySelector('span');
        const oldText = btnSpan ? btnSpan.textContent : '';
        const authModalBox = authModal?.querySelector('.gc-modal__box');

        if (pass !== confirmPass) {
          showGateMsg('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại.');
          return;
        }
        if (pass.length < 6) {
          showGateMsg('Mật khẩu phải có ít nhất 6 ký tự.');
          return;
        }

        if (btn) btn.disabled = true;
        if (btnSpan) btnSpan.textContent = '✦ ĐANG TẠO TÀI KHOẢN & LƯU HỒ SƠ...';
        window.AstrolishAuthLoader?.show(
          authModalBox,
          'ĐANG KHỞI TẠO TÀI KHOẢN...',
          'Đang lưu bản đồ sao hiện tại vào hồ sơ của bạn...'
        );

        try {
          const fb = await waitForFirebase(2500);
          if (!fb || !fb.auth || !fb.createUserWithEmailAndPassword) {
            showGateMsg('Hệ thống xác thực Firebase chưa sẵn sàng. Vui lòng tải lại trang.');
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
          await Promise.race([
            syncAccountToFirebase(newAcc, { isNewCustomer: true }),
            new Promise((resolve) => setTimeout(resolve, 2500))
          ]);

          await completeAuthFlow({
            uid: cred.user.uid,
            name: newAcc.name,
            email: newAcc.email,
            role: newAcc.role
          });
        } catch (err) {
          showGateMsg(getAuthErrorVi(err, 'register'));
        } finally {
          window.AstrolishAuthLoader?.hide(authModalBox);
          if (btn) btn.disabled = false;
          if (btnSpan && oldText) btnSpan.textContent = oldText;
        }
      });
    }

    // 4. Submit Đăng nhập trên trang Bản đồ sao
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = ($('ncGateLoginEmail')?.value || '').trim();
        const pass = $('ncGateLoginPass')?.value || '';
        const btn = $('ncGateLoginSubmitBtn');
        const btnSpan = btn?.querySelector('span');
        const oldText = btnSpan ? btnSpan.textContent : '';
        const authModalBox = authModal?.querySelector('.gc-modal__box');

        if (!email || !pass) {
          showGateMsg('Vui lòng nhập đầy đủ email và mật khẩu.');
          return;
        }

        if (btn) btn.disabled = true;
        if (btnSpan) btnSpan.textContent = '✦ ĐANG ĐĂNG NHẬP & ĐỒNG BỘ...';
        window.AstrolishAuthLoader?.show(
          authModalBox,
          'ĐANG XÁC THỰC TÀI KHOẢN...',
          'Đang mở khóa hồ sơ bản đồ sao của bạn...'
        );

        try {
          const fb = await waitForFirebase(2500);
          if (!fb || !fb.auth || !fb.signInWithEmailAndPassword) {
            showGateMsg('Hệ thống xác thực Firebase chưa sẵn sàng. Vui lòng tải lại trang.');
            return;
          }
          const cred = await fb.signInWithEmailAndPassword(fb.auth, email, pass);
          const accObj = await syncSingleUserFromFirebase(cred.user);
          const resolvedRole = accObj?.role || 'customer';
          if (resolvedRole === 'admin') {
            window.open('/admin.html', '_blank', 'noopener');
          }
          await completeAuthFlow({
            uid: cred.user.uid,
            name: accObj?.name || cred.user.displayName || 'Khách Lữ Hành',
            email: accObj?.email || (cred.user.email || email).toLowerCase(),
            role: resolvedRole
          });
        } catch (err) {
          showGateMsg(getAuthErrorVi(err, 'login'));
        } finally {
          window.AstrolishAuthLoader?.hide(authModalBox);
          if (btn) btn.disabled = false;
          if (btnSpan && oldText) btnSpan.textContent = oldText;
        }
      });
    }
  }

  /* ---------- 6. Scroll Reveal & Sky Ticker ---------- */
  let revealObserver = null;
  function observeScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.rp-reveal').forEach((el) => el.classList.add('is-inview'));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-inview');
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
      );
    }
    document.querySelectorAll('.rp-reveal').forEach((el) => revealObserver.observe(el));
  }

  function renderTicker(planets) {
    const track = $('gcTickerTrack');
    if (!track) return;
    const html =
      planets
        .map(
          (p, i) =>
            `<span class="gc-ticker__item"><b>${p.symbol}${MONO}</b> ${p.degree}°${String(p.minute).padStart(2, '0')}' <b>${p.signSymbol}${MONO}</b></span>` +
            (i < planets.length - 1 ? `<span class="gc-ticker__sep">✦${MONO}</span>` : '')
        )
        .join('') + `<span class="gc-ticker__sep">✦${MONO}</span>`;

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

  async function loadSkyTicker() {
    try {
      const res = await fetch('/api/astrology/current-transits');
      const json = await res.json();
      if (json?.success && json?.data?.planets) {
        renderTicker(json.data.planets);
      }
    } catch (_) {}
  }

  async function fetchAndApplyOrdersForFirebaseUser(fb, fbUser) {
    if (!fb || !fb.db || !fbUser?.email) return;
    const emailKey = fbUser.email.toLowerCase();
    try {
      const tasks = [
        fb.getDoc(fb.doc(fb.db, 'users', emailKey)).catch(() => null)
      ];
      if (fb.query && fb.where && fb.getDocs) {
        tasks.push(
          fb
            .getDocs(fb.query(fb.collection(fb.db, 'registrations'), fb.where('ownerEmail', '==', emailKey)))
            .catch(() => null)
        );
        if (fbUser.uid) {
          tasks.push(
            fb
              .getDocs(fb.query(fb.collection(fb.db, 'registrations'), fb.where('ownerUid', '==', fbUser.uid)))
              .catch(() => null)
          );
        }
      }

      const [userSnap, regByEmailSnap, regByUidSnap] = await Promise.all(tasks);
      const orderMap = new Map();

      if (userSnap && userSnap.exists()) {
        const d = userSnap.data() || {};
        if (Array.isArray(d.orders)) {
          d.orders.forEach((o) => {
            if (o && (o.invoiceCode || o.docId)) {
              orderMap.set(o.invoiceCode || o.docId, o);
            }
          });
        }
      }

      [regByEmailSnap, regByUidSnap].forEach((snap) => {
        if (!snap) return;
        snap.forEach((docSnap) => {
          const data = docSnap.data() || {};
          const key = data.invoiceCode || docSnap.id;
          const prev = orderMap.get(key) || {};
          orderMap.set(key, { ...prev, ...data, docId: docSnap.id });
        });
      });

      const remoteOrders = Array.from(orderMap.values());
      if (!remoteOrders.length) return;

      // Lưu đồng bộ vào cả astrolish_accounts_v1 và astrolish_registrations_v1 để tab Ẩn danh nhận diện tức thì
      const accs = loadLocalAccounts();
      const idx = accs.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
      if (idx !== -1) {
        accs[idx].orders = remoteOrders;
        saveLocalAccounts(accs);
      } else {
        accs.unshift({
          uid: fbUser.uid || '',
          name: fbUser.displayName || emailKey.split('@')[0],
          email: emailKey,
          role: 'customer',
          registeredVia: 'web',
          charts: [],
          orders: remoteOrders
        });
        saveLocalAccounts(accs);
      }

      try {
        const prevReg = JSON.parse(localStorage.getItem('astrolish_registrations_v1') || '[]');
        const mergedRegMap = new Map();
        (Array.isArray(prevReg) ? prevReg : []).forEach((r) => {
          if (r && (r.invoiceCode || r.docId)) mergedRegMap.set(r.invoiceCode || r.docId, r);
        });
        remoteOrders.forEach((r) => {
          const key = r.invoiceCode || r.docId;
          mergedRegMap.set(key, { ...(mergedRegMap.get(key) || {}), ...r });
        });
        localStorage.setItem('astrolish_registrations_v1', JSON.stringify(Array.from(mergedRegMap.values())));
      } catch (_) {}

      const orderCtx = getActiveOrderContext(getQueryPayload());
      if (orderCtx.isFromOrder) {
        applyOrderContextToCtas(orderCtx);
      }
    } catch (_) {}
  }

  async function syncRemoteOrdersForActiveUser() {
    try {
      const fb = await waitForFirebase(3500);
      if (!fb || !fb.auth || !fb.onAuthStateChanged) return;
      fb.onAuthStateChanged(fb.auth, (fbUser) => {
        if (fbUser && fbUser.email) {
          fetchAndApplyOrdersForFirebaseUser(fb, fbUser);
        }
      });
    } catch (_) {}
  }

  initStarCursor();
  initEditModal();
  initAccountAndNavigationGuards();
  observeScrollReveals();
  calculateAndRender(getQueryPayload());
  syncRemoteOrdersForActiveUser();
  loadSkyTicker();
})();
