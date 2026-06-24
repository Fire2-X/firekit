import { readFileSync } from "node:fs";
import path from "node:path";

describe("global button cursor styles", () => {
  it("uses a pointer cursor when buttons are hovered", () => {
    const css = readFileSync(path.join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toMatch(/button:hover\s*{[^}]*cursor:\s*pointer;[^}]*}/);
  });
});
