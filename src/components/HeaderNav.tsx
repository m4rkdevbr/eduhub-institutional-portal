import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Menu, X, LayoutGrid } from 'lucide-react';
import { UsuarioSessao } from '../types';
import { LogoMarca } from './LogoMarca';
import { isPerfilInterno, temPermissao } from '../lib/permissoes';

interface HeaderNavProps {
  secaoAtiva?: string;
  modoHub?: boolean;
  aoNavegarParaSecao?: (idSecao: string) => void;
  usuarioLogado: UsuarioSessao | null;
  aoClicarAcessoRestrito: () => void;
  aoFazerLogout: () => void;
  aoAbrirAdmin?: () => void;
  aoIrHome?: () => void;
  aoIrInstitucional?: () => void;
  aoIrParceiros?: () => void;
  aoIrClientes?: () => void;
  aoIrCms?: () => void;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  secaoAtiva = 'hub',
  modoHub = false,
  aoNavegarParaSecao,
  usuarioLogado,
  aoClicarAcessoRestrito,
  aoFazerLogout,
  aoAbrirAdmin,
  aoIrHome,
  aoIrInstitucional,
  aoIrParceiros,
  aoIrClientes,
  aoIrCms,
}) => {
  const navigate = useNavigate();
  const [menuMobileAberto, setMenuMobileAberto] = useState<boolean>(false);

  const itensNavegacaoHub = [
    { id: 'hub', label: 'HUB', action: aoIrHome },
    { id: 'inst', label: 'SOLUÇÕES', action: aoIrInstitucional },
    { id: 'parceiro', label: 'PARCEIROS', action: aoIrParceiros },
    { id: 'cliente', label: 'CLIENTES', action: aoIrClientes },
  ] as const;

  type ItemHub = (typeof itensNavegacaoHub)[number];

  const classeItemMenu = (ativo: boolean) =>
    `text-[11px] xl:text-xs font-bold uppercase tracking-[0.14em] transition-all whitespace-nowrap ${
      ativo
        ? 'text-[#0B1526] border-b-2 border-[#C5A059] pb-1'
        : 'text-slate-600 hover:text-[#B88E3E]'
    }`;

  const renderItemHubDesktop = (item: ItemHub) => (
    <button
      key={item.id}
      type="button"
      onClick={() => handleNavHub(item.id, item.action)}
      className={`${classeItemMenu(secaoAtiva === item.id)} cursor-pointer`}
    >
      {item.label}
    </button>
  );

  const renderItemHubMobile = (item: ItemHub) => (
    <button
      key={item.id}
      type="button"
      onClick={() => handleNavHub(item.id, item.action)}
      className="text-left py-2 px-3 rounded-xl text-sm font-bold text-[#0B1526] hover:bg-[#C5A059]/10 w-full"
    >
      {item.label}
    </button>
  );

  const itensNavegacaoLegacy = [
    { idItem: 'inicioSecao', label: 'INÍCIO', target: 'inicioSecao' },
    { idItem: 'educacaoSecao', label: 'PRODUTOS', target: 'educacaoSecao' },
    { idItem: 'casesSecao', label: 'CASES', target: 'casesSecao' },
    { idItem: 'hubConteudoSecao', label: 'CONTEÚDO', target: 'hubConteudoSecao' },
    { idItem: 'esgComplianceSecao', label: 'CONTATO', target: 'esgComplianceSecao' },
  ];

  const handleNavHub = (id: string, action?: () => void) => {
    action?.();
    setMenuMobileAberto(false);
  };

  const handleNavegacao = (idSecao: string) => {
    aoNavegarParaSecao?.(idSecao);
    setMenuMobileAberto(false);
  };

  return (
    <>
      <header id="cabecalhoPrincipal" className="fixed top-0 left-0 right-0 z-50 w-full pointer-events-none">
        <div
          id="capsulaNavegacao"
          className="capsula-navegacao capsula-navegacao--full relative w-full backdrop-blur-xl border-b border-[#E8E3D7]/90 px-4 sm:px-6 lg:px-8 xl:px-10 h-[var(--nav-capsule-h)] overflow-hidden grid grid-cols-[minmax(220px,auto)_1fr_auto] items-center gap-3 sm:gap-6 lg:gap-8 pointer-events-auto"
        >
          <div
            id="logoAcmePrincipal"
            onClick={() => (modoHub ? aoIrHome?.() : handleNavegacao('inicioSecao'))}
            className="cursor-pointer transition-transform hover:scale-[1.01] active:scale-[0.99] shrink-0 flex items-center h-full min-h-0 min-w-0 self-stretch"
            title="Acme Educação"
          >
            <LogoMarca variant="headerCapsule" />
          </div>

          <nav id="menuNavegacaoDesktop" className="hidden lg:flex items-center justify-center gap-4 xl:gap-7 min-w-0 flex-wrap">
            {modoHub
              ? itensNavegacaoHub.map(renderItemHubDesktop)
              : itensNavegacaoLegacy.map((item) => (
                  <button
                    key={item.idItem}
                    id={`linkNav${item.idItem}`}
                    onClick={() => handleNavegacao(item.target)}
                    className={`text-[11px] xl:text-xs font-bold uppercase tracking-[0.14em] transition-all cursor-pointer whitespace-nowrap ${
                      secaoAtiva === item.target
                        ? 'text-[#0B1526] border-b-2 border-[#C5A059] pb-1'
                        : 'text-slate-600 hover:text-[#B88E3E]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
          </nav>

          <div id="blocoAcaoAcessoRestrito" className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
            {usuarioLogado ? (
              <div id="perfilUsuarioConectado" className="hidden sm:flex items-center gap-2 bg-[#FAF8F3] border border-[#C5A059]/40 rounded-full px-3.5 py-1.5 shadow-xs max-w-[280px]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse flex-shrink-0" />
                <span className="text-xs font-bold text-[#0B1526] truncate">
                  {usuarioLogado.nomeCompleto.split(' ')[0]}
                </span>
                <button
                  id="botaoPainelDireto"
                  type="button"
                  onClick={aoClicarAcessoRestrito}
                  className="text-[11px] font-bold text-[#B88E3E] hover:underline flex-shrink-0"
                >
                  Painel
                </button>
                {isPerfilInterno(usuarioLogado.perfilAcesso) && (
                  <>
                    {temPermissao(usuarioLogado.perfilAcesso, 'cms.ver') && aoAbrirAdmin && (
                    <button type="button" onClick={aoAbrirAdmin} className="text-[10px] font-bold text-[#0B1526] hover:underline flex-shrink-0">
                      CMS
                    </button>
                    )}
                    {temPermissao(usuarioLogado.perfilAcesso, 'admin.acessar') && (
                    <button type="button" onClick={() => navigate('/admin')} className="text-[10px] font-bold text-[#8C6B23] hover:underline flex-shrink-0">
                      Admin
                    </button>
                    )}
                  </>
                )}
                <button id="botaoSairSessao" type="button" onClick={aoFazerLogout} className="text-[10px] text-slate-400 hover:text-red-500 flex-shrink-0">
                  Sair
                </button>
              </div>
            ) : (
              <>
                {aoIrCms && (
                  <button
                    id="botaoAcessoCmsHeader"
                    type="button"
                    onClick={aoIrCms}
                    className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.12em] border border-[#112038]/20 text-[#112038] hover:bg-[#112038]/5 transition-all cursor-pointer"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>CMS</span>
                  </button>
                )}
                <button
                  id="botaoLoginAreaRestrita"
                  type="button"
                  onClick={aoClicarAcessoRestrito}
                  className="hidden sm:inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] border border-[#C5A059] text-[#9A7228] hover:bg-[#C5A059]/10 transition-all active:scale-95 cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Entrar</span>
                </button>
              </>
            )}

            <button
              id="botaoToggleMenuMobile"
              type="button"
              onClick={() => setMenuMobileAberto(!menuMobileAberto)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:text-[#B88E3E] hover:bg-slate-100 transition-colors"
              aria-label={menuMobileAberto ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={menuMobileAberto}
            >
              {menuMobileAberto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {menuMobileAberto && (
          <div className="lg:hidden fixed inset-x-0 top-[var(--nav-capsule-h)] z-50 w-full capsula-navegacao capsula-navegacao--full capsula-navegacao--dropdown backdrop-blur-xl border-b border-[#E8E3D7] px-4 py-4 shadow-lg animate-fadeIn pointer-events-auto">
            <nav className="flex flex-col gap-2">
              {modoHub
                ? itensNavegacaoHub.map(renderItemHubMobile)
                : itensNavegacaoLegacy.map((item) => (
                    <button key={item.idItem} type="button" onClick={() => handleNavegacao(item.target)} className="text-left py-2 px-3 rounded-xl text-sm font-bold text-[#0B1526] hover:bg-[#C5A059]/10">
                      {item.label}
                    </button>
                  ))}
              {aoIrCms && !usuarioLogado && (
                <button type="button" onClick={() => { aoIrCms(); setMenuMobileAberto(false); }} className="py-2.5 px-3 rounded-xl text-sm font-bold border border-[#112038]/20 text-[#112038] flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4" /> CMS Editorial
                </button>
              )}
              {usuarioLogado && (
                <>
                  <button type="button" onClick={() => { aoClicarAcessoRestrito(); setMenuMobileAberto(false); }} className="py-2.5 px-3 rounded-xl text-sm font-bold border border-[#C5A059] text-[#9A7228] flex items-center gap-2">
                    <Lock className="w-4 h-4" /> Painel
                  </button>
                  {isPerfilInterno(usuarioLogado.perfilAcesso) && (
                    <>
                      {temPermissao(usuarioLogado.perfilAcesso, 'cms.ver') && (
                      <button type="button" onClick={() => { aoAbrirAdmin?.(); setMenuMobileAberto(false); }} className="py-2.5 px-3 rounded-xl text-sm font-bold border border-[#112038]/20 text-[#112038]">
                        CMS Editorial
                      </button>
                      )}
                      {temPermissao(usuarioLogado.perfilAcesso, 'admin.acessar') && (
                      <button type="button" onClick={() => { navigate('/admin'); setMenuMobileAberto(false); }} className="py-2.5 px-3 rounded-xl text-sm font-bold border border-[#C5A059]/40 text-[#8C6B23]">
                        Admin Operacional
                      </button>
                      )}
                    </>
                  )}
                  <button type="button" onClick={() => { aoFazerLogout(); setMenuMobileAberto(false); }} className="py-2.5 px-3 rounded-xl text-sm font-bold text-red-600">
                    Sair
                  </button>
                </>
              )}
              {!usuarioLogado && (
                <button type="button" onClick={aoClicarAcessoRestrito} className="mt-2 py-2.5 px-3 rounded-xl text-sm font-bold border border-[#C5A059] text-[#9A7228] flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Entrar
                </button>
              )}
            </nav>
          </div>
        )}
      </header>

      <div id="espacadorHeaderFixo" className="h-[var(--nav-capsule-h)] shrink-0" aria-hidden />
    </>
  );
};
