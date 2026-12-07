"use client";

import { useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Columns3, FileText, Pencil, Plus, QrCode, RotateCcw, Search, Table2, X } from "lucide-react";
import { useHoje } from "@/lib/datas";
import { moeda } from "@/lib/formato";
import { ReciboImpressao, ModalCobranca } from "./cobranca";
import {
  ETAPAS,
  EMPRESA,
  nomeEtapa,
  proximaEtapa,
  restaurarExemplo,
  salvarOrdens,
  totalOrdem,
  useOrdens,
  type Etapa,
  type Ordem,
} from "./dados";
import { GraficoReceita } from "./grafico";
import { ModalOrdem } from "./modal-ordem";

type Aviso = { texto: string; desfazer?: Ordem[] } | null;
const br = (iso: string) => iso.split("-").reverse().slice(0, 2).join("/");

function Selo({ etapa }: { etapa: Etapa }) {
  const e = ETAPAS.find((x) => x.id === etapa)!;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap" style={{ color: e.cor, background: e.fundo }}>
      <span aria-hidden className="size-1.5 rounded-full" style={{ background: e.cor }} />
      {e.nome}
    </span>
  );
}

function resumoItens(o: Ordem) {
  const [primeiro, ...resto] = o.itens;
  if (!primeiro) return "Sem itens";
  return resto.length ? `${primeiro.descricao} e mais ${resto.length}` : primeiro.descricao;
}

export function FluxoApp() {
  const estado = useOrdens();
  const hoje = useHoje();

  if (!estado || !hoje) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6" aria-busy="true">
        <p className="sr-only">Carregando o painel…</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[104px] animate-pulse rounded-lg border border-fx-borda bg-white" />
          ))}
        </div>
        <div className="mt-4 h-72 animate-pulse rounded-lg border border-fx-borda bg-white" />
      </div>
    );
  }
  return <Painel ordens={estado.ordens} salvaLocal={estado.salvaLocal} hoje={hoje} />;
}

