import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import pricingMessages from "@/messages/en.json";
import { Pricing } from "@/features/landing/components/pricing";
import { getPublicPricingGroups } from "@/modules/billing/display";
import { ApiCode } from "@/modules/client-api/types";

const routerPushMock = vi.fn();
const openAuthModalMock = vi.fn();
const apiFetchMock = vi.fn();
let sessionUser: {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
  emailVerified: boolean;
  planKey?: string | null;
} | null = null;
let userProfileMock: {
  loading: boolean;
  profile: {
    subscription: {
      planKey: string;
    } | null;
  } | null;
} = {
  loading: false,
  profile: null,
};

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
  useTranslations: () => {
    const translate = (path: string, values?: Record<string, string | number>) => {
      const value = getNestedValue(pricingMessages.pricing as Record<string, unknown>, path);

      if (typeof value !== "string") {
        throw new Error(`Missing translation for ${path}`);
      }

      return interpolate(value, values);
    };

    translate.raw = (path: string) =>
      getNestedValue(pricingMessages.pricing as Record<string, unknown>, path);

    return translate;
  },
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: routerPushMock,
  }),
}));

vi.mock("@/modules/auth/client", () => ({
  useSession: () => ({
    data: {
      user: sessionUser,
    },
  }),
}));

vi.mock("@/features/auth/components/auth-modal-provider", () => ({
  useAuthModal: () => ({
    openAuthModal: openAuthModalMock,
  }),
}));

vi.mock("@/lib/client-api/use-api-fetch", () => ({
  useApiFetch: () => apiFetchMock,
}));

vi.mock("@/modules/user-profile/client", () => ({
  useUserProfile: () => ({
    loading: userProfileMock.loading,
    profile: userProfileMock.profile,
    refreshProfile: vi.fn(),
    setProfile: vi.fn(),
  }),
}));

vi.mock("framer-motion", () => ({
  motion: {
    span: ({
      children,
      layoutId,
      ...props
    }: React.PropsWithChildren<
      React.HTMLAttributes<HTMLSpanElement> & { layoutId?: string }
    >) => {
      void layoutId;
      return <span {...props}>{children}</span>;
    },
  },
}));

const pricingGroups = getPublicPricingGroups().map((group) => ({
  ...group,
  plans: group.plans.map((plan) => ({
    ...plan,
    displayPrice: plan.key.includes("yearly") ? "$15.8" : "$19.0",
    displayAnnualPrice: plan.key.includes("yearly") ? "$190.0" : null,
    plan: {
      ...plan.plan,
      price: {
        unitAmount: plan.key.includes("yearly") ? 19000 : 1900,
        currency: "usd",
      },
    },
  })),
}));

