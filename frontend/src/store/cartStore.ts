"use client";

import { create } from "zustand";
import {
    CartItemApi,
    apiFetchCart,
    apiAddCartItem,
    apiUpdateCartItem,
    apiRemoveCartItem,
    apiClearCart,
} from "@/services/cart.service";

// Re-export so components can import CartItem from "cartStore" without breaking
export type CartItem = CartItemApi;

interface CartState {
    items: CartItem[];
    totalItems: number;
    totalAmount: number;
    loading: boolean;
    synced: boolean;

    // Sync from server
    loadCart: () => Promise<void>;

    // Mutations (optimistic + API)
    addItem: (supplierProductId: string, quantity?: number) => Promise<void>;
    updateQty: (cartItemId: string, qty: number) => Promise<void>;
    removeItem: (cartItemId: string) => Promise<void>;
    clearCart: () => Promise<void>;
}

function computeTotals(items: CartItem[]) {
    return {
        totalItems: items.reduce((acc, i) => acc + i.quantity, 0),
        totalAmount: items.reduce((acc, i) => acc + i.subtotal, 0),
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
            const cart = await apiFetchCart();
            set({
                items: cart.items,
                totalItems: cart.totalItems,
                totalAmount: cart.totalAmount,
                synced: true,
            });
        } catch {
            // keep existing state on error
        } finally {
            set({ loading: false });
        }
    },

    addItem: async (supplierProductId, quantity = 1) => {
        try {
            const cart = await apiAddCartItem(supplierProductId, quantity);
            set({
                items: cart.items,
                totalItems: cart.totalItems,
                totalAmount: cart.totalAmount,
            });
        } catch {
            // silent — toast can be handled by caller
        }
    },

    updateQty: async (cartItemId, qty) => {
        // Optimistic
        const prev = get().items;
        if (qty <= 0) {
            const items = prev.filter((i) => i.id !== cartItemId);
            set({ items, ...computeTotals(items) });
        } else {
            const items = prev.map((i) =>
                i.id === cartItemId ? { ...i, quantity: qty, subtotal: i.unitPrice * qty } : i
            );
            set({ items, ...computeTotals(items) });
        }
        // Sync
        try {
            const cart = await apiUpdateCartItem(cartItemId, qty);
            set({
                items: cart.items,
                totalItems: cart.totalItems,
                totalAmount: cart.totalAmount,
            });
        } catch {
            // Rollback
            set({ items: prev, ...computeTotals(prev) });
        }
    },

    removeItem: async (cartItemId) => {
        const prev = get().items;
        // Optimistic
        const items = prev.filter((i) => i.id !== cartItemId);
        set({ items, ...computeTotals(items) });
        // Sync
        try {
            const cart = await apiRemoveCartItem(cartItemId);
            set({
                items: cart.items,
                totalItems: cart.totalItems,
                totalAmount: cart.totalAmount,
            });
        } catch {
            // Rollback
            set({ items: prev, ...computeTotals(prev) });
        }
    },

    clearCart: async () => {
        const prev = get().items;
        // Optimistic
        set({ items: [], totalItems: 0, totalAmount: 0 });
        // Sync
        try {
            await apiClearCart();
        } catch {
            // Rollback
            set({ items: prev, ...computeTotals(prev) });
        }
    },
}));

