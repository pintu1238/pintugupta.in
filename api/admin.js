import express from 'express';
import 'dotenv/config';
import { createPool } from '../server/db.js';
import { createAdminRouter } from '../server/routes/admin.js';

const app = express();
const pool = createPool();

app.use(express.json({ limit: '512kb' }));
app.use(['/', '/api/admin'], createAdminRouter(pool));

export default app;