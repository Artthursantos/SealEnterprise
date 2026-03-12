const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const BUCKET = "product-images";
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"];

/**
 * Retorna a URL pública da imagem pelo SKU do produto para uma extensão específica.
 * USO DIRETO quando a extensão já é conhecida (ex: salva no image_url pelo n8n).
 */
export function getProductImageUrl(sku: string, ext = "webp"): string {
    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${sku}.${ext}`;
}

/**
 * Verifica qual extensão existe no bucket fazendo requisições HEAD.
 * Testa na ordem: webp → jpg → jpeg → png.
 * Retorna null se nenhuma extensão for encontrada.
 *
 * NOTA: Em produção, prefira pré-calcular a URL no momento da inserção
 * do produto (via n8n) e armazená-la em products.image_url para
 * evitar múltiplas requisições HEAD em runtime.
 */
export async function resolveProductImageUrl(sku: string): Promise<string | null> {
    for (const ext of EXTENSIONS) {
        const url = getProductImageUrl(sku, ext);
        try {
            const res = await fetch(url, { method: "HEAD" });
            if (res.ok) return url;
        } catch {
            // ignora erros de rede e tenta próxima extensão
        }
    }
    return null;
}
