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
    const mensagem = `Olá! Tenho interesse em: *${produto}* (${quantidade}x) pelo valor de *${total}*. Podemos fechar negócio?`;
    return `https://wa.me/${phone}?text=${encodeURIComponent(mensagem)}`;
}
