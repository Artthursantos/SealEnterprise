"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Image,
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trash2,
  Zap,
  Clock,
  AlertTriangle,
  PlusCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type FileType = "pdf" | "image" | null;

interface ProcessedItem {
  codigo?: string;
  nome: string;
  storage?: string;
  precoAntigo?: number;
  precoNovo: number;
  status: "updated" | "unchanged" | "not_found" | "created" | "error";
  message?: string;
  condition?: string;
}

interface ProcessingResult {
  updated: ProcessedItem[];
  unchanged: ProcessedItem[];
  notFound: ProcessedItem[];
  created: ProcessedItem[];
  errors: ProcessedItem[];
  timestamp: string;
}

export default function PrecosPage() {
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<FileType>(null);
  const [dragOver, setDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<string[]>([]);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const acceptedTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
  ];

  const handleFile = useCallback((f: File) => {
    setError(null);
    setResult(null);
    setProgress([]);

    if (!acceptedTypes.includes(f.type)) {
      setError("Formato não suportado. Aceito: PDF, JPEG ou PNG.");
      return;
    }

    if (f.size > 10 * 1024 * 1024) {
      setError("Arquivo muito grande. Limite: 10MB.");
      return;
    }

    setFile(f);
    setFileType(f.type === "application/pdf" ? "pdf" : "image");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f) handleFile(f);
    },
    [handleFile]
  );

  const handleProcess = async () => {
    if (!file) return;

    setProcessing(true);
    setProgress([]);
    setResult(null);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/admin/update-prices", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => null);
        throw new Error(errData?.error || `Erro ${response.status}`);
      }

      // Read streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error("Stream não disponível");

      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Process complete lines
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const data = JSON.parse(line);

            if (data.type === "progress") {
              setProgress((prev) => [...prev, data.message]);
              // Auto-scroll progress
              setTimeout(() => {
                progressRef.current?.scrollTo({
                  top: progressRef.current.scrollHeight,
                  behavior: "smooth",
                });
              }, 50);
            } else if (data.type === "result") {
              setResult(data.data);
            } else if (data.type === "error") {
              setError(data.message);
            }
          } catch {
            // Skip malformed JSON
          }
        }
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro desconhecido";
      setError(message);
    } finally {
      setProcessing(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    setFileType(null);
    setResult(null);
    setProgress([]);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div>
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
          <Zap className="w-6 h-6 text-amber-400" />
          Atualização de Preços
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Arraste um PDF de fornecedor ou imagem de tabela para atualizar os
          preços automaticamente.
        </p>
      </motion.div>

      {/* Upload Area */}
      {!processing && !result && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "relative cursor-pointer rounded-2xl border-2 border-dashed p-8 sm:p-12 transition-all duration-300 text-center group",
              dragOver
                ? "border-blue-500 bg-blue-500/10 scale-[1.01]"
                : file
                  ? "border-emerald-500/30 bg-emerald-500/5"
                  : "border-white/[0.1] bg-white/[0.02] hover:border-white/[0.2] hover:bg-white/[0.04]"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />

            {file ? (
              <div className="flex flex-col items-center gap-4">
                <div
                  className={cn(
                    "w-16 h-16 rounded-2xl flex items-center justify-center",
                    fileType === "pdf"
                      ? "bg-red-500/10 text-red-400"
                      : "bg-violet-500/10 text-violet-400"
                  )}
                >
                  {fileType === "pdf" ? (
                    <FileText className="w-8 h-8" />
                  ) : (
                    <Image className="w-8 h-8" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-sm">{file.name}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {(file.size / 1024).toFixed(0)} KB •{" "}
                    {fileType === "pdf" ? "Documento PDF" : "Imagem"}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearFile();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <Trash2 className="w-3 h-3" />
                  Remover
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/[0.04] flex items-center justify-center group-hover:bg-white/[0.06] transition-colors">
                  <Upload className="w-8 h-8 text-gray-500 group-hover:text-gray-400 transition-colors" />
                </div>
                <div>
                  <p className="font-medium text-sm">
                    Arraste um arquivo aqui ou{" "}
                    <span className="text-blue-400">clique para selecionar</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PDF (BAT70, PRATA, OURO) ou imagem de tabela • Máx. 10MB
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-4 flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Process Button */}
          {file && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={handleProcess}
              className="mt-6 w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-semibold text-sm transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30"
            >
              <Zap className="w-4 h-4" />
              Processar Arquivo
            </motion.button>
          )}
        </motion.div>
      )}

      {/* Processing Progress */}
      {processing && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-white/[0.06] bg-white/[0.02] overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-white/[0.06] flex items-center gap-3">
            <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
            <div>
              <p className="text-sm font-semibold">Processando...</p>
              <p className="text-[11px] text-gray-500">
                {file?.name}
              </p>
            </div>
          </div>
          <div
            ref={progressRef}
            className="max-h-80 overflow-y-auto p-4 space-y-1.5 font-mono text-xs"
          >
            <AnimatePresence>
              {progress.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={cn(
                    "flex items-start gap-2 py-1",
                    msg.includes("✅")
                      ? "text-emerald-400"
                      : msg.includes("🆕")
                        ? "text-blue-400"
                        : msg.includes("❌")
                          ? "text-red-400"
                          : msg.includes("➡️")
                            ? "text-gray-500"
                            : "text-gray-400"
                  )}
                >
                  <span className="text-gray-600 shrink-0 tabular-nums w-8 text-right">
                    {String(i + 1).padStart(3, "0")}
                  </span>
                  <span>{msg}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      )}

      {/* Results */}
      {result && !processing && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <SummaryCard
              icon={CheckCircle2}
              label="Atualizados"
              count={result.updated.length}
              color="emerald"
            />
            <SummaryCard
              icon={PlusCircle}
              label="Criados"
              count={result.created.length}
              color="blue"
            />
            <SummaryCard
              icon={ArrowRight}
              label="Sem Alteração"
              count={result.unchanged.length}
              color="gray"
            />
            <SummaryCard
              icon={XCircle}
              label="Erros"
              count={result.errors.length}
              color="red"
            />
          </div>

          {/* Timestamp */}
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Clock className="w-3.5 h-3.5" />
            Atualizado em{" "}
            {new Date(result.timestamp).toLocaleString("pt-BR", {
              dateStyle: "short",
              timeStyle: "medium",
            })}
          </div>

          {/* Updated Products */}
          {result.updated.length > 0 && (
            <ResultSection
              title="Produtos Atualizados"
              icon={CheckCircle2}
              color="emerald"
              items={result.updated}
              showPriceChange
            />
          )}

          {/* Created Products */}
          {result.created.length > 0 && (
            <ResultSection
              title="Produtos Criados"
              icon={PlusCircle}
              color="blue"
              items={result.created}
            />
          )}

          {/* Unchanged */}
          {result.unchanged.length > 0 && (
            <ResultSection
              title="Sem Alteração"
              icon={ArrowRight}
              color="gray"
              items={result.unchanged}
            />
          )}

          {/* Not Found */}
          {result.notFound.length > 0 && (
            <ResultSection
              title="Não Encontrados"
              icon={XCircle}
              color="red"
              items={result.notFound}
            />
          )}

          {/* Error */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              >
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          {/* New Upload Button */}
          <button
            onClick={clearFile}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/[0.08] text-sm font-medium transition-colors"
          >
            <Upload className="w-4 h-4" />
            Processar Outro Arquivo
          </button>
        </motion.div>
      )}
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  count,
  color,
}: {
  icon: React.ElementType;
  label: string;
  count: number;
  color: "emerald" | "gray" | "red" | "blue";
}) {
  const colors = {
    emerald: "from-emerald-500/15 to-emerald-600/5 border-emerald-500/20 text-emerald-400",
    blue: "from-blue-500/15 to-blue-600/5 border-blue-500/20 text-blue-400",
    gray: "from-gray-500/10 to-gray-600/5 border-gray-500/15 text-gray-400",
    red: "from-red-500/15 to-red-600/5 border-red-500/20 text-red-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "rounded-xl border bg-gradient-to-br p-4 flex items-center gap-3",
        colors[color]
      )}
    >
      <Icon className="w-8 h-8 opacity-60" />
      <div>
        <p className="text-2xl font-bold tabular-nums">{count}</p>
        <p className="text-[11px] opacity-70">{label}</p>
      </div>
    </motion.div>
  );
}

