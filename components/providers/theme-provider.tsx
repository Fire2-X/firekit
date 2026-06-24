"use client";

import * as React from "react";

type Theme = "light" | "dark" | "system";
type Attribute = "class" | `data-${string}`;

export type ThemeProviderProps = React.PropsWithChildren<{
  attribute?: Attribute | Attribute[];
  defaultTheme?: Theme;
  enableColorScheme?: boolean;
  enableSystem?: boolean;
  forcedTheme?: Theme;
  storageKey?: string;
  themes?: Theme[];
  value?: Partial<Record<Theme, string>>;
}>;

type ThemeContextValue = {
  forcedTheme?: Theme;
  isMounted: boolean;
  resolvedTheme?: "light" | "dark";
  setTheme: (theme: Theme) => void;
  systemTheme?: "light" | "dark";
  theme: Theme;
  themes: Theme[];
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

const defaultThemes: Theme[] = ["light", "dark"];
const mediaQuery = "(prefers-color-scheme: dark)";

function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined") {
    return "light";
  }

  return window.matchMedia(mediaQuery).matches ? "dark" : "light";
}

function getStoredTheme(storageKey: string, fallback: Theme): Theme {
  if (typeof window === "undefined") {
    return fallback;
  }

  const storedTheme = window.localStorage.getItem(storageKey) as Theme | null;
  return storedTheme ?? fallback;
}

function applyTheme({
  attribute,
  enableColorScheme,
  resolvedTheme,
  value,
}: {
  attribute: Attribute | Attribute[];
  enableColorScheme: boolean;
  resolvedTheme: "light" | "dark";
  value?: Partial<Record<Theme, string>>;
}) {
  const root = document.documentElement;
  const attributes = Array.isArray(attribute) ? attribute : [attribute];
  const attributeValue = value?.[resolvedTheme] ?? resolvedTheme;

  for (const item of attributes) {
    if (item === "class") {
      const knownValues = new Set(["light", "dark", ...Object.values(value ?? {})]);
      root.classList.remove(...knownValues);
      root.classList.add(attributeValue);
      continue;
    }

    root.setAttribute(item, attributeValue);
  }

  if (enableColorScheme) {
    root.style.colorScheme = resolvedTheme;
  }
}

export function ThemeProvider({
  attribute = "data-theme",
  children,
  defaultTheme = "light",
  enableColorScheme = true,
  enableSystem = true,
  forcedTheme,
  storageKey = "theme",
  themes = defaultThemes,
  value,
}: ThemeProviderProps) {
  const [isMounted, setIsMounted] = React.useState(false);
  const [theme, setThemeState] = React.useState<Theme>(() =>
    forcedTheme ?? getStoredTheme(storageKey, defaultTheme),
  );
  const [systemTheme, setSystemTheme] = React.useState<"light" | "dark">(() =>
    getSystemTheme(),
  );

  const resolvedTheme =
    enableSystem && theme === "system" ? systemTheme : theme === "dark" ? "dark" : "light";

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (!enableSystem) {
      return;
    }

    const media = window.matchMedia(mediaQuery);
    const handleChange = () => {
      setSystemTheme(media.matches ? "dark" : "light");
    };

    handleChange();
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [enableSystem]);

  React.useEffect(() => {
    applyTheme({
      attribute,
      enableColorScheme,
      resolvedTheme,
      value,
    });
  }, [attribute, enableColorScheme, resolvedTheme, value]);

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      setThemeState(nextTheme);
      window.localStorage.setItem(storageKey, nextTheme);
    },
    [storageKey],
  );

  const contextValue = React.useMemo(
    () => ({
      forcedTheme,
      isMounted,
      resolvedTheme,
      setTheme,
      systemTheme,
      theme,
      themes,
    }),
    [forcedTheme, isMounted, resolvedTheme, setTheme, systemTheme, theme, themes],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const theme = React.useContext(ThemeContext);

  if (!theme) {
    return {
      forcedTheme: undefined,
      isMounted: false,
      resolvedTheme: undefined,
      setTheme: () => undefined,
      systemTheme: undefined,
      theme: "light" as Theme,
      themes: defaultThemes,
    };
  }

  return theme;
}