function Painel({ ordens, salvaLocal, hoje }: { ordens: Ordem[]; salvaLocal: boolean; hoje: string }) {
  const [vista, setVista] = useState<"tabela" | "quadro">("tabela");
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Etapa | "todas">("todas");
  const [editando, setEditando] = useState<Ordem | "nova" | null>(null);
  const [cobrando, setCobrando] = useState<string | null>(null);
  const [aviso, setAviso] = useState<Aviso>(null);
  const [limite, setLimite] = useState(15);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mes = hoje.slice(0, 7);
  const ativas = ordens.filter((o) => o.etapa !== "concluido");
  const concluidas = ordens.filter((o) => o.etapa === "concluido");
  const receitaMes = concluidas.filter((o) => o.pagoEm?.startsWith(mes)).reduce((s, o) => s + totalOrdem(o), 0);
  const pagasMes = concluidas.filter((o) => o.pagoEm?.startsWith(mes)).length;
  const aReceber = ordens.filter((o) => o.etapa === "execucao" || o.etapa === "pagamento");
  const emAberto = aReceber.reduce((s, o) => s + totalOrdem(o), 0);
  const ticket = concluidas.length ? concluidas.reduce((s, o) => s + totalOrdem(o), 0) / concluidas.length : 0;
  const proximoNumero = Math.max(1000, ...ordens.map((o) => o.numero)) + 1;

  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const filtradas = ordens
    .filter((o) => (vista === "tabela" && filtro !== "todas" ? o.etapa === filtro : true))
    .filter((o) =>
      termo
        ? [o.cliente, o.equipamento, String(o.numero), ...o.itens.map((i) => i.descricao)].join(" ").toLocaleLowerCase("pt-BR").includes(termo)
        : true,
    )
    .sort((a, b) => b.numero - a.numero);

  const ordemCobrada = cobrando ? ordens.find((o) => o.id === cobrando) ?? null : null;

  function avisar(texto: string, anterior?: Ordem[]) {
    setAviso({ texto, desfazer: anterior });
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(null), 7000);
  }

  function mover(o: Ordem) {
    const prox = proximaEtapa(o.etapa);
    if (!prox) return;
    const anterior = ordens;
    salvarOrdens(ordens.map((x) => (x.id === o.id ? { ...x, etapa: prox, pagoEm: prox === "concluido" ? hoje : x.pagoEm } : x)));
    avisar(`OS ${o.numero} foi para ${nomeEtapa(prox)}.`, anterior);
  }

  function salvar(o: Ordem) {
    const existe = ordens.some((x) => x.id === o.id);
    salvarOrdens(existe ? ordens.map((x) => (x.id === o.id ? o : x)) : [o, ...ordens]);
    setEditando(null);
    avisar(existe ? `OS ${o.numero} salva.` : `OS ${o.numero} criada em ${nomeEtapa(o.etapa)}.`);
  }

  function excluir(o: Ordem) {
    const anterior = ordens;
    salvarOrdens(ordens.filter((x) => x.id !== o.id));
    setEditando(null);
    avisar(`OS ${o.numero} excluída.`, anterior);
  }

  function marcarPaga(o: Ordem) {
    const anterior = ordens;
    salvarOrdens(ordens.map((x) => (x.id === o.id ? { ...x, etapa: "concluido" as const, pagoEm: hoje } : x)));
    avisar(`Pagamento da OS ${o.numero} confirmado. Receita do mês atualizada.`, anterior);
  }

  function restaurar() {
    const anterior = ordens;
    restaurarExemplo();
    setBusca("");
    setFiltro("todas");
    avisar("Dados de exemplo restaurados.", anterior);
  }

  const kpis = [
    { rotulo: "Receita confirmada", valor: moeda(receitaMes), nota: `${pagasMes} ${pagasMes === 1 ? "pagamento" : "pagamentos"} neste mês` },
    { rotulo: "Em aberto", valor: moeda(emAberto), nota: `${aReceber.length} ordens em execução ou aguardando` },
    { rotulo: "Ordens ativas", valor: String(ativas.length), nota: `${ativas.filter((o) => o.etapa === "orcamento").length} ainda em orçamento` },
    { rotulo: "Ticket médio", valor: moeda(ticket), nota: `média de ${concluidas.length} ordens concluídas` },
  ];

  const botaoAvancar = (o: Ordem, compacto = false) => {
    const e = ETAPAS.find((x) => x.id === o.etapa)!;
    if (!e.acao) return null;
    return (
      <button
        type="button"
        onClick={() => mover(o)}
        className={`inline-flex items-center gap-1 rounded-md border border-fx-petro/30 bg-fx-petro-2 font-medium text-fx-petro hover:border-fx-petro ${compacto ? "px-2 py-1 text-xs" : "px-2.5 py-1.5 text-[13px]"}`}
      >
        {e.acao}
        <ArrowRight aria-hidden className="size-3.5" />
        <span className="sr-only"> da OS {o.numero}</span>
      </button>
    );
  };

  const acoes = (o: Ordem) => (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setEditando(o)} className="grid size-8 place-items-center rounded-md text-fx-suave hover:bg-fx-fundo hover:text-fx-tinta" title="Editar">
        <Pencil aria-hidden className="size-4" />
        <span className="sr-only">Editar OS {o.numero}</span>
      </button>
      <button type="button" onClick={() => setCobrando(o.id)} className="grid size-8 place-items-center rounded-md text-fx-suave hover:bg-fx-fundo hover:text-fx-tinta" title={o.etapa === "concluido" ? "Recibo" : "Cobrança Pix"}>
        {o.etapa === "concluido" ? <FileText aria-hidden className="size-4" /> : <QrCode aria-hidden className="size-4" />}
        <span className="sr-only">{o.etapa === "concluido" ? "Recibo" : "Cobrança Pix"} da OS {o.numero}</span>
      </button>
    </div>
  );

  return (
    <>
      <div className="nao-imprimir">
        <header className="border-b border-fx-borda bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 32 32" aria-hidden className="size-8">
                <rect width="32" height="32" rx="7" fill="#0e5e6f" />
                <path d="M8 10h9M8 16h13M8 22h6" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
                <circle cx="22" cy="22" r="3" fill="#7fd6c4" />
              </svg>
              <div className="leading-tight">
                <p className="text-[17px] font-bold tracking-tight">FluxoOS</p>
                <p className="text-xs text-fx-suave">{EMPRESA.nome}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={restaurar} className="inline-flex items-center gap-1.5 rounded-md border border-fx-borda bg-white px-3 py-2 text-sm font-medium hover:bg-fx-fundo">
                <RotateCcw aria-hidden className="size-4" />
                <span className="hidden sm:inline">Restaurar dados de exemplo</span>
                <span className="sm:hidden">Restaurar exemplo</span>
              </button>
              <button type="button" onClick={() => setEditando("nova")} className="inline-flex items-center gap-1.5 rounded-md bg-fx-petro px-3.5 py-2 text-sm font-semibold text-white hover:bg-[#0b4c5a]">
                <Plus aria-hidden className="size-4" />
                Nova ordem
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          <h1 className="sr-only">Painel de ordens de serviço</h1>

          {!salvaLocal && (
            <p role="alert" className="mb-4 flex items-start gap-2 rounded-md border border-[#e9c46a] bg-[#fdf6e3] px-3 py-2.5 text-sm text-[#7a5a00]">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
              Este navegador bloqueou o armazenamento local. Você pode usar o painel, mas as alterações somem ao recarregar a página.
            </p>
          )}

          <section aria-label="Indicadores" className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {kpis.map((k) => (
              <div key={k.rotulo} className="min-w-0 rounded-lg border border-fx-borda bg-white px-3 py-3 sm:px-4 sm:py-3.5">
                <p className="text-[13px] text-fx-suave">{k.rotulo}</p>
                <p aria-live="polite" className="mt-1 truncate font-mono-fx text-[1.05rem] leading-tight font-semibold tracking-tight tabular-nums sm:text-[1.6rem]">
                  {k.valor}
                </p>
                <p className="mt-1 text-xs text-fx-suave">{k.nota}</p>
              </div>
            ))}
          </section>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <section aria-labelledby="graf-t" className="rounded-lg border border-fx-borda bg-white p-4 lg:col-span-2">
              <div className="flex items-baseline justify-between gap-2">
                <h2 id="graf-t" className="font-semibold">Receita dos últimos 6 meses</h2>
                <p className="hidden text-xs text-fx-suave sm:block">Passe o mouse ou use Tab nas barras</p>
              </div>
              <div className="mt-4">
                <GraficoReceita ordens={ordens} hoje={hoje} />
              </div>
            </section>
            <section aria-labelledby="rec-t" className="flex flex-col rounded-lg border border-fx-borda bg-white p-4">
              <h2 id="rec-t" className="font-semibold">Aguardando pagamento</h2>
              {ordens.filter((o) => o.etapa === "pagamento").length === 0 ? (
                <p className="mt-3 text-sm text-fx-suave">Nenhuma cobrança pendente. Quando uma ordem for finalizada, ela aparece aqui.</p>
              ) : (
                <ul className="mt-2 divide-y divide-fx-borda">
                  {ordens
                    .filter((o) => o.etapa === "pagamento")
                    .map((o) => (
                      <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{o.cliente}</p>
                          <p className="text-xs text-fx-suave">OS {o.numero}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-fx text-sm tabular-nums">{moeda(totalOrdem(o))}</span>
                          <button type="button" onClick={() => setCobrando(o.id)} className="rounded-md bg-fx-petro px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#0b4c5a]">
                            Cobrar via Pix
                            <span className="sr-only"> OS {o.numero}</span>
                          </button>
                        </div>
                      </li>
                    ))}
                </ul>
              )}
              <div className="mt-auto flex items-baseline justify-between border-t border-fx-borda pt-3 text-sm">
                <span className="text-fx-suave">Total a receber</span>
                <span className="font-mono-fx text-lg font-semibold tabular-nums">
                  {moeda(ordens.filter((o) => o.etapa === "pagamento").reduce((s, o) => s + totalOrdem(o), 0))}
                </span>
              </div>
            </section>
          </div>

          <section aria-labelledby="ordens-t" className="mt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="ordens-t" className="text-xl font-semibold">Ordens de serviço</h2>
              <div role="tablist" aria-label="Forma de exibição" className="inline-flex rounded-md border border-fx-borda bg-white p-0.5">
                {(
                  [
                    ["tabela", "Tabela", Table2],
                    ["quadro", "Quadro de etapas", Columns3],
                  ] as const
                ).map(([id, nome, Icone]) => (
                  <button
                    key={id}
                    role="tab"
                    type="button"
                    aria-selected={vista === id}
                    aria-controls="ordens-vista"
                    onClick={() => setVista(id)}
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-sm font-medium transition-colors ${vista === id ? "bg-fx-tinta text-white" : "text-fx-suave hover:text-fx-tinta"}`}
                  >
                    <Icone aria-hidden className="size-4" />
                    {nome}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <div className="relative min-w-0 flex-1 sm:max-w-sm">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fx-suave" />
                <label htmlFor="busca" className="sr-only">Buscar por cliente, equipamento ou serviço</label>
                <input
                  id="busca"
                  type="search"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Buscar cliente, equipamento ou serviço"
                  className="w-full rounded-md border border-fx-borda bg-white py-2 pr-3 pl-9 text-sm outline-none focus:border-fx-petro focus:ring-2 focus:ring-fx-petro/20"
                />
              </div>
              {vista === "tabela" && (
                <>
                  <label htmlFor="filtro" className="sr-only">Filtrar por etapa</label>
                  <select
                    id="filtro"
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value as Etapa | "todas")}
                    className="rounded-md border border-fx-borda bg-white px-3 py-2 text-sm outline-none focus:border-fx-petro"
                  >
                    <option value="todas">Todas as etapas</option>
                    {ETAPAS.map((e) => (
                      <option key={e.id} value={e.id}>{e.nome}</option>
                    ))}
                  </select>
                </>
              )}
              <p role="status" className="self-center text-[13px] text-fx-suave">
                {filtradas.length} {filtradas.length === 1 ? "ordem" : "ordens"}
              </p>
            </div>

            <div id="ordens-vista" role="tabpanel" aria-labelledby="ordens-t" className="mt-3">
              {filtradas.length === 0 ? (
                <div className="rounded-lg border border-dashed border-fx-borda bg-white px-6 py-12 text-center">
                  <p className="font-medium">
                    {ordens.length === 0 ? "Nenhuma ordem cadastrada ainda" : "Nenhuma ordem encontrada com esses filtros"}
                  </p>
                  <p className="mt-1 text-sm text-fx-suave">
                    {ordens.length === 0 ? "Crie a primeira ordem ou restaure os dados de exemplo." : "Confira a busca ou mostre todas as etapas."}
                  </p>
                  <div className="mt-4 flex justify-center gap-2">
                    {ordens.length === 0 ? (
                      <button type="button" onClick={() => setEditando("nova")} className="rounded-md bg-fx-petro px-3.5 py-2 text-sm font-semibold text-white">Nova ordem</button>
                    ) : (
                      <button type="button" onClick={() => { setBusca(""); setFiltro("todas"); }} className="rounded-md border border-fx-borda bg-white px-3.5 py-2 text-sm font-medium hover:bg-fx-fundo">Limpar filtros</button>
                    )}
                  </div>
                </div>
              ) : vista === "tabela" ? (
                <>
                  {/* Tabela no desktop */}
                  <div className="relative hidden overflow-hidden rounded-lg border border-fx-borda bg-white md:block">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead className="bg-fx-fundo/70 text-xs text-fx-suave">
                        <tr>
                          <th scope="col" className="px-4 py-2.5 font-medium">OS</th>
                          <th scope="col" className="px-4 py-2.5 font-medium">Cliente e equipamento</th>
                          <th scope="col" className="hidden px-4 py-2.5 font-medium lg:table-cell">Serviços</th>
                          <th scope="col" className="px-4 py-2.5 font-medium">Etapa</th>
                          <th scope="col" className="px-4 py-2.5 text-right font-medium">Total</th>
                          <th scope="col" className="px-4 py-2.5 font-medium"><span className="sr-only">Ações</span></th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtradas.slice(0, limite).map((o) => (
                          <tr key={o.id} className="border-t border-fx-borda align-middle hover:bg-fx-fundo/40">
                            <td className="px-4 py-3 font-mono-fx text-[13px] tabular-nums">
                              {o.numero}
                              <span className="block text-[11px] text-fx-suave">{br(o.criadaEm)}</span>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{o.cliente}</p>
                              <p className="text-xs text-fx-suave">{o.equipamento}</p>
                            </td>
                            <td className="hidden max-w-[280px] px-4 py-3 text-fx-suave lg:table-cell">
                              <p className="truncate">{resumoItens(o)}</p>
                            </td>
                            <td className="px-4 py-3"><Selo etapa={o.etapa} /></td>
                            <td className="px-4 py-3 text-right font-mono-fx tabular-nums">{moeda(totalOrdem(o))}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center justify-end gap-2">
                                {botaoAvancar(o, true)}
                                {acoes(o)}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Lista no celular */}
                  <ul className="space-y-2 md:hidden">
                    {filtradas.slice(0, limite).map((o) => (
                      <li key={o.id} className="rounded-lg border border-fx-borda bg-white p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-medium">{o.cliente}</p>
                            <p className="text-xs text-fx-suave">OS {o.numero}, {o.equipamento}</p>
                          </div>
                          <span className="font-mono-fx text-sm tabular-nums">{moeda(totalOrdem(o))}</span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <Selo etapa={o.etapa} />
                          <div className="flex items-center gap-1">
                            {botaoAvancar(o, true)}
                            {acoes(o)}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {filtradas.length > limite && (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-sm text-fx-suave">
                      <span>Mostrando {limite} de {filtradas.length}</span>
                      <button type="button" onClick={() => setLimite((l) => l + 15)} className="rounded-md border border-fx-borda bg-white px-3.5 py-2 font-medium text-fx-tinta hover:bg-fx-fundo">
                        Mostrar mais {Math.min(15, filtradas.length - limite)}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {ETAPAS.map((e) => {
                    const daEtapa = filtradas.filter((o) => o.etapa === e.id);
                    const soma = daEtapa.reduce((s, o) => s + totalOrdem(o), 0);
                    return (
                      <section key={e.id} aria-label={e.nome} className="flex flex-col rounded-lg bg-[#e8eaee] p-2">
                        <div className="flex items-center justify-between px-1.5 pt-1 pb-2">
                          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
                            <span aria-hidden className="size-2 rounded-full" style={{ background: e.cor }} />
                            {e.nome}
                            <span className="font-normal text-fx-suave">{daEtapa.length}</span>
                          </h3>
                          <span className="font-mono-fx text-xs text-fx-suave tabular-nums">{moeda(soma)}</span>
                        </div>
                        <ul className="flex flex-col gap-2">
                          {daEtapa.length === 0 && <li className="rounded-md border border-dashed border-[#c5cad2] px-3 py-6 text-center text-xs text-fx-suave">Nenhuma ordem aqui</li>}
                          {daEtapa.slice(0, e.id === "concluido" ? 6 : undefined).map((o) => (
                            <li key={o.id} className="aparecer rounded-md border border-fx-borda bg-white p-3">
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-medium leading-snug">{o.cliente}</p>
                                <span className="font-mono-fx text-[11px] text-fx-suave">{o.numero}</span>
                              </div>
                              <p className="mt-0.5 text-xs text-fx-suave">{o.equipamento}</p>
                              <p className="mt-2 font-mono-fx text-sm font-semibold tabular-nums">{moeda(totalOrdem(o))}</p>
                              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1.5 border-t border-fx-borda pt-2.5">
                                {botaoAvancar(o, true) ?? <span className="text-xs text-[#1f6b45]">Pago em {o.pagoEm ? br(o.pagoEm) : "—"}</span>}
                                {acoes(o)}
                              </div>
                            </li>
                          ))}
                          {e.id === "concluido" && daEtapa.length > 6 && (
                            <li className="px-1.5 text-xs text-fx-suave">
                              E mais {daEtapa.length - 6} concluídas.{" "}
                              <button type="button" onClick={() => { setVista("tabela"); setFiltro("concluido"); }} className="font-medium text-fx-petro underline">Ver na tabela</button>
                            </li>
                          )}
                        </ul>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>

      {editando && (
        <ModalOrdem
          ordem={editando === "nova" ? null : editando}
          proximoNumero={proximoNumero}
          hoje={hoje}
          aoFechar={() => setEditando(null)}
          aoSalvar={salvar}
          aoExcluir={excluir}
        />
      )}
      {ordemCobrada && (
        <>
          <ModalCobranca ordem={ordemCobrada} aoFechar={() => setCobrando(null)} aoMarcarPaga={marcarPaga} />
          <ReciboImpressao o={ordemCobrada} />
        </>
      )}

      <div aria-live="polite" className="nao-imprimir pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex justify-center px-4">
        {aviso && (
          <div className="aparecer pointer-events-auto flex max-w-lg items-center gap-3 rounded-lg bg-fx-tinta py-2.5 pr-2 pl-4 text-sm text-white shadow-lg">
            <p>{aviso.texto}</p>
            {aviso.desfazer && (
              <button
                type="button"
                onClick={() => {
                  salvarOrdens(aviso.desfazer!);
                  setAviso({ texto: "Alteração desfeita." });
                }}
                className="shrink-0 rounded-md px-2.5 py-1 font-semibold text-[#7fd6c4] hover:bg-white/10"
              >
                Desfazer
              </button>
            )}
            <button type="button" onClick={() => setAviso(null)} className="grid size-7 shrink-0 place-items-center rounded-md hover:bg-white/10">
              <X aria-hidden className="size-4" />
              <span className="sr-only">Fechar aviso</span>
            </button>
          </div>
        )}
      </div>
    </>
  );
}
