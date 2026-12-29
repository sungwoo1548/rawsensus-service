import { initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";

const auth = getAuth(initializeApp(__FIREBASE_WEB__));
if (import.meta.env.DEV && import.meta.env.MODE === "auth-test") {
  connectAuthEmulator(auth, "http://127.0.0.1:19099", {
    disableWarnings: true,
  });
}
auth.languageCode = "ko";
const provider = new GoogleAuthProvider();
provider.setCustomParameters({ prompt: "select_account" });

export const observeUser = (update, failed) =>
  onAuthStateChanged(auth, update, failed);
export const login = () => signInWithPopup(auth, provider);
export const logout = () => signOut(auth);
