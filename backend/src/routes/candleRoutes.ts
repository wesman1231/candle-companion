import { Router } from 'express';
import { searchCandles, getCandleById, getCandleFilters } from '../controllers/candlesController';

const router = Router();

router.get('/', searchCandles);
router.get('/filters', getCandleFilters);
router.get('/:id', getCandleById);


export default router;