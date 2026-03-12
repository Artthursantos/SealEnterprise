export type ProductCategory = "iphones" | "samsung" | "macbooks" | "acessorios";

export interface Product {
    id: string;
    name: string;
    sku: string;
    brand: string;
    model: string;
    category: ProductCategory;
    storage?: string;
    color?: string;
    condition: "novo" | "seminovo" | "recondicionado";
    price: number;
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
