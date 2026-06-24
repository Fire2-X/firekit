"use client";

import * as React from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from "firebase/auth";

import { getFirebaseClientAuth, getGoogleAuthProvider } from "@/extensions/auth/firebase/client";
import { defaultLocale, locales, type Locale } from "@/i18n.config";
import { ApiCode, type ApiResponse } from "@/modules/client-api/types";

export type ClientSessionUser = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: boolean;
  role?: string;
  credits?: number;
  createdAt?: string | Date;
};

export type ClientSession = {
  user: ClientSessionUser;
};

export type UseSessionResult = {
  data: ClientSession | null;
  isPending: boolean;
  error: Error | null;
};

const SERVER_SESSION_READY_EVENT = "startkit:server-session-ready";
let explicitSignInInProgress = false;

function mapFirebaseUser(firebaseUser: FirebaseUser): ClientSessionUser {
  return {
    id: firebaseUser.uid,
    email: firebaseUser.email ?? "",
    name: firebaseUser.displayName,
    image: firebaseUser.photoURL,
    emailVerified: firebaseUser.emailVerified,
  };
}

function getBrowserLocaleHeader() {
  if (typeof window === "undefined") {
    return defaultLocale;
  }

  const pathnameLocale = window.location.pathname
    .split("/")
    .find(Boolean);

  return locales.includes(pathnameLocale as Locale)
    ? (pathnameLocale as Locale)
    : defaultLocale;
}

async function createServerSession(firebaseUser: FirebaseUser) {
  const idToken = await firebaseUser.getIdToken();
  const response = await fetch("/api/auth/session-login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      locale: getBrowserLocaleHeader(),
    },
    body: JSON.stringify({ idToken }),
  });
  const payload = (await response.json()) as ApiResponse<{ ok: boolean }>;

  if (!response.ok || payload.code !== ApiCode.OK) {
    throw new Error(payload.msg || "Failed to create server session");
  }
}

export async function signInWithGoogle() {
  explicitSignInInProgress = true;
  try {
    const credential = await signInWithPopup(
      getFirebaseClientAuth(),
      getGoogleAuthProvider(),
    );
    await createServerSession(credential.user);
    window.dispatchEvent(new CustomEvent(SERVER_SESSION_READY_EVENT));
    return {
      user: mapFirebaseUser(credential.user),
    };
  } finally {
    explicitSignInInProgress = false;
  }
}

export async function signOut() {
  await fetch("/api/auth/session-logout", {
    method: "POST",
    headers: {
      locale: getBrowserLocaleHeader(),
    },
  });
  await firebaseSignOut(getFirebaseClientAuth());
}

export function useSession(): UseSessionResult {
  const [data, setData] = React.useState<ClientSession | null>(null);
  const [isPending, setIsPending] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  React.useEffect(() => {
    const refreshCurrentUser = () => {
      const firebaseUser = getFirebaseClientAuth().currentUser;
      setData(firebaseUser ? { user: mapFirebaseUser(firebaseUser) } : null);
      setError(null);
      setIsPending(false);
    };

    const unsubscribe = onAuthStateChanged(
      getFirebaseClientAuth(),
      (firebaseUser) => {
        if (firebaseUser && explicitSignInInProgress) {
          setData(null);
          setError(null);
          setIsPending(true);
          return;
        }

        setData(firebaseUser ? { user: mapFirebaseUser(firebaseUser) } : null);
        setError(null);
        setIsPending(false);
      },
      (authError) => {
        setError(authError);
        setData(null);
        setIsPending(false);
      },
    );
    window.addEventListener(SERVER_SESSION_READY_EVENT, refreshCurrentUser);

    return () => {
      window.removeEventListener(SERVER_SESSION_READY_EVENT, refreshCurrentUser);
      unsubscribe();
    };
  }, []);

  return { data, isPending, error };
}
