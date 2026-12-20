import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import '../connect-pages.css';

export default function ConnectReauth() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleRefreshLink = async () => {
    setLoading(true);
    try {
      const res = await api.post('/connect/onboard', { userId: user?._id });
      if (res.url) window.location.href = res.url;
    } catch (err) {
      showToast('error', err.message || 'Unable to generate a new Stripe onboarding link.');
      setLoading(false);
    }
  };

  return (
    <div className="container connect-wrapper">
      <div className="card connect-card connect-card--reauth">
        <AlertTriangle size={44} className="connect-card__icon--warn" />
        <h1>Onboarding Link Expired</h1>
        <p>
          Stripe account links are single-use and expire after a short window. Request a fresh link
          to finish setup.
        </p>
        <button
          type="button"
          className="btn btn--primary btn--block"
          onClick={handleRefreshLink}
          disabled={loading}
        >
          {loading ? 'Generating New Link...' : 'Continue Stripe Onboarding'}
        </button>
      </div>
    </div>
  );
}
