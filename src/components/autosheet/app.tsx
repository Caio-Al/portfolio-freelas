"use client";

import { useRef, useState } from "react";
import { AlertTriangle, Check, CircleDot, Download, FileSpreadsheet, FileText, Play, Upload, X } from "lucide-react";
import { moeda, numero } from "@/lib/formato";
import {
  EXEMPLO_CSV,
  REGRAS,
  executar,
  gerarCsv,
  lerCsv,
  problemasOriginais,
  type Grupo,
  type RegraId,
  type Resultado,
  type Tabela,
} from "./motor";

type Arquivo = { nome: string; tamanho: number; origem: "exemplo" | "upload"; codificacao: string };
const LIMITE_BYTES = 5 * 1024 * 1024;

const fmtMs = (ms: number) => `+${ms.toFixed(1).replace(".", ",")} ms`;

export function AutoSheetApp() {
  const [tabela, setTabela] = useState<Tabela | null>(null);
  const [arquivo, setArquivo] = useState<Arquivo | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [arrastando, setArrastando] = useState(false);
  const [regras, setRegras] = useState<Set<RegraId>>(() => new Set(REGRAS.map((r) => r.id)));
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [assinatura, setAssinatura] = useState("");
  const [linhasLog, setLinhasLog] = useState(0);
  const [executando, setExecutando] = useState(false);
  const [vista, setVista] = useState<"antes" | "depois">("depois");
  const [geradoEm, setGeradoEm] = useState("");
  const resultadoRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const assinaturaAtual = `${arquivo?.nome}|${arquivo?.tamanho}|${[...regras].sort().join(",")}`;
  const desatualizado = resultado !== null && assinatura !== assinaturaAtual;
  const problemas = tabela ? problemasOriginais(tabela) : new Set<string>();

  function carregar(texto: string, info: Arquivo) {
    const t = lerCsv(texto.replace(/^﻿/, ""));
    if (t.colunas.length < 2 || t.linhas.length === 0) {
      setErro("Não encontrei colunas e linhas nesse arquivo. Confira se é um CSV com cabeçalho na primeira linha.");
      return;
    }
    setErro(null);
    setTabela(t);
    setArquivo(info);
    setResultado(null);
    setLinhasLog(0);
  }

  async function aoEscolher(file: File | undefined) {
    if (!file) return;
    if (!/\.(csv|txt)$/i.test(file.name)) {
      setErro(`"${file.name}" não é um CSV. No Excel ou Google Planilhas, use Arquivo > Salvar como > CSV.`);
      return;
    }
    if (file.size > LIMITE_BYTES) {
      setErro(`O arquivo tem ${(file.size / 1024 / 1024).toFixed(1)} MB. Nesta demo o limite é 5 MB.`);
      return;
    }
    const bytes = await file.arrayBuffer();
    let texto: string;
    let codificacao = "UTF-8";
    try {
      texto = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
      texto = new TextDecoder("windows-1252").decode(bytes);
      codificacao = "Windows-1252 (exportado pelo Excel)";
    }
    carregar(texto, { nome: file.name, tamanho: file.size, origem: "upload", codificacao });
  }

  function carregarExemplo() {
    carregar(EXEMPLO_CSV, {
      nome: "vendas-novembro-baguncado.csv",
      tamanho: new Blob([EXEMPLO_CSV]).size,
      origem: "exemplo",
      codificacao: "UTF-8",
    });
  }

  function alternarRegra(id: RegraId) {
    setRegras((atual) => {
      const nova = new Set(atual);
      if (nova.has(id)) nova.delete(id);
      else nova.add(id);
      return nova;
    });
  }

  function rodar() {
    if (!tabela) {
      setErro("Carregue uma planilha antes de executar.");
      return;
    }
    const r = executar(tabela, regras);
    setResultado(r);
    setAssinatura(assinaturaAtual);
    setGeradoEm(new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }));
    setVista("depois");
    setExecutando(true);
    setLinhasLog(0);
    let n = 0;
    const passo = () => {
      n++;
      setLinhasLog(n);
      if (n < r.log.length) setTimeout(passo, 140);
      else {
        setExecutando(false);
        requestAnimationFrame(() => resultadoRef.current?.focus());
      }
    };
    setTimeout(passo, 120);
  }

  function baixarCsv() {
    if (!resultado || !arquivo) return;
    const comPendencia = regras.has("pendencias");
    const colunas = comPendencia ? [...resultado.colunas, "Pendência"] : resultado.colunas;
    const linhas = resultado.saida.map((l) => (comPendencia ? [...l.valores, l.pendencia ?? ""] : l.valores));
    const blob = new Blob([gerarCsv(colunas, linhas)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${arquivo.nome.replace(/\.(csv|txt)$/i, "").replace(/-?baguncado/, "")}-limpo.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const pronto = resultado && !executando;
  const m = resultado?.metricas;

  return (
    <>
      <div className="nao-imprimir">
        <header className="border-b border-as-grade bg-white">
          <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3.5 sm:px-6">
            <svg viewBox="0 0 32 32" aria-hidden className="size-8 shrink-0">
              <rect width="32" height="32" rx="6" fill="#1d6b44" />
              <path d="M7 11h18M7 17h18M7 23h18M13 7v18" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" />
              <rect x="14.5" y="12.5" width="9" height="3.5" fill="#fff0a3" />
            </svg>
            <div className="min-w-0 leading-tight">
              <p className="text-[17px] font-bold tracking-tight">AutoSheet</p>
              <p className="truncate text-xs text-[#5d655f]">Limpa planilhas de vendas e gera relatório, sem o arquivo sair do seu computador</p>
            </div>
          </div>
        </header>

        <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:py-8">
          <h1 className="sr-only">AutoSheet: automação de planilhas</h1>

          {/* Coluna de controles */}
          <div className="space-y-5 lg:col-span-4">
            <section aria-labelledby="passo-arquivo" className="rounded-lg border border-as-grade bg-white p-4">
              <h2 id="passo-arquivo" className="font-semibold">1. Planilha</h2>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setArrastando(false);
                  aoEscolher(e.dataTransfer.files[0]);
                }}
                className={`mt-3 flex cursor-pointer flex-col items-center rounded-md border-2 border-dashed px-4 py-6 text-center transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-as-verde/40 ${arrastando ? "border-as-verde bg-as-verde-2" : "border-[#c9cfca] hover:border-as-verde/60 hover:bg-[#f7faf8]"}`}
              >
                <Upload aria-hidden className="size-6 text-as-verde" />
                <span className="mt-2 text-sm font-medium">{arrastando ? "Solte o arquivo aqui" : "Arraste um .csv ou clique para escolher"}</span>
                <span className="mt-1 text-xs text-[#5d655f]">Separado por ponto e vírgula ou vírgula, até 5 MB</span>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".csv,text/csv,.txt"
                  className="sr-only"
                  onChange={(e) => {
                    aoEscolher(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              <button
                type="button"
                onClick={carregarExemplo}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-md border border-as-verde/40 bg-as-verde-2 px-3 py-2.5 text-sm font-semibold text-as-verde hover:border-as-verde"
              >
                <FileSpreadsheet aria-hidden className="size-4" />
                Carregar planilha bagunçada de exemplo
              </button>
              <div aria-live="polite">
                {erro && (
                  <p className="mt-3 flex gap-2 rounded-md bg-as-erro-2 px-3 py-2 text-sm text-as-erro">
                    <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
                    {erro}
                  </p>
                )}
                {arquivo && tabela && !erro && (
                  <div className="mt-3 flex items-start justify-between gap-2 rounded-md bg-[#f4f6f4] px-3 py-2 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{arquivo.nome}</p>
                      <p className="text-xs text-[#5d655f]">
                        {numero(tabela.linhas.length)} linhas, {tabela.colunas.length} colunas, {arquivo.codificacao}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTabela(null);
                        setArquivo(null);
                        setResultado(null);
                      }}
                      className="grid size-7 shrink-0 place-items-center rounded hover:bg-white"
                    >
                      <X aria-hidden className="size-4" />
                      <span className="sr-only">Remover planilha</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            <section aria-labelledby="passo-regras" className="rounded-lg border border-as-grade bg-white p-4">
              <h2 id="passo-regras" className="font-semibold">2. Regras</h2>
              <fieldset className="mt-2">
                <legend className="sr-only">Regras a aplicar</legend>
                {REGRAS.map((r) => (
                  <label key={r.id} className="flex cursor-pointer gap-3 border-b border-as-grade py-2.5 last:border-b-0">
                    <input type="checkbox" checked={regras.has(r.id)} onChange={() => alternarRegra(r.id)} className="mt-0.5 size-4 shrink-0 accent-[#1d6b44]" />
                    <span>
                      <span className="block text-sm font-medium">{r.nome}</span>
                      <span className="block text-xs leading-snug text-[#5d655f]">{r.detalhe}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
              <p className="mt-1 text-xs text-[#5d655f]">Espaços extras e status escritos de jeitos diferentes são sempre corrigidos.</p>
            </section>

            <button
              type="button"
              onClick={rodar}
              aria-busy={executando}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-as-verde px-4 py-3.5 font-semibold text-white transition-colors hover:bg-[#175837]"
            >
              <Play aria-hidden className="size-4 fill-current" />
              {executando ? "Executando…" : resultado ? "Executar de novo" : "Executar automação"}
            </button>
          </div>

          {/* Coluna de resultado */}
          <div className="min-w-0 space-y-5 lg:col-span-8">
            {!tabela && (
              <div className="grid min-h-[420px] place-items-center rounded-lg border border-dashed border-[#c9cfca] bg-white p-8 text-center">
                <div>
                  <svg viewBox="0 0 120 80" aria-hidden className="mx-auto w-32">
                    {Array.from({ length: 5 }).map((_, r) =>
                      Array.from({ length: 4 }).map((_, c) => (
                        <rect key={`${r}-${c}`} x={c * 30} y={r * 16} width="29" height="15" fill={r === 0 ? "#e6f1ea" : (r + c) % 3 === 0 ? "#fdecea" : "#f4f6f4"} />
                      )),
                    )}
                  </svg>
                  <p className="mt-4 font-medium">Nenhuma planilha carregada</p>
                  <p className="mx-auto mt-1 max-w-sm text-sm text-[#5d655f]">
                    Envie um CSV seu ou use a planilha de exemplo, que tem duplicadas, valores em formatos misturados e datas
                    inconsistentes.
                  </p>
                  <button type="button" onClick={carregarExemplo} className="mt-4 rounded-md bg-as-verde px-4 py-2 text-sm font-semibold text-white hover:bg-[#175837]">
                    Carregar exemplo
                  </button>
                </div>
              </div>
            )}

            {tabela && !resultado && (
              <section aria-labelledby="previa-t" className="rounded-lg border border-as-grade bg-white">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-as-grade px-4 py-3">
                  <h2 id="previa-t" className="font-semibold">Prévia da planilha original</h2>
                  <p className="text-xs text-[#5d655f]">
                    <span className="mr-1 inline-block size-2.5 rounded-sm bg-as-erro-2 align-middle ring-1 ring-as-erro/40" />
                    {problemas.size} células fora do padrão
                  </p>
                </div>
                <Grade tabela={tabela} problemas={problemas} />
              </section>
            )}

            {resultado && (
              <>
                {pronto && m && (
                  <div className="aparecer space-y-5">
                    {desatualizado && (
                      <p role="status" className="flex items-center gap-2 rounded-md border border-[#e9c46a] bg-[#fdf6e3] px-3 py-2 text-sm text-[#7a5a00]">
                        <AlertTriangle aria-hidden className="size-4 shrink-0" />
                        As regras ou o arquivo mudaram. Clique em Executar de novo para atualizar o resultado.
                      </p>
                    )}

                    <section aria-labelledby="res-t" className="rounded-lg border border-as-grade bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2 id="res-t" ref={resultadoRef} tabIndex={-1} className="font-semibold outline-none">
                          Resultado
                        </h2>
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={baixarCsv} className="inline-flex items-center gap-1.5 rounded-md bg-as-verde px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#175837]">
                            <Download aria-hidden className="size-4" />
                            Baixar CSV limpo
                          </button>
                          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md border border-as-grade bg-white px-3.5 py-2 text-sm font-semibold hover:bg-[#f4f6f4]">
                            <FileText aria-hidden className="size-4" />
                            Gerar relatório executivo
                          </button>
                        </div>
                      </div>
                      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                        {[
                          ["Linhas", `${m.entrada} → ${m.saida}`],
                          ["Duplicadas removidas", String(m.duplicadas)],
                          ["Células corrigidas", String(m.valores + m.datas + m.textos)],
                          ["Pendências", String(m.pendencias)],
                          ["Trabalho manual poupado", `≈ ${m.minutosEconomizados} min`],
                        ].map(([r, v]) => (
                          <div key={r} className="rounded-md bg-[#f4f6f4] px-3 py-2.5">
                            <dt className="text-xs text-[#5d655f]">{r}</dt>
                            <dd className="mt-0.5 font-mono-fx text-lg font-semibold tabular-nums">{v}</dd>
                          </div>
                        ))}
                      </dl>
                      <p className="mt-2 text-xs text-[#5d655f]">
                        Estimativa: 15 s por célula corrigida à mão, 30 s por duplicada, 20 s por pendência e 10 min para montar o
                        agrupamento. Processamento real: {m.msProcessamento.toFixed(1).replace(".", ",")} ms.
                      </p>
                    </section>

                    <section aria-labelledby="comp-t" className="rounded-lg border border-as-grade bg-white">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-as-grade px-4 py-3">
                        <h2 id="comp-t" className="font-semibold">Antes e depois</h2>
                        <div role="tablist" aria-label="Versão da planilha" className="inline-flex rounded-md border border-as-grade p-0.5">
                          {(["antes", "depois"] as const).map((v) => (
                            <button
                              key={v}
                              role="tab"
                              type="button"
                              aria-selected={vista === v}
                              onClick={() => setVista(v)}
                              className={`rounded px-3 py-1 text-sm font-medium capitalize ${vista === v ? "bg-as-verde text-white" : "text-[#5d655f] hover:text-[#1c1f1d]"}`}
                            >
                              {v === "antes" ? `Antes (${m.entrada})` : `Depois (${m.saida})`}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div role="tabpanel" aria-label={vista === "antes" ? "Planilha original" : "Planilha limpa"}>
                        {vista === "antes" && tabela ? (
                          <Grade tabela={tabela} problemas={problemas} duplicadas={resultado.duplicadasOrigem} />
                        ) : (
                          <GradeDepois resultado={resultado} />
                        )}
                      </div>
                      <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-as-grade px-4 py-2.5 text-xs text-[#5d655f]">
                        {vista === "antes" ? (
                          <>
                            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-as-erro-2 align-middle ring-1 ring-as-erro/40" />fora do padrão</span>
                            <span><span className="mr-1 line-through">texto</span>linha duplicada</span>
                          </>
                        ) : (
                          <>
                            <span><span className="mr-1 inline-block size-2.5 rounded-sm bg-as-marca align-middle ring-1 ring-[#d4b800]/50" />célula corrigida (passe o mouse para ver o valor antigo)</span>
                            <span><span className="mr-1 inline-block h-2.5 w-1 bg-as-erro align-middle" />pendência</span>
                          </>
                        )}
                      </p>
                    </section>

                    {resultado.grupos && (
                      <div className="grid gap-5 md:grid-cols-2">
                        <Agrupamento titulo="Faturamento pago por categoria" grupos={resultado.grupos.categoria} />
                        <Agrupamento titulo="Faturamento pago por vendedor" grupos={resultado.grupos.vendedor} />
                      </div>
                    )}
                  </div>
                )}

                <section aria-labelledby="log-t" className="rounded-lg border border-as-grade bg-white">
                  <h2 id="log-t" className="border-b border-as-grade px-4 py-3 font-semibold">Log da execução</h2>
                  <ol className="max-h-64 space-y-1 overflow-y-auto px-4 py-3 font-mono-fx text-[12.5px] leading-relaxed" aria-live="polite">
                    {resultado.log.slice(0, linhasLog).map((l, i) => (
                      <li key={i} className="aparecer grid grid-cols-[18px_78px_1fr] gap-1">
                        {l.tipo === "ok" ? (
                          <Check aria-label="ok" className="mt-0.5 size-3.5 text-as-verde" />
                        ) : l.tipo === "aviso" ? (
                          <AlertTriangle aria-label="atenção" className="mt-0.5 size-3.5 text-[#b26b00]" />
                        ) : (
                          <CircleDot aria-label="info" className="mt-0.5 size-3.5 text-[#5d655f]" />
                        )}
                        <span className="text-[#8a918b] tabular-nums">{fmtMs(l.ms)}</span>
                        <span>{l.texto}</span>
                      </li>
                    ))}
                    {executando && <li className="text-[#8a918b]">processando…</li>}
                  </ol>
                </section>
              </>
            )}
          </div>
        </main>
      </div>

      {resultado && arquivo && <Relatorio resultado={resultado} arquivo={arquivo.nome} geradoEm={geradoEm} />}
    </>
  );
}

function Grade({ tabela, problemas, duplicadas }: { tabela: Tabela; problemas: Set<string>; duplicadas?: Set<number> }) {
  return (
    <div className="relative max-h-[460px] overflow-auto">
      <table className="w-full border-collapse font-mono-fx text-[12.5px]">
        <thead className="sticky top-0 z-10 bg-[#f4f6f4] text-left text-[#5d655f]">
          <tr>
            <th scope="col" className="border-b border-as-grade px-2 py-1.5 font-medium">#</th>
            {tabela.colunas.map((c) => (
              <th key={c} scope="col" className="border-b border-l border-as-grade px-2 py-1.5 font-sans-as font-semibold whitespace-nowrap text-[#1c1f1d]">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tabela.linhas.map((l, i) => {
            const dup = duplicadas?.has(i);
            return (
              <tr key={i} className={dup ? "bg-[#f4f6f4] text-[#8a918b] line-through" : ""}>
                <td className="border-b border-as-grade px-2 py-1 text-[#8a918b] tabular-nums">{i + 2}</td>
                {l.map((v, c) => (
                  <td key={c} className={`border-b border-l border-as-grade px-2 py-1 whitespace-pre ${!dup && problemas.has(`${i}:${c}`) ? "bg-as-erro-2/70 text-as-erro" : ""}`}>
                    {v || <span className="text-[#b8beb9] no-underline">vazio</span>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GradeDepois({ resultado }: { resultado: Resultado }) {
  const temPendencia = resultado.saida.some((l) => l.pendencia);
  return (
    <div className="relative max-h-[460px] overflow-auto">
      <table className="w-full border-collapse font-mono-fx text-[12.5px]">
        <thead className="sticky top-0 z-10 bg-[#f4f6f4] text-left">
          <tr>
            <th scope="col" className="border-b border-as-grade px-2 py-1.5 font-medium text-[#5d655f]">#</th>
            {resultado.colunas.map((c) => (
              <th key={c} scope="col" className="border-b border-l border-as-grade px-2 py-1.5 font-sans-as font-semibold whitespace-nowrap">{c}</th>
            ))}
            {temPendencia && <th scope="col" className="border-b border-l border-as-grade px-2 py-1.5 font-sans-as font-semibold whitespace-nowrap text-as-erro">Pendência</th>}
          </tr>
        </thead>
        <tbody>
          {resultado.saida.map((l) => (
            <tr key={l.origem} className={l.pendencia ? "shadow-[inset_3px_0_0_#b42318]" : ""}>
              <td className="border-b border-as-grade px-2 py-1 text-[#8a918b] tabular-nums">{l.origem + 2}</td>
              {l.valores.map((v, c) => {
                const antes = l.alteradas[c];
                return (
                  <td
                    key={c}
                    title={antes !== undefined ? `Antes: "${antes}"` : undefined}
                    className={`border-b border-l border-as-grade px-2 py-1 whitespace-nowrap ${antes !== undefined ? "bg-as-marca/80" : ""}`}
                  >
                    {v || <span className="text-[#b8beb9]">vazio</span>}
                    {antes !== undefined && <span className="sr-only"> (antes: {antes || "vazio"})</span>}
                  </td>
                );
              })}
              {temPendencia && <td className="border-b border-l border-as-grade px-2 py-1 font-sans-as whitespace-nowrap text-as-erro">{l.pendencia}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Agrupamento({ titulo, grupos }: { titulo: string; grupos: Grupo[] }) {
  const max = Math.max(1, ...grupos.map((g) => g.pago));
  return (
    <section className="rounded-lg border border-as-grade bg-white p-4">
      <h2 className="font-semibold">{titulo}</h2>
      {grupos.length === 0 ? (
        <p className="mt-2 text-sm text-[#5d655f]">Coluna não encontrada nesta planilha.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {grupos.map((g) => (
            <li key={g.nome}>
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{g.nome}</span>
                <span className="font-mono-fx tabular-nums">{moeda(g.pago)}</span>
              </div>
              <div className="mt-1 h-2 rounded-sm bg-[#eef1ee]">
                <div className="h-2 rounded-sm bg-as-verde transition-[width] duration-700" style={{ width: `${(g.pago / max) * 100}%` }} />
              </div>
              <p className="mt-0.5 text-xs text-[#5d655f]">
                {g.qtd} {g.qtd === 1 ? "venda paga" : "vendas pagas"}
                {g.pendente > 0 && `, ${moeda(g.pendente)} pendente`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Relatorio({ resultado, arquivo, geradoEm }: { resultado: Resultado; arquivo: string; geradoEm: string }) {
  const { totais, metricas: m, grupos } = resultado;
  const pendentes = resultado.saida.filter((l) => l.pendencia);
  const ticket = totais.qtdPago ? totais.pago / totais.qtdPago : 0;
  return (
    <div className="area-impressao font-sans-as text-[12px] leading-relaxed">
      <div className="flex items-end justify-between border-b-2 border-[#1d6b44] pb-2">
        <div>
          <p className="text-[10px] text-[#555]">AutoSheet</p>
          <h1 className="text-xl font-bold">Relatório executivo de vendas</h1>
        </div>
        <p className="text-right text-[10px] text-[#555]">
          Arquivo: {arquivo}
          <br />
          Gerado em {geradoEm}
        </p>
      </div>
      {totais.periodo && <p className="mt-2">Período: {totais.periodo[0]} a {totais.periodo[1]}</p>}

      <table className="mt-4 w-full border-collapse">
        <tbody>
          <tr>
            {[
              ["Faturamento pago", moeda(totais.pago)],
              ["A receber", moeda(totais.pendente)],
              ["Ticket médio", moeda(ticket)],
              ["Vendas válidas", String(m.saida)],
            ].map(([r, v]) => (
              <td key={r} className="border border-[#ccc] p-2">
                <p className="text-[10px] text-[#555]">{r}</p>
                <p className="text-base font-bold">{v}</p>
              </td>
            ))}
          </tr>
        </tbody>
      </table>

      {grupos && (
        <div className="mt-5 grid grid-cols-2 gap-6">
          {(
            [
              ["Por categoria", grupos.categoria],
              ["Por vendedor", grupos.vendedor],
            ] as const
          ).map(([t, lista]) => (
            <div key={t}>
              <h2 className="font-bold">{t}</h2>
              <table className="mt-1 w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#999] text-left text-[10px]">
                    <th className="py-1">Nome</th>
                    <th className="py-1 text-right">Pago</th>
                    <th className="py-1 text-right">Pendente</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((g) => (
                    <tr key={g.nome} className="border-b border-[#ddd]">
                      <td className="py-1">{g.nome}</td>
                      <td className="py-1 text-right">{moeda(g.pago)}</td>
                      <td className="py-1 text-right">{g.pendente ? moeda(g.pendente) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {pendentes.length > 0 && (
        <div className="mt-5">
          <h2 className="font-bold">Pendências para conferir ({pendentes.length})</h2>
          <table className="mt-1 w-full border-collapse">
            <thead>
              <tr className="border-b border-[#999] text-left text-[10px]">
                <th className="py-1">Linha</th>
                {resultado.colunas.slice(0, 3).map((c) => (
                  <th key={c} className="py-1">{c}</th>
                ))}
                <th className="py-1">Motivo</th>
              </tr>
            </thead>
            <tbody>
              {pendentes.map((l) => (
                <tr key={l.origem} className="border-b border-[#ddd]">
                  <td className="py-1">{l.origem + 2}</td>
                  {l.valores.slice(0, 3).map((v, i) => (
                    <td key={i} className="py-1">{v || "—"}</td>
                  ))}
                  <td className="py-1">{l.pendencia}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-5">
        <h2 className="font-bold">O que a automação corrigiu</h2>
        <ul className="mt-1 list-disc pl-5">
          <li>{m.duplicadas} linhas duplicadas removidas ({m.entrada} na entrada, {m.saida} na saída)</li>
          <li>{m.valores} valores em reais padronizados e {m.datas} datas convertidas para DD/MM/AAAA</li>
          <li>{m.textos} células com espaços, maiúsculas ou status fora do padrão</li>
          <li>Tempo manual estimado poupado: cerca de {m.minutosEconomizados} minutos</li>
        </ul>
      </div>
      <p className="mt-8 text-[10px] text-[#777]">Relatório gerado no navegador pelo AutoSheet, demo de Caio Alves. Dados fictícios.</p>
    </div>
  );
}
