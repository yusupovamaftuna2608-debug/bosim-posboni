import { Router } from 'express';
import {
  addReading,
  listReadings,
  editReading,
  removeReading,
  statsReadings,
} from '../controllers/readingControllers.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/stats', statsReadings);
router.get('/', listReadings);
router.post('/', addReading);
router.patch('/:id', editReading);
router.delete('/:id', removeReading);

export default router;