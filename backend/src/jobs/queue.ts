import { Queue } from 'bullmq';
import type { ConnectionOptions } from 'bullmq';

/**
 * Returns BullMQ-compatible connection options.
 * We pass the URL as a string; BullMQ will create its own internal ioredis.
 */
export function getBullMQConnection(): ConnectionOptions {
    const url = process.env['REDIS_URL'] ?? 'redis://localhost:6379';
    // BullMQ accepts a plain object with { url } when using string URLs
    // or host/port/password separately.
    try {
        const parsed = new URL(url);
        return {
            host: parsed.hostname,
            port: Number(parsed.port) || 6379,
            password: parsed.password || undefined,
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
        };
    } catch {
        return {
            host: 'localhost',
            port: 6379,
            maxRetriesPerRequest: null,
            enableReadyCheck: false,
        };
    }
}

// ─── Price-Sync queue ─────────────────────────────────────────────────────────

let priceSyncQueue: Queue | null = null;

export function getPriceSyncQueue(): Queue {
    if (!priceSyncQueue) {
        priceSyncQueue = new Queue('price-sync', {
            connection: getBullMQConnection(),
            defaultJobOptions: {
                removeOnComplete: 50,
                removeOnFail: 20,
            },
        });
    }
    return priceSyncQueue;
}
