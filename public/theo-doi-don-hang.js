/* ==========================================================================
   THE ASTROLISH — TRẠM THEO DÕI ĐƠN HÀNG GIẢI MÃ BẢN ĐỒ SAO (/theo-doi-don-hang.html)
   Hiển thị thông tin khách hàng đã gửi đăng ký & trạng thái giải mã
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

  function formatVND(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + ' VNĐ';
  }

  function formatDateVi(isoDate) {
    if (!isoDate) return '—';
    const parts = String(isoDate).split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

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

    const hoverTargets = 'a, button, input, [role="button"]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
    }, { passive: true });
  }

  /* ---------- 2. Đọc đơn hàng từ localStorage / sessionStorage / URL ---------- */
  function loadLocalRegistrations() {
    try {
      const raw = localStorage.getItem(LOCAL_REGISTRATIONS_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  function findOrderLocally(queryStr) {
    const list = loadLocalRegistrations();
    const q = String(queryStr || '').trim().toLowerCase();

    if (q) {
      const normalizedCode = q.startsWith('#') ? q : `#${q}`;
      const matched = list.find(
        (item) =>
          (item.invoiceCode && item.invoiceCode.toLowerCase() === q) ||
          (item.invoiceCode && item.invoiceCode.toLowerCase() === normalizedCode) ||
          (item.docId && item.docId.toLowerCase() === q) ||
          (item.email && item.email.toLowerCase() === q)
      );
      if (matched) return matched;
    }

    try {
      const sRaw = sessionStorage.getItem(LAST_ORDER_KEY) || localStorage.getItem(LAST_ORDER_KEY);
      if (sRaw) return JSON.parse(sRaw);
    } catch (_) {}

    return list[0] || null;
  }

  /* ---------- 3. Render thông tin đơn hàng & tiến trình ---------- */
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
    } else {
      if (statusText) statusText.textContent = 'ĐÃ GHI NHẬN XÁC NHẬN THANH TOÁN · ĐANG ĐỐI SOÁT & KHỞI TẠO LỘ TRÌNH GIẢI MÃ';
      stepPayment?.classList.add('is-active');
    }
  }

  function renderOrder(order) {
    if (!order) {
      $('otInvoiceCode').textContent = 'CHƯA CÓ ĐƠN';
      $('otCreatedDateLine').textContent = 'Chưa tìm thấy đơn đăng ký trên trình duyệt này. Bạn có thể nhập mã đơn ở thanh tra cứu bên dưới.';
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
              <strong>${a.title || a.code || 'Chủ đề phụ'}</strong>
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

  function buildNatalUrlFromOrder(order) {
    const code = order?.invoiceCode || '';
    const docId = order?.docId || '';
    let day = 15;
    let month = 10;
    let year = 1998;
    if (order?.birthDate) {
      const dParts = String(order.birthDate).split('-');
      if (dParts.length === 3) {
        year = Number(dParts[0]) || 1998;
        month = Number(dParts[1]) || 10;
        day = Number(dParts[2]) || 15;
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
    if (!order) return;
    const { url, ctx } = buildNatalUrlFromOrder(order);
    const viewBtn = $('otViewMyChartBtn');
    const topNavLink = $('otTopNavNatalLink');

    const saveOrderCtx = () => {
      try {
        sessionStorage.setItem('astrolish_order_chart_ctx', JSON.stringify(ctx));
      } catch (_) {}
    };

    if (viewBtn) {
      viewBtn.href = url;
      viewBtn.addEventListener('click', saveOrderCtx);
    }
    if (topNavLink) {
      topNavLink.href = url;
      topNavLink.addEventListener('click', saveOrderCtx);
    }
  }

  /* ---------- 4. Đồng bộ trạng thái mới nhất từ Firestore sau khi Auth sẵn sàng ---------- */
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

  async function trySyncFromFirestore(order, docIdParam) {
    const targetDocId = docIdParam || order?.docId;
    if (!targetDocId) return null;
    try {
      const snap = await getDoc(doc(db, 'registrations', targetDocId));
      if (snap.exists()) {
        const remote = { ...(order || {}), ...snap.data(), docId: snap.id };
        mergeAndCacheOrders([remote]);
        renderOrder(remote);
        return remote;
      }
    } catch (_) {}
    return null;
  }

  async function loadRemoteOrdersForSignedInUser(fbUser, codeQuery, idQuery) {
    if (!fbUser || !fbUser.email) return;
    const emailKey = fbUser.email.toLowerCase();
    try {
      const tasks = [
        getDoc(doc(db, 'users', emailKey)).catch(() => null),
        getDocs(query(collection(db, 'registrations'), where('ownerEmail', '==', emailKey))).catch(() => null)
      ];
      if (fbUser.uid) {
        tasks.push(
          getDocs(query(collection(db, 'registrations'), where('ownerUid', '==', fbUser.uid))).catch(() => null)
        );
      }

      const [userSnap, byEmailSnap, byUidSnap] = await Promise.all(tasks);
      const map = new Map();

      if (userSnap && userSnap.exists()) {
        const d = userSnap.data() || {};
        if (Array.isArray(d.orders)) {
          d.orders.forEach((o) => {
            if (o && (o.invoiceCode || o.docId)) map.set(o.invoiceCode || o.docId, o);
          });
        }
      }

      [byEmailSnap, byUidSnap].forEach((snap) => {
        if (!snap) return;
        snap.forEach((docSnap) => {
          const data = docSnap.data() || {};
          const key = data.invoiceCode || docSnap.id;
          map.set(key, { ...(map.get(key) || {}), ...data, docId: docSnap.id });
        });
      });

      const remoteList = Array.from(map.values()).sort(
        (a, b) => Number(b.createdAtMs || 0) - Number(a.createdAtMs || 0)
      );
      if (!remoteList.length) return;

      mergeAndCacheOrders(remoteList);

      const q = String(codeQuery || idQuery || '').trim().toLowerCase();
      let picked = null;
      if (q) {
        const normalizedCode = q.startsWith('#') ? q : `#${q}`;
        picked = remoteList.find(
          (item) =>
            (item.invoiceCode && (item.invoiceCode.toLowerCase() === q || item.invoiceCode.toLowerCase() === normalizedCode)) ||
            (item.docId && item.docId.toLowerCase() === q)
        );
      }
      if (!picked) picked = remoteList[0];
      if (picked) {
        renderOrder(picked);
      }
    } catch (_) {}
  }

  /* ---------- 5. Ticker thiên văn ---------- */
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

  /* ---------- 6. Khởi chạy ---------- */
  initStarCursor();
  loadSkyTicker();

  const params = new URLSearchParams(window.location.search);
  const codeParam = params.get('code') || '';
  const idParam = params.get('id') || '';

  const initialOrder = findOrderLocally(codeParam || idParam);
  renderOrder(initialOrder);

  onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) return;
    const syncedById = await trySyncFromFirestore(initialOrder, idParam);
    if (!syncedById) {
      await loadRemoteOrdersForSignedInUser(fbUser, codeParam, idParam);
    }
  });

  const lookupForm = $('otLookupForm');
  if (lookupForm) {
    lookupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('otLookupInput')?.value?.trim() || '';
      if (!q) return;
      const found = findOrderLocally(q);
      if (found) {
        renderOrder(found);
        trySyncFromFirestore(found, found.docId);
      } else {
        alert('Không tìm thấy đơn đăng ký khớp với mã hoặc email này trên thiết bị hiện tại.');
      }
    });
  }
})();
