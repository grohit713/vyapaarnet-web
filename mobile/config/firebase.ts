import { initializeApp } from "firebase/app";
import { initializeAuth } from "firebase/auth";
// @ts-ignore: getReactNativePersistence is available in the React Native environment but not in the default types
import { getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyDjlzDoCNdaLsoIbEO5oCi7HkdTp6y3RVw",
    authDomain: "vyapaarnet-d7ea1.firebaseapp.com",
    projectId: "vyapaarnet-d7ea1",
    storageBucket: "vyapaarnet-d7ea1.firebasestorage.app",
    messagingSenderId: "29096385423",
    appId: "1:29096385423:android:941dbdccff2bb0fb0f09fa",
    measurementId: "G-GVQ8MEVDV2"
};

const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with persistence for React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});

export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
