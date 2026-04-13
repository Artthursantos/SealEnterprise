import { createClient } from "@/lib/supabase/client";
import type { Product, ProductCategory } from "@/types/product";
import { getProductImageUrl } from "@/lib/product-image";

const supabase = createClient();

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
        price: Number(row.price),
        previousPrice: row.previous_price != null ? Number(row.previous_price) : null,
        stock: Number(row.stock),
        imageUrl,
        specs: row.specs as Product["specs"],
        isActive: row.is_active as boolean,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
    };
}

export async function fetchProducts(query: FetchProductsQuery = {}): Promise<{
    products: Product[];
    total: number;
}> {
    const limit = query.limit ?? 20;
    const offset = query.offset ?? 0;

    let q = supabase
        .from("products")
        .select("*", { count: "exact" })
        .eq("is_active", true)
        .order("name", { ascending: true });

    if (query.category) q = q.eq("category", query.category);
    if (query.brand) q = q.eq("brand", query.brand);
    if (query.search) q = q.ilike("name", `%${query.search}%`);
    if (query.minPrice) q = q.gte("price", query.minPrice);
    if (query.maxPrice) q = q.lte("price", query.maxPrice);

    q = q.range(offset, offset + limit - 1);

    const { data, error, count } = await q;
    if (error) throw new Error(error.message);

    return {
        products: (data ?? []).map(mapRow),
        total: count ?? 0,
    };
}

export async function fetchProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .eq("is_active", true)
        .single();

    if (error) return null;
    return mapRow(data);
}

export async function fetchFeaturedProducts(limit = 6): Promise<Product[]> {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .gt("stock", 0)
        .order("updated_at", { ascending: false })
        .limit(limit);

    if (error) throw new Error(error.message);
    return (data ?? []).map(mapRow);
}

/** Products whose price dropped (previous_price > price), sorted by biggest discount */
export async function fetchDeals(limit = 10): Promise<Product[]> {
    const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .eq("condition", "novo")
        .gt("stock", 0)
        .not("previous_price", "is", null)
        .order("updated_at", { ascending: false })
        .limit(50);

    if (error) throw new Error(error.message);

    const mapped = (data ?? []).map(mapRow);
    // Filter only price drops and sort by discount %
    return mapped
        .filter((p) => p.previousPrice !== null && p.previousPrice > p.price)
        .sort((a, b) => {
            const discA = ((a.previousPrice! - a.price) / a.previousPrice!) * 100;
            const discB = ((b.previousPrice! - b.price) / b.previousPrice!) * 100;
            return discB - discA;
        })
        .slice(0, limit);
}
