import 'dotenv/config';
import { iniciarNewsletterWorker } from './workers/newsletterWorker.js';
import { iniciarPdfWorker } from './workers/pdfWorker.js';
import { iniciarAgendadorCampanhas, iniciarSyncInstagramAutomatico } from './workers/scheduleWorker.js';
import { limparRefreshTokensAntigos } from './lib/refreshSession.js';

iniciarNewsletterWorker();
iniciarPdfWorker();
iniciarAgendadorCampanhas();
iniciarSyncInstagramAutomatico();

void limparRefreshTokensAntigos().catch((e) => {
  console.warn('[Worker] Limpeza de refresh tokens falhou:', e instanceof Error ? e.message : e);
});
setInterval(() => {
  void limparRefreshTokensAntigos().catch(() => undefined);
}, 24 * 60 * 60 * 1000);

console.log('[Worker] Processos BullMQ e agendadores ativos');
