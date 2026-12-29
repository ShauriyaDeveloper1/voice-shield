import { useState, useEffect, useCallback } from 'react';
import { Route, Routes, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Download, Smartphone, Sparkles, ShieldCheck } from 'lucide-react';
import { checkHealth } from './services/api';
import { CallProvider, useCall } from './context/CallContext';
import { AndroidStoreProvider } from './context/AndroidStoreContext';
import IncomingCallModal from './components/IncomingCallModal';
import VerifySuccess from './pages/VerifySuccess';
import AndroidTopBar from './android/components/AndroidTopBar';
import AndroidBottomNav from './android/components/AndroidBottomNav';
import { InstallApkBanner, InstallApkModal } from './android/components/InstallApkPopup';
import OtpAuthScreen from './android/screens/OtpAuthScreen';
import FavoritesScreen from './android/screens/FavoritesScreen';
import RecentsScreen from './android/screens/RecentsScreen';
import ContactsScreen from './android/screens/ContactsScreen';
import KeypadScreen from './android/screens/KeypadScreen';
import ShieldHubScreen from './android/screens/ShieldHubScreen';
import ActiveCallScreen from './android/screens/ActiveCallScreen';
import SpeakerProtectionScreen from './android/screens/SpeakerProtectionScreen';
import SettingsScreen from './android/screens/SettingsScreen';
import { APK_ONLY_FEATURES, APK_VERSION, getEffectiveApkUrl, isStandalonePwa } from './config/appConfig';

const SHELL_ROUTES = ['/favorites', '/recents', '/contacts', '/shield'];
const DISMISS_KEY = 'vs_apk_banner_dismissed';

