import React, { Suspense, useState } from 'react';
import { FileText, Images, Handshake, Building2, Award, FolderOpen, Instagram, GraduationCap } from 'lucide-react';
import { usePermissoes } from '../../hooks/usePermissoes';
import { lazyRetry } from '../../helpers/lazyRetry';
import { ErrorBoundary } from '../ErrorBoundary';

const ArtigosCmsPanel = lazyRetry(() => import('./ArtigosCmsPanel').then((m) => ({ default: m.ArtigosCmsPanel })));
const CarrosselCmsPanel = lazyRetry(() => import('./CarrosselCmsPanel').then((m) => ({ default: m.CarrosselCmsPanel })));
const ParceirosCmsPanel = lazyRetry(() => import('./ParceirosCmsPanel').then((m) => ({ default: m.ParceirosCmsPanel })));
const ClientesCmsPanel = lazyRetry(() => import('./ClientesCmsPanel').then((m) => ({ default: m.ClientesCmsPanel })));
const CasesCmsPanel = lazyRetry(() => import('./CasesCmsPanel').then((m) => ({ default: m.CasesCmsPanel })));
const MidiasCmsPanel = lazyRetry(() => import('./MidiasCmsPanel').then((m) => ({ default: m.MidiasCmsPanel })));
const InstagramCmsPanel = lazyRetry(() => import('./InstagramCmsPanel').then((m) => ({ default: m.InstagramCmsPanel })));
const EducacaoCmsPanel = lazyRetry(() => import('./EducacaoCmsPanel').then((m) => ({ default: m.EducacaoCmsPanel })));

type SubAbaCms =
  | 'artigos'
  | 'carrossel'
  | 'parceiros'
  | 'clientes'
  | 'cases'
  | 'educacao'
  | 'midias'
  | 'instagram';

const PainelCarregando = () => (
  <div className="py-12 text-center text-sm text-slate-500 animate-fadeIn">Carregando painel...</div>
);

export function CmsHubPanel() {
  const [subAba, setSubAba] = useState<SubAbaCms>('artigos');
  const { pode } = usePermissoes();
  const somenteLeitura = !pode('cms.escrever');

  const abas: { id: SubAbaCms; label: string; icone: React.ElementType }[] = [
    { id: 'artigos', label: 'Artigos', icone: FileText },
    { id: 'carrossel', label: 'Carrossel', icone: Images },
    { id: 'parceiros', label: 'Parceiros', icone: Handshake },
    { id: 'clientes', label: 'Clientes', icone: Building2 },
    { id: 'cases', label: 'Cases', icone: Award },
    { id: 'educacao', label: 'Educação 360°', icone: GraduationCap },
    { id: 'midias', label: 'Mídias', icone: FolderOpen },
    { id: 'instagram', label: 'Instagram', icone: Instagram },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-[#112038] text-white rounded-2xl p-4 sm:p-5 border border-[#C5A059]/30">
        <h2 className="text-base sm:text-lg font-bold">CMS — Conteúdo do Hub</h2>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl">
          Editor editorial completo: artigos, carrossel, parceiros, clientes, cases, matriz Educação 360°, mídias e Instagram.
        </p>
        {somenteLeitura && (
          <p className="text-xs text-amber-200 mt-2">
            Seu perfil está em modo somente leitura — alterações são bloqueadas pela API.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {abas.map((aba) => {
          const Icone = aba.icone;
          const ativa = subAba === aba.id;
          return (
            <button
              key={aba.id}
              type="button"
              onClick={() => setSubAba(aba.id)}
              className={`px-3 py-2 rounded-xl text-[11px] font-bold inline-flex items-center gap-1.5 border transition-all ${
                ativa
                  ? 'bg-[#112038] text-white border-[#C5A059]'
                  : 'bg-white text-slate-600 border-[#D8D2C4] hover:border-[#C5A059]/60'
              }`}
            >
              <Icone className={`w-3.5 h-3.5 ${ativa ? 'text-[#D4AF37]' : 'text-slate-400'}`} />
              {aba.label}
            </button>
          );
        })}
      </div>

      {/* key=subAba reinicia o boundary ao trocar de aba */}
      <ErrorBoundary key={subAba} titulo="CMS">
        <Suspense fallback={<PainelCarregando />}>
          {subAba === 'artigos' && <ArtigosCmsPanel />}
          {subAba === 'carrossel' && <CarrosselCmsPanel />}
          {subAba === 'parceiros' && <ParceirosCmsPanel />}
          {subAba === 'clientes' && <ClientesCmsPanel />}
          {subAba === 'cases' && <CasesCmsPanel />}
          {subAba === 'educacao' && <EducacaoCmsPanel />}
          {subAba === 'midias' && <MidiasCmsPanel />}
          {subAba === 'instagram' && <InstagramCmsPanel />}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
