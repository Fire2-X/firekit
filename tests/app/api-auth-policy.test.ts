import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

function collectRouteFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = path.join(dir, entry);
    const stats = statSync(fullPath);

    if (stats.isDirectory()) {
      return collectRouteFiles(fullPath);
    }

    return entry === "route.ts" ? [fullPath] : [];
  });
}

function routePathFromFile(filePath: string) {
  return `/${path
    .relative(path.join(process.cwd(), "app"), path.dirname(filePath))
    .split(path.sep)
    .join("/")}`;
}

describe("API auth policy", () => {
  it("declares every API route exactly once", async () => {
    const { apiAuthPolicy } = await import("@/modules/auth/api-policy");
    const actualRoutes = collectRouteFiles(path.join(process.cwd(), "app/api"))
      .map(routePathFromFile)
      .sort();

    expect(Object.keys(apiAuthPolicy).sort()).toEqual(actualRoutes);
  });

  it("requires protected API routes to use the standard API handler", async () => {
    const { apiAuthPolicy } = await import("@/modules/auth/api-policy");
    const customProtocolRoutes = new Set([
      "/api/payments/stripe/redirect-placeholder",
      "/api/payments/stripe/webhook",
      "/api/user/admin-status",
    ]);

    for (const routeFile of collectRouteFiles(path.join(process.cwd(), "app/api"))) {
      const routePath = routePathFromFile(routeFile);
      const policy = apiAuthPolicy[routePath as keyof typeof apiAuthPolicy];
      if (customProtocolRoutes.has(routePath)) {
        continue;
      }

      const source = readFileSync(routeFile, "utf8");
      if (policy !== "public") {
        expect(source, `${routePath} should use defineApiHandler`).toContain(
          "defineApiHandler",
        );
      }
    }
  });

  it("keeps direct getActiveSessionUser usage limited to approved route probes", () => {
    const allowedDirectAccessRoutes = new Set(["/api/user/admin-status"]);

    for (const routeFile of collectRouteFiles(path.join(process.cwd(), "app/api"))) {
      const routePath = routePathFromFile(routeFile);
      const source = readFileSync(routeFile, "utf8");

      if (allowedDirectAccessRoutes.has(routePath)) {
        continue;
      }

      expect(source, `${routePath} should not call getActiveSessionUser directly`).not.toContain(
        "getActiveSessionUser",
      );
    }
  });
});
