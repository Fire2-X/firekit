import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import enMessages from "@/messages/en.json";
import { LoginForm } from "@/features/auth/components/login-form";

const { routerPushMock, routerRefreshMock, signInWithGoogleMock } = vi.hoisted(() => ({
  routerPushMock: vi.fn(),
  routerRefreshMock: vi.fn(),
  signInWithGoogleMock: vi.fn(),
}));
let currentLocale = "en";
let currentMessages: Record<string, unknown> = enMessages;

function getNestedValue(source: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((value, key) => {
    if (value && typeof value === "object" && key in value) {
      return (value as Record<string, unknown>)[key];
    }

    return undefined;
  }, source);
}

vi.mock("next-intl", () => ({
  useLocale: () => currentLocale,
  useTranslations: (namespace?: string) => {
    const root = namespace
      ? (getNestedValue(currentMessages, namespace) as Record<string, unknown>)
      : currentMessages;

    const translate = (path: string) => {
      const value = getNestedValue(root, path);

      if (typeof value !== "string") {
        throw new Error(`Missing translation for ${namespace ?? "root"}:${path}`);
      }

      return value;
    };

    translate.rich = (
      path: string,
      values: Record<string, (chunks: React.ReactNode) => React.ReactNode>
    ) => {
      const value = translate(path);
      const parts: React.ReactNode[] = [];
      const tagPattern = /<(\w+)>(.*?)<\/\1>/g;
      let cursor = 0;
      let match: RegExpExecArray | null;

      while ((match = tagPattern.exec(value)) !== null) {
        parts.push(value.slice(cursor, match.index));
        parts.push(values[match[1]]?.(match[2]) ?? match[2]);
        cursor = match.index + match[0].length;
      }

      parts.push(value.slice(cursor));

      return <>{parts.map((part, index) => <React.Fragment key={index}>{part}</React.Fragment>)}</>;
    };

    return translate;
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: routerPushMock,
    refresh: routerRefreshMock,
  }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.PropsWithChildren<{ href: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

vi.mock("@/modules/auth/client", () => ({
  signInWithGoogle: signInWithGoogleMock,
}));

describe("Firebase Google auth forms", () => {
  beforeEach(() => {
    currentLocale = "en";
    currentMessages = enMessages;
    vi.clearAllMocks();
  });

  it("renders a Google-only login form", () => {
    render(<LoginForm />);

    expect(screen.getByRole("button", { name: "Continue with Google" })).toBeInTheDocument();
    expect(screen.queryByLabelText("Email address")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
  });

  it("renders agreement links in the login footer", () => {
    render(<LoginForm />);

    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "href",
      "/en/privacy"
    );
    expect(screen.getByRole("link", { name: "Terms of Service" })).toHaveAttribute(
      "href",
      "/en/terms"
    );
    expect(screen.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute(
      "target",
      "_blank"
    );
  });

  it("signs in with Firebase Google from login", async () => {
    const user = userEvent.setup();
    signInWithGoogleMock.mockResolvedValueOnce({ user: { id: "firebase-user-1" } });

    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Continue with Google" }));

    expect(signInWithGoogleMock).toHaveBeenCalledTimes(1);
    expect(routerPushMock).toHaveBeenCalledWith("/en/");
    expect(routerRefreshMock).toHaveBeenCalledTimes(1);
  });

  it("shows a localized Google login failure", async () => {
    const user = userEvent.setup();
    signInWithGoogleMock.mockRejectedValueOnce(new Error("popup closed"));

    render(<LoginForm />);

    await user.click(screen.getByRole("button", { name: "Continue with Google" }));

    expect(await screen.findByText("Google login failed. Please try again.")).toBeInTheDocument();
  });
});
