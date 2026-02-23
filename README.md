# Seal Enterprise

> Plataforma B2B de atacado digital para lojistas — compare preços de distribuidores em tempo real e feche pedidos direto pelo WhatsApp.

---

## Sobre o projeto

O **Seal Enterprise** conecta lojistas a distribuidores de smartphones, permitindo comparar preços, verificar estoque e acionar fornecedores com um clique. O foco é mobile-first, com UX fluida e integração direta com WhatsApp para fechamento de negócios.

---

## Stack

| Camada | Tecnologia |
|--------|------------|
| Framework | Next.js 14 (App Router) |
| Linguagem | TypeScript |
| Estilização | Tailwind CSS v3 + tailwindcss-animate |
| Componentes | shadcn/ui (New York style) |
| Estado global | Zustand (persist) |
| Ícones | Lucide React |
| Variantes CSS | CVA (class-variance-authority) |
| Fonte | Inter (next/font) |

---

## Estrutura de rotas

```
/                   → Landing page (marketing)
/dashboard          → Dashboard principal (app)
/catalogo           → Catálogo de produtos com filtros
/carrinho           → Carrinho de compras
/pedidos            → Histórico de pedidos
/perfil             → Perfil e configurações
```

---

## Como rodar localmente

### Pré-requisitos

- Node.js 18+
- npm ou yarn

### Instalação

```bash
git clone https://github.com/ercksantos/seal-enterprise.git
cd seal-enterprise/frontend
npm install
```

### Desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:3000`.

### Build de produção

```bash
npm run build
npm start
```

---

## Funcionalidades implementadas

### Landing Page
- Hero com mockup animado e ranking de distribuidores
- Barra de social proof (5.000+ lojistas, 150+ distribuidores, R$50M+ em pedidos)
- Seção "Como funciona" com 3 etapas
- Grid de features (6 cards)
- Pricing com 3 planos (Básico, Profissional, Enterprise)
- CTA banner + Footer

### Dashboard
- Saudação dinâmica por horário
- KPIs: economia gerada, pedidos ativos, itens no carrinho
- Widget de melhores preços do momento
- Linha horizontal de fornecedores
- Lista de pedidos recentes com link para `/pedidos`

### Catálogo
- Feed de produtos com busca em tempo real
- Pills de categoria (Todos, iPhone, Samsung, Xiaomi, Motorola)
- Filtros avançados: marca, modelo, capacidade, fornecedor
- Cards com badge "Melhor Preço" e "Baixo Estoque"
- Drawer de detalhes: carrossel de imagens, ranking de fornecedores, QuantityStepper, CTA WhatsApp

### Carrinho
- Lista de itens com thumbnail, quantidade editável e remoção
- Total calculado em tempo real
- Mensagem WhatsApp consolidada com todos os produtos

### Pedidos
- Tabs de filtro: Todos / Em Trânsito / Aguardando / Entregue
- Cards expansíveis com itens, código de rastreamento (copiável) e previsão de entrega

### Perfil
- Avatar com gradiente teal/emerald
- Badge do plano ativo
- Configurações de conta, notificações, segurança e suporte

---

## Design System

Tokens de cor principais (`tailwind.config.ts`):

| Token | Valor |
|-------|-------|
| `brand-primary` | `#00C298` |
| `brand-primary-hover` | `#00A882` |
| `brand-bg-light` | `#F5F8F8` |
| `brand-bg-dark` | `#0F231F` |
| `brand-whatsapp` | `#25D366` |
| `brand-badge-gold` | `#F5A623` |

---

## Próximos passos (backend)

- [ ] Autenticação (JWT / Supabase Auth)
- [ ] API de produtos e fornecedores em tempo real
- [ ] Envio de mensagem WhatsApp com número real do fornecedor
- [ ] Gestão de pedidos com status atualizado
- [ ] Perfil de usuário persistido
- [ ] Notificações push de variação de preço

---

## Licença

Projeto privado — Seal Enterprise © 2026
