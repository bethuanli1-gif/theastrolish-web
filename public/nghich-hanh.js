/* ==========================================================================
   THE ASTROLISH — TRANG CÁC HÀNH TINH NGHỊCH HÀNH (FLAT 3D & STICKY 2-COLUMN)
   - Khối 3D tĩnh tự quay sắc nét ngay chính giữa, chữ Header nằm phía sau khối 3D.
   - Phần 01 & 02 bố cục Sticky 2 cột (Title trái + Chi tiết phải).
   - Không có tương tác click/hover đổi hành tinh.
   ========================================================================== */

(function () {
  'use strict';

  const MONO = '\uFE0E';
  const $ = (id) => document.getElementById(id);

  // Khóa cố định hành tinh 3D ở Hero là Sao Thổ (Saturn) để hình ảnh sắc nét, có vành đai biểu trưng cho chu kỳ thời gian
  window.__astrolishPlanet = 'saturn';

  /* ---------- 1. Con trỏ ngôi sao kim cương ---------- */
  function initStarCursor() {
    const cursor = $('starCursor');
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    window.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      if (!cursor.classList.contains('is-visible')) {
        cursor.classList.add('is-visible');
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

    const hoverTargets = 'a, button, [role="button"], .gc-rt-bar';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
    }, { passive: true });
  }

  /* ---------- 2. Render Thẻ Phẳng & Timeline 12 Tháng ---------- */
  function renderCard(item, mode, idx) {
    const delayMs = Math.min(idx * 80, 480);
    const bigMetric =
      mode === 'current'
        ? `<div class="rp-card__metric is-live"><strong>${item.daysRemaining}</strong><span>NGÀY CÒN LẠI</span></div>`
        : `<div class="rp-card__metric is-upcoming"><strong>${item.daysUntilStart}</strong><span>NGÀY NỮA BẮT ĐẦU</span></div>`;

    return `
      <article class="rp-card rp-reveal ${mode === 'current' ? 'is-current' : 'is-upcoming'}" style="--rp-delay:${delayMs}ms">
        <div class="rp-card__top">
          <div class="rp-card__identity">
            <span class="rp-card__glyph">${item.symbol}${MONO}</span>
            <div class="rp-card__title-wrap">
              <span class="rp-card__kicker">${mode === 'current' ? '● ĐANG NGHỊCH HÀNH' : `⏳ KÉO DÀI ${item.durationDays} NGÀY`}</span>
              <h3 class="rp-card__name">${item.nameVi}</h3>
            </div>
          </div>
          ${bigMetric}
        </div>

        <div class="rp-card__sign-row">
          <span class="rp-card__sign-sym">${item.startPos.signSymbol}${MONO}</span>
          <span class="rp-card__sign-text">${item.signRangeVi}</span>
        </div>

        <div class="rp-card__dates">
          <div>
            <small>BẮT ĐẦU</small>
            <strong>${item.startDate.formattedVi}</strong>
            <span>${item.startPos.formattedShortVi}</span>
          </div>
          <div class="rp-card__arrow">→</div>
          <div>
            <small>KẾT THÚC</small>
            <strong>${item.endDate.formattedVi}</strong>
            <span>${item.endPos.formattedShortVi}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderTimeline(data) {
    const container = $('rpTimelineContainer');
    if (!container) return;

    const months = data.months || [];
    const rows = data.timelineRows || [];
    const todayPct = typeof data.todayProgressPct === 'number' ? data.todayProgressPct : 0;

    if ($('rpTimelineTitle') && data.rangeTitleVi) {
      $('rpTimelineTitle').textContent = `Lịch Trình Nghịch Hành · ${data.rangeTitleVi}`;
    }

    const monthHeadersHtml = months
      .map(
        (m, idx) => `
        <div class="rp-tl-month ${idx === 0 ? 'is-now' : ''}">
          <span class="rp-tl-month__name">${m.labelVi}</span>
          <span class="rp-tl-month__year">${m.year}</span>
        </div>`
      )
      .join('');

    const colsBgHtml = months
      .map((_, idx) => `<div class="rp-tl-col-bg ${idx === 0 ? 'is-now' : ''}"></div>`)
      .join('');

    const rowsHtml = rows
      .map((row, rowIdx) => {
        const delayMs = Math.min(rowIdx * 55, 480);
        const barsHtml = (row.periods || [])
          .map((p) => {
            const b = p.timelineBar;
            if (!b || b.widthPct <= 0) return '';
            const cls = [
              'gc-rt-bar',
              p.isCurrent ? 'is-current' : '',
              b.clippedStart ? 'is-clip-start' : '',
              b.clippedEnd ? 'is-clip-end' : ''
            ]
              .filter(Boolean)
              .join(' ');

            return `
              <div class="${cls}" style="left:${b.leftPct}%;width:${Math.max(b.widthPct, 1.5)}%;" tabindex="0">
                <span class="gc-rt-dot gc-rt-dot--start"></span>
                <span class="gc-rt-dot gc-rt-dot--end"></span>
                <div class="gc-rt-tooltip">
                  <div class="gc-rt-tooltip__title">${p.symbol}${MONO} ${p.nameVi} Nghịch Hành</div>
                  <div class="gc-rt-tooltip__date">${p.startDate.formattedVi} – ${p.endDate.formattedVi}</div>
                  <div class="gc-rt-tooltip__meta">${p.signRangeVi} · ${p.durationDays} ngày${
              p.isCurrent ? ` (Còn ${p.daysRemaining} ngày)` : ''
            }</div>
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <div class="rp-tl-row rp-reveal ${row.isCurrentlyRetrograde ? 'is-live-row' : ''}" style="--rp-delay:${delayMs}ms">
            <div class="rp-tl-planet">
              <span class="rp-tl-planet__glyph">${row.symbol}${MONO}</span>
              <span class="rp-tl-planet__name">${row.nameVi}</span>
              ${row.isCurrentlyRetrograde ? '<span class="rp-tl-planet__badge">℞</span>' : ''}
            </div>
            <div class="rp-tl-track">
              <div class="rp-tl-cols-bg">${colsBgHtml}</div>
              <div class="rp-tl-today-line" style="left:${todayPct}%;" title="Hôm nay (${data.todayVi})"></div>
              ${barsHtml}
            </div>
          </div>
        `;
      })
      .join('');

    container.innerHTML = `
      <div class="rp-tl-head">
        <div class="rp-tl-corner">THIÊN THỂ</div>
        <div class="rp-tl-months">${monthHeadersHtml}</div>
      </div>
      <div class="rp-tl-body">
        ${rowsHtml}
      </div>
    `;
  }

  /* ---------- 3. Scroll Reveal & Scroll Motion Animation khi kéo trang ---------- */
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
            } else if (entry.boundingClientRect.top > 0) {
              // Khi kéo ngược lên trên để phần tử ra khỏi đáy màn hình, reset để khi kéo xuống lại có hiệu ứng mượt
              entry.target.classList.remove('is-inview');
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -48px 0px' }
      );
    }
    document.querySelectorAll('.rp-reveal').forEach((el) => {
      revealObserver.observe(el);
    });
  }

  function initScrollMotion() {
    const titleBehind = document.querySelector('.rp-title-behind');
    if (!titleBehind) return;
    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = window.scrollY || window.pageYOffset || 0;
          const offset = Math.min(y * 0.22, 110);
          titleBehind.style.transform = `translate3d(0, ${offset}px, 0)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  async function loadRetrogrades() {
    try {
      const res = await fetch('/api/astrology/retrogrades');
      const json = await res.json();
      if (!json || !json.success || !json.data) {
        throw new Error((json && json.error) || 'Không thể tải dữ liệu.');
      }
      const data = json.data;
      const curList = data.currentRetrogrades || [];
      const upList = data.upcomingRetrogrades || [];

      if ($('rpTodayBadge') && data.todayVi) {
        $('rpTodayBadge').textContent = `HÔM NAY · ${data.todayVi}`;
      }
      if ($('rpStatCurrentNum')) {
        $('rpStatCurrentNum').textContent = String(curList.length);
      }
      if ($('rpStatUpcomingNum')) {
        $('rpStatUpcomingNum').textContent = String(upList.length);
      }
      if ($('rpAsideCurrentCount')) {
        $('rpAsideCurrentCount').textContent = `${curList.length} HÀNH TINH ĐANG NGHỊCH HÀNH`;
      }
      if ($('rpAsideUpcomingCount')) {
        $('rpAsideUpcomingCount').textContent = `${upList.length} HÀNH TINH SẮP NGHỊCH HÀNH`;
      }

      const curGrid = $('rpCurrentGrid');
      if (curGrid) {
        curGrid.innerHTML = curList.length
          ? curList.map((it, idx) => renderCard(it, 'current', idx)).join('')
          : '<div class="rp-loading">Hiện tại không có hành tinh nào đang nghịch hành.</div>';
      }

      const upGrid = $('rpUpcomingGrid');
      if (upGrid) {
        upGrid.innerHTML = upList.length
          ? upList.map((it, idx) => renderCard(it, 'upcoming', idx)).join('')
          : '<div class="rp-loading">Không có chu kỳ nghịch hành mới nào bắt đầu trong 6 tháng tới.</div>';
      }

      renderTimeline(data);
      observeScrollReveals();
    } catch (err) {
      if ($('rpCurrentGrid')) {
        $('rpCurrentGrid').innerHTML = `<div class="rp-loading">Không thể tải dữ liệu nghịch hành: ${err.message}</div>`;
      }
    }
  }

  /* ---------- 4. Đồng bộ thanh Ticker trên cùng ---------- */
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
      if (json && json.success && json.data && json.data.planets) {
        renderTicker(json.data.planets);
      }
    } catch (_) {}
  }

  initStarCursor();
  observeScrollReveals();
  initScrollMotion();
  loadRetrogrades();
  loadSkyTicker();
})();
