import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <h4 className="footer__heading">🐾 CoverMyPaw</h4>
          <p className="footer__text">
            Because no pet should wait on a bill. Verified veterinary crowdfunding with transparent
            clinic invoice auditing.
          </p>
        </div>

        <div>
          <h4 className="footer__heading">Platform</h4>
          <ul className="footer__list">
            <li>
              <Link to="/explore" className="footer__link">
                Explore Campaigns
              </Link>
            </li>
            <li>
              <Link to="/create-campaign" className="footer__link">
                Start a Campaign
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="footer__link">
                Pet Owner Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="footer__heading">Trust & Security</h4>
          <p className="footer__text">
            Every active campaign is backed by an administrator-verified veterinary invoice. Card
            payments are processed securely via Stripe.
          </p>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>© {new Date().getFullYear()} CoverMyPaw. All rights reserved.</span>
      </div>
    </footer>
  );
}
