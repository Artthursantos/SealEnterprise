"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
    productId: string;
    productName: string;
    productImage?: string;
    supplierId: string;
    supplierName: string;
    unitPrice: number;
    quantity: number;
}

interface CartState {
    items: CartItem[];
    totalItems: number;
    totalAmount: number;
    addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }) => void;
    removeItem: (productId: string, supplierId: string) => void;
    updateQty: (productId: string, supplierId: string, qty: number) => void;
    clearCart: () => void;
}

function computeTotals(items: CartItem[]) {
    return {
        totalItems: items.reduce((acc, i) => acc + i.quantity, 0),
        totalAmount: items.reduce((acc, i) => acc + i.unitPrice * i.quantity, 0),
    };
}

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],
            totalItems: 0,
            totalAmount: 0,

            addItem: (newItem) =>
                set((state) => {
                    const existing = state.items.find(
                        (i) =>
                            i.productId === newItem.productId &&
                            i.supplierId === newItem.supplierId
                    );
                    let items: CartItem[];
                    if (existing) {
                        items = state.items.map((i) =>
                            i.productId === newItem.productId &&
                                i.supplierId === newItem.supplierId
                                ? { ...i, quantity: i.quantity + (newItem.quantity ?? 1) }
                                : i
                        );
                    } else {
                        items = [
                            ...state.items,
                            { ...newItem, quantity: newItem.quantity ?? 1 },
                        ];
                    }
                    return { items, ...computeTotals(items) };
                }),

            removeItem: (productId, supplierId) =>
                set((state) => {
                    const items = state.items.filter(
                        (i) =>
                            !(i.productId === productId && i.supplierId === supplierId)
                    );
                    return { items, ...computeTotals(items) };
                }),

            updateQty: (productId, supplierId, qty) =>
                set((state) => {
                    const items =
                        qty <= 0
                            ? state.items.filter(
                                (i) =>
                                    !(
                                        i.productId === productId && i.supplierId === supplierId
                                    )
                            )
                            : state.items.map((i) =>
                                i.productId === productId && i.supplierId === supplierId
                                    ? { ...i, quantity: qty }
                                    : i
                            );
                    return { items, ...computeTotals(items) };
                }),

            clearCart: () => set({ items: [], totalItems: 0, totalAmount: 0 }),
        }),
        {
            name: "seal-enterprise-cart",
        }
    )
);
