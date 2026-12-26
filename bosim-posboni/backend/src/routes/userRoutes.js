import { Router } from 'express';
import { linkTelegram, updateThresholds } from '../controllers/userController.js';
import { protect } from '../middlewares/authMiddleware.js';
router.patch('/telegram', linkTelegram);

const router = Router();

// Token talab qilmaydigan routelar (agar controller'da register/login bo'lsa, shu yerga qo'shiladi)
// router.post('/register', registerUser);
// router.post('/login', loginUser);

// Bundan pastdagi barcha routelar faqat token bilan ishlaydi
router.use(protect);
router.patch('/telegram', linkTelegram);
router.patch('/thresholds', updateThresholds);

export default router;