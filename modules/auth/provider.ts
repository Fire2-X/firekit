import { firebaseAuthProvider } from "@/extensions/auth/firebase/provider";

export type AuthProviderIdentity = {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: boolean;
};

export type AuthSessionIdentity = {
  userId: string;
};

export type AuthProvider = {
  verifyProviderToken(idToken: string): Promise<AuthProviderIdentity>;
  createSessionCookie(
    idToken: string,
    options: { expiresIn: number },
  ): Promise<string>;
  verifySessionCookie(
    sessionCookie: string,
    checkRevoked: boolean,
  ): Promise<AuthSessionIdentity>;
};

export const authProvider: AuthProvider = firebaseAuthProvider;
