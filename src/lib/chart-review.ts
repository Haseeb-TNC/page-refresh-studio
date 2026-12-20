import { ACCOUNT_TYPES } from "./chart-accounts";

// An account Haseeb cannot work without. A row with a `job` was added by Haseeb to do that job.
export type RequiredJob = "receivables" | "retained" | "suspense";
// One account on the review list. `assigned` marks a code Haseeb gave to an account that had none.
export type ReviewRow = { id: number; code: string; name: string; type: string; category: string; job?: RequiredJob; assigned?: true };

// Sample result of reading an uploaded chart, for the design preview.
export const sampleReviewRows: readonly ReviewRow[] = [
  { id: 1, code: "1000", name: "Assets", type: "Assets", category: "Current Assets" },
  { id: 2, code: "1010", name: "Cash in hand", type: "Assets", category: "Cash & Equivalents" },
  { id: 3, code: "1010", name: "Cash at shop", type: "Assets", category: "Cash & Equivalents" },
  { id: 4, code: "1020", name: "Main bank account", type: "Assets", category: "Bank Accounts", assigned: true },
  { id: 5, code: "1030", name: "", type: "Assets", category: "Current Assets" },
  { id: 6, code: "1130", name: "Accounts Receivable", type: "Assets", category: "Accounts Receivable", job: "receivables" },
  { id: 7, code: "1191", name: "Unsorted Entries Holding Account", type: "Assets", category: "Current Assets", job: "suspense" },
  { id: 8, code: "1200", name: "Inventory", type: "Assets", category: "Inventory" },
  { id: 9, code: "1500", name: "Equipment", type: "Assets", category: "Fixed Assets" },
  { id: 10, code: "2000", name: "Liabilities", type: "Liabilty", category: "" },
  { id: 11, code: "2100", name: "Accounts Payable", type: "Liabilities", category: "Accounts Payable" },
  { id: 12, code: "2200", name: "Bank Loan", type: "Liabilities", category: "Long-Term Liabilities" },
  { id: 13, code: "3100", name: "Owner's Capital", type: "Equity", category: "Capital" },
  { id: 14, code: "3300", name: "Retained Earnings", type: "Equity", category: "Retained Earnings", job: "retained" },
  { id: 15, code: "4000", name: "Sales Revenue", type: "Income", category: "Revenue" },
  { id: 16, code: "4100", name: "Service Income", type: "", category: "" },
  { id: 17, code: "5000", name: "Cost of Goods Sold", type: "Expenses", category: "Cost of Sales" },
  { id: 18, code: "5100", name: "Salaries", type: "Expenses", category: "Operating Expenses" },
  { id: 19, code: "5200", name: "Rent", type: "Expenses", category: "Operating Expenses" },
  { id: 20, code: "5300", name: "Utilities", type: "Expenses", category: "Operating Expenses" },
];

const knownType = (type: string) => (ACCOUNT_TYPES as readonly string[]).includes(type);

// What is still missing on an account before it can be imported: a code, a name, or a type Haseeb knows.
export function reviewReason(row: ReviewRow): "code" | "name" | "type" | null {
  if (row.code.trim() === "") return "code";
  if (row.name.trim() === "") return "name";
  return knownType(row.type) ? null : "type";
}

// Codes used by more than one account. A warning only: it does not block the import.
export function duplicateCodes(rows: readonly ReviewRow[]) {
  const seen = new Set<string>();
  const twice = new Set<string>();
  for (const row of rows) { if (seen.has(row.code)) twice.add(row.code); seen.add(row.code); }
  return twice;
}

// The import can be confirmed only when there are accounts and none of them needs review.
export function canConfirmImport(rows: readonly ReviewRow[]) {
  return rows.length > 0 && rows.every((row) => reviewReason(row) === null);
}
