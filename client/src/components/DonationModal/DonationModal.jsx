import { useState } from 'react';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { Lock, X } from 'lucide-react';
import { getStripe } from '../../services/stripe';
import api from '../../services/api';
import { useToast } from '../../hooks/useToast';
import './donation-modal.css';

const TIER_AMOUNTS = [2, 9, 10];

function CheckoutForm({ campaign, amount, onSuccess }) {
  const stripe = useStripe();
  const elements = useElements();
  const { showToast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setErrorMsg('');

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/campaigns/${campaign._id}?donation=success`,
      },
      redirect: 'if_required',
    });

    if (error) {
      setErrorMsg(error.message || 'Payment could not be completed.');
      showToast('error', error.message || 'Payment failed.');
      setIsProcessing(false);
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      showToast(
        'success',
        `Thank you! Your $${amount} donation for ${campaign.petName} succeeded.`
      );
      setIsProcessing(false);
      onSuccess?.();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="donation-modal__stripe-form">
      <div className="donation-modal__element-box">
        <PaymentElement />
      </div>
      {errorMsg && <p className="form-error">{errorMsg}</p>}
      <button
        type="submit"
        className="btn btn--primary btn--block donation-modal__submit"
        disabled={!stripe || isProcessing}
      >
        {isProcessing
          ? 'Processing Donation...'
          : `Donate $${Number(amount).toFixed(2)} to ${campaign.petName} 🐾`}
      </button>
      <p className="donation-modal__security">
        <Lock size={13} /> 256-bit SSL Encrypted • PCI-DSS Compliant via Stripe
      </p>
    </form>
  );
}

export default function DonationModal({ campaign, onClose, onSuccess }) {
  const [amount, setAmount] = useState(25);
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [clientSecret, setClientSecret] = useState('');
  const [loadingIntent, setLoadingIntent] = useState(false);
  const { showToast } = useToast();

  const handleContinueToPayment = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) < 1) {
      showToast('error', 'Minimum donation amount is $1.00.');
      return;
    }

    setLoadingIntent(true);
    try {
      const res = await api.post('/donations/payment-intent', {
        campaignId: campaign._id,
        amount: Number(amount),
        donorName: isAnonymous ? 'Kind Supporter' : donorName || 'Kind Supporter',
        donorEmail,
        message,
        isAnonymous,
      });
      setClientSecret(res.clientSecret);
    } catch (err) {
      showToast('error', err.message || 'Could not initialize payment.');
    } finally {
      setLoadingIntent(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header donation-modal__header">
          <div>
            <h3>Support {campaign.petName}’s Care</h3>
            <p className="donation-modal__header-sub">
              100% of your donation offsets verified veterinary clinic bills.
            </p>
          </div>
          <button
            type="button"
            className="donation-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {!clientSecret ? (
            <form onSubmit={handleContinueToPayment}>
              <div className="form-group">
                <label className="form-label">Select Donation Amount</label>
                <div className="donation-modal__tiers">
                  {TIER_AMOUNTS.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      className={`donation-modal__tier-btn ${Number(amount) === tier ? 'donation-modal__tier-btn--active' : ''}`}
                      onClick={() => setAmount(tier)}
                    >
                      ${tier}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="1"
                  step="1"
                  className="form-input"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Custom amount ($)"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="donorName">
                  Your Name (Optional)
                </label>
                <input
                  id="donorName"
                  type="text"
                  className="form-input"
                  value={donorName}
                  onChange={(e) => setDonorName(e.target.value)}
                  disabled={isAnonymous}
                  placeholder="Kind Supporter"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="donorEmail">
                  Receipt Email (Optional)
                </label>
                <input
                  id="donorEmail"
                  type="email"
                  className="form-input"
                  value={donorEmail}
                  onChange={(e) => setDonorEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="donorMessage">
                  Encouraging Note
                </label>
                <textarea
                  id="donorMessage"
                  className="form-textarea donation-modal__note"
                  maxLength={280}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Send a supportive note for ${campaign.petName}...`}
                />
              </div>

              <label className="donation-modal__checkbox">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                />
                <span>Make my donation anonymous on the public supporter list</span>
              </label>

              <button
                type="submit"
                className="btn btn--primary btn--block"
                disabled={loadingIntent}
              >
                {loadingIntent
                  ? 'Preparing Secure Checkout...'
                  : `Continue with $${Number(amount || 0).toFixed(2)}`}
              </button>
            </form>
          ) : (
            <Elements stripe={getStripe()} options={{ clientSecret }}>
              <CheckoutForm campaign={campaign} amount={amount} onSuccess={onSuccess} />
            </Elements>
          )}
        </div>
      </div>
    </div>
  );
}
