/* ==========================================================================
   THE ASTROLISH — TRANG ĐĂNG KÝ GIẢI MÃ BẢN ĐỒ SAO (/dang-ky.html)
   Tính toán chủ đề phụ (+10.000 VNĐ/chủ đề) & Xuất tờ hóa đơn đăng ký & Lưu Firebase
   ========================================================================== */

import { db, collection, addDoc, doc, updateDoc, serverTimestamp } from './firebase-config.js';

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

    // Ưu tiên 3: Lấy từ tài khoản đang đăng nhập ("Bản đồ sao của tôi")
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

        <div class="rg-paid-feedback" id="rgPaidFeedback" hidden>
          ✦ <strong>Đã ghi nhận xác nhận thanh toán cho mã đơn ${invoiceCode}!</strong> Đội ngũ The Astrolish đang tiến hành kiểm tra giao dịch và sẽ gửi email phản hồi xác nhận khởi tạo lộ trình giải mã cho bạn trong thời gian sớm nhất.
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
    const feedbackEl = $('rgPaidFeedback');
    if (confirmBtn && feedbackEl) {
      confirmBtn.addEventListener('click', async () => {
        confirmBtn.classList.add('is-confirmed');
        confirmBtn.disabled = true;
        confirmBtn.innerHTML = '<span>⏳ ĐANG GHI NHẬN &amp; CHUYỂN TỚI TRẠM THEO DÕI...</span>';
        feedbackEl.hidden = false;

        // Cập nhật trạng thái đã báo thanh toán vào bộ nhớ local ngay lập tức
        upsertLocalRegistration({
          invoiceCode,
          status: 'payment_reported',
          paymentReportedByCustomer: true,
          paymentReportedAtIso: new Date().toISOString()
        });

        // Chờ quá trình tạo đơn Firestore hoàn tất (nếu đang chạy)
        if (currentSavePromise) {
          try {
            await Promise.race([
              currentSavePromise,
              new Promise((resolve) => setTimeout(resolve, 3500))
            ]);
          } catch (_) {}
        }

        if (currentRegistrationDocId) {
          try {
            await updateDoc(doc(db, 'registrations', currentRegistrationDocId), {
              paymentReportedByCustomer: true,
              paymentReportedAt: serverTimestamp(),
              status: 'payment_reported'
            });
            upsertLocalRegistration({
              invoiceCode,
              docId: currentRegistrationDocId,
              syncedToFirestore: true,
              status: 'payment_reported'
            });
          } catch (_) {}
        }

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

  async function saveRegistrationToFirebase(orderData) {
    const statusBox = $('rgInvStatusSave');
    const msgEl = $('rgSaveMessage');
    try {
      const docRef = await addDoc(collection(db, 'registrations'), {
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
        createdAt: serverTimestamp(),
        createdAtMs: Date.now(),
        createdDateText: orderData.createdDate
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
      console.error('Lỗi khi lưu đơn:', err);
      if (statusBox && msgEl) {
        statusBox.style.background = 'rgba(244, 180, 26, 0.12)';
        statusBox.style.borderColor = 'rgba(244, 180, 26, 0.45)';
        msgEl.style.color = '#f4b41a';
        msgEl.innerHTML = `✦ Mã đơn <strong>${orderData.invoiceCode}</strong> đã được khởi tạo và lưu trữ trên thiết bị. Sau khi chuyển khoản MoMo, hãy bấm <strong>"Tôi đã hoàn tất thanh toán"</strong> bên dưới để mở trang theo dõi đơn hàng.`;
      }
    }
  }

  /* ---------- 5. Khởi tạo sự kiện Form & Scroll Reveal ---------- */
  function initBookingForm() {
    const form = $('rgBookingForm');
    const addonsGrid = $('rgAddonsGrid');

    if (addonsGrid) {
      addonsGrid.addEventListener('change', updateLiveSummary);
    }

    if (form) {
      form.addEventListener('submit', (e) => {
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
  initBookingForm();
  observeScrollReveals();
  loadSkyTicker();
})();