describe("marketing pricing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionUser = null;
    userProfileMock = {
      loading: false,
      profile: null,
    };
  });

  it("renders Free, Basic, and Pro monthly plans by default", () => {
    render(<Pricing pricingGroups={pricingGroups} />);

    expect(screen.getByRole("heading", { name: "Free" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Basic" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Pro" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Free" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose Basic Monthly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose Pro Monthly" })).toBeInTheDocument();
    expect(screen.getAllByText("$19.0")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Choose Basic Yearly" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Choose Pro Yearly" })).not.toBeInTheDocument();
    expect(screen.queryByText("Billed annually at $190.0")).not.toBeInTheDocument();
    expect(screen.queryByText("Lifetime")).not.toBeInTheDocument();
  });

  it("reserves the annual billing row on every pricing card for button alignment", () => {
    const { container } = render(<Pricing pricingGroups={pricingGroups} />);

    expect(container.querySelectorAll("[data-pricing-annual-row]")).toHaveLength(3);
  });

  it("builds paid pricing cards from configured subscription tiers", () => {
    expect(pricingGroups.map((group) => group.key)).toEqual(["basic", "pro"]);
    expect(pricingGroups.map((group) => group.plans.map((plan) => plan.key))).toEqual([
      ["basic_monthly", "basic_yearly"],
      ["pro_monthly", "pro_yearly"],
    ]);
  });

  it("switches between monthly and yearly paid plan buttons", async () => {
    const user = userEvent.setup();

    render(<Pricing pricingGroups={pricingGroups} />);

    await user.click(screen.getByRole("tab", { name: "Yearly" }));

    expect(screen.getByRole("button", { name: "Choose Basic Yearly" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Choose Pro Yearly" })).toBeInTheDocument();
    expect(screen.getAllByText("$15.8")).toHaveLength(2);
    expect(screen.getAllByText("Billed annually at $190.0")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Choose Basic Monthly" })).not.toBeInTheDocument();
  });

  it("marks the logged-in user's current plan", () => {
    sessionUser = {
      id: "user_123",
      email: "user@example.com",
      name: null,
      image: null,
      emailVerified: true,
      planKey: "pro_monthly",
    };

    render(<Pricing pricingGroups={pricingGroups} />);

    const currentPlanButton = screen.getByRole("button", { name: "Current Plan" });
    expect(currentPlanButton).toBeDisabled();
    expect(screen.queryByRole("button", { name: "Choose Pro Monthly" })).not.toBeInTheDocument();
  });

  it("disables the free plan when the logged-in user has a basic subscription", () => {
    sessionUser = {
      id: "user_123",
      email: "user@example.com",
      name: null,
      image: null,
      emailVerified: true,
      planKey: "basic_monthly",
    };

    render(<Pricing pricingGroups={pricingGroups} />);

    expect(screen.getByRole("button", { name: "Free" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Current Plan" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Choose Pro Monthly" })).toBeEnabled();
  });

  it("disables lower-tier plans when the logged-in user has a pro subscription", () => {
    sessionUser = {
      id: "user_123",
      email: "user@example.com",
      name: null,
      image: null,
      emailVerified: true,
      planKey: "pro_monthly",
    };

    render(<Pricing pricingGroups={pricingGroups} />);

    expect(screen.getByRole("button", { name: "Free" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Choose Basic Monthly" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Current Plan" })).toBeDisabled();
  });

  it("does not mark free as current while a logged-in user's profile plan is loading", () => {
    sessionUser = {
      id: "user_123",
      email: "user@example.com",
      name: null,
      image: null,
      emailVerified: true,
    };
    userProfileMock = {
      loading: true,
      profile: null,
    };

    render(<Pricing pricingGroups={pricingGroups} />);

    expect(screen.queryByRole("button", { name: "Current Plan" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Free" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Choose Basic Monthly" })).toBeEnabled();
  });

  it("opens the auth modal instead of navigating to signup when subscription checkout needs a user", async () => {
    const user = userEvent.setup();

    render(<Pricing pricingGroups={pricingGroups} />);

    await user.click(screen.getByRole("button", { name: "Choose Basic Monthly" }));

    expect(openAuthModalMock).toHaveBeenCalledTimes(1);
    expect(routerPushMock).not.toHaveBeenCalledWith("/en/signup");
  });

  it("opens the auth modal without showing the default unauthorized toast when checkout rejects the session", async () => {
    const user = userEvent.setup();
    sessionUser = {
      id: "user_123",
      email: "user@example.com",
      name: null,
      image: null,
      emailVerified: true,
    };
    apiFetchMock.mockResolvedValue({
      payload: {
        code: ApiCode.UNAUTHORIZED,
        data: null,
        msg: "Please sign in first.",
      },
    });

    render(<Pricing pricingGroups={pricingGroups} />);

    await user.click(screen.getByRole("button", { name: "Choose Basic Monthly" }));

    expect(apiFetchMock).toHaveBeenCalledWith(
      "/api/payments/stripe/checkout",
      expect.objectContaining({ showErrorToast: false }),
    );
    expect(openAuthModalMock).toHaveBeenCalledTimes(1);
  });

  it("opens the auth modal from the free plan button for signed-out visitors", async () => {
    const user = userEvent.setup();

    render(<Pricing pricingGroups={pricingGroups} />);

    const freeButton = screen.getByRole("button", { name: "Free" });
    expect(freeButton).toBeEnabled();

    await user.click(freeButton);

    expect(openAuthModalMock).toHaveBeenCalledTimes(1);
  });

  it("disables paid checkout when Stripe pricing is unavailable", () => {
    render(<Pricing />);

    expect(screen.getAllByText("Unavailable")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Pricing unavailable" })).toHaveLength(2);
    for (const button of screen.getAllByRole("button", { name: "Pricing unavailable" })) {
      expect(button).toBeDisabled();
    }
  });
});
