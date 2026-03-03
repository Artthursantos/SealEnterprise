import { Worker } from 'bullmq';
import { getBullMQConnection, getPriceSyncQueue } from '../queue.js';
import { runPriceSyncJob } from '../processors/price-sync.processor.js';

const QUEUE_NAME = 'price-sync';
const REPEAT_EVERY_MS = 15 * 60 * 1000; // 15 minutes

let worker: Worker | null = null;

/**
 * Starts the price-sync BullMQ worker and schedules a repeatable job.
 * Safe to call multiple times — returns the existing worker if already started.
 */
export async function startPriceSyncWorker(): Promise<Worker> {
    if (worker) return worker;

    worker = new Worker(
        QUEUE_NAME,
        async (job) => {
            console.log(`[price-sync] Running job ${job.id}`);
            const result = await runPriceSyncJob();
            console.log(`[price-sync] Done: ${JSON.stringify(result)}`);
            return result;
        },
        {
            connection: getBullMQConnection(),
            concurrency: 1,
        },
    );

    worker.on('failed', (job, err) => {
        console.error(`[price-sync] Job ${job?.id} failed:`, err.message);
    });

    // Schedule a repeatable job (every 15 minutes)
    const queue = getPriceSyncQueue();
    await queue.add(
        'snapshot',
        {},
        {
            repeat: { every: REPEAT_EVERY_MS },
            jobId: 'price-sync-repeatable',
        },
    );

    // Run once immediately at startup
    await queue.add('snapshot-startup', {});

    console.log('[price-sync] Worker started — runs every 15 minutes');
    return worker;
}

export async function stopPriceSyncWorker(): Promise<void> {
    if (worker) {
        await worker.close();
        worker = null;
    }
    const queue = getPriceSyncQueue();
    await queue.close();
}
