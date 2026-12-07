"use client";

import { useState } from "react";
import { Check, Copy, Printer } from "lucide-react";
import { copiarTexto, moeda } from "@/lib/formato";
import { payloadPix, qrSvgPath } from "@/lib/pix";
import { Dialogo } from "./dialogo";
import { EMPRESA, nomeEtapa, totalOrdem, type Ordem } from "./dados";

const br = (iso?: string) => (iso ? iso.split("-").reverse().join("/") : "—");

export function dadosCobranca(o: Ordem) {
  const total = totalOrdem(o);
  const payload = payloadPix({
    chave: EMPRESA.chavePix,
    nome: EMPRESA.nome,
    cidade: EMPRESA.cidade,
    valor: total,
    txid: `OS${o.numero}`,
    descricao: `OS ${o.numero}`,
  });
  return { total, payload, qr: qrSvgPath(payload) };
}

function QrPix({ d, tamanho, className }: { d: string; tamanho: number; className?: string }) {
  return (
    <svg viewBox={`0 0 ${tamanho} ${tamanho}`} shapeRendering="crispEdges" role="img" aria-label="QR Code do Pix" className={className}>
      <rect width={tamanho} height={tamanho} fill="#fff" />
      <path d={d} fill="#161a20" />
    </svg>
  );
}

