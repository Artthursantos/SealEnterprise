import { Worker, Queue } from 'bullmq';
import { getBullMQConnection } from '../queue.js';
import { prisma } from '../../config/prisma.js';
import { Decimal } from '@prisma/client/runtime/library';

const ORDER_NOTIFY_QUEUE = 'order-notify';

function toNum(d: Decimal | string | number): number {
    return typeof d === 'number' ? d : Number(d);
}

function buildWhatsAppUrl(data: {
    orderNumber: string;
    supplierName: string;
    profileName: string;
    profileCompany?: string | null;
    items: Array<{ productName: string; quantity: number; unitPrice: number; subtotal: number }>;
    totalAmount: number;
}): string {
    const lojista = data.profileCompany
        ? `${data.profileName} (${data.profileCompany})`
        : data.profileName;

    const lines = data.items
        .map(
            (i) =>
                `• ${i.productName} — ${i.quantity}x @ R$${i.unitPrice.toFixed(2)} = R$${i.subtotal.toFixed(2)}`,
        )
        .join('\n');

    const message =
        `Olá, ${data.supplierName}!\n\n` +
        `Pedido ${data.orderNumber} — ${lojista}\n\n` +
        `${lines}\n\n` +
        `*Total: R$${data.totalAmount.toFixed(2)}*\n\n` +
        `Podemos fechar negócio?`;

    return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

let notifyWorker: Worker | null = null;

export function getOrderNotifyQueue(): Queue {
    return new Queue(ORDER_NOTIFY_QUEUE, { connection: getBullMQConnection() });
}

export async function addOrderNotifyJob(orderId: string): Promise<void> {
    const queue = getOrderNotifyQueue();
    await queue.add('notify', { orderId }, { attempts: 3, backoff: { type: 'fixed', delay: 5000 } });
    await queue.close();
}

export async function startOrderNotifyWorker(): Promise<void> {
    if (notifyWorker) return;

    notifyWorker = new Worker(
        ORDER_NOTIFY_QUEUE,
        async (job) => {
            const { orderId } = job.data as { orderId: string };

            const order = await prisma.order.findUnique({
                where: { id: orderId },
                include: {
                    supplier: true,
                    profile: true,
                    orderItems: {
                        include: {
                            supplierProduct: {
                                include: {
                                    product: { select: { name: true } },
                                },
                            },
                        },
                    },
                },
            });

            if (!order) {
                job.log(`Order ${orderId} not found — skipping notification`);
                return;
            }

            const items = order.orderItems.map((oi) => {
                const unitPrice = toNum(oi.unitPrice);
                return {
                    productName: oi.supplierProduct.product.name,
                    quantity: oi.quantity,
                    unitPrice,
                    subtotal: unitPrice * oi.quantity,
                };
            });

            const waUrl = buildWhatsAppUrl({
                orderNumber: `#ORD-${order.id.replace(/-/g, '').slice(0, 5).toUpperCase()}`,
                supplierName: order.supplier.name,
                profileName: order.profile.name,
                profileCompany: order.profile.company,
                items,
                totalAmount: toNum(order.totalPrice),
            });

            job.log(`WhatsApp URL built for order ${orderId}: ${waUrl}`);
            // In production: deliver via email/SMS/push. For now, just log.
        },
        { connection: getBullMQConnection(), concurrency: 5 },
    );

    notifyWorker.on('failed', (job, err) => {
        console.error(`[order-notify] Job ${job?.id} failed:`, err.message);
    });

    console.log('[order-notify] Worker started');
}

export async function stopOrderNotifyWorker(): Promise<void> {
    if (notifyWorker) {
        await notifyWorker.close();
        notifyWorker = null;
    }
}
