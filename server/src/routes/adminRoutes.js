import express from 'express';
import { getPendingVerifications, reviewCampaignBill } from '../controllers/adminController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/rbacMiddleware.js';
import { validateMongoId, validateVerificationReview } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/pending', getPendingVerifications);
router.patch(
  '/verify/:campaignId',
  validateMongoId('campaignId'),
  validateVerificationReview,
  reviewCampaignBill
);

export default router;
