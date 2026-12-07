"use client";

import { useState } from "react";
import { moeda, moedaCurta } from "@/lib/formato";
import { totalOrdem, type Ordem } from "./dados";

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function tetoBonito(v: number) {
  if (v <= 0) return 1000;
  const pot = 10 ** Math.floor(Math.log10(v));
  const passo = [1, 2, 2.5, 5, 10].find((m) => m * pot >= v) ?? 10;
  return passo * pot;
}

export function GraficoReceita({ ordens, hoje }: { ordens: Ordem[]; hoje: string }) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const [ano, mes] = hoje.split("-").map(Number);

  const meses = Array.from({ length: 6 }, (_, k) => {
    const m0 = mes - 1 - (5 - k);
    const a = ano + Math.floor(m0 / 12);
    const m = ((m0 % 12) + 12) % 12;
    const chave = `${a}-${String(m + 1).padStart(2, "0")}`;
    const pagas = ordens.filter((o) => o.etapa === "concluido" && o.pagoEm?.startsWith(chave));
    return { chave, rotulo: MESES[m], ano: a, valor: pagas.reduce((s, o) => s + totalOrdem(o), 0), qtd: pagas.length };
  });

  const teto = tetoBonito(Math.max(...meses.map((m) => m.valor)));
  const L = 600;
  const A = 220;
  const margemEsq = 56;
  const margemBase = 28;
  const areaA = A - margemBase - 12;
  const larguraFaixa = (L - margemEsq) / meses.length;
  const larguraBarra = Math.min(44, larguraFaixa * 0.45);
  const ticks = [0, 0.5, 1].map((f) => f * teto);
  const sel = ativo !== null ? meses[ativo] : null;

  return (
    <figure className="relative">
      <figcaption className="sr-only">Receita confirmada por mês nos últimos 6 meses</figcaption>
      <svg viewBox={`0 0 ${L} ${A}`} className="h-auto w-full overflow-visible" role="group" aria-label="Gráfico de barras da receita mensal">
        {ticks.map((t) => {
          const y = 12 + areaA - (t / teto) * areaA;
          return (
            <g key={t}>
              <line x1={margemEsq} x2={L} y1={y} y2={y} stroke="#d9dde3" strokeDasharray={t === 0 ? undefined : "3 4"} />
              <text x={margemEsq - 8} y={y + 4} textAnchor="end" className="fill-fx-suave font-mono-fx text-[11px]">
                {moedaCurta(t).replace(/\s/g, " ")}
              </text>
            </g>
          );
        })}
        {meses.map((m, i) => {
          const h = (m.valor / teto) * areaA;
          const cx = margemEsq + larguraFaixa * i + larguraFaixa / 2;
          const atual = i === meses.length - 1;
          return (
            <g
              key={m.chave}
              tabIndex={0}
              role="img"
              aria-label={`${m.rotulo} de ${m.ano}: ${moeda(m.valor)} em ${m.qtd} ${m.qtd === 1 ? "pagamento" : "pagamentos"}`}
              onMouseEnter={() => setAtivo(i)}
              onMouseLeave={() => setAtivo(null)}
              onFocus={() => setAtivo(i)}
              onBlur={() => setAtivo(null)}
              className="cursor-default outline-none [&:focus-visible>rect:nth-child(2)]:stroke-fx-tinta [&:focus-visible>rect:nth-child(2)]:stroke-2"
            >
              <rect x={cx - larguraFaixa / 2} y={0} width={larguraFaixa} height={A - margemBase} fill={ativo === i ? "#0e5e6f0d" : "transparent"} />
              <rect
                x={cx - larguraBarra / 2}
                y={12 + areaA - h}
                width={larguraBarra}
                height={Math.max(h, 1)}
                rx={3}
                fill={atual ? "#0e5e6f" : ativo === i ? "#0e5e6f" : "#7fa9b3"}
                className="transition-[y,height] duration-500"
              />
              {m.valor > 0 && (
                <text x={cx} y={12 + areaA - h - 7} textAnchor="middle" className="fill-fx-tinta font-mono-fx text-[11px] font-medium">
                  {m.valor >= 1000 ? `${(m.valor / 1000).toFixed(1).replace(".", ",")} mil` : Math.round(m.valor)}
                </text>
              )}
              <text x={cx} y={A - 8} textAnchor="middle" className={`text-[12px] ${atual ? "fill-fx-tinta font-semibold" : "fill-fx-suave"}`}>
                {m.rotulo}
              </text>
            </g>
          );
        })}
      </svg>
      {sel && ativo !== null && (
        <div
          aria-hidden
          className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-md bg-fx-tinta px-3 py-2 text-xs whitespace-nowrap text-white"
          style={{ left: `${((margemEsq + larguraFaixa * ativo + larguraFaixa / 2) / L) * 100}%` }}
        >
          <p className="font-semibold capitalize">
            {sel.rotulo} {sel.ano}
          </p>
          <p className="font-mono-fx tabular-nums">{moeda(sel.valor)}</p>
          <p className="text-white/70">{sel.qtd} {sel.qtd === 1 ? "pagamento" : "pagamentos"}</p>
        </div>
      )}
    </figure>
  );
}
