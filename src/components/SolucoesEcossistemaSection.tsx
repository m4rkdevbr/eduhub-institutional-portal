import React from 'react';
import {
  Scale,
  TrendingUp,
  FileCheck2,
  Network,
  Settings2,
  LineChart,
  GraduationCap,
  HeartHandshake,
  Search,
  ListChecks,
  Rocket,
  Activity,
  RefreshCw,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { SOLUCOES_ECOSSISTEMA as C } from '../constants/solucoesEcossistema';
import { Reveal } from './Reveal';

const iconesDesafio = [Scale, TrendingUp, FileCheck2, Network] as const;
const iconesPilar = [Settings2, LineChart, GraduationCap, HeartHandshake] as const;
const iconesJornada = [Search, ListChecks, Rocket, Activity, RefreshCw] as const;

export const SolucoesEcossistemaSection: React.FC = () => {
  return (
    <div id="solucoesSecao" className="bg-[#F8F7F4]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#112038] text-white border-b border-[#C5A059]/25">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-[#C5A059]/10 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-[#0B1526]/50 to-transparent" />
          <div
            className="absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(197,160,89,0.55) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
          <Reveal>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162846] border border-[#C5A059]/35 text-[10px] font-bold text-[#D4AF37] uppercase tracking-[0.18em] mb-5">
              <Sparkles className="w-3.5 h-3.5" />
              Soluções Acme
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12] max-w-4xl">
              {C.titulo}
            </h1>
          </Reveal>

          <Reveal delayMs={140}>
            <p className="mt-4 text-base sm:text-lg text-[#D4AF37] font-semibold max-w-3xl leading-snug">
              {C.subtitulo}
            </p>
          </Reveal>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <Reveal delayMs={180} className="lg:col-span-7 space-y-4">
              {C.introducao.map((paragrafo) => (
                <p key={paragrafo.slice(0, 40)} className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {paragrafo}
                </p>
              ))}
            </Reveal>

            <Reveal delayMs={240} className="lg:col-span-5">
              <div className="rounded-2xl border border-[#C5A059]/35 bg-white/[0.04] backdrop-blur-sm p-5 sm:p-6 shadow-lg shadow-black/20">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D4AF37] mb-3">
                  Impacto esperado
                </p>
                <ul className="space-y-3">
                  {[
                    'Mais aprendizagem para todos',
                    'Mais equidade em cada território',
                    'Mais evidências para a Secretaria de Educação',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                      <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#C5A059] shrink-0" />
                      <span className="leading-snug font-medium">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Desafios */}
      <section className="relative py-14 sm:py-16 lg:py-20 border-b border-[#E8E3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C6B23] mb-2">
                Contexto da gestão educacional
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526] tracking-tight">
                {C.desafios.titulo}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {C.desafios.intro}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 lg:gap-5">
            {C.desafios.itens.map((item, i) => {
              const Icone = iconesDesafio[i];
              return (
                <Reveal key={item.titulo} delayMs={i * 70}>
                  <article className="group h-full bg-white border border-[#E2DDD3] rounded-2xl p-5 sm:p-6 shadow-sm hover:border-[#C5A059]/55 hover:shadow-md transition-all duration-300">
                    <div className="flex items-start gap-4">
                      <span className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/30 shrink-0 group-hover:scale-105 transition-transform">
                        <Icone className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm sm:text-base font-bold text-[#0B1526] leading-snug">
                          {item.titulo}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {item.texto}
                        </p>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pilares */}
      <section className="relative py-14 sm:py-16 lg:py-20 bg-[#FBF9F5] border-b border-[#E8E3D7] overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] bg-[#C5A059]/06 rounded-full blur-3xl pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C6B23] mb-2">
                Arquitetura da solução
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526] tracking-tight">
                {C.pilares.titulo}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {C.pilares.intro}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
            {C.pilares.itens.map((pilar, i) => {
              const Icone = iconesPilar[i];
              return (
                <Reveal key={pilar.titulo} delayMs={i * 80}>
                  <article className="relative h-full overflow-hidden rounded-2xl border border-[#E2DDD3] bg-white p-5 sm:p-7 shadow-sm hover:border-[#C5A059]/50 transition-colors duration-300">
                    <div className="absolute top-0 right-0 w-28 h-28 bg-gradient-to-bl from-[#C5A059]/12 to-transparent pointer-events-none" />
                    <div className="flex items-center gap-3 mb-4">
                      <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#112038] text-[#D4AF37] text-sm font-extrabold tabular-nums">
                        {pilar.numero}
                      </span>
                      <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-[#FAF8F3] border border-[#E2DDD3] text-[#112038]">
                        <Icone className="w-4 h-4" />
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-extrabold text-[#0B1526] leading-snug">
                      {pilar.titulo}
                    </h3>
                    <p className="mt-1.5 text-sm font-semibold text-[#8C6B23]">{pilar.destaque}</p>
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 leading-relaxed">{pilar.texto}</p>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Jornada */}
      <section className="relative py-14 sm:py-16 lg:py-20 border-b border-[#E8E3D7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8C6B23] mb-2">
                Metodologia
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526] tracking-tight">
                {C.jornada.titulo}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                {C.jornada.intro}
              </p>
            </div>
          </Reveal>

          {/* Desktop: fluxo horizontal */}
          <div className="mt-12 hidden lg:block">
            <div className="relative">
              <div className="absolute top-7 left-[6%] right-[6%] h-px bg-gradient-to-r from-transparent via-[#C5A059]/70 to-transparent" />
              <ol className="grid grid-cols-5 gap-3">
                {C.jornada.etapas.map((etapa, i) => {
                  const Icone = iconesJornada[i];
                  return (
                    <Reveal key={etapa.titulo} delayMs={i * 90}>
                      <li className="relative flex flex-col items-center text-center px-1">
                        <span className="relative z-10 flex items-center justify-center w-14 h-14 rounded-2xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/40 shadow-md mb-4">
                          <Icone className="w-5 h-5" />
                          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#C5A059] text-[#0B1526] text-[10px] font-extrabold flex items-center justify-center">
                            {i + 1}
                          </span>
                        </span>
                        <h3 className="text-sm font-bold text-[#0B1526] leading-snug">{etapa.titulo}</h3>
                        <p className="mt-2 text-[11px] text-slate-600 leading-relaxed">{etapa.texto}</p>
                        {i < C.jornada.etapas.length - 1 && (
                          <ArrowRight className="hidden xl:block absolute top-5 -right-2 w-3.5 h-3.5 text-[#C5A059]/80" />
                        )}
                      </li>
                    </Reveal>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Mobile / tablet: fluxo vertical */}
          <ol className="mt-10 lg:hidden space-y-0">
            {C.jornada.etapas.map((etapa, i) => {
              const Icone = iconesJornada[i];
              const ultimo = i === C.jornada.etapas.length - 1;
              return (
                <Reveal key={etapa.titulo} delayMs={i * 60}>
                  <li className="relative flex gap-4 pb-8 last:pb-0">
                    {!ultimo && (
                      <span className="absolute left-[1.35rem] top-12 bottom-0 w-px bg-[#E2DDD3]" />
                    )}
                    <span className="relative z-10 flex items-center justify-center w-11 h-11 rounded-xl bg-[#112038] text-[#D4AF37] border border-[#C5A059]/35 shrink-0">
                      <Icone className="w-4 h-4" />
                    </span>
                    <div className="pt-0.5 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-extrabold text-[#C5A059] tabular-nums">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <h3 className="text-sm font-bold text-[#0B1526]">{etapa.titulo}</h3>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{etapa.texto}</p>
                    </div>
                  </li>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
};
