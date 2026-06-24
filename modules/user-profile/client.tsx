"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useSession } from "@/modules/auth/client";
import { useApiFetch } from "@/lib/client-api/use-api-fetch";
import {
  ApiCode,
  type ClientUserProfile,
  type UserProfileApiResponse,
} from "@/modules/client-api/types";

type UserProfileContextValue = {
  loading: boolean;
  profile: ClientUserProfile | null;
  refreshProfile: () => Promise<ClientUserProfile | null>;
  setProfile: React.Dispatch<React.SetStateAction<ClientUserProfile | null>>;
};

const UserProfileContext = createContext<UserProfileContextValue | null>(null);

export function UserProfileProvider({ children }: React.PropsWithChildren) {
  const session = useSession();
  const apiFetch = useApiFetch();
  const sessionPending = session.isPending;
  const userId = session.data?.user?.id ?? null;
  const [profile, setProfile] = useState<ClientUserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshProfile = useCallback(async () => {
    if (sessionPending) {
      setLoading(true);
      return null;
    }

    if (!userId) {
      setProfile(null);
      setLoading(false);
      return null;
    }

    setLoading(true);

    try {
      const { payload } = await apiFetch<UserProfileApiResponse["data"]>(
        "/api/user/profile",
        { showErrorToast: false },
      );

      if (payload.code !== ApiCode.OK) {
        setProfile(null);
        return null;
      }

      setProfile(payload.data.user);
      return payload.data.user;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      setProfile(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [apiFetch, sessionPending, userId]);

  useEffect(() => {
    let cancelled = false;

    if (sessionPending) {
      setLoading(true);
      return;
    }

    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }

    async function loadProfile() {
      setLoading(true);

      try {
        const { payload } = await apiFetch<UserProfileApiResponse["data"]>(
          "/api/user/profile",
          { showErrorToast: false },
        );

        if (cancelled) {
          return;
        }

        setProfile(payload.code === ApiCode.OK ? payload.data.user : null);
      } catch (error) {
        if (!cancelled) {
          console.error("Error fetching user profile:", error);
          setProfile(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [apiFetch, sessionPending, userId]);

  const value = useMemo<UserProfileContextValue>(
    () => ({
      loading,
      profile,
      refreshProfile,
      setProfile,
    }),
    [loading, profile, refreshProfile],
  );

  return (
    <UserProfileContext.Provider value={value}>
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const value = useContext(UserProfileContext);

  if (!value) {
    throw new Error("useUserProfile must be used within UserProfileProvider");
  }

  return value;
}
