import express from 'express';
import { createPaymentIntent } from '../controllers/donationController.js';
import { validateDonationIntent } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/payment-intent', validateDonationIntent, createPaymentIntent);

export default router;
