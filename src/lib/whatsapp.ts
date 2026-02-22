export function buildWhatsAppUrl({
    produto,
    preco,
    fornecedor,
    quantidade = 1,
}: {
    produto: string;
    preco: number;
    fornecedor: string;
    quantidade?: number;
}) {
    const total = (preco * quantidade).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
    const mensagem = `Olá! Tenho interesse em: *${produto}* (${quantidade}x) pelo valor de *${total}* via ${fornecedor}. Podemos fechar negócio?`;
    return `https://wa.me/?text=${encodeURIComponent(mensagem)}`;
}
