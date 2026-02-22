export interface Supplier {
    id: string;
    name: string;
    logo?: string;
    initials: string;
    color: string;
    rating: number;
    totalProducts: number;
    avgDeliveryDays: number;
    acceptedPayments: string[];
    verified: boolean;
    location: string;
}
