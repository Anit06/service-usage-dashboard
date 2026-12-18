import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const dataPath = fileURLToPath(new URL('../../data/service-usage.json', import.meta.url));

function normalizeRecord(record) {
  return {
    ...record,
    service: typeof record.service === 'string' ? record.service.trim().toLowerCase() : record.service,
  };
}

function removeExactDuplicates(records) {
  const seen = new Set();
  return records.filter((record) => {
    const key = JSON.stringify(Object.entries(record).sort(([left], [right]) => left.localeCompare(right)));
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function cleanRecords(records) {
  return removeExactDuplicates(records).map(normalizeRecord).map((record) => ({
    ...record,
    cost_valid: typeof record.cost_usd === 'number' && record.cost_usd >= 0,
  }));
}

export async function getUsageRecords() {
  const content = await readFile(dataPath, 'utf8');
  const records = JSON.parse(content);
  if (!Array.isArray(records)) {
    throw new Error('Usage data must be a JSON array.');
  }

  return cleanRecords(records);
}

export function summarize(records) {
  const totalRequests = records.reduce((total, record) => total + (Number(record.requests) || 0), 0);
  const totalErrors = records.reduce((total, record) => total + (Number(record.errors) || 0), 0);
  const validLatencies = records
    .map((record) => record.p95_ms)
    .filter((value) => typeof value === 'number' && Number.isFinite(value));
  const validCosts = records
    .filter((record) => record.cost_valid)
    .map((record) => record.cost_usd);

  return {
    recordCount: records.length,
    totalRequests,
    totalErrors,
    errorRate: totalRequests > 0 ? totalErrors / totalRequests : 0,
    averageP95Ms: validLatencies.length
      ? validLatencies.reduce((total, value) => total + value, 0) / validLatencies.length
      : null,
    validCostUsd: validCosts.reduce((total, value) => total + value, 0),
    invalidCostRecordCount: records.filter((record) => !record.cost_valid).length,
  };
}

export function filterUsage(records, { service, startDate, endDate }) {
  const normalizedService = service?.trim().toLowerCase();
  return records.filter((record) => {
    if (normalizedService && record.service !== normalizedService) return false;
    if (startDate && record.date < startDate) return false;
    if (endDate && record.date > endDate) return false;
    return true;
  });
}
