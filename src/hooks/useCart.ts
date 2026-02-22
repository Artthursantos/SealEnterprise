"use client";

import { useCartStore } from "@/store/cartStore";

export function useCart() {
    const { items, totalItems, totalAmount, addItem, removeItem, updateQty, clearCart } =
        useCartStore();

    return {
        items,
        totalItems,
        totalAmount,
        addItem,
        removeItem,
        updateQty,
        clearCart,
    };
}
