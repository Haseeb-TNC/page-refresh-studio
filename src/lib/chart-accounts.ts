export const ACCOUNT_TYPES = ["Assets", "Liabilities", "Equity", "Income", "Expenses"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];
export type Account = { code: string; name: string; type: AccountType; core: boolean };

type Row = readonly [code: string, name: string];
const block = (type: AccountType, core: boolean, rows: readonly Row[]): Account[] =>
  rows.map(([code, name]) => ({ code, name, type, core }));

// The industry chart (General Business) is the core chart plus extra accounts.
const all: Account[] = [
  ...block("Assets", true, [
    ["1000", "Assets"], ["1100", "Current Assets"], ["1106", "Cash in Transit"], ["1107", "Cheques Receivable"],
    ["1108", "Cheques Returned"], ["1110", "Cash on Hand"], ["1130", "Accounts Receivable"], ["1140", "Prepaid Expenses"],
    ["1150", "Inventory"], ["1160", "Other Receivables"], ["1170", "Employee Advances"], ["1200", "Non-Current Assets"],
    ["1210", "Property, Plant & Equipment"], ["1220", "Furniture & Fixtures"], ["1230", "Computer Equipment"],
    ["1240", "Vehicles"], ["1250", "Leasehold Improvements"], ["1290", "Accumulated Depreciation"],
    ["1300", "Intangible Assets"], ["1310", "Software"], ["1400", "Long-Term Deposits"],
  ]),
  ...block("Assets", false, [
    ["1115", "Petty Cash"], ["1120", "Bank Accounts"], ["1120-01", "Bank Account - KWD"], ["1120-02", "Bank Account - USD"],
    ["1125", "Short-Term Deposits"], ["1131", "Allowance for Doubtful Accounts"], ["1135", "Notes Receivable"],
    ["1141", "Prepaid Rent"], ["1142", "Prepaid Insurance"], ["1151", "Goods in Transit"], ["1155", "Work in Progress"],
    ["1165", "Accrued Income"], ["1175", "Related Party Receivables"], ["1180", "Refundable Deposits"], ["1215", "Land"],
    ["1216", "Buildings"], ["1225", "Machinery & Equipment"], ["1320", "Goodwill"], ["1410", "Long-Term Investments"],
  ]),
  ...block("Liabilities", true, [
    ["2000", "Liabilities"], ["2100", "Current Liabilities"], ["2110", "Accounts Payable"], ["2120", "Accrued Expenses"],
    ["2130", "Salaries Payable"], ["2140", "Cheques Payable"], ["2150", "Customer Advances"], ["2160", "Other Payables"],
    ["2170", "Short-Term Loans"], ["2200", "Non-Current Liabilities"], ["2210", "Long-Term Loans"],
    ["2220", "End of Service Indemnity"], ["2230", "Leave Provision"], ["2240", "Lease Liabilities"],
  ]),
  ...block("Liabilities", false, [
    ["2115", "Notes Payable"], ["2125", "Accrued Utilities"], ["2131", "PIFSS Payable"], ["2135", "Staff Travel Provision"],
    ["2145", "Retentions Payable"], ["2155", "Deferred Revenue"], ["2165", "Related Party Payables"],
    ["2175", "Bank Overdraft"], ["2180", "Zakat Payable"], ["2185", "KFAS Contribution Payable"], ["2190", "NLST Payable"],
    ["2215", "Murabaha Payable"],
  ]),
  ...block("Equity", true, [
    ["3000", "Equity"], ["3100", "Share Capital"], ["3200", "Owner's Current Account"], ["3300", "Retained Earnings"],
    ["3400", "Current Year Earnings"], ["3500", "Statutory Reserve"],
  ]),
  ...block("Equity", false, [
    ["3150", "Additional Paid-in Capital"], ["3250", "Owner's Drawings"], ["3510", "Voluntary Reserve"],
    ["3600", "Opening Balance Equity"],
  ]),
  ...block("Income", true, [
    ["4000", "Income"], ["4100", "Sales Revenue"], ["4110", "Service Revenue"], ["4200", "Sales Returns"],
    ["4210", "Sales Discounts"], ["4300", "Other Income"], ["4310", "Foreign Exchange Gain"],
    ["4320", "Gain on Disposal of Assets"],
  ]),
  ...block("Income", false, [
    ["4120", "Contract Revenue"], ["4130", "Commission Income"], ["4140", "Rental Income"], ["4150", "Delivery Income"],
    ["4330", "Profit on Deposits"], ["4340", "Dividend Income"], ["4350", "Discounts Received"],
    ["4390", "Miscellaneous Income"],
  ]),
  ...block("Expenses", true, [
    ["5000", "Expenses"], ["5100", "Cost of Goods Sold"], ["5200", "Operating Expenses"], ["5210", "Salaries & Wages"],
    ["5220", "Rent Expense"], ["5230", "Utilities"], ["5240", "Telephone & Internet"], ["5250", "Office Supplies"],
    ["5260", "Marketing & Advertising"], ["5270", "Travel & Transport"], ["5280", "Repairs & Maintenance"],
    ["5290", "Insurance"], ["5300", "Professional Fees"], ["5310", "Government Fees & Licences"],
    ["5320", "Bank Charges"], ["5330", "Depreciation Expense"], ["5340", "Amortisation Expense"],
    ["5350", "Bad Debt Expense"], ["5360", "Foreign Exchange Loss"], ["5390", "Miscellaneous Expenses"],
  ]),
  ...block("Expenses", false, [
    ["5110", "Purchases"], ["5120", "Purchase Returns"], ["5130", "Purchase Discounts"], ["5140", "Freight & Customs"],
    ["5150", "Direct Labour"], ["5211", "Staff Allowances"], ["5212", "Overtime"], ["5213", "PIFSS Contribution"],
    ["5214", "End of Service Expense"], ["5215", "Leave Expense"], ["5216", "Staff Medical Insurance"],
    ["5217", "Visa & Residency Fees"], ["5218", "Training & Recruitment"], ["5231", "Fuel"],
    ["5251", "Printing & Stationery"], ["5261", "Entertainment"], ["5271", "Vehicle Expenses"], ["5301", "Audit Fees"],
    ["5302", "Legal Fees"], ["5321", "Finance Costs"], ["5370", "Zakat Expense"], ["5380", "Donations"],
  ]),
];

export const industryAccounts: readonly Account[] = [...all].sort((a, b) => (a.code < b.code ? -1 : a.code > b.code ? 1 : 0));
export const coreAccounts: readonly Account[] = industryAccounts.filter((account) => account.core);

// Search matches the account name or its code; an empty search keeps everything.
export function filterAccounts(accounts: readonly Account[], query: string, type: AccountType | "all" = "all") {
  const q = query.trim().toLowerCase();
  return accounts.filter(
    (account) =>
      (type === "all" || account.type === type) &&
      (q === "" || account.name.toLowerCase().includes(q) || account.code.toLowerCase().includes(q)),
  );
}
