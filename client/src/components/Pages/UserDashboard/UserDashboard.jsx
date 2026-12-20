import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ExternalLink, AlertCircle } from 'lucide-react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import ProgressBar from '../../ProgressBar/ProgressBar';
import './user-dashboard.css';

export default function UserDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [onboarding, setOnboarding] = useState(false);

  useEffect(() => {
    const fetchMyCampaigns = async () => {
      try {
        const res = await api.get('/campaigns/my-campaigns');
        setCampaigns(res.data || res.campaigns || []);
      } catch (err) {
        console.error('Dashboard fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyCampaigns();
  }, []);

  const handleConnectPayouts = async () => {
    setOnboarding(true);
    try {
      const res = await api.post('/connect/onboard', { userId: user._id });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      showToast('error', err.message || 'Unable to start Stripe Connect onboarding.');
      setOnboarding(false);
    }
  };

  const getBadgeClass = (status) => {
    if (status === 'active' || status === 'funded') return 'badge--verified';
    if (status === 'pending_review') return 'badge--pending';
    return 'badge--species';
  };

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Welcome, {user?.firstName || 'Supporter'}</h1>
          <p className="dashboard-header__sub">
            Manage your pet fundraising campaigns and Stripe payout status.
          </p>
        </div>
        <Link to="/create-campaign" className="btn btn--primary">
          <Plus size={18} /> New Campaign
        </Link>
      </div>

      {user?.role === 'pet_owner' && (
        <div className="card dashboard-payout-card">
          <div>
            <h3>Stripe Payouts Status</h3>
            <p className="dashboard-payout-card__sub">
              {user.payoutsEnabled
                ? 'Your Express account is verified and ready to receive disbursements.'
                : 'Complete Stripe Connect onboarding so verified funds can be disbursed to your account.'}
            </p>
          </div>
          {user.payoutsEnabled ? (
            <span className="badge badge--verified">Payouts Enabled</span>
          ) : (
            <button
              type="button"
              className="btn btn--secondary"
              onClick={handleConnectPayouts}
              disabled={onboarding}
            >
              {onboarding ? 'Redirecting to Stripe...' : 'Setup Stripe Payouts'}
            </button>
          )}
        </div>
      )}

      <section>
        <h2>My Campaigns</h2>
        {loading ? (
          <p>Loading your campaigns...</p>
        ) : campaigns.length === 0 ? (
          <div className="card dashboard-empty">
            <p>You haven’t created any pet fundraising campaigns yet.</p>
            <Link to="/create-campaign" className="btn btn--primary">
              Start Your First Campaign
            </Link>
          </div>
        ) : (
          <div className="dashboard-list">
            {campaigns.map((c) => (
              <div key={c._id} className="card dashboard-item">
                <div className="dashboard-item__top">
                  <div>
                    <span className={`badge ${getBadgeClass(c.status)}`}>
                      {c.status.replace('_', ' ')}
                    </span>
                    <h3 className="dashboard-item__title">{c.title}</h3>
                    <p className="dashboard-item__meta">
                      {c.petName} • {c.vetClinic?.name}
                    </p>
                  </div>
                  <Link to={`/campaigns/${c._id}`} className="btn btn--outline">
                    <ExternalLink size={16} /> View
                  </Link>
                </div>

                <ProgressBar raised={c.raisedAmount} target={c.targetAmount} />
                <div className="dashboard-item__funds">
                  <strong>${Number(c.raisedAmount).toLocaleString()}</strong> raised of $
                  {Number(c.targetAmount).toLocaleString()}
                </div>

                {c.status === 'draft' && c.adminNotes && (
                  <div className="dashboard-item__notes">
                    <AlertCircle size={16} />
                    <span>
                      <strong>Moderator Notes:</strong> {c.adminNotes}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
