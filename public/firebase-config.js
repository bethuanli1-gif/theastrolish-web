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
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  setDoc,
  doc, 
  updateDoc, 
  deleteDoc, 
  query, 
  orderBy, 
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
const db = getFirestore(app);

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
  serverTimestamp
};

window.dispatchEvent(new CustomEvent('astrolish-firebase-ready', { detail: window.AstrolishFirebase }));

export { 
  app, 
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
  orderBy, 
  serverTimestamp 
};
