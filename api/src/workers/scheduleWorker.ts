import { processarCampanhasAgendadas } from '../services/newsletterDisparo.js';
import { buscarPostsInstagramGraph, sincronizarCacheInstagram } from '../lib/instagramGraph.js';

const INTERVALO_MS = 60_000;

export function iniciarAgendadorCampanhas() {
  const tick = async () => {
    try {
      const total = await processarCampanhasAgendadas();
      if (total > 0) console.log(`[Scheduler] ${total} campanha(s) processada(s)`);
    } catch (e) {
      console.error('[Scheduler] Erro campanhas agendadas', e);
    }
  };

  void tick();
  return setInterval(tick, INTERVALO_MS);
}

export function iniciarSyncInstagramAutomatico() {
  if (process.env.INSTAGRAM_AUTO_SYNC !== 'true') return null;

  const tick = async () => {
    try {
      const posts = await buscarPostsInstagramGraph(12);
      const total = await sincronizarCacheInstagram(posts);
      console.log(`[Instagram] Sync automático: ${total} posts`);
    } catch (e) {
      console.error('[Instagram] Falha sync automático', e);
    }
  };

  void tick();
  const intervaloHoras = Number(process.env.INSTAGRAM_SYNC_INTERVAL_HOURS ?? 6);
  return setInterval(tick, intervaloHoras * 60 * 60 * 1000);
}
