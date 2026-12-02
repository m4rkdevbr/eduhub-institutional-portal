import { useQuery } from '@tanstack/react-query';
import { Handshake, ExternalLink } from 'lucide-react';
import { HeaderNav } from '../components/HeaderNav';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { useContactModal } from '../context/ContactContext';
import { useNavigate } from 'react-router-dom';
import { conteudoApi, queryKeys } from '../services/api';

interface ParceiroApi {
  idParceiro: string;
  nomeParceiro: string;
  descricaoCurta?: string | null;
  logoUrl?: string | null;
  siteUrl?: string | null;
}

export default function ParceirosPage() {
  const { usuario, logout } = useAuth();
  const { abrirContato } = useContactModal();
  const navigate = useNavigate();

  const { data: parceiros, isLoading } = useQuery({
    queryKey: queryKeys.parceiros,
    queryFn: async () => (await conteudoApi.parceiros()).data.data as ParceiroApi[],
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
      <HeaderNav
        secaoAtiva="parceiro"
        modoHub
        usuarioLogado={usuario}
        aoClicarAcessoRestrito={() => navigate(usuario ? '/restrito' : '/login')}
        aoFazerLogout={logout}
        aoAbrirAdmin={() => navigate('/cms')}
        aoIrHome={() => navigate('/')}
        aoIrInstitucional={() => navigate('/institucional')}
        aoIrParceiros={() => navigate('/parceiros')}
        aoIrClientes={() => navigate('/clientes')}
      />
      <main id="parceirosSecao" className="flex-1">
        <div className="py-12 sm:py-16 bg-[#112038] text-white text-center px-4 border-b border-[#C5A059]/20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162846] border border-[#C5A059]/30 text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider mb-4">
            <Handshake className="w-3.5 h-3.5" />
            Ecossistema Acme
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Parceiros Institucionais</h1>
          <p className="text-sm text-slate-300 mt-3 max-w-2xl mx-auto leading-relaxed">
            Rede de organizações que coconstrói soluções em educação, inclusão e gestão por evidências com a Acme.
          </p>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {isLoading && <p className="text-sm text-slate-500 text-center">Carregando parceiros...</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {(parceiros ?? []).map((p) => (
              <article
                key={p.idParceiro}
                className="bg-white border border-[#E2DDD3] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                {p.logoUrl ? (
                  <img src={p.logoUrl} alt={p.nomeParceiro} className="h-12 object-contain mb-4" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#112038]/5 flex items-center justify-center mb-4">
                    <Handshake className="w-6 h-6 text-[#C5A059]" />
                  </div>
                )}
                <h2 className="text-base font-bold text-[#0B1526]">{p.nomeParceiro}</h2>
                {p.descricaoCurta && (
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.descricaoCurta}</p>
                )}
                {p.siteUrl && (
                  <a
                    href={p.siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 mt-4 text-[11px] font-bold text-[#8C6B23] hover:underline"
                  >
                    Visitar site <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </article>
            ))}
          </div>
          {!isLoading && !(parceiros?.length) && (
            <p className="text-center text-sm text-slate-500">Nenhum parceiro publicado no momento.</p>
          )}
        </div>
      </main>
      <Footer
        aoAbrirAreaRestrita={() => navigate('/login')}
        aoAbrirContato={abrirContato}
        aoIrHome={() => navigate('/')}
      />
    </div>
  );
}
