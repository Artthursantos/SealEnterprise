export type PlanTier = "basico" | "profissional" | "enterprise";

export interface PricingPlan {
    id: string;
    tier: PlanTier;
    name: string;
    price: number | null; // null = custom/contact
    billingPeriod: "mes" | "custom";
    description: string;
    features: string[];
    ctaLabel: string;
    isPopular: boolean;
    highlighted: boolean;
}
