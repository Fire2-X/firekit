import { getDocsStaticParams, shouldGenerateDocsStaticParams } from "@/features/docs/static-params";

describe("docs static params", () => {
  it("does not enumerate docs pages during development", () => {
    const paramsSource = {
      generateParams: vi.fn(() => [{ locale: "en", slug: ["quickstart"] }]),
    };

    expect(shouldGenerateDocsStaticParams("development")).toBe(false);
    expect(getDocsStaticParams(paramsSource, "development")).toEqual([]);
    expect(paramsSource.generateParams).not.toHaveBeenCalled();
  });

  it("enumerates docs pages for production prerendering", () => {
    const params = [{ locale: "en", slug: ["quickstart"] }];
    const paramsSource = {
      generateParams: vi.fn(() => params),
    };

    expect(shouldGenerateDocsStaticParams("production")).toBe(true);
    expect(getDocsStaticParams(paramsSource, "production")).toBe(params);
    expect(paramsSource.generateParams).toHaveBeenCalledWith("slug", "locale");
  });
});
