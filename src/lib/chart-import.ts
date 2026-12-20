// The import step accepts a chart of accounts as a CSV or Excel (.xlsx) file only.
export function acceptedChartFile(name: string) {
  return /\.(csv|xlsx)$/i.test(name.trim());
}
