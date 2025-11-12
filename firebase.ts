
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional
  const firebaseConfig = {
    apiKey: "AIzaSyDV596Idmd9jL1_iKNLhtdnA3iHABZy7dw",
    authDomain: "smartlibraryapp-2c213.firebaseapp.com",
    projectId: "smartlibraryapp-2c213",
    storageBucket: "smartlibraryapp-2c213.firebasestorage.app",
    messagingSenderId: "905485999329",
    appId: "1:905485999329:web:2253d7aee6b0b5e6366ba0",
    measurementId: "G-KZZYFS5L4E"

};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
