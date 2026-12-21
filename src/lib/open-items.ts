// The unpaid invoices, unpaid bills and stock items that make up an opening balance.
export type InvoiceRow = { id: number; name: string; ref: string; date: string; due: string; amount: number };
export type StockRow = { id: number; name: string; quantity: number; cost: number };
export type ItemRow = InvoiceRow | StockRow;
export type ItemKind = "customers" | "suppliers" | "stock";

// Sample opening balances for the design preview, in KWD, as of the trial balance date.
export const OPENING_DATE = "2026-11-30";
export const openingTargets: Record<ItemKind, number> = { customers: 9194.51, suppliers: 8386.76, stock: 320 };

const inv = (id: number, name: string, ref: string, date: string, due: string, amount: number): InvoiceRow => ({ id, name, ref, date, due, amount });

// A messy aged receivables file: one invoice lost its customer, and a subtotal line was read as an invoice.
export const sampleCustomerRows: readonly InvoiceRow[] = [
  inv(1, "", "INV-0026", "2026-11-28", "", 914.55),
  inv(2, "Total Basket Case", "", "", "", 914.55),
  inv(3, "Bayside Club", "INV-0028", "2026-11-28", "2026-12-17", 234),
  inv(4, "City Limousines", "INV-0006", "2026-09-27", "2026-10-07", 250),
  inv(5, "City Limousines", "INV-0012", "2026-10-14", "2026-10-24", 216.5),
  inv(6, "City Limousines", "INV-0017", "2026-10-17", "2026-10-27", 21.7),
  inv(7, "City Limousines", "INV-0024", "2026-11-23", "2026-12-08", 703.63),
  inv(8, "DIISR - Small Business Services", "INV-0016", "2026-10-19", "2026-10-29", 270.63),
  inv(9, "Marine Systems", "INV-0027", "2026-11-28", "2026-12-04", 396),
  inv(10, "Ridgeway University", "INV-0025", "2026-11-07", "2026-11-28", 6187.5),
];

export const sampleSupplierRows: readonly InvoiceRow[] = [
  inv(1, "Bayside Club", "", "2026-11-23", "2026-12-03", 130),
  inv(2, "Bayside Wholesale", "GB1-White", "2026-11-26", "2026-12-07", 840),
  inv(3, "Capital Cab Co", "CS815", "2026-11-29", "2026-12-05", 242),
  inv(4, "Central Copiers", "945-OCon", "2026-10-06", "2026-10-11", 163.56),
  inv(5, "Net Connect", "Rpt", "2026-11-29", "2026-12-09", 54.13),
  inv(6, "PC Complete", "", "2026-11-23", "2026-12-29", 2132.51),
  inv(7, "PowerDirect", "Rpt", "2026-11-28", "2026-12-08", 108.6),
  inv(8, "SMART Agency", "SM0195", "2026-10-08", "2026-10-19", 2000),
  inv(9, "SMART Agency", "SM0210", "2026-11-18", "2026-11-28", 2500),
  inv(10, "Swanston Security", "AP", "2026-11-08", "2026-11-15", 59.54),
  inv(11, "Xero", "AP", "2026-11-25", "2026-11-25", 31.39),
  inv(12, "Young Bros Transport", "", "2026-11-25", "2026-12-08", 125.03),
];

export const sampleStockRows: readonly StockRow[] = [
  { id: 1, name: "A4 Copy Paper (box)", quantity: 20, cost: 2.5 },
  { id: 2, name: "Printer Toner Black", quantity: 6, cost: 18 },
  { id: 3, name: "Thermal Receipt Rolls", quantity: 40, cost: 0.8 },
  { id: 4, name: "Shipping Cartons Medium", quantity: 100, cost: 0.65 },
  { id: 5, name: "Packing Tape", quantity: 26, cost: 2.5 },
];

export const isStock = (row: ItemRow): row is StockRow => "quantity" in row;
// Amounts are kept in fils so that three-decimal KWD amounts add up exactly.
const fils = (amount: number) => Math.round(amount * 1000);
// A stock item is worth its quantity times its unit cost.
export const rowAmount = (row: ItemRow) => isStock(row) ? fils(row.quantity * row.cost) / 1000 : row.amount;

// What stops a row from being saved: it needs a name and an amount above zero.
export function rowIssue(row: ItemRow): "name" | "amount" | null {
  if (row.name.trim() === "") return "name";
  return rowAmount(row) > 0 ? null : "amount";
}
// A warning only: a "Total ..." line with no invoice number is probably a subtotal from the report.
export const looksLikeSubtotal = (row: ItemRow) => !isStock(row) && row.ref.trim() === "" && /^total\b/i.test(row.name.trim());
// A warning only: an invoice without a date ages from the opening date.
export const missingDate = (row: ItemRow) => !isStock(row) && (row.date === "" || row.due === "");

// How the listed rows compare with the opening balance they explain.
export function listStatus(rows: readonly ItemRow[], target: number) {
  const total = rows.reduce((sum, row) => sum + fils(rowAmount(row)), 0);
  const gap = fils(target) - total;
  const state = rows.length === 0 ? "empty" as const : gap === 0 ? "match" as const : gap < 0 ? "over" as const : "under" as const;
  return { total: total / 1000, difference: Math.abs(gap) / 1000, state };
}
// A list can be saved when every row is complete and the rows don't add up to more than the opening balance.
// Listing less is fine: the rest can be added later.
export function canSaveList(rows: readonly ItemRow[], target: number) {
  return rows.every((row) => rowIssue(row) === null) && listStatus(rows, target).state !== "over";
}

export const acceptedStockFile = (name: string) => /\.(csv|tsv|txt|xlsx|xls)$/i.test(name.trim());
export const formatAmount = (amount: number) => amount.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
export const formatDate = (iso: string) => /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso.split("-").reverse().join("/") : "";
export function parseAmount(text: string) {
  const value = Number(text.replace(/,/g, "").trim());
  return text.trim() !== "" && Number.isFinite(value) ? value : 0;
}
