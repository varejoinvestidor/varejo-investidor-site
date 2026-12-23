/** Functional media preferences are independent of analytics consent.
 * Existing opt-outs and explicit media consent from earlier versions are preserved.
 */
export const VIDEO_AUTOPLAY_KEY = "vi-video-autoplay";
export const VIDEO_MEDIA_CONSENT_KEY = "vi-video-external-consent";
export const VIDEO_PREFERENCES_CHANGED = "vi-video-preferences-changed";
export type VideoPreferences = { automatic: boolean; mediaConsent: boolean };

export function parseVideoPreferences(automatic: string|null, mediaConsent: string|null): VideoPreferences {
  return { automatic: automatic !== "off", mediaConsent: mediaConsent === "on" };
}

export function isVideoPreferenceStorageKey(key: string|null) {
  return key === null || key === VIDEO_AUTOPLAY_KEY || key === VIDEO_MEDIA_CONSENT_KEY;
}

let sessionDenied = false;
export function readBrowserVideoPreferences(): VideoPreferences {
  if (sessionDenied) return { automatic: false, mediaConsent: false };
  try {
    return parseVideoPreferences(window.localStorage.getItem(VIDEO_AUTOPLAY_KEY),window.localStorage.getItem(VIDEO_MEDIA_CONSENT_KEY));
  } catch { return { automatic: true, mediaConsent: false }; }
}

/** Only call after the visitor explicitly chooses allow/decline in site preferences. */
export function chooseBrowserVideoPreferences(allow: boolean): VideoPreferences {
  sessionDenied = true; // immediate local revocation even if storage cannot be written
  try {
    // A failed/partial write must not newly enable remote media.
    if (allow) {
      window.localStorage.setItem(VIDEO_AUTOPLAY_KEY,"on");
      window.localStorage.setItem(VIDEO_MEDIA_CONSENT_KEY,"on");
      sessionDenied = false;
    } else {
      window.localStorage.setItem(VIDEO_MEDIA_CONSENT_KEY,"off");
      window.localStorage.setItem(VIDEO_AUTOPLAY_KEY,"off");
      sessionDenied = false;
    }
  } catch { /* blocked storage must not enable remote players */ }
  window.dispatchEvent(new Event(VIDEO_PREFERENCES_CHANGED));
  return readBrowserVideoPreferences();
}
