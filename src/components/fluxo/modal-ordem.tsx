"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { moeda } from "@/lib/formato";
import { idCurto } from "@/lib/formato";
import { Dialogo } from "./dialogo";
import { ETAPAS, type Etapa, type Ordem } from "./dados";

type ItemForm = { id: string; descricao: string; qtd: string; valor: string };
type Erros = { cliente?: string; equipamento?: string; itens?: string; linhas: Record<string, { descricao?: string; qtd?: string; valor?: string }> };

/** "1.250,50" | "1250.5" | "R$ 90" -> número */
export function lerValor(v: string) {
  const limpo = v.replace(/[^\d,.-]/g, "");
  if (!limpo) return NaN;
  const normal = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  return Number(normal);
}

const paraForm = (o: Ordem | null): ItemForm[] =>
  o
    ? o.itens.map((i) => ({ id: i.id, descricao: i.descricao, qtd: String(i.qtd), valor: i.valor.toFixed(2).replace(".", ",") }))
    : [{ id: "novo-1", descricao: "", qtd: "1", valor: "" }];

type Props = {
  ordem: Ordem | null; // null = nova
  proximoNumero: number;
  hoje: string;
  aoFechar: () => void;
  aoSalvar: (o: Ordem) => void;
  aoExcluir: (o: Ordem) => void;
};

