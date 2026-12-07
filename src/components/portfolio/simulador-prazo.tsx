"use client";

import { useState } from "react";
import { IconeWhatsapp } from "@/components/icones-marca";
import { contato, linkWhatsapp, prazos } from "@/config/contato";
import { ddmm, ddmmaaaa, deChave, diasCorridos, nomeDia, somarDiasUteis, useHoje } from "@/lib/datas";

type TipoId = (typeof prazos)[number]["id"];

export function SimuladorPrazo() {
  const hoje = useHoje();
  const [tipo, setTipo] = useState<TipoId>("landing");
  const escolhido = prazos.find((p) => p.id === tipo) ?? prazos[0];

  const inicio = hoje ? deChave(hoje) : null;
  const entrega = inicio ? somarDiasUteis(inicio, escolhido.dias) : null;

  const mensagem = entrega
    ? `Olá, Caio! Simulei no seu site: ${escolhido.nome}, com entrega prevista para ${nomeDia(entrega)}, ${ddmmaaaa(entrega)}. Podemos conversar sobre o escopo?`
    : contato.mensagemPadrao;

  return (
    <section
      aria-labelledby="simulador-titulo"
      className="rounded-[6px] border-[1.5px] border-tinta bg-papel-2 [--notch-bg:var(--color-papel)]"
    >
      <div className="px-5 pt-5 pb-4 sm:px-6 sm:pt-6">
        <h2 id="simulador-titulo" className="text-[17px] font-bold t-condensed">
          Quando fica pronto?
        </h2>
        <p className="mt-0.5 text-sm text-grafite">Escolha o tipo de projeto.</p>

        <fieldset className="mt-3">
          <legend className="sr-only">Tipo de projeto</legend>
          {prazos.map((p) => (
            <label
              key={p.id}
              className="group flex cursor-pointer items-center gap-3 border-b border-linha py-2.5 last:border-b-0"
            >
              <input
                type="radio"
                name="tipo-projeto"
                value={p.id}
                checked={tipo === p.id}
                onChange={() => setTipo(p.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="grid size-4 shrink-0 place-items-center rounded-full border-[1.5px] border-tinta peer-checked:[&>span]:scale-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tinta"
              >
                <span className="size-2 scale-0 rounded-full bg-tinta transition-transform duration-150" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] font-semibold leading-tight">{p.nome}</span>
                <span className="block text-[13px] leading-snug text-grafite">{p.detalhe}</span>
              </span>
              <span className="num shrink-0 text-[12px] text-grafite group-has-[:checked]:text-tinta">
                {p.dias} dias úteis
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="notch border-t-[1.5px] border-dashed border-tinta px-5 pt-5 pb-5 sm:px-6 sm:pb-6">
        <p className="text-sm text-grafite">
          Fechando hoje{inicio ? `, ${nomeDia(inicio)} ${ddmm(inicio)},` : ""} a entrega fica para
        </p>
        <p aria-live="polite" className="num mt-1.5 text-[clamp(2.1rem,4.4vw,2.9rem)] leading-none font-medium">
          {entrega ? (
            <span className="bg-marca box-decoration-clone px-3 py-1">
              {nomeDia(entrega)}, {ddmm(entrega)}
            </span>
          ) : (
            <span className="px-2 text-grafite">—</span>
          )}
        </p>
        <p className="mt-3 text-[13px] leading-snug text-grafite">
          {inicio && entrega ? `${diasCorridos(inicio, entrega)} dias corridos. ` : ""}
          Fins de semana e feriados nacionais já estão descontados. O prazo conta a partir da aprovação
          do escopo e do envio do material.
        </p>
        <a
          href={linkWhatsapp(mensagem)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-tinta px-4 py-3 text-[15px] font-semibold text-papel transition-colors hover:bg-tinta-2"
        >
          <IconeWhatsapp className="size-4" />
          Enviar essa data no WhatsApp
        </a>
      </div>
    </section>
  );
}
