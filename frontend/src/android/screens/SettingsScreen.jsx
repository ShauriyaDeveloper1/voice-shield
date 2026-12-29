import { useState } from 'react';
import {
  ArrowLeft,
  User,
  RefreshCw,
  ShieldCheck,
  Shield,
  Volume2,
  Bell,
  Fingerprint,
  Palette,
  Info,
  Code2,
  LogOut,
  ChevronRight,
  Download,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAndroidStore } from '../../context/AndroidStoreContext';
import { API_BASE, pingBackendWithLatency, getVoiceIdentityStatus, revokeVoiceIdentity } from '../../services/api';
import { APK_VERSION } from '../../config/appConfig';

export default function SettingsScreen({
  currentUser,
  onUpdateUser,
  onLogout,
  onOpenInstallModal,
  canInstallPwa,
  onInstallPwa,
  onToast,
}) {
  const navigate = useNavigate();
  const {
    themeMode,
    setThemeMode,
    voiceIdentity,
    setVoiceIdentity,
    prefs,
    updatePref,
    importDeviceContacts,
  } = useAndroidStore();

  const [dialog, setDialog] = useState(null); // 'profile' | 'security' | 'ai' | 'notif' | 'theme' | 'voice' | 'about' | 'backend'
  const [editName, setEditName] = useState(currentUser?.name || '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone || '');
  const [pingResult, setPingResult] = useState(null);
  const [pinging, setPinging] = useState(false);

  const themeLabel =
    themeMode === 'DARK'
      ? 'Dark Mode (Active)'
      : themeMode === 'LIGHT'
      ? 'Light Mode (Active)'
      : 'System Default (Active)';

  const handleSync = async () => {
    const { count } = await importDeviceContacts();
    onToast?.(count > 0 ? `Synchronized ${count} contacts` : 'All contacts are already up to date');
  };

  const handlePing = async () => {
    setPinging(true);
    const res = await pingBackendWithLatency();
    setPingResult(
      res.online
        ? `Online • Latency: ${res.latencyMs}ms (HTTP 200)`
        : `Server unreachable or sleeping (${res.error || 'Failed'})`
    );
    setPinging(false);
  };

  const handleCheckVoiceStatus = async () => {
    setDialog('voice');
    if (currentUser?.id) {
      try {
        const res = await getVoiceIdentityStatus(currentUser.id);
        if (res?.registered) {
          setVoiceIdentity({
            enrolled: true,
            voiceHash: res.voiceHash,
            txHash: res.transactionHash,
            version: res.version || 1,
            network: res.blockchainNetwork || 'evm',
          });
        }
      } catch {
        // retain local status
      }
    }
  };

  const handleRevokeVoice = async () => {
    if (currentUser?.id) {
      try { await revokeVoiceIdentity(currentUser.id); } catch { /* ignore */ }
    }
    setVoiceIdentity({ enrolled: false, voiceHash: null, txHash: null });
    onToast?.('Voice identity revoked');
    setDialog(null);
  };

  return (
    <div className="vs-screen-scroll no-nav">
      <div style={{ padding: '12px 16px 36px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <button className="vs-icon-btn" onClick={() => navigate('/recents')}>
            <ArrowLeft size={21} />
          </button>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Settings</h2>
        </div>

        {/* APK & Web Experience Section */}
        <div className="vs-section-label" style={{ padding: '6px 4px 2px' }}>ORIGINAL APK</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<Download size={19} style={{ color: 'var(--vs-secondary)' }} />}
            title="Install VoiceShield APK"
            subtitle={`Download original Android APK (${APK_VERSION})`}
            onClick={onOpenInstallModal}
          />
          {canInstallPwa && (
            <>
              <div className="vs-divider" />
              <SettingsRow
                icon={<Sparkles size={19} style={{ color: 'var(--vs-secondary)' }} />}
                title="Add Web App to Home Screen"
                subtitle="Install standalone VoiceShield PWA"
                onClick={onInstallPwa}
              />
            </>
          )}
        </div>

        {/* Account Section */}
        <div className="vs-section-label" style={{ padding: '10px 4px 2px' }}>ACCOUNT</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<User size={19} />}
            title="Profile"
            subtitle={`${currentUser?.name || 'User'} • ${currentUser?.phone || '+91 98765 43210'}`}
            onClick={() => {
              setEditName(currentUser?.name || '');
              setEditPhone(currentUser?.phone || '');
              setDialog('profile');
            }}
          />
          <div className="vs-divider" />
          <SettingsRow
            icon={<RefreshCw size={19} />}
            title="Google Account & Contacts"
            subtitle={currentUser?.email ? `Linked: ${currentUser.email} • Sync Contacts` : 'Sync contacts'}
            onClick={handleSync}
          />
          <div className="vs-divider" />
          <SettingsRow
            icon={<ShieldCheck size={19} />}
            title="Security"
            subtitle={`2FA ${prefs.twoFactorAuth ? 'Enabled' : 'Disabled'} • Biometrics`}
            onClick={() => setDialog('security')}
          />
        </div>

        {/* Protection Section */}
        <div className="vs-section-label" style={{ padding: '10px 4px 2px' }}>PROTECTION</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<Shield size={19} />}
            title="AI Detection"
            subtitle={`${prefs.sensitivityLevel} • Neural Vocoders`}
            onClick={() => setDialog('ai')}
          />
          <div className="vs-divider" />
          <SettingsRow
            icon={<Volume2 size={19} />}
            title="Speaker Protection"
            subtitle="Third-party call analysis & floating overlay"
            onClick={() => navigate('/speaker-protection')}
          />
          <div className="vs-divider" />
          <SettingsRow
            icon={<Bell size={19} />}
            title="Notifications"
            subtitle={prefs.alertOnHighRisk ? 'Instant alerts enabled' : 'Alerts muted'}
            onClick={() => setDialog('notif')}
          />
        </div>

        {/* Blockchain Section */}
        <div className="vs-section-label" style={{ padding: '10px 4px 2px' }}>VOICE IDENTITY & BLOCKCHAIN</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<Fingerprint size={19} />}
            title="Voice Identity Registry"
            subtitle={
              voiceIdentity.enrolled
                ? `Status: Registered • Verified On-Chain (v${voiceIdentity.version || 1})`
                : 'Status: Not Registered • Tap to view details'
            }
            onClick={handleCheckVoiceStatus}
          />
        </div>

        {/* Appearance */}
        <div className="vs-section-label" style={{ padding: '10px 4px 2px' }}>APPEARANCE</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<Palette size={19} />}
            title="App Theme"
            subtitle={themeLabel}
            onClick={() => setDialog('theme')}
          />
        </div>

        {/* About */}
        <div className="vs-section-label" style={{ padding: '10px 4px 2px' }}>ABOUT</div>
        <div className="vs-card" style={{ padding: '2px 14px' }}>
          <SettingsRow
            icon={<Info size={19} />}
            title="About VoiceShield"
            subtitle="Version 1.0 • Hybrid Edge-Cloud AI"
            onClick={() => setDialog('about')}
          />
          <div className="vs-divider" />
          <SettingsRow
            icon={<Code2 size={19} />}
            title="Backend Status"
            subtitle={API_BASE.replace(/^https?:\/\//, '')}
            onClick={() => {
              setPingResult(null);
              setDialog('backend');
            }}
          />
        </div>

        <button
          className="vs-btn vs-btn-danger"
          style={{ width: '100%', height: 50, marginTop: 12 }}
          onClick={onLogout}
        >
          <LogOut size={18} /> Log Out
        </button>

        <p className="vs-mono" style={{ textAlign: 'center', fontSize: 10.5, color: 'var(--vs-outline)', marginTop: 10 }}>
          VoiceShield Prototype — v1.0
        </p>
      </div>

      {/* Dialogs */}
      {dialog === 'profile' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Edit Profile</h3>
            <input className="vs-input" placeholder="Full Name" value={editName} onChange={(e) => setEditName(e.target.value)} />
            <input className="vs-input" placeholder="Phone Number" value={editPhone} onChange={(e) => setEditPhone(e.target.value)} />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button className="vs-btn vs-btn-tonal" onClick={() => setDialog(null)}>Cancel</button>
              <button
                className="vs-btn vs-btn-primary"
                onClick={() => {
                  onUpdateUser?.({ ...currentUser, name: editName.trim() || currentUser?.name, phone: editPhone.trim() || currentUser?.phone });
                  setDialog(null);
                  onToast?.('Profile updated');
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {dialog === 'security' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Security Settings</h3>
            <ToggleRow
              title="Two-Factor Authentication"
              sub="Protect outgoing high-risk transfers"
              checked={prefs.twoFactorAuth}
              onChange={(v) => updatePref('twoFactorAuth', v)}
            />
            <div className="vs-divider" />
            <ToggleRow
              title="Biometric App Lock"
              sub="Require fingerprint or face ID to open"
              checked={prefs.biometricLock}
              onChange={(v) => updatePref('biometricLock', v)}
            />
            <button className="vs-btn vs-btn-secondary" onClick={() => setDialog(null)}>Done</button>
          </div>
        </div>
      )}

      {dialog === 'ai' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>AI Detection Settings</h3>
            {['Balanced (65%)', 'High Sensitivity (80%)', 'Maximum Security (92%)'].map((level) => (
              <button
                key={level}
                className="vs-card low"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  border: prefs.sensitivityLevel === level ? '1px solid var(--vs-secondary)' : undefined,
                }}
                onClick={() => updatePref('sensitivityLevel', level)}
              >
                <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--vs-secondary)', background: prefs.sensitivityLevel === level ? 'var(--vs-secondary)' : 'transparent' }} />
                <span style={{ fontSize: 13.5 }}>{level}</span>
              </button>
            ))}
            <ToggleRow title="Vocoder Artifact Detection" sub="Flags HiFi-GAN & neural signatures" checked={prefs.vocoderDetection} onChange={(v) => updatePref('vocoderDetection', v)} />
            <ToggleRow title="Context Risk Engine" sub="Identifies urgent OTP extraction" checked={prefs.contextAnalysis} onChange={(v) => updatePref('contextAnalysis', v)} />
            <button className="vs-btn vs-btn-secondary" onClick={() => setDialog(null)}>Apply</button>
          </div>
        </div>
      )}

      {dialog === 'notif' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Notification Preferences</h3>
            <ToggleRow title="High Risk Call Alerts" sub="Immediate banner when risk > 66" checked={prefs.alertOnHighRisk} onChange={(v) => updatePref('alertOnHighRisk', v)} />
            <ToggleRow title="Haptic & Sound Alerts" sub="Play Be Aware alert on synthetic voice" checked={prefs.soundVibrate} onChange={(v) => updatePref('soundVibrate', v)} />
            <ToggleRow title="Daily Protection Summary" sub="Daily report of scanned calls" checked={prefs.dailySummary} onChange={(v) => updatePref('dailySummary', v)} />
            <button className="vs-btn vs-btn-secondary" onClick={() => setDialog(null)}>Save</button>
          </div>
        </div>
      )}

      {dialog === 'theme' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Select App Theme</h3>
            {[
              ['SYSTEM', 'System Default', 'Follow device dark/light mode'],
              ['DARK', 'Dark Mode', 'Sleek low-light aesthetic'],
              ['LIGHT', 'Light Mode', 'Crisp daylight appearance'],
            ].map(([mode, label, desc]) => (
              <button
                key={mode}
                className="vs-card low"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'left',
                  padding: '12px 14px',
                  border: themeMode === mode ? '1px solid var(--vs-primary)' : undefined,
                }}
                onClick={() => {
                  setThemeMode(mode);
                  setDialog(null);
                }}
              >
                <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid var(--vs-primary)', background: themeMode === mode ? 'var(--vs-primary)' : 'transparent', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--vs-on-surface-variant)' }}>{desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {dialog === 'voice' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Fingerprint size={21} style={{ color: 'var(--vs-secondary)' }} /> Voice Identity Registry
            </h3>
            <p style={{ fontSize: 12.5, color: 'var(--vs-on-surface-variant)' }}>
              Your biometric voice fingerprint is cryptographically committed onto the tamper-resistant blockchain registry.
            </p>
            <div className="vs-card low" style={{ fontSize: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div>Status: <strong style={{ color: voiceIdentity.enrolled ? 'var(--vs-secondary)' : 'var(--vs-tertiary)' }}>{voiceIdentity.enrolled ? 'Registered (Active)' : 'Not Enrolled'}</strong></div>
              <div>Network: <span className="vs-mono">{voiceIdentity.network || 'evm'}</span></div>
              {voiceIdentity.txHash && <div className="vs-mono" style={{ wordBreak: 'break-all' }}>Tx: {voiceIdentity.txHash}</div>}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {voiceIdentity.enrolled && (
                <button className="vs-btn vs-btn-danger" style={{ flex: 1 }} onClick={handleRevokeVoice}>Revoke</button>
              )}
              <button className="vs-btn vs-btn-primary" style={{ flex: 1 }} onClick={() => setDialog(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {dialog === 'about' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Shield size={20} style={{ color: 'var(--vs-primary)' }} /> VoiceShield v1.0
            </h3>
            <p style={{ fontSize: 13, color: 'var(--vs-on-surface-variant)', lineHeight: 1.5 }}>
              VoiceShield is an AI-powered defense system against real-time voice cloning, deepfake imposter scams, and social engineering attacks.
            </p>
            <div style={{ fontSize: 12, color: 'var(--vs-on-surface-variant)', lineHeight: 1.65 }}>
              • AASIST Neural Spectrogram Analysis<br />
              • XLM-RoBERTa Transformer Context Engine<br />
              • Real-Time WebRTC & WebSocket VOIP Signaling<br />
              • Blockchain Voice Identity Registry
            </div>
            <button className="vs-btn vs-btn-primary" onClick={() => setDialog(null)}>Close</button>
          </div>
        </div>
      )}

      {dialog === 'backend' && (
        <div className="vs-modal-backdrop" onClick={() => setDialog(null)}>
          <div className="vs-dialog" onClick={(e) => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700 }}>Backend Status</h3>
            <div className="vs-mono" style={{ fontSize: 11.5, color: 'var(--vs-on-surface-variant)', wordBreak: 'break-all' }}>
              REST API: {API_BASE}
            </div>
            <div className="vs-card low" style={{ padding: 12 }}>
              <div style={{ fontSize: 10.5, color: 'var(--vs-outline)' }}>Health Status</div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: pingResult?.includes('Online') ? 'var(--vs-secondary)' : 'var(--vs-on-surface)', marginTop: 3 }}>
                {pingResult || 'Ready to test connection'}
              </div>
            </div>
            <button className="vs-btn vs-btn-secondary" disabled={pinging} onClick={handlePing}>
              <RefreshCw size={15} className={pinging ? 'spin' : ''} />
              {pinging ? 'Pinging Server...' : 'Test Live Ping'}
            </button>
            <button className="vs-btn vs-btn-tonal" onClick={() => setDialog(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsRow({ icon, title, subtitle, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 13,
        padding: '13px 0',
        textAlign: 'left',
      }}
    >
      <div style={{ color: 'var(--vs-primary)', flexShrink: 0, display: 'flex' }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--vs-on-surface)' }}>{title}</div>
        <div style={{ fontSize: 11.5, color: 'var(--vs-on-surface-variant)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {subtitle}
        </div>
      </div>
      <ChevronRight size={17} style={{ color: 'var(--vs-outline)', flexShrink: 0 }} />
    </button>
  );
}

function ToggleRow({ title, sub, checked, onChange }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600 }}>{title}</div>
        <div style={{ fontSize: 11.5, color: 'var(--vs-on-surface-variant)' }}>{sub}</div>
      </div>
      <button className={`vs-switch ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)}>
        <span className="vs-switch-thumb" />
      </button>
    </div>
  );
}
