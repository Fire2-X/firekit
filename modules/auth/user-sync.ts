import { eq } from "drizzle-orm";

import { db, user } from "@/modules/db";
import {
  grantRegistrationBonus,
  REGISTRATION_BONUS_CREDITS,
} from "@/modules/credits/registration-bonus";

export type AuthProviderUserIdentity = {
  email?: string;
  emailVerified?: boolean;
  id: string;
  image?: string | null;
  name?: string;
};

export type SyncAuthUserResult = {
  created: boolean;
  userId: string;
};

function fallbackName(identity: AuthProviderUserIdentity) {
  if (identity.name?.trim()) {
    return identity.name.trim();
  }

  if (identity.email?.includes("@")) {
    return identity.email.split("@")[0];
  }

  return "User";
}

export async function syncAuthUser(
  identity: AuthProviderUserIdentity,
): Promise<SyncAuthUserResult> {
  const existingUsers = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, identity.id))
    .limit(1);

  if (existingUsers[0]) {
    return {
      created: false,
      userId: existingUsers[0].id,
    };
  }

  await db.transaction(async (tx) => {
    await tx.insert(user).values({
      id: identity.id,
      email: identity.email ?? `${identity.id}@auth.local`,
      name: fallbackName(identity),
      image: identity.image ?? null,
      emailVerified: identity.emailVerified ?? true,
      credits: REGISTRATION_BONUS_CREDITS,
    });

    const grantResult = await grantRegistrationBonus(identity.id, tx);

    if (!grantResult.success) {
      throw new Error(grantResult.error ?? "Failed to grant registration bonus");
    }
  });

  return {
    created: true,
    userId: identity.id,
  };
}
