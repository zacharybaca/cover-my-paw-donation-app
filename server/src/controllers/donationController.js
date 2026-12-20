import Stripe from 'stripe';
import Campaign from '../models/Campaign.js';
import Donation from '../models/Donation.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/donations/payment-intent (Public / Optional Auth)
export const createPaymentIntent = async (req, res, next) => {
  try {
    const {
      campaignId,
      amount,
      donorName = 'Kind Supporter',
      donorEmail = '',
      message = '',
      isAnonymous = false,
    } = req.body;

    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found.',
      });
    }

    if (campaign.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Donations can only be made to active verified campaigns.',
      });
    }

    const amountInCents = Math.round(Number(amount) * 100);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: {
        campaignId: campaign._id.toString(),
        donorName: isAnonymous ? 'Kind Supporter' : donorName,
        amountDollars: String(amount),
      },
    });

    // Record initial 'pending' donation; webhook is the source of truth for 'succeeded'
    await Donation.create({
      campaignId: campaign._id,
      donorId: req.user?._id || null,
      donorName: isAnonymous ? 'Kind Supporter' : donorName,
      donorEmail,
      amount: Number(amount),
      stripePaymentIntentId: paymentIntent.id,
      status: 'pending',
      message,
      isAnonymous,
    });

    return res.status(201).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    next(error);
  }
};
