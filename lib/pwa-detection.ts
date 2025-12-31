/**
 * PWA Installation Detection Utility
 *
 * SSR-safe utility to detect if the app is installed as a PWA.
 * Works across Chrome, Edge, Android, and iOS Safari.
 */

/**
 * Detects if the app is currently running as an installed PWA
 * Returns false on server-side to prevent SSR issues
 *
 * @returns {boolean} True if app is installed, false otherwise
 */
export function isPWAInstalled(): boolean {
  // Always return false on server
  if (typeof window === "undefined") {
    return false;
  }

  // Check for standalone mode (Chrome, Edge, Android)
  if (window.matchMedia("(display-mode: standalone)").matches) {
    return true;
  }

  // Check for iOS Safari standalone
  if (
    "standalone" in window.navigator &&
    (window.navigator as any).standalone
  ) {
    return true;
  }

  return false;
}

/**
 * Detects if the current device is running iOS
 * Used for fallback install instructions
 *
 * @returns {boolean} True if iOS device
 */
export function isIOS(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  const userAgent = window.navigator.userAgent.toLowerCase();
  return /iphone|ipad|ipod/.test(userAgent);
}

/**
 * Detects if the browser supports PWA installation
 * (beforeinstallprompt event)
 *
 * @returns {boolean} True if browser supports install prompt
 */
export function supportsPWAInstall(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  // iOS doesn't support beforeinstallprompt
  if (isIOS()) {
    return false;
  }

  // Check if running in standalone mode (already installed)
  if (isPWAInstalled()) {
    return false;
  }

  return true;
}

/**
 * Checks if the current environment is production
 * PWA features should only be enabled in production
 *
 * @returns {boolean} True if production environment
 */
export function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === "production";
}
