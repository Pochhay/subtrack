interface CsvRow {
  name: string;
  cost: string;
  currency: string;
  billingCycle: string;
  nextRenewal: string;
  category: string;
  isActive: boolean;
  notes: string;
}

export function subscriptionsToCsv(rows: CsvRow[]): string {
  const header = [
    "Name",
    "Cost",
    "Currency",
    "Billing Cycle",
    "Next Renewal",
    "Category",
    "Active",
    "Notes",
  ];
  const lines = rows.map((r) =>
    [
      r.name,
      r.cost,
      r.currency,
      r.billingCycle,
      r.nextRenewal,
      r.category,
      r.isActive ? "yes" : "no",
      r.notes,
    ]
      .map(escapeCsv)
      .join(","),
  );
  return [header.join(","), ...lines].join("\r\n") + "\r\n";
}

function escapeCsv(value: string): string {
  const safe = neutralizeFormula(value);
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Spreadsheet apps execute cells starting with = + - @ (and tab/CR variants).
 * Prefix a single quote so the value renders as literal text instead.
 */
function neutralizeFormula(value: string): string {
  return /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
}
