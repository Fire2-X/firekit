import eslintConfig from "../../eslint.config.mjs";

const flatConfig = eslintConfig as Array<{
  files?: string[];
  rules?: Record<string, unknown>;
}>;

function restrictedImportsFor(fileGlob: string) {
  const config = flatConfig.find((entry) => entry.files?.includes(fileGlob));
  const rule = config?.rules?.["no-restricted-imports"];

  expect(rule).toBeDefined();
  expect(Array.isArray(rule)).toBe(true);

  return rule as [
    "error",
    {
      paths?: Array<{ name: string }>;
      patterns?: Array<{ group: string[] }>;
    },
  ];
}

function groupsFor(fileGlob: string) {
  const [, options] = restrictedImportsFor(fileGlob);
  return options.patterns?.flatMap((pattern) => pattern.group) ?? [];
}

describe("eslint import boundaries", () => {
  it("keeps feature UI/client files away from server-only implementation modules", () => {
    const groups = groupsFor("features/*/{components,pages}/**/*.{ts,tsx}");

    expect(groups).toEqual(
      expect.arrayContaining([
        "@/modules/db",
        "@/modules/db/**",
        "@/features/*/server",
        "@/features/*/server/**",
        "@/extensions/auth/firebase/admin",
        "@/extensions/auth/firebase/admin/**",
        "@/extensions/payment/**",
        "@/extensions/email/**",
        "@/extensions/storage/**",
        "@/extensions/ai/**",
      ]),
    );
  });

  it("keeps feature server files independent from UI and client auth modules", () => {
    const groups = groupsFor("features/*/server/**/*.{ts,tsx}");

    expect(groups).toEqual(
      expect.arrayContaining([
        "@/app/**",
        "@/components/**",
        "@/modules/auth/client",
        "@/lib/client-api/use-api-fetch",
      ]),
    );
  });

  it("keeps API route handlers independent from React UI components", () => {
    const groups = groupsFor("app/api/**/*.{ts,tsx}");

    expect(groups).toEqual(
      expect.arrayContaining([
        "@/components/**",
        "@/features/*/components/**",
        "@/features/*/pages/**",
      ]),
    );
  });

  it("keeps shared modules from depending on app, feature, or component layers", () => {
    const groups = groupsFor("modules/**/*.{ts,tsx}");

    expect(groups).toEqual(
      expect.arrayContaining([
        "@/app/**",
        "@/features/**",
        "@/components/**",
      ]),
    );
  });

  it("keeps provider extensions behind module and app boundaries", () => {
    const groups = groupsFor("extensions/**/*.{ts,tsx}");

    expect(groups).toEqual(
      expect.arrayContaining([
        "@/app/**",
        "@/features/**",
        "@/components/**",
      ]),
    );
  });
});
