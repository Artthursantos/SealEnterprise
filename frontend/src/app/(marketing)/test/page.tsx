"use client";

import { useState } from "react";
import Badge from "@/components/shared/Badge";
import PriceTag from "@/components/shared/PriceTag";
import QuantityStepper from "@/components/shared/QuantityStepper";
import WhatsAppButton from "@/components/shared/WhatsAppButton";

export default function TestPage() {
    const [qty, setQty] = useState(1);

    return (
        <main className="min-h-screen bg-[#F5F8F8] p-6 space-y-10 max-w-md mx-auto">
            <h1 className="text-2xl font-black text-[#0F1A18] tracking-tight">
                🧪 Etapa 2 — Shared Components
            </h1>

            {/* ── BADGES ─────────────────────────────────── */}
            <section className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    Badge
                </h2>
                <div className="flex flex-wrap gap-3">
                    <Badge variant="best-price" />
                    <Badge variant="low-stock" />
                    <Badge variant="in-transit" />
                    <Badge variant="waiting" />
                    <Badge variant="delivered" />
                </div>
                <div className="flex flex-wrap gap-3">
                    <Badge variant="best-price" size="sm" />
                    <Badge variant="low-stock" size="lg" />
                    <Badge variant="in-transit" size="lg" label="Em Rota" />
                    <Badge variant="discount" label="↓ 12% abaixo" hideIcon />
                </div>
            </section>

            {/* ── PRICE TAG ──────────────────────────────── */}
            <section className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    PriceTag
                </h2>
                <div className="bg-white rounded-2xl p-5 shadow-card space-y-5">
                    <PriceTag price={7299} originalPrice={7900} size="lg" />
                    <PriceTag price={4799} originalPrice={5199} discountPercent={8} size="md" />
                    <PriceTag
                        price={3499}
                        originalPrice={3800}
                        size="sm"
                        supplierName="TechDistribuidora SP"
                    />
                    <PriceTag price={12499} size="md" />
                </div>
            </section>

            {/* ── QUANTITY STEPPER ───────────────────────── */}
            <section className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    QuantityStepper
                </h2>
                <div className="bg-white rounded-2xl p-5 shadow-card space-y-4">
                    <QuantityStepper
                        value={qty}
                        onChange={setQty}
                        unitPrice={7299}
                        showTotal
                    />
                </div>
            </section>

            {/* ── WHATSAPP BUTTON ────────────────────────── */}
            <section className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    WhatsAppButton
                </h2>
                <div className="space-y-3">
                    <WhatsAppButton
                        produto="iPhone 15 Pro Max 256GB"
                        preco={7299}
                        fornecedor="TechDistribuidora SP"
                        quantidade={qty}
                        variant="full"
                        label="Fechar Pedido via WhatsApp"
                    />
                    <div className="flex gap-3">
                        <WhatsAppButton
                            produto="iPhone 15 128GB"
                            preco={4799}
                            fornecedor="MobileCenter RJ"
                            variant="icon"
                            size="md"
                        />
                        <WhatsAppButton
                            produto="iPhone 13"
                            preco={3499}
                            fornecedor="AppleMax"
                            variant="icon"
                            size="lg"
                        />
                        <WhatsAppButton
                            produto="iPhone 12"
                            preco={1899}
                            fornecedor="Eletrônicos Brasil"
                            variant="icon"
                            size="sm"
                        />
                    </div>
                </div>
            </section>

            {/* ── COMBINAÇÃO REAL ────────────────────────── */}
            <section className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">
                    Combinação — Card de Produto
                </h2>
                <div className="bg-white rounded-2xl overflow-hidden shadow-card border border-slate-100">
                    <div className="relative aspect-square bg-slate-50 flex items-center justify-center p-10">
                        <div className="text-6xl">📱</div>
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                            <Badge variant="best-price" />
                            <Badge variant="low-stock" />
                        </div>
                    </div>
                    <div className="p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <h3 className="font-bold text-slate-900 leading-tight">
                                    iPhone 15 Pro Max 256GB
                                </h3>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Natural Titanium • Novo Lacrado
                                </p>
                            </div>
                            <PriceTag price={7299} originalPrice={7900} size="sm" />
                        </div>
                        <QuantityStepper
                            value={qty}
                            onChange={setQty}
                            unitPrice={7299}
                            showTotal
                        />
                        <div className="flex gap-2 pt-1">
                            <button className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-[#00C298] text-white font-bold text-sm active:scale-[0.98] transition-transform">
                                Adicionar ao Carrinho
                            </button>
                            <WhatsAppButton
                                produto="iPhone 15 Pro Max 256GB"
                                preco={7299}
                                fornecedor="TechDistribuidora SP"
                                quantidade={qty}
                                variant="icon"
                                size="md"
                            />
                        </div>
                    </div>
                </div>
            </section>

            <div className="pb-10 text-center text-xs text-slate-400">
                ✅ Todos os componentes renderizando corretamente
            </div>
        </main>
    );
}
