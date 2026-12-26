import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';

const Login: React.FC = () => {
  const { login } = useAuth();
  const { shop } = useShop();
  const navigate = useNavigate();

  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  // Forgot Password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      toast.error('Please enter your staff username or ID');
      return;
    }
    if (!password) {
      toast.error('Please enter your password');
      return;
    }

    setIsLoading(true);
    try {
      const ok = await login(username, password);
      setIsLoading(false);
      if (ok) {
        toast.success(`Welcome to ${shop.name}! Logged in successfully.`);
        navigate('/');
      } else {
        toast.error('Invalid credentials. Please verify your username and password.');
      }
    } catch (err: unknown) {
      setIsLoading(false);
      const errorMessage = err instanceof Error ? err.message : 'Invalid credentials. Access denied.';
      toast.error(errorMessage);
    }
  };


  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotInput.trim()) {
      toast.error('Please enter your registered mobile number or username');
      return;
    }
    setIsForgotLoading(true);
    setTimeout(() => {
      setIsForgotLoading(false);
      setForgotSubmitted(true);
      toast.success('Password recovery OTP sent to registered mobile!');
    }, 600);
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotSubmitted(false);
    setForgotInput('');
  };

  return (
    <div className="finance-login-wrapper">
      {/* Background Subtle Corporate Financial Mesh */}
      <div className="finance-bg-pattern"></div>

      <div className="finance-login-container">
        {/* Top Emerald Professional Accent Bar */}
        <div className="finance-card-accent-bar"></div>

        {/* Corporate Header */}
        <div className="finance-login-header">
          <div className="finance-logo-box">
            <span className="finance-logo-icon">🌱</span>
          </div>
          <div>
            <h1 className="finance-brand-name">{shop.name}</h1>
            <p className="finance-brand-sub">
              Agricultural Enterprise ERP & Financial Management
            </p>
            <div className="finance-security-tag">
              <span>🔒 Authorized Operator Terminal</span>
              <span>•</span>
              <span>📍 {shop.location || 'Ranna Belagali'}</span>
            </div>
          </div>
        </div>

        {/* Main Login Form */}
        <form onSubmit={handleSubmit} className="finance-login-form">
          {/* Username Field */}
          <div className="finance-field-group">
            <label className="finance-label" htmlFor="fin-username">
              Username
            </label>
            <div className="finance-input-wrap">
              <span className="finance-input-icon">👤</span>
              <input
                id="fin-username"
                type="text"
                className="finance-input"
                placeholder="Enter username (e.g. admin)"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                autoFocus
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="finance-field-group">
            <div className="finance-label-row">
              <label className="finance-label" htmlFor="fin-password">
                Security Password
              </label>
              <button
                type="button"
                className="finance-forgot-link"
                onClick={() => setShowForgotModal(true)}
              >
                Forgot Password?
              </button>
            </div>
            <div className="finance-input-wrap">
              <span className="finance-input-icon">🔒</span>
              <input
                id="fin-password"
                type={showPassword ? 'text' : 'password'}
                className="finance-input"
                placeholder="Enter authorized password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                className="finance-eye-toggle"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>

          {/* Remember Me & SSL Badge */}
          <div className="finance-options-row">
            <label className="finance-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="finance-checkbox"
              />
              <span>Remember this terminal</span>
            </label>
            <span className="finance-terminal-id">
              🛡️ 256-bit SSL / JWT Secured
            </span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="finance-submit-button"
          >
            {isLoading ? (
              <span className="finance-btn-loading">
                <span className="finance-spinner"></span>
                <span>Authenticating JWT Credentials...</span>
              </span>
            ) : (
              <span className="finance-btn-text">
                <span>Secure Sign In</span>
                <span>→</span>
              </span>
            )}
          </button>
        </form>

        {/* Clean Corporate Footer */}
        <div className="finance-card-footer">
          <div className="finance-copyright-text">
            © {new Date().getFullYear()} {shop.name}. All enterprise and financial rights reserved.
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="modal-overlay" onClick={closeForgotModal}>
          <div className="forgot-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="forgot-modal-header">
              <div className="forgot-icon-wrap">🔑</div>
              <div>
                <h3 className="forgot-title">Reset Staff Password</h3>
                <p className="forgot-subtitle">
                  Enter your registered username or mobile number to receive an authorization OTP.
                </p>
              </div>
              <button className="forgot-close-btn" onClick={closeForgotModal}>✕</button>
            </div>

            {!forgotSubmitted ? (
              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="form-group">
                  <label className="finance-label">Staff Username or Registered Mobile</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g. admin or 9876543210"
                    value={forgotInput}
                    onChange={(e) => setForgotInput(e.target.value)}
                    required
                    autoFocus
                  />
                  <span className="text-xs text-slate-500 mt-1 block">
                    Admin emergency contact: {shop.phone}
                  </span>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={closeForgotModal}>
                    Cancel
                  </button>
                  <button type="submit" disabled={isForgotLoading} className="btn btn-primary btn-sm">
                    {isForgotLoading ? 'Generating OTP...' : 'Send Recovery OTP'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="forgot-success-box">
                <div className="success-icon">✅</div>
                <h4>Recovery Code Dispatched</h4>
                <p>
                  A temporary one-time password has been generated for <strong>{forgotInput}</strong>.
                </p>
                <div className="demo-reset-box">
                  <span className="demo-otp-badge">Temporary OTP: <strong>728194</strong></span>
                  <span className="demo-otp-hint">Use this code or contact your administrator.</span>
                </div>
                <button
                  type="button"
                  className="btn btn-primary w-full"
                  onClick={closeForgotModal}
                >
                  Return to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
