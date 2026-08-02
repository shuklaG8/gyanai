import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "cortexai-4c155.firebaseapp.com",
  projectId: "cortexai-4c155",
  storageBucket: "cortexai-4c155.firebasestorage.app",
  messagingSenderId: "662395374188",
  appId: "1:662395374188:web:e06bc327b7e4cf6534a649"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();