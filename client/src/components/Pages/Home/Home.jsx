import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, HeartHandshake, FileCheck2 } from 'lucide-react';
import api from '../../../services/api';
import CampaignCard from '../../CampaignCard/CampaignCard';
import './home.css';

export default function Home() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/campaigns?limit=6&sort=urgency');
        setCampaigns(res.data || res.campaigns || []);
      } catch (err) {
        console.error('Failed to load featured campaigns:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="container">
      <section className="hero-banner">
        <div className="hero-banner__content">
          <span className="hero-banner__kicker">VERIFIED VETERINARY CROWDFUNDING</span>
          <h1 className="hero-banner__title">Help Pets Get Life-Saving Care Without Delay</h1>
          <p className="hero-banner__subtitle">
            Every campaign on CoverMyPaw is backed by an official veterinary clinic invoice reviewed
            by our moderation team before fundraising begins.
          </p>
          <div className="hero-banner__actions">
            <Link to="/explore" className="btn btn--primary">
              Explore Urgent Cases
            </Link>
            <Link to="/create-campaign" className="btn btn--outline hero-banner__secondary-btn">
              Start a Campaign
            </Link>
          </div>
        </div>

        <div className="hero-banner__trust-card">
          <div className="hero-trust-item">
            <FileCheck2 size={22} />
            <div>
              <strong>1. Upload Vet Estimate</strong>
              <p>Pet owners submit an official clinic statement or invoice.</p>
            </div>
          </div>
          <div className="hero-trust-item">
            <ShieldCheck size={22} />
            <div>
              <strong>2. Admin Clinic Check</strong>
              <p>Moderators verify the clinic phone number and billed total.</p>
            </div>
          </div>
          <div className="hero-trust-item">
            <HeartHandshake size={22} />
            <div>
              <strong>3. Direct Community Support</strong>
              <p>Donors fund care securely via Stripe with instant receipts.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="home-feed">
        <div className="home-feed__header">
          <div>
            <h2>Urgent & Verified Campaigns</h2>
            <p className="home-feed__sub">
              Support pets currently awaiting critical veterinary procedures.
            </p>
          </div>
          <Link to="/explore" className="btn btn--outline">
            View All Campaigns
          </Link>
        </div>

        {loading ? (
          <p className="home-feed__status">Loading verified campaigns...</p>
        ) : campaigns.length === 0 ? (
          <p className="home-feed__status">No active campaigns available yet.</p>
        ) : (
          <div className="grid-cards">
            {campaigns.map((campaign) => (
              <CampaignCard key={campaign._id} campaign={campaign} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
