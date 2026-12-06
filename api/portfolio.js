import express from 'express';
import 'dotenv/config';
import { createPool } from '../server/db.js';
import { createPortfolioRouter } from '../server/routes/portfolio.js';

const app = express();
const pool = createPool();

app.use(express.json({ limit: '512kb' }));
app.use(['/', '/api/portfolio'], createPortfolioRouter(pool));

export default app;