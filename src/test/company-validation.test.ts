import { describe, expect, it } from "vitest";
import { validCompanyDetails } from "@/lib/company-validation";

describe("company details", () => {
  it("requires a nonblank company name", () => {
    expect(validCompanyDetails({ name: "   ", date: "2026-12-19" })).toBe(false);
    expect(validCompanyDetails({ name: "Example company", date: "2026-12-19" })).toBe(true);
  });
  it("requires a registration date", () => {
    expect(validCompanyDetails({ name: "Example company", date: "" })).toBe(false);
    expect(validCompanyDetails({ name: "Example company", date: "2026-12-19" })).toBe(true);
  });
});
