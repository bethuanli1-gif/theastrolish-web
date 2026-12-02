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
  hideAuthLoading,
  notifySyncError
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

function blockNonAdminAccess(title, description, { autoRedirect = true, kickerText = '✦ 403 · TRUY CẬP BỊ TỪ CHỐI ✦' } = {}) {
  hideAuthLoading($('adminGuardChecking'));
  if ($('adminGuardChecking')) $('adminGuardChecking').style.display = 'none';
  if ($('dashboardSection')) $('dashboardSection').style.display = 'none';
  if ($('adminAccessDenied')) {
    $('adminAccessDenied').style.display = 'block';
    const kickerEl = $('adminAccessDenied').querySelector('.admin-auth-kicker');
    if (kickerEl) kickerEl.textContent = kickerText;
    if ($('adminDeniedTitle')) $('adminDeniedTitle').textContent = title;
    if ($('adminDeniedDesc')) $('adminDeniedDesc').textContent = description;
  }

  const retryBtn = $('adminRetryCheckBtn');
  if (retryBtn) {
    retryBtn.style.display = autoRedirect ? 'none' : 'block';
  }

  clearInterval(denyRedirectTimer);
  const cdEl = $('adminDeniedCountdown');
  if (!autoRedirect) {
    if (cdEl) cdEl.textContent = 'Trang không tự chuyển hướng để bạn có thể đọc rõ nguyên nhân và thử lại.';
    return;
  }

  let sec = 3;
  if (cdEl) cdEl.textContent = `Tự động chuyển về Trang chủ sau ${sec} giây...`;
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

async function fetchAdminDocWithRetry(emailKey, maxAttempts = 2) {
  let lastError = null;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const snap = await Promise.race([
        getDoc(doc(db, 'users', emailKey)),
        new Promise((resolve) => setTimeout(() => resolve('__TIMEOUT__'), 6000))
      ]);
      if (snap && snap !== '__TIMEOUT__') {
        return { snap, error: null, timedOut: false };
      }
      lastError = new Error('Firestore phản hồi quá chậm (timeout)');
    } catch (err) {
      lastError = err;
      if (err?.code === 'permission-denied') {
        return { snap: null, error: err, timedOut: false };
      }
    }
  }
  return { snap: null, error: lastError, timedOut: !lastError?.code };
}

async function verifyIsAdminUser(fbUser) {
  if (!fbUser || !fbUser.email) {
    return { ok: false, reason: 'no_user' };
  }
  const emailKey = fbUser.email.toLowerCase();

  const { snap, error, timedOut } = await fetchAdminDocWithRetry(emailKey, 2);
  if (error) {
    console.error('[Admin Guard] Lỗi đọc hồ sơ quyền admin từ Firestore:', error);
    if (error.code === 'permission-denied') {
      return { ok: false, reason: 'permission_denied', error };
    }
    return { ok: false, reason: timedOut ? 'timeout' : 'network_error', error };
  }

  if (!snap || !snap.exists()) {
    return { ok: false, reason: 'missing_profile' };
  }

  const d = snap.data() || {};
  const isAdm = d.role === 'admin';
  if (!isAdm) {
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
    return { ok: false, reason: 'not_admin', actualRole: d.role || 'customer' };
  }

  return { ok: true, profile: d };
}

showAuthLoading(
  $('adminGuardChecking'),
  'ĐANG XÁC THỰC QUYỀN QUẢN TRỊ...',
  'Hệ thống đang kiểm tra tài khoản của bạn...'
);

