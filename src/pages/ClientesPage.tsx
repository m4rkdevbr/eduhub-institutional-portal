import { useQuery } from '@tanstack/react-query';
import { Building2, MapPin, Award } from 'lucide-react';
import { HeaderNav } from '../components/HeaderNav';
import { Footer } from '../components/Footer';
import { CasesSection } from '../components/CasesSection';
import { useAuth } from '../context/AuthContext';
import { useContactModal } from '../context/ContactContext';
import { useNavigate } from 'react-router-dom';
import { conteudoApi, queryKeys } from '../services/api';

interface ClienteApi {
  idCliente: string;
  nomeCliente: string;
  tipoEntidade: string;
  localizacao?: string | null;
  uf?: string | null;
  logoUrl?: string | null;
}

const tipoLabel: Record<string, string> = {
  publica: 'Setor Público',
  privada: 'Rede Privada',
  consorcio: 'Consórcio',
};

export default function ClientesPage() {
  const { usuario, logout } = useAuth();
  const { abrirContato } = useContactModal();
  const navigate = useNavigate();

  const { data: clientes } = useQuery({
    queryKey: queryKeys.clientes,
    queryFn: async () => (await conteudoApi.clientes()).data.data as ClienteApi[],
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
      <HeaderNav
        secaoAtiva="cliente"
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
      <main id="clientesSecao" className="flex-1">
        <div className="py-12 sm:py-16 bg-[#112038] text-white text-center px-4 border-b border-[#C5A059]/20">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#162846] border border-[#C5A059]/30 text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider mb-4">
            <Building2 className="w-3.5 h-3.5" />
            Redes Atendidas
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">Clientes &amp; Redes Parceiras</h1>
          <p className="text-sm text-slate-300 mt-3 max-w-2xl mx-auto leading-relaxed">
            Prefeituras, redes privadas e consórcios que confiam na Acme para diagnóstico, inclusão e gestão por evidências.
          </p>
        </div>

        {(clientes?.length ?? 0) > 0 && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h2 className="text-sm font-bold text-[#0B1526] uppercase tracking-wider mb-4 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#C5A059]" />
              Clientes em destaque
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {clientes!.map((c) => (
                <div
                  key={c.idCliente}
                  className="bg-white border border-[#E2DDD3] rounded-2xl p-5 flex gap-4 items-start"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#FAF8F3] border border-[#E2DDD3] flex items-center justify-center shrink-0 overflow-hidden">
                    {c.logoUrl ? (
                      <img src={c.logoUrl} alt="" className="w-full h-full object-contain p-1" />
                    ) : (
                      <Building2 className="w-5 h-5 text-[#112038]" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1526]">{c.nomeCliente}</h3>
                    <p className="text-[10px] font-bold text-[#8C6B23] uppercase mt-1">
                      {tipoLabel[c.tipoEntidade] ?? c.tipoEntidade}
                    </p>
                    {(c.localizacao || c.uf) && (
                      <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {[c.localizacao, c.uf].filter(Boolean).join(' • ')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <CasesSection aoAbrirAreaRestrita={() => navigate('/login?destino=restrito')} />
      </main>
      <Footer
        aoAbrirAreaRestrita={() => navigate('/login')}
        aoAbrirContato={abrirContato}
        aoIrHome={() => navigate('/')}
      />
    </div>
  );
}
