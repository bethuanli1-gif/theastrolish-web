// Admin Dashboard logic with Firebase Auth & Firestore
import { 
  auth, 
  db, 
  onAuthStateChanged, 
  signOut,
  collection, 
  addDoc,
  getDocs,
  getDoc,
  setDoc,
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

// 1. Bảo vệ truy cập Admin: Chặn hoàn toàn nếu chưa đăng nhập hoặc tài khoản không phải Admin
const ACC_SESSION_KEY = 'astrolish_active_user_v1';
let denyRedirectTimer = null;

function blockNonAdminAccess(title, description) {
  hideAuthLoading($('adminGuardChecking'));
  if ($('adminGuardChecking')) $('adminGuardChecking').style.display = 'none';
  if ($('dashboardSection')) $('dashboardSection').style.display = 'none';
  if ($('adminAccessDenied')) {
    $('adminAccessDenied').style.display = 'block';
    if ($('adminDeniedTitle')) $('adminDeniedTitle').textContent = title;
    if ($('adminDeniedDesc')) $('adminDeniedDesc').textContent = description;
  }

  let sec = 3;
  const cdEl = $('adminDeniedCountdown');
  if (cdEl) cdEl.textContent = `Tự động chuyển về Trang chủ sau ${sec} giây...`;
  clearInterval(denyRedirectTimer);
  denyRedirectTimer = setInterval(() => {
    sec--;
    if (sec <= 0) {
      clearInterval(denyRedirectTimer);
      window.location.replace('/index.html');
    } else if (cdEl) {
      cdEl.textContent = `Tự động chuyển về Trang chủ sau ${sec} giây...`;
    }
  }, 1000);
}

async function verifyIsAdminUser(fbUser) {
  if (!fbUser || !fbUser.email) return false;
  const emailKey = fbUser.email.toLowerCase();

  let localAcc = null;
  try {
    const localAccs = JSON.parse(localStorage.getItem('astrolish_accounts_v1') || '[]');
    localAcc = Array.isArray(localAccs)
      ? localAccs.find((a) => a.email && a.email.toLowerCase() === emailKey)
      : null;
  } catch (_) {}

  try {
    // BẮT BUỘC xác minh trực tiếp với Firestore (Fail-Closed: timeout hoặc lỗi mạng đều từ chối truy cập)
    const snap = await Promise.race([
      getDoc(doc(db, 'users', emailKey)),
      new Promise((resolve) => setTimeout(() => resolve('__TIMEOUT__'), 6000))
    ]);

    if (!snap || snap === '__TIMEOUT__') {
      return false;
    }

    if (snap.exists()) {
      const d = snap.data() || {};
      const isAdm = d.role === 'admin' || d.registeredVia === 'firebase-console';
      if (!isAdm) {
        // Đảm bảo giữ nguyên quyền customer trong phiên trình duyệt
        try {
          localStorage.setItem(
            ACC_SESSION_KEY,
            JSON.stringify({
              uid: fbUser.uid,
              name: d.name || fbUser.displayName || emailKey.split('@')[0],
              email: emailKey,
              role: 'customer'
            })
          );
        } catch (_) {}
      }
      return isAdm;
    }

    // Nếu document chưa có trên Firestore: chỉ cho phép khi KHÔNG phải tài khoản đăng ký qua web
    if (localAcc && (localAcc.role === 'customer' || localAcc.registeredVia === 'web')) {
      return false;
    }
    return true;
  } catch (_) {
    return false;
  }
}

showAuthLoading(
  $('adminGuardChecking'),
  'ĐANG XÁC THỰC QUYỀN QUẢN TRỊ...',
  'Hệ thống đang kiểm tra tài khoản của bạn...'
);

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    blockNonAdminAccess(
      'YÊU CẦU ĐĂNG NHẬP QUẢN TRỊ',
      'Bạn chưa đăng nhập. Vui lòng quay về Trang chủ và đăng nhập bằng tài khoản Admin tại mục "Hồ sơ".'
    );
    return;
  }

  const isAdmin = await verifyIsAdminUser(user);
  if (!isAdmin) {
    // Tuyệt đối không ghi đè role khách hàng thành admin trong localStorage
    blockNonAdminAccess(
      'TÀI KHOẢN KHÔNG CÓ QUYỀN ADMIN',
      `Tài khoản (${user.email}) là tài khoản Khách hàng, không được phép truy cập Trang Quản Trị.`
    );
    return;
  }

  clearInterval(denyRedirectTimer);
  hideAuthLoading($('adminGuardChecking'));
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

  if ($('adminGuardChecking')) $('adminGuardChecking').style.display = 'none';
  if ($('adminAccessDenied')) $('adminAccessDenied').style.display = 'none';
  if ($('dashboardSection')) $('dashboardSection').style.display = 'block';
  if ($('adminUserEmail')) $('adminUserEmail').textContent = user.email;
  loadRegistrations();
});

