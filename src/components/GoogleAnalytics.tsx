import { useEffect } from 'react';

const GA4_ID = import.meta.env.VITE_GA4_ID?.trim();

export function GoogleAnalytics() {
  useEffect(() => {
    if (!GA4_ID || typeof window === 'undefined') return;

    const jaInicializado = document.querySelector('script[data-ga4="eduhub"]');
    if (jaInicializado) return;

    const scriptLoader = document.createElement('script');
    scriptLoader.async = true;
    scriptLoader.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
    scriptLoader.dataset.ga4 = 'eduhub';
    document.head.appendChild(scriptLoader);

    window.dataLayer = window.dataLayer ?? [];
    function gtag(...args: unknown[]) {
      window.dataLayer!.push(args);
    }
    window.gtag = gtag;

    gtag('js', new Date());
    gtag('config', GA4_ID, { anonymize_ip: true });
  }, []);

  return null;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function registrarEventoGa4(nome: string, params?: Record<string, string | number | boolean>) {
  if (!GA4_ID || !window.gtag) return;
  window.gtag('event', nome, params);
}
