import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import {
  UserProfileProvider,
  useUserProfile,
} from "@/modules/user-profile/client";

const { apiFetchMock, useSessionMock } = vi.hoisted(() => ({
  apiFetchMock: vi.fn(),
  useSessionMock: vi.fn(),
}));

vi.mock("@/modules/auth/client", () => ({
  useSession: useSessionMock,
}));

vi.mock("@/lib/client-api/use-api-fetch", () => ({
  useApiFetch: () => apiFetchMock,
}));

function ProfileName({ label }: { label: string }) {
  const { profile, loading } = useUserProfile();

  return (
    <div>
      <span>{label}</span>
      <span>{loading ? "loading" : profile?.name ?? "empty"}</span>
    </div>
  );
}

describe("UserProfileProvider", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useSessionMock.mockReturnValue({
      data: {
        user: {
          id: "user-1",
        },
      },
      isPending: false,
      error: null,
    });
    apiFetchMock.mockResolvedValue({
      payload: {
        code: 0,
        msg: "OK",
        data: {
          user: {
            id: "user-1",
            name: "Shared User",
            email: "shared@example.com",
            emailVerified: true,
            image: null,
            credits: 500,
            createdAt: "2026-01-01T00:00:00.000Z",
            subscription: null,
          },
        },
      },
      response: new Response(),
    });
  });

  it("loads the profile once and shares it across consumers", async () => {
    render(
      <UserProfileProvider>
        <ProfileName label="first" />
        <ProfileName label="second" />
      </UserProfileProvider>,
    );

    expect(apiFetchMock).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.getAllByText("Shared User")).toHaveLength(2);
    });
  });

  it("waits for session resolution before loading the profile", () => {
    useSessionMock.mockReturnValue({
      data: {
        user: {
          id: "user-1",
        },
      },
      isPending: true,
      error: null,
    });

    render(
      <UserProfileProvider>
        <ProfileName label="pending" />
      </UserProfileProvider>,
    );

    expect(apiFetchMock).not.toHaveBeenCalled();
    expect(screen.getByText("loading")).toBeInTheDocument();
  });
});
