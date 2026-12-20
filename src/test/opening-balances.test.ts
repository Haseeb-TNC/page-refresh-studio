import { describe, expect, it } from "vitest";
import { balanceTotals, formatBalance, postBlockers, sampleBalanceRows } from "@/lib/opening-balances";

const matched = sampleBalanceRows.map((row) => ({ ...row, match: row.match ?? "1000 Assets" }));

describe("opening balances", () => {
  it("sample trial balance has 13 accounts, 4 unmatched, and balances at 17,420.000", () => {
    expect(sampleBalanceRows).toHaveLength(13);
    expect(postBlockers(sampleBalanceRows, "").unmatched).toBe(4);
    expect(balanceTotals(sampleBalanceRows)).toEqual({ debit: 17420, credit: 17420 });
    expect(formatBalance(17420)).toBe("17,420.000");
  });
  it("cannot be posted while rows need review", () => {
    expect(postBlockers(sampleBalanceRows, "2026-12-31").ready).toBe(false);
  });
  it("cannot be posted without a trial balance date", () => {
    expect(postBlockers(matched, "").ready).toBe(false);
  });
  it("cannot be posted when debits and credits differ, or with no file", () => {
    expect(postBlockers(matched.slice(1), "2026-12-31").ready).toBe(false);
    expect(postBlockers([], "2026-12-31").ready).toBe(false);
  });
  it("can be posted once every row is matched, dated and balanced", () => {
    expect(postBlockers(matched, "2026-12-31").ready).toBe(true);
  });
});
