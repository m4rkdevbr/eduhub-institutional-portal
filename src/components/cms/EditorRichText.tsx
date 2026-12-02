import React, { useCallback, useEffect, useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Link2, Heading2, Quote } from 'lucide-react';
import { sanitizarHtmlConteudo } from '../../helpers/conteudoArtigo';

interface EditorRichTextProps {
  valor: string;
  onChange: (html: string) => void;
  placeholder?: string;
  desabilitado?: boolean;
}

function BotaoToolbar({
  onClick,
  ativo,
  children,
  titulo,
}: {
  onClick: () => void;
  ativo?: boolean;
  children: React.ReactNode;
  titulo: string;
}) {
  return (
    <button
      type="button"
      title={titulo}
      onMouseDown={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`p-1.5 rounded-lg border text-[#0E1B33] transition-colors ${
        ativo ? 'bg-[#112038] text-white border-[#112038]' : 'bg-white border-[#E2DDD3] hover:border-[#C5A059]'
      }`}
    >
      {children}
    </button>
  );
}

export function EditorRichText({
  valor,
  onChange,
  placeholder = 'Escreva o conteúdo do artigo...',
  desabilitado = false,
}: EditorRichTextProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const ultimoValorRef = useRef(valor);

  useEffect(() => {
    const el = editorRef.current;
    if (!el || ultimoValorRef.current === valor) return;
    ultimoValorRef.current = valor;
    el.innerHTML = valor || '';
  }, [valor]);

  useEffect(() => {
    const el = editorRef.current;
    if (el) el.contentEditable = desabilitado ? 'false' : 'true';
  }, [desabilitado]);

  const emitirAlteracao = useCallback(() => {
    if (desabilitado) return;
    const html = editorRef.current?.innerHTML ?? '';
    const limpo = sanitizarHtmlConteudo(html);
    ultimoValorRef.current = limpo;
    onChange(limpo);
  }, [onChange, desabilitado]);

  const comando = (cmd: string, val?: string) => {
    if (desabilitado) return;
    document.execCommand(cmd, false, val);
    editorRef.current?.focus();
    emitirAlteracao();
  };

  const inserirLink = () => {
    if (desabilitado) return;
    const url = window.prompt('URL do link:');
    if (url) comando('createLink', url);
  };

  return (
    <div className={`border border-[#D8D2C4] rounded-xl overflow-hidden bg-white ${desabilitado ? 'opacity-70' : ''}`}>
      <div className="flex flex-wrap gap-1 p-2 border-b border-[#EAE6DC] bg-[#FAF8F3]">
        <BotaoToolbar titulo="Negrito" onClick={() => comando('bold')}>
          <Bold className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Itálico" onClick={() => comando('italic')}>
          <Italic className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Título" onClick={() => comando('formatBlock', 'h2')}>
          <Heading2 className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Citação" onClick={() => comando('formatBlock', 'blockquote')}>
          <Quote className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Lista" onClick={() => comando('insertUnorderedList')}>
          <List className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Lista numerada" onClick={() => comando('insertOrderedList')}>
          <ListOrdered className="w-3.5 h-3.5" />
        </BotaoToolbar>
        <BotaoToolbar titulo="Link" onClick={inserirLink}>
          <Link2 className="w-3.5 h-3.5" />
        </BotaoToolbar>
      </div>
      <div
        ref={editorRef}
        contentEditable={!desabilitado}
        suppressContentEditableWarning
        onInput={emitirAlteracao}
        onBlur={emitirAlteracao}
        data-placeholder={placeholder}
        className="editor-rich-text min-h-[220px] max-h-[480px] overflow-y-auto p-4 text-sm text-slate-800 leading-relaxed focus:outline-none prose prose-sm max-w-none"
      />
    </div>
  );
}
