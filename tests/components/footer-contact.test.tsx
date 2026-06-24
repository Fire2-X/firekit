import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import messages from "@/messages/en.json";
import { Footer } from "@/features/landing/components/footer";

const fetchMock = vi.fn();

function getNestedValue(source: Record<string, unknown>, path: string) {
  return path.split(".").reduce<unknown>((value, key) => {
    if (value && typeof value === "object" && key in value) {
      return (value as Record<string, unknown>)[key];
    }

    return undefined;
  }, source);
}

vi.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: (namespace?: string) => {
    const root = namespace
      ? (getNestedValue(messages as Record<string, unknown>, namespace) as Record<string, unknown>)
      : (messages as Record<string, unknown>);

    return (path: string) => {
      const value = getNestedValue(root, path);

      if (typeof value !== "string") {
        throw new Error(`Missing translation for ${namespace ?? "root"}:${path}`);
      }

      return value;
    };
  },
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

function createImageFile(name: string, type = "image/png") {
  return new File(["image"], name, { type });
}

describe("Footer contact actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ code: 0, msg: "OK", data: { message: "sent" } }),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("renders Discord, email, and feedback form contact actions", () => {
    render(<Footer />);

    expect(screen.getByText("Contact us")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open Discord community" })).toHaveAttribute(
      "href",
      "https://discord.example.com/startkit",
    );
    expect(screen.getByRole("link", { name: "Email support" })).toHaveAttribute(
      "href",
      "mailto:support@researchmaster.ai",
    );
    expect(screen.getByRole("button", { name: "Open feedback form" })).toBeInTheDocument();
  });

  it("opens the feedback dialog and submits selected image attachments", async () => {
    render(<Footer />);

    fireEvent.click(screen.getByRole("button", { name: "Open feedback form" }));

    expect(screen.getByRole("dialog", { name: "Feedback" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Description"), {
      target: { value: "Please add export support." },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "builder@example.com" },
    });

    const file = createImageFile("screen.png");
    fireEvent.change(screen.getByLabelText("Drop images here or click to upload"), {
      target: { files: [file] },
    });

    expect(await screen.findByText("screen.png")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Submit feedback" }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/feedback",
        expect.objectContaining({
          method: "POST",
        }),
      );
    });

    const body = JSON.parse(fetchMock.mock.calls[0]?.[1]?.body as string);
    expect(body).toMatchObject({
      type: "suggestion",
      email: "builder@example.com",
      description: "Please add export support.",
    });
    expect(body.attachments).toHaveLength(1);
    expect(body.attachments[0]).toMatchObject({
      name: "screen.png",
      type: "image/png",
    });
    expect(body.attachments[0].dataUrl).toMatch(/^data:image\/png;base64,/);
    expect(await screen.findByText("Feedback sent. Thank you.")).toBeInTheDocument();
  });

  it("rejects non-image files and limits image attachments to five", async () => {
    render(<Footer />);

    fireEvent.click(screen.getByRole("button", { name: "Open feedback form" }));
    fireEvent.change(screen.getByLabelText("Drop images here or click to upload"), {
      target: {
        files: [
          createImageFile("one.png"),
          createImageFile("two.png"),
          createImageFile("three.png"),
          createImageFile("four.png"),
          createImageFile("five.png"),
          createImageFile("six.png"),
          new File(["pdf"], "notes.pdf", { type: "application/pdf" }),
        ],
      },
    });

    expect(await screen.findByText("Only image files are supported.")).toBeInTheDocument();
    expect(screen.getByText("You can upload up to 5 images.")).toBeInTheDocument();
    expect(screen.getByText("one.png")).toBeInTheDocument();
    expect(screen.getByText("five.png")).toBeInTheDocument();
    expect(screen.queryByText("six.png")).not.toBeInTheDocument();
    expect(screen.queryByText("notes.pdf")).not.toBeInTheDocument();
  });
});
