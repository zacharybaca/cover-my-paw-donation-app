import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock } from 'lucide-react';
import api from '../../../services/api';
import '../connect-pages.css';

export default function ConnectReturn() {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    const verifyStatus = async () => {
      try {
        const res = await api.get('/connect/status');
        setStatus(res.charges_enabled || res.payoutsEnabled ? 'complete' : 'pending');
      } catch {
        setStatus('pending');
      }
    };
    verifyStatus();
  }, []);

  return (
    <div className="container connect-wrapper">
      <div className="card connect-card connect-card--return">
        {status === 'complete' ? (
          <>
            <CheckCircle2 size={44} className="connect-card__icon--success" />
            <h1>Stripe Payouts Connected!</h1>
            <p>
              Your Express account verification is complete and ready to receive campaign
              disbursements.
            </p>
          </>
        ) : (
          <>
            <Clock size={44} className="connect-card__icon--warn" />
            <h1>Verification In Progress</h1>
            <p>
              Stripe is reviewing your submitted details. Your dashboard will update automatically
              once verified.
            </p>
          </>
        )}
        <Link to="/dashboard" className="btn btn--primary btn--block">
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
