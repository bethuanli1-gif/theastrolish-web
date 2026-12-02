// Firebase SDK Configuration for The Astrolish
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { 
  initializeFirestore,
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  setDoc,
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAt5bOaFnNre6tBtowsBqsb3Ny_5AFOYbM",
  authDomain: "theastrolish-acc.firebaseapp.com",
  projectId: "theastrolish-acc",
  storageBucket: "theastrolish-acc.firebasestorage.app",
  messagingSenderId: "161668916635",
  appId: "1:161668916635:web:d18ab9354d1a470c04ad3e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// Bật experimentalAutoDetectLongPolling để tránh tình trạng treo/chậm kết nối Firestore trên một số mạng/proxy
const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true
});

// Helper hiển thị hiệu ứng Loading thiên văn mượt mà trên khung Đăng nhập / Tạo tài khoản
function showAuthLoading(hostEl, title = 'ĐANG XÁC THỰC TỌA ĐỘ...', sub = 'Vui lòng chờ trong giây lát, hệ thống đang mở cổng tài khoản của bạn.') {
  if (!hostEl) return;
  hostEl.classList.add('gc-auth-loader-host');
  let overlay = hostEl.querySelector(':scope > .gc-auth-loader-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'gc-auth-loader-overlay';
    overlay.setAttribute('role', 'status');
    overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = `
      <div class="gc-auth-loader-orb" aria-hidden="true">
        <div class="gc-auth-loader-ring"></div>
        <div class="gc-auth-loader-ring gc-auth-loader-ring--inner"></div>
        <span class="gc-auth-loader-star">✦</span>
      </div>
      <div class="gc-auth-loader-title"></div>
      <p class="gc-auth-loader-sub"></p>
      <div class="gc-auth-loader-bar" aria-hidden="true"></div>
    `;
    hostEl.appendChild(overlay);
  }
  const titleEl = overlay.querySelector('.gc-auth-loader-title');
  const subEl = overlay.querySelector('.gc-auth-loader-sub');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = sub;
  requestAnimationFrame(() => overlay.classList.add('is-visible'));
}

function hideAuthLoading(hostEl) {
  if (!hostEl) return;
  const overlay = hostEl.querySelector(':scope > .gc-auth-loader-overlay');
  if (overlay) {
    overlay.classList.remove('is-visible');
  }
}

window.AstrolishAuthLoader = {
  show: showAuthLoading,
  hide: hideAuthLoading
};

// Hiển thị thông báo nổi rõ ràng khi đồng bộ Firestore thất bại (tránh nuốt lỗi im lặng)
function notifySyncError(contextLabel, err) {
  const code = err?.code || '';
  const detail =
    code === 'permission-denied'
      ? 'Firestore từ chối quyền truy cập (permission-denied). Hãy kiểm tra lại Firestore Security Rules đã Publish.'
      : code === 'unavailable'
        ? 'Không thể kết nối máy chủ Firestore (mất mạng hoặc bị chặn).'
        : err?.message || 'Lỗi đồng bộ dữ liệu không xác định.';
  console.error(`[The Astrolish · Firestore] ${contextLabel}:`, err);

  try {
    let toast = document.getElementById('astrolishSyncErrorToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'astrolishSyncErrorToast';
      toast.setAttribute('role', 'alert');
      toast.style.cssText = [
        'position:fixed',
        'bottom:20px',
        'right:20px',
        'z-index:99999',
        'max-width:420px',
        'padding:14px 18px',
        'border-radius:14px',
        'background:rgba(28,10,14,0.96)',
        'border:1px solid rgba(255,99,116,0.55)',
        'color:#ffe4e8',
        'font-family:var(--f-body, sans-serif)',
        'font-size:13px',
        'line-height:1.55',
        'box-shadow:0 16px 40px rgba(0,0,0,0.65)',
        'display:flex',
        'align-items:flex-start',
        'gap:10px'
      ].join(';');
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<div style="flex:1;"><strong style="color:#ff8a98;display:block;margin-bottom:3px;">⚠ Lỗi đồng bộ Firestore (${contextLabel})</strong><span>${detail}</span></div><button type="button" aria-label="Đóng" style="background:none;border:none;color:#ffe4e8;font-size:15px;padding:0 4px;cursor:pointer;">✕</button>`;
    const closeBtn = toast.querySelector('button');
    if (closeBtn) closeBtn.onclick = () => toast.remove();
    clearTimeout(toast._hideTimer);
    toast._hideTimer = setTimeout(() => {
      if (toast && toast.parentNode) toast.remove();
    }, 9000);
  } catch (_) {}
}

// Gắn lên window để các script như gamecore.js có thể xác thực Firebase Auth & đồng bộ trực tiếp tài khoản & bản đồ sao lên Firestore
window.AstrolishFirebase = {
  db,
  auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  getDoc,
  setDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  showAuthLoading,
  hideAuthLoading,
  notifySyncError
};

window.dispatchEvent(new CustomEvent('astrolish-firebase-ready', { detail: window.AstrolishFirebase }));

export { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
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
  query,
  where,
  serverTimestamp,
  showAuthLoading,
  hideAuthLoading,
  notifySyncError
};
