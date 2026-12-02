import { HeaderNav } from '../components/HeaderNav';
import { Footer } from '../components/Footer';
import { SolucoesEcossistemaSection } from '../components/SolucoesEcossistemaSection';
import { EducacaoMatrizSection } from '../components/EducacaoMatrizSection';
import { CasesSection } from '../components/CasesSection';
import { EsgComplianceSection } from '../components/EsgComplianceSection';
import { useAuth } from '../context/AuthContext';
import { useContactModal } from '../context/ContactContext';
import { useNavigate } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { SOLUCOES_ECOSSISTEMA } from '../constants/solucoesEcossistema';

export default function InstitucionalPage() {
  const { usuario, logout } = useAuth();
  const { abrirContato } = useContactModal();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F7F4]">
      <SeoHead
        title={`${SOLUCOES_ECOSSISTEMA.titulo} | Acme Educação`}
        description={SOLUCOES_ECOSSISTEMA.subtitulo}
      />
      <HeaderNav
        secaoAtiva="inst"
        modoHub
        usuarioLogado={usuario}
        aoClicarAcessoRestrito={() => navigate(usuario ? '/restrito' : '/login?destino=restrito')}
        aoFazerLogout={logout}
        aoAbrirAdmin={() => navigate('/cms')}
        aoIrHome={() => navigate('/')}
        aoIrInstitucional={() => navigate('/institucional')}
        aoIrParceiros={() => navigate('/parceiros')}
        aoIrClientes={() => navigate('/clientes')}
        aoIrCms={() => navigate('/login?destino=cms')}
      />
      <main className="flex-1">
        <SolucoesEcossistemaSection />
        <EducacaoMatrizSection />
        <CasesSection aoAbrirAreaRestrita={() => navigate('/login')} />
        <EsgComplianceSection />
      </main>
      <Footer aoAbrirAreaRestrita={() => navigate('/login')} aoAbrirContato={abrirContato} aoIrHome={() => navigate('/')} />
    </div>
  );
}
