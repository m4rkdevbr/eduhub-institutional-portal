import React from 'react';
import logoAzulHorizontal from '../assets/logo-azul-horizontal.svg';
import logoBrancaHorizontal from '../assets/logo-branca-horizontal.svg';

interface LogoMarcaProps {
  variant?: 'horizontal' | 'vertical' | 'symbol' | 'badge' | 'headerCapsule';
  theme?: 'dark' | 'light' | 'goldOnly';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  /** @deprecated Mantido por compatibilidade; não aplica mais halo dourado. */
  withGoldenGlow?: boolean;
}

const altTextoLogo = 'Acme Educação';

const alturasLogo = {
  xs: 'h-8',
  sm: 'h-10 sm:h-11',
  md: 'h-11 sm:h-12',
  lg: 'h-14 sm:h-[3.75rem]',
  xl: 'h-16 sm:h-20',
};

const largurasMaxLogo = {
  xs: 'max-w-[140px]',
  sm: 'max-w-[180px]',
  md: 'max-w-[220px]',
  lg: 'max-w-[280px]',
  xl: 'max-w-[320px]',
};

export const LogoMarca: React.FC<LogoMarcaProps> = ({
  variant = 'horizontal',
  theme = 'light',
  size = 'md',
  className = '',
}) => {
  const usarLogoBranca = theme === 'dark';
  const srcLogo = usarLogoBranca ? logoBrancaHorizontal : logoAzulHorizontal;
  const alturaClasse = alturasLogo[size];
  const larguraClasse = largurasMaxLogo[size];

  const LogoImagem = ({ classeExtra = '' }: { classeExtra?: string }) => (
    <img
      src={srcLogo}
      alt={altTextoLogo}
      className={`${alturaClasse} ${larguraClasse} w-auto object-contain object-left select-none bg-transparent ${classeExtra}`}
      draggable={false}
    />
  );

  if (variant === 'symbol') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <LogoImagem classeExtra="h-9 w-auto max-w-[72px] sm:h-10 sm:max-w-[80px]" />
      </div>
    );
  }

  if (variant === 'headerCapsule') {
    return (
      <div className={`logo-wrap shrink-0 min-h-0 ${className}`}>
        <img
          src={logoAzulHorizontal}
          alt={altTextoLogo}
          className="logo-header-nav-img logo-header-nav-img--azul select-none bg-transparent"
          draggable={false}
        />
      </div>
    );
  }

  if (variant === 'vertical') {
    return (
      <div
        className={`flex flex-col items-center justify-center text-center p-6 rounded-2xl bg-white/90 backdrop-blur-md border border-[#0B1526]/10 shadow-lg ${className}`}
      >
        <LogoImagem classeExtra="h-14 sm:h-16 max-w-[260px]" />
      </div>
    );
  }

  if (variant === 'horizontal' || variant === 'badge') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <LogoImagem />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center justify-center ${className}`}>
      <LogoImagem />
    </div>
  );
};