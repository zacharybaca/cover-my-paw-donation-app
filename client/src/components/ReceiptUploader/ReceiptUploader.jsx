import { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, X } from 'lucide-react';
import './receipt-uploader.css';

const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export default function ReceiptUploader({ onFileSelected, isUploading = false }) {
  const [file, setFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const validateAndSet = (selected) => {
    setError('');
    if (!selected) return;

    if (!ALLOWED_TYPES.includes(selected.type)) {
      setError('Invalid file format. Please upload a PDF, JPG, or PNG invoice.');
      return;
    }

    if (selected.size > MAX_SIZE_BYTES) {
      setError('File exceeds the 5MB maximum size limit.');
      return;
    }

    setFile(selected);
    onFileSelected?.(selected);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    validateAndSet(e.dataTransfer.files?[0] : null);
  };

  const handleClear = () => {
    setFile(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
    onFileSelected?.(null);
  };

  return (
    <div className="receipt-uploader">
      {!file ? (
        <div
          className={`dropzone receipt-uploader__zone ${isDragOver ? 'dropzone--active' : ''}`}
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
        >
          <UploadCloud size={42} className="receipt-uploader__icon" />
          <strong>Drag & drop your official veterinary bill here</strong>
          <span className="receipt-uploader__hint">
            Supports PDF, JPG, or PNG (Max 5MB) • Click to browse
          </span>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            className="receipt-uploader__input"
            onChange={(e) => validateAndSet(e.target.files?[0] : null)}
            disabled={isUploading}
          />
        </div>
      ) : (
        <div className="receipt-uploader__pill">
          <div className="receipt-uploader__file-info">
            <FileText size={20} className="receipt-uploader__file-icon" />
            <div>
              <strong className="receipt-uploader__filename">{file.name}</strong>
              <span className="receipt-uploader__filesize">
                {(file.size / (1024 * 1024)).toFixed(2)} MB
              </span>
            </div>
          </div>
          <div className="receipt-uploader__file-actions">
            <CheckCircle2 size={18} className="receipt-uploader__valid" />
            <button
              type="button"
              className="receipt-uploader__remove"
              onClick={handleClear}
              disabled={isUploading}
              aria-label="Remove selected file"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {error && (
        <p className="form-error receipt-uploader__error">
          <AlertCircle size={14} />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
