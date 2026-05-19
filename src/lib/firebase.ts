import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  setDoc,
  getDoc,
  where,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/** Aprueba un recurso de Cloudinary guardando su publicId en Firestore */
export async function approveMedia(
  publicId: string,
  mediaType: "photo" | "video"
): Promise<void> {
  await addDoc(collection(db, "approved_media"), {
    publicId,
    mediaType,
    approvedAt: serverTimestamp(),
  });
}

/** Devuelve todos los publicId aprobados en Firestore */
export async function getApprovedIds(): Promise<string[]> {
  const snap = await getDocs(collection(db, "approved_media"));
  return snap.docs.map((d) => d.data().publicId as string);
}

export {
  db,
  collection,
  addDoc,
  getDocs,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy,
  setDoc,
  getDoc,
  where,
};
