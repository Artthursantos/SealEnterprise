export function buildWhatsAppUrl({
    produto,
    preco,
    quantidade = 1,
}: {
    produto: string;
    preco: number;
    quantidade?: number;
}) {
    const phone = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
    const total = (preco * quantidade).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
    const mensagem = [
        `Olá! Gostaria de finalizar meu pedido:`,
        ``,
        `▪ ${produto} x${quantidade} — ${total}`,
        ``,
        `*Total: ${total}*`,
    ].join("\n");
    return `https://wa.me/${phone}?text=${encodeURIComponent(mensagem)}`;
}
