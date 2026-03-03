export type ProductCondition = "novo" | "seminovo" | "recondicionado";
export type ProductCategory =
    | "iphones"
    | "samsung"
    | "macbooks"
    | "acessorios"
    | "outros";

export interface ProductSpec {
    battery?: string;
    screen?: string;
    camera?: string;
    storage?: string;
    color?: string;
    ram?: string;
}

export interface SupplierPrice {
    supplierProductId?: string;
    supplierId: string;
    supplierName: string;
    supplierLogo?: string;
    price: number;
    stock: number;
    paymentConditions: string;
    isBestPrice?: boolean;
}

export interface Product {
    id: string;
    name: string;
    sku: string;
    category: ProductCategory;
    brand: string;
    model: string;
    storage: string;
    color: string;
    condition: ProductCondition;
    images: string[];
    specs: ProductSpec;
    suppliers: SupplierPrice[];
    bestPrice: number;
    avgPrice: number;
    discountPercent: number;
    isBestPriceBadge: boolean;
    isLowStockBadge: boolean;
    totalStock: number;
}
