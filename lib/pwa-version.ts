/**
 * PWA Version Tracking Utility
 *
 * Tracks app version changes to detect updates.
 * Works alongside Service Worker update detection.
 */

const VERSION_KEY = "pwa_app_version";

/**
 * Get the current app version from environment
 * Falls back to package.json version if not set
 *
 * @returns {string} Current app version
 */
export function getCurrentVersion(): string {
  // Use environment variable if available
  if (process.env.NEXT_PUBLIC_APP_VERSION) {
    return process.env.NEXT_PUBLIC_APP_VERSION;
  }

  // Fallback to a default
  return "1.0.0";
}

/**
 * Get the last seen app version from localStorage
 *
 * @returns {string | null} Last seen version or null
 */
export function getLastSeenVersion(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return localStorage.getItem(VERSION_KEY);
  } catch {
    return null;
  }
}

/**
 * Save the current version as last seen
 */
export function markVersionSeen(): void {
  if (typeof window === "undefined") return;

  try {
    const currentVersion = getCurrentVersion();
    localStorage.setItem(VERSION_KEY, currentVersion);
  } catch (error) {
    console.warn("Failed to save version:", error);
  }
}

/**
 * Check if the app version has changed
 * Returns true if version changed or no previous version exists
 *
 * @returns {boolean} True if version changed
 */
export function hasVersionChanged(): boolean {
  if (typeof window === "undefined") return false;

  const currentVersion = getCurrentVersion();
  const lastVersion = getLastSeenVersion();

  // If no last version, this is first run
  if (!lastVersion) {
    return false;
  }

  // Compare versions
  return currentVersion !== lastVersion;
}
