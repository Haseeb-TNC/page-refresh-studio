import { describe, expect, it } from "vitest";
import { acceptedStockFile, canSaveList, formatAmount, formatDate, listStatus, looksLikeSubtotal, openingTargets, parseAmount, rowAmount, rowIssue, sampleCustomerRows, sampleStockRows, sampleSupplierRows } from "@/lib/open-items";

describe("customers, suppliers and stock behind the opening balances", () => {
  it("the customer file adds up to 10,109.060, which is 914.550 more than the 9,194.510 opening balance", () => {
    const status = listStatus(sampleCustomerRows, openingTargets.customers);
    expect(formatAmount(status.total)).toBe("10,109.060");
    expect(formatAmount(status.difference)).toBe("914.550");
    expect(status.state).toBe("over");
    expect(canSaveList(sampleCustomerRows, openingTargets.customers)).toBe(false);
  });
  it("matches and can be saved once the subtotal row is removed and the nameless invoice has a customer", () => {
    expect(sampleCustomerRows.filter(looksLikeSubtotal).map((row) => row.name)).toEqual(["Total Basket Case"]);
    const cleaned = sampleCustomerRows.filter((row) => !looksLikeSubtotal(row));
    expect(listStatus(cleaned, openingTargets.customers).state).toBe("match");
    expect(canSaveList(cleaned, openingTargets.customers)).toBe(false);
    expect(canSaveList(cleaned.map((row) => ({ ...row, name: row.name || "Basket Case" })), openingTargets.customers)).toBe(true);
  });
  it("the 12 supplier bills match the 8,386.760 opening balance", () => {
    expect(sampleSupplierRows).toHaveLength(12);
    expect(listStatus(sampleSupplierRows, openingTargets.suppliers)).toEqual({ total: 8386.76, difference: 0, state: "match" });
  });
  it("listing less than the opening balance can be saved, and the rest added later", () => {
    const part = sampleSupplierRows.slice(0, 3);
    expect(listStatus(part, openingTargets.suppliers).state).toBe("under");
    expect(canSaveList(part, openingTargets.suppliers)).toBe(true);
    expect(listStatus([], openingTargets.suppliers).state).toBe("empty");
  });
  it("a row needs a name and an amount above zero", () => {
    const row = { id: 1, name: "Xero", ref: "", date: "", due: "", amount: 31.39 };
    expect(rowIssue(row)).toBeNull();
    expect(rowIssue({ ...row, name: " " })).toBe("name");
    expect(rowIssue({ ...row, amount: 0 })).toBe("amount");
    expect(rowIssue({ id: 1, name: "Tape", quantity: 0, cost: 2.5 })).toBe("amount");
  });
  it("stock is worth quantity times unit cost and the sample adds up to 320.000", () => {
    expect(rowAmount({ id: 1, name: "Cartons", quantity: 100, cost: 0.65 })).toBe(65);
    expect(listStatus(sampleStockRows, openingTargets.stock)).toEqual({ total: 320, difference: 0, state: "match" });
  });
  it("reads amounts and dates, and accepts stock spreadsheets as CSV, TSV, TXT, XLSX or XLS", () => {
    expect(parseAmount("6,187.5")).toBe(6187.5);
    expect(parseAmount("abc")).toBe(0);
    expect(formatDate("2026-11-30")).toBe("30/11/2026");
    expect(["a.csv", "a.tsv", "a.txt", "a.XLSX", "a.xls"].every(acceptedStockFile)).toBe(true);
    expect(acceptedStockFile("a.pdf")).toBe(false);
  });
});
