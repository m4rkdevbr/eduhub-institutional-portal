import { Worker } from 'bullmq';
import { getRedisConnection } from '../lib/redis.js';
import { PDF_QUEUE_NAME, type PdfJobData } from '../lib/pdfQueue.js';
import { processarJobPdf } from '../services/pdfJob.js';

export function iniciarPdfWorker() {
  const connection = getRedisConnection();
  if (!connection) {
    console.warn('[Worker] REDIS_URL não configurado — worker PDF não iniciado');
    return null;
  }

  const worker = new Worker<PdfJobData>(
    PDF_QUEUE_NAME,
    async (job) => {
      await processarJobPdf(job.data);
    },
    { connection, concurrency: 2 }
  );

  worker.on('failed', (job, err) => {
    console.error('[PdfWorker] Falha job', job?.id, err.message);
  });

  console.log('[Worker] PDF worker ativo');
  return worker;
}
