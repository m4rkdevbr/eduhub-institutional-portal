import React, { useId, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Upload, Loader2, X, RefreshCw, Trash2, Images } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { adminApi, queryKeys } from '../../services/api';
import { MIDIA_UPLOAD_MAX_MB, MIDIA_UPLOAD_MAX_BYTES } from '../../constants/uploadMidia';

interface MidiaUploadFieldProps {
  label: string;
  valor: string;
  onChange: (url: string) => void;
  aceitarVideo?: boolean;
  dica?: string;
  /** Identificador único do campo (capa ≠ autor) para input file isolado */
  campoId?: string;
}

interface MidiaItem {
  nomeArquivo: string;
  url: string;
  tamanhoBytes: number;
  dataModificacao: string;
}

function urlEhPreviewavel(valor: string) {
  if (!valor) return false;
  if (valor.startsWith('/')) return true;
  try {
    const u = new URL(valor);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function ehVideo(valor: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(valor);
}

function formatarTamanho(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MidiaUploadField({
  label,
  valor,
  onChange,
  aceitarVideo = false,
  dica,
  campoId,
}: MidiaUploadFieldProps) {
  const autoId = useId();
  const inputId = campoId || autoId;
  const inputRef = useRef<HTMLInputElement>(null);
  const [enviando, setEnviando] = useState(false);
  const [galeriaAberta, setGaleriaAberta] = useState(false);

  const galeriaQuery = useQuery({
    queryKey: queryKeys.adminMidias,
    queryFn: async () => (await adminApi.listarMidias()).data.data as MidiaItem[],
    enabled: galeriaAberta,
    staleTime: 30_000,
  });

  const enviarArquivo = async (file: File) => {
    if (file.size > MIDIA_UPLOAD_MAX_BYTES) {
      toast.error(`Arquivo maior que ${MIDIA_UPLOAD_MAX_MB} MB`);
      return;
    }
    setEnviando(true);
    try {
      const { data } = await adminApi.uploadMidia(file);
      const url = data?.data?.url;
      if (!url || typeof url !== 'string') {
        toast.error('Resposta de upload inválida');
        return;
      }
      onChange(url);
      toast.success(valor ? 'Mídia alterada' : 'Arquivo enviado');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const msg =
          (err.response?.data as { message?: string; error?: string } | undefined)?.message ||
          (err.response?.data as { message?: string; error?: string } | undefined)?.error ||
          (err.code === 'ECONNABORTED' ? 'Tempo esgotado no upload — tente um arquivo menor ou rede mais estável' : null);
        toast.error(msg || 'Erro ao enviar arquivo');
      } else {
        toast.error('Erro ao enviar arquivo');
      }
    } finally {
      setEnviando(false);
    }
  };

  const excluirFoto = () => {
    if (!valor) return;
    if (!window.confirm('Excluir esta mídia? Você pode salvar depois para gravar a alteração.')) {
      return;
    }
    onChange('');
    toast.info('Mídia removida do formulário — clique em Salvar para confirmar');
  };

  const selecionarDaGaleria = (url: string) => {
    onChange(url);
    setGaleriaAberta(false);
    toast.success('Mídia selecionada da galeria');
  };

  const midiasGaleria = (galeriaQuery.data ?? []).filter((m) => {
    if (aceitarVideo) return true;
    return !ehVideo(m.url);
  });

  const mostrarPreview = urlEhPreviewavel(valor);
  const temMidia = Boolean(valor);

  return (
    <div className="space-y-1.5" data-campo-midia={inputId}>
      <label htmlFor={`url-${inputId}`} className="block text-xs font-semibold text-slate-700">
        {label}
      </label>
      {dica && <p className="text-[10px] text-slate-500">{dica}</p>}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          id={`url-${inputId}`}
          type="text"
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/midias/hub/cms/... ou URL https://"
          className="flex-1 px-3 py-2 border border-[#D8D2C4] rounded-xl text-xs"
          autoComplete="off"
        />
        <input
          ref={inputRef}
          id={`file-${inputId}`}
          type="file"
          accept={aceitarVideo ? 'image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm' : 'image/jpeg,image/png,image/webp,image/gif'}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void enviarArquivo(file);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          disabled={enviando}
          onClick={() => inputRef.current?.click()}
          className="px-3 py-2 rounded-xl border border-[#C5A059] text-[#8C6B23] text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60"
        >
          {enviando ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : temMidia ? (
            <RefreshCw className="w-3.5 h-3.5" />
          ) : (
            <Upload className="w-3.5 h-3.5" />
          )}
          {temMidia ? 'Alterar' : 'Upload'}
        </button>
        <button
          type="button"
          disabled={enviando}
          onClick={() => setGaleriaAberta(true)}
          className="px-3 py-2 rounded-xl border border-[#D8D2C4] text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60 hover:border-[#C5A059]"
        >
          <Images className="w-3.5 h-3.5" />
          Galeria
        </button>
        {temMidia ? (
          <button
            type="button"
            disabled={enviando}
            onClick={excluirFoto}
            title="Excluir mídia deste campo"
            className="px-3 py-2 rounded-xl border border-red-200 text-red-700 text-xs font-bold inline-flex items-center justify-center gap-1 shrink-0 disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Excluir
          </button>
        ) : null}
      </div>
      {mostrarPreview && (
        <div className="mt-2 relative rounded-lg overflow-hidden border border-[#EAE6DC] bg-[#FAF9F6] max-w-xs group">
          {aceitarVideo && ehVideo(valor) ? (
            <video src={valor} className="w-full h-28 object-cover" controls muted playsInline />
          ) : (
            <img src={valor} alt="" className="w-full h-28 object-cover" />
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
            <button
              type="button"
              disabled={enviando}
              onClick={() => inputRef.current?.click()}
              className="px-2.5 py-1.5 rounded-lg bg-white text-[#8C6B23] text-[10px] font-bold inline-flex items-center gap-1 shadow"
            >
              <RefreshCw className="w-3 h-3" /> Alterar
            </button>
            <button
              type="button"
              disabled={enviando}
              onClick={() => setGaleriaAberta(true)}
              className="px-2.5 py-1.5 rounded-lg bg-white text-slate-700 text-[10px] font-bold inline-flex items-center gap-1 shadow"
            >
              <Images className="w-3 h-3" /> Galeria
            </button>
            <button
              type="button"
              disabled={enviando}
              onClick={excluirFoto}
              className="px-2.5 py-1.5 rounded-lg bg-white text-red-700 text-[10px] font-bold inline-flex items-center gap-1 shadow"
            >
              <X className="w-3 h-3" /> Excluir
            </button>
          </div>
          <p className="px-2 py-1 text-[9px] text-slate-500 bg-white/90">
            Até {MIDIA_UPLOAD_MAX_MB} MB · JPG, PNG, WebP, GIF{aceitarVideo ? ', MP4, WebM' : ''}
          </p>
        </div>
      )}
      {!temMidia && (
        <p className="text-[9px] text-slate-400">
          Upload novo ou escolha na Galeria (aba Mídias) · máx. {MIDIA_UPLOAD_MAX_MB} MB
        </p>
      )}

      {galeriaAberta && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Galeria de mídias"
          onClick={() => setGaleriaAberta(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[80vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#EAE6DC]">
              <div>
                <h4 className="text-sm font-bold text-[#0E1B33]">Galeria de mídias</h4>
                <p className="text-[10px] text-slate-500">Arquivos já enviados em /midias/hub/cms</p>
              </div>
              <button
                type="button"
                onClick={() => setGaleriaAberta(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
                aria-label="Fechar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              {galeriaQuery.isLoading && (
                <p className="text-xs text-slate-500 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Carregando galeria...
                </p>
              )}
              {galeriaQuery.isError && (
                <button
                  type="button"
                  onClick={() => galeriaQuery.refetch()}
                  className="text-xs text-red-600 font-bold"
                >
                  Erro ao carregar — tentar novamente
                </button>
              )}
              {!galeriaQuery.isLoading && midiasGaleria.length === 0 && (
                <p className="text-xs text-slate-500 text-center py-8">
                  Nenhuma mídia na galeria. Envie arquivos na aba Mídias do CMS.
                </p>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {midiasGaleria.map((m) => (
                  <button
                    key={m.nomeArquivo}
                    type="button"
                    onClick={() => selecionarDaGaleria(m.url)}
                    className={`text-left rounded-xl border overflow-hidden hover:border-[#C5A059] transition-colors ${
                      valor === m.url ? 'border-[#C5A059] ring-2 ring-[#C5A059]/30' : 'border-[#EAE6DC]'
                    }`}
                  >
                    <div className="aspect-video bg-[#FAF9F6]">
                      {ehVideo(m.url) ? (
                        <video src={m.url} className="w-full h-full object-cover" muted playsInline preload="metadata" />
                      ) : (
                        <img src={m.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                      )}
                    </div>
                    <div className="px-2 py-1.5">
                      <p className="text-[9px] font-semibold text-slate-700 truncate">{m.nomeArquivo}</p>
                      <p className="text-[9px] text-slate-400">{formatarTamanho(m.tamanhoBytes)}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
