// The reference marks company name and registration date as required.
export function validCompanyDetails({ name, date }: { name: string; date: string }) {
  return name.trim().length > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date);
}
