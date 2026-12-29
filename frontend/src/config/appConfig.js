// Central runtime configuration for VoiceShield Web + APK Integration

export const GITHUB_REPO_URL = 'https://github.com/Sarthak1Developer/voice-shield';
export const GITHUB_RELEASES_URL = `${GITHUB_REPO_URL}/releases`;
export const GITHUB_ACTIONS_URL = `${GITHUB_REPO_URL}/actions`;

// Configurable APK download URL (defaults to GitHub Releases latest VoiceShield.apk)
export const DEFAULT_APK_URL = `${GITHUB_REPO_URL}/releases/latest/download/VoiceShield.apk`;
export const APK_DOWNLOAD_URL =
  import.meta.env.VITE_APK_URL?.trim() || DEFAULT_APK_URL;

export const APK_VERSION = import.meta.env.VITE_APK_VERSION?.trim() || 'v1.0';
export const APK_PACKAGE_NAME = 'com.sagar.voice_shield';

export const APK_ONLY_FEATURES = [
  'Listening to normal SIM / WhatsApp / Telegram calls in the background.',
  'Floating warning popup on top of other apps (SYSTEM_ALERT_WINDOW).',
  'Earpiece & proximity sensor (screen turning off near your ear).',
  'Phone-level permissions & background services when the app is closed.',
];

export const HF_SPACE_URL =
  import.meta.env.VITE_HF_SPACE_URL?.trim() || 'https://shauriya24-voiceshield.hf.space';

export const CUSTOM_APK_URL_STORAGE_KEY = 'voiceshield_custom_apk_url';

export function getEffectiveApkUrl() {
  try {
    const custom = localStorage.getItem(CUSTOM_APK_URL_STORAGE_KEY);
    if (custom && custom.trim()) return custom.trim();
  } catch {
    // ignore storage errors
  }
  return APK_DOWNLOAD_URL;
}

export function isAndroidDevice() {
  if (typeof navigator === 'undefined') return false;
  return /android/i.test(navigator.userAgent || '');
}

export function isStandalonePwa() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}
