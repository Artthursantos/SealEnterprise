import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { Database } from "@/types/database";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ACCEPTED_TYPES = ["application/pdf", "image/jpeg", "image/png"];
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const BUCKET = "product-images";

// Markup de 5% aplicado sobre o preço do fornecedor
const MARKUP_FACTOR = 1.05;
const applyMarkup = (price: number) =>
  Math.round(price * MARKUP_FACTOR * 100) / 100;

// Create a service-role client that bypasses RLS
function createServiceClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

// Parse Brazilian price string to number
function parseBRLPrice(priceStr: string): number | null {
  const match = priceStr.match(/R?\$?\s*([\d.,]+)/);
  if (!match) return null;
  const cleaned = match[1]
    .replace(/\./g, "") // remove thousand separators
    .replace(",", "."); // convert decimal comma to dot
  const num = parseFloat(cleaned);
  return isNaN(num) ? null : num;
}

// Detect supplier type from filename
function detectSupplier(filename: string): string | null {
  const upper = filename.toUpperCase();
  if (upper.includes("BAT70")) return "BAT70";
  if (upper.includes("PRATA")) return "PRATA";
  if (upper.includes("OURO")) return "OURO";
  return null;
}

// Map supplier name to DB condition value
function supplierToCondition(supplier: string | null): string | null {
  if (supplier === "BAT70") return "seminovo_bat70";
  if (supplier === "PRATA") return "seminovo_prata";
  if (supplier === "OURO") return "seminovo_ouro";
  return null;
}

// Map condition to SKU prefix
function conditionToSkuPrefix(condition: string): string {
  if (condition === "seminovo_bat70") return "BAT70";
  if (condition === "seminovo_prata") return "PRATA";
  if (condition === "seminovo_ouro") return "OURO";
  return "NOVO";
}

// ---------------------------------------------------------------------------
// PDF Text Parsing
// ---------------------------------------------------------------------------
// RECT codes always follow the pattern: RECT + uppercase letters + digits
// e.g. RECTCDS1970, RECTCDAP1396
// Using /RECT[A-Z]+\d+/ ensures we DON'T accidentally eat the next word
// (like "RECTCDS2112Smartphone" → captures only "RECTCDS2112")
// ---------------------------------------------------------------------------
const RECT_CODE_REGEX = /RECT[A-Z]+\d+/g;

function parsePDFLines(
  text: string
): { codigo: string; nome: string; preco: number }[] {
  const results: { codigo: string; nome: string; preco: number }[] = [];

  // --- Strategy 1: line-by-line (code + name + price on same line) ---
  const lines = text.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const codeMatch = trimmed.match(/^(RECT[A-Z]+\d+)/);
    if (!codeMatch) continue;

    const codigo = codeMatch[1];

    const priceMatch = trimmed.match(/R\$\s*([\d.,]+)/);
    if (!priceMatch) continue;

    const preco = parseBRLPrice(priceMatch[0]);
    if (preco === null || preco <= 0) continue;

    const priceIndex = trimmed.indexOf("R$");
    const nome = trimmed.substring(codigo.length, priceIndex).trim();

    results.push({ codigo, nome, preco });
  }

  if (results.length > 0) return results;

  // --- Strategy 2: extract all codes and prices, pair by nearest-after ---
  const allCodes: { code: string; index: number }[] = [];
  const codeRegex = new RegExp(RECT_CODE_REGEX.source, "g");
  let cm: RegExpExecArray | null;
  while ((cm = codeRegex.exec(text)) !== null) {
    allCodes.push({ code: cm[0], index: cm.index });
  }

  const allPrices: { value: number | null; index: number }[] = [];
  const priceRegex = /R\$\s*([\d.,]+)/g;
  let pm: RegExpExecArray | null;
  while ((pm = priceRegex.exec(text)) !== null) {
    allPrices.push({ value: parseBRLPrice(pm[0]), index: pm.index });
  }

  const usedPrices = new Set<number>();

  for (const codeItem of allCodes) {
    let bestPrice: { value: number | null; index: number } | null = null;
    let bestDist = Infinity;

    for (let pi = 0; pi < allPrices.length; pi++) {
      if (usedPrices.has(pi)) continue;
      const dist = allPrices[pi].index - codeItem.index;
      if (dist > 0 && dist < bestDist) {
        bestDist = dist;
        bestPrice = allPrices[pi];
      }
    }

    if (bestPrice && bestPrice.value && bestPrice.value > 0) {
      const nome = text
        .substring(codeItem.index + codeItem.code.length, bestPrice.index)
        .replace(/\n/g, " ")
        .trim();

      results.push({ codigo: codeItem.code, nome, preco: bestPrice.value });
      usedPrices.add(allPrices.indexOf(bestPrice));
    }
  }

  if (results.length > 0) return results;

  // --- Strategy 3: positional pairing (fallback) ---
  const codesOnly: string[] = [];
  const codeRegex2 = new RegExp(RECT_CODE_REGEX.source, "g");
  let cm2: RegExpExecArray | null;
  while ((cm2 = codeRegex2.exec(text)) !== null) {
    codesOnly.push(cm2[0]);
  }

  const pricesOnly: (number | null)[] = [];
  const priceRegex2 = /R\$\s*([\d.,]+)/g;
  let pm2: RegExpExecArray | null;
  while ((pm2 = priceRegex2.exec(text)) !== null) {
    pricesOnly.push(parseBRLPrice(pm2[0]));
  }

  const count = Math.min(codesOnly.length, pricesOnly.length);
  for (let i = 0; i < count; i++) {
    const preco = pricesOnly[i];
    if (preco && preco > 0) {
      results.push({ codigo: codesOnly[i], nome: "", preco });
    }
  }

  return results;
}

