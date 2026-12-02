import { Queue } from 'bullmq';
import { getRedisConnection } from './redis.js';

export const PDF_QUEUE_NAME = 'pdf-geracao';

export type PdfJobData =
  | {
      tipo: 'proposta';
      dados: {
        nomeCliente: string;
        emailContato: string;
        orgaoInteresse?: string;
        vertical: string;
        finalidade?: string;
        mensagem?: string;
      };
    }
  | {
      tipo: 'dossie';
      dados: {
        nomeCliente: string;
        emailContato: string;
        caseInteresse?: string;
      };
    };

let queue: Queue<PdfJobData> | null = null;

export function getPdfQueue(): Queue<PdfJobData> | null {
  const connection = getRedisConnection();
  if (!connection) return null;
  if (!queue) {
    queue = new Queue<PdfJobData>(PDF_QUEUE_NAME, { connection });
  }
  return queue;
}
