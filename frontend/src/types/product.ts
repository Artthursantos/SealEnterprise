export type ProductCategory = "iphones" | "samsung" | "macbooks" | "acessorios";

export type ProductCondition = "novo" | "seminovo_ouro" | "seminovo_prata" | "seminovo_bat70";

export interface Product {
    id: string;
    name: string;
    sku: string;
    brand: string;
    model: string;
    category: ProductCategory;
    storage?: string;
    color?: string;
    condition: ProductCondition;
    price: number;
    previousPrice: number | null;
    stock: number;
    imageUrl: string | null;
    specs?: {
        battery?: string;
        screen?: string;
        camera?: string;
        ram?: string;
    };
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
