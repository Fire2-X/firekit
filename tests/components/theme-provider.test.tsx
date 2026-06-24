import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ThemeProvider, useTheme } from "@/components/providers/theme-provider";
import { ModeToggle } from "@/components/brand/mode-toggle";

describe("ThemeProvider", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
    localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.style.colorScheme = "";
  });

  it("provides theme switching", async () => {
    render(
      <ThemeProvider defaultTheme="light" attribute="class" enableColorScheme>
        <ModeToggle />
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveClass("light");

    fireEvent.click(await screen.findByRole("button", { name: "Toggle theme" }));

    expect(document.documentElement).toHaveClass("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
  });

  it("applies a stored browser theme after mount", async () => {
    localStorage.setItem("theme", "dark");

    function ThemeLabel() {
      const { theme } = useTheme();
      return <span>{theme}</span>;
    }

    function TestTree() {
      return (
        <ThemeProvider defaultTheme="light" attribute="class" enableColorScheme>
          <ThemeLabel />
        </ThemeProvider>
      );
    }

    render(<TestTree />);
    await waitFor(() => {
      expect(screen.getByText("dark")).toBeInTheDocument();
      expect(document.documentElement).toHaveClass("dark");
    });
  });

  it("does not render script tags inside the provider tree", () => {
    const { container } = render(
      <ThemeProvider defaultTheme="light" attribute="class" enableColorScheme>
        <span>content</span>
      </ThemeProvider>,
    );

    expect(container.querySelector("script")).not.toBeInTheDocument();
  });
});
