import { firebaseAuth } from "@/extensions/auth/firebase/admin";
import type {
  AuthProvider,
  AuthProviderIdentity,
} from "@/modules/auth/provider";

type FirebaseDecodedIdToken = Awaited<ReturnType<typeof firebaseAuth.verifyIdToken>>;

function mapFirebaseIdentity(decodedToken: FirebaseDecodedIdToken): AuthProviderIdentity {
  return {
    id: decodedToken.uid,
    email: decodedToken.email ?? "",
    name: typeof decodedToken.name === "string" ? decodedToken.name : null,
    image: typeof decodedToken.picture === "string" ? decodedToken.picture : null,
    emailVerified: decodedToken.email_verified === true,
  };
}

export const firebaseAuthProvider: AuthProvider = {
  async verifyProviderToken(idToken) {
    return mapFirebaseIdentity(await firebaseAuth.verifyIdToken(idToken));
  },
  createSessionCookie(idToken, options) {
    return firebaseAuth.createSessionCookie(idToken, options);
  },
  async verifySessionCookie(sessionCookie, checkRevoked) {
    const decodedToken = await firebaseAuth.verifySessionCookie(
      sessionCookie,
      checkRevoked,
    );

    return {
      userId: decodedToken.uid,
    };
  },
};
