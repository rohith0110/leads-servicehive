import type { LeadDTO } from '../services/lead.service.js';

/** Escapes a single CSV field per RFC 4180. */
function escapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/** Serializes leads into a CSV string with a header row. */
export function leadsToCsv(leads: LeadDTO[]): string {
  const headers = ['Name', 'Email', 'Status', 'Source', 'Notes', 'Created At'];
  const rows = leads.map((l) =>
    [
      l.name,
      l.email,
      l.status,
      l.source,
      l.notes,
      new Date(l.createdAt).toISOString(),
    ]
      .map((c) => escapeCell(String(c)))
      .join(','),
  );
  return [headers.join(','), ...rows].join('\r\n');
}