// ---------------------------------------------------------------------------
// Parse the raw PDF product name into structured fields
// Examples:
//   "Smartphone Samsung SM-A155M/DS Galaxy A15 128gb Azul Escuro"
//   "SM-A336MZKGZTO TELEFONE CELULAR SAMSUNG SM-A336M GALAXY A33 5G PRETO"
//   "TELEFONE CELULAR APPLE IPHONE 13 128GB MEIA NOITE"
// ---------------------------------------------------------------------------
interface ParsedProduct {
  name: string;      // Clean display name
  brand: string;     // Apple | Samsung | Motorola
  model: string;     // iPhone 13 | Galaxy A33 5G
  category: string;  // apple | samsung | motorola
  storage: string | null;
  color: string | null;
  imageUrl: string;
}

// Color dictionary: last word(s) in uppercase → proper Portuguese
const COLOR_MAP: Record<string, string> = {
  "PRETO": "Preto", "BRANCO": "Branco", "AZUL": "Azul", "VERDE": "Verde",
  "VERMELHO": "Vermelho", "ROXO": "Roxo", "ROSA": "Rosa", "CINZA": "Cinza",
  "DOURADO": "Dourado", "PRATEADO": "Prateado", "PRATA": "Prata",
  "MEIA NOITE": "Meia Noite", "ESTELAR": "Estelar", "AZUL ESCURO": "Azul Escuro",
  "VERDE CLARO": "Verde Claro", "VERDE LIMA": "Verde Lima", "AZUL CLARO": "Azul Claro",
  "ROXO PROFUNDO": "Roxo Profundo", "GRAFITE": "Grafite", "VINHO": "Vinho",
  "CORAL": "Coral", "VIOLETA": "Violeta", "LAVANDA": "Lavanda", "CREME": "Creme",
  "TITÂNIO PRETO": "Titânio Preto", "TITANIO PRETO": "Titânio Preto",
  "MYSTIC GRAY": "Mystic Gray", "ROSE": "Rose",
};

