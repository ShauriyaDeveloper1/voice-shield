import { UserCircle2, Download } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const ROUTE_LABELS = {
  '/favorites': 'Favorites',
  '/recents': 'Recents',
  '/contacts': 'Contacts',
  '/keypad': 'Keypad',
  '/shield': 'Shield Hub',
  '/settings': 'Settings',
  '/speaker-protection': 'Speaker Mode',
};

export default function AndroidTopBar({
  backendOnline,
  onOpenInstallModal,
}) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const currentLabel = ROUTE_LABELS[pathname] || 'VoiceShield';

  return (
    <header className="vs-topbar">
      <div className="vs-topbar-pill">
        <img
          src="/app_logo.png"
          alt="VoiceShield Logo"
          className="vs-topbar-logo"
          onClick={() => navigate('/recents')}
          style={{ cursor: 'pointer' }}
        />

        <div className="vs-topbar-info" onClick={() => navigate('/shield')} style={{ cursor: 'pointer' }}>
          <div className="vs-topbar-title">
            {pathname === '/keypad' ? 'Dialpad' : 'VoiceShield'}
          </div>
          <div className="vs-topbar-sub">
            <span
              className={`vs-status-dot ${
                backendOnline === true ? 'online' : backendOnline === false ? 'offline' : 'checking'
              }`}
            />
            <span style={{ color: 'var(--vs-secondary)', fontWeight: 600 }}>AI Shield Active</span>
            <span style={{ color: 'var(--vs-on-surface-variant)', opacity: 0.65 }}>
              • {currentLabel}
            </span>
          </div>
        </div>

        <div className="vs-topbar-actions">
          <button
            className="vs-icon-btn accent"
            onClick={onOpenInstallModal}
            title="Install VoiceShield APK"
            aria-label="Install VoiceShield APK"
          >
            <Download size={17} />
          </button>

          <button
            className="vs-icon-btn"
            onClick={() => navigate('/settings')}
            title="Account & Settings"
            aria-label="Settings"
          >
            <UserCircle2 size={24} />
          </button>
        </div>
      </div>
    </header>
  );
}
