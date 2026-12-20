import express from 'express';
import {
  getAllCampaigns,
  getMyCampaigns,
  getCampaignById,
  createCampaign,
  uploadCampaignBill,
} from '../controllers/campaignController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles, verifyCampaignOwnership } from '../middleware/rbacMiddleware.js';
import { upload } from '../config/cloudinary.js';
import {
  validateMongoId,
  validateCampaignQuery,
  validateCampaignPayload,
  validateBillUpload,
} from '../middleware/validationMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', validateCampaignQuery, getAllCampaigns);

// Authenticated owner routes (placed before /:id)
router.get('/my-campaigns', protect, authorizeRoles('pet_owner', 'admin'), getMyCampaigns);

router.get('/:id', validateMongoId('id'), getCampaignById);

router.post(
  '/',
  protect,
  authorizeRoles('pet_owner', 'admin'),
  validateCampaignPayload,
  createCampaign
);

router.post(
  '/:id/upload-bill',
  validateMongoId('id'),
  protect,
  authorizeRoles('pet_owner', 'admin'),
  verifyCampaignOwnership,
  upload.single('vetBill'),
  validateBillUpload,
  uploadCampaignBill
);

export default router;
