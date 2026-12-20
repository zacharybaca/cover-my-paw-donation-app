import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { ShieldCheck, Phone, MapPin, FileText, Share2 } from 'lucide-react';
import api from '../../../services/api';
import { useToast } from '../../../hooks/useToast';
import ProgressBar from '../../ProgressBar/ProgressBar';
import DonationModal from '../../DonationModal/DonationModal';
import ReceiptModal from '../../ReceiptModal/ReceiptModal';
import './campaign-detail.css';

export default function CampaignDetail() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [campaign, setCampaign] = useState(null);
  const [verification, setVerification] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDonateModal, setShowDonateModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  const loadCampaign = useCallback(async () => {
    try {
      const res = await api.get(`/campaigns/${id}`);
      setCampaign(res.campaign || res.data || res);
      setVerification(res.verification || null);
      setDonations(res.donations || []);
    } catch (err) {
      showToast('error', 'Failed to load campaign details.');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    loadCampaign();
  }, [loadCampaign]);

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    showToast('success', 'Campaign link copied to clipboard!');
  };

  if (loading)
    return (
      <div className="container" style={{ padding: '3rem 1rem' }}>
        Loading campaign...
      </div>
    );
  if (!campaign)
    return (
      <div className="container" style={{ padding: '3rem 1rem' }}>
        Campaign not found.
      </div>
    );

  const pct =
    campaign.targetAmount > 0
      ? Math.min(100, Math.round((campaign.raisedAmount / campaign.targetAmount) * 100))
      : 0;

  return (
    <div className="container campaign-detail">
      <div className="campaign-detail__main">
        <div className="campaign-detail__hero">
          {campaign.coverImageUrl ? (
            <img
              src={campaign.coverImageUrl}
              alt={campaign.petName}
              className="campaign-detail__img"
            />
          ) : (
            <div className="campaign-detail__placeholder">🐾 {campaign.petName}</div>
          )}
        </div>

        <div className="campaign-detail__header">
          <div className="campaign-detail__badges">
            <span className="badge badge--species">{campaign.petSpecies}</span>
            {campaign.urgencyLevel !== 'standard' && (
              <span className="badge badge--urgency">{campaign.urgencyLevel} Care</span>
            )}
            {verification?.status === 'approved' && (
              <span className="badge badge--verified">
                <ShieldCheck size={14} /> Verified Veterinary Bill
              </span>
            )}
          </div>
          <h1>{campaign.title}</h1>
          <p className="campaign-detail__meta">
            <strong>{campaign.petName}</strong> {campaign.petAge ? `(${campaign.petAge})` : ''} •{' '}
            {campaign.medicalCondition}
          </p>
        </div>

        <div className="clinic-card">
          <div className="clinic-card__info">
            <h3>
              <ShieldCheck size={18} /> Verified Treating Clinic
            </h3>
            <p className="clinic-card__name">{campaign.vetClinic?.name}</p>
            <p className="clinic-card__row">
              <Phone size={14} /> {campaign.vetClinic?.phone}
            </p>
            {campaign.vetClinic?.address && (
              <p className="clinic-card__row">
                <MapPin size={14} /> {campaign.vetClinic.address}
              </p>
            )}
          </div>
          {verification && (
            <button
              type="button"
              className="btn btn--outline"
              onClick={() => setShowReceiptModal(true)}
            >
              <FileText size={16} /> View Verified Bill
            </button>
          )}
        </div>

        <section className="card campaign-detail__story">
          <h2>{campaign.petName}’s Story</h2>
          <p>{campaign.story}</p>
        </section>
      </div>

      <aside className="campaign-detail__sidebar">
        <div className="card sticky-sidebar">
          <div className="sticky-sidebar__metric">
            <span className="sticky-sidebar__raised">
              ${Number(campaign.raisedAmount).toLocaleString()}
            </span>
            <span className="sticky-sidebar__goal">
              raised of ${Number(campaign.targetAmount).toLocaleString()} goal ({pct}%)
            </span>
          </div>

          <ProgressBar raised={campaign.raisedAmount} target={campaign.targetAmount} />

          <div className="sticky-sidebar__actions">
            <button
              type="button"
              className="btn btn--primary btn--block sticky-sidebar__donate"
              onClick={() => setShowDonateModal(true)}
              disabled={campaign.status !== 'active'}
            >
              {campaign.status === 'funded'
                ? 'Goal Reached! 🎉'
                : `Donate to ${campaign.petName} 🐾`}
            </button>
            <button type="button" className="btn btn--outline btn--block" onClick={handleShare}>
              <Share2 size={16} /> Share Campaign
            </button>
          </div>

          <div className="sticky-sidebar__supporters">
            <h4>Recent Supporters ({donations.length})</h4>
            {donations.length === 0 ? (
              <p className="sticky-sidebar__empty">Be the first to support {campaign.petName}.</p>
            ) : (
              <ul className="supporter-list">
                {donations.map((d) => (
                  <li key={d._id} className="supporter-list__item">
                    <div className="supporter-list__top">
                      <strong>{d.isAnonymous ? 'Kind Supporter' : d.donorName}</strong>
                      <span>${Number(d.amount).toLocaleString()}</span>
                    </div>
                    {d.message && <p className="supporter-list__msg">“{d.message}”</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>

      {showDonateModal && (
        <DonationModal
          campaign={campaign}
          onClose={() => setShowDonateModal(false)}
          onSuccess={() => {
            setShowDonateModal(false);
            loadCampaign();
          }}
        />
      )}

      {showReceiptModal && (
        <ReceiptModal verification={verification} onClose={() => setShowReceiptModal(false)} />
      )}
    </div>
  );
}
