import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanRecords, filterUsage, getUsageRecords, summarize } from './usageService.js';

test('removes exact duplicates regardless of property order but retains distinct values', () => {
  const records = cleanRecords([
    { date: '2026-10-01', service: ' Search ', requests: 10, errors: 1, p95_ms: 20, cost_usd: 2 },
    { cost_usd: 2, p95_ms: 20, errors: 1, requests: 10, service: ' Search ', date: '2026-10-01' },
    { date: '2026-10-01', service: 'SEARCH', requests: 11, errors: 1, p95_ms: 21, cost_usd: 3 },
  ]);

  assert.equal(records.length, 2);
  assert.equal(records[0].service, 'search');
  assert.equal(records[1].requests, 11);
});

test('cleans the local dataset without changing source cost values', async () => {
  const records = await getUsageRecords();

  assert.equal(records.length, 240);
  assert.equal(new Set(records.map((record) => record.service)).size, 8);
  assert.equal(records.filter((record) => record.p95_ms == null).length, 2);

  const duplicateDate = records.filter((record) =>
    record.date === '2026-10-12' && record.service === 'payments-api');
  assert.equal(duplicateDate.length, 1);

  const casingVariants = records.filter((record) =>
    record.date === '2026-10-19' && record.service === 'payments-api');
  assert.equal(casingVariants.length, 2);

  const invalidCosts = records.filter((record) => !record.cost_valid);
  assert.equal(invalidCosts.length, 1);
  assert.equal(invalidCosts[0].cost_usd, -130.28);
});

test('calculates request, error, latency, and valid cost summaries', () => {
  const records = [
    { requests: 100, errors: 5, p95_ms: 100, cost_usd: 10, cost_valid: true },
    { requests: 300, errors: 15, p95_ms: null, cost_usd: -3, cost_valid: false },
  ];

  assert.deepEqual(summarize(records), {
    recordCount: 2,
    totalRequests: 400,
    totalErrors: 20,
    errorRate: 0.05,
    averageP95Ms: 100,
    validCostUsd: 10,
    invalidCostRecordCount: 1,
  });
});

test('returns null average latency when no valid p95 values exist', () => {
  assert.equal(summarize([{ requests: 0, errors: 0, p95_ms: null, cost_usd: 0, cost_valid: true }]).averageP95Ms, null);
});

test('filters by normalized service name and inclusive date range', () => {
  const records = [
    { date: '2026-10-01', service: 'payments-api' },
    { date: '2026-10-02', service: 'payments-api' },
    { date: '2026-10-02', service: 'search' },
  ];

  assert.deepEqual(filterUsage(records, {
    service: ' Payments-API ',
    startDate: '2026-10-02',
    endDate: '2026-10-02',
  }), [records[1]]);
});
