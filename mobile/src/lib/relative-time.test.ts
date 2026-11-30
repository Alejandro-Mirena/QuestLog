import { describe, expect, it } from "vitest";

import { DAY, formatRelativeTime, HOUR, WEEK } from "./relative-time";

describe("formatRelativeTime", () => {
  it("muestra Ahora para una nota recién creada", () => {
    expect(formatRelativeTime(0)).toBe("Ahora");
  });

  it("formatea minutos y horas", () => {
    expect(formatRelativeTime(15)).toBe("Hace 15 min");
    expect(formatRelativeTime(3 * HOUR)).toBe("Hace 3 h");
  });

  it("usa Ayer para un día", () => {
    expect(formatRelativeTime(DAY)).toBe("Ayer");
  });

  it("formatea días y semanas", () => {
    expect(formatRelativeTime(3 * DAY)).toBe("Hace 3 días");
    expect(formatRelativeTime(WEEK)).toBe("Hace 1 semana");
    expect(formatRelativeTime(3 * WEEK)).toBe("Hace 3 semanas");
  });
});
