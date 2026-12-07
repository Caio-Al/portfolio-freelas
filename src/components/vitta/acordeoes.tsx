"use client";

import { useId, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { especialidades, perguntas } from "./dados";

export function Especialidades() {
  const [aberta, setAberta] = useState<number | null>(0);
  const base = useId();

  return (
    <ul className="border-t border-marinho/25">
      {especialidades.map((e, i) => {
        const open = aberta === i;
        const painel = `${base}-esp-${i}`;
        return (
          <li key={e.nome} className="border-b border-marinho/25">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={painel}
                onClick={() => setAberta(open ? null : i)}
                className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 py-6 text-left md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]"
              >
                <span className="font-serif-vitta text-[clamp(1.5rem,2.6vw,2.1rem)] leading-tight text-marinho group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">
                  {e.nome}
                </span>
                <span className="col-span-1 row-start-2 text-[15px] leading-relaxed text-vitta-texto/75 md:col-span-1 md:row-start-1 md:col-start-2">
                  {e.resumo}
                </span>
                <span className="col-start-2 row-start-1 grid size-9 place-items-center rounded-full border border-marinho/30 text-marinho transition-colors group-hover:border-marinho md:col-start-3">
                  {open ? <Minus aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
                </span>
              </button>
            </h3>
            <div id={painel} className="expand" data-open={open} inert={!open}>
              <div>
                <dl className="grid gap-x-8 gap-y-5 pb-8 text-[15px] leading-relaxed md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_auto]">
                  <div className="md:col-start-2">
                    <dt className="font-semibold text-marinho">Como é feito</dt>
                    <dd className="mt-1 text-vitta-texto/80">{e.como}</dd>
                  </div>
                  <div className="md:col-start-2">
                    <dt className="font-semibold text-marinho">Sessões</dt>
                    <dd className="mt-1 text-vitta-texto/80">{e.sessoes}</dd>
                  </div>
                  <div className="md:col-start-2">
                    <dt className="font-semibold text-marinho">Para quem é indicado</dt>
                    <dd className="mt-1 text-vitta-texto/80">{e.indicacao}</dd>
                  </div>
                  <div className="md:col-start-2">
                    <dt className="font-semibold text-marinho">Investimento</dt>
                    <dd className="mt-1 text-[17px] font-semibold text-latao">{e.preco}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Duvidas() {
  const [abertas, setAbertas] = useState<Set<number>>(new Set());
  const base = useId();

  function alternar(i: number) {
    setAbertas((atual) => {
      const nova = new Set(atual);
      if (nova.has(i)) nova.delete(i);
      else nova.add(i);
      return nova;
    });
  }

  return (
    <div className="divide-y divide-areia rounded-2xl border border-areia bg-pedra-2">
      {perguntas.map((q, i) => {
        const open = abertas.has(i);
        const painel = `${base}-faq-${i}`;
        return (
          <div key={q.p}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={painel}
                onClick={() => alternar(i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-[17px] font-semibold text-marinho hover:bg-areia/20 sm:px-6"
              >
                {q.p}
                <Plus aria-hidden className={`size-5 shrink-0 transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
              </button>
            </h3>
            <div id={painel} className="expand" data-open={open} inert={!open}>
              <div>
                <p className="max-w-[60ch] px-5 pb-5 text-[15px] leading-relaxed text-vitta-texto/80 sm:px-6">{q.r}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
