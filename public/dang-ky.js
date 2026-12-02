/* ==========================================================================
   THE ASTROLISH — TRANG ĐĂNG KÝ GIẢI MÃ BẢN ĐỒ SAO (/dang-ky.html)
   Tính toán chủ đề phụ (+10.000 VNĐ/chủ đề) & Xuất tờ hóa đơn đăng ký & Lưu Firebase
   ========================================================================== */

import {
  auth,
  db,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  collection,
  addDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  showAuthLoading,
  hideAuthLoading,
  notifySyncError
} from './firebase-config.js';

(function () {
  'use strict';

  const MONO = '\uFE0E';
  const BASE_PRICE = 399000;
  const ADDON_PRICE = 10000;
  const LOCAL_REGISTRATIONS_KEY = 'astrolish_registrations_v1';
  const LAST_ORDER_KEY = 'astrolish_last_order_v1';
  let currentRegistrationDocId = null;
  let currentSavePromise = null;

  const $ = (id) => document.getElementById(id);

  function loadLocalRegistrations() {
    try {
      const raw = localStorage.getItem(LOCAL_REGISTRATIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function upsertLocalRegistration(orderRecord) {
    if (!orderRecord || !orderRecord.invoiceCode) return;
    try {
      const list = loadLocalRegistrations();
      const idx = list.findIndex(
        (item) =>
          (item.invoiceCode && item.invoiceCode === orderRecord.invoiceCode) ||
          (orderRecord.docId && item.docId === orderRecord.docId)
      );
      const merged = idx !== -1 ? { ...list[idx], ...orderRecord } : orderRecord;
      if (idx !== -1) {
        list[idx] = merged;
      } else {
        list.unshift(merged);
      }
      localStorage.setItem(LOCAL_REGISTRATIONS_KEY, JSON.stringify(list));
      localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(merged));
      sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(merged));
    } catch (_) {}
  }

  function formatVND(amount) {
    return Number(amount || 0).toLocaleString('vi-VN') + ' VNĐ';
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

    const hoverTargets = 'a, button, input, select, label.rg-addon-card, [role="button"]';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
    }, { passive: true });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
    }, { passive: true });
  }

  /* ---------- 2. Tự động điền thông tin từ Bản Đồ Sao hiện tại vào khung khách hàng ---------- */
  function prefillFromNatalSession() {
    let data = null;

    // Ưu tiên 1: Lấy từ URL query params nếu khách bấm chuyển từ trang Bản Đồ Sao sang
    const params = new URLSearchParams(window.location.search);
    if (params.has('year') && params.has('month') && params.has('day')) {
      data = {
        name: params.get('name') || '',
        day: Number(params.get('day')),
        month: Number(params.get('month')),
        year: Number(params.get('year')),
        hour: Number(params.get('hour') ?? 14),
        minute: Number(params.get('minute') ?? 30),
        placeName: params.get('placeName') || 'TP. Hồ Chí Minh, Việt Nam',
        latitude: Number(params.get('latitude') || 10.7769),
        longitude: Number(params.get('longitude') || 106.7009)
      };
    }

    // Ưu tiên 2: Lấy từ Bản đồ sao vừa tra cứu trong sessionStorage
    if (!data) {
      try {
        const raw = sessionStorage.getItem('astrolish_natal_payload');
        if (raw) data = JSON.parse(raw);
      } catch (_) {}
    }

    // Ưu tiên 3: Lấy từ tài khoản đang đăng nhập ("Hồ sơ")
    let activeAccountEmail = '';
    let activeAccountName = '';
    try {
      const userRaw = localStorage.getItem('astrolish_active_user_v1');
      if (userRaw) {
        const activeUser = JSON.parse(userRaw);
        activeAccountEmail = activeUser?.email || '';
        activeAccountName = activeUser?.name || '';
        if (!data && activeAccountEmail) {
          const allAccRaw = localStorage.getItem('astrolish_accounts_v1');
          if (allAccRaw) {
            const allAcc = JSON.parse(allAccRaw);
            const foundAcc = allAcc.find(
              (a) => a.email && a.email.toLowerCase() === activeAccountEmail.toLowerCase()
            );
            if (foundAcc && Array.isArray(foundAcc.charts) && foundAcc.charts.length > 0) {
              data = foundAcc.charts[0];
            }
          }
        }
      }
    } catch (_) {}

    if (activeAccountEmail && $('regEmail') && !$('regEmail').value) {
      $('regEmail').value = activeAccountEmail;
    }

    if (!data) {
      if (activeAccountName && $('regFullName') && !$('regFullName').value) {
        $('regFullName').value = activeAccountName;
      }
      return;
    }

    if ((data.name || activeAccountName) && $('regFullName')) {
      $('regFullName').value = data.name || activeAccountName;
    }

    if (data.year && data.month && data.day && $('regBirthDate')) {
      const yyyy = String(data.year).padStart(4, '0');
      const mm = String(data.month).padStart(2, '0');
      const dd = String(data.day).padStart(2, '0');
      $('regBirthDate').value = `${yyyy}-${mm}-${dd}`;
    }

    if (data.hour !== undefined && data.minute !== undefined && $('regBirthTime')) {
      const hh = String(data.hour).padStart(2, '0');
      const min = String(data.minute).padStart(2, '0');
      $('regBirthTime').value = `${hh}:${min}`;
    }

    const placeInput = $('regBirthPlace');
    if (data.placeName && placeInput) {
      placeInput.value = data.placeName;
      if (window.AstrolishVNLocations) {
        const cleanName = String(data.placeName).replace(', Việt Nam', '').trim();
        const matched = window.AstrolishVNLocations.find(cleanName);
        if (matched) {
          placeInput.value = `${matched.name}, Việt Nam`;
          placeInput.dataset.lat = matched.lat.toFixed(4);
          placeInput.dataset.lon = matched.lon.toFixed(4);
          placeInput.dataset.coordSummary = matched.fullCoordText;
          if ($('regBirthLat')) $('regBirthLat').value = matched.lat.toFixed(4);
          if ($('regBirthLon')) $('regBirthLon').value = matched.lon.toFixed(4);
          const badge = placeInput.parentElement?.querySelector('.vn-loc-coord-badge');
          if (badge) {
            badge.innerHTML = `✦ Tọa độ: <strong>${matched.fullCoordText}</strong>`;
          }
        }
      }
    }
  }

  /* ---------- 3. Cập nhật chi phí tạm tính khi tick chọn chủ đề phụ ---------- */
  function getSelectedAddons() {
    const checkboxes = Array.from(document.querySelectorAll('input[name="addonTopic"]'));
    return checkboxes
      .filter((cb) => cb.checked)
      .map((cb) => ({
        code: (cb.value || '').toUpperCase(),
        title: cb.getAttribute('data-title') || '',
        price: Number(cb.getAttribute('data-price') || ADDON_PRICE)
      }));
  }

  function updateLiveSummary() {
    const selected = getSelectedAddons();
    const addonTotal = selected.length * ADDON_PRICE;
    const grandTotal = BASE_PRICE + addonTotal;

    // Đánh dấu class is-checked trên thẻ label
    document.querySelectorAll('.rg-addon-card').forEach((card) => {
      const input = card.querySelector('input[type="checkbox"]');
      card.classList.toggle('is-checked', !!(input && input.checked));
    });

    if ($('rgAddonCounter')) {
      $('rgAddonCounter').textContent = `Đã chọn: ${selected.length} chủ đề (+${formatVND(addonTotal)})`;
    }
    if ($('rgLiveTotal')) {
      $('rgLiveTotal').textContent = formatVND(grandTotal);
    }
    if ($('rgLiveDetail')) {
      if (selected.length === 0) {
        $('rgLiveDetail').textContent = `Luận giải bản đồ sao (${formatVND(BASE_PRICE)}) · Chưa chọn chủ đề phụ`;
      } else {
        $('rgLiveDetail').textContent = `Luận giải bản đồ sao (${formatVND(BASE_PRICE)}) + ${selected.length} chủ đề phụ (${formatVND(addonTotal)})`;
      }
    }
  }

  /* ---------- 4. Xuất Tờ Hóa Đơn Đăng Ký sau khi chọn xong ---------- */
  function formatDateVi(isoDate) {
    if (!isoDate) return '--/--/----';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }

  function renderInvoice(formData, selectedAddons) {
    const invoiceSection = $('rgInvoiceSection');
    const invoiceSheet = $('rgInvoiceSheet');
    if (!invoiceSection || !invoiceSheet) return;

    const addonTotal = selectedAddons.length * ADDON_PRICE;
    const grandTotal = BASE_PRICE + addonTotal;
    const invoiceCode = `#AST-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date();
    const createdDate = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const addonRowsHTML = selectedAddons.length
      ? selectedAddons
          .map(
            (item, idx) => `
            <tr class="rg-inv-table__addon-row">
              <td>${idx + 2}</td>
              <td>
                <span class="rg-inv-item-tag">Chủ đề mở rộng</span>
                <strong>${item.title}</strong>
              </td>
              <td class="is-right">${formatVND(item.price)}</td>
            </tr>`
          )
          .join('')
      : '';

    invoiceSheet.innerHTML = `
      <div class="rg-inv-header">
        <div>
          <span class="rg-inv-kicker">✦ HÓA ĐƠN XÁC NHẬN ĐĂNG KÝ · THE ASTROLISH</span>
          <h2 class="rg-inv-title">Phiếu Hóa Đơn Giải Mã Bản Đồ Sao</h2>
          <p class="rg-inv-meta">Mã hóa đơn: <strong>${invoiceCode}</strong> · Thời điểm khởi tạo: ${createdDate}</p>
        </div>
        <div class="rg-inv-status-badge">
          <span>⏱ THỜI GIAN NHẬN KẾT QUẢ</span>
          <strong>7 – 14 Ngày</strong>
        </div>
      </div>

      <!-- Thông tin khách hàng -->
      <div class="rg-inv-customer">
        <div class="rg-inv-customer__item">
          <span>HỌ VÀ TÊN</span>
          <strong>${formData.name}</strong>
        </div>
        <div class="rg-inv-customer__item">
          <span>NGÀY &amp; GIỜ SINH (DƯƠNG LỊCH)</span>
          <strong>${formatDateVi(formData.birthDate)} · ${formData.birthTime}</strong>
        </div>
        <div class="rg-inv-customer__item">
          <span>NƠI SINH &amp; TỌA ĐỘ ĐỊNH VỊ</span>
          <strong>${formData.birthPlace}</strong>
          ${formData.coordSummary ? `<small class="rg-inv-coord-sub">✦ ${formData.coordSummary} · GMT+7</small>` : ''}
        </div>
        <div class="rg-inv-customer__item">
          <span>EMAIL NHẬN KẾT QUẢ</span>
          <strong>${formData.email}${formData.phone ? ` · ${formData.phone}` : ''}</strong>
        </div>
        ${
          formData.note
            ? `<div class="rg-inv-customer__item is-full">
                <span>GHI CHÚ TRĂN TRỞ CÁ NHÂN</span>
                <strong>${formData.note}</strong>
              </div>`
            : ''
        }
      </div>

      <!-- Bảng kê chi tiết hạng mục & chi phí -->
      <div class="rg-inv-table-wrap">
        <table class="rg-inv-table">
          <thead>
            <tr>
              <th style="width: 56px;">STT</th>
              <th>HẠNG MỤC ĐĂNG KÝ LUẬN GIẢI</th>
              <th class="is-right" style="width: 170px;">THÀNH TIỀN</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>1</td>
              <td>
                <strong>Giải mã chuyên sâu Bản Đồ Sao Cá Nhân</strong>
                <span class="rg-inv-subline">Phân tích toàn bộ 10 hành tinh, 12 cung nhà Placidus, Góc hợp, La bàn sự nghiệp – tài chính, Nghiệp quả (La Hầu, Kế Đô, Chiron) &amp; lời khuyên cuộc sống.</span>
              </td>
              <td class="is-right"><strong>${formatVND(BASE_PRICE)}</strong></td>
            </tr>
            ${addonRowsHTML}
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" class="rg-inv-total-label">
                TỔNG CỘNG THANH TOÁN (${1 + selectedAddons.length} hạng mục)
              </td>
              <td class="is-right rg-inv-total-val">${formatVND(grandTotal)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- 5 Lưu ý quan trọng khi đăng ký dịch vụ -->
      <div class="rg-inv-notes">
        <h3 class="rg-inv-notes__title">LƯU Ý KHI ĐĂNG KÝ DỊCH VỤ</h3>
        <ul class="rg-inv-notes__list">
          <li>⋆ Các phân tích mang tính định hướng &amp; tự nhận thức, không phải dự đoán cố định về tương lai.</li>
          <li>⋆ Kết quả dựa trên bản đồ sao cá nhân tại thời điểm sinh, không thay thế cho quyết định thực tế của bạn.</li>
          <li>⋆ Một số yếu tố có thể thay đổi theo trải nghiệm sống và môi trường.</li>
          <li>⋆ Nội dung nhằm giúp bạn hiểu rõ bản thân và đưa ra lựa chọn phù hợp hơn.</li>
          <li>⋆ Thời gian trả kết quả được tính từ ngày Khách hàng hoàn thành thanh toán.</li>
        </ul>
      </div>

      <!-- Trạng thái xác nhận đơn hàng vào cơ sở dữ liệu Firebase -->
      <div class="rg-inv-status-save" id="rgInvStatusSave" style="margin-top: 8px; padding: 16px 20px; border-radius: 14px; background: rgba(25, 181, 255, 0.08); text-align: center;">
        <p style="margin: 0; color: #19b5ff; font-weight: 600; font-size: 14.5px;" id="rgSaveMessage">
          ⏳ Đang gửi và đồng bộ đơn đăng ký lên hệ thống The Astrolish...
        </p>
      </div>

      <!-- Khu vực Thanh Toán MoMo & Xác Nhận Đã Thanh Toán -->
      <div class="rg-inv-payment-box">
        <div class="rg-inv-payment-head">
          <div>
            <span class="rg-inv-payment-kicker">✦ CỔNG THANH TOÁN &amp; XÁC NHẬN DỊCH VỤ</span>
            <h3 class="rg-inv-payment-title">Hoàn Tất Thanh Toán Qua Ví MoMo</h3>
            <p class="rg-inv-payment-info">
              Số điện thoại nhận MoMo: <strong class="is-gold">0854208331</strong> · Số tiền: <strong class="is-gold">${formatVND(grandTotal)}</strong> · Nội dung chuyển khoản gợi ý: <code>${invoiceCode.replace('#', '')} ${formData.phone || formData.name}</code>
            </p>
          </div>
        </div>

        <div class="rg-inv-payment-actions">
          <a
            href="https://me.momo.vn/theastrolish"
            target="_blank"
            rel="noopener noreferrer"
            class="rg-momo-btn"
          >
            <span>✦ THANH TOÁN QUA MOMO (0854208331)</span>
            <i aria-hidden="true">↗</i>
          </a>

          <button type="button" class="rg-confirm-paid-btn" id="rgConfirmPaidBtn" data-invoice="${invoiceCode}">
            <span>✓ TÔI ĐÃ HOÀN TẤT THANH TOÁN</span>
          </button>
        </div>

        <div class="rg-inv-payment-reminder">
          <strong>✦ Quy định về thời gian xử lý &amp; xác nhận thanh toán:</strong>
          <p>
            Thời gian biên soạn và trả kết quả luận giải (<strong>7 – 14 ngày</strong>) chỉ bắt đầu được tính kể từ thời điểm <strong>The Astrolish</strong> chính thức nhận được khoản thanh toán của Quý khách. Trong trường hợp sau <strong>03 giờ</strong> kể từ khi khởi tạo hóa đơn mà hệ thống vẫn chưa ghi nhận được giao dịch thanh toán, đội ngũ <strong>The Astrolish</strong> sẽ chủ động liên hệ lại qua Email hoặc Số điện thoại/Zalo Quý khách đã đăng ký để hỗ trợ kiểm tra và xác nhận xem Quý khách có còn mong muốn tiếp tục thực hiện dịch vụ giải mã hay không.
          </p>
        </div>
      </div>
    `;

    const confirmBtn = $('rgConfirmPaidBtn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', async () => {
        confirmBtn.classList.add('is-confirmed');
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<span>⏳ ĐANG GHI NHẬN &amp; CHUYỂN TỚI TRẠM THEO DÕI...</span>';

        // Cập nhật trạng thái đã báo thanh toán vào bộ nhớ local ngay lập tức
        const confirmedOrderPayload = {
          invoiceCode,
          fullName: formData.name,
          email: formData.email,
          phone: formData.phone,
          birthDate: formData.birthDate,
          birthTime: formData.birthTime,
          birthPlace: formData.birthPlace,
          coordSummary: formData.coordSummary || '',
          note: formData.note || '',
          addons: selectedAddons,
          grandTotal,
          createdDateText: createdDate,
          createdAtMs: Date.now(),
          status: 'payment_reported',
          paymentReportedByCustomer: true,
          paymentReportedAtIso: new Date().toISOString(),
          ownerUid: auth.currentUser?.uid || '',
          ownerEmail: (auth.currentUser?.email || '').toLowerCase()
        };
        upsertLocalRegistration(confirmedOrderPayload);

        // Chờ quá trình tạo đơn Firestore hoàn tất (nếu đang chạy)
        if (currentSavePromise) {
          try {
            await Promise.race([
              currentSavePromise,
              new Promise((resolve) => setTimeout(resolve, 3500))
            ]);
          } catch (_) {}
        }

        // Cập nhật đồng thời cả `registrations` lẫn `users/{email}.orders` và ĐỢI hoàn tất trước khi chuyển trang
        const syncTasks = [];
        if (currentRegistrationDocId) {
          syncTasks.push(
            updateDoc(doc(db, 'registrations', currentRegistrationDocId), {
              paymentReportedByCustomer: true,
              paymentReportedAt: serverTimestamp(),
              paymentReportedAtIso: confirmedOrderPayload.paymentReportedAtIso,
              status: 'payment_reported'
            })
              .then(() => {
                upsertLocalRegistration({
                  invoiceCode,
                  docId: currentRegistrationDocId,
                  syncedToFirestore: true,
                  status: 'payment_reported'
                });
              })
              .catch((err) => {
                notifySyncError('cập nhật xác nhận thanh toán', err);
              })
          );
        } else {
          syncTasks.push(
            addDoc(collection(db, 'registrations'), {
              ...confirmedOrderPayload,
              createdAt: serverTimestamp(),
              paymentReportedAt: serverTimestamp()
            })
              .then((docRef) => {
                currentRegistrationDocId = docRef.id;
                upsertLocalRegistration({
                  invoiceCode,
                  docId: docRef.id,
                  syncedToFirestore: true,
                  status: 'payment_reported'
                });
              })
              .catch((err) => {
                notifySyncError('ghi nhận đơn thanh toán mới', err);
              })
          );
        }

        syncTasks.push(saveOrderBackupToUserDoc(confirmedOrderPayload));

        try {
          await Promise.race([
            Promise.allSettled(syncTasks),
            new Promise((resolve) => setTimeout(resolve, 3000))
          ]);
        } catch (_) {}

        const qs = new URLSearchParams({
          code: invoiceCode,
          ...(currentRegistrationDocId ? { id: currentRegistrationDocId } : {})
        }).toString();
        window.location.href = `/theo-doi-don-hang.html?${qs}`;
      });
    }

    invoiceSection.hidden = false;
    invoiceSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Lưu toàn bộ đơn vào localStorage (không tự động xóa đơn cũ) & đồng bộ lên Firestore
    const initialRecord = {
      invoiceCode,
      fullName: formData.name,
      email: formData.email,
      phone: formData.phone,
      birthDate: formData.birthDate,
      birthTime: formData.birthTime,
      birthPlace: formData.birthPlace,
      coordSummary: formData.coordSummary || '',
      note: formData.note || '',
      addons: selectedAddons,
      grandTotal,
      status: 'pending',
      createdDateText: createdDate,
      createdAtMs: Date.now(),
      syncedToFirestore: false
    };
    upsertLocalRegistration(initialRecord);

    currentSavePromise = saveRegistrationToFirebase({
      invoiceCode,
      customer: formData,
      addons: selectedAddons,
      grandTotal,
      status: 'pending',
      createdDate
    });
  }

  async function saveOrderBackupToUserDoc(orderPayload) {
    try {
      const activeUser = getActiveUser();
      const ownerEmail = (auth.currentUser?.email || activeUser?.email || orderPayload.email || '').trim().toLowerCase();
      if (!ownerEmail) return;
      const userRef = doc(db, 'users', ownerEmail);
      const snap = await getDoc(userRef);
      const prevOrders = snap.exists() && Array.isArray(snap.data()?.orders) ? snap.data().orders : [];
      const filtered = prevOrders.filter((o) => o.invoiceCode !== orderPayload.invoiceCode);
      filtered.unshift(orderPayload);

      if (snap.exists()) {
        await setDoc(
          userRef,
          {
            email: ownerEmail,
            orders: filtered,
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );
      } else if (activeUser?.role !== 'admin') {
        await setDoc(
          userRef,
          {
            uid: auth.currentUser?.uid || activeUser?.uid || '',
            name: activeUser?.name || orderPayload.fullName || 'Khách Lữ Hành',
            email: ownerEmail,
            role: 'customer',
            registeredVia: 'web',
            orders: filtered,
            createdAt: new Date().toISOString(),
            updatedAt: serverTimestamp()
          },
          { merge: true }
        );
      }
    } catch (err) {
      notifySyncError('lưu bản sao đơn vào hồ sơ tài khoản', err);
    }
  }

  async function saveRegistrationToFirebase(orderData) {
    const statusBox = $('rgInvStatusSave');
    const msgEl = $('rgSaveMessage');
    const createdAtMs = Date.now();
    const orderDocPayload = {
      invoiceCode: orderData.invoiceCode,
      fullName: orderData.customer.name,
      email: orderData.customer.email,
      phone: orderData.customer.phone,
      birthDate: orderData.customer.birthDate,
      birthTime: orderData.customer.birthTime,
      birthPlace: orderData.customer.birthPlace,
      coordSummary: orderData.customer.coordSummary || '',
      note: orderData.customer.note || '',
      addons: orderData.addons,
      grandTotal: orderData.grandTotal,
      status: 'pending', // pending | payment_reported | contacted | completed | cancelled
      createdAtMs,
      createdDateText: orderData.createdDate,
      ownerUid: auth.currentUser?.uid || '',
      ownerEmail: (auth.currentUser?.email || '').toLowerCase()
    };

    // Ghi đồng thời bản sao vào hồ sơ tài khoản users/{email} để Admin Dashboard luôn nhận đủ dữ liệu
    saveOrderBackupToUserDoc(orderDocPayload);

    try {
      const docRef = await addDoc(collection(db, 'registrations'), {
        ...orderDocPayload,
        createdAt: serverTimestamp()
      });
      currentRegistrationDocId = docRef.id;
      upsertLocalRegistration({
        invoiceCode: orderData.invoiceCode,
        docId: docRef.id,
        syncedToFirestore: true
      });

      if (statusBox && msgEl) {
        statusBox.style.background = 'rgba(78, 205, 196, 0.12)';
        statusBox.style.borderColor = 'rgba(78, 205, 196, 0.45)';
        msgEl.style.color = '#4ecdc4';
        msgEl.innerHTML = `✦ Đơn đăng ký đã được ghi nhận thành công trên hệ thống! Mã đơn: <strong>${orderData.invoiceCode}</strong>. Sau khi chuyển khoản MoMo, hãy bấm nút <strong>"Tôi đã hoàn tất thanh toán"</strong> bên dưới để theo dõi tiến trình giải mã.`;
      }
    } catch (err) {
      notifySyncError('lưu đơn đăng ký', err);
      if (statusBox && msgEl) {
        statusBox.style.background = 'rgba(255, 99, 116, 0.14)';
        statusBox.style.borderColor = 'rgba(255, 99, 116, 0.55)';
        msgEl.style.color = '#ff9aa6';
        msgEl.innerHTML = `⚠ Không thể đồng bộ đơn <strong>${orderData.invoiceCode}</strong> lên máy chủ Firestore (${err?.code || 'lỗi kết nối'}). Dữ liệu hiện chỉ lưu tạm trên thiết bị này — vui lòng kiểm tra lại kết nối hoặc báo cho The Astrolish.`;
      }
    }
  }

  /* ---------- 5. Bắt buộc Tài khoản & Lưu hồ sơ sinh trước khi đăng ký chuyên sâu ---------- */
  const ACC_USERS_KEY = 'astrolish_accounts_v1';
  const ACC_SESSION_KEY = 'astrolish_active_user_v1';
  const MAX_CHARTS_PER_USER = 3;
  let pendingBookingSubmission = null;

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

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACC_USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  }

  function saveAccounts(list) {
    try {
      localStorage.setItem(ACC_USERS_KEY, JSON.stringify(list));
    } catch (_) {}
  }

  function upsertLocalAccount(accObj) {
    if (!accObj || !accObj.email) return null;
    const emailKey = accObj.email.toLowerCase();
    const role = accObj.role || 'customer';
    const rawCharts = Array.isArray(accObj.charts) ? accObj.charts : [];
    const accounts = loadAccounts();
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
    saveAccounts(accounts);
    return normalized;
  }

  async function syncAccountToFirebase(accObj, { isNewCustomer = false } = {}) {
    if (!accObj || !accObj.email) return false;
    try {
      const emailKey = accObj.email.toLowerCase();
      const userRef = doc(db, 'users', emailKey);
      const isAdmin = accObj.role === 'admin';
      const chartsList = Array.isArray(accObj.charts) ? accObj.charts : [];
      const basePayload = {
        uid: accObj.uid || auth.currentUser?.uid || '',
        name: accObj.name || (isAdmin ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
        email: emailKey,
        charts: isAdmin ? chartsList : chartsList.slice(0, MAX_CHARTS_PER_USER),
        updatedAt: serverTimestamp()
      };

      let docExists = false;
      if (!isNewCustomer) {
        try {
          const existingSnap = await getDoc(userRef);
          docExists = existingSnap.exists();
        } catch (readErr) {
          notifySyncError('đọc hồ sơ trước khi lưu', readErr);
          return false;
        }
      }

      if (docExists) {
        await setDoc(userRef, basePayload, { merge: true });
      } else if (isNewCustomer || !isAdmin) {
        await setDoc(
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
      notifySyncError('lưu hồ sơ tài khoản', err);
      return false;
    }
  }

  function buildChartPayloadFromFormData(formData) {
    const dParts = String(formData.birthDate || '').split('-');
    const tParts = String(formData.birthTime || '').split(':');
    return {
      name: formData.name || 'Khách Lữ Hành Vũ Trụ',
      gender: 'female',
      day: Number(dParts[2] || 15),
      month: Number(dParts[1] || 10),
      year: Number(dParts[0] || 1998),
      hour: Number(tParts[0] ?? 14),
      minute: Number(tParts[1] ?? 30),
      placeName: formData.birthPlace || 'TP. Hồ Chí Minh, Việt Nam',
      latitude: Number($('regBirthLat')?.value || 10.7769),
      longitude: Number($('regBirthLon')?.value || 106.7009),
      timezone: 7
    };
  }

  function normalizeBirthPlaceKey(place) {
    return String(place || '').replace(/,\s*việt nam/i, '').trim().toLowerCase();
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

  async function ensureFormProfileSavedToUser(userObj, formData) {
    if (!userObj || !userObj.email || !formData) return;
    // Tài khoản Admin không tự động lưu lá số khách hàng vào tài khoản riêng khi mở/lập hóa đơn
    if (userObj.role === 'admin') return;
    const payload = buildChartPayloadFromFormData(formData);
    const emailKey = userObj.email.toLowerCase();
    const accounts = loadAccounts();
    let idx = accounts.findIndex((a) => a.email && a.email.toLowerCase() === emailKey);
    if (idx === -1) {
      accounts.unshift({
        uid: userObj.uid || '',
        name: userObj.name || formData.name || 'Khách Lữ Hành',
        email: emailKey,
        role: userObj.role || 'customer',
        registeredVia: userObj.role === 'admin' ? 'firebase-console' : 'web',
        createdAt: new Date().toISOString(),
        charts: []
      });
      idx = 0;
    }

    accounts[idx].charts = dedupeChartsList(accounts[idx].charts || []);
    const sameIdx = accounts[idx].charts.findIndex((c) => isSameBirthCoord(c, payload));

    if (sameIdx !== -1) {
      // Đã có bản đồ sao cùng ngày/giờ/nơi sinh -> cập nhật lại tên thật thay vì lưu thành bản thứ 2
      const existing = accounts[idx].charts[sameIdx];
      const bestName =
        payload.name && payload.name !== 'Khách Lữ Hành Vũ Trụ'
          ? payload.name
          : existing.name || payload.name;
      accounts[idx].charts[sameIdx] = {
        ...existing,
        ...payload,
        name: bestName,
        id: existing.id || 'chart_' + Date.now()
      };
      saveAccounts(accounts);
      await Promise.race([
        syncAccountToFirebase(accounts[idx]),
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
      return;
    }

    const isAdmin = accounts[idx].role === 'admin' || userObj.role === 'admin';
    if (isAdmin || accounts[idx].charts.length < MAX_CHARTS_PER_USER) {
      accounts[idx].charts.unshift({
        id: 'chart_' + Date.now(),
        savedAt: new Date().toLocaleDateString('vi-VN'),
        ...payload
      });
      saveAccounts(accounts);
      await Promise.race([
        syncAccountToFirebase(accounts[idx]),
        new Promise((resolve) => setTimeout(resolve, 1200))
      ]);
    }
  }

  function updateAuthStatusBar() {
    const bar = $('rgAuthStatusBar');
    const txt = $('rgAuthStatusText');
    const btn = $('rgOpenAuthBtn');
    const user = getActiveUser();
    if (!bar || !txt) return;

    if (user) {
      bar.style.borderColor = 'rgba(78, 205, 196, 0.45)';
      bar.style.background = 'rgba(78, 205, 196, 0.08)';
      txt.innerHTML = `✦ <strong style="color: #4ecdc4;">Đã xác thực tài khoản:</strong> <strong>${user.name || user.email}</strong> (${user.email}) — Hồ sơ ngày giờ sinh của bạn sẽ được lưu trữ an toàn cùng đơn đăng ký chuyên sâu.`;
      if (btn) btn.hidden = true;
      if ($('regEmail') && !$('regEmail').value && user.email) {
        $('regEmail').value = user.email;
      }
    } else {
      bar.style.borderColor = 'rgba(244, 180, 26, 0.42)';
      bar.style.background = 'rgba(244, 180, 26, 0.08)';
      txt.innerHTML = `✦ <strong style="color: var(--gold);">Yêu cầu tài khoản:</strong> Bạn bắt buộc cần <strong>Tạo tài khoản và Đăng nhập</strong> để lưu lại hồ sơ bản đồ sao trước khi đăng ký giải mã chuyên sâu.`;
      if (btn) btn.hidden = false;
    }
  }

  function initRegistrationAuthGate() {
    const modal = $('rgAuthGateModal');
    const closeBtn = $('rgAuthGateClose');
    const openBtn = $('rgOpenAuthBtn');
    const msgEl = $('rgAuthGateMsg');
    const regForm = $('rgGateRegisterForm');
    const loginForm = $('rgGateLoginForm');

    const showMsg = (text, isErr = true) => {
      if (!msgEl) return;
      msgEl.textContent = text;
      msgEl.className = 'gc-acc-msg ' + (isErr ? 'is-err' : 'is-ok');
      msgEl.hidden = false;
    };

    const switchTab = (tab) => {
      if (msgEl) msgEl.hidden = true;
      document.querySelectorAll('[data-rg-auth-tab]').forEach((b) => {
        b.classList.toggle('is-active', b.getAttribute('data-rg-auth-tab') === tab);
      });
      if (regForm) regForm.hidden = tab !== 'register';
      if (loginForm) loginForm.hidden = tab !== 'login';
    };

    const openAuthModal = () => {
      if (!modal) return;
      const curName = $('regFullName')?.value?.trim();
      const curEmail = $('regEmail')?.value?.trim();
      if (curName && $('rgGateRegName') && !$('rgGateRegName').value) $('rgGateRegName').value = curName;
      if (curEmail && $('rgGateRegEmail') && !$('rgGateRegEmail').value) $('rgGateRegEmail').value = curEmail;
      if (curEmail && $('rgGateLoginEmail') && !$('rgGateLoginEmail').value) $('rgGateLoginEmail').value = curEmail;
      switchTab('register');
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
    };

    const closeAuthModal = () => {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
    };

    window.__rgOpenAuthModal = openAuthModal;

    document.querySelectorAll('[data-rg-auth-tab]').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-rg-auth-tab')));
    });

    if (openBtn) openBtn.addEventListener('click', openAuthModal);
    if (closeBtn) closeBtn.addEventListener('click', closeAuthModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeAuthModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAuthModal();
    });

    async function afterAuthSuccess(activeUser) {
      setActiveUser(activeUser);
      updateAuthStatusBar();
      closeAuthModal();

      if (pendingBookingSubmission) {
        const { formData, selectedAddons } = pendingBookingSubmission;
        pendingBookingSubmission = null;
        if (!formData.email && activeUser.email) formData.email = activeUser.email;
        await ensureFormProfileSavedToUser(activeUser, formData);
        renderInvoice(formData, selectedAddons);
      }
    }

    const mapAuthErr = (err, mode) => {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') return 'Email này đã được đăng ký. Vui lòng chuyển sang tab Đăng nhập.';
      if (code === 'auth/weak-password') return 'Mật khẩu quá yếu. Vui lòng nhập tối thiểu 6 ký tự.';
      if (code === 'auth/invalid-email') return 'Địa chỉ email không hợp lệ.';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return 'Email hoặc mật khẩu chưa chính xác.';
      }
      return mode === 'register' ? 'Không thể tạo tài khoản. Vui lòng thử lại.' : 'Đăng nhập không thành công.';
    };

    if (regForm) {
      regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = ($('rgGateRegName')?.value || '').trim();
        const email = ($('rgGateRegEmail')?.value || '').trim();
        const pass = $('rgGateRegPass')?.value || '';
        const confirmPass = $('rgGateRegPassConfirm')?.value || '';
        const btn = $('rgGateRegSubmitBtn');
        const btnSpan = btn?.querySelector('span');
        const oldLabel = btnSpan ? btnSpan.textContent : '';
        const modalBox = modal?.querySelector('.gc-modal__box');

        if (pass !== confirmPass) {
          showMsg('Mật khẩu xác nhận không khớp.');
          return;
        }
        if (pass.length < 6) {
          showMsg('Mật khẩu phải có tối thiểu 6 ký tự.');
          return;
        }

        if (btn) btn.disabled = true;
        if (btnSpan) btnSpan.textContent = '✦ ĐANG TẠO TÀI KHOẢN & LƯU HỒ SƠ...';
        showAuthLoading(
          modalBox,
          'ĐANG KHỞI TẠO TÀI KHOẢN...',
          'Đang lưu hồ sơ ngày giờ sinh của bạn lên hệ thống...'
        );

        try {
          const cred = await createUserWithEmailAndPassword(auth, email, pass);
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
            new Promise((resolve) => setTimeout(resolve, 3500))
          ]);
          await afterAuthSuccess({
            uid: cred.user.uid,
            name: newAcc.name,
            email: newAcc.email,
            role: newAcc.role
          });
        } catch (err) {
          showMsg(mapAuthErr(err, 'register'));
        } finally {
          hideAuthLoading(modalBox);
          if (btn) btn.disabled = false;
          if (btnSpan && oldLabel) btnSpan.textContent = oldLabel;
        }
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = ($('rgGateLoginEmail')?.value || '').trim();
        const pass = $('rgGateLoginPass')?.value || '';
        const btn = $('rgGateLoginSubmitBtn');
        const btnSpan = btn?.querySelector('span');
        const oldLabel = btnSpan ? btnSpan.textContent : '';
        const modalBox = modal?.querySelector('.gc-modal__box');

        if (btn) btn.disabled = true;
        if (btnSpan) btnSpan.textContent = '✦ ĐANG ĐĂNG NHẬP...';
        showAuthLoading(
          modalBox,
          'ĐANG XÁC THỰC TÀI KHOẢN...',
          'Đang kết nối hồ sơ The Astrolish của bạn...'
        );

        try {
          const cred = await signInWithEmailAndPassword(auth, email, pass);
          const emailKey = (cred.user.email || email).toLowerCase();
          let resolvedRole = 'customer';
          let resolvedName = cred.user.displayName || emailKey.split('@')[0];
          let charts = [];
          try {
            const snap = await Promise.race([
              getDoc(doc(db, 'users', emailKey)),
              new Promise((resolve) => setTimeout(() => resolve('__TIMEOUT__'), 5000))
            ]);
            if (snap && snap !== '__TIMEOUT__' && snap.exists()) {
              const d = snap.data() || {};
              resolvedRole = d.role === 'admin' ? 'admin' : 'customer';
              resolvedName = d.name || resolvedName;
              charts = Array.isArray(d.charts) ? d.charts : [];
            } else if (snap && snap !== '__TIMEOUT__' && typeof snap.exists === 'function' && !snap.exists()) {
              resolvedRole = 'customer';
            }
          } catch (err) {
            notifySyncError('đọc hồ sơ tài khoản', err);
          }

          const acc = upsertLocalAccount({
            uid: cred.user.uid,
            name: resolvedName,
            email: emailKey,
            role: resolvedRole,
            registeredVia: resolvedRole === 'admin' ? 'firebase-console' : 'web',
            charts
          });
          if (resolvedRole === 'admin') {
            window.open('/admin.html', '_blank', 'noopener');
          }
          await afterAuthSuccess({
            uid: cred.user.uid,
            name: acc?.name || resolvedName,
            email: emailKey,
            role: resolvedRole
          });
        } catch (err) {
          showMsg(mapAuthErr(err, 'login'));
        } finally {
          hideAuthLoading(modalBox);
          if (btn) btn.disabled = false;
          if (btnSpan && oldLabel) btnSpan.textContent = oldLabel;
        }
      });
    }

    updateAuthStatusBar();
  }

  /* ---------- 6. Khởi tạo sự kiện Form & Scroll Reveal ---------- */
  function initBookingForm() {
    const form = $('rgBookingForm');
    const addonsGrid = $('rgAddonsGrid');

    if (addonsGrid) {
      addonsGrid.addEventListener('change', updateLiveSummary);
    }

    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const placeEl = $('regBirthPlace');
        const rawPlace = placeEl?.value?.trim() || 'TP. Hồ Chí Minh, Việt Nam';
        let coordSummary = placeEl?.dataset?.coordSummary || '';
        if (!coordSummary && window.AstrolishVNLocations) {
          const matched = window.AstrolishVNLocations.find(rawPlace.replace(', Việt Nam', ''));
          if (matched) coordSummary = matched.fullCoordText;
        }
        const formData = {
          name: $('regFullName')?.value?.trim() || 'Khách Lữ Hành Vũ Trụ',
          email: $('regEmail')?.value?.trim() || '',
          phone: $('regPhone')?.value?.trim() || '',
          birthPlace: rawPlace,
          coordSummary,
          birthDate: $('regBirthDate')?.value || '',
          birthTime: $('regBirthTime')?.value || '',
          note: $('regNote')?.value?.trim() || ''
        };
        const selectedAddons = getSelectedAddons();

        const activeUser = getActiveUser();
        if (!activeUser) {
          pendingBookingSubmission = { formData, selectedAddons };
          if (typeof window.__rgOpenAuthModal === 'function') {
            window.__rgOpenAuthModal();
          }
          return;
        }

        await ensureFormProfileSavedToUser(activeUser, formData);
        renderInvoice(formData, selectedAddons);
      });
    }

    updateLiveSummary();
  }

  function observeScrollReveals() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.rp-reveal').forEach((el) => el.classList.add('is-inview'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('is-inview');
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    document.querySelectorAll('.rp-reveal').forEach((el) => io.observe(el));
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

  initStarCursor();
  prefillFromNatalSession();
  initRegistrationAuthGate();
  initBookingForm();
  observeScrollReveals();
  loadSkyTicker();
})();
