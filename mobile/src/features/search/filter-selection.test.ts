import { describe, expect, it } from "vitest";

import { toggleSelection } from "./filter-selection";

describe("toggleSelection", () => {
  it("añade un valor nuevo si queda sitio", () => {
    expect(toggleSelection(["RPG"], "Acción", 2)).toEqual(["RPG", "Acción"]);
  });

  it("quita un valor ya seleccionado", () => {
    expect(toggleSelection(["RPG", "Acción"], "RPG", 2)).toEqual(["Acción"]);
  });

  it("reemplaza el primero al superar el máximo", () => {
    expect(toggleSelection(["RPG", "Acción"], "Indie", 2)).toEqual(["Acción", "Indie"]);
  });

  it("no muta el array original", () => {
    const current = ["RPG"];

    toggleSelection(current, "Acción", 2);

    expect(current).toEqual(["RPG"]);
  });
});
