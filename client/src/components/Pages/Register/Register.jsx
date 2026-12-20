import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import '../auth-pages.css';

export default function Register() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'pet_owner',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      showToast('success', 'Account created! Welcome to CoverMyPaw.');
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-wrapper">
      <div className="card auth-card">
        <h1>Create Account</h1>
        <p className="auth-card__sub">
          Join CoverMyPaw to launch a verified campaign or support pets in need.
        </p>

        {error && <div className="auth-card__alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="auth-card__row">
            <div className="form-group">
              <label className="form-label" htmlFor="firstName">
                First Name
              </label>
              <input
                id="firstName"
                name="firstName"
                className="form-input"
                required
                value={form.firstName}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="lastName">
                Last Name
              </label>
              <input
                id="lastName"
                name="lastName"
                className="form-input"
                required
                value={form.lastName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regEmail">
              Email Address
            </label>
            <input
              id="regEmail"
              name="email"
              type="email"
              className="form-input"
              required
              value={form.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regPhone">
              Phone Number (for clinic verification)
            </label>
            <input
              id="regPhone"
              name="phone"
              type="tel"
              className="form-input"
              value={form.phone}
              onChange={handleChange}
              placeholder="555-0199"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regRole">
              I am joining as a...
            </label>
            <select
              id="regRole"
              name="role"
              className="form-select"
              value={form.role}
              onChange={handleChange}
            >
              <option value="pet_owner">Pet Owner (Raise funds for a vet bill)</option>
              <option value="donor">Donor / Supporter (Help pets in need)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regPassword">
              Password (min 6 characters)
            </label>
            <input
              id="regPassword"
              name="password"
              type="password"
              minLength={6}
              className="form-input"
              required
              value={form.password}
              onChange={handleChange}
            />
          </div>

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-card__footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
