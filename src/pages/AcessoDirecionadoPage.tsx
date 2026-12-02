import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, GraduationCap, FileText, Send, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { conteudoApi, publicoApi } from '../services/api';
import { LogoMarca } from '../components/LogoMarca';
import { obterTokenRecaptcha } from '../helpers/recaptcha';

const verticalLabels: Record<string, string> = {
  educacao360: 'Educação 360°',
  saudeMentalAura: 'Módulo Aura — Saúde Mental',
  sinalizacaoEscolar: 'Sinalização Escolar',
  esgCompliance: 'ESG & Compliance',
};

const finalidadeLabels: Record<string, string> = {
  adesaoAta: 'Adesão à Ata de Registro de Preços',
  propostaTecnica: 'Proposta Técnica Personalizada',
  demonstracaoEvidencias: 'Demonstração de Evidências',
  termoReferencia: 'Termo de Referência',
};

type DadosAcesso = {
  nomeClienteAlvo: string;
  verticalEscolhida: string;
  finalidadeAcesso: string;
  contatoResponsavel?: string;
  urlRedirecionamento?: string | null;
};

function destinoValido(raw?: string | null): string | null {
  const texto = (raw ?? '').trim();
  if (!texto) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(texto) ? texto : `https://${texto}`);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url.toString();
  } catch {
    return null;
  }
}

export default function AcessoDirecionadoPage() {
  const { token } = useParams<{ token: string }>();
  const [searchParams] = useSearchParams();
  const jaContabilizado = searchParams.get('v') === '1';
  const [emailProposta, setEmailProposta] = useState('');
  const [enviandoProposta, setEnviandoProposta] = useState(false);
  const [propostaEnviada, setPropostaEnviada] = useState(false);
  const [redirecionando, setRedirecionando] = useState(false);
  const fluxoFeito = useRef(false);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['acesso', token],
    queryFn: async () => {
      const res = await conteudoApi.acesso(token!);
      return res.data.data as DadosAcesso;
    },
    enabled: !!token,
    retry: false,
  });

  useEffect(() => {
    if (!token || !data || fluxoFeito.current) return;
    fluxoFeito.current = true;

    const destino = destinoValido(data.urlRedirecionamento);
    if (destino) {
      setRedirecionando(true);
      // Redirect imediato; métrica em paralelo (QR usa /ir no servidor — este caminho é fallback web)
      if (!jaContabilizado) {
        void conteudoApi.registrarVisualizacaoAcesso(token).catch(() => undefined);
      }
      window.location.replace(destino);
      return;
    }

    if (!jaContabilizado) {
      void conteudoApi.registrarVisualizacaoAcesso(token).catch(() => undefined);
    }
  }, [token, data, jaContabilizado]);

  const solicitarProposta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !emailProposta.trim()) return;
    setEnviandoProposta(true);
    try {
      const recaptchaToken = await obterTokenRecaptcha('proposta');
      await publicoApi.proposta({
        nomeCliente: data.nomeClienteAlvo,
        emailContato: emailProposta.trim(),
        orgaoInteresse: data.nomeClienteAlvo,
        vertical: data.verticalEscolhida,
        finalidade: data.finalidadeAcesso,
        mensagem: `Solicitação via link direcionado (token ${token}).`,
        recaptchaToken,
      });
      setPropostaEnviada(true);
      toast.success('Proposta enfileirada. Você receberá o PDF por e-mail.');
    } catch {
      toast.error('Não foi possível gerar a proposta. Tente novamente.');
    } finally {
      setEnviandoProposta(false);
    }
  };

  if (isLoading || redirecionando) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7F4] gap-3 p-6">
        <p className="text-slate-600">
          {redirecionando ? 'Redirecionando para o destino...' : 'Carregando acesso personalizado...'}
        </p>
        {redirecionando && data?.urlRedirecionamento && (
          <a
            href={destinoValido(data.urlRedirecionamento) || data.urlRedirecionamento}
            className="inline-flex items-center gap-1 text-sm font-bold text-[#8C6B23] hover:underline"
          >
            <ExternalLink className="w-4 h-4" /> Clique aqui se não for redirecionado
          </a>
        )}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F7F4] p-8">
        <h1 className="text-xl font-bold text-[#0B1526]">Link inválido ou expirado</h1>
        <Link to="/" className="mt-4 text-[#8C6B23] font-bold hover:underline">Voltar ao site</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#F8F7F4] to-[#F4F1EA]">
      <meta name="robots" content="noindex,nofollow" />
      <header className="py-6 px-4 border-b border-[#E2DDD3] bg-white/80 backdrop-blur">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <LogoMarca variant="headerCapsule" />
          <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Acesso exclusivo</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C5A059]/15 border border-[#C5A059]/30 text-xs font-bold text-[#8C6B23] uppercase mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          Mídia direcionada
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1526]">
          Olá, {data.nomeClienteAlvo}
        </h1>
        <p className="mt-3 text-slate-600">
          Este conteúdo foi preparado exclusivamente para sua instituição.
        </p>

        <div className="mt-8 bg-white rounded-3xl border border-[#E2DDD3] p-6 sm:p-8 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Vertical</span>
            <p className="text-lg font-bold text-[#0B1526] flex items-center gap-2 mt-1">
              <GraduationCap className="w-5 h-5 text-[#C5A059]" />
              {verticalLabels[data.verticalEscolhida] || data.verticalEscolhida}
            </p>
          </div>
          <div>
            <span className="text-xs font-bold uppercase text-slate-400">Finalidade</span>
            <p className="text-base font-semibold text-[#112038] mt-1">
              {finalidadeLabels[data.finalidadeAcesso] || data.finalidadeAcesso}
            </p>
          </div>
          {data.contatoResponsavel && (
            <div>
              <span className="text-xs font-bold uppercase text-slate-400">Consultor responsável</span>
              <p className="text-base text-slate-700 mt-1">{data.contatoResponsavel}</p>
            </div>
          )}
        </div>

        <div className="mt-6 bg-white rounded-3xl border border-[#E2DDD3] p-6 shadow-sm">
          <h2 className="text-sm font-bold text-[#0B1526] flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C5A059]" />
            Solicitar proposta técnica em PDF
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Enviaremos o documento personalizado para o e-mail institucional informado.
          </p>
          {propostaEnviada ? (
            <p className="text-sm text-emerald-700 font-semibold">Proposta solicitada com sucesso.</p>
          ) : (
            <form onSubmit={solicitarProposta} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={emailProposta}
                onChange={(e) => setEmailProposta(e.target.value)}
                placeholder="gestor@orgao.gov.br"
                className="flex-1 px-3.5 py-2.5 border border-[#E2DDD3] rounded-xl text-sm"
              />
              <button
                type="submit"
                disabled={enviandoProposta}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#C5A059] text-[#0B1526] font-bold rounded-xl text-sm disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {enviandoProposta ? 'Enviando...' : 'Gerar PDF'}
              </button>
            </form>
          )}
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3">
          <Link
            to="/login?destino=restrito"
            className="flex-1 text-center py-3 bg-[#0B1526] text-white font-bold rounded-xl hover:bg-[#112038] transition-colors"
          >
            Acessar área restrita
          </Link>
          <Link
            to="/institucional"
            className="flex-1 text-center py-3 border border-[#C5A059] text-[#8C6B23] font-bold rounded-xl hover:bg-[#C5A059]/10 transition-colors"
          >
            Conhecer soluções
          </Link>
        </div>
      </main>
    </div>
  );
}
