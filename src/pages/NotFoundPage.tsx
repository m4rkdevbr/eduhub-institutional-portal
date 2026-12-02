import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';
import { LogoMarca } from '../components/LogoMarca';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F8F7F4] flex flex-col items-center justify-center px-4 text-center">
      <LogoMarca variant="horizontal" size="md" />
      <div className="mt-8 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#8C6B23] uppercase">
        <Search className="w-3.5 h-3.5" />
        Página não encontrada
      </div>
      <h1 className="mt-4 text-3xl font-extrabold text-[#0B1526]">404</h1>
      <p className="mt-2 text-sm text-slate-600 max-w-md">
        O endereço solicitado não existe ou foi movido. Volte ao hub institucional da Acme.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#112038] text-white text-sm font-bold"
      >
        <Home className="w-4 h-4" />
        Ir para o início
      </Link>
    </div>
  );
}
