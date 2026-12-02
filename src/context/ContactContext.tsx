import React, { createContext, useCallback, useContext, useMemo, useState, Suspense, lazy } from 'react';

const ContactFormModal = lazy(() =>
  import('../components/ContactFormModal').then((m) => ({ default: m.ContactFormModal }))
);

type ContactContextValue = {
  abrirContato: () => void;
  fecharContato: () => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

export function ContactProvider({ children }: { children: React.ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const abrirContato = useCallback(() => setAberto(true), []);
  const fecharContato = useCallback(() => setAberto(false), []);
  const value = useMemo(() => ({ abrirContato, fecharContato }), [abrirContato, fecharContato]);

  return (
    <ContactContext.Provider value={value}>
      {children}
      {aberto && (
        <Suspense fallback={null}>
          <ContactFormModal aberto={aberto} aoFechar={fecharContato} />
        </Suspense>
      )}
    </ContactContext.Provider>
  );
}

export function useContactModal() {
  const ctx = useContext(ContactContext);
  if (!ctx) {
    throw new Error('useContactModal deve ser usado dentro de ContactProvider');
  }
  return ctx;
}