export function ModalOrdem({ ordem, proximoNumero, hoje, aoFechar, aoSalvar, aoExcluir }: Props) {
  const [cliente, setCliente] = useState(ordem?.cliente ?? "");
  const [telefone, setTelefone] = useState(ordem?.telefone ?? "");
  const [equipamento, setEquipamento] = useState(ordem?.equipamento ?? "");
  const [etapa, setEtapa] = useState<Etapa>(ordem?.etapa ?? "orcamento");
  const [obs, setObs] = useState(ordem?.obs ?? "");
  const [itens, setItens] = useState<ItemForm[]>(() => paraForm(ordem));
  const [erros, setErros] = useState<Erros | null>(null);

  const total = itens.reduce((s, i) => {
    const q = Number(i.qtd);
    const v = lerValor(i.valor);
    return s + (Number.isFinite(q) && Number.isFinite(v) ? q * v : 0);
  }, 0);

  function validar(): Erros {
    const e: Erros = { linhas: {} };
    if (cliente.trim().length < 3) e.cliente = "Informe o nome do cliente.";
    if (!equipamento.trim()) e.equipamento = "Diga qual é o equipamento ou serviço.";
    if (itens.length === 0) e.itens = "Adicione pelo menos um item.";
    itens.forEach((i) => {
      const l: Erros["linhas"][string] = {};
      if (!i.descricao.trim()) l.descricao = "Descreva o item";
      const q = Number(i.qtd);
      if (!Number.isInteger(q) || q < 1) l.qtd = "Mín. 1";
      const v = lerValor(i.valor);
      if (!Number.isFinite(v) || v <= 0) l.valor = "Valor inválido";
      if (Object.keys(l).length) e.linhas[i.id] = l;
    });
    return e;
  }

  function salvar(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validar();
    const temErro = e.cliente || e.equipamento || e.itens || Object.keys(e.linhas).length;
    if (temErro) {
      setErros(e);
      const primeiro = e.cliente
        ? "os-cliente"
        : e.equipamento
          ? "os-equip"
          : Object.keys(e.linhas)[0]
            ? `os-item-${Object.keys(e.linhas)[0]}-${Object.keys(e.linhas[Object.keys(e.linhas)[0]])[0]}`
            : null;
      if (primeiro) document.getElementById(primeiro)?.focus();
      return;
    }
    const concluiuAgora = etapa === "concluido" && ordem?.etapa !== "concluido";
    aoSalvar({
      id: ordem?.id ?? `os-${idCurto(6)}`,
      numero: ordem?.numero ?? proximoNumero,
      cliente: cliente.trim(),
      telefone: telefone.trim(),
      equipamento: equipamento.trim(),
      etapa,
      obs: obs.trim(),
      criadaEm: ordem?.criadaEm ?? hoje,
      pagoEm: etapa === "concluido" ? (concluiuAgora ? hoje : ordem?.pagoEm ?? hoje) : undefined,
      itens: itens.map((i) => ({ id: i.id, descricao: i.descricao.trim(), qtd: Number(i.qtd), valor: lerValor(i.valor) })),
    });
  }

  const mudarItem = (id: string, campo: keyof ItemForm, valor: string) =>
    setItens((lista) => lista.map((i) => (i.id === id ? { ...i, [campo]: valor } : i)));

  const campo = "mt-1 w-full rounded-md border bg-white px-3 py-2 text-[15px] outline-none focus:border-fx-petro focus:ring-2 focus:ring-fx-petro/20";
  const borda = (erro?: string) => (erro ? "border-[#b42318]" : "border-fx-borda");

  return (
    <Dialogo
      aberto
      aoFechar={aoFechar}
      titulo={ordem ? `Editar OS ${ordem.numero}` : `Nova ordem de serviço`}
      descricao={ordem ? `Criada em ${ordem.criadaEm.split("-").reverse().join("/")}` : `Vai receber o número ${proximoNumero}`}
      largura="max-w-3xl"
      rodape={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {ordem ? (
            <button
              type="button"
              onClick={() => aoExcluir(ordem)}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium text-[#b42318] hover:bg-[#fdecea]"
            >
              <Trash2 aria-hidden className="size-4" />
              Excluir ordem
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={aoFechar} className="rounded-md border border-fx-borda bg-white px-4 py-2 text-sm font-medium hover:bg-fx-fundo">
              Cancelar
            </button>
            <button type="submit" form="form-os" className="rounded-md bg-fx-petro px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b4c5a]">
              {ordem ? "Salvar alterações" : "Criar ordem"}
            </button>
          </div>
        </div>
      }
    >
      <form id="form-os" noValidate onSubmit={salvar} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="os-cliente" className="text-sm font-medium">Cliente</label>
            <input id="os-cliente" value={cliente} onChange={(e) => setCliente(e.target.value)} aria-invalid={!!erros?.cliente} aria-describedby={erros?.cliente ? "os-cliente-e" : undefined} className={`${campo} ${borda(erros?.cliente)}`} />
            {erros?.cliente && <p id="os-cliente-e" className="mt-1 text-[13px] text-[#b42318]">{erros.cliente}</p>}
          </div>
          <div>
            <label htmlFor="os-tel" className="text-sm font-medium">
              Telefone <span className="font-normal text-fx-suave">(opcional)</span>
            </label>
            <input id="os-tel" type="tel" value={telefone} onChange={(e) => setTelefone(e.target.value)} placeholder="(19) 99999-0000" className={`${campo} ${borda()}`} />
          </div>
          <div>
            <label htmlFor="os-equip" className="text-sm font-medium">Equipamento ou serviço</label>
            <input id="os-equip" value={equipamento} onChange={(e) => setEquipamento(e.target.value)} placeholder="Ex.: Notebook Dell Inspiron 15" aria-invalid={!!erros?.equipamento} aria-describedby={erros?.equipamento ? "os-equip-e" : undefined} className={`${campo} ${borda(erros?.equipamento)}`} />
            {erros?.equipamento && <p id="os-equip-e" className="mt-1 text-[13px] text-[#b42318]">{erros.equipamento}</p>}
          </div>
          <div>
            <label htmlFor="os-etapa" className="text-sm font-medium">Etapa</label>
            <select id="os-etapa" value={etapa} onChange={(e) => setEtapa(e.target.value as Etapa)} className={`${campo} ${borda()}`}>
              {ETAPAS.map((e) => (
                <option key={e.id} value={e.id}>{e.nome}</option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-medium">Itens e serviços</legend>
          <div className="mt-2 hidden grid-cols-[1fr_72px_120px_100px_36px] gap-2 px-0.5 text-xs text-fx-suave sm:grid">
            <span>Descrição</span>
            <span>Qtd.</span>
            <span>Valor unit. (R$)</span>
            <span className="text-right">Subtotal</span>
            <span />
          </div>
          <ul className="mt-1 space-y-2">
            {itens.map((i, idx) => {
              const le = erros?.linhas[i.id];
              const sub = Number(i.qtd) * lerValor(i.valor);
              return (
                <li key={i.id} className="grid grid-cols-[1fr_72px] gap-2 rounded-md border border-fx-borda p-2 sm:grid-cols-[1fr_72px_120px_100px_36px] sm:items-start sm:border-0 sm:p-0">
                  <div className="col-span-2 sm:col-span-1">
                    <label htmlFor={`os-item-${i.id}-descricao`} className="sr-only">Descrição do item {idx + 1}</label>
                    <input id={`os-item-${i.id}-descricao`} value={i.descricao} onChange={(e) => mudarItem(i.id, "descricao", e.target.value)} placeholder="Ex.: Troca de bateria" aria-invalid={!!le?.descricao} className={`${campo} mt-0 ${borda(le?.descricao)}`} />
                    {le?.descricao && <p className="mt-0.5 text-xs text-[#b42318]">{le.descricao}</p>}
                  </div>
                  <div>
                    <label htmlFor={`os-item-${i.id}-qtd`} className="text-xs text-fx-suave sm:sr-only">Qtd.</label>
                    <input id={`os-item-${i.id}-qtd`} inputMode="numeric" value={i.qtd} onChange={(e) => mudarItem(i.id, "qtd", e.target.value.replace(/\D/g, ""))} aria-invalid={!!le?.qtd} className={`${campo} mt-0 font-mono-fx tabular-nums ${borda(le?.qtd)}`} />
                    {le?.qtd && <p className="mt-0.5 text-xs text-[#b42318]">{le.qtd}</p>}
                  </div>
                  <div>
                    <label htmlFor={`os-item-${i.id}-valor`} className="text-xs text-fx-suave sm:sr-only">Valor unitário em reais</label>
                    <input id={`os-item-${i.id}-valor`} inputMode="decimal" value={i.valor} onChange={(e) => mudarItem(i.id, "valor", e.target.value)} placeholder="0,00" aria-invalid={!!le?.valor} className={`${campo} mt-0 text-right font-mono-fx tabular-nums ${borda(le?.valor)}`} />
                    {le?.valor && <p className="mt-0.5 text-xs text-[#b42318]">{le.valor}</p>}
                  </div>
                  <p className="self-center text-right font-mono-fx text-sm tabular-nums sm:pt-2">
                    <span className="text-xs text-fx-suave sm:hidden">Subtotal </span>
                    {Number.isFinite(sub) ? moeda(sub) : "—"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setItens((l) => l.filter((x) => x.id !== i.id))}
                    disabled={itens.length === 1}
                    className="grid size-9 place-items-center justify-self-end rounded-md text-fx-suave hover:bg-[#fdecea] hover:text-[#b42318] disabled:opacity-30 disabled:hover:bg-transparent"
                  >
                    <Trash2 aria-hidden className="size-4" />
                    <span className="sr-only">Remover item {idx + 1}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-fx-borda pt-3">
            <button
              type="button"
              onClick={() => setItens((l) => [...l, { id: `novo-${idCurto(5)}`, descricao: "", qtd: "1", valor: "" }])}
              className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-fx-petro/50 px-3 py-2 text-sm font-medium text-fx-petro hover:border-fx-petro hover:bg-fx-petro-2"
            >
              <Plus aria-hidden className="size-4" />
              Adicionar item
            </button>
            <p className="text-sm">
              Total <span aria-live="polite" className="ml-2 font-mono-fx text-xl font-semibold tabular-nums">{moeda(total)}</span>
            </p>
          </div>
        </fieldset>

        <div>
          <label htmlFor="os-obs" className="text-sm font-medium">
            Observações <span className="font-normal text-fx-suave">(opcional)</span>
          </label>
          <textarea id="os-obs" rows={2} value={obs} onChange={(e) => setObs(e.target.value)} className={`${campo} ${borda()} resize-y`} />
        </div>
      </form>
    </Dialogo>
  );
}
