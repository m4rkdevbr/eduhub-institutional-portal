import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Award, 
  Mail, 
  MapPin, 
  Lock, 
} from 'lucide-react';
import { TRAJETORIA_INSTITUCIONAL } from '../constants/trajetoriaInstitucional';
import { LogoMarca } from './LogoMarca';

interface FooterProps {
  aoNavegarParaSecao?: (idSecao: string) => void;
  aoAbrirAreaRestrita: () => void;
  aoAbrirContato?: () => void;
  aoIrHome?: () => void;
}

const REDES = [
  { href: 'https://www.linkedin.com/', label: 'LinkedIn', short: 'in' },
  { href: 'https://www.instagram.com/', label: 'Instagram', short: 'ig' },
  { href: 'https://www.youtube.com/', label: 'YouTube', short: '▶' },
] as const;

export const Footer: React.FC<FooterProps> = ({
  aoNavegarParaSecao,
  aoAbrirAreaRestrita,
  aoAbrirContato,
  aoIrHome,
}) => {
  const navigate = useNavigate();

  const irSecao = (idSecao: string) => {
    if (aoNavegarParaSecao) {
      aoNavegarParaSecao(idSecao);
      return;
    }
    navigate(`/institucional#${idSecao}`);
  };

  return (
    <footer id="rodapePrincipal" className="bg-[#FAF8F3] text-[#0B1526] border-t border-[#E8E3D7] pt-14 pb-10 relative overflow-hidden">
      <div id="containerRodape" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#E8E3D7]">
          <div className="lg:col-span-4 space-y-3">
            <div 
              onClick={() => (aoIrHome ? aoIrHome() : irSecao('inicioSecao'))}
              className="cursor-pointer inline-block"
            >
              <LogoMarca variant="horizontal" size="md" />
            </div>

            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              {TRAJETORIA_INSTITUCIONAL.footerDescricao}
            </p>

            <div className="pt-1">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white border border-[#C5A059]/40 text-[10px] font-bold text-[#B88E3E] shadow-xs">
                <Award className="w-3 h-3 text-[#B88E3E]" />
                <span>{TRAJETORIA_INSTITUCIONAL.footerBadge}</span>
              </span>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1526]">
              Navegação
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-600 font-medium">
              <li>
                <button type="button" onClick={() => irSecao('inicioSecao')} className="hover:text-[#B88E3E] transition-colors cursor-pointer text-left uppercase text-[11px] tracking-wide">
                  Quem somos
                </button>
              </li>
              <li>
                <button type="button" onClick={() => irSecao('educacaoSecao')} className="hover:text-[#B88E3E] transition-colors cursor-pointer text-left uppercase text-[11px] tracking-wide font-bold text-[#0B1526]">
                  Soluções
                </button>
              </li>
              <li>
                <button type="button" onClick={() => irSecao('casesSecao')} className="hover:text-[#B88E3E] transition-colors cursor-pointer text-left uppercase text-[11px] tracking-wide">
                  Casos de sucesso
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/parceiros')} className="hover:text-[#B88E3E] transition-colors cursor-pointer text-left uppercase text-[11px] tracking-wide">
                  Parceiros
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#0B1526]">
              Redes
            </h4>
            <div className="flex items-center space-x-2.5 pt-1 text-[#0B1526]">
              {REDES.map((rede) => (
                <a
                  key={rede.label}
                  href={rede.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold hover:bg-[#C5A059] transition-colors"
                  title={rede.label}
                >
                  {rede.short}
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3 space-y-2 text-xs text-slate-600">
            <div className="flex items-start space-x-2">
              <MapPin className="w-3.5 h-3.5 text-[#B88E3E] flex-shrink-0 mt-0.5" />
              <span>Acme Educação • Atendimento Nacional</span>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="w-3.5 h-3.5 text-[#B88E3E] flex-shrink-0" />
              <a href="mailto:contato@acme-educacao.example" className="hover:text-[#B88E3E]">contato@acme-educacao.example</a>
            </div>
            <div className="flex items-center space-x-2">
              <Mail className="w-3.5 h-3.5 text-[#B88E3E] flex-shrink-0" />
              <a href="mailto:dpo@acme-educacao.example" className="hover:text-[#B88E3E]">dpo@acme-educacao.example</a>
            </div>
            
            <div className="pt-2 flex flex-wrap gap-2">
              {aoAbrirContato && (
                <button
                  type="button"
                  onClick={aoAbrirContato}
                  className="px-4 py-1.5 bg-[#0B1526] text-white rounded-full text-xs font-bold flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer"
                >
                  <Mail className="w-3 h-3" />
                  <span>Fale conosco</span>
                </button>
              )}
              <button
                id="botaoRodapeAcessoRestrito"
                type="button"
                onClick={aoAbrirAreaRestrita}
                className="px-4 py-1.5 bg-white border border-[#C5A059] hover:bg-[#C5A059]/10 rounded-full text-xs font-bold text-[#9A7228] flex items-center space-x-1.5 transition-all shadow-xs cursor-pointer"
              >
                <Lock className="w-3 h-3" />
                <span>Área Restrita (Login)</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
          <p>© 2001-2026 Acme Educação. Todos os direitos reservados.</p>
          <div className="flex items-center space-x-3">
            <button type="button" onClick={() => navigate('/institucional#esgComplianceSecao')} className="hover:text-slate-700 cursor-pointer">
              Termos e LGPD
            </button>
            <span>•</span>
            <a href="mailto:dpo@acme-educacao.example" className="hover:text-slate-700">Canal DPO</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
