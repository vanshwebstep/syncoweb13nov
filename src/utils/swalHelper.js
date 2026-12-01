/**
 * Custom Notification Helper
 * Provides showSuccess, showError, showWarning, showErrorToast
 * Dispatches toast notifications to any active ToastProvider or fallback alert.
 */

export const showSuccess = (title, text = '') => {
  const msg = text ? `${title}: ${text}` : title;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('synco_toast', { detail: { message: msg, type: 'success' } }));
  }
  console.log('[SUCCESS]', title, text);
};

export const showError = (title, text = '') => {
  const msg = text ? `${title}: ${text}` : title;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('synco_toast', { detail: { message: msg, type: 'error' } }));
  }
  console.error('[ERROR]', title, text);
};

export const showWarning = (title, text = '') => {
  const msg = text ? `${title}: ${text}` : title;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('synco_toast', { detail: { message: msg, type: 'warning' } }));
  }
  console.warn('[WARNING]', title, text);
};

export const showErrorToast = showError;

export default {
  showSuccess,
  showError,
  showWarning,
  showErrorToast,
};
