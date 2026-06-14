"use client";

import { create } from "zustand";
import {
    CartItem,
    fetchCart,
    addCartItem,
    updateCartItem,
    removeCartItem,
    clearCart as clearCartService,
} from "@/services/cart.service";

export type { CartItem };

interface CartState {
    items: CartItem[];
    totalItems: number;
    totalAmount: number;
    loading: boolean;
    synced: boolean;

    loadCart: () => Promise<void>;
    addItem: (productId: string, quantity?: number) => Promise<void>;
    updateQty: (cartItemId: string, qty: number) => Promise<void>;
    removeItem: (cartItemId: string) => Promise<void>;
    clearCart: () => Promise<void>;
}

function computeTotals(items: CartItem[]) {
    return {
        totalItems: items.reduce((acc, i) => acc + i.quantity, 0),
        totalAmount: items.reduce((acc, i) => acc + (i.product.price ?? 0) * i.quantity, 0),
    };
}

export const useCartStore = create<CartState>()((set, get) => ({
    items: [],
    totalItems: 0,
    totalAmount: 0,
    loading: false,
    synced: false,

    loadCart: async () => {
        set({ loading: true });
        try {
            const items = await fetchCart();
            set({ items, ...computeTotals(items), synced: true });
        } catch {
            // keep existing state on error
        } finally {
            set({ loading: false });
        }
    },

    addItem: async (productId, quantity = 1) => {
        try {
            await addCartItem(productId, quantity);
            const items = await fetchCart();
            set({ items, ...computeTotals(items), synced: true });
        } catch {
            // silent — toast handled by caller
        }
    },

    updateQty: async (cartItemId, qty) => {
        const prev = get().items;
        // Optimistic update
        if (qty <= 0) {
            const items = prev.filter((i) => i.id !== cartItemId);
            set({ items, ...computeTotals(items) });
        } else {
            const items = prev.map((i) =>
                i.id === cartItemId ? { ...i, quantity: qty } : i
            );
            set({ items, ...computeTotals(items) });
        }
        try {
            await updateCartItem(cartItemId, qty);
        } catch {
            // Rollback on error
            set({ items: prev, ...computeTotals(prev) });
        }
    },

    removeItem: async (cartItemId) => {
        const prev = get().items;
        // Optimistic
        const items = prev.filter((i) => i.id !== cartItemId);
        set({ items, ...computeTotals(items) });
        try {
            await removeCartItem(cartItemId);
        } catch {
            set({ items: prev, ...computeTotals(prev) });
        }
    },

    clearCart: async () => {
        const prev = get().items;
        set({ items: [], totalItems: 0, totalAmount: 0 });
        try {
            await clearCartService();
        } catch {
            set({ items: prev, ...computeTotals(prev) });
        }
    },
}));
