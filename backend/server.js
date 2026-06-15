import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';

import { connectDB } from './src/config/db.js';
import { errorHandler } from './src/middlewares/errorHandler.js';
import apiRoutes from './src/routes/index.js';
import { validateAuthConfig } from './src/services/authService.js';

dotenv.config();

try {
  validateAuthConfig();
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}

const app = express();

const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const LOCAL_FRONTEND_URLS = ['http://localhost:5173', 'http://127.0.0.1:5173'];
const allowedOrigins = [...new Set([FRONTEND_URL, ...LOCAL_FRONTEND_URLS])];

app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'cafecito-pos-react-api',
  });
});

app.use('/api', apiRoutes);

app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  });
