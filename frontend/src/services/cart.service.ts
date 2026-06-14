import { createClient } from "@/lib/supabase/client";
import { getProductImageUrl } from "@/lib/product-image";

const supabase = createClient();

export interface CartItem {
    id: string;
    productId: string;
    quantity: number;
    product: {
        id: string;
        name: string;
        sku: string;
        price: number | null;
        imageUrl: string | null;
        stock: number;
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

export async function fetchCart(): Promise<CartItem[]> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const pricing = await getPricingContext();

    const { data, error } = await supabase
        .from("cart_items")
        .select("id, product_id, quantity, products(id, name, sku, price, image_url, stock)")
        .eq("profile_id", user.id)
        .order("created_at", { ascending: true });

    if (error) throw new Error(error.message);

    return (data ?? []).map((row) => {
        const p = row.products as Record<string, unknown>;
        return {
            id: row.id as string,
            productId: row.product_id as string,
            quantity: row.quantity as number,
            product: {
                id: p.id as string,
                name: p.name as string,
                sku: p.sku as string,
                // Preço único nacional: products.price, visível só p/ lojista aprovado.
                price: pricing.approved && p.price != null ? Number(p.price) : null,
                imageUrl: (p.image_url as string | null) || getProductImageUrl(p.sku as string),
                stock: Number(p.stock),
            },
        };
    });
}

export async function addCartItem(productId: string, quantity: number): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Não autenticado");

    const { error } = await supabase.from("cart_items").upsert(
        { profile_id: user.id, product_id: productId, quantity },
        { onConflict: "profile_id,product_id" }
    );
    if (error) throw new Error(error.message);
}

export async function updateCartItem(cartItemId: string, quantity: number): Promise<void> {
    if (quantity <= 0) {
        await removeCartItem(cartItemId);
        return;
    }
    const { error } = await supabase
        .from("cart_items")
        .update({ quantity })
        .eq("id", cartItemId);
    if (error) throw new Error(error.message);
}

export async function removeCartItem(cartItemId: string): Promise<void> {
    const { error } = await supabase.from("cart_items").delete().eq("id", cartItemId);
    if (error) throw new Error(error.message);
}

export async function clearCart(): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("cart_items").delete().eq("profile_id", user.id);
    if (error) throw new Error(error.message);
}
