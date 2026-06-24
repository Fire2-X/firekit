import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function privateKeyFromEnv(value: string | undefined) {
  return value?.replace(/\\n/g, "\n");
}

function initializeFirebaseAdmin() {
  const existingApp = getApps()[0];
  if (existingApp) {
    return existingApp;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = privateKeyFromEnv(process.env.FIREBASE_PRIVATE_KEY);

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      "Missing Firebase Admin configuration. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY.",
    );
  }

  return initializeApp({
    credential: cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

export function getFirebaseAuth() {
  return getAuth(initializeFirebaseAdmin());
}

export const firebaseAuth = {
  verifyIdToken: (...args: Parameters<ReturnType<typeof getFirebaseAuth>["verifyIdToken"]>) =>
    getFirebaseAuth().verifyIdToken(...args),
  createSessionCookie: (
    ...args: Parameters<ReturnType<typeof getFirebaseAuth>["createSessionCookie"]>
  ) => getFirebaseAuth().createSessionCookie(...args),
  verifySessionCookie: (
    ...args: Parameters<ReturnType<typeof getFirebaseAuth>["verifySessionCookie"]>
  ) => getFirebaseAuth().verifySessionCookie(...args),
};
