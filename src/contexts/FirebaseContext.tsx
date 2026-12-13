import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  auth,
  getDatabase,
  googleProvider,
  isProductionRelease,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  syncAvailable: boolean;
  isSigningIn: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(
  undefined
);

function canUseCloudSync(user: User) {
  return user.emailVerified
    && (isProductionRelease || user.email === "aicreatorske@gmail.com")
    && user.providerData.some((provider) => provider.providerId === "google.com");
}

const accountError = isProductionRelease
  ? "Use a verified Google account to sync."
  : "This Google account does not have preview access.";

async function syncUserDocuments(user: User) {
  if (!user.emailVerified) return;

  const db = getDatabase();
  const publicRef = doc(db, "users", user.uid);
  const privateRef = doc(db, "users", user.uid, "private", "info");

  try {
    const publicSnap = await getDoc(publicRef);
    if (!publicSnap.exists()) {
      await setDoc(publicRef, {
        uid: user.uid,
        displayName: (user.displayName || "Jengo Builder").slice(0, 80),
        city: "Nairobi",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}`);
  }

  try {
    const privateSnap = await getDoc(privateRef);
    if (!privateSnap.exists()) {
      await setDoc(privateRef, {
        uid: user.uid,
        email: (user.email || "").slice(0, 160),
        phone: "",
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(
      err,
      OperationType.WRITE,
      `users/${user.uid}/private/info`
    );
  }
}

export function FirebaseProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!auth);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!auth) return;
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      if (nextUser && !canUseCloudSync(nextUser)) {
        setUser(null);
        setAuthReady(true);
        setAuthError(accountError);
        return;
      }
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && !isProductionRelease) {
        void syncUserDocuments(nextUser).catch((err) => {
          console.error("User profile sync warning:", err instanceof Error ? err.message : "Unknown error");
        });
      }
    });
    return () => unsub();
  }, []);

  const signInWithGoogle = async (): Promise<User | null> => {
    if (!auth) return null;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (!canUseCloudSync(cred.user)) {
        await signOut(auth);
        setAuthError(accountError);
        return null;
      }
      return cred.user;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Google sign-in failed.";
      if (!message.includes("popup-closed-by-user")) {
        setAuthError(message);
      }
      return null;
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOutUser = async () => {
    setAuthError(null);
    if (auth) await signOut(auth);
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        syncAvailable: Boolean(auth),
        isSigningIn,
        authError,
        signInWithGoogle,
        signOutUser,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebaseAuth() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error("useFirebaseAuth must be used inside FirebaseProvider");
  }
  return ctx;
}
