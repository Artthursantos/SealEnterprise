"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { createMyProduct } from "@/services/products.service";

const categories = [
    { value: "smartphones", label: "Smartphone" },
    { value: "tablets", label: "Tablet" },
    { value: "macbooks", label: "MacBook" },
    { value: "accessories", label: "Acessório" },
];

export default function NovoProdutoPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [successMsg, setSuccessMsg] = useState<string | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [form, setForm] = useState({
        productName: "",
        sku: "",
        category: "smartphones",
        brand: "",
        model: "",
        storage: "",
        color: "",
        price: "",
        stock: "",
        paymentTerms: "",
    });

    function set(key: string, value: string) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        setErrorMsg(null);
        setSuccessMsg(null);

        try {
            await createMyProduct({
                productName: form.productName,
                brand: form.brand,
                model: form.model,
                sku: form.sku,
                category: form.category,
                storage: form.storage || undefined,
                color: form.color || undefined,
                price: parseFloat(form.price),
                stock: parseInt(form.stock, 10),
                paymentTerms: form.paymentTerms || undefined,
            });
            setSuccessMsg("Produto cadastrado com sucesso!");
            setTimeout(() => router.push("/meus-produtos"), 1200);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { error?: { message?: string } } } };
            const msg = axiosErr?.response?.data?.error?.message || "Erro ao cadastrar produto. Tente novamente.";
            setErrorMsg(msg);
        } finally {
            setLoading(false);
        }
    }

    const canSubmit = !loading && form.productName && form.brand && form.model && form.sku && form.price && form.stock;

    return (
        <div className="min-h-screen bg-brand-bg-light dark:bg-slate-950 pb-28">
            {/* Header */}
            <div className="px-4 pt-4 pb-2 flex items-center gap-3">
                <Link href="/meus-produtos" className="p-2 rounded-xl bg-white dark:bg-slate-900 shadow-card">
                    <ArrowLeft className="w-4 h-4 text-slate-600" />
                </Link>
                <div>
                    <h1 className="text-xl font-black text-slate-900 dark:text-white">Novo Produto</h1>
                    <p className="text-xs text-slate-500">Preencha as informações do produto</p>
                </div>
            </div>

            {/* Messages */}
            {successMsg && (
                <div className="px-4 mt-3">
                    <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 text-sm p-3 rounded-xl">
                        <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                        {successMsg}
                    </div>
                </div>
            )}
            {errorMsg && (
                <div className="px-4 mt-3">
                    <div className="flex items-center gap-2 bg-red-50 dark:bg-red-950/30 text-red-600 text-sm p-3 rounded-xl">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {errorMsg}
                    </div>
                </div>
            )}

            <form onSubmit={handleSubmit} className="px-4 mt-4 space-y-4">
                {/* Icon placeholder */}
                <div className="flex justify-center py-4">
                    <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center gap-1 border-2 border-dashed border-slate-300 dark:border-slate-600">
                        <Package className="w-7 h-7 text-slate-400" />
                        <span className="text-[10px] text-slate-400 font-medium">Foto (em breve)</span>
                    </div>
                </div>

                {/* Sections */}
                {[
                    {
                        title: "Identificação",
                        fields: [
                            { key: "productName", label: "Nome do produto", placeholder: "iPhone 15 Pro Max 256GB", required: true },
                            { key: "sku", label: "SKU / Código", placeholder: "APL-IP15PM-256-NT", required: true },
                            { key: "brand", label: "Marca", placeholder: "Apple", required: true },
                            { key: "model", label: "Modelo", placeholder: "iPhone 15 Pro Max", required: true },
                        ]
                    },
                    {
                        title: "Especificações",
                        fields: [
                            { key: "storage", label: "Armazenamento", placeholder: "256GB" },
                            { key: "color", label: "Cor", placeholder: "Natural Titanium" },
                        ]
                    },
                    {
                        title: "Estoque & Preço",
                        fields: [
                            { key: "price", label: "Preço (R$)", placeholder: "7299.00", type: "number", required: true },
                            { key: "stock", label: "Quantidade em estoque", placeholder: "50", type: "number", required: true },
                            { key: "paymentTerms", label: "Condições de pagamento", placeholder: "Pix, boleto, cartão" },
                        ]
                    },
                ].map((section) => (
                    <div key={section.title} className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4 space-y-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{section.title}</p>
                        {section.fields.map((field) => (
                            <div key={field.key} className="space-y-1">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                                    {field.label}
                                    {"required" in field && field.required && <span className="text-red-400 ml-0.5">*</span>}
                                </label>
                                <input
                                    type={"type" in field ? field.type : "text"}
                                    value={form[field.key as keyof typeof form]}
                                    onChange={(e) => set(field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    required={"required" in field ? field.required : false}
                                    step={"type" in field && field.type === "number" ? "0.01" : undefined}
                                    min={"type" in field && field.type === "number" ? "0" : undefined}
                                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/40 transition-all"
                                />
                            </div>
                        ))}
                    </div>
                ))}

                {/* Category */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4 space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Categoria</p>
                    <div className="flex flex-wrap gap-2">
                        {categories.map((c) => (
                            <button
                                key={c.value}
                                type="button"
                                onClick={() => set("category", c.value)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${form.category === c.value ? "bg-brand-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}
                            >
                                {c.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={!canSubmit}
                    className="w-full bg-brand-primary text-white font-bold py-4 rounded-xl text-sm shadow-md active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Salvando..." : "Cadastrar Produto"}
                </button>
            </form>
        </div>
    );
}
