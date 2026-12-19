import { describe, expect, it } from "vitest";
import { coreAccounts, filterAccounts, industryAccounts } from "@/lib/chart-accounts";

describe("chart of accounts", () => {
  it("has 69 core accounts, 21 of them assets", () => {
    expect(coreAccounts).toHaveLength(69);
    expect(filterAccounts(coreAccounts, "", "Assets")).toHaveLength(21);
  });
  it("has 134 General Business accounts with unique codes, including the core chart", () => {
    expect(industryAccounts).toHaveLength(134);
    expect(new Set(industryAccounts.map((a) => a.code)).size).toBe(134);
  });
  it("searches by name or code", () => {
    expect(filterAccounts(industryAccounts, "petty").map((a) => a.code)).toEqual(["1115"]);
    expect(filterAccounts(industryAccounts, "1120-0").map((a) => a.name)).toEqual(["Bank Account - KWD", "Bank Account - USD"]);
    expect(filterAccounts(coreAccounts, "petty")).toHaveLength(0);
  });
});
