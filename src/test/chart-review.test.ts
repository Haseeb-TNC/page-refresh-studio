import { describe, expect, it } from "vitest";
import { canConfirmImport, duplicateCodes, reviewReason, sampleReviewRows } from "@/lib/chart-review";

describe("chart import review", () => {
  it("sample has 20 accounts, 3 needing review and one duplicated code", () => {
    expect(sampleReviewRows).toHaveLength(20);
    expect(sampleReviewRows.filter((row) => reviewReason(row) !== null).map((row) => row.code)).toEqual(["1030", "2000", "4100"]);
    expect([...duplicateCodes(sampleReviewRows)]).toEqual(["1010"]);
  });
  it("an account needs a name and a type Haseeb knows", () => {
    const row = { id: 1, code: "2000", name: "Liabilities", type: "Liabilities", category: "" };
    expect(reviewReason(row)).toBeNull();
    expect(reviewReason({ ...row, name: " " })).toBe("name");
    expect(reviewReason({ ...row, type: "Liabilty" })).toBe("type");
    expect(reviewReason({ ...row, code: "" })).toBe("code");
  });
  it("cannot confirm while any account needs review, or with no accounts", () => {
    expect(canConfirmImport(sampleReviewRows)).toBe(false);
    expect(canConfirmImport([])).toBe(false);
  });
  it("can confirm once every account is fixed or removed, even with a duplicate code", () => {
    const fixed = sampleReviewRows.filter((row) => reviewReason(row) === null);
    expect(duplicateCodes(fixed).size).toBe(1);
    expect(canConfirmImport(fixed)).toBe(true);
  });
});
