import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("keeps KC Induction unchanged while translating surrounding text", async () => {
  vi.stubEnv("TRANSPOSH_API_URL", "https://example.test");
  vi.stubEnv("TRANSPOSH_HEADLESS_SECRET", "a-secret-longer-than-24-characters");
  const { translateStrings } = await import("@/lib/transposh");
  const fetchMock = vi.fn(async (_url: string, options: RequestInit) => {
    const sent = JSON.parse(options.body as string) as { strings: string[] };
    expect(sent.strings).toEqual(["About ", " products"]);
    return { ok: true, json: async () => ({ results: ["Sobre ", " productos"] }) };
  });
  vi.stubGlobal("fetch", fetchMock);
  await expect(translateStrings(["About KC Induction products"], "es"))
    .resolves.toEqual(["Sobre KC Induction productos"]);
});