function VoiceShieldAppContent({
  user,
  onLoginSuccess,
  onUpdateUser,
  onLogout,
  backendOnline,
  showApkBanner,
  onDismissBanner,
  onOpenInstallModal,
  canInstallPwa,
  onInstallPwa,
  toast,
  showToast,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { initiateCall, startDemoCall, callState } = useCall();

  // Auto-navigate to ActiveCallScreen whenever an incoming call is accepted
  useEffect(() => {
    if (
      (callState === 'connected' || callState === 'dialing' || callState === 'offline') &&
      location.pathname !== '/active-call' &&
      user
    ) {
      navigate('/active-call');
    }
  }, [callState, location.pathname, navigate, user]);

  // Intercept Supabase email verification redirects
  useEffect(() => {
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    if (
      hash.includes('access_token=') ||
      hash.includes('type=signup') ||
      hash.includes('type=magiclink') ||
      search.includes('token_hash=') ||
      search.includes('code=')
    ) {
      if (location.pathname !== '/verify-success') {
        navigate(`/verify-success${search}${hash}`, { replace: true });
      }
    }
  }, [location, navigate]);

  const handleStartCall = useCallback(
    (phone, name) => {
      try {
        if (initiateCall) {
          initiateCall(phone, name || phone);
        } else if (startDemoCall) {
          startDemoCall(phone, name || phone);
        }
      } catch {
        startDemoCall?.(phone, name || phone);
      }
      navigate('/active-call');
    },
    [initiateCall, startDemoCall, navigate]
  );

  const isAuthPage = location.pathname === '/auth' || location.pathname === '/login' || location.pathname === '/register';
  const showShell = Boolean(user) && SHELL_ROUTES.includes(location.pathname);

  if (!user && !isAuthPage && location.pathname !== '/verify-success') {
    return <Navigate to="/auth" replace />;
  }

  if (user && (isAuthPage || location.pathname === '/')) {
    return <Navigate to="/recents" replace />;
  }

  const apkUrl = getEffectiveApkUrl();

  return (
    <div className="vs-viewport has-side-panel">
      {/* Persistent global remote audio element for WebRTC */}
      <audio id="voiceshield-remote-audio" autoPlay playsInline style={{ display: 'none' }} />

      {/* Global Incoming Call Popup */}
      <IncomingCallModal />

      {/* Floating Install APK Popup Label */}
      <InstallApkBanner
        visible={showApkBanner}
        onDismiss={onDismissBanner}
        onOpenGuide={onOpenInstallModal}
        canInstallPwa={canInstallPwa}
        onInstallPwa={onInstallPwa}
        isAuthPage={isAuthPage || !showShell}
      />

      {/* Desktop Companion Panel (shows neatly alongside the Android app on wide screens) */}
      <aside className="vs-desktop-hint">
        <div className="vs-desktop-hint-badge">
          <ShieldCheck size={13} /> Original Android Experience
        </div>
        <h1>VoiceShield AI Call Defense</h1>
        <p>
          Running the exact VoiceShield Android app interface directly in your browser with live AI deepfake diagnostics, WebRTC calling, and blockchain voice identity.
        </p>

        <div className="vs-desktop-actions">
          <a
            href={apkUrl}
            target="_blank"
            rel="noopener noreferrer"
            download="VoiceShield.apk"
            className="vs-btn vs-btn-secondary"
            style={{ width: '100%', textDecoration: 'none' }}
          >
            <Download size={17} /> Install Original APK ({APK_VERSION})
          </a>
          {canInstallPwa && (
            <button
              className="vs-btn vs-btn-outline"
              style={{ width: '100%' }}
              onClick={onInstallPwa}
            >
              <Sparkles size={16} /> Add Web App to Desktop
            </button>
          )}
        </div>

        <div className="vs-desktop-apk-features">
          <div className="vs-desktop-apk-features-title">
            <Smartphone size={14} /> Why install the mobile APK?
          </div>
          <p className="vs-desktop-apk-features-sub">
            The browser version runs in-app calls & AI detection, while installing the Android APK on your mobile is required for:
          </p>
          <ul>
            {APK_ONLY_FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>

        <div className="vs-desktop-meta">
          <div className="vs-desktop-meta-card">
            <div className="vs-desktop-meta-label">Backend</div>
            <div className="vs-desktop-meta-value" style={{ color: backendOnline ? 'var(--vs-secondary)' : 'var(--vs-tertiary)' }}>
              {backendOnline === true ? 'Online • Render' : backendOnline === false ? 'Offline / Sleep' : 'Checking...'}
            </div>
          </div>
          <div className="vs-desktop-meta-card">
            <div className="vs-desktop-meta-label">Detection</div>
            <div className="vs-desktop-meta-value" style={{ color: 'var(--vs-primary)' }}>
              AASIST + DSP
            </div>
          </div>
        </div>
      </aside>

      {/* Main Android App Phone Frame (Full-screen edge-to-edge on mobile) */}
      <div className="vs-phone-frame">
        {showShell && (
          <AndroidTopBar
            backendOnline={backendOnline}
            onOpenInstallModal={onOpenInstallModal}
          />
        )}

        <Routes>
          <Route path="/" element={<Navigate to={user ? '/recents' : '/auth'} replace />} />
          <Route path="/auth" element={<OtpAuthScreen onAuthSuccess={onLoginSuccess} />} />
          <Route path="/login" element={<Navigate to="/auth" replace />} />
          <Route path="/register" element={<Navigate to="/auth" replace />} />
          <Route path="/verify-success" element={<VerifySuccess onLoginSuccess={onLoginSuccess} />} />
          <Route path="/favorites" element={<FavoritesScreen onStartCall={handleStartCall} />} />
          <Route path="/recents" element={<RecentsScreen onStartCall={handleStartCall} />} />
          <Route path="/contacts" element={<ContactsScreen onStartCall={handleStartCall} onToast={showToast} />} />
          <Route path="/keypad" element={<KeypadScreen onStartCall={handleStartCall} />} />
          <Route path="/shield" element={<ShieldHubScreen />} />
          <Route path="/active-call" element={<ActiveCallScreen currentUser={user} onToast={showToast} />} />
          <Route
            path="/speaker-protection"
            element={<SpeakerProtectionScreen onOpenInstallModal={onOpenInstallModal} />}
          />
          <Route
            path="/settings"
            element={
              <SettingsScreen
                currentUser={user}
                onUpdateUser={onUpdateUser}
                onLogout={onLogout}
                onOpenInstallModal={onOpenInstallModal}
                canInstallPwa={canInstallPwa}
                onInstallPwa={onInstallPwa}
                onToast={showToast}
              />
            }
          />
          <Route path="*" element={<Navigate to={user ? '/recents' : '/auth'} replace />} />
        </Routes>

        {showShell && <AndroidBottomNav />}
      </div>

      {/* Snackbar Toast */}
      {toast && <div className="vs-toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('voiceshield_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [backendOnline, setBackendOnline] = useState(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showApkBanner, setShowApkBanner] = useState(() => {
    if (isStandalonePwa()) return false;
    try {
      return sessionStorage.getItem(DISMISS_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [toast, setToast] = useState('');

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 2600);
  }, []);

  // Listen for browser PWA install prompt
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  // Poll live backend health status
  useEffect(() => {
    let active = true;
    const poll = async () => {
      const online = await checkHealth();
      if (active) setBackendOnline(online);
    };
    poll();
    const id = setInterval(poll, 12000);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      showToast('VoiceShield added to your device!');
      setShowApkBanner(false);
    }
    setDeferredPrompt(null);
  };

  const handleDismissBanner = () => {
    setShowApkBanner(false);
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleLoginSuccess = (userData) => {
    try { localStorage.setItem('voiceshield_user', JSON.stringify(userData)); } catch { /* ignore */ }
    setUser(userData);
  };

  const handleUpdateUser = (userData) => {
    try { localStorage.setItem('voiceshield_user', JSON.stringify(userData)); } catch { /* ignore */ }
    setUser(userData);
  };

  const handleLogout = () => {
    try { localStorage.removeItem('voiceshield_user'); } catch { /* ignore */ }
    setUser(null);
  };

  return (
    <AndroidStoreProvider currentUser={user}>
      <CallProvider
        currentUser={user}
        onAddAlert={(alert) => showToast(alert?.message || 'High risk voice anomaly detected!')}
      >
        <VoiceShieldAppContent
          user={user}
          onLoginSuccess={handleLoginSuccess}
          onUpdateUser={handleUpdateUser}
          onLogout={handleLogout}
          backendOnline={backendOnline}
          showApkBanner={showApkBanner}
          onDismissBanner={handleDismissBanner}
          onOpenInstallModal={() => setShowInstallModal(true)}
          canInstallPwa={Boolean(deferredPrompt)}
          onInstallPwa={handleInstallPwa}
          toast={toast}
          showToast={showToast}
        />

        <InstallApkModal
          open={showInstallModal}
          onClose={() => setShowInstallModal(false)}
          canInstallPwa={Boolean(deferredPrompt)}
          onInstallPwa={handleInstallPwa}
        />
      </CallProvider>
    </AndroidStoreProvider>
  );
}