/** Conteúdo comum à tela e à impressão. */
function Fatura({ o, compacta = false }: { o: Ordem; compacta?: boolean }) {
  const pago = o.etapa === "concluido";
  return (
    <div className="text-[14px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold">{EMPRESA.nome}</p>
          <p className="text-fx-suave">CNPJ {EMPRESA.cnpj}</p>
          <p className="text-fx-suave">{EMPRESA.endereco}</p>
        </div>
        <div className="text-right">
          <p className="text-base font-semibold">{pago ? "Recibo" : "Fatura"} da OS {o.numero}</p>
          <p className="text-fx-suave">Aberta em {br(o.criadaEm)}</p>
          {pago && <p className="text-fx-suave">Paga em {br(o.pagoEm)}</p>}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 rounded-md bg-fx-fundo p-3 sm:grid-cols-3">
        <div>
          <dt className="text-xs text-fx-suave">Cliente</dt>
          <dd className="font-medium">{o.cliente}</dd>
        </div>
        <div>
          <dt className="text-xs text-fx-suave">Equipamento</dt>
          <dd className="font-medium">{o.equipamento}</dd>
        </div>
        {!compacta && (
          <div>
            <dt className="text-xs text-fx-suave">Situação</dt>
            <dd className="font-medium">{nomeEtapa(o.etapa)}</dd>
          </div>
        )}
      </dl>

      <table className="mt-4 w-full border-collapse text-left">
        <thead>
          <tr className="border-b border-fx-borda text-xs text-fx-suave">
            <th className="py-2 font-normal">Item</th>
            <th className="py-2 text-right font-normal">Qtd.</th>
            <th className="py-2 text-right font-normal">Unitário</th>
            <th className="py-2 text-right font-normal">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {o.itens.map((i) => (
            <tr key={i.id} className="border-b border-fx-borda">
              <td className="py-2 pr-3">{i.descricao}</td>
              <td className="py-2 text-right font-mono-fx tabular-nums">{i.qtd}</td>
              <td className="py-2 text-right font-mono-fx tabular-nums">{moeda(i.valor)}</td>
              <td className="py-2 text-right font-mono-fx tabular-nums">{moeda(i.qtd * i.valor)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={3} className="pt-3 text-right font-medium">Total</td>
            <td className="pt-3 text-right font-mono-fx text-lg font-semibold tabular-nums">{moeda(totalOrdem(o))}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function ReciboImpressao({ o }: { o: Ordem }) {
  const { payload, qr } = dadosCobranca(o);
  const pago = o.etapa === "concluido";
  return (
    <div className="area-impressao font-sans-fx">
      <Fatura o={o} />
      {!pago && (
        <div className="mt-6 flex items-start gap-5 border-t border-[#ccc] pt-5">
          <QrPix d={qr.d} tamanho={qr.tamanho} className="size-40 shrink-0" />
          <div className="min-w-0">
            <p className="font-semibold">Pague com Pix</p>
            <p className="text-sm">Abra o app do banco, escolha Pix copia e cola ou leia o QR Code.</p>
            <p className="mt-2 font-mono-fx text-[10px] break-all">{payload}</p>
          </div>
        </div>
      )}
      <p className="mt-8 text-xs text-[#555]">Documento gerado pelo FluxoOS. Demonstração com dados fictícios, sem valor fiscal.</p>
    </div>
  );
}

type Props = { ordem: Ordem; aoFechar: () => void; aoMarcarPaga: (o: Ordem) => void };

export function ModalCobranca({ ordem, aoFechar, aoMarcarPaga }: Props) {
  const [copiado, setCopiado] = useState<"sim" | "falhou" | null>(null);
  const { total, payload, qr } = dadosCobranca(ordem);
  const pago = ordem.etapa === "concluido";

  async function copiar() {
    setCopiado((await copiarTexto(payload)) ? "sim" : "falhou");
    setTimeout(() => setCopiado(null), 2500);
  }

  return (
    <Dialogo
      aberto
      aoFechar={aoFechar}
      titulo={pago ? `Recibo da OS ${ordem.numero}` : `Cobrança da OS ${ordem.numero}`}
      descricao={pago ? "Pagamento já confirmado. Você pode imprimir o recibo." : `${moeda(total)} via Pix. Chave e QR Code são fictícios: não pague.`}
      largura="max-w-3xl"
      rodape={
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-md border border-fx-borda bg-white px-4 py-2 text-sm font-medium hover:bg-fx-fundo">
            <Printer aria-hidden className="size-4" />
            {pago ? "Imprimir recibo" : "Imprimir fatura"}
          </button>
          {!pago && (
            <button type="button" onClick={() => aoMarcarPaga(ordem)} className="inline-flex items-center gap-1.5 rounded-md bg-[#1f6b45] px-4 py-2 text-sm font-semibold text-white hover:bg-[#185737]">
              <Check aria-hidden className="size-4" />
              Confirmar pagamento
            </button>
          )}
        </div>
      }
    >
      <Fatura o={ordem} />

      {!pago && (
        <div className="mt-6 grid gap-5 rounded-lg border border-fx-borda p-4 sm:grid-cols-[180px_1fr]">
          <QrPix d={qr.d} tamanho={qr.tamanho} className="mx-auto size-44 sm:size-full" />
          <div className="min-w-0">
            <p className="font-semibold">Pix copia e cola</p>
            <p className="text-sm text-fx-suave">Mande este código para o cliente pelo WhatsApp ou mostre o QR Code no balcão.</p>
            <label htmlFor="pix-codigo" className="sr-only">Código Pix copia e cola</label>
            <textarea
              id="pix-codigo"
              readOnly
              rows={4}
              value={payload}
              onFocus={(e) => e.currentTarget.select()}
              className="mt-3 w-full resize-none rounded-md border border-fx-borda bg-fx-fundo p-2.5 font-mono-fx text-xs leading-relaxed break-all"
            />
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <button type="button" onClick={copiar} className="inline-flex items-center gap-1.5 rounded-md bg-fx-petro px-4 py-2 text-sm font-semibold text-white hover:bg-[#0b4c5a]">
                {copiado === "sim" ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
                {copiado === "sim" ? "Código copiado" : "Copiar código Pix"}
              </button>
              <p role="status" className="text-[13px] text-fx-suave">
                {copiado === "sim" && "Pronto para colar no app do banco."}
                {copiado === "falhou" && "Não deu para copiar. Selecione o texto acima e copie."}
              </p>
            </div>
          </div>
        </div>
      )}
    </Dialogo>
  );
}
