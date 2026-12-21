import express from 'express';
import candleRoutes from './routes/candleRoutes';
import cors from 'cors';

const app = express();
const PORT = 3000;

const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  optionsSuccessStatus: 200
};

app.use(express.json());
app.use(cors(corsOptions));
app.use('/api/candles', candleRoutes);
app.get('/', (req, res) => {
  res.send('server is running.');
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
