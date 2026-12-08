import React, { useState, useEffect } from 'react';
import { IoClose, IoCheckmarkCircle, IoSync } from 'react-icons/io5';
import { FaYoutube, FaEnvelope, FaUser, FaKey, FaSignOutAlt, FaArrowLeft } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useApp } from '../context/AppContext';

function AuthModal() {
  const {
    isAuthModalOpen,
    setIsAuthModalOpen,
    currentUser,
    otpLoginUser,
    logoutUser,
    syncStatus
  } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpMeta, setOtpMeta] = useState(null); // { token, expiresAt, mail_sent, demo_code, local_code }
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthModalOpen) {
      setError('');
      setOtpCode('');
      setOtpStep(false);
      setOtpMeta(null);
      if (currentUser?.isLoggedIn) {
        setName(currentUser.name || '');
        setEmail(currentUser.email || '');
      }
    }
  }, [isAuthModalOpen, currentUser?.isLoggedIn]);

  if (!isAuthModalOpen) return null;

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || cleanName.length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoadingOtp(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail })
      });

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        // Local Vite dev fallback when Vercel /api serverless route is not running
        const localCode = String(Math.floor(1000 + Math.random() * 9000));
        setOtpMeta({
          token: 'local-dev',
          expiresAt: Date.now() + 10 * 60 * 1000,
          mail_sent: false,
          demo_code: localCode,
          isLocalFallback: true
        });
        setOtpStep(true);
        toast.info(`4-digit code generated: ${localCode}`, { toastId: 'otp_sent' });
        return;
      }

      const data = await res.json();
      if (!data.ok) {
        setError(data.error || 'Could not send verification code.');
      } else {
        setOtpMeta({
          token: data.token,
          expiresAt: data.expiresAt,
          mail_sent: Boolean(data.mail_sent),
          demo_code: data.demo_code || null,
          isLocalFallback: false
        });
        setOtpStep(true);
        if (data.mail_sent) {
          toast.success(`4-digit OTP sent to ${cleanEmail}!`, { toastId: 'otp_sent' });
        } else {
          toast.info(`Verification code ready: ${data.demo_code}`, { toastId: 'otp_sent' });
        }
      }
    } catch {
      const localCode = String(Math.floor(1000 + Math.random() * 9000));
      setOtpMeta({
        token: 'local-dev',
        expiresAt: Date.now() + 10 * 60 * 1000,
        mail_sent: false,
        demo_code: localCode,
        isLocalFallback: true
      });
      setOtpStep(true);
      toast.info(`4-digit code generated: ${localCode}`, { toastId: 'otp_sent' });
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const cleanCode = otpCode.trim();
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!/^\d{4}$/.test(cleanCode)) {
      setError('Please enter the 4-digit verification code.');
      return;
    }

    setLoadingOtp(true);
    try {
      if (otpMeta?.isLocalFallback) {
        if (Date.now() > Number(otpMeta.expiresAt)) {
          setError('Code expired. Please request a new code.');
          return;
        }
        if (cleanCode !== String(otpMeta.demo_code)) {
          setError('Invalid 4-digit code. Please check and try again.');
          return;
        }
        await otpLoginUser({ name: cleanName, email: cleanEmail });
        return;
      }

      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          code: cleanCode,
          token: otpMeta?.token,
          expiresAt: otpMeta?.expiresAt
        })
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.error || 'Invalid verification code.');
      } else {
        await otpLoginUser({ name: cleanName, email: cleanEmail });
      }
    } catch {
      setError('Verification failed. Please try again.');
    } finally {
      setLoadingOtp(false);
    }
  };

  return (
    <div className="auth-modal-overlay" onClick={() => setIsAuthModalOpen(false)}>
      <div className="auth-modal-card phew-otp-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="auth-close-btn"
          onClick={() => setIsAuthModalOpen(false)}
          aria-label="Close modal"
        >
          <IoClose size={22} />
        </button>

        {/* Brand Header */}
        <div className="auth-header">
          <div className="auth-logo-badge">
            <FaYoutube size={30} color="#dc2626" />
            <span>PheW TuBe</span>
          </div>
          <h2>{currentUser?.isLoggedIn ? 'Your Account & Sync' : 'Quick OTP Sign In'}</h2>
          <p className="auth-subtitle">
            {currentUser?.isLoggedIn
              ? 'Your feed, likes, history & notes sync automatically across devices'
              : 'Enter your name & email to sign in with a 4-digit code'}
          </p>
        </div>

        {/* Signed-in Session View */}
        {currentUser?.isLoggedIn && !otpStep ? (
          <div className="otp-signedin-box">
            <div className="otp-profile-row">
              <div className="otp-avatar-circle">
                {(currentUser.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="otp-profile-meta">
                <strong>{currentUser.name}</strong>
                <span>{currentUser.email}</span>
              </div>
            </div>

            <div className="otp-sync-pill">
              <IoSync size={16} />
              <span>
                {syncStatus === 'syncing'
                  ? 'Syncing across devices...'
                  : 'Cross-Device Sync Active'}
              </span>
              <IoCheckmarkCircle size={16} color="#22c55e" />
            </div>

            <button
              type="button"
              className="auth-submit-btn red"
              onClick={() => {
                logoutUser();
                setIsAuthModalOpen(false);
              }}
            >
              <FaSignOutAlt /> Sign Out
            </button>
          </div>
        ) : !otpStep ? (
          /* Step 1: Name & Email Form */
          <form onSubmit={handleSendOtp} className="otp-form">
            <div className="otp-input-group">
              <label htmlFor="otp-name">Full Name</label>
              <div className="otp-input-wrap">
                <FaUser className="otp-field-icon" />
                <input
                  id="otp-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoFocus
                  required
                />
              </div>
            </div>

            <div className="otp-input-group">
              <label htmlFor="otp-email">Email Address</label>
              <div className="otp-input-wrap">
                <FaEnvelope className="otp-field-icon" />
                <input
                  id="otp-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {error && <div className="otp-error-banner">{error}</div>}

            <button type="submit" className="auth-submit-btn red" disabled={loadingOtp}>
              {loadingOtp ? 'Sending 4-Digit Code...' : 'Send 4-Digit Code'}
            </button>
          </form>
        ) : (
          /* Step 2: 4-Digit OTP Verification */
          <form onSubmit={handleVerifyOtp} className="otp-form">
            <div className="otp-info-banner">
              <span>
                {otpMeta?.mail_sent
                  ? `We sent a 4-digit code to ${email.trim().toLowerCase()}`
                  : `Verification code for ${email.trim().toLowerCase()}`}
              </span>
              {otpMeta?.demo_code && (
                <div className="otp-demo-pill">
                  Your 4-digit code: <strong>{otpMeta.demo_code}</strong>
                </div>
              )}
            </div>

            <div className="otp-input-group">
              <label htmlFor="otp-code">Enter 4-Digit Code</label>
              <div className="otp-input-wrap">
                <FaKey className="otp-field-icon" />
                <input
                  id="otp-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="••••"
                  className="otp-code-input"
                  autoFocus
                  required
                />
              </div>
            </div>

            {error && <div className="otp-error-banner">{error}</div>}

            <button type="submit" className="auth-submit-btn red" disabled={loadingOtp}>
              {loadingOtp ? 'Verifying & Syncing...' : 'Verify & Sign In'}
            </button>

            <div className="otp-secondary-actions">
              <button
                type="button"
                className="otp-link-btn"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode('');
                  setError('');
                }}
              >
                <FaArrowLeft size={11} /> Change Email
              </button>
              <button
                type="button"
                className="otp-link-btn"
                onClick={handleSendOtp}
                disabled={loadingOtp}
              >
                Resend Code
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