// 2. Xử lý Đăng Xuất
$('logoutBtn')?.addEventListener('click', async () => {
  if (confirm('Bạn có chắc chắn muốn đăng xuất tài khoản Admin không?')) {
    try {
      localStorage.removeItem(ACC_SESSION_KEY);
    } catch (_) {}
    await signOut(auth);
    window.location.replace('/index.html');
  }
});

// 4. Nút Làm Mới
$('refreshBtn')?.addEventListener('click', () => {
  loadRegistrations();
});

// 5. Tải danh sách đơn đăng ký & hồ sơ khách hàng (Hợp nhất Firestore registrations + users.orders + LocalStorage)
async function loadRegistrations() {
  const tbody = $('registrationsTbody');
  const usersTbody = $('usersTbody');
  const syncHint = $('adminSyncHint');
  const usersCountEl = $('adminUsersCount');
  tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: var(--admin-text-muted);">Đang làm mới danh sách đơn...</td></tr>`;

  const mergedMap = new Map();
  const localOrders = loadLocalRegistrations();
  localOrders.forEach((loc) => {
    const key = loc.invoiceCode || loc.docId;
    if (key) {
      mergedMap.set(key, { ...loc, _isLocalOnly: !loc.docId });
    }
  });

  // Gom danh sách tài khoản khách hàng từ localStorage trước
  const usersMap = new Map();
  try {
    const localUsers = JSON.parse(localStorage.getItem('astrolish_accounts_v1') || '[]');
    if (Array.isArray(localUsers)) {
      localUsers.forEach((u) => {
        if (u && u.email) usersMap.set(u.email.toLowerCase(), u);
      });
    }
  } catch (_) {}

  let firestoreError = null;
  try {
    // Tải song song cả collection `registrations` lẫn collection `users`
    const [regSnap, usersSnap] = await Promise.all([
      getDocs(collection(db, 'registrations')).catch((e) => {
        firestoreError = e;
        return null;
      }),
      getDocs(collection(db, 'users')).catch(() => null)
    ]);

    const remoteCodes = new Set();

    if (regSnap) {
      regSnap.forEach((docSnap) => {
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
    }

    if (usersSnap) {
      usersSnap.forEach((uSnap) => {
        const u = uSnap.data() || {};
        const emailKey = (u.email || uSnap.id || '').toLowerCase();
        if (!emailKey) return;
        const existingU = usersMap.get(emailKey) || {};
        usersMap.set(emailKey, { ...existingU, ...u, email: emailKey });

        // Hợp nhất thêm các đơn hàng được lưu dự phòng trong users/{email}.orders
        if (Array.isArray(u.orders)) {
          u.orders.forEach((ord) => {
            const key = ord?.invoiceCode;
            if (key && !mergedMap.has(key)) {
              mergedMap.set(key, { ...ord, _fromUserDoc: true });
            }
          });
        }
      });
    }

    // Tự động đẩy các đơn mới chỉ lưu ở local hoặc users.orders lên collection registrations
    for (const [key, item] of mergedMap.entries()) {
      if (key && !remoteCodes.has(key)) {
        try {
          const docRef = await addDoc(collection(db, 'registrations'), {
            invoiceCode: item.invoiceCode || key,
            fullName: item.fullName || 'Khách',
            email: item.email || '',
            phone: item.phone || '',
            birthDate: item.birthDate || '',
            birthTime: item.birthTime || '',
            birthPlace: item.birthPlace || '',
            coordSummary: item.coordSummary || '',
            note: item.note || '',
            addons: Array.isArray(item.addons) ? item.addons : [],
            grandTotal: Number(item.grandTotal || 399000),
            status: item.status || 'pending',
            paymentReportedByCustomer: !!item.paymentReportedByCustomer,
            createdDateText: item.createdDateText || '',
            createdAtMs: item.createdAtMs || Date.now(),
            createdAt: serverTimestamp()
          });
          mergedMap.set(key, { ...item, docId: docRef.id, syncedToFirestore: true, _isLocalOnly: false });
        } catch (_) {}
      }
    }
    saveLocalRegistrations(Array.from(mergedMap.values()));
    if (syncHint) {
      syncHint.textContent = firestoreError
        ? '⚠ Đang hiển thị dữ liệu dự phòng'
        : `✓ Đã đồng bộ Firestore (${new Date().toLocaleTimeString('vi-VN')})`;
    }
  } catch (err) {
    console.error('Lỗi tải registrations từ Firestore:', err);
    firestoreError = err;
  }

  // Render bảng Tài khoản & Hồ sơ khách hàng
  const usersList = Array.from(usersMap.values());
  const customerCount = usersList.filter((u) => u.role !== 'admin').length;
  if ($('statTotalUsers')) {
    $('statTotalUsers').textContent = customerCount;
  }

  if (usersTbody) {
    if (usersCountEl) usersCountEl.textContent = `${usersList.length} tài khoản (${customerCount} khách hàng)`;
    if (usersList.length === 0) {
      usersTbody.innerHTML = `<tr><td colspan="5" style="text-align: center; padding: 28px; color: var(--admin-text-muted);">Chưa có tài khoản khách hàng nào đăng ký.</td></tr>`;
    } else {
      const ordersArr = Array.from(mergedMap.values());
      usersTbody.innerHTML = usersList
        .map((u) => {
          const isAdm = u.role === 'admin';
          const charts = Array.isArray(u.charts) ? u.charts : [];
          const userOrders = ordersArr.filter(
            (o) => o.email && u.email && o.email.toLowerCase() === u.email.toLowerCase()
          );
          const chartsHTML = charts.length
            ? charts
                .map(
                  (c) =>
                    `<div style="margin-bottom: 4px;">✦ <strong>${c.name || 'Bản đồ sao'}</strong> — ${String(c.day || '').padStart(2, '0')}/${String(c.month || '').padStart(2, '0')}/${c.year || ''} ${String(c.hour ?? '').padStart(2, '0')}:${String(c.minute ?? '').padStart(2, '0')} · <span style="color: var(--admin-text-muted);">${c.placeName || ''}</span></div>`
                )
                .join('')
            : '<span style="color: var(--admin-text-muted);">Chưa lưu lá số</span>';
          const ordersHTML = userOrders.length
            ? userOrders
                .map(
                  (o) =>
                    `<span class="addon-tag" style="color: var(--admin-accent); font-family: var(--f-mono);">${o.invoiceCode || '#AST'}</span>`
                )
                .join('')
            : '<span style="color: var(--admin-text-muted);">0 đơn</span>';

          const actionHTML =
            !isAdm && charts.length > 0 && userOrders.length === 0
              ? `<button type="button" class="admin-btn admin-btn--ghost admin-create-order-from-user" data-user-email="${u.email}" style="padding: 6px 10px; font-size: 11px;">+ Tạo đơn vào bảng</button>`
              : '<span style="color: var(--admin-text-muted); font-size: 11px;">—</span>';

          return `
            <tr>
              <td>
                <strong>${u.name || 'Khách Lữ Hành'}</strong><br>
                <small style="color: var(--admin-text-dim);">✉ ${u.email}</small>
              </td>
              <td>
                <span class="badge-status ${isAdm ? 'badge-contacted' : ''}" style="${isAdm ? '' : 'background: var(--admin-bg-subtle); color: var(--admin-text-dim);'}">${isAdm ? 'ADMIN' : 'KHÁCH HÀNG'}</span>
              </td>
              <td>${chartsHTML}</td>
              <td>${ordersHTML}</td>
              <td>${actionHTML}</td>
            </tr>
          `;
        })
        .join('');

      // Nút tạo nhanh đơn hàng từ hồ sơ khách hàng đã có (nếu đơn cũ chưa kịp ghi vào registrations)
      document.querySelectorAll('.admin-create-order-from-user').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const email = btn.getAttribute('data-user-email');
          const u = usersMap.get(email);
          if (!u || !Array.isArray(u.charts) || !u.charts[0]) return;
          const c = u.charts[0];
          const invoiceCode = `#AST-${Math.floor(100000 + Math.random() * 900000)}`;
          const now = new Date();
          const createdDateText = `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          const newOrder = {
            invoiceCode,
            fullName: c.name || u.name || 'Khách',
            email: u.email,
            phone: '',
            birthDate: `${String(c.year || 1998).padStart(4, '0')}-${String(c.month || 1).padStart(2, '0')}-${String(c.day || 1).padStart(2, '0')}`,
            birthTime: `${String(c.hour ?? 12).padStart(2, '0')}:${String(c.minute ?? 0).padStart(2, '0')}`,
            birthPlace: c.placeName || 'TP. Hồ Chí Minh, Việt Nam',
            coordSummary: '',
            note: 'Đồng bộ từ hồ sơ khách hàng đã đăng ký',
            addons: [],
            grandTotal: 399000,
            status: 'payment_reported',
            paymentReportedByCustomer: true,
            createdDateText,
            createdAtMs: Date.now()
          };
          btn.disabled = true;
          btn.textContent = 'Đang tạo...';
          try {
            const docRef = await addDoc(collection(db, 'registrations'), {
              ...newOrder,
              createdAt: serverTimestamp()
            });
            const prevOrders = Array.isArray(u.orders) ? u.orders : [];
            await setDoc(
              doc(db, 'users', u.email),
              { orders: [{ ...newOrder, docId: docRef.id }, ...prevOrders] },
              { merge: true }
            );
            const curLocal = loadLocalRegistrations();
            curLocal.unshift({ ...newOrder, docId: docRef.id, syncedToFirestore: true });
            saveLocalRegistrations(curLocal);
            loadRegistrations();
          } catch (err) {
            alert('Không thể tạo đơn: ' + err.message);
            btn.disabled = false;
            btn.textContent = '+ Tạo đơn vào bảng';
          }
        });
      });
    }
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
