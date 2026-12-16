import React, { useEffect, useState, useCallback, useRef } from 'react';
import './splash-screen.css';

/**
 * SplashScreen Component
 *
 * Renders an animated splash / onboarding screen featuring the CoverMyPaw
 * Cloudinary intro video before transitioning users to the Sign In / Register page.
 *
 * @param {Function} onFinish - Callback triggered once the intro finishes or is skipped.
 * @param {number} duration - Milliseconds before invoking onFinish (default: 10500ms).
 * @param {boolean} showSkip - Whether to display a "Skip Intro" button (default: true).
 */
const SplashScreen = ({ onFinish, duration = 10500, showSkip = true }) => {
  const [fadingOut, setFadingOut] = useState(false);
  const completedRef = useRef(false);

  const triggerFinish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFadingOut(true);

    setTimeout(() => {
      if (onFinish) onFinish();
    }, 500);
  }, [onFinish]);

  useEffect(() => {
    const fadeDelay = Math.max(duration - 500, 1000);

    const fadeTimer = setTimeout(() => {
      if (!completedRef.current) {
        setFadingOut(true);
      }
    }, fadeDelay);

    const finishTimer = setTimeout(() => {
      if (!completedRef.current) {
        completedRef.current = true;
        if (onFinish) onFinish();
      }
    }, duration);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(finishTimer);
    };
  }, [duration, onFinish]);

  const embedUrl =
    'https://player.cloudinary.com/embed/?cloud_name=djud9gkxx&public_id=cover_my_paw_intro_video&autoplay=true&muted=true&controls=false&show_logo=false';

  return (
    <div
      className={`splash-overlay ${fadingOut ? 'splash-fade-out' : ''}`}
      style={{ '--splash-duration': `${duration}ms` }}
    >
      <div className="splash-card">
        <div className="splash-glow-backdrop" />

        {/* Cloudinary Intro Video Container */}
        <div className="splash-video-container">
          <iframe
            src={embedUrl}
            title="CoverMyPaw Intro Video"
            width="640"
            height="360"
            className="splash-video-iframe"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            frameBorder="0"
          />
        </div>

        {/* Brand Typography & Slogan */}
        <div className="splash-text-container">
          <h1 className="splash-title">
            Cover<span>My</span>Paw
          </h1>
          <p className="splash-subtitle">Because no pet should wait on a bill.</p>
        </div>

        {/* Micro Loader Bar */}
        <div className="splash-progress-track" aria-hidden="true">
          <div className="splash-progress-fill" />
        </div>

        {showSkip && (
          <button type="button" className="splash-skip-btn" onClick={triggerFinish}>
            Skip Intro →
          </button>
        )}
      </div>
    </div>
  );
};

export default SplashScreen;
