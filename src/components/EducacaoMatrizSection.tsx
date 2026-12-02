import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  BarChart3, 
  FileCheck2, 
  CheckCircle2, 
  ArrowRight, 
  Check, 
  Layers, 
} from 'lucide-react';
import { prioridadesEducacaoData } from '../data/dadosInstitucionais';
import { PrioridadeEducacao } from '../types';
import { conteudoApi, queryKeys } from '../services/api';
import { resolverListaConteudo } from '../helpers/conteudoFallback';

function mapPrioridadeApi(item: Record<string, unknown>): PrioridadeEducacao {
  const indicadores = item.indicadoresImpacto;
  return {
    idPrioridade: String(item.idPrioridade),
    numeroOrdem: Number(item.numeroOrdem ?? 0),
    titulo: String(item.titulo ?? ''),
    subtitulo: String(item.subtitulo ?? ''),
    desafioGestaoPublica: String(item.desafioGestaoPublica ?? ''),
    solucaoProposta: String(item.solucaoProposta ?? ''),
    indicadoresImpacto: Array.isArray(indicadores) ? (indicadores as string[]) : [],
    normaLegalReferencia: String(item.normaLegalReferencia ?? ''),
    tagDestaque: String(item.tagDestaque ?? ''),
    iconeNome: String(item.iconeNome ?? 'Layers'),
    imagemIlustrativaUrl: item.imagemIlustrativaUrl as string | undefined,
  };
}

export const EducacaoMatrizSection: React.FC = () => {
  const { data: prioridadesApi } = useQuery({
    queryKey: queryKeys.educacao,
    queryFn: async () => {
      const res = await conteudoApi.educacao();
      return (res.data.data as Record<string, unknown>[]).map(mapPrioridadeApi);
    },
    retry: 1,
  });

  const prioridadesLista = resolverListaConteudo(prioridadesApi, prioridadesEducacaoData);
  const [prioridadeSelecionadaId, setPrioridadeSelecionadaId] = useState<string>('');

  useEffect(() => {
    if (prioridadesLista.length && !prioridadesLista.some((p) => p.idPrioridade === prioridadeSelecionadaId)) {
      setPrioridadeSelecionadaId(prioridadesLista[0].idPrioridade);
    }
  }, [prioridadesLista, prioridadeSelecionadaId]);

  const prioridadeAtiva: PrioridadeEducacao =
    prioridadesLista.find((item) => item.idPrioridade === prioridadeSelecionadaId) ||
    prioridadesLista[0];

  if (!prioridadeAtiva) {
    return null;
  }

  const getIconeComponente = (nomeIcone: string) => {
    switch (nomeIcone) {
      case 'ShieldCheck': return ShieldCheck;
      case 'TrendingUp': return TrendingUp;
      case 'Users': return Users;
      case 'BarChart3': return BarChart3;
      case 'FileCheck2': return FileCheck2;
      default: return Layers;
    }
  };

  return (
    <section id="educacaoSecao" className="py-20 bg-[#FBF9F5] text-[#112038] border-b border-[#E8E4DA] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-96 h-96 bg-[#C5A059]/5 rounded-full blur-3xl pointer-events-none" />

      <div id="containerMatrizEducacao" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        <div id="cabecalhoSecaoEducacao" className="max-w-3xl">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#8C6B23] uppercase tracking-wider mb-3">
            <Layers className="w-3.5 h-3.5 text-[#8C6B23]" />
            <span>Ecossistema EduHub 360°</span>
          </div>

          <h2 id="tituloPrincipalEducacao" className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0B1526] tracking-tight leading-tight">
            Matriz de Resolução para as 5 Prioridades Críticas da Gestão Educacional
          </h2>

          <p id="subtituloEducacao" className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed">
            A gestão educacional brasileira enfrenta pressões crescentes de conformidade legal, prestação de contas aos TribmunicipioExemplos e cobrança por resultados no Saeb. Desenvolvemos o Sistema Acme para conectar o planejamento estratégico da Secretaria ao aprendizado real na sala de aula.
          </p>
        </div>

        <div id="gradeBotoesPrioridades" className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {prioridadesLista.map((prioridade) => {
            const Icone = getIconeComponente(prioridade.iconeNome);
            const ehSelecionada = prioridade.idPrioridade === prioridadeSelecionadaId;

            return (
              <button
                key={prioridade.idPrioridade}
                id={`botaoSelecionar${prioridade.idPrioridade}`}
                onClick={() => setPrioridadeSelecionadaId(prioridade.idPrioridade)}
                className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer ${
                  ehSelecionada
                    ? 'bg-[#112038] text-white border-[#C5A059] shadow-xl shadow-[#112038]/15 ring-2 ring-[#C5A059]/40'
                    : 'bg-white text-slate-700 border-[#E5E0D6] hover:border-[#C5A059]/50 hover:bg-[#FAF8F3]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`w-7 h-7 rounded-xl text-xs font-bold flex items-center justify-center ${
                      ehSelecionada ? 'bg-[#C5A059] text-[#0B1526]' : 'bg-[#EAE6DC] text-slate-700'
                    }`}>
                      0{prioridade.numeroOrdem}
                    </span>
                    <Icone className={`w-4 h-4 ${ehSelecionada ? 'text-[#D4AF37]' : 'text-[#8C6B23]'}`} />
                  </div>
                  <h3 className={`text-xs font-bold leading-snug ${ehSelecionada ? 'text-white' : 'text-[#0B1526]'}`}>
                    {prioridade.titulo}
                  </h3>
                  <p className={`text-[10px] mt-1.5 leading-relaxed ${ehSelecionada ? 'text-slate-300' : 'text-slate-500'}`}>
                    {prioridade.subtitulo}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div id="painelDetalhePrioridade" className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#E5E0D6] p-6 sm:p-8 shadow-sm">
            <span className="inline-block px-3 py-1 rounded-full bg-[#C5A059]/15 text-[#8C6B23] text-[10px] font-bold uppercase tracking-wider mb-4">
              {prioridadeAtiva.tagDestaque}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1526] mb-4">{prioridadeAtiva.titulo}</h3>
            
            <div className="space-y-5">
              <div>
                <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Desafio da Gestão Pública</h4>
                <p className="text-sm text-slate-700 leading-relaxed">{prioridadeAtiva.desafioGestaoPublica}</p>
              </div>
              <div>
                <h4 className="text-xs font-bold uppercase text-[#8C6B23] mb-2">Solução Acme</h4>
                <p className="text-sm text-slate-700 leading-relaxed">{prioridadeAtiva.solucaoProposta}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[#112038] text-white rounded-3xl p-6 border border-[#C5A059]/30">
              <h4 className="text-xs font-bold uppercase text-[#D4AF37] mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Indicadores de Impacto
              </h4>
              <ul className="space-y-2.5">
                {prioridadeAtiva.indicadoresImpacto.map((indicador, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-200">
                    <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                    <span>{indicador}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-3xl border border-[#E5E0D6] p-5">
              <h4 className="text-xs font-bold uppercase text-slate-500 mb-2">Referência Normativa</h4>
              <p className="text-sm text-[#0B1526] font-medium">{prioridadeAtiva.normaLegalReferencia}</p>
              <button type="button" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#8C6B23] hover:underline">
                Solicitar diagnóstico técnico <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
