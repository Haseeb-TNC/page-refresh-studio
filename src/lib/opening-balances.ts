// A trial balance line from the old system. `match` is the Haseeb account it posts to, or null while none is chosen.
export type BalanceRow = { code: string; name: string; debit: number; credit: number; match: string | null };

// Sample upload for the design preview, in KWD. The first ten lines come from the reference screenshots.
export const sampleBalanceRows: readonly BalanceRow[] = [
  { code: "1110", name: "Cash on Hand", debit: 2500, credit: 0, match: "1110 Cash on Hand" },
  { code: "1115", name: "Petty Cash", debit: 150, credit: 0, match: "1115 Petty Cash" },
  { code: "1140", name: "Prepaid Expenses", debit: 600, credit: 0, match: null },
  { code: "2120", name: "Accrued Expenses", debit: 0, credit: 320, match: null },
  { code: "2210", name: "Long-Term Loans", debit: 0, credit: 2000, match: null },
  { code: "3100", name: "Owner's Capital", debit: 0, credit: 3000, match: "3100 Owner's Capital" },
  { code: "3300", name: "Retained Earnings", debit: 0, credit: 1100, match: "3300 Retained Earnings" },
  { code: "4100", name: "Sales Revenue", debit: 0, credit: 11000, match: null },
  { code: "5110", name: "Cost of Goods Sold", debit: 4200, credit: 0, match: "5110 Cost of Goods Sold" },
  { code: "5210", name: "Salaries & Wages", debit: 6000, credit: 0, match: "5210 Salaries & Wages" },
  { code: "5220", name: "Rent Expense", debit: 2400, credit: 0, match: "5220 Rent Expense" },
  { code: "5230", name: "Utilities", debit: 570, credit: 0, match: "5230 Utilities" },
  { code: "5330", name: "Depreciation Expense", debit: 1000, credit: 0, match: "5330 Depreciation Expense" },
];

// Totals are kept in fils so that three-decimal KWD amounts add up exactly.
export function balanceTotals(rows: readonly BalanceRow[]) {
  const sum = (pick: (row: BalanceRow) => number) => rows.reduce((total, row) => total + Math.round(pick(row) * 1000), 0) / 1000;
  return { debit: sum((row) => row.debit), credit: sum((row) => row.credit) };
}

// Opening balances can be posted only when there is a file, every line has an account,
// the trial balance has a date, and debits equal credits.
export function postBlockers(rows: readonly BalanceRow[], date: string) {
  const totals = balanceTotals(rows);
  const unmatched = rows.filter((row) => row.match === null).length;
  const missingDate = !/^\d{4}-\d{2}-\d{2}$/.test(date);
  const unbalanced = totals.debit !== totals.credit;
  return { unmatched, missingDate, unbalanced, ready: rows.length > 0 && unmatched === 0 && !missingDate && !unbalanced };
}

export function formatBalance(amount: number) {
  return amount === 0 ? "—" : amount.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}
