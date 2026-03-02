import { buildApp } from './app.js';

const app = buildApp();

app.get('/health', async () => {
    return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        version: '0.1.0',
    };
});

const port = Number(process.env.PORT ?? 3333);

app
    .listen({ port, host: '0.0.0.0' })
    .then(() => {
        app.log.info(`Backend rodando na porta ${port}`);
    })
    .catch((error) => {
        app.log.error(error);
        process.exit(1);
    });
