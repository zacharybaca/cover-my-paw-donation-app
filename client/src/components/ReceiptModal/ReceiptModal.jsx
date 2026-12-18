import { useState } from 'react';
import { X, ZoomIn, ZoomOut, ExternalLink } from 'lucide-react';
import './receipt-modal.css';

export default function ReceiptModal({ verification, onClose }) {
  const [zoom, setZoom] = useState(1);

  if (!verification) return null;

  const isPdf = verification.fileType === 'pdf';

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-container receipt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header receipt-modal__header">
          <div>
            <h3>Verified Veterinary Invoice</h3>
            <span className="receipt-modal__meta">
              {verification.clinicName} • Billed: $
              {Number(verification.billedAmount).toLocaleString()}
            </span>
          </div>
          <button
            type="button"
            className="receipt-modal__close"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {!isPdf && (
            <div className="receipt-modal__toolbar">
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
              >
                <ZoomOut size={16} /> Zoom Out
              </button>
              <span>{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
              >
                <ZoomIn size={16} /> Zoom In
              </button>
            </div>
          )}

          <div className="receipt-modal__viewer">
            {isPdf ? (
              <iframe
                src={verification.documentUrl}
                title="Verified Veterinary Invoice PDF"
                className="receipt-modal__iframe"
              />
            ) : (
              <img
                src={verification.documentUrl}
                alt="Verified Veterinary Invoice"
                className="receipt-modal__img"
                style={{ transform: `scale(${zoom})` }}
              />
            )}
          </div>

          <div className="receipt-modal__footer">
            <a
              href={verification.documentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--outline"
            >
              <ExternalLink size={16} /> Open Original Document
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
