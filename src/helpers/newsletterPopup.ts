const STORAGE_KEY = 'eduhub_popup_newsletter_visto';

export function popupNewsletterJaFoiVisto(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function marcarPopupNewsletterComoVisto(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* ignore */
  }
}
