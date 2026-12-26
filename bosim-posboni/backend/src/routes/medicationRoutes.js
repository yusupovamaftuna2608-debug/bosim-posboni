import { Router } from 'express';
import {
  listMedications,
  createMedication,
  logMedication,
  deleteMedication,
} from '../controllers/medicationController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', listMedications);
router.post('/', createMedication);
router.post('/:id/log', logMedication);
router.delete('/:id', deleteMedication);

export default router;