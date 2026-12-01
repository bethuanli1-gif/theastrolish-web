// Admin Dashboard logic with Firebase Auth & Firestore
import { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  collection, 
  addDoc,
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  showAuthLoading,
  hideAuthLoading
} from './firebase-config.js';

const LOCAL_REGISTRATIONS_KEY = 'astrolish_registrations_v1';
const LAST_ORDER_KEY = 'astrolish_last_order_v1';

function loadLocalRegistrations() {
  const map = new Map();
  try {
    const raw = localStorage.getItem(LOCAL_REGISTRATIONS_KEY);
    if (raw) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        list.forEach((item) => {
          if (item && item.invoiceCode) map.set(item.invoiceCode, item);
        });
      }
    }
  } catch (_) {}
  try {
    const lastRaw = localStorage.getItem(LAST_ORDER_KEY) || sessionStorage.getItem(LAST_ORDER_KEY);
    if (lastRaw) {
      const lastItem = JSON.parse(lastRaw);
      if (lastItem && lastItem.invoiceCode && !map.has(lastItem.invoiceCode)) {
        map.set(lastItem.invoiceCode, lastItem);
      }
    }
  } catch (_) {}
  return Array.from(map.values());
}

function saveLocalRegistrations(list) {
  try {
    localStorage.setItem(LOCAL_REGISTRATIONS_KEY, JSON.stringify(list));
  } catch (_) {}
}

const $ = (id) => document.getElementById(id);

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

  const hoverTargets = 'a, button, input, select, textarea, [role="button"], .stat-card, .admin-table tbody tr';
  document.addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.add('is-hovering');
  }, { passive: true });
  document.addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverTargets)) cursor.classList.remove('is-hovering');
  }, { passive: true });
}
initStarCursor();

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

function formatDate(timestamp, fallbackText = '') {
  if (!timestamp) return fallbackText || '—';
  if (timestamp.toDate) {
    const d = timestamp.toDate();
    return d.toLocaleString('vi-VN');
  }
  return timestamp;
}

function getOrderTimestampMs(data) {
  if (data?.createdAt?.toMillis) return data.createdAt.toMillis();
  if (typeof data?.createdAtMs === 'number') return data.createdAtMs;
  if (data?.createdAt?.seconds) return data.createdAt.seconds * 1000;
  return 0;
}

// 1. Theo dõi trạng thái đăng nhập
const ACC_SESSION_KEY = 'astrolish_active_user_v1';
try {
  const cachedSession = JSON.parse(localStorage.getItem(ACC_SESSION_KEY) || 'null');
  if (cachedSession && cachedSession.role === 'admin') {
    showAuthLoading(
      $('authSection'),
      'ĐANG MỞ DASHBOARD QUẢN TRỊ...',
      'Đang khôi phục phiên đăng nhập Quản trị viên...'
    );
  }
} catch (_) {}

onAuthStateChanged(auth, (user) => {
  hideAuthLoading($('authSection'));
  if (user) {
    try {
      localStorage.setItem(
        ACC_SESSION_KEY,
        JSON.stringify({
          uid: user.uid,
          name: user.displayName || 'Quản Trị Viên',
          email: (user.email || '').toLowerCase(),
          role: 'admin'
        })
      );
    } catch (_) {}
    $('authSection').style.display = 'none';
    $('dashboardSection').style.display = 'block';
    $('adminUserEmail').textContent = user.email;
    loadRegistrations();
  } else {
    try {
      localStorage.removeItem(ACC_SESSION_KEY);
    } catch (_) {}
    $('authSection').style.display = 'block';
    $('dashboardSection').style.display = 'none';
  }
});

// 2. Xử lý Đăng Nhập
$('loginForm')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('adminEmail').value.trim();
  const password = $('adminPassword').value;
  const errBox = $('authError');
  const btn = $('loginBtn');
  const authBox = $('authSection');

  errBox.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Đang xác thực...';
  showAuthLoading(
    authBox,
    'ĐANG XÁC THỰC QUẢN TRỊ VIÊN...',
    'Đang kết nối cổng quản trị The Astrolish...'
  );

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showAuthLoading(
      authBox,
      'ĐĂNG NHẬP THÀNH CÔNG!',
      'Đang mở Dashboard Quản Trị...'
    );
  } catch (err) {
    hideAuthLoading(authBox);
    errBox.style.display = 'block';
    errBox.textContent = 'Đăng nhập thất bại: ' + (err.message || 'Sai email hoặc mật khẩu');
  } finally {
    btn.disabled = false;
    btn.textContent = '✦ Đăng Nhập Dashboard';
  }
});

// 3. Xử lý Đăng Xuất
$('logoutBtn')?.addEventListener('click', async () => {
  if (confirm('Bạn có chắc chắn muốn đăng xuất không?')) {
    await signOut(auth);
  }
});

// 4. Nút Làm Mới
$('refreshBtn')?.addEventListener('click', () => {
  loadRegistrations();
});

// 5. Tải danh sách đơn đăng ký (Kết hợp Firestore & LocalStorage dự phòng, không bỏ sót đơn thiếu createdAt)
async function loadRegistrations() {
  const tbody = $('registrationsTbody');
  tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: var(--admin-text-muted);">Đang làm mới danh sách đơn...</td></tr>`;

  const mergedMap = new Map();
  const localOrders = loadLocalRegistrations();
  localOrders.forEach((loc) => {
    const key = loc.invoiceCode || loc.docId;
    if (key) {
      mergedMap.set(key, { ...loc, _isLocalOnly: !loc.docId });
    }
  });

  let firestoreError = null;
  try {
    // Tải toàn bộ collection registrations không dùng orderBy('createdAt') để tránh việc Firestore ẩn các đơn thiếu trường createdAt
    const snapshot = await getDocs(collection(db, 'registrations'));
    const remoteCodes = new Set();

    snapshot.forEach((docSnap) => {
      const data = docSnap.data() || {};
      const docId = docSnap.id;
      const key = data.invoiceCode || docId;
      remoteCodes.add(key);

      const existingLocal = mergedMap.get(key) || {};
      mergedMap.set(key, {
        ...existingLocal,
        ...data,
        docId,
        _isLocalOnly: false
      });
    });

    // Tự động đẩy các đơn mới chỉ lưu ở local lên Firestore khi Admin đang đăng nhập
    for (const loc of localOrders) {
      const key = loc.invoiceCode;
      if (key && !remoteCodes.has(key)) {
        try {
          const docRef = await addDoc(collection(db, 'registrations'), {
            invoiceCode: loc.invoiceCode,
            fullName: loc.fullName || 'Khách',
            email: loc.email || '',
            phone: loc.phone || '',
            birthDate: loc.birthDate || '',
            birthTime: loc.birthTime || '',
            birthPlace: loc.birthPlace || '',
            coordSummary: loc.coordSummary || '',
            note: loc.note || '',
            addons: Array.isArray(loc.addons) ? loc.addons : [],
            grandTotal: Number(loc.grandTotal || 399000),
            status: loc.status || 'pending',
            createdDateText: loc.createdDateText || '',
            createdAtMs: loc.createdAtMs || Date.now(),
            createdAt: serverTimestamp()
          });
          loc.docId = docRef.id;
          loc.syncedToFirestore = true;
          mergedMap.set(key, { ...loc, docId: docRef.id, _isLocalOnly: false });
        } catch (_) {}
      }
    }
    saveLocalRegistrations(Array.from(mergedMap.values()));
  } catch (err) {
    console.error('Lỗi tải registrations từ Firestore:', err);
    firestoreError = err;
  }

  const allOrders = Array.from(mergedMap.values()).sort(
    (a, b) => getOrderTimestampMs(b) - getOrderTimestampMs(a)
  );

  let totalOrders = 0;
  let pendingOrders = 0;
  let completedOrders = 0;
  let totalRevenue = 0;

  if (allOrders.length === 0) {
    const errNote = firestoreError
      ? `<br><small style="color: var(--admin-red);">Lưu ý Firestore: ${firestoreError.message}</small>`
      : '';
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: var(--admin-text-muted);">Chưa có đơn đăng ký nào trên hệ thống.${errNote}</td></tr>`;
    updateStats(0, 0, 0, 0);
    return;
  }

  let rowsHTML = '';
  allOrders.forEach((data) => {
    const docId = data.docId || '';
    const invoiceCode = data.invoiceCode || (docId ? docId.slice(0, 8) : '#AST');
    totalOrders++;
    const currentStatus = data.status || 'pending';
    if (currentStatus === 'pending' || currentStatus === 'payment_reported') pendingOrders++;
    if (currentStatus === 'completed') completedOrders++;
    totalRevenue += Number(data.grandTotal || 0);

    const addons = Array.isArray(data.addons) ? data.addons : [];
    const addonsHTML = addons.length > 0
      ? addons.map((a) => `<span class="addon-tag">${a.title || a.code || a.id} (+${formatVND(a.price)})</span>`).join('')
      : '<span style="color: var(--admin-text-muted);">Gói tiêu chuẩn (không chọn phụ)</span>';

    const paidBadge =
      currentStatus === 'payment_reported' || data.paymentReportedByCustomer
        ? `<div style="margin-top: 4px;"><span class="badge-status badge-contacted">✓ Khách đã báo thanh toán</span></div>`
        : '';

    rowsHTML += `
      <tr data-id="${docId}" data-code="${invoiceCode}">
        <td>
          <strong style="color: var(--admin-accent); font-family: var(--f-mono);">${invoiceCode}</strong>
          ${paidBadge}
          <small style="color: var(--admin-text-muted); display: block; margin-top: 3px;">${formatDate(data.createdAt, data.createdDateText)}</small>
        </td>
        <td>
          <strong>${data.fullName || 'Khách'}</strong><br>
          <small style="color: var(--admin-text-dim);">✉ ${data.email || '—'}</small><br>
          <small style="color: var(--admin-text-dim);">☎ ${data.phone || '—'}</small>
        </td>
        <td>
          <span>${data.birthDate || '—'} · ${data.birthTime || '—'}</span><br>
          <small style="color: var(--admin-text-muted);">📍 ${data.birthPlace || '—'}</small>
          ${data.note ? `<br><small style="color: var(--admin-gold);"><i>Ghi chú: ${data.note}</i></small>` : ''}
        </td>
        <td>${addonsHTML}</td>
        <td>
          <strong style="color: var(--admin-gold);">${formatVND(data.grandTotal)}</strong>
        </td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px;">
            <select class="status-select" data-doc-id="${docId}" data-code="${invoiceCode}">
              <option value="pending" ${currentStatus === 'pending' ? 'selected' : ''}>Chờ xử lý</option>
              <option value="payment_reported" ${currentStatus === 'payment_reported' ? 'selected' : ''}>Đã báo thanh toán</option>
              <option value="contacted" ${currentStatus === 'contacted' ? 'selected' : ''}>Đã liên hệ / Đang giải mã</option>
              <option value="completed" ${currentStatus === 'completed' ? 'selected' : ''}>Đã hoàn thành</option>
              <option value="cancelled" ${currentStatus === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
            </select>
            <button type="button" class="admin-del-order-btn" data-doc-id="${docId}" data-code="${invoiceCode}" title="Xóa đơn này" style="padding: 5px 8px; border-radius: 6px; border: 1px solid rgba(185,28,28,0.25); background: var(--admin-red-soft); color: var(--admin-red); font-size: 11px; font-weight: 600;">✕</button>
          </div>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = rowsHTML;
  updateStats(totalOrders, pendingOrders, completedOrders, totalRevenue);

  // Gắn sự kiện thay đổi trạng thái
  document.querySelectorAll('.status-select').forEach((select) => {
    select.addEventListener('change', async (e) => {
      const docId = e.target.getAttribute('data-doc-id');
      const code = e.target.getAttribute('data-code');
      const newStatus = e.target.value;

      // Cập nhật trong localStorage
      const localList = loadLocalRegistrations().map((item) =>
        item.invoiceCode === code || (docId && item.docId === docId)
          ? { ...item, status: newStatus }
          : item
      );
      saveLocalRegistrations(localList);

      if (docId) {
        try {
          await updateDoc(doc(db, 'registrations', docId), { status: newStatus });
        } catch (err) {
          alert('Đã lưu trạng thái trên thiết bị, nhưng chưa đồng bộ được Firestore: ' + err.message);
        }
      }
      loadRegistrations();
    });
  });

  // Gắn sự kiện xóa đơn khi Admin chủ động yêu cầu xóa
  document.querySelectorAll('.admin-del-order-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const docId = btn.getAttribute('data-doc-id');
      const code = btn.getAttribute('data-code');
      if (!confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn đơn ${code} không?`)) return;

      const remaining = loadLocalRegistrations().filter(
        (item) => item.invoiceCode !== code && (!docId || item.docId !== docId)
      );
      saveLocalRegistrations(remaining);
      try {
        const lastRaw = localStorage.getItem(LAST_ORDER_KEY);
        if (lastRaw && JSON.parse(lastRaw)?.invoiceCode === code) {
          localStorage.removeItem(LAST_ORDER_KEY);
          sessionStorage.removeItem(LAST_ORDER_KEY);
        }
      } catch (_) {}

      if (docId) {
        try {
          await deleteDoc(doc(db, 'registrations', docId));
        } catch (err) {
          console.warn('Không thể xóa trên Firestore:', err);
        }
      }
      loadRegistrations();
    });
  });
}

function updateStats(total, pending, completed, revenue) {
  $('statTotalOrders').textContent = total;
  $('statPendingOrders').textContent = pending;
  $('statCompletedOrders').textContent = completed;
  $('statTotalRevenue').textContent = formatVND(revenue);
}
