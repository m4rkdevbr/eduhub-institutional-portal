declare global {
  interface Window {
    grecaptcha?: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

let scriptCarregando: Promise<void> | null = null;

function carregarScriptRecaptcha(siteKey: string): Promise<void> {
  if (window.grecaptcha) return Promise.resolve();
  if (scriptCarregando) return scriptCarregando;

  scriptCarregando = new Promise((resolve, reject) => {
    const existente = document.querySelector('script[data-recaptcha="v3"]');
    if (existente) {
      window.grecaptcha?.ready(() => resolve());
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/api.js?render=${siteKey}`;
    script.async = true;
    script.defer = true;
    script.dataset.recaptcha = 'v3';
    script.onload = () => window.grecaptcha?.ready(() => resolve());
    script.onerror = () => reject(new Error('Falha ao carregar reCAPTCHA'));
    document.head.appendChild(script);
  });

  return scriptCarregando;
}

export async function obterTokenRecaptcha(acao: string): Promise<string | undefined> {
  const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim();
  if (!siteKey) return undefined;

  await carregarScriptRecaptcha(siteKey);
  if (!window.grecaptcha) return undefined;

  return window.grecaptcha.execute(siteKey, { action: acao });
}

export function recaptchaAtivo(): boolean {
  return !!import.meta.env.VITE_RECAPTCHA_SITE_KEY?.trim();
}
