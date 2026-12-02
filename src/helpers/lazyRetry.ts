import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

const RELOAD_KEY = 'eduhub:chunk-reload';

function ehErroDeChunk(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    /Loading chunk [\d]+ failed/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    (err instanceof TypeError && /fetch/i.test(msg))
  );
}

/**
 * lazy() com retry — após deploy, hashes de chunk mudam e o import falha.
 * Em falha persistente de chunk, recarrega a página uma vez por sessão.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  tentativas = 2,
): LazyExoticComponent<T> {
  return lazy(async () => {
    let ultimoErro: unknown;
    for (let i = 0; i < tentativas; i += 1) {
      try {
        const mod = await factory();
        sessionStorage.removeItem(RELOAD_KEY);
        return mod;
      } catch (err) {
        ultimoErro = err;
        if (i < tentativas - 1) {
          await new Promise((r) => setTimeout(r, 400 * (i + 1)));
        }
      }
    }

    if (ehErroDeChunk(ultimoErro) && !sessionStorage.getItem(RELOAD_KEY)) {
      sessionStorage.setItem(RELOAD_KEY, '1');
      window.location.reload();
      return new Promise(() => undefined) as Promise<{ default: T }>;
    }

    throw ultimoErro;
  });
}
