import { describe, expect, it } from "vitest";
import { acceptedChartFile } from "@/lib/chart-import";

describe("chart of accounts import", () => {
  it("accepts CSV and XLSX files", () => {
    expect(acceptedChartFile("accounts.csv")).toBe(true);
    expect(acceptedChartFile("Chart 2026.XLSX")).toBe(true);
  });
  it("rejects other file types", () => {
    expect(acceptedChartFile("accounts.pdf")).toBe(false);
    expect(acceptedChartFile("accounts.xls")).toBe(false);
    expect(acceptedChartFile("csv")).toBe(false);
  });
});
