import { Redis as IORedis } from 'ioredis';

let redis: IORedis;

export function getRedis(): IORedis {
    if (!redis) {
        const url = process.env['REDIS_URL'] ?? 'redis://localhost:6379';
        redis = new IORedis(url, {
            maxRetriesPerRequest: 3,
            lazyConnect: true,
            enableReadyCheck: false,
        });

        redis.on('error', (err: unknown) => {
            const msg = err instanceof Error ? err.message : String(err);
            console.error('[Redis] Erro de conexão:', msg);
        });

        redis.on('connect', () => {
            console.log('[Redis] Conectado com sucesso');
        });
    }

    return redis;
}

export async function cacheGet(key: string): Promise<string | null> {
    const client = getRedis();
    return client.get(key);
}

export async function cacheSet(key: string, value: string, ttlSeconds: number): Promise<void> {
    const client = getRedis();
    await client.set(key, value, 'EX', ttlSeconds);
}

export async function cacheDel(key: string): Promise<void> {
    const client = getRedis();
    await client.del(key);
}

export async function cacheDelPattern(pattern: string): Promise<void> {
    const client = getRedis();
    const keys = await client.keys(pattern);
    if (keys.length > 0) {
        await client.del(...keys);
    }
}
