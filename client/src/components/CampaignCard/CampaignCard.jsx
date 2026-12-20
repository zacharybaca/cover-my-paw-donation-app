import { Link } from 'react-router-dom';
import { ShieldCheck, AlertTriangle } from 'lucide-react';
import ProgressBar from '../ProgressBar/ProgressBar';
import './campaign-card.css';

export default function CampaignCard({ campaign }) {
  const {
    _id,
    title,
    petName,
    petSpecies,
    medicalCondition,
    targetAmount = 0,
    raisedAmount = 0,
    coverImageUrl,
    vetClinic,
    urgencyLevel,
  } = campaign;

  const pct = targetAmount > 0 ? Math.min(100, Math.round((raisedAmount / targetAmount) * 100)) : 0;

  return (
    <article className="card card--interactive campaign-card">
      <div className="campaign-card__media">
        {coverImageUrl ? (
          <img
            src={coverImageUrl}
            alt={`${petName} — ${medicalCondition}`}
            className="campaign-card__img"
          />
        ) : (
          <div className="campaign-card__placeholder">🐾 {petName}</div>
        )}
        <span className="badge badge--species campaign-card__species">{petSpecies}</span>
      </div>

      <div className="campaign-card__body">
        <div className="campaign-card__badges">
          <span className="badge badge--verified">
            <ShieldCheck size={13} />
            Verified Bill: ${Number(targetAmount).toLocaleString()}
          </span>
          {(urgencyLevel === 'critical' || urgencyLevel === 'urgent') && (
            <span className="badge badge--urgency">
              <AlertTriangle size={13} />
              {urgencyLevel === 'critical' ? 'Critical Care' : 'Urgent'}
            </span>
          )}
        </div>

        <h3 className="campaign-card__title">{title}</h3>
        <p className="campaign-card__clinic">{vetClinic?.name || 'Verified Veterinary Clinic'}</p>

        <div className="campaign-card__progress">
          <div className="campaign-card__amounts">
            <strong>${Number(raisedAmount).toLocaleString()}</strong>
            <span>
              of ${Number(targetAmount).toLocaleString()} ({pct}%)
            </span>
          </div>
          <ProgressBar raised={raisedAmount} target={targetAmount} />
        </div>

        <Link to={`/campaigns/${_id}`} className="btn btn--primary btn--block campaign-card__cta">
          Help {petName} 🐾
        </Link>
      </div>
    </article>
  );
}
