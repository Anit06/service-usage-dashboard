import express from 'express';
import usageRouter from './routes/usage.js';

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use('/api', usageRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: 'Unable to load usage data.' });
});

app.listen(port, () => {
  console.log(`Service usage API listening on http://localhost:${port}`);
});
