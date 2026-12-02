import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  /** Título curto do painel (ex.: CMS) */
  titulo?: string;
  /** Se true, tenta reload automático uma vez em erro de chunk */
  autoReloadChunk?: boolean;
}

interface State {
  temErro: boolean;
  mensagem: string;
}

function ehErroDeChunk(msg: string): boolean {
  return (
    /Loading chunk/i.test(msg) ||
    /dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg)
  );
}

/**
 * Evita tela branca quando um painel lazy ou um render quebra.
 * Sem isto, qualquer falha de chunk (comum após deploy) derruba a árvore React.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { temErro: false, mensagem: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      temErro: true,
      mensagem: error?.message || 'Erro inesperado',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
    if (this.props.autoReloadChunk !== false && ehErroDeChunk(error.message)) {
      const key = 'eduhub:chunk-reload-boundary';
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        window.location.reload();
      }
    }
  }

  resetar = () => {
    this.setState({ temErro: false, mensagem: '' });
  };

  recarregar = () => {
    sessionStorage.removeItem('eduhub:chunk-reload');
    sessionStorage.removeItem('eduhub:chunk-reload-boundary');
    window.location.reload();
  };

  render() {
    if (!this.state.temErro) {
      return this.props.children;
    }

    return (
      <div className="min-h-[240px] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-[#E2DDD3] rounded-2xl p-6 text-center shadow-sm">
          <div className="mx-auto w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center mb-3">
            <AlertTriangle className="w-5 h-5 text-amber-700" />
          </div>
          <h2 className="text-sm font-bold text-[#0B1526]">
            {this.props.titulo ? `${this.props.titulo} — falha ao carregar` : 'Falha ao carregar'}
          </h2>
          <p className="mt-2 text-xs text-slate-500 leading-relaxed">
            A interface encontrou um erro (comum após uma atualização do site). Tente de novo ou
            atualize a página.
          </p>
          {this.state.mensagem && (
            <p className="mt-2 text-[10px] font-mono text-slate-400 break-all line-clamp-3">
              {this.state.mensagem}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2 justify-center">
            <button
              type="button"
              onClick={this.resetar}
              className="px-3 py-2 rounded-xl border border-[#D8D2C4] text-xs font-bold text-slate-700 hover:border-[#C5A059]"
            >
              Tentar novamente
            </button>
            <button
              type="button"
              onClick={this.recarregar}
              className="px-3 py-2 rounded-xl bg-[#112038] text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Atualizar página
            </button>
          </div>
        </div>
      </div>
    );
  }
}
