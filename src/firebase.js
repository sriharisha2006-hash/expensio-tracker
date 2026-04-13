import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAgUbirhhCyie9xPH6Ri_XBrygskJKgj_g",
  authDomain: "expensio-db8cd.firebaseapp.com",
  projectId: "expensio-db8cd",
  storageBucket: "expensio-db8cd.firebasestorage.app",
  messagingSenderId: "269218762750",
  appId: "1:269218762750:web:0b3f579027f218c6327aaf",
  measurementId: "G-6W2NN6CFXT"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
