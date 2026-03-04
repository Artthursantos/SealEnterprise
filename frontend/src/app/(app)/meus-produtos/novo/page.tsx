"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Package } from "lucide-react";
import Link from "next/link";

// TODO: integrar com Supabase para persistir o produto cadastrado

const categories = ["iPhone", "Samsung", "Xiaomi", "Motorola", "Outro"];
const conditions = [
    { value: "novo", label: "Novo" },
    { value: "seminovo", label: "Seminovo" },
    { value: "recondicionado", label: "Recondicionado" },
];

export default function NovoProdutoPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        name: "",
        sku: "",
        category: "",
        brand: "",
        model: "",
        storage: "",
        color: "",
        condition: "novo",
        price: "",
        stock: "",
    });

    function set(key: string, value: string) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setLoading(true);
        // TODO: chamar a API Supabase para inserir o produto + vincular ao fornecedor autenticado
        await new Promise((r) => setTimeout(r, 800)); // simulação
        setLoading(false);
        router.push("/meus-produtos");
    }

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
                            { key: "name", label: "Nome do produto", placeholder: "iPhone 15 Pro Max 256GB" },
                            { key: "sku", label: "SKU / Código", placeholder: "APL-IP15PM-256-NT" },
                            { key: "brand", label: "Marca", placeholder: "Apple" },
                            { key: "model", label: "Modelo", placeholder: "iPhone 15 Pro Max" },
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
                            { key: "price", label: "Preço (R$)", placeholder: "7299.00", type: "number" },
                            { key: "stock", label: "Quantidade em estoque", placeholder: "50", type: "number" },
                        ]
                    },
                ].map((section) => (
                    <div key={section.title} className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4 space-y-3">
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{section.title}</p>
                        {section.fields.map((field) => (
                            <div key={field.key} className="space-y-1">
                                <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">{field.label}</label>
                                <input
                                    type={"type" in field ? field.type : "text"}
                                    value={form[field.key as keyof typeof form]}
                                    onChange={(e) => set(field.key, e.target.value)}
                                    placeholder={field.placeholder}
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
                                key={c}
                                type="button"
                                onClick={() => set("category", c)}
                                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${form.category === c ? "bg-brand-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}
                            >
                                {c}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Condition */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-card p-4 space-y-3">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Condição</p>
                    <div className="flex gap-2">
                        {conditions.map(({ value, label }) => (
                            <button
                                key={value}
                                type="button"
                                onClick={() => set("condition", value)}
                                className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all ${form.condition === value ? "bg-brand-primary text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"}`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || !form.name || !form.price || !form.stock}
                    className="w-full bg-brand-primary text-white font-bold py-4 rounded-xl text-sm shadow-md active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Salvando..." : "Cadastrar Produto"}
                </button>
            </form>
        </div>
    );
}
