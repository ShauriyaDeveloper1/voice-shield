import { useState } from 'react';
import {
  Download,
  X,
  Smartphone,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  Sparkles,
  Settings2,
} from 'lucide-react';
import {
  APK_ONLY_FEATURES,
  APK_VERSION,
  APK_PACKAGE_NAME,
  GITHUB_RELEASES_URL,
  GITHUB_ACTIONS_URL,
  CUSTOM_APK_URL_STORAGE_KEY,
  getEffectiveApkUrl,
  isAndroidDevice,
} from '../../config/appConfig';

export function InstallApkBanner({
  visible,
  onDismiss,
  onOpenGuide,
  canInstallPwa,
  onInstallPwa,
  isAuthPage,
}) {
  if (!visible) return null;
  const apkUrl = getEffectiveApkUrl();
  const android = isAndroidDevice();

  return (
    <div
      className={`vs-apk-popup ${isAuthPage ? 'auth-offset' : ''}`}
      role="dialog"
      aria-label="Install VoiceShield APK"
    >
      <img src="/app_logo.png" alt="VoiceShield" className="vs-apk-popup-logo" />

      <div className="vs-apk-popup-body" onClick={onOpenGuide} style={{ cursor: 'pointer' }}>
        <div className="vs-apk-popup-title">
          <span>Install VoiceShield APK</span>
          <span className="vs-pill safe" style={{ fontSize: 9, padding: '1px 6px' }}>
            {APK_VERSION}
          </span>
        </div>
        <div className="vs-apk-popup-sub">
          {android
            ? 'Run the original Android app natively on this phone'
            : 'Get the original Android APK with call overlay & shield'}
        </div>
      </div>

      <a
        href={apkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="vs-apk-popup-cta"
        download="VoiceShield.apk"
        onClick={(e) => {
          // If user prefers modal details on desktop, let download open cleanly too
          e.stopPropagation();
        }}
      >
        <Download size={13} />
        <span>{android ? 'Install' : 'APK'}</span>
      </a>

      {canInstallPwa && (
        <button
          className="vs-icon-btn primary"
          onClick={onInstallPwa}
          title="Install Web App to Home Screen"
          style={{ width: 28, height: 28 }}
        >
          <Sparkles size={14} />
        </button>
      )}

      <button
        className="vs-icon-btn"
        onClick={onDismiss}
        aria-label="Dismiss install banner"
        style={{ width: 26, height: 26 }}
      >
        <X size={15} />
      </button>
    </div>
  );
}

export function InstallApkModal({
  open,
  onClose,
  canInstallPwa,
  onInstallPwa,
}) {
  const [customUrl, setCustomUrl] = useState(() => getEffectiveApkUrl());
  const [showCustom, setShowCustom] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!open) return null;

  const apkUrl = getEffectiveApkUrl();
  const android = isAndroidDevice();

  const handleSaveCustomUrl = () => {
    try {
      if (customUrl.trim()) {
        localStorage.setItem(CUSTOM_APK_URL_STORAGE_KEY, customUrl.trim());
      } else {
        localStorage.removeItem(CUSTOM_APK_URL_STORAGE_KEY);
      }
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="vs-modal-backdrop" onClick={onClose}>
      <div className="vs-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img
              src="/app_logo.png"
              alt="VoiceShield"
              style={{ width: 42, height: 42, borderRadius: 12, border: '1px solid rgba(78,222,163,0.4)' }}
            />
            <div>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--vs-on-surface)', lineHeight: 1.2 }}>
                Install VoiceShield APK
              </h3>
              <p className="vs-mono" style={{ fontSize: 11, color: 'var(--vs-on-surface-variant)' }}>
                {APK_PACKAGE_NAME} • {APK_VERSION}
              </p>
            </div>
          </div>
          <button className="vs-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* APK-only features highlight */}
        <div
          className="vs-card low"
          style={{ padding: 12, marginBottom: 14, display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 700, color: 'var(--vs-secondary)' }}>
            <ShieldCheck size={16} style={{ flexShrink: 0 }} />
            <span>Install the APK on mobile to use these 4 features:</span>
          </div>
          <ul style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12, color: 'var(--vs-on-surface-variant)', lineHeight: 1.45 }}>
            {APK_ONLY_FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--vs-tertiary)', marginTop: 2 }}>
            <Smartphone size={14} style={{ flexShrink: 0 }} />
            <span>Requires Android 8.0+ (API 26+) • {android ? 'Compatible device detected' : 'Transfer or scan on Android'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11.5, color: 'var(--vs-primary)' }}>
            <CheckCircle2 size={14} style={{ flexShrink: 0 }} />
            <span>Real-time AASIST deepfake detection + Blockchain voice ID</span>
          </div>
        </div>

        {/* Primary CTA */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 14 }}>
          <a
            href={apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            download="VoiceShield.apk"
            className="vs-btn vs-btn-secondary"
            style={{ width: '100%', textDecoration: 'none' }}
          >
            <Download size={17} />
            <span>Download Original APK ({APK_VERSION})</span>
          </a>

          {canInstallPwa && (
            <button
              className="vs-btn vs-btn-primary"
              style={{ width: '100%' }}
              onClick={onInstallPwa}
            >
              <Sparkles size={16} />
              <span>Add Web App to Home Screen</span>
            </button>
          )}
        </div>

        {/* Installation steps */}
        <div style={{ marginBottom: 14 }}>
          <div className="vs-section-label" style={{ marginBottom: 8 }}>How to install on Android</div>
          <ol style={{ paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 6, fontSize: 12.5, color: 'var(--vs-on-surface-variant)' }}>
            <li>Tap <strong style={{ color: 'var(--vs-on-surface)' }}>Download Original APK</strong> above to save <code className="vs-mono">VoiceShield.apk</code>.</li>
            <li>Open the downloaded file and allow <strong style={{ color: 'var(--vs-on-surface)' }}>Install unknown apps</strong> for your browser.</li>
            <li>Launch VoiceShield and grant Microphone, Overlay & Call permissions for full protection.</li>
          </ol>
        </div>

        {/* Release links */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
          <a
            href={GITHUB_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="vs-chip"
            style={{ textDecoration: 'none' }}
          >
            <ExternalLink size={12} /> GitHub Releases
          </a>
          <a
            href={GITHUB_ACTIONS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="vs-chip"
            style={{ textDecoration: 'none' }}
          >
            <ExternalLink size={12} /> Build APK (Actions)
          </a>
          <button className="vs-chip" onClick={() => setShowCustom((v) => !v)}>
            <Settings2 size={12} /> Set APK URL
          </button>
        </div>

        {showCustom && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <input
              type="url"
              className="vs-input"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              placeholder="https://github.com/.../VoiceShield.apk"
            />
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button className="vs-btn vs-btn-primary" style={{ padding: '8px 14px', fontSize: 12.5 }} onClick={handleSaveCustomUrl}>
                Save APK URL
              </button>
              {savedNotice && (
                <span style={{ fontSize: 12, color: 'var(--vs-secondary)', fontWeight: 600 }}>Saved!</span>
              )}
            </div>
            <p style={{ fontSize: 11, color: 'var(--vs-outline)' }}>
              Tip: set <code className="vs-mono">VITE_APK_URL</code> in Vercel environment variables for a permanent default URL.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
