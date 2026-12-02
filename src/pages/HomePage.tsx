import React, { Suspense, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeaderNav } from '../components/HeaderNav';
import { Footer } from '../components/Footer';
import { HubNoticiasLayout } from '../components/HubNoticiasLayout';
import { popupNewsletterJaFoiVisto, marcarPopupNewsletterComoVisto } from '../helpers/newsletterPopup';
import { SeoHead } from '../components/SeoHead';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import { useAuth } from '../context/AuthContext';
import { destinoPosLoginInterno, isPerfilInterno } from '../lib/permissoes';
import { useContactModal } from '../context/ContactContext';
import { lazyRetry } from '../helpers/lazyRetry';

const LeadCapturePopup = lazyRetry(() =>
  import('../components/LeadCapturePopup').then((m) => ({ default: m.LeadCapturePopup }))
);

export default function HomePage() {
  const [popupLeadAberto, setPopupLeadAberto] = useState(false);
  const { usuario, logout } = useAuth();
  const { abrirContato } = useContactModal();
  const navigate = useNavigate();

  useEffect(() => {
    if (popupNewsletterJaFoiVisto()) return;

    const timer = setTimeout(() => {
      if (!popupNewsletterJaFoiVisto()) {
        setPopupLeadAberto(true);
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, []);

  const fecharPopupLead = () => {
    marcarPopupNewsletterComoVisto();
    setPopupLeadAberto(false);
  };

  const abrirLogin = () => {
    if (usuario && isPerfilInterno(usuario.perfilAcesso)) {
      navigate(destinoPosLoginInterno(usuario.perfilAcesso));
      return;
    }
    navigate(usuario ? '/restrito' : '/login?destino=restrito');
  };

  return (
    <div id="aplicativoAcmePrincipal" className="min-h-screen flex flex-col bg-[#F8F7F4] text-[#132A4A]">
      <SeoHead
        title="Acme Educação — Hub de Notícias & Educação 360°"
        description={TRAJETORIA_INSTITUCIONAL.metaDescricao}
        url={typeof window !== 'undefined' ? window.location.origin : undefined}
      />
      <HeaderNav
        secaoAtiva="hub"
        modoHub
        usuarioLogado={usuario}
        aoClicarAcessoRestrito={abrirLogin}
        aoFazerLogout={logout}
        aoAbrirAdmin={() => navigate('/cms')}
        aoIrHome={() => navigate('/')}
        aoIrInstitucional={() => navigate('/institucional')}
        aoIrParceiros={() => navigate('/parceiros')}
        aoIrClientes={() => navigate('/clientes')}
        aoIrCms={() => navigate('/login?destino=cms')}
      />

      <main id="conteudoPrincipalHub" className="flex-1 w-full">
        <HubNoticiasLayout aoAbrirInstitucional={() => navigate('/institucional')} />
      </main>

      <Footer
        aoAbrirAreaRestrita={abrirLogin}
        aoAbrirContato={abrirContato}
        aoIrHome={() => navigate('/')}
      />

      {popupLeadAberto && (
        <Suspense fallback={null}>
          <LeadCapturePopup aberto={popupLeadAberto} aoFechar={fecharPopupLead} />
        </Suspense>
      )}
    </div>
  );
}
