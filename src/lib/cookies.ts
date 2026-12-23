export type CookiePreferences = {
  necessary: true;
  preferences: boolean;
  analytics: boolean;
  advertising: boolean;
  updatedAt: string;
};

export const CONSENT_COOKIE_NAME = "evestair_consent";
export const CONSENT_STORAGE_KEY = "evestair_cookie_consent_v1";
const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 180; // 180 days

export const PREF_COOKIES = {
  billing: "evestair_pref_billing",
  pricingCategory: "evestair_pref_category",
  service: "evestair_pref_service",
} as const;

const ANALYTICS_COOKIES = ["evestair_analytics_id", "_ga", "_gid", "_gat"];
const ADVERTISING_COOKIES = ["evestair_ad_consent", "_fbp", "_fbc", "_gcl_au"];

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof document !== "undefined";
}

export function getCookie(name: string): string | null {
  if (!isBrowser()) return null;
  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie.split("; ");
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      return decodeURIComponent(part.slice(prefix.length));
    }
  }
  return null;
}

export function setCookie(name: string, value: string, maxAgeSeconds = CONSENT_MAX_AGE_SECONDS) {
  if (!isBrowser()) return;
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function deleteCookie(name: string) {
  if (!isBrowser()) return;
  document.cookie = `${encodeURIComponent(name)}=; Path=/; Max-Age=0; SameSite=Lax`;
  const host = window.location.hostname;
  if (host && host.includes(".")) {
    document.cookie = `${encodeURIComponent(name)}=; Path=/; Domain=.${host}; Max-Age=0; SameSite=Lax`;
  }
}

export function readStoredConsent(): CookiePreferences | null {
  if (!isBrowser()) return null;
  try {
    const rawCookie = getCookie(CONSENT_COOKIE_NAME);
    const rawStorage = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    const raw = rawCookie ?? rawStorage;
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookiePreferences>;
    return {
      necessary: true,
      preferences: Boolean(parsed.preferences),
      analytics: Boolean(parsed.analytics),
      advertising: Boolean(parsed.advertising),
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hasPreferenceConsent(): boolean {
  return Boolean(readStoredConsent()?.preferences);
}

export function setPreferenceCookie(name: string, value: string) {
  if (!hasPreferenceConsent()) return;
  setCookie(name, value, CONSENT_MAX_AGE_SECONDS);
}

export function getPreferenceCookie(name: string): string | null {
  if (!hasPreferenceConsent()) return null;
  return getCookie(name);
}

function updateGtagConsent(consent: CookiePreferences) {
  if (!isBrowser()) return;
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  if (typeof w.gtag === "function") {
    w.gtag("consent", "update", {
      functionality_storage: consent.preferences ? "granted" : "denied",
      personalization_storage: consent.preferences ? "granted" : "denied",
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: consent.advertising ? "granted" : "denied",
      ad_user_data: consent.advertising ? "granted" : "denied",
      ad_personalization: consent.advertising ? "granted" : "denied",
    });
  }
}

export function applyCookieConsent(consent: CookiePreferences) {
  if (!isBrowser()) return;

  // 1. Strictly necessary: persist the user's consent choice
  const serialized = JSON.stringify(consent);
  setCookie(CONSENT_COOKIE_NAME, serialized, CONSENT_MAX_AGE_SECONDS);
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota/privacy-mode errors
  }

  // 2. Visitor preferences: clear stored preference cookies if disabled
  if (!consent.preferences) {
    Object.values(PREF_COOKIES).forEach(deleteCookie);
  }

  // 3. Analytics cookies: issue anonymous analytics ID when granted, purge when denied
  if (consent.analytics) {
    if (!getCookie("evestair_analytics_id")) {
      const anonId =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      setCookie("evestair_analytics_id", anonId, CONSENT_MAX_AGE_SECONDS);
    }
  } else {
    ANALYTICS_COOKIES.forEach(deleteCookie);
  }

  // 4. Advertising cookies: set/clear ad consent flag and common ad cookies
  if (consent.advertising) {
    setCookie("evestair_ad_consent", "1", CONSENT_MAX_AGE_SECONDS);
  } else {
    ADVERTISING_COOKIES.forEach(deleteCookie);
  }

  updateGtagConsent(consent);
  window.dispatchEvent(new CustomEvent("evestair:cookie-consent-updated", { detail: consent }));
}