function parseProductName(rawName: string): ParsedProduct {
  // Normalize: remove prefixes like SM-XXXX, "TELEFONE CELULAR", "Smartphone"
  let cleaned = rawName.toUpperCase();

  // Detect brand
  let brand = "Outro";
  let category = "outros";
  if (cleaned.includes("APPLE") || cleaned.includes("IPHONE") || cleaned.includes("IPAD")) {
    brand = "Apple"; category = "apple";
  } else if (cleaned.includes("SAMSUNG") || cleaned.includes("GALAXY")) {
    brand = "Samsung"; category = "samsung";
  } else if (cleaned.includes("MOTOROLA") || cleaned.includes("MOTO")) {
    brand = "Motorola"; category = "motorola";
  }

  // Remove noise words
  cleaned = cleaned
    .replace(/SMARTPHONE\s*/gi, "")
    .replace(/TELEFONE\s+CELULAR\s*/gi, "")
    .replace(/SM-\S+\s*/g, "")          // Remove Samsung model codes (SM-A336M etc.)
    .replace(/\bSAMSUNG\b/gi, "")
    .replace(/\bAPPLE\b/gi, "")
    .replace(/\bMOTOROLA\b/gi, "")
    .replace(/\/DS\b/g, "")             // Remove /DS suffix
    .trim()
    .replace(/\s{2,}/g, " ");           // Collapse multiple spaces

  // Extract storage (128GB, 256GB, 512GB, 1TB, etc.)
  const storageMatch = cleaned.match(/\b(\d+\s*(?:GB|TB))\b/i);
  let storage: string | null = null;
  if (storageMatch) {
    storage = storageMatch[1].replace(/\s/g, "").toUpperCase();
    cleaned = cleaned.replace(storageMatch[0], "").trim();
  }

  // Extract color (try 2-word colors first, then 1-word)
  let color: string | null = null;
  const words = cleaned.split(/\s+/);

  // Try 2-word colors from the end
  if (words.length >= 2) {
    const twoWord = words.slice(-2).join(" ");
    if (COLOR_MAP[twoWord]) {
      color = COLOR_MAP[twoWord];
      cleaned = words.slice(0, -2).join(" ");
    }
  }
  // Try 1-word color from the end
  if (!color && words.length >= 1) {
    const oneWord = words[words.length - 1];
    if (COLOR_MAP[oneWord]) {
      color = COLOR_MAP[oneWord];
      cleaned = words.slice(0, -1).join(" ");
    }
  }

  // What remains is the model name — title case it
  let model = cleaned.trim();
  // Title-case model: "IPHONE 14 PRO MAX" → "iPhone 14 PRO MAX"
  model = model
    .split(/\s+/)
    .map((w) => {
      if (/^\d+/.test(w)) return w; // keep numbers as-is
      if (["PRO", "MAX", "PLUS", "ULTRA", "FE", "5G", "SE", "LITE"].includes(w)) return w;
      // Special: IPHONE → iPhone, GALAXY → Galaxy
      if (w === "IPHONE") return "iPhone";
      if (w === "GALAXY") return "Galaxy";
      if (w === "IPAD") return "iPad";
      if (w === "MOTO") return "Moto";
      if (w === "NOTE") return "Note";
      if (w === "FLIP") return "Flip";
      if (w === "FOLD") return "Fold";
      return w.charAt(0) + w.slice(1).toLowerCase();
    })
    .join(" ");

  // Build the clean display name
  const nameParts = [model, storage, color].filter(Boolean);
  const displayName = nameParts.join(" ");

  // Build image_url following existing pattern:
  // Apple: iPhone{ModelNoSpaces}{ColorNoSpaces}.png
  // Samsung: Samsung{ModelShortNoSpaces}{ColorNoSpaces}.png
  let imageSlug = "";
  if (brand === "Apple") {
    // "iPhone 14 PRO MAX" → "iPhone14PROMAX"
    imageSlug = model.replace(/\s+/g, "");
  } else if (brand === "Samsung") {
    // "Galaxy A33 5G" → keep just model part without "Galaxy " → "A335G"
    const samsungModel = model.replace(/^Galaxy\s*/i, "").replace(/\s+/g, "");
    imageSlug = `Samsung${samsungModel}`;
  } else {
    imageSlug = model.replace(/\s+/g, "");
  }
  const colorSlug = (color || "").replace(/\s+/g, "");
  const imageUrl = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${imageSlug}${colorSlug}.png`;

  return { name: displayName, brand, model, category, storage, color, imageUrl };
}

// Process image using OpenAI GPT-4o vision WITH DB product context
// Uses simple numeric IDs (1,2,3...) instead of UUIDs for reliable matching.
// Deduplicates by model+storage so the AI sees a clean, short list.
interface ImageMatchResult {
  num: number | null;
  product_name: string;
  preco: number;
}

interface DeduplicatedProduct {
  num: number;
  representativeId: string;
  name: string;
  model: string;
  storage: string | null;
  price: number;
  allIds: string[]; // All color variant IDs sharing this model+storage
}

function deduplicateProducts(
  products: { id: string; name: string; model: string; storage: string | null; price: number }[]
): DeduplicatedProduct[] {
  // Group by model+storage (case-insensitive)
  const groups = new Map<string, typeof products>();
  for (const p of products) {
    const key = `${(p.model || "").toLowerCase()}||${(p.storage || "NULL").toLowerCase()}`;
    const group = groups.get(key) || [];
    group.push(p);
    groups.set(key, group);
  }

  const result: DeduplicatedProduct[] = [];
  let num = 1;
  groups.forEach((group) => {
    // Use first product as representative
    const rep = group[0];
    result.push({
      num,
      representativeId: rep.id,
      name: rep.name,
      model: rep.model,
      storage: rep.storage,
      price: rep.price,
      allIds: group.map((p) => p.id),
    });
    num++;
  });

  return result;
}

async function processImageWithContext(
  base64: string,
  mimeType: string,
  deduplicatedProducts: DeduplicatedProduct[]
): Promise<ImageMatchResult[]> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY não configurada");

  // Build a numbered product list — simple and unambiguous
  const productListStr = deduplicatedProducts
    .map((p) => `${p.num}. ${p.name} (preço atual: R$ ${Number(p.price).toFixed(2)})`)
    .join("\n");

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      max_tokens: 4096,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "Você é um sistema de matching de preços extremamente preciso. Você recebe uma imagem de tabela de preços e uma lista numerada de produtos cadastrados. Sua tarefa é mapear CADA linha da tabela para o número correto do produto. Retorne APENAS um array JSON válido, sem markdown, sem explicações. ATENÇÃO: cada número pode aparecer NO MÁXIMO uma vez. Se não tiver certeza do matching, use null.",
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64}`,
                detail: "high",
              },
            },
            {
              type: "text",
              text: `Analise a tabela de preços na imagem e mapeie cada linha para o produto correto da lista numerada abaixo.

## LISTA DE PRODUTOS CADASTRADOS (número | nome | preço atual):
${productListStr}

## FORMATO DE RESPOSTA:
Array JSON com um item por linha da tabela:
[{ "num": number | null, "product_name": "nome como aparece na tabela", "preco": number }, ...]

## REGRAS CRÍTICAS:

### Sobre o campo "num":
- Use o NÚMERO do produto correspondente da lista acima (1, 2, 3, etc.)
- Use null SOMENTE se o produto da tabela não existe na lista
- NUNCA repita o mesmo número em duas linhas

### Sobre o campo "preco":
- Extraia o preço EXATAMENTE como aparece na tabela (número decimal, ex: 7139.00)
- NÃO confunda preços entre linhas adjacentes

### Regras de matching — LEIA COM ATENÇÃO:
- Match por MODELO EXATO + ARMAZENAMENTO/ESPECIFICAÇÃO EXATA
- "IPHONE 16 256GB" → busque "iPhone 16 256GB" na lista (IGNORE cores)
- "IPHONE 16E 128GB" → busque "iPhone 16E 128GB" (16E ≠ 16, são modelos DIFERENTES)
- "IPHONE AIR 256GB" → busque "iPhone AIR 256GB"
- "IPAD PRO 11" GPS 256gb" = iPad PRO 11 Wi-Fi 256GB (GPS = Wi-Fi)
- "IPAD PRO 11" CELL 256gb" = iPad PRO 11 Cellular 256GB (CELL = Cellular)
- "IPAD PRO 13" GPS 512gb" = iPad PRO 13 Wi-Fi 512GB (13" ≠ 11", GPS ≠ CELL)
- "IPAD 11 11" GPS 128gb" = iPad 11 Wi-Fi 128GB
- "IPAD 11 11" CELL 256gb" = iPad 11 Cellular 256GB
- "WATCH SE 3 40mm GPS" → busque "Apple Watch SE 3 40mm GPS" (GPS ≠ Cellular, 40mm ≠ 44mm)
- "WATCH S11 42mm CELL" → busque "Apple Watch Series 11 42mm Cellular"
- "MACBOOK PRO M5 14" 512GB 16GB" → busque "MacBook PRO M5 14" 512GB 16GB RAM" (512GB ≠ 1TB, 16GB ≠ 24GB)
- "FONE AIRPODS 4" com "4 GER CANCEL" = AirPods 4 ANC
- "FONE AIRPODS PRO 3" com "PRO 3" = AirPods PRO 3

### Ignore:
- Linhas de cabeçalho (DESTINO, CATEGORIA, ARMAZENAMENTO, PREÇO, COND DE PGTO, etc.)
- Capture TODAS as linhas de produto visíveis`,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenAI API error: ${err}`);
  }

  const data = await response.json();
  const textContent = data.choices?.[0]?.message?.content;
  if (!textContent) throw new Error("Resposta vazia da API");

  let jsonStr = textContent.trim();
  jsonStr = jsonStr.replace(/```json?\n?/g, "").replace(/```/g, "").trim();

  const parsed = JSON.parse(jsonStr);
  if (!Array.isArray(parsed)) throw new Error("Resposta não é um array");

  return parsed;
}

export async function POST(request: NextRequest) {
  // 1. Verify auth
  const supabaseAuth = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll() {},
      },
    }
  );

  const {
    data: { user },
  } = await supabaseAuth.auth.getUser();

  if (!user) {
    return Response.json({ error: "Não autenticado" }, { status: 401 });
  }

  // 2. Verify admin role
  const { data: profile } = await supabaseAuth
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return Response.json({ error: "Sem permissão" }, { status: 403 });
  }

  // 3. Parse multipart form data
  const formData = await request.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return Response.json({ error: "Arquivo não enviado" }, { status: 400 });
  }

  if (!ACCEPTED_TYPES.includes(file.type)) {
    return Response.json(
      { error: "Tipo de arquivo não aceito" },
      { status: 400 }
    );
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json(
      { error: "Arquivo excede 10MB" },
      { status: 400 }
    );
  }

  // 4. Set up streaming response
  const encoder = new TextEncoder();
  const stream = new TransformStream();
  const writer = stream.writable.getWriter();

  const send = async (data: Record<string, unknown>) => {
    await writer.write(encoder.encode(JSON.stringify(data) + "\n"));
  };

  // Process in background
  (async () => {
    const serviceClient = createServiceClient();
    const updated: Record<string, unknown>[] = [];
    const unchanged: Record<string, unknown>[] = [];
    const notFound: Record<string, unknown>[] = [];
    const created: Record<string, unknown>[] = [];
    const errors: Record<string, unknown>[] = [];

    try {
      if (file.type === "application/pdf") {
        // --- PDF Processing ---
        const supplier = detectSupplier(file.name);
        const condition = supplierToCondition(supplier);

        await send({
          type: "progress",
          message: `📄 Processando PDF: ${file.name}${supplier ? ` (fornecedor: ${supplier})` : ""}`,
        });

        if (!condition) {
          await send({
            type: "error",
            message: `Nome do arquivo deve conter BAT70, PRATA ou OURO. Ex: "LISTA-OURO.pdf"`,
          });
          await writer.close();
          return;
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        const pdfParse = require("pdf-parse/lib/pdf-parse") as (
          buf: Buffer
        ) => Promise<{ text: string }>;
        const pdfData = await pdfParse(buffer);

        await send({
          type: "progress",
          message: `📝 Texto extraído: ${pdfData.text.length} caracteres`,
        });

        const rectCount = (pdfData.text.match(/RECT[A-Z]+\d+/g) || []).length;
        const priceCount = (pdfData.text.match(/R\$\s*[\d.,]+/g) || []).length;
        await send({
          type: "progress",
          message: `📊 Encontrados: ${rectCount} códigos RECT, ${priceCount} preços R$`,
        });

        const products = parsePDFLines(pdfData.text);
        await send({
          type: "progress",
          message: `🔍 ${products.length} produtos parseados do PDF`,
        });

        // Process one by one
        for (let i = 0; i < products.length; i++) {
          const { codigo, nome, preco } = products[i];

          try {
            // Find by codigo + condition
            const { data: dbProducts, error: dbError } = await serviceClient
              .from("products")
              .select("id, name, price, codigo, condition")
              .eq("codigo", codigo)
              .eq("condition", condition);

            if (dbError) throw dbError;

            if (!dbProducts || dbProducts.length === 0) {
              // AUTO-CREATE: product doesn't exist yet for this condition
              const parsed = parseProductName(nome);
              const sku = `${conditionToSkuPrefix(condition)}-${codigo}`;

              const newProduct = {
                name: parsed.name || nome,
                sku,
                brand: parsed.brand,
                model: parsed.model,
                category: parsed.category,
                storage: parsed.storage,
                color: parsed.color,
                condition,
                price: applyMarkup(preco),
                stock: 1,
                image_url: parsed.imageUrl,
                is_active: true,
                codigo,
                fornecedor: supplier,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
              };

              const { error: insertError } = await serviceClient
                .from("products")
                .insert(newProduct);

              if (insertError) {
                // If SKU already exists (e.g. duplicate in PDF), skip
                if (insertError.message?.includes("duplicate")) {
                  await send({
                    type: "progress",
                    message: `⚠️ [${i + 1}/${products.length}] ${codigo} — SKU duplicado, ignorando`,
                  });
                  continue;
                }
                throw insertError;
              }

              created.push({
                codigo,
                nome: parsed.name || nome,
                precoNovo: applyMarkup(preco),
                condition,
                status: "created",
              });
              await send({
                type: "progress",
                message: `🆕 [${i + 1}/${products.length}] ${codigo} — criado: ${parsed.name || nome} (R$ ${applyMarkup(preco).toFixed(2)})`,
              });
              continue;
            }

            const dbProduct = dbProducts[0];
            const oldPrice = Number(dbProduct.price);

            if (Math.abs(oldPrice - applyMarkup(preco)) < 0.01) {
              unchanged.push({
                codigo,
                nome: dbProduct.name,
                precoNovo: applyMarkup(preco),
                status: "unchanged",
              });
              await send({
                type: "progress",
                message: `➡️ [${i + 1}/${products.length}] ${codigo} — preço correto (R$ ${applyMarkup(preco).toFixed(2)})`,
              });
              continue;
            }

            // Update price
            const { error: updateError } = await serviceClient
              .from("products")
              .update({ previous_price: oldPrice, price: applyMarkup(preco), updated_at: new Date().toISOString() })
              .eq("id", dbProduct.id);

            if (updateError) throw updateError;

            updated.push({
              codigo,
              nome: dbProduct.name,
              precoAntigo: oldPrice,
              precoNovo: applyMarkup(preco),
              status: "updated",
            });
            await send({
              type: "progress",
              message: `✅ [${i + 1}/${products.length}] ${codigo} — R$ ${oldPrice.toFixed(2)} → R$ ${applyMarkup(preco).toFixed(2)}`,
            });
          } catch (err) {
            const message =
              err instanceof Error ? err.message : "Erro desconhecido";
            errors.push({ codigo, nome, precoNovo: preco, status: "error", message });
            await send({
              type: "progress",
              message: `⚠️ [${i + 1}/${products.length}] ${codigo} — erro: ${message}`,
            });
          }
        }
      } else {
        // --- Image Processing (with DB context + numeric IDs) ---
        await send({
          type: "progress",
          message: `🖼️ Processando imagem: ${file.name}`,
        });

        // 1. Fetch ALL "novo" condition products from DB
        await send({
          type: "progress",
          message: "📋 Carregando produtos cadastrados (condição: novo)...",
        });

        const { data: novoProducts, error: fetchError } = await serviceClient
          .from("products")
          .select("id, name, model, storage, price")
          .eq("condition", "novo")
          .eq("is_active", true)
          .order("name");

        if (fetchError) throw fetchError;

        // 2. Deduplicate by model+storage → assign simple numeric IDs
        const deduplicated = deduplicateProducts(
          (novoProducts || []).map((p) => ({ ...p, price: Number(p.price) }))
        );

        await send({
          type: "progress",
          message: `📋 ${novoProducts?.length ?? 0} produtos → ${deduplicated.length} grupos únicos (modelo+armazenamento)`,
        });

        // 3. Convert image to base64 and call OpenAI
        const arrayBuffer = await file.arrayBuffer();
        const base64 = Buffer.from(arrayBuffer).toString("base64");

        await send({
          type: "progress",
          message: "🤖 Enviando imagem + lista numerada para IA...",
        });

        const matchResults = await processImageWithContext(
          base64,
          file.type,
          deduplicated
        );

        await send({
          type: "progress",
          message: `🔍 ${matchResults.length} linhas extraídas da imagem`,
        });

        // 4. Build numeric lookup map
        const numMap = new Map(deduplicated.map((d) => [d.num, d]));

        // 5. Process each matched result
        for (let i = 0; i < matchResults.length; i++) {
          const { num, product_name, preco } = matchResults[i];

          try {
            if (num == null) {
              notFound.push({
                nome: product_name,
                precoNovo: preco,
                status: "not_found",
              });
              await send({
                type: "progress",
                message: `❌ [${i + 1}/${matchResults.length}] ${product_name} — sem correspondência no banco`,
              });
              continue;
            }

            const group = numMap.get(num);
            if (!group) {
              notFound.push({
                nome: product_name,
                precoNovo: preco,
                status: "not_found",
                message: `Número ${num} inválido`,
              });
              await send({
                type: "progress",
                message: `❌ [${i + 1}/${matchResults.length}] ${product_name} — número ${num} inválido`,
              });
              continue;
            }

            const oldPrice = group.price;

            // Check if price is the same
            if (Math.abs(oldPrice - applyMarkup(preco)) < 0.01) {
              unchanged.push({
                nome: group.name,
                storage: group.storage,
                precoNovo: applyMarkup(preco),
                status: "unchanged",
              });
              await send({
                type: "progress",
                message: `➡️ [${i + 1}/${matchResults.length}] ${group.name} — preço correto (R$ ${applyMarkup(preco).toFixed(2)})`,
              });
              continue;
            }

            // Update ALL color variants at once
            const { error: updateError } = await serviceClient
              .from("products")
              .update({ previous_price: oldPrice, price: applyMarkup(preco), updated_at: new Date().toISOString() })
              .in("id", group.allIds);

            if (updateError) throw updateError;

            updated.push({
              nome: group.name,
              storage: group.storage,
              precoAntigo: oldPrice,
              precoNovo: applyMarkup(preco),
              status: "updated",
            });
            await send({
              type: "progress",
              message: `✅ [${i + 1}/${matchResults.length}] ${group.name} — R$ ${oldPrice.toFixed(2)} → R$ ${applyMarkup(preco).toFixed(2)}${group.allIds.length > 1 ? ` (${group.allIds.length} variantes)` : ""}`,
            });
          } catch (err) {
            const message =
              err instanceof Error ? err.message : "Erro desconhecido";
            errors.push({
              nome: product_name,
              precoNovo: preco,
              status: "error",
              message,
            });
            await send({
              type: "progress",
              message: `⚠️ [${i + 1}/${matchResults.length}] ${product_name} — erro: ${message}`,
            });
          }
        }
      }

      // Final result
      await send({
        type: "result",
        data: {
          updated,
          unchanged,
          notFound,
          created,
          errors,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Erro desconhecido ao processar";
      await send({ type: "error", message });
    } finally {
      await writer.close();
    }
  })();

  return new Response(stream.readable, {
    headers: {
      "Content-Type": "application/x-ndjson",
      "Transfer-Encoding": "chunked",
      "Cache-Control": "no-cache",
    },
  });
}