function ResultSection({
  title,
  icon: Icon,
  color,
  items,
  showPriceChange,
}: {
  title: string;
  icon: React.ElementType;
  color: "emerald" | "gray" | "red" | "blue";
  items: ProcessedItem[];
  showPriceChange?: boolean;
}) {
  const iconColors = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    gray: "text-gray-400",
    red: "text-red-400",
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2">
        <Icon className={cn("w-4 h-4", iconColors[color])} />
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-[11px] text-gray-500 ml-auto">
          {items.length} item{items.length !== 1 && "s"}
        </span>
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.04]">
        {items.map((item, i) => (
          <div
            key={i}
            className="px-4 py-2.5 flex items-center justify-between text-xs hover:bg-white/[0.02] transition-colors"
          >
            <div className="flex-1 min-w-0 mr-3">
              <p className="font-medium truncate text-sm">{item.nome}</p>
              <div className="flex items-center gap-2 mt-0.5 text-gray-500">
                {item.codigo && <span className="font-mono">{item.codigo}</span>}
                {item.storage && <span>{item.storage}</span>}
              </div>
            </div>
            {showPriceChange && item.precoAntigo != null ? (
              <div className="flex items-center gap-2 shrink-0 tabular-nums">
                <span className="text-red-400 line-through">
                  {item.precoAntigo.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500" />
                <span className="text-emerald-400 font-semibold">
                  {item.precoNovo.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
              </div>
            ) : (
              <span className="text-gray-400 tabular-nums shrink-0">
                {item.precoNovo.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
