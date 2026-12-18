import { Router } from 'express';
import { filterUsage, getUsageRecords, summarize } from '../services/usageService.js';

const router = Router();

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

router.get('/usage', async (req, res, next) => {
  try {
    const { service, startDate, endDate } = req.query;

    for (const [name, value] of Object.entries({ startDate, endDate })) {
      if (value !== undefined && (typeof value !== 'string' || !isValidDate(value))) {
        return res.status(400).json({ error: `${name} must be a valid date in YYYY-MM-DD format.` });
      }
    }

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({ error: 'startDate must be earlier than or equal to endDate.' });
    }
    if (service !== undefined && typeof service !== 'string') {
      return res.status(400).json({ error: 'service must be a single service name.' });
    }

    const allRecords = await getUsageRecords();
    const records = filterUsage(allRecords, { service, startDate, endDate });

    return res.json({
      filters: { service: service?.trim().toLowerCase() || null, startDate: startDate || null, endDate: endDate || null },
      summary: summarize(records),
      records,
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
