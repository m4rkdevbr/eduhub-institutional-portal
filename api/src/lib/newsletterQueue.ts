import { Queue } from 'bullmq';
import { getRedisConnection } from './redis.js';

export const NEWSLETTER_QUEUE_NAME = 'newsletter-envio';

export interface NewsletterJobData {
  campanhaId: string;
  inscritoIds: string[];
}

let queue: Queue<NewsletterJobData> | null = null;

export function getNewsletterQueue(): Queue<NewsletterJobData> | null {
  const connection = getRedisConnection();
  if (!connection) return null;
  if (!queue) {
    queue = new Queue<NewsletterJobData>(NEWSLETTER_QUEUE_NAME, { connection });
  }
  return queue;
}
