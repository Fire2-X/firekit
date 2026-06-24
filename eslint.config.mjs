import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const serverOnlyImports = [
  {
    group: [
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
      "firebase-admin",
      "firebase-admin/**",
      "stripe",
      "postgres",
      "drizzle-orm",
      "drizzle-orm/**",
    ],
    message:
      "UI/client code must call server work through route handlers, server actions, or feature page composition instead of importing server-only implementation modules.",
  },
];

const frameworkBoundaryImports = [
  {
    group: ["@/app/**", "@/features/**", "@/components/**"],
    message:
      "Shared modules and provider extensions must not depend on app, feature, or UI component layers.",
  },
];

const backendUiBoundaryImports = [
  {
    group: [
      "@/app/**",
      "@/components/**",
      "@/features/*/components/**",
      "@/features/*/pages/**",
      "@/modules/auth/client",
      "@/lib/client-api/use-api-fetch",
    ],
    message:
      "Backend implementation must stay independent from React UI and browser-only client modules.",
  },
];

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    files: ["features/*/{components,pages}/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: serverOnlyImports,
        },
      ],
    },
  },
  {
    files: ["components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: serverOnlyImports,
        },
      ],
    },
  },
  {
    files: ["features/*/server/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: backendUiBoundaryImports,
        },
      ],
    },
  },
  {
    files: ["app/api/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/components/**",
                "@/features/*/components/**",
                "@/features/*/pages/**",
              ],
              message:
                "API route handlers must return data or framework responses, not depend on React UI components.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["modules/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: frameworkBoundaryImports,
        },
      ],
    },
  },
  {
    files: ["extensions/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: frameworkBoundaryImports,
        },
      ],
    },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    ".source/**",
    "coverage/**",
  ]),
]);
