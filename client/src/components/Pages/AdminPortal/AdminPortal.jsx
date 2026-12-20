import { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, Phone } from 'lucide-react';
import api from '../../../services/api';
import { useToast } from '../../../hooks/useToast';
import './admin-portal.css';

export default function AdminPortal() {
  const { showToast } = useToast();
  const [queue, setQueue] = useState([]);
  const [selected, setSelected] = useState(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/pending');
      const items = res.data || res.queue || [];
      setQueue(items);
      setSelected(items || null);
    } catch (err) {
      showToast('error', 'Failed to load pending verification queue.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const handleDecision = async (status) => {
    if (!selected) return;
    if (status === 'rejected' && !adminNotes.trim()) {
      showToast('error', 'Please enter rejection notes explaining what the pet owner must fix.');
      return;
    }

    setProcessing(true);
    try {
      const campaignId = selected.campaignId?._id || selected.campaign?._id || selected._id;
      await api.patch(`/admin/verify/${campaignId}`, { status, adminNotes });
      showToast(
        'success',
        `Campaign ${status === 'approved' ? 'approved and published!' : 'returned to draft.'}`
      );
      setAdminNotes('');
      await loadQueue();
    } catch (err) {
      showToast('error', err.message || 'Verification update failed.');
    } finally {
      setProcessing(false);
    }
  };

  const campaign = selected?.campaignId || selected?.campaign || selected;
  const verification = selected?.verification || selected;

  return (
    <div className="admin-portal">
      <aside className="admin-portal__queue">
        <div className="admin-portal__queue-header">
          <h2>Verification Queue ({queue.length})</h2>
        </div>

        {loading ? (
          <p className="admin-portal__empty">Loading pending reviews...</p>
        ) : queue.length === 0 ? (
          <p className="admin-portal__empty">All submitted veterinary bills have been reviewed.</p>
        ) : (
          <div className="admin-portal__list">
            {queue.map((item) => {
              const c = item.campaignId || item.campaign || item;
              const isActive = (selected?._id || selected?.campaignId?._id) === item._id;
              return (
                <button
                  key={item._id}
                  type="button"
                  className={`queue-card ${isActive ? 'queue-card--active' : ''}`}
                  onClick={() => {
                    setSelected(item);
                    setAdminNotes('');
                  }}
                >
                  <div className="queue-card__top">
                    <strong>
                      {c.petName} — {c.title}
                    </strong>
                    <span className="badge badge--pending">Pending</span>
                  </div>
                  <p className="queue-card__clinic">{c.vetClinic?.name}</p>
                  <p className="queue-card__amount">
                    Goal: ${Number(c.targetAmount || 0).toLocaleString()}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </aside>

      <section className="admin-portal__workbench">
        {!selected ? (
          <div className="admin-portal__placeholder">
            Select a pending campaign from the queue to inspect its veterinary bill.
          </div>
        ) : (
          <div className="admin-portal__panel">
            <div className="admin-portal__meta">
              <div>
                <h2>{campaign.title}</h2>
                <p>
                  Clinic: <strong>{verification.clinicName || campaign.vetClinic?.name}</strong> •{' '}
                  <Phone size={13} style={{ display: 'inline' }} />{' '}
                  {verification.clinicPhone || campaign.vetClinic?.phone} • Billed:{' '}
                  <strong>
                    ${Number(verification.billedAmount || campaign.targetAmount).toLocaleString()}
                  </strong>
                </p>
              </div>
            </div>

            <div className="admin-portal__viewer">
              {verification.fileType === 'pdf' ? (
                <iframe
                  src={verification.documentUrl}
                  title="Pending Vet Bill"
                  className="admin-portal__iframe"
                />
              ) : (
                <img
                  src={verification.documentUrl}
                  alt="Pending Vet Bill"
                  className="admin-portal__img"
                />
              )}
            </div>

            <div className="admin-portal__audit">
              <div className="form-group">
                <label className="form-label" htmlFor="adminNotes">
                  Moderator Audit Notes (Required for rejection)
                </label>
                <textarea
                  id="adminNotes"
                  className="form-textarea admin-portal__notes"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Record clinic verification call notes or explain why the invoice was rejected..."
                />
              </div>

              <div className="admin-portal__actions">
                <button
                  type="button"
                  className="btn btn--success"
                  onClick={() => handleDecision('approved')}
                  disabled={processing}
                >
                  <CheckCircle size={18} /> Approve & Publish Campaign
                </button>
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => handleDecision('rejected')}
                  disabled={processing}
                >
                  <XCircle size={18} /> Reject / Request Re-upload
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
