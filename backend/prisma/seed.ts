import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const plans = [
        {
            name: 'Básico',
            slug: 'basico',
            priceMonthly: '99.00',
            features: ['Catálogo com ranking', 'Carrinho básico', 'Suporte por email'],
        },
        {
            name: 'Profissional',
            slug: 'profissional',
            priceMonthly: '199.00',
            features: ['Tudo do Básico', 'KPIs avançados', 'Histórico completo de preços'],
        },
        {
            name: 'Enterprise',
            slug: 'enterprise',
            priceMonthly: '399.00',
            features: ['Tudo do Profissional', 'SLA dedicado', 'Gestão multiusuário'],
        },
    ];

    for (const plan of plans) {
        await prisma.plan.upsert({
            where: { slug: plan.slug },
            update: {
                name: plan.name,
                priceMonthly: plan.priceMonthly,
                features: plan.features,
                isActive: true,
            },
            create: {
                name: plan.name,
                slug: plan.slug,
                priceMonthly: plan.priceMonthly,
                features: plan.features,
                isActive: true,
            },
        });
    }

    const suppliers = [
        { name: 'Tech Distribuidora Sul', slug: 'tech-distribuidora-sul', category: 'smartphones', rating: '4.70' },
        { name: 'Prime Mobile Atacado', slug: 'prime-mobile-atacado', category: 'smartphones', rating: '4.50' },
        { name: 'Connect Phone Hub', slug: 'connect-phone-hub', category: 'smartphones', rating: '4.30' },
        { name: 'Brasil Cell Supply', slug: 'brasil-cell-supply', category: 'smartphones', rating: '4.80' },
    ];

    const createdSuppliers = [];
    for (const supplier of suppliers) {
        const row = await prisma.supplier.upsert({
            where: { slug: supplier.slug },
            update: {
                name: supplier.name,
                category: supplier.category,
                rating: supplier.rating,
                isActive: true,
            },
            create: {
                name: supplier.name,
                slug: supplier.slug,
                category: supplier.category,
                rating: supplier.rating,
                isActive: true,
            },
        });
        createdSuppliers.push(row);
    }

    const products = [
        { name: 'Apple iPhone 15 Pro Max 256GB', slug: 'apple-iphone-15-pro-max-256gb', brand: 'Apple', model: 'iPhone 15 Pro Max', category: 'smartphones', sku: 'APL-IP15PM-256-NAT', specs: { storage: '256GB', color: 'Titânio Natural', battery: '4441mAh', screen: '6.7 OLED', camera: '48MP' } },
        { name: 'Apple iPhone 15 Pro 128GB', slug: 'apple-iphone-15-pro-128gb', brand: 'Apple', model: 'iPhone 15 Pro', category: 'smartphones', sku: 'APL-IP15P-128-NAT', specs: { storage: '128GB', color: 'Titânio Natural', battery: '3274mAh', screen: '6.1 OLED', camera: '48MP' } },
        { name: 'Apple iPhone 15 128GB', slug: 'apple-iphone-15-128gb', brand: 'Apple', model: 'iPhone 15', category: 'smartphones', sku: 'APL-IP15-128-BLK', specs: { storage: '128GB', color: 'Preto', battery: '3349mAh', screen: '6.1 OLED', camera: '48MP' } },
        { name: 'Apple iPhone 14 128GB', slug: 'apple-iphone-14-128gb', brand: 'Apple', model: 'iPhone 14', category: 'smartphones', sku: 'APL-IP14-128-BLU', specs: { storage: '128GB', color: 'Azul', battery: '3279mAh', screen: '6.1 OLED', camera: '12MP' } },
        { name: 'Apple iPhone 13 128GB', slug: 'apple-iphone-13-128gb', brand: 'Apple', model: 'iPhone 13', category: 'smartphones', sku: 'APL-IP13-128-RED', specs: { storage: '128GB', color: 'Vermelho', battery: '3227mAh', screen: '6.1 OLED', camera: '12MP' } },
        { name: 'Apple iPhone SE 2022 64GB', slug: 'apple-iphone-se-2022-64gb', brand: 'Apple', model: 'iPhone SE 2022', category: 'smartphones', sku: 'APL-IPSE22-64-WHT', specs: { storage: '64GB', color: 'Branco', battery: '2018mAh', screen: '4.7 LCD', camera: '12MP' } },
        { name: 'Samsung Galaxy S24 Ultra 256GB', slug: 'samsung-galaxy-s24-ultra-256gb', brand: 'Samsung', model: 'Galaxy S24 Ultra', category: 'smartphones', sku: 'SMS-S24U-256-BLK', specs: { storage: '256GB', color: 'Preto', battery: '5000mAh', screen: '6.8 AMOLED', camera: '200MP' } },
        { name: 'Samsung Galaxy S24 256GB', slug: 'samsung-galaxy-s24-256gb', brand: 'Samsung', model: 'Galaxy S24', category: 'smartphones', sku: 'SMS-S24-256-GRY', specs: { storage: '256GB', color: 'Cinza', battery: '4000mAh', screen: '6.2 AMOLED', camera: '50MP' } },
        { name: 'Samsung Galaxy A55 256GB', slug: 'samsung-galaxy-a55-256gb', brand: 'Samsung', model: 'Galaxy A55', category: 'smartphones', sku: 'SMS-A55-256-BLU', specs: { storage: '256GB', color: 'Azul', battery: '5000mAh', screen: '6.6 AMOLED', camera: '50MP' } },
        { name: 'Samsung Galaxy A35 128GB', slug: 'samsung-galaxy-a35-128gb', brand: 'Samsung', model: 'Galaxy A35', category: 'smartphones', sku: 'SMS-A35-128-LIL', specs: { storage: '128GB', color: 'Lilás', battery: '5000mAh', screen: '6.6 AMOLED', camera: '50MP' } },
    ];

    const createdProducts = [];
    for (const product of products) {
        const row = await prisma.product.upsert({
            where: { slug: product.slug },
            update: {
                name: product.name,
                brand: product.brand,
                model: product.model,
                category: product.category,
                sku: product.sku,
                specs: product.specs,
            },
            create: product,
        });
        createdProducts.push(row);
    }

    const supplierProductsSeed = [];
    let seedIndex = 0;
    for (const product of createdProducts) {
        for (const supplier of createdSuppliers.slice(0, 2)) {
            seedIndex += 1;
            supplierProductsSeed.push({
                supplierId: supplier.id,
                productId: product.id,
                price: (3500 + seedIndex * 120).toFixed(2),
                stock: 5 + (seedIndex % 15),
                minOrderQty: 1,
                paymentTerms: seedIndex % 2 === 0 ? 'à vista' : '30 dias',
                isActive: true,
            });
        }
    }

    for (const item of supplierProductsSeed) {
        await prisma.supplierProduct.upsert({
            where: {
                supplierId_productId: {
                    supplierId: item.supplierId,
                    productId: item.productId,
                },
            },
            update: {
                price: item.price,
                stock: item.stock,
                minOrderQty: item.minOrderQty,
                paymentTerms: item.paymentTerms,
                isActive: item.isActive,
            },
            create: item,
        });
    }

    console.log('Seed concluído com sucesso');
}

main()
    .catch((error) => {
        console.error(error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
