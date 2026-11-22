import { describe, expect, it } from "vitest";

import { sanitizeSearchInput } from "./search-input";

describe("sanitizeSearchInput", () => {
  it("normaliza espacios y conserva palabras permitidas", () => {
    expect(sanitizeSearchInput("  Hollow   Knight")).toEqual({
      text: "Hollow Knight",
      block: null,
    });
    expect(sanitizeSearchInput("Hollow Knight ").text).toBe("Hollow Knight ");
  });

  it("acepta acentos y bloquea símbolos no permitidos", () => {
    expect(sanitizeSearchInput("Café").text).toBe("Café");
    expect(sanitizeSearchInput("hades@2")).toEqual({
      text: "hades2",
      block: "symbols",
    });
  });

  it("avisa al superar palabras, caracteres o dígitos", () => {
    expect(sanitizeSearchInput("uno dos tres cuatro cinco seis siete").block).toBe("words");
    expect(sanitizeSearchInput("a".repeat(41)).block).toBe("characters");
    expect(sanitizeSearchInput("12345")).toEqual({ text: "1234", block: "digits" });
  });

  it("descarta entradas sin ninguna palabra", () => {
    expect(sanitizeSearchInput("---")).toEqual({ text: "", block: "empty" });
  });
});
