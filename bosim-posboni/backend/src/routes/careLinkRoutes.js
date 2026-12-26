
import { Router } from 'express';
import {
  inviteCaregiver,
  acceptInvite,
  listCareLinks,
  viewPatientReadings,
} from '../controllers/careLinkController.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

router.use(protect);
router.get('/', listCareLinks);
router.post('/invite', inviteCaregiver);
router.post('/accept', acceptInvite);
router.get('/patients/:patientId/readings', viewPatientReadings);

export default router;