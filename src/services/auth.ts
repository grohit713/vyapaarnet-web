import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import type { User as FirebaseUser } from "firebase/auth";
import { auth, db } from "../config/firebase";
import { doc, getDoc, setDoc, Timestamp } from "firebase/firestore";

export type UserRole = "buyer" | "seller";

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  isVerified?: boolean;
  companyName?: string;
  gst?: string;
  phoneNumber?: string;
  secondaryPhone?: string;
  walletBalance?: number;
  address?: string;
  accountNumber?: string;
  ifscCode?: string;
  panCard?: string;
  bankAccountVerified?: boolean;
  loginStats?: Record<string, number>;
}

const CURRENT_USER_KEY = "vyapaarnet_current_user";

export const authService = {
  // Sign up with email and password
  signup: async (email: string, password: string): Promise<void> => {
    await createUserWithEmailAndPassword(auth, email, password);
  },

  // Sign in with email and password
  signin: async (email: string, password: string): Promise<User | null> => {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return authService.handlePostSignIn(result.user);
  },

  // Sign in with Google
  signInWithGoogle: async (): Promise<User | null> => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return authService.handlePostSignIn(result.user);
  },

  // Shared logic for checking firestore after signin
  handlePostSignIn: async (
    firebaseUser: FirebaseUser,
  ): Promise<User | null> => {
    console.log("Checking Firestore for user:", firebaseUser.uid);
    try {
      const userDocRef = doc(db, "users", firebaseUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        console.log("User found in Firestore, updating stats...");

        // Track login stats
        const today = new Date().toISOString().split("T")[0];
        const stats = userData.loginStats || {};
        const dailyCount = (stats[today] || 0) + 1;

        try {
          await setDoc(
            userDocRef,
            {
              loginStats: {
                ...stats,
                [today]: dailyCount,
                lastLogin: Timestamp.now(),
              },
            },
            { merge: true },
          );
        } catch (statsErr) {
          console.warn(
            "Failed to update login stats (non-critical):",
            statsErr,
          );
        }

        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData));
        return userData;
      }
    } catch (error: any) {
      console.error("Firestore Error during signin:", error);
      if (
        error?.code === "unavailable" ||
        (error?.message && error.message.includes("offline")) ||
        error?.code === "permission-denied"
      ) {
        return null;
      }
      throw error;
    }

    return null;
  },

  register: async (data: Omit<User, "id">): Promise<User> => {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("No authenticated user found");

    const newUser: User = {
      ...data,
      id: currentUser.uid,
    };

    // Save to Firestore with timeout and verification
    const userDocRef = doc(db, "users", currentUser.uid);
    await setDoc(userDocRef, newUser);

    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(newUser));
    return newUser;
  },

  logout: async () => {
    await signOut(auth);
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem(CURRENT_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },

  updateUser: async (user: User) => {
    // Update Firestore
    const userDocRef = doc(db, "users", user.id);
    await setDoc(userDocRef, user, { merge: true });

    // Update Local State
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  },

  deleteAccount: async (user: User) => {
    const { deleteUser } = await import("firebase/auth");
    const { writeBatch, collection, query, where, getDocs } = await import("firebase/firestore");
    
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error("No authenticated user found");

    const batch = writeBatch(db);

    // 1. Delete associated data based on role
    if (user.role === 'seller') {
      // Delete products
      const productsQuery = query(collection(db, "products"), where("manufacturerId", "==", user.id));
      const productsSnap = await getDocs(productsQuery);
      productsSnap.forEach(doc => batch.delete(doc.ref));

      // Delete orders received as seller
      const sellerOrdersQuery = query(collection(db, "orders"), where("manufacturerId", "==", user.id));
      const sellerOrdersSnap = await getDocs(sellerOrdersQuery);
      sellerOrdersSnap.forEach(doc => batch.delete(doc.ref));
    } else {
      // Delete orders placed as buyer
      const buyerOrdersQuery = query(collection(db, "orders"), where("buyerId", "==", user.id));
      const buyerOrdersSnap = await getDocs(buyerOrdersQuery);
      buyerOrdersSnap.forEach(doc => batch.delete(doc.ref));
    }

    // Delete reviews
    const reviewsQuery = query(collection(db, "reviews"), where(user.role === 'seller' ? "manufacturerId" : "buyerId", "==", user.id));
    const reviewsSnap = await getDocs(reviewsQuery);
    reviewsSnap.forEach(doc => batch.delete(doc.ref));

    // Delete transactions
    const txQuery = query(collection(db, "transactions"), where("userId", "==", user.id));
    const txSnap = await getDocs(txQuery);
    txSnap.forEach(doc => batch.delete(doc.ref));

    // 2. Delete User document
    batch.delete(doc(db, "users", user.id));

    // Commit batch
    await batch.commit();

    // 3. Delete Auth Account
    try {
      await deleteUser(currentUser);
    } catch (error: any) {
      if (error.code === 'auth/requires-recent-login') {
        throw new Error("REAUTH_REQUIRED");
      }
      throw error;
    }

    localStorage.removeItem(CURRENT_USER_KEY);
  }
};
