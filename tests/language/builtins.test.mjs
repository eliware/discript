import "../../test-fixtures/setup-env.mjs";
import { describe, expect, test } from "@jest/globals";
import createLanguageBuiltins from "../../src/language/builtins.mjs";

describe("language builtins", () => {
  const builtins = createLanguageBuiltins({ clock: () => new Date("2030-01-02T03:04:05.000Z") });

  test("measures collections and returns object keys and values", () => {
    expect(builtins.length("abc")).toBe(3);
    expect(builtins.length([1, 2])).toBe(2);
    expect(builtins.keys({ a: 1, b: 2 })).toEqual(["a", "b"]);
    expect(builtins.values({ a: 1, b: 2 })).toEqual([1, 2]);
  });

  test("provides string and collection composition helpers", () => {
    expect(builtins.split("general,alerts", ",")).toEqual(["general", "alerts"]);
    expect(builtins.join(["general", "alerts"], ",")).toBe("general,alerts");
    expect(builtins.includes("alerts", "ert")).toBe(true);
    expect(builtins.includes([1, 2], 2)).toBe(true);
    expect(builtins.lower("General")).toBe("general");
    expect(builtins.upper("alerts")).toBe("ALERTS");
    expect(builtins.trim("  ready  ")).toBe("ready");
  });

  test("reports language version and supported features", () => {
    expect(builtins.language.version).toBe("1.0");
    expect(builtins.language.supports("closures")).toBe(true);
    expect(builtins.language.supports("future-feature")).toBe(false);
    expect(builtins.language.requireVersion("1.0")).toBe(true);
    expect(() => builtins.language.requireVersion("2.0")).toThrow(
      expect.objectContaining({ code: "LANGUAGE_VERSION_UNSUPPORTED" }),
    );
    expect(() => builtins.language.requireVersion("not-a-version")).toThrow(
      expect.objectContaining({ code: "LANGUAGE_VERSION_UNSUPPORTED" }),
    );
  });

  test("creates bounded ascending and descending ranges", () => {
    expect(builtins.range(3)).toEqual([0, 1, 2]);
    expect(builtins.range(2, 7, 2)).toEqual([2, 4, 6]);
    expect(builtins.range(5, 0, -2)).toEqual([5, 3, 1]);
  });

  test("returns deterministic time through the injected clock", () => {
    expect(builtins.now()).toBe("2030-01-02T03:04:05.000Z");
  });

  test("composes promises and bounds asynchronous mapping", async () => {
    await expect(builtins.race(Promise.resolve("fast"), new Promise(() => {}))).resolves.toBe(
      "fast",
    );
    await expect(
      builtins.allSettled(Promise.resolve(1), Promise.reject(new Error("no"))),
    ).resolves.toMatchObject([{ status: "fulfilled" }, { status: "rejected" }]);
    const active = { count: 0, max: 0 };
    const values = await builtins.mapLimit([1, 2, 3, 4], 2, async (value) => {
      active.count += 1;
      active.max = Math.max(active.max, active.count);
      await Promise.resolve();
      active.count -= 1;
      return value * 2;
    });
    expect(values).toEqual([2, 4, 6, 8]);
    expect(active.max).toBeLessThanOrEqual(2);
  });

  test("times out operations and retries callbacks", async () => {
    await expect(builtins.timeout(Promise.resolve("done"), 20)).resolves.toBe("done");
    await expect(builtins.timeout(new Promise(() => {}), 1)).rejects.toMatchObject({
      code: "OPERATION_TIMEOUT",
      exitCode: 6,
    });
    let attempts = 0;
    await expect(
      builtins.retry(async (attempt) => {
        attempts = attempt;
        if (attempt < 3) throw new Error("try again");
        return "ok";
      }, 3),
    ).resolves.toBe("ok");
    expect(attempts).toBe(3);
  });

  test("rejects invalid inputs and oversized ranges", () => {
    expect(() => builtins.length(1)).toThrow(expect.objectContaining({ code: "INVALID_ARGUMENT" }));
    expect(() => builtins.keys(1)).toThrow(expect.objectContaining({ code: "INVALID_ARGUMENT" }));
    expect(() => builtins.range(0, 1, 0)).toThrow(
      expect.objectContaining({ code: "INVALID_ARGUMENT" }),
    );
    expect(() => builtins.range(0, 20001)).toThrow(expect.objectContaining({ code: "LOOP_LIMIT" }));
    expect(() => builtins.split(1, ",")).toThrow(
      expect.objectContaining({ code: "INVALID_ARGUMENT" }),
    );
    expect(() => builtins.join("general", ",")).toThrow(
      expect.objectContaining({ code: "INVALID_ARGUMENT" }),
    );
    expect(() => builtins.lower(1)).toThrow(expect.objectContaining({ code: "INVALID_ARGUMENT" }));
  });
});

test("rejects missing language versions", () => {
  expect(() => createLanguageBuiltins().language.requireVersion(null)).toThrow("not supported");
});