$('adminRetryCheckBtn')?.addEventListener('click', () => {
  window.location.reload();
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    blockNonAdminAccess(
      'YÊU CẦU ĐĂNG NHẬP QUẢN TRỊ',
      'Bạn chưa đăng nhập. Vui lòng quay về Trang chủ và đăng nhập bằng tài khoản Admin tại mục "Hồ sơ".',
      { autoRedirect: true }
    );
    return;
  }

  const result = await verifyIsAdminUser(user);
  if (!result.ok) {
    const emailKey = (user.email || '').toLowerCase();
    if (result.reason === 'permission_denied') {
      blockNonAdminAccess(
        'FIRESTORE CHẶN QUYỀN TRUY CẬP',
        `Không thể đọc hồ sơ quản trị của (${user.email}) vì Firestore Rules đang từ chối truy cập (permission-denied). Hãy dán nội dung file firestore.rules mới vào Firebase Console → Firestore → Rules rồi bấm Publish.`,
        { autoRedirect: false, kickerText: '✦ LỖI CẤU HÌNH FIRESTORE RULES ✦' }
      );
    } else if (result.reason === 'timeout' || result.reason === 'network_error') {
      blockNonAdminAccess(
        'KHÔNG KẾT NỐI ĐƯỢC FIRESTORE',
        `Không thể kết nối tới máy chủ Firestore để xác minh quyền cho (${user.email}) (${result.error?.code || result.error?.message || 'mạng chậm'}). Vui lòng kiểm tra đường truyền và bấm thử lại.`,
        { autoRedirect: false, kickerText: '✦ LỖI KẾT NỐI FIRESTORE ✦' }
      );
    } else if (result.reason === 'missing_profile') {
      blockNonAdminAccess(
        'CHƯA CÓ HỒ SƠ ADMIN TRÊN FIRESTORE',
        `Tài khoản (${user.email}) đã đăng nhập thành công, nhưng trên Firestore chưa có document users/${emailKey} với trường role = "admin". Hãy tạo document này trong Firebase Console → Firestore → Data rồi bấm thử lại.`,
        { autoRedirect: false, kickerText: '✦ THIẾU HỒ SƠ QUẢN TRỊ ✦' }
      );
    } else {
      blockNonAdminAccess(
        'TÀI KHOẢN KHÔNG CÓ QUYỀN ADMIN',
        `Tài khoản (${user.email}) là tài khoản Khách hàng (role: ${result.actualRole || 'customer'}), không được phép truy cập Trang Quản Trị.`,
        { autoRedirect: true }
      );
    }
    return;
  }

  clearInterval(denyRedirectTimer);
  hideAuthLoading($('adminGuardChecking'));
  try {
    localStorage.setItem(
      ACC_SESSION_KEY,
      JSON.stringify({
        uid: user.uid,
        name: result.profile?.name || user.displayName || 'Quản Trị Viên',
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

// 3. Nút Đẩy dữ liệu local (đơn hàng & hồ sơ khách hàng trong trình duyệt) lên Firestore
function isValidEmailStr(str) {
  return typeof str === 'string' && /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(str.trim());
}

function buildCleanRegistrationDoc(item, fallbackKey = '') {
  const emailVal = isValidEmailStr(item.email)
    ? item.email.trim().toLowerCase()
    : (auth.currentUser?.email || 'khach@theastrolish.com').toLowerCase();
  const validStatuses = ['pending', 'payment_reported', 'contacted', 'completed', 'cancelled'];
  const safeStatus = validStatuses.includes(item.status) ? item.status : 'pending';
  return {
    invoiceCode: String(item.invoiceCode || fallbackKey || `#AST-${Date.now()}`).slice(0, 40),
    fullName: String(item.fullName || 'Khách').slice(0, 150),
    email: emailVal,
    phone: String(item.phone || '').slice(0, 40),
    birthDate: String(item.birthDate || '').slice(0, 30),
    birthTime: String(item.birthTime || '').slice(0, 20),
    birthPlace: String(item.birthPlace || '').slice(0, 200),
    coordSummary: String(item.coordSummary || '').slice(0, 150),
    note: String(item.note || '').slice(0, 2000),
    addons: Array.isArray(item.addons) ? item.addons.slice(0, 20) : [],
    grandTotal: Math.max(0, Number(item.grandTotal || 399000)),
    status: safeStatus,
    paymentReportedByCustomer: !!item.paymentReportedByCustomer,
    createdDateText: String(item.createdDateText || '').slice(0, 40),
    createdAtMs: Number(item.createdAtMs || Date.now()),
    ownerUid: String(item.ownerUid || '').slice(0, 128),
    ownerEmail: String(item.ownerEmail || emailVal).toLowerCase().slice(0, 254),
    createdAt: serverTimestamp()
  };
}

function showMigrationBanner(html, isError = false) {
  const banner = $('adminMigrationBanner');
  if (!banner) return;
  banner.style.display = 'block';
  banner.style.borderColor = isError ? 'rgba(185, 28, 28, 0.35)' : 'rgba(15, 118, 110, 0.35)';
  banner.style.background = isError ? 'var(--admin-red-soft)' : 'var(--admin-green-soft)';
  banner.style.color = isError ? 'var(--admin-red)' : 'var(--admin-green)';
  banner.innerHTML = html;
}

async function pushLocalDataToFirestore() {
  const btn = $('pushLocalBtn');
  const origLabel = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Đang đẩy dữ liệu lên Firestore...';
  }

  let ordersPushed = 0;
  let ordersSkipped = 0;
  let usersPushed = 0;
  let usersSkipped = 0;
  const errors = [];

  try {
    const [remoteRegSnap, remoteUsersSnap] = await Promise.all([
      getDocs(collection(db, 'registrations')),
      getDocs(collection(db, 'users'))
    ]);

    const remoteOrderCodes = new Set();
    const ordersByEmail = new Map();
    const addOrderToEmailBucket = (ordObj, docIdVal = '') => {
      if (!ordObj || (!ordObj.invoiceCode && !docIdVal)) return;
      const emails = [ordObj.ownerEmail, ordObj.email]
        .map((e) => String(e || '').trim().toLowerCase())
        .filter((e) => isValidEmailStr(e));
      const cleanSnap = {
        docId: docIdVal || ordObj.docId || '',
        invoiceCode: ordObj.invoiceCode || docIdVal,
        fullName: ordObj.fullName || 'Khách',
        email: (ordObj.email || '').toLowerCase(),
        phone: ordObj.phone || '',
        birthDate: ordObj.birthDate || '',
        birthTime: ordObj.birthTime || '',
        birthPlace: ordObj.birthPlace || '',
        coordSummary: ordObj.coordSummary || '',
        note: ordObj.note || '',
        addons: Array.isArray(ordObj.addons) ? ordObj.addons : [],
        grandTotal: Number(ordObj.grandTotal || 399000),
        status: ordObj.status || 'pending',
        paymentReportedByCustomer: !!ordObj.paymentReportedByCustomer,
        createdDateText: ordObj.createdDateText || '',
        createdAtMs: Number(ordObj.createdAtMs || Date.now())
      };
      new Set(emails).forEach((em) => {
        const list = ordersByEmail.get(em) || [];
        if (!list.some((x) => x.invoiceCode === cleanSnap.invoiceCode)) {
          list.push(cleanSnap);
          ordersByEmail.set(em, list);
        }
      });
    };

    remoteRegSnap.forEach((d) => {
      const data = d.data() || {};
      const code = data.invoiceCode || d.id;
      if (code) remoteOrderCodes.add(code);
      addOrderToEmailBucket(data, d.id);
    });

    const remoteUsersMap = new Map();
    remoteUsersSnap.forEach((d) => {
      remoteUsersMap.set(d.id.toLowerCase(), d.data() || {});
    });

    // 1) Đẩy toàn bộ đơn hàng đang nằm ở localStorage chưa có trên Firestore
    const localOrders = loadLocalRegistrations();
    const updatedLocalOrders = [...localOrders];
    for (let i = 0; i < updatedLocalOrders.length; i++) {
      const ord = updatedLocalOrders[i];
      const code = ord?.invoiceCode || ord?.docId;
      if (!code || remoteOrderCodes.has(code)) {
        ordersSkipped++;
        continue;
      }
      try {
        const cleanDoc = buildCleanRegistrationDoc(ord, code);
        const docRef = await addDoc(collection(db, 'registrations'), cleanDoc);
        updatedLocalOrders[i] = { ...ord, docId: docRef.id, syncedToFirestore: true };
        remoteOrderCodes.add(code);
        addOrderToEmailBucket(updatedLocalOrders[i], docRef.id);
        ordersPushed++;
      } catch (err) {
        errors.push(`Đơn ${code}: ${err?.code || err?.message}`);
      }
    }
    saveLocalRegistrations(updatedLocalOrders);

    // 2) Đẩy toàn bộ tài khoản khách hàng, lá số và đơn hàng tương ứng lên users/{email} (không ghi đè role)
    const localUsersMap = new Map();
    try {
      const raw = JSON.parse(localStorage.getItem('astrolish_accounts_v1') || '[]');
      if (Array.isArray(raw)) {
        raw.forEach((u) => {
          const em = (u?.email || '').trim().toLowerCase();
          if (isValidEmailStr(em)) localUsersMap.set(em, u);
        });
      }
    } catch (_) {}

    const allCandidateEmails = new Set([
      ...localUsersMap.keys(),
      ...remoteUsersMap.keys()
    ]);

    for (const emailKey of allCandidateEmails) {
      if (!isValidEmailStr(emailKey)) {
        usersSkipped++;
        continue;
      }

      const u = localUsersMap.get(emailKey) || {};
      const existingRemote = remoteUsersMap.get(emailKey);
      const localCharts = Array.isArray(u.charts) ? u.charts : [];
      const localUserOrders = [
        ...(Array.isArray(u.orders) ? u.orders : []),
        ...(ordersByEmail.get(emailKey) || [])
      ];

      if (existingRemote) {
        const isTargetAdmin = existingRemote.role === 'admin';
        const remoteCharts = Array.isArray(existingRemote.charts) ? existingRemote.charts : [];
        const remoteOrders = Array.isArray(existingRemote.orders) ? existingRemote.orders : [];
        const mergedCharts = [...remoteCharts];
        for (const lc of localCharts) {
          const dup = mergedCharts.some(
            (rc) =>
              Number(rc.day) === Number(lc.day) &&
              Number(rc.month) === Number(lc.month) &&
              Number(rc.year) === Number(lc.year) &&
              Number(rc.hour) === Number(lc.hour) &&
              Number(rc.minute) === Number(lc.minute)
          );
          if (!dup) mergedCharts.push(lc);
        }
        const mergedOrders = [...remoteOrders];
        for (const lo of localUserOrders) {
          if (lo?.invoiceCode && !mergedOrders.some((ro) => ro?.invoiceCode === lo.invoiceCode)) {
            mergedOrders.push(lo);
          }
        }

        const hasNewData =
          mergedCharts.length !== remoteCharts.length ||
          mergedOrders.length !== remoteOrders.length ||
          !existingRemote.email;
        if (!hasNewData) {
          usersSkipped++;
          continue;
        }

        try {
          await setDoc(
            doc(db, 'users', emailKey),
            {
              name: existingRemote.name || u.name || (isTargetAdmin ? 'Quản Trị Viên' : 'Khách Lữ Hành'),
              email: emailKey,
              charts: isTargetAdmin ? mergedCharts.slice(0, 50) : mergedCharts.slice(0, 3),
              orders: mergedOrders.slice(0, 50),
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );
          usersPushed++;
        } catch (err) {
          errors.push(`Tài khoản ${emailKey}: ${err?.code || err?.message}`);
        }
      } else if (u.role !== 'admin') {
        try {
          await setDoc(
            doc(db, 'users', emailKey),
            {
              uid: String(u.uid || '').slice(0, 128),
              name: String(u.name || 'Khách Lữ Hành').slice(0, 120),
              email: emailKey,
              role: 'customer',
              registeredVia: 'web',
              charts: localCharts.slice(0, 3),
              orders: localUserOrders.slice(0, 50),
              createdAt: u.createdAt || new Date().toISOString(),
              updatedAt: serverTimestamp()
            },
            { merge: true }
          );
          usersPushed++;
        } catch (err) {
          errors.push(`Tài khoản mới ${emailKey}: ${err?.code || err?.message}`);
        }
      } else {
        usersSkipped++;
      }
    }

    if (errors.length > 0) {
      showMigrationBanner(
        `<strong>⚠ Đẩy dữ liệu hoàn tất một phần:</strong> đã tải lên <b>${ordersPushed}</b> đơn hàng và <b>${usersPushed}</b> hồ sơ tài khoản (bỏ qua ${ordersSkipped} đơn, ${usersSkipped} tài khoản đã tồn tại).<br><small>Lỗi (${errors.length}): ${errors.slice(0, 3).join(' · ')}</small>`,
        true
      );
    } else if (ordersPushed === 0 && usersPushed === 0) {
      showMigrationBanner(
        `<strong>✓ Dữ liệu local đã khớp hoàn toàn với Firestore:</strong> không có đơn hàng hay hồ sơ tài khoản nào còn sót ở trình duyệt này (${ordersSkipped} đơn, ${usersSkipped} tài khoản đã có trên Firestore).`,
        false
      );
    } else {
      showMigrationBanner(
        `<strong>✓ Đẩy dữ liệu local lên Firestore thành công!</strong> Đã đồng bộ <b>${ordersPushed}</b> đơn đăng ký và <b>${usersPushed}</b> hồ sơ tài khoản lên Cloud Firestore (bỏ qua ${ordersSkipped} đơn, ${usersSkipped} tài khoản đã có sẵn).`,
        false
      );
    }

    await loadRegistrations();
  } catch (err) {
    notifySyncError('đẩy dữ liệu local lên Firestore', err);
    showMigrationBanner(
      `<strong>✕ Không thể đẩy dữ liệu lên Firestore:</strong> ${err?.code || err?.message || 'Lỗi không xác định'}. Hãy kiểm tra Firestore Rules đã Publish chưa.`,
      true
    );
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = origLabel;
    }
  }
}

$('pushLocalBtn')?.addEventListener('click', pushLocalDataToFirestore);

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
          const docRef = await addDoc(
            collection(db, 'registrations'),
            buildCleanRegistrationDoc(item, key)
          );
          mergedMap.set(key, { ...item, docId: docRef.id, syncedToFirestore: true, _isLocalOnly: false });
        } catch (syncErr) {
          console.warn('[Admin] Chưa đẩy được đơn local lên Firestore:', key, syncErr);
        }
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
            const docRef = await addDoc(
              collection(db, 'registrations'),
              buildCleanRegistrationDoc(newOrder, invoiceCode)
            );
            const prevOrders = Array.isArray(u.orders) ? u.orders : [];
            const targetEmail = u.email.toLowerCase();
            const targetUserRef = doc(db, 'users', targetEmail);
            const targetSnap = await getDoc(targetUserRef);
            const mergedOrders = [{ ...newOrder, docId: docRef.id }, ...prevOrders].slice(0, 50);
            if (targetSnap.exists()) {
              await setDoc(
                targetUserRef,
                {
                  email: targetEmail,
                  orders: mergedOrders,
                  updatedAt: serverTimestamp()
                },
                { merge: true }
              );
            } else {
              await setDoc(
                targetUserRef,
                {
                  uid: String(u.uid || '').slice(0, 128),
                  name: String(u.name || 'Khách Lữ Hành').slice(0, 120),
                  email: targetEmail,
                  role: 'customer',
                  registeredVia: 'web',
                  charts: Array.isArray(u.charts) ? u.charts.slice(0, 3) : [],
                  orders: mergedOrders,
                  createdAt: u.createdAt || new Date().toISOString(),
                  updatedAt: serverTimestamp()
                },
                { merge: true }
              );
            }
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
