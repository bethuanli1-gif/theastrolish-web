/* ==========================================================================
   THE ASTROLISH — TRẠM THEO DÕI LỘ TRÌNH GIẢI MÃ BẢN ĐỒ SAO (/theo-doi-don-hang.html)
   - Khi đăng nhập (User hoặc Admin) và mở không kèm ?code= / ?id=:
     Luôn hiển thị Danh Sách Lá Số Đơn Hàng Hiện Có (không tự đẩy vào 1 đơn lẻ).
   - Khi chọn 1 đơn hoặc truy cập link có ?code= / ?id=:
     Hiển thị chi tiết tiến trình 4 chặng & hóa đơn của đúng đơn đó + nút quay lại danh sách.
   ========================================================================== */

import {
  auth,
  db,
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  onAuthStateChanged
} from './firebase-config.js';

(function () {
  'use strict';

  const MONO = '\uFE0E';
  const BASE_PRICE = 399000;
  const LOCAL_REGISTRATIONS_KEY = 'astrolish_registrations_v1';
  const LAST_ORDER_KEY = 'astrolish_last_order_v1';

  const $ = (id) => document.getElementById(id);

  let currentAuthUser = null;
  let currentIsAdmin = false;
  let currentOrdersList = [];
  let currentDetailOrder = null;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeVi(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .trim();
  }

  function formatVND(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + ' VNĐ';
  }

  function formatDateVi(isoDate) {
    if (!isoDate) return '—';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function getOrderTimestampMs(data) {
    if (data?.createdAt?.toMillis) return data.createdAt.toMillis();
    if (typeof data?.createdAtMs === 'number') return data.createdAtMs;
    if (data?.createdAt?.seconds) return data.createdAt.seconds * 1000;
    return 0;
  }

  function getStatusMeta(status) {
    switch (status) {
      case 'completed':
        return { label: '✓ Đã hoàn thành', cls: 'is-done' };
      case 'contacted':
        return { label: '✦ Đang luận giải', cls: 'is-gold' };
      case 'cancelled':
        return { label: '✕ Đã hủy', cls: 'is-cancelled' };
      case 'pending':
        return { label: '⏳ Chờ xác nhận TT', cls: 'is-gold' };
      case 'payment_reported':
      default:
        return { label: '● Đã báo thanh toán', cls: '' };
    }
  }

  /* ---------- 1. Con trỏ ngôi sao kim cương ---------- */
  function initStarCursor() {
    const cursor = $('starCursor');
    if (!cursor || window.matchMedia('(hover: none)').matches) return;

    window.addEventListener(
      'mousemove',
      (e) => {
        cursor.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        if (!cursor.classList.contains('is-visible')) cursor.classList.add('is-visible');
      },
      { passive: true }
    );

    document.addEventListener('mouseleave', () => cursor.classList.remove('is-visible'));
    document.addEventListener('mouseenter', () => cursor.classList.add('is-visible'));

    const hoverTargets = 'a, button, input, [role="button"], .ot-order-card';
    document.addEventListener(
      'mouseover',
      (e) => {
        if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
      },
      { passive: true }
    );
    document.addEventListener(
      'mouseout',
      (e) => {
        if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
      },
      { passive: true }
    );
  }

  /* ---------- 2. Đọc & hợp nhất đơn hàng local ---------- */
  function loadLocalRegistrations() {
    const map = new Map();
    try {
      const raw = localStorage.getItem(LOCAL_REGISTRATIONS_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          list.forEach((o) => {
            if (o && (o.invoiceCode || o.docId)) map.set(o.invoiceCode || o.docId, o);
          });
        }
      }
    } catch (_) {}
    try {
      const sRaw = sessionStorage.getItem(LAST_ORDER_KEY) || localStorage.getItem(LAST_ORDER_KEY);
      if (sRaw) {
        const last = JSON.parse(sRaw);
        if (last && (last.invoiceCode || last.docId) && !map.has(last.invoiceCode || last.docId)) {
          map.set(last.invoiceCode || last.docId, last);
        }
      }
    } catch (_) {}
    return Array.from(map.values()).sort((a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a));
  }

  function mergeAndCacheOrders(ordersList) {
    if (!Array.isArray(ordersList) || !ordersList.length) return;
    try {
      const prev = loadLocalRegistrations();
      const map = new Map();
      prev.forEach((o) => {
        if (o && (o.invoiceCode || o.docId)) map.set(o.invoiceCode || o.docId, o);
      });
      ordersList.forEach((o) => {
        if (o && (o.invoiceCode || o.docId)) {
          const key = o.invoiceCode || o.docId;
          map.set(key, { ...(map.get(key) || {}), ...o });
        }
      });
      localStorage.setItem(LOCAL_REGISTRATIONS_KEY, JSON.stringify(Array.from(map.values())));
    } catch (_) {}
  }

  function findOrderInList(list, queryStr) {
    const q = String(queryStr || '').trim().toLowerCase();
    if (!q || !Array.isArray(list) || !list.length) return null;
    const normalizedCode = q.startsWith('#') ? q : `#${q}`;
    return (
      list.find(
        (item) =>
          (item.invoiceCode && (item.invoiceCode.toLowerCase() === q || item.invoiceCode.toLowerCase() === normalizedCode)) ||
          (item.docId && item.docId.toLowerCase() === q) ||
          (item.email && item.email.toLowerCase() === q)
      ) || null
    );
  }

  /* ---------- 3. Tạo link Bản Đồ Sao từ 1 đơn hàng ---------- */
  function buildNatalUrlFromOrder(order) {
    const code = order?.invoiceCode || '';
    const docId = order?.docId || '';
    let day = 15;
    let month = 10;
    let year = 1998;
    if (order?.birthDate) {
      const rawDate = String(order.birthDate).trim();
      const ymd = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
      const dmy = rawDate.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (ymd) {
        year = Number(ymd[1]) || 1998;
        month = Number(ymd[2]) || 10;
        day = Number(ymd[3]) || 15;
      } else if (dmy) {
        day = Number(dmy[1]) || 15;
        month = Number(dmy[2]) || 10;
        year = Number(dmy[3]) || 1998;
      }
    }
    let hour = 14;
    let minute = 30;
    if (order?.birthTime) {
      const tParts = String(order.birthTime).split(':');
      if (tParts.length >= 2) {
        hour = Number(tParts[0] ?? 14);
        minute = Number(tParts[1] ?? 30);
      }
    }

    let prevPayload = null;
    try {
      const raw = sessionStorage.getItem('astrolish_natal_payload');
      if (raw) prevPayload = JSON.parse(raw);
    } catch (_) {}

    const placeName = order?.birthPlace || prevPayload?.placeName || 'TP. Hồ Chí Minh, Việt Nam';
    const latitude = prevPayload?.latitude || 10.7769;
    const longitude = prevPayload?.longitude || 106.7009;

    const qs = new URLSearchParams({
      name: order?.fullName || prevPayload?.name || 'Khách Lữ Hành Vũ Trụ',
      gender: prevPayload?.gender || 'female',
      day,
      month,
      year,
      hour,
      minute,
      placeName,
      latitude,
      longitude,
      timezone: 7,
      fromOrder: '1',
      ...(code ? { orderCode: code } : {}),
      ...(docId ? { orderId: docId } : {})
    }).toString();

    return {
      url: `/ban-do-sao.html?${qs}`,
      ctx: {
        fromOrder: true,
        orderCode: code,
        orderId: docId,
        name: order?.fullName || '',
        day,
        month,
        year,
        hour,
        minute,
        placeName
      }
    };
  }

  function syncNatalChartLinks(order) {
    const viewBtn = $('otViewMyChartBtn');
    const topNavLink = $('otTopNavNatalLink');
    if (!order) {
      if (topNavLink) topNavLink.href = '/?tra-cuu=1';
      return;
    }
    const { url, ctx } = buildNatalUrlFromOrder(order);
    const saveOrderCtx = () => {
      try {
        sessionStorage.setItem('astrolish_order_chart_ctx', JSON.stringify(ctx));
      } catch (_) {}
    };

    if (viewBtn) {
      viewBtn.href = url;
      viewBtn.onclick = saveOrderCtx;
    }
    if (topNavLink) {
      topNavLink.href = url;
      topNavLink.onclick = saveOrderCtx;
    }
  }

  /* ---------- 4. Chuyển đổi chế độ Danh Sách ↔ Chi Tiết Đơn Hàng ---------- */
  function showListView({ updateUrl = false } = {}) {
    const listSec = $('otOrdersListSection');
    const detailView = $('otDetailView');
    if (listSec) listSec.hidden = false;
    if (detailView) detailView.hidden = true;
    currentDetailOrder = null;

    const topNavLink = $('otTopNavNatalLink');
    if (topNavLink) {
      topNavLink.href = '/?tra-cuu=1';
      topNavLink.onclick = null;
    }

    if (updateUrl && window.history && window.history.pushState && window.location.search) {
      window.history.pushState({ view: 'list' }, '', window.location.pathname);
    }
  }

  function showDetailView(order, { updateUrl = false } = {}) {
    const listSec = $('otOrdersListSection');
    const detailView = $('otDetailView');
    const backBar = $('otBackToListBar');
    const detailAdminBtn = $('otDetailAdminDashBtn');

    if (listSec) listSec.hidden = true;
    if (detailView) detailView.hidden = false;
    if (backBar) backBar.hidden = !currentAuthUser;
    if (detailAdminBtn) detailAdminBtn.hidden = !currentIsAdmin;

    currentDetailOrder = order;
    renderOrderDetail(order);

    if (updateUrl && order && window.history && window.history.pushState) {
      const qs = new URLSearchParams({
        ...(order.invoiceCode ? { code: order.invoiceCode } : {}),
        ...(order.docId ? { id: order.docId } : {})
      }).toString();
      const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
      window.history.pushState({ view: 'detail', code: order.invoiceCode || '', id: order.docId || '' }, '', nextUrl);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- 5. Render Danh Sách Lá Số Đơn Hàng ---------- */
  function renderOrdersList(orders, filterQuery = '') {
    const loadingEl = $('otOrdersLoading');
    const gridEl = $('otOrdersGrid');
    const emptyEl = $('otOrdersEmpty');
    const emptyTextEl = $('otOrdersEmptyText');
    const toolbarEl = $('otListToolbar');
    const countEl = $('otListCount');

    if (loadingEl) loadingEl.hidden = true;

    const allOrders = Array.isArray(orders) ? orders : [];
    const normQ = normalizeVi(filterQuery);
    const filtered = normQ
      ? allOrders.filter((o) => {
          const hay = normalizeVi(
            `${o.invoiceCode || ''} ${o.fullName || ''} ${o.email || ''} ${o.phone || ''} ${o.birthPlace || ''} ${formatDateVi(o.birthDate)}`
          );
          return hay.includes(normQ);
        })
      : allOrders;

    if (toolbarEl) {
      toolbarEl.hidden = allOrders.length === 0;
    }
    if (countEl) {
      countEl.innerHTML = normQ
        ? `HIỂN THỊ <strong>${filtered.length} / ${allOrders.length}</strong> LÁ SỐ ĐƠN HÀNG`
        : `TỔNG CỘNG <strong>${allOrders.length}</strong> LÁ SỐ ĐƠN HÀNG`;
    }

    if (!filtered.length) {
      if (gridEl) {
        gridEl.hidden = true;
        gridEl.innerHTML = '';
      }
      if (emptyEl) emptyEl.hidden = false;
      if (emptyTextEl) {
        if (!currentAuthUser) {
          emptyTextEl.innerHTML =
            '<strong>Bạn chưa đăng nhập.</strong> Hãy quay về <strong>Trang chủ → Hồ sơ</strong> để đăng nhập và xem danh sách lá số đơn hàng của bạn, hoặc nhập mã đơn <code>#AST-...</code> ở thanh tra cứu bên dưới.';
        } else if (normQ) {
          emptyTextEl.innerHTML = `Không tìm thấy lá số đơn hàng nào khớp với từ khóa <strong>"${escapeHtml(filterQuery)}"</strong>.`;
        } else if (currentIsAdmin) {
          emptyTextEl.innerHTML = 'Hiện chưa có đơn đăng ký giải mã bản đồ sao nào trên hệ thống.';
        } else {
          emptyTextEl.innerHTML =
            'Tài khoản của bạn hiện chưa có đơn đăng ký giải mã bản đồ sao nào. Hãy bắt đầu hành trình giải mã ngay nhé!';
        }
      }
      return;
    }

    if (emptyEl) emptyEl.hidden = true;
    if (!gridEl) return;
    gridEl.hidden = false;

    gridEl.innerHTML = filtered
      .map((order, idx) => {
        const statusMeta = getStatusMeta(order.status);
        const code = order.invoiceCode || (order.docId ? `#${order.docId.slice(0, 6)}` : `#ORDER-${idx + 1}`);
        const { url: natalUrl } = buildNatalUrlFromOrder(order);
        const addonsCount = Array.isArray(order.addons) ? order.addons.length : 0;
        const total = order.grandTotal || BASE_PRICE + addonsCount * 10000;
        const keyAttr = escapeHtml(order.invoiceCode || order.docId || '');

        return `
          <article class="ot-order-card" data-order-key="${keyAttr}">
            <div>
              <div class="ot-order-card__top">
                <div>
                  <span class="ot-order-card__code">${escapeHtml(code)}</span>
                  <span class="ot-order-card__date">${escapeHtml(order.createdDateText || 'Đơn đăng ký giải mã')}</span>
                </div>
                <span class="ot-order-badge ${statusMeta.cls}">${statusMeta.label}</span>
              </div>

              <div class="ot-order-card__body" style="margin-top: 14px;">
                <h2 class="ot-order-card__name">✦ ${escapeHtml(order.fullName || 'Khách Lữ Hành Vũ Trụ')}</h2>
                <p class="ot-order-card__meta">
                  Ngày sinh: <strong>${escapeHtml(formatDateVi(order.birthDate))} · ${escapeHtml(order.birthTime || '—')}</strong><br>
                  Nơi sinh: <strong>${escapeHtml(order.birthPlace || '—')}</strong><br>
                  Email: ${escapeHtml(order.email || '—')}${order.phone ? ` · ☎ ${escapeHtml(order.phone)}` : ''}
                </p>
                <div class="ot-order-card__price">
                  Chi phí: <strong>${formatVND(total)}</strong>${addonsCount > 0 ? ` · +${addonsCount} chủ đề phụ` : ''}
                </div>
              </div>
            </div>

            <div class="ot-order-card__actions">
              <button type="button" class="ot-btn ot-btn--gold ot-open-detail-btn" data-order-key="${keyAttr}">
                XEM LỘ TRÌNH CHI TIẾT →
              </button>
              <a href="${escapeHtml(natalUrl)}" class="ot-btn ot-open-natal-btn" data-order-key="${keyAttr}">
                ☉ XEM BẢN ĐỒ SAO
              </a>
            </div>
          </article>
        `;
      })
      .join('');

    gridEl.querySelectorAll('.ot-open-detail-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-order-key');
        const target = currentOrdersList.find((o) => (o.invoiceCode || o.docId || '') === key);
        if (target) {
          showDetailView(target, { updateUrl: true });
          if (target.docId) trySyncSingleOrderFromFirestore(target, target.docId);
        }
      });
    });

    gridEl.querySelectorAll('.ot-open-natal-btn').forEach((link) => {
      link.addEventListener('click', () => {
        const key = link.getAttribute('data-order-key');
        const target = currentOrdersList.find((o) => (o.invoiceCode || o.docId || '') === key);
        if (target) {
          const { ctx } = buildNatalUrlFromOrder(target);
          try {
            sessionStorage.setItem('astrolish_order_chart_ctx', JSON.stringify(ctx));
          } catch (_) {}
        }
      });
    });
  }

  /* ---------- 6. Render Chi Tiết 1 Đơn Hàng & Tiến Trình 4 Chặng ---------- */
  function updateStatusUI(status) {
    const statusText = $('otStatusText');
    const stepPayment = $('otStepPayment');
    const stepReading = $('otStepReading');
    const stepComplete = $('otStepComplete');

    [stepPayment, stepReading, stepComplete].forEach((el) => {
      if (!el) return;
      el.classList.remove('is-done', 'is-active');
    });

    const st = status || 'payment_reported';
    if (st === 'completed') {
      if (statusText) statusText.textContent = '✦ ĐÃ HOÀN TẤT LUẬN GIẢI · ĐÃ GỬI KẾT QUẢ QUA EMAIL CỦA BẠN';
      stepPayment?.classList.add('is-done');
      stepReading?.classList.add('is-done');
      stepComplete?.classList.add('is-done');
    } else if (st === 'contacted') {
      if (statusText) statusText.textContent = '✦ ĐÃ XÁC NHẬN THANH TOÁN · CHIÊM TINH GIA ĐANG LUẬN GIẢI BẢN ĐỒ SAO (07 – 14 NGÀY)';
      stepPayment?.classList.add('is-done');
      stepReading?.classList.add('is-active');
    } else if (st === 'cancelled') {
      if (statusText) statusText.textContent = 'ĐƠN ĐĂNG KÝ ĐÃ TẠM HỦY · LIÊN HỆ THE ASTROLISH NẾU CẦN HỖ TRỢ';
    } else if (st === 'pending') {
      if (statusText) statusText.textContent = 'ĐƠN ĐĂNG KÝ ĐANG CHỜ XÁC NHẬN THANH TOÁN';
      stepPayment?.classList.add('is-active');
    } else {
      if (statusText) statusText.textContent = 'ĐÃ GHI NHẬN XÁC NHẬN THANH TOÁN · ĐANG ĐỐI SOÁT & KHỞI TẠO LỘ TRÌNH GIẢI MÃ';
      stepPayment?.classList.add('is-active');
    }
  }

  function renderOrderDetail(order) {
    if (!order) {
      $('otInvoiceCode').textContent = 'KHÔNG TÌM THẤY ĐƠN';
      $('otCreatedDateLine').textContent =
        'Chưa tìm thấy thông tin đơn đăng ký khớp với đường dẫn này. Bạn có thể quay lại danh sách hoặc nhập mã đơn bên dưới.';
      return;
    }

    $('otInvoiceCode').textContent = order.invoiceCode || '#AST-000000';
    $('otCreatedDateLine').textContent = `Thời điểm khởi tạo: ${order.createdDateText || 'Vừa xong'} · Thời gian trả kết quả dự kiến: 07 – 14 ngày`;
    $('otFullName').textContent = order.fullName || 'Khách Lữ Hành Vũ Trụ';
    $('otEmailPhone').textContent = `${order.email || '—'}${order.phone ? ` · ☎ ${order.phone}` : ''}`;
    $('otBirthDateTime').textContent = `${formatDateVi(order.birthDate)} · ${order.birthTime || '—'}`;
    $('otBirthPlace').textContent = order.birthPlace || '—';

    const coordEl = $('otCoordSummary');
    if (coordEl) {
      coordEl.textContent = order.coordSummary ? `✦ Tọa độ thiên văn: ${order.coordSummary} · GMT+7` : '';
    }

    const noteBox = $('otNoteBox');
    const noteText = $('otNoteText');
    if (order.note && noteBox && noteText) {
      noteBox.hidden = false;
      noteText.textContent = order.note;
    } else if (noteBox) {
      noteBox.hidden = true;
    }

    const addons = Array.isArray(order.addons) ? order.addons : [];
    const tbody = $('otItemsTbody');
    if (tbody) {
      const addonRows = addons
        .map(
          (a, idx) => `
          <tr>
            <td>${idx + 2}</td>
            <td>
              <span style="color: var(--neon-blue); font-family: var(--f-mono); font-size: 11px; text-transform: uppercase; display: block;">Chủ đề phụ mở rộng</span>
              <strong>${escapeHtml(a.title || a.code || 'Chủ đề phụ')}</strong>
            </td>
            <td class="is-right">${formatVND(a.price || 10000)}</td>
          </tr>`
        )
        .join('');

      tbody.innerHTML = `
        <tr>
          <td>1</td>
          <td>
            <span style="color: var(--gold); font-family: var(--f-mono); font-size: 11px; text-transform: uppercase; display: block;">Hạng mục tiêu chuẩn</span>
            <strong>Giải mã chuyên sâu Bản Đồ Sao Cá Nhân (10 hành tinh, 12 cung nhà Placidus, Góc hợp &amp; Nghiệp quả)</strong>
          </td>
          <td class="is-right"><strong>${formatVND(BASE_PRICE)}</strong></td>
        </tr>
        ${addonRows}
      `;
    }

    const total = order.grandTotal || BASE_PRICE + addons.length * 10000;
    if ($('otGrandTotal')) {
      $('otGrandTotal').textContent = formatVND(total);
    }

    updateStatusUI(order.status || 'payment_reported');
    syncNatalChartLinks(order);
  }

  /* ---------- 7. Tải dữ liệu đơn hàng từ Firestore theo vai trò (Admin / User) ---------- */
  async function trySyncSingleOrderFromFirestore(order, docIdParam) {
    const targetDocId = docIdParam || order?.docId;
    if (!targetDocId) return null;
    try {
      const snap = await getDoc(doc(db, 'registrations', targetDocId));
      if (snap.exists()) {
        const remote = { ...(order || {}), ...snap.data(), docId: snap.id };
        mergeAndCacheOrders([remote]);
        if (currentDetailOrder && (currentDetailOrder.docId === snap.id || currentDetailOrder.invoiceCode === remote.invoiceCode)) {
          currentDetailOrder = remote;
          renderOrderDetail(remote);
        }
        return remote;
      }
    } catch (_) {}
    return null;
  }

  async function fetchOrdersForSignedInUser(fbUser) {
    const emailKey = (fbUser.email || '').toLowerCase();
    let isAdmin = false;
    let userDocData = null;

    try {
      const userSnap = await getDoc(doc(db, 'users', emailKey));
      if (userSnap.exists()) {
        userDocData = userSnap.data() || {};
        isAdmin = userDocData.role === 'admin';
      }
    } catch (_) {}

    currentIsAdmin = isAdmin;

    const orderMap = new Map();
    const putOrder = (ord, docIdVal = '') => {
      if (!ord || (!ord.invoiceCode && !docIdVal)) return;
      const key = ord.invoiceCode || docIdVal;
      const prev = orderMap.get(key) || {};
      orderMap.set(key, { ...prev, ...ord, docId: docIdVal || ord.docId || prev.docId || '' });
    };

    if (isAdmin) {
      // Admin: tải toàn bộ đơn hàng trên hệ thống (registrations + users.orders + local)
      loadLocalRegistrations().forEach((o) => putOrder(o));

      const [regSnap, usersSnap] = await Promise.all([
        getDocs(collection(db, 'registrations')).catch(() => null),
        getDocs(collection(db, 'users')).catch(() => null)
      ]);

      if (regSnap) {
        regSnap.forEach((d) => putOrder(d.data() || {}, d.id));
      }
      if (usersSnap) {
        usersSnap.forEach((uSnap) => {
          const u = uSnap.data() || {};
          if (Array.isArray(u.orders)) {
            u.orders.forEach((o) => putOrder(o));
          }
        });
      }
    } else {
      // Khách hàng: chỉ lấy các đơn thuộc đúng tài khoản đang đăng nhập
      if (userDocData && Array.isArray(userDocData.orders)) {
        userDocData.orders.forEach((o) => putOrder(o));
      }

      const queries = [
        getDocs(query(collection(db, 'registrations'), where('ownerEmail', '==', emailKey))).catch(() => null)
      ];
      if (fbUser.uid) {
        queries.push(
          getDocs(query(collection(db, 'registrations'), where('ownerUid', '==', fbUser.uid))).catch(() => null)
        );
      }

      const snaps = await Promise.all(queries);
      snaps.forEach((snap) => {
        if (!snap) return;
        snap.forEach((d) => putOrder(d.data() || {}, d.id));
      });

      // Hợp nhất thêm đơn local chỉ của đúng email tài khoản này
      loadLocalRegistrations().forEach((loc) => {
        const locEmail = String(loc.ownerEmail || loc.email || '').trim().toLowerCase();
        if (locEmail && locEmail === emailKey) {
          putOrder(loc);
        }
      });
    }

    const sortedList = Array.from(orderMap.values()).sort(
      (a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a)
    );
    mergeAndCacheOrders(sortedList);
    return { isAdmin, orders: sortedList };
  }

  function updateListHeaderForRole(fbUser, isAdmin) {
    const rolePill = $('otListRolePill');
    const titleEl = $('otListTitle');
    const subEl = $('otListSub');
    const adminDashBtn = $('otAdminDashBtn');
    const detailAdminBtn = $('otDetailAdminDashBtn');

    if (adminDashBtn) adminDashBtn.hidden = !isAdmin;
    if (detailAdminBtn) detailAdminBtn.hidden = !isAdmin;

    if (!fbUser) {
      if (rolePill) {
        rolePill.classList.remove('is-admin');
        rolePill.textContent = '✦ CHƯA ĐĂNG NHẬP TÀI KHOẢN';
      }
      if (titleEl) titleEl.textContent = 'Trạm Theo Dõi Lộ Trình Giải Mã';
      if (subEl) {
        subEl.textContent =
          'Đăng nhập tài khoản tại Trang chủ để xem toàn bộ danh sách lá số đơn hàng, hoặc tra cứu nhanh bằng mã đơn bên dưới.';
      }
      return;
    }

    if (isAdmin) {
      if (rolePill) {
        rolePill.classList.add('is-admin');
        rolePill.textContent = `✦ QUẢN TRỊ VIÊN (ADMIN) · ${fbUser.email}`;
      }
      if (titleEl) titleEl.textContent = 'Danh Sách Lá Số Đơn Hàng Toàn Hệ Thống';
      if (subEl) {
        subEl.textContent =
          'Chọn bất kỳ lá số đơn hàng nào bên dưới để theo dõi chi tiết tiến trình giải mã 4 chặng hoặc mở trực tiếp bản đồ sao của khách.';
      }
    } else {
      if (rolePill) {
        rolePill.classList.remove('is-admin');
        rolePill.textContent = `✦ TÀI KHOẢN KHÁCH HÀNG · ${fbUser.email}`;
      }
      if (titleEl) titleEl.textContent = 'Danh Sách Lá Số Đơn Hàng Của Bạn';
      if (subEl) {
        subEl.textContent =
          'Chọn một lá số đơn hàng bên dưới để xem chi tiết lộ trình 4 chặng giải mã hoặc mở lại bản đồ sao tương ứng.';
      }
    }
  }

  /* ---------- 8. Ticker thiên văn ---------- */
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

  /* ---------- 9. Khởi chạy & Điều phối Chế Độ Danh Sách / Chi Tiết ---------- */
  initStarCursor();
  loadSkyTicker();

  function getUrlQueryParams() {
    const params = new URLSearchParams(window.location.search);
    return {
      codeParam: (params.get('code') || '').trim(),
      idParam: (params.get('id') || '').trim()
    };
  }

  const initialQuery = getUrlQueryParams();
  const hasExplicitOrderParam = Boolean(initialQuery.codeParam || initialQuery.idParam);

  if (hasExplicitOrderParam) {
    const localMatched = findOrderInList(loadLocalRegistrations(), initialQuery.codeParam || initialQuery.idParam);
    showDetailView(localMatched, { updateUrl: false });
  } else {
    // Mặc định mở ở chế độ Danh Sách (tránh lóe nhầm 1 đơn cũ trước khi Auth hoàn tất)
    showListView({ updateUrl: false });
  }

  $('otBackToListBtn')?.addEventListener('click', () => {
    showListView({ updateUrl: true });
    renderOrdersList(currentOrdersList, $('otListSearchInput')?.value || '');
  });

  $('otListSearchInput')?.addEventListener('input', (e) => {
    renderOrdersList(currentOrdersList, e.target.value || '');
  });

  window.addEventListener('popstate', () => {
    const { codeParam, idParam } = getUrlQueryParams();
    if (codeParam || idParam) {
      const matched =
        findOrderInList(currentOrdersList, codeParam || idParam) ||
        findOrderInList(loadLocalRegistrations(), codeParam || idParam);
      showDetailView(matched, { updateUrl: false });
    } else {
      showListView({ updateUrl: false });
      renderOrdersList(currentOrdersList, $('otListSearchInput')?.value || '');
    }
  });

  onAuthStateChanged(auth, async (fbUser) => {
    currentAuthUser = fbUser || null;
    const { codeParam, idParam } = getUrlQueryParams();

    if (!fbUser) {
      currentIsAdmin = false;
      currentOrdersList = [];
      updateListHeaderForRole(null, false);
      if (codeParam || idParam) {
        const localMatched = findOrderInList(loadLocalRegistrations(), codeParam || idParam);
        showDetailView(localMatched, { updateUrl: false });
      } else {
        showListView({ updateUrl: false });
        renderOrdersList([], '');
      }
      return;
    }

    const { isAdmin, orders } = await fetchOrdersForSignedInUser(fbUser);
    currentOrdersList = orders;
    updateListHeaderForRole(fbUser, isAdmin);

    if (codeParam || idParam) {
      let matched = findOrderInList(orders, codeParam || idParam);
      if (!matched && idParam) {
        matched = await trySyncSingleOrderFromFirestore(null, idParam);
      }
      showDetailView(matched, { updateUrl: false });
    } else {
      // Đang đăng nhập (User hoặc Admin) & không có ?code=/?id= -> LUÔN hiện Danh Sách Lá Số Đơn Hàng
      showListView({ updateUrl: false });
      renderOrdersList(orders, $('otListSearchInput')?.value || '');
    }
  });

  const lookupForm = $('otLookupForm');
  if (lookupForm) {
    lookupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = $('otLookupInput')?.value?.trim() || '';
      if (!q) return;

      const found =
        findOrderInList(currentOrdersList, q) ||
        findOrderInList(loadLocalRegistrations(), q);

      if (found) {
        showDetailView(found, { updateUrl: true });
        if (found.docId) trySyncSingleOrderFromFirestore(found, found.docId);
      } else {
        alert('Không tìm thấy lá số đơn hàng khớp với mã hoặc email này.');
      }
    });
  }
})();
