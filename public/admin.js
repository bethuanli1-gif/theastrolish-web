// Admin Dashboard logic with Firebase Auth & Firestore
import { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  onAuthStateChanged, 
  signOut,
  collection, 
  getDocs, 
  doc, 
  updateDoc, 
  query, 
  orderBy 
} from './firebase-config.js';

const $ = (id) => document.getElementById(id);

function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + ' đ';
}

function formatDate(timestamp) {
  if (!timestamp) return '—';
  if (timestamp.toDate) {
    const d = timestamp.toDate();
    return d.toLocaleString('vi-VN');
  }
  return timestamp;
}

// 1. Theo dõi trạng thái đăng nhập
const ACC_SESSION_KEY = 'astrolish_active_user_v1';
onAuthStateChanged(auth, (user) => {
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

  errBox.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Đang xác thực...';

  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (err) {
    errBox.style.display = 'block';
    errBox.textContent = 'Đăng nhập thất bại: ' + (err.message || 'Sai email hoặc mật khẩu');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Đăng Nhập Dashboard';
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

// 5. Tải danh sách đơn đăng ký
async function loadRegistrations() {
  const tbody = $('registrationsTbody');
  tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: #94a3b8;">Đang làm mới danh sách đơn...</td></tr>`;

  try {
    const q = query(collection(db, 'registrations'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    let totalOrders = 0;
    let pendingOrders = 0;
    let completedOrders = 0;
    let totalRevenue = 0;

    if (snapshot.empty) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: #94a3b8;">Chưa có đơn đăng ký nào trên hệ thống.</td></tr>`;
      updateStats(0, 0, 0, 0);
      return;
    }

    let rowsHTML = '';
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const docId = docSnap.id;
      totalOrders++;
      const currentStatus = data.status || 'pending';
      if (currentStatus === 'pending') pendingOrders++;
      if (currentStatus === 'completed') completedOrders++;
      totalRevenue += Number(data.grandTotal || 0);

      const addons = Array.isArray(data.addons) ? data.addons : [];
      const addonsHTML = addons.length > 0 
        ? addons.map(a => `<span class="addon-tag">${a.title || a.id} (+${formatVND(a.price)})</span>`).join('') 
        : '<span style="color:#64748b;">Gói cơ bản (không chọn phụ)</span>';

      rowsHTML += `
        <tr data-id="${docId}">
          <td>
            <strong style="color: #19b5ff; font-family: monospace;">${data.invoiceCode || docId.slice(0, 8)}</strong><br>
            <small style="color: #64748b;">${formatDate(data.createdAt)}</small>
          </td>
          <td>
            <strong>${data.fullName || 'Khách'}</strong><br>
            <small>✉ ${data.email || '—'}</small><br>
            <small>☎ ${data.phone || '—'}</small>
          </td>
          <td>
            <span>${data.birthDate || '—'} · ${data.birthTime || '—'}</span><br>
            <small style="color: #94a3b8;">📍 ${data.birthPlace || '—'}</small>
            ${data.note ? `<br><small style="color: #f4b41a;"><i>Ghi chú: ${data.note}</i></small>` : ''}
          </td>
          <td>${addonsHTML}</td>
          <td>
            <strong style="color: #f4b41a;">${formatVND(data.grandTotal)}</strong>
          </td>
          <td>
            <select class="status-select" data-doc-id="${docId}">
              <option value="pending" ${currentStatus === 'pending' ? 'selected' : ''}>Chờ xử lý</option>
              <option value="contacted" ${currentStatus === 'contacted' ? 'selected' : ''}>Đã liên hệ</option>
              <option value="completed" ${currentStatus === 'completed' ? 'selected' : ''}>Đã hoàn thành</option>
              <option value="cancelled" ${currentStatus === 'cancelled' ? 'selected' : ''}>Đã hủy</option>
            </select>
          </td>
        </tr>
      `;
    });

    tbody.innerHTML = rowsHTML;
    updateStats(totalOrders, pendingOrders, completedOrders, totalRevenue);

    // Gắn sự kiện thay đổi trạng thái
    document.querySelectorAll('.status-select').forEach(select => {
      select.addEventListener('change', async (e) => {
        const docId = e.target.getAttribute('data-doc-id');
        const newStatus = e.target.value;
        try {
          await updateDoc(doc(db, 'registrations', docId), { status: newStatus });
          // Tải lại thống kê
          loadRegistrations();
        } catch (err) {
          alert('Không thể cập nhật trạng thái: ' + err.message);
        }
      });
    });

  } catch (err) {
    console.error('Lỗi tải registrations:', err);
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 30px; color: #ff6b6b;">Lỗi khi tải dữ liệu: ${err.message}. Kiểm tra xem Firestore Database đã được bật chưa nhé.</td></tr>`;
  }
}

function updateStats(total, pending, completed, revenue) {
  $('statTotalOrders').textContent = total;
  $('statPendingOrders').textContent = pending;
  $('statCompletedOrders').textContent = completed;
  $('statTotalRevenue').textContent = formatVND(revenue);
}
