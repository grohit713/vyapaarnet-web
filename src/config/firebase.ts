import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDLvzsuODrbFVt-9iVu9gQ6C7XK4wYx0Vg",
  authDomain: "vyapaarnet-d7ea1.firebaseapp.com",
  projectId: "vyapaarnet-d7ea1",
  storageBucket: "vyapaarnet-d7ea1.firebasestorage.app",
  messagingSenderId: "29096385423",
  appId: "1:29096385423:web:cf12f310609b29f10f09fa",
  measurementId: "G-GVQ8MEVDV2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);
