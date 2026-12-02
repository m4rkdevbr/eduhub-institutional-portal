import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from './context/AuthContext';
import { ContactProvider } from './context/ContactContext';
import { GoogleAnalytics } from './components/GoogleAnalytics';
import { ErrorBoundary } from './components/ErrorBoundary';
import { lazyRetry } from './helpers/lazyRetry';

const HomePage = lazyRetry(() => import('./pages/HomePage'));
const LoginPage = lazyRetry(() => import('./pages/LoginPage'));
const RestritoPage = lazyRetry(() => import('./pages/RestritoPage'));
const InstitucionalPage = lazyRetry(() => import('./pages/InstitucionalPage'));
const AcessoDirecionadoPage = lazyRetry(() => import('./pages/AcessoDirecionadoPage'));
const AdminPage = lazyRetry(() => import('./pages/AdminPage'));
const CmsPage = lazyRetry(() => import('./pages/CmsPage'));
const ConfigurarSenhaPage = lazyRetry(() => import('./pages/ConfigurarSenhaPage'));
const EsqueciSenhaPage = lazyRetry(() => import('./pages/EsqueciSenhaPage'));
const RedefinirSenhaPage = lazyRetry(() => import('./pages/RedefinirSenhaPage'));
const ParceirosPage = lazyRetry(() => import('./pages/ParceirosPage'));
const ClientesPage = lazyRetry(() => import('./pages/ClientesPage'));
const ArtigoPage = lazyRetry(() => import('./pages/ArtigoPage'));
const NotFoundPage = lazyRetry(() => import('./pages/NotFoundPage'));

const PaginaCarregando = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F8F7F4] text-sm text-slate-600">
    Carregando...
  </div>
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: { retry: 0 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ContactProvider>
          <GoogleAnalytics />
          <BrowserRouter>
            <ErrorBoundary titulo="Aplicação" autoReloadChunk>
              <Suspense fallback={<PaginaCarregando />}>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/restrito" element={<RestritoPage />} />
                  <Route path="/institucional" element={<InstitucionalPage />} />
                  <Route path="/parceiros" element={<ParceirosPage />} />
                  <Route path="/clientes" element={<ClientesPage />} />
                  <Route path="/acesso/:token" element={<AcessoDirecionadoPage />} />
                  <Route path="/hub/:slug" element={<ArtigoPage />} />
                  <Route path="/cms" element={<CmsPage />} />
                  <Route path="/admin" element={<AdminPage />} />
                  <Route path="/configurar-acesso" element={<ConfigurarSenhaPage />} />
                  <Route path="/esqueci-senha" element={<EsqueciSenhaPage />} />
                  <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
            <Toaster position="top-center" richColors />
          </BrowserRouter>
        </ContactProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
