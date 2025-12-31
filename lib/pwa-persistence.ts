/**
 * PWA Persistence Layer
 *
 * Manages localStorage for PWA install state and user decisions.
 * Prevents duplicate prompts and respects user choices.
 */

const PWA_STORAGE_KEYS = {
  INSTALL_DISMISSED: "pwa_install_dismissed",
  INSTALLED: "pwa_installed",
} as const;

/**
 * Check if user has previously dismissed the install prompt
 * @returns {boolean} True if dismissed
 */
export function hasUserDismissedInstall(): boolean {
  if (typeof window === "undefined") return false;

  try {
    return localStorage.getItem(PWA_STORAGE_KEYS.INSTALL_DISMISSED) === "true";
  } catch {
    return false;
  }
}

/**
 * Mark that the user has dismissed the install prompt
 */
export function markInstallDismissed(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(PWA_STORAGE_KEYS.INSTALL_DISMISSED, "true");
  } catch (error) {
    console.warn("Failed to save PWA dismissal state:", error);
  }
}

/**
 * Check if the app has been marked as installed
 * @returns {boolean} True if installed
 */
export function isPWAMarkedInstalled(): boolean {
  if (typeof window === "undefined") return false;

  try {
    return localStorage.getItem(PWA_STORAGE_KEYS.INSTALLED) === "true";
  } catch {
    return false;
  }
}

/**
 * Mark the app as installed
 */
export function markPWAInstalled(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(PWA_STORAGE_KEYS.INSTALLED, "true");
    // Clear dismissed state when installed
    localStorage.removeItem(PWA_STORAGE_KEYS.INSTALL_DISMISSED);
  } catch (error) {
    console.warn("Failed to save PWA installed state:", error);
  }
}

/**
 * Reset all PWA state (useful for testing or reinstallation)
 */
export function resetPWAState(): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.removeItem(PWA_STORAGE_KEYS.INSTALL_DISMISSED);
    localStorage.removeItem(PWA_STORAGE_KEYS.INSTALLED);
  } catch (error) {
    console.warn("Failed to reset PWA state:", error);
  }
}

/**
 * Check if we should show the install prompt
 * Combines all conditions: not installed, not dismissed, etc.
 *
 * @returns {boolean} True if should show prompt
 */
export function shouldShowInstallPrompt(): boolean {
  if (typeof window === "undefined") return false;

  // Don't show if user previously dismissed
  if (hasUserDismissedInstall()) {
    return false;
  }

  // Don't show if already marked as installed
  if (isPWAMarkedInstalled()) {
    return false;
  }

  return true;
}
