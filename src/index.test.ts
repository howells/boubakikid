import { describe, expect, it } from "vitest";

import { ALPHABET, createId, id, shortId, tinyId } from "./index";

describe("boubakikid", () => {
  it("generates IDs of correct length", () => {
    expect(id()).toHaveLength(14);
    expect(shortId()).toHaveLength(10);
    expect(tinyId()).toHaveLength(8);
  });

  it("generates unique IDs", () => {
    const ids = new Set(Array.from({ length: 1000 }, () => id()));

    expect(ids.size).toBe(1000);
  });

  it("only uses characters from the alphabet", () => {
    const pattern = new RegExp(`^[${ALPHABET}]+$`, "u");

    for (let i = 0; i < 100; i += 1) {
      expect(id()).toMatch(pattern);
      expect(shortId()).toMatch(pattern);
      expect(tinyId()).toMatch(pattern);
    }
  });

  it("leaves out spiky, straight and look-alike characters", () => {
    for (const char of "kvwxyzil1470") {
      expect(ALPHABET).not.toContain(char);
    }
  });

  it("has the 24 characters the docs state", () => {
    expect(ALPHABET).toHaveLength(24);
    expect(new Set(ALPHABET).size).toBe(24);
  });

  it("createId generates custom length", () => {
    const gen = createId(21);

    expect(gen()).toHaveLength(21);
  });
});
