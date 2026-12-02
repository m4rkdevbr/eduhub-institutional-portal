import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Instagram, RefreshCw, Upload, CloudDownload, CalendarClock } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi, conteudoApi, queryKeys } from '../../services/api';

const exemploJson = `[
  {
    "id": "post-instagram-001",
    "caption": "Legenda do post",
    "mediaUrl": "/midias/hub/instagram/post1.png",
    "permalink": "https://instagram.com/p/exemplo"
  }
]`;

export function InstagramCmsPanel() {
  const queryClient = useQueryClient();
  const [jsonInput, setJsonInput] = useState(exemploJson);

  const previewQuery = useQuery({
    queryKey: queryKeys.instagram,
    queryFn: async () => {
      const res = await conteudoApi.instagram();
      return res.data.data as { id: string; caption: string; mediaUrl: string; permalink: string }[];
    },
  });

  const syncMutation = useMutation({
    mutationFn: (posts: object[]) => adminApi.syncInstagram(posts),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.instagram });
      toast.success(`${res.data.total ?? 'Posts'} sincronizados com sucesso`);
    },
    onError: () => toast.error('Erro ao sincronizar — verifique o JSON'),
  });

  const graphSyncMutation = useMutation({
    mutationFn: () => adminApi.syncInstagramGraph(12),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.instagram });
      toast.success(`${res.data.total} posts importados via Graph API`);
    },
    onError: (err: { response?: { data?: { message?: string } } }) => {
      toast.error(err.response?.data?.message ?? 'Falha na Graph API — verifique tokens no .env');
    },
  });

  const sincronizar = () => {
    try {
      const posts = JSON.parse(jsonInput);
      if (!Array.isArray(posts) || posts.length === 0) {
        toast.info('Informe um array JSON com pelo menos um post');
        return;
      }
      for (const p of posts) {
        if (!p.id || !p.caption || !p.mediaUrl || !p.permalink) {
          toast.error('Cada post precisa de: id, caption, mediaUrl, permalink');
          return;
        }
      }
      syncMutation.mutate(posts);
    } catch {
      toast.error('JSON inválido');
    }
  };

  const postsCache = previewQuery.data ?? [];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <div className="xl:col-span-5 space-y-4">
        <div className="bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Instagram className="w-5 h-5 text-[#C5A059]" />
            <h3 className="text-sm font-bold text-[#0E1B33]">Graph API (automático)</h3>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Busca posts da conta Business/Creator via Meta Graph API. Configure{' '}
            <code className="text-[10px] bg-slate-100 px-1 rounded">INSTAGRAM_ACCESS_TOKEN</code> e{' '}
            <code className="text-[10px] bg-slate-100 px-1 rounded">INSTAGRAM_BUSINESS_ACCOUNT_ID</code> no .env da API.
            Sync automático opcional: <code className="text-[10px]">INSTAGRAM_AUTO_SYNC=true</code>.
          </p>
          <button
            type="button"
            onClick={() => graphSyncMutation.mutate()}
            disabled={graphSyncMutation.isPending}
            className="w-full py-2.5 rounded-xl bg-[#112038] text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <CloudDownload className="w-3.5 h-3.5" />
            {graphSyncMutation.isPending ? 'Sincronizando...' : 'Sincronizar via Graph API'}
          </button>
        </div>

        <div className="bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-[#0E1B33]">Sync manual (JSON)</h3>
          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={10}
            className="w-full px-3 py-2 border rounded-xl text-xs font-mono text-[#0E1B33] focus:outline-none focus:border-[#C5A059]"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={sincronizar}
            disabled={syncMutation.isPending}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white text-xs font-bold inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            {syncMutation.isPending ? 'Sincronizando...' : 'Importar JSON'}
          </button>
        </div>
      </div>

      <div className="xl:col-span-7 bg-white border border-[#D8D2C4] rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-[#0E1B33]">Cache atual ({postsCache.length})</h3>
          <button type="button" onClick={() => previewQuery.refetch()} className="p-2 rounded-lg border hover:bg-slate-50">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto">
          {postsCache.map((post) => (
            <div key={post.id} className="border border-[#EAE6DC] rounded-xl overflow-hidden">
              <img src={post.mediaUrl} alt="" className="w-full aspect-square object-cover bg-[#F4F1EA]" />
              <p className="p-2 text-[10px] text-slate-600 line-clamp-3">{post.caption}</p>
            </div>
          ))}
        </div>
        {postsCache.length === 0 && !previewQuery.isLoading && (
          <p className="text-sm text-slate-500 text-center py-12">Nenhum post no cache. Sincronize à esquerda.</p>
        )}
      </div>
    </div>
  );
}
