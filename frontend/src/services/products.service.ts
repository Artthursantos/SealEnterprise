import { createClient } from "@/lib/supabase/client";
import type { Product, ProductCategory } from "@/types/product";
import { getProductImageUrl } from "@/lib/product-image";

const supabase = createClient();

/** Colunas buscadas de products na vitrine (preço único nacional via products.price). */
const PRODUCT_COLUMNS =
    "id,name,sku,brand,model,category,storage,color,condition,price,previous_price,stock,image_url,specs,is_active,created_at,updated_at";

export interface FetchProductsQuery {
    category?: ProductCategory;
    brand?: string;
    search?: string;
    minPrice?: number;
    maxPrice?: number;
    limit?: number;
    offset?: number;
}

function mapRow(row: Record<string, unknown>): Product {
    const imageUrl =
        (row.image_url as string | null) ||
        getProductImageUrl(row.sku as string);

    return {
        id: row.id as string,
        name: row.name as string,
        sku: row.sku as string,
        brand: row.brand as string,
        model: row.model as string,
        category: row.category as Product["category"],
        storage: row.storage as string | undefined,
        color: row.color as string | undefined,
        condition: row.condition as Product["condition"],
        price: row.price != null ? Number(row.price) : null,
        previousPrice: row.previous_price != null ? Number(row.previous_price) : null,
        stock: Number(row.stock),
        imageUrl,
        specs: row.specs as Product["specs"],
        isActive: row.is_active as boolean,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
    };
}

/** Lojista aprovado? (preço único nacional — não depende mais de UF) */
async function getPricingContext(): Promise<{ approved: boolean }> {
    const { data } = await supabase.auth.getSession();
    const userId = data.session?.user?.id;
    if (!userId) return { approved: false };

    const { data: lojista } = await supabase
        .from("lojistas")
        .select("status_aprovacao")
        .eq("id", userId)
        .maybeSingle();

    if (!lojista) return { approved: false };
    const status = (lojista.status_aprovacao as string | null) ?? "pendente";
    return { approved: status === "aprovado" };
}

/** Oculta o preço (null) quando o lojista não está aprovado. */
function gatePrices(products: Product[], approved: boolean): Product[] {
    if (approved) return products;
    return products.map((p) => ({ ...p, price: null, previousPrice: null }));
}

export async function fetchProducts(query: FetchProductsQuery = {}): Promise<{
    products: Product[];
    total: number;
}> {
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;

    const pricing = await getPricingContext();

    let q = supabase
        .from("products")
        .select(PRODUCT_COLUMNS, { count: "exact" })
        .eq("is_active", true)
        .order("name", { ascending: true });

    if (query.category) q = q.eq("category", query.category);
    if (query.brand) q = q.eq("brand", query.brand);
    if (query.search) q = q.ilike("name", `%${query.search}%`);
    // min/max price dependem da tabela por UF; evitamos filtrar por products.price.

    q = q.range(offset, offset + limit - 1);

    const { data, error, count } = await q;
    if (error) throw new Error(error.message);

    let products = gatePrices((data ?? []).map(mapRow), pricing.approved);

    if (pricing.approved) {
        if (query.minPrice != null) products = products.filter((p) => p.price != null && p.price >= query.minPrice!);
        if (query.maxPrice != null) products = products.filter((p) => p.price != null && p.price <= query.maxPrice!);
    }

    return {
        products,
        total: count ?? 0,
    };
}

export async function fetchProductById(id: string): Promise<Product | null> {
    const pricing = await getPricingContext();
    const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("id", id)
        .eq("is_active", true)
        .single();

    if (error) return null;
    return gatePrices([mapRow(data)], pricing.approved)[0] ?? null;
}

export async function fetchFeaturedProducts(limit = 6): Promise<Product[]> {
    const pricing = await getPricingContext();
    const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("is_active", true)
        .gt("stock", 0)
        .order("updated_at", { ascending: false })
        .limit(limit);

    if (error) throw new Error(error.message);

    return gatePrices((data ?? []).map(mapRow), pricing.approved);
}

/** Products whose price dropped (previous_price > price), sorted by biggest discount */
export async function fetchDeals(limit = 10): Promise<Product[]> {
    const pricing = await getPricingContext();
    const { data, error } = await supabase
        .from("products")
        .select(PRODUCT_COLUMNS)
        .eq("is_active", true)
        .eq("condition", "novo")
        .gt("stock", 0)
        .order("updated_at", { ascending: false })
        .limit(50);

    if (error) throw new Error(error.message);

    const mapped = gatePrices((data ?? []).map(mapRow), pricing.approved);

    // Filter only price drops and sort by discount %
    return mapped
        .filter((p) => p.price != null && p.previousPrice != null && p.previousPrice > p.price)
        .sort((a, b) => {
            const discA = ((a.previousPrice! - a.price!) / a.previousPrice!) * 100;
            const discB = ((b.previousPrice! - b.price!) / b.previousPrice!) * 100;
            return discB - discA;
        })
        .slice(0, limit);
}
