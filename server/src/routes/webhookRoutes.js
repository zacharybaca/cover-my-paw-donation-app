import express from 'express';
import Stripe from 'stripe';
import Campaign from '../models/Campaign.js';
import Donation from '../models/Donation.js';
import ProcessedEvent from '../models/ProcessedEvent.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// POST /api/webhooks/stripe (Mounted BEFORE express.json() in app.js)
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error(`❌ Webhook Signature Verification Failed: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    // Idempotency check: skip duplicate Stripe deliveries
    const existingEvent = await ProcessedEvent.findOne({ eventId: event.id });
    if (existingEvent) {
      return res.status(200).json({ received: true });
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object;
        const campaignId = paymentIntent.metadata?.campaignId;
        const amountDollars = paymentIntent.amount_received / 100;

        await Donation.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntent.id },
          { status: 'succeeded' }
        );

        if (campaignId && amountDollars > 0) {
          const updatedCampaign = await Campaign.findByIdAndUpdate(
            campaignId,
            { $inc: { raisedAmount: amountDollars } },
            { new: true }
          );

          // Transition to 'funded' if goal is reached
          if (
            updatedCampaign &&
            updatedCampaign.status === 'active' &&
            updatedCampaign.raisedAmount >= updatedCampaign.targetAmount
          ) {
            updatedCampaign.status = 'funded';
            await updatedCampaign.save();
          }
        }
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object;
        await Donation.findOneAndUpdate(
          { stripePaymentIntentId: paymentIntent.id },
          { status: 'failed' }
        );
        break;
      }

      default:
        break;
    }

    // Record event ID to guarantee idempotency on retries
    await ProcessedEvent.create({
      eventId: event.id,
      eventType: event.type,
    });

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error(`❌ Webhook processing error (${event.id}):`, err);
    return res.status(500).json({ error: 'Webhook handler failed.' });
  }
});

export default router;
