import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../services/api';
import { useToast } from '../../../hooks/useToast';
import ReceiptUploader from '../../ReceiptUploader/ReceiptUploader';
import './create-campaign.css';

const STEPS = [
  { num: 1, label: 'Pet Identity' },
  { num: 2, label: 'Diagnosis & Clinic' },
  { num: 3, label: 'Verify Vet Bill' },
];

export default function CreateCampaign() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [billFile, setBillFile] = useState(null);

  const [form, setForm] = useState({
    title: '',
    petName: '',
    petSpecies: 'dog',
    petAge: '',
    coverImageUrl: '',
    medicalCondition: '',
    story: '',
    targetAmount: '',
    urgencyLevel: 'standard',
    clinicName: '',
    clinicPhone: '',
    clinicAddress: '',
    invoiceNumber: '',
  });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleNext = () => {
    if (step === 1 && (!form.title.trim() || !form.petName.trim())) {
      showToast('error', 'Please enter a campaign title and pet name.');
      return;
    }
    if (step === 2) {
      if (form.story.trim().length < 50) {
        showToast('error', 'Your pet’s story must be at least 50 characters.');
        return;
      }
      if (!form.targetAmount || Number(form.targetAmount) < 25) {
        showToast('error', 'Target amount must be at least $25.');
        return;
      }
      if (!form.clinicName.trim() || !form.clinicPhone.trim()) {
        showToast('error', 'Veterinary clinic name and phone number are required.');
        return;
      }
    }
    setStep((s) => Math.min(3, s + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!billFile) {
      showToast('error', 'Please attach an official veterinary bill or estimate.');
      return;
    }

    setSubmitting(true);
    try {
      // Phase 1: Create draft campaign
      const campaignRes = await api.post('/campaigns', {
        title: form.title,
        petName: form.petName,
        petSpecies: form.petSpecies,
        petAge: form.petAge,
        coverImageUrl: form.coverImageUrl,
        medicalCondition: form.medicalCondition,
        story: form.story,
        targetAmount: Number(form.targetAmount),
        urgencyLevel: form.urgencyLevel,
        vetClinic: {
          name: form.clinicName,
          phone: form.clinicPhone,
          address: form.clinicAddress,
        },
      });

      const createdId = campaignRes.data?._id || campaignRes.campaign?._id || campaignRes._id;

      // Phase 2: Stream vet bill via FormData to Multer/Cloudinary
      const formData = new FormData();
      formData.append('vetBill', billFile);
      formData.append('billedAmount', form.targetAmount);
      formData.append('clinicName', form.clinicName);
      formData.append('clinicPhone', form.clinicPhone);
      formData.append('invoiceNumber', form.invoiceNumber);

      await api.post(`/campaigns/${createdId}/upload-bill`, formData);

      showToast('success', 'Campaign submitted for veterinary bill verification!');
      navigate('/dashboard');
    } catch (err) {
      showToast('error', err.message || 'Failed to submit campaign.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container wizard-wrapper">
      <div className="card wizard-card">
        <div className="stepper" aria-label="Campaign creation steps">
          {STEPS.map((item) => {
            const stateClass =
              step > item.num
                ? 'stepper__circle--done'
                : step === item.num
                  ? 'stepper__circle--active'
                  : '';
            return (
              <div key={item.num} className="stepper__item">
                <div className={`stepper__circle ${stateClass}`}>
                  {step > item.num ? '✓' : item.num}
                </div>
                <span className="stepper__label">{item.label}</span>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSubmit}>
          {step === 1 && (
            <section>
              <h2>Step 1: Pet Identity</h2>
              <div className="form-group">
                <label className="form-label" htmlFor="title">
                  Campaign Headline
                </label>
                <input
                  id="title"
                  name="title"
                  className="form-input"
                  maxLength={120}
                  required
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g., Emergency GDV Surgery for Barnaby"
                />
              </div>

              <div className="wizard-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="petName">
                    Pet Name
                  </label>
                  <input
                    id="petName"
                    name="petName"
                    className="form-input"
                    required
                    value={form.petName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="petSpecies">
                    Species
                  </label>
                  <select
                    id="petSpecies"
                    name="petSpecies"
                    className="form-select"
                    value={form.petSpecies}
                    onChange={handleChange}
                  >
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="bird">Bird</option>
                    <option value="rabbit">Rabbit</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="wizard-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="petAge">
                    Age
                  </label>
                  <input
                    id="petAge"
                    name="petAge"
                    className="form-input"
                    value={form.petAge}
                    onChange={handleChange}
                    placeholder="e.g., 4 years"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="coverImageUrl">
                    Pet Photo URL
                  </label>
                  <input
                    id="coverImageUrl"
                    name="coverImageUrl"
                    type="url"
                    className="form-input"
                    value={form.coverImageUrl}
                    onChange={handleChange}
                    placeholder="https://..."
                  />
                </div>
              </div>
            </section>
          )}

          {step === 2 && (
            <section>
              <h2>Step 2: Medical Diagnosis & Clinic</h2>
              <div className="wizard-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="medicalCondition">
                    Diagnosis / Procedure
                  </label>
                  <input
                    id="medicalCondition"
                    name="medicalCondition"
                    className="form-input"
                    required
                    value={form.medicalCondition}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="targetAmount">
                    Target Bill Amount ($ USD)
                  </label>
                  <input
                    id="targetAmount"
                    name="targetAmount"
                    type="number"
                    min="25"
                    className="form-input"
                    required
                    value={form.targetAmount}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="urgencyLevel">
                  Urgency Level
                </label>
                <select
                  id="urgencyLevel"
                  name="urgencyLevel"
                  className="form-select"
                  value={form.urgencyLevel}
                  onChange={handleChange}
                >
                  <option value="standard">Standard Care</option>
                  <option value="urgent">Urgent (This Week)</option>
                  <option value="critical">Critical Care (24–48 Hours)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="story">
                  Pet’s Medical Story (min 50 characters)
                </label>
                <textarea
                  id="story"
                  name="story"
                  className="form-textarea"
                  minLength={50}
                  required
                  value={form.story}
                  onChange={handleChange}
                  placeholder="Explain what happened and what treatment your veterinarian recommended..."
                />
              </div>

              <div className="wizard-row">
                <div className="form-group">
                  <label className="form-label" htmlFor="clinicName">
                    Veterinary Clinic Name
                  </label>
                  <input
                    id="clinicName"
                    name="clinicName"
                    className="form-input"
                    required
                    value={form.clinicName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="clinicPhone">
                    Clinic Phone Number
                  </label>
                  <input
                    id="clinicPhone"
                    name="clinicPhone"
                    className="form-input"
                    required
                    value={form.clinicPhone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </section>
          )}

          {step === 3 && (
            <section>
              <h2>Step 3: Upload Official Veterinary Invoice</h2>
              <p className="wizard-sub">
                Our moderation team verifies the clinic name, phone number, and billed total before
                publishing your campaign.
              </p>

              <div className="form-group">
                <label className="form-label" htmlFor="invoiceNumber">
                  Clinic Invoice / Estimate Number (Optional)
                </label>
                <input
                  id="invoiceNumber"
                  name="invoiceNumber"
                  className="form-input"
                  value={form.invoiceNumber}
                  onChange={handleChange}
                  placeholder="e.g., INV-2026-8841"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Veterinary Statement (PDF, JPG, or PNG)</label>
                <ReceiptUploader onFileSelected={setBillFile} isUploading={submitting} />
              </div>
            </section>
          )}

          <div className="wizard-nav">
            {step > 1 ? (
              <button
                type="button"
                className="btn btn--outline"
                onClick={() => setStep((s) => s - 1)}
                disabled={submitting}
              >
                Previous Step
              </button>
            ) : (
              <span />
            )}

            {step < 3 ? (
              <button type="button" className="btn btn--primary" onClick={handleNext}>
                Next Step
              </button>
            ) : (
              <button type="submit" className="btn btn--primary" disabled={submitting}>
                {submitting ? 'Submitting Campaign...' : 'Submit for Verification'}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
