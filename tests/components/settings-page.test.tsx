import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import messages from "@/messages/en.json";
import SettingsPage from "@/app/[locale]/(protected)/settings/page";

const {
  profileMock,
  routerPushMock,
  routerRefreshMock,
  routerReplaceMock,
  setProfileMock,
  signOutMock,
  fetchMock,
} = vi.hoisted(
  () => ({
    profileMock: {
      id: "user_123",
      name: "StartKit Builder",
      email: "builder@example.com",
      emailVerified: true,
      credits: 420,
      createdAt: "2025-01-01T00:00:00.000Z",
      subscription: {
        planKey: "basic_monthly",
        status: "active",
        currentPeriodEnd: "2026-01-01T00:00:00.000Z",
      },
    },
    routerPushMock: vi.fn(),
    routerRefreshMock: vi.fn(),
    routerReplaceMock: vi.fn(),
    setProfileMock: vi.fn(),
    signOutMock: vi.fn(),
    fetchMock: vi.fn(),
  })
);

function getNestedValue(source: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((value, key) => {
    if (value && typeof value === "object" && key in value) {
      return (value as Record<string, unknown>)[key];
    }

    return undefined;
  }, source);
}

function interpolate(message: string, values?: Record<string, string | number>) {
  if (!values) {
    return message;
  }

  return Object.entries(values).reduce((result, [key, value]) => {
    return result.replaceAll(`{${key}}`, String(value));
  }, message);
}

vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: (namespace?: string) => {
    const root = namespace
      ? (getNestedValue(messages as Record<string, unknown>, namespace) as Record<string, unknown>)
      : (messages as Record<string, unknown>);

    const translate = (path: string, values?: Record<string, string | number>) => {
      const value = getNestedValue(root, path);

      if (typeof value !== "string") {
        throw new Error(`Missing translation for ${namespace ?? "root"}:${path}`);
      }

      return interpolate(value, values);
    };

    translate.raw = (path: string) => getNestedValue(root, path);

    return translate;
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: routerPushMock,
    refresh: routerRefreshMock,
    replace: routerReplaceMock,
  }),
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/modules/auth/client", () => ({
  useSession: () => ({
    data: {
      user: {
        id: "user_123",
        name: "StartKit Builder",
        email: "builder@example.com",
        emailVerified: true,
      },
    },
  }),
  signOut: signOutMock,
}));

vi.mock("@/modules/user-profile/client", () => ({
  useUserProfile: () => ({
    loading: false,
    profile: profileMock,
    refreshProfile: vi.fn(),
    setProfile: setProfileMock,
  }),
}));

vi.mock("@/components/layout/background", () => ({
  Background: () => <div data-testid="settings-background" />,
}));

vi.mock("@/components/layout/container", () => ({
  Container: ({ children }: React.PropsWithChildren) => <div>{children}</div>,
}));

vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get: (_target, tag) => {
        return ({
          children,
          initial,
          animate,
          transition,
          ...props
        }: React.PropsWithChildren<Record<string, unknown>>) => {
          void initial;
          void animate;
          void transition;
          return React.createElement(
            typeof tag === "string" ? tag : "div",
            props,
            children
          );
        };
      },
    }
  ),
}));

describe("SettingsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders profile, billing, and security controls from live user data", async () => {
    render(<SettingsPage />);

    expect(screen.getByRole("heading", { name: "Settings" })).toBeInTheDocument();
    expect(await screen.findByText("StartKit Builder")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit display name" })).toBeInTheDocument();
    expect(screen.getByText("420")).toBeInTheDocument();
    expect(screen.getByText("Basic")).toBeInTheDocument();
    expect(screen.getByText("Stripe subscriptions and webhook accounting")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Manage credits" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "View pricing" })).not.toBeInTheDocument();
  });

  it("saves the updated profile name through the authenticated profile route", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        code: 0,
        msg: "OK",
        data: {
          user: {
            id: "user_123",
            name: "Updated Builder",
            email: "builder@example.com",
            emailVerified: true,
            credits: 420,
            createdAt: "2025-01-01T00:00:00.000Z",
          },
        },
      }),
    });

    render(<SettingsPage />);

    fireEvent.click(await screen.findByRole("button", { name: "Edit display name" }));
    const input = await screen.findByLabelText("Display name");
    fireEvent.change(input, {
      target: {
        value: "  Updated    Builder  ",
      },
    });
    await waitFor(() => {
      expect(input).toHaveValue("  Updated    Builder  ");
    });
    fireEvent.click(screen.getByRole("button", { name: "Save display name" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/api/user/profile");
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "PATCH",
    });
    const headers = fetchMock.mock.calls[0]?.[1]?.headers as Headers;
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("locale")).toBe("en");

    expect(await screen.findByText("Profile updated successfully.")).toBeInTheDocument();
    expect(routerRefreshMock).toHaveBeenCalled();
  });
});
