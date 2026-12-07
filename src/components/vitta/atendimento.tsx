"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X } from "lucide-react";

type Msg = { de: "recepcao" | "voce"; texto: string };

const respostas: Record<string, string> = {
  "Horários livres esta semana":
    "Temos vagas na quarta à tarde e no sábado de manhã. Para escolher o horário certo, use o pré-agendamento logo acima: ele mostra a agenda por procedimento.",
  "Valor da avaliação":
    "A avaliação custa R$ 180 e inclui fotos e escaneamento. Se você começar o tratamento em até 60 dias, o valor é descontado.",
  "Endereço e estacionamento":
    "Rua Haddock Lobo, 1.200, conjunto 81, Jardim Paulista. Temos convênio com o estacionamento do prédio: 2 horas por R$ 12.",
  "Falar com uma pessoa":
    "Nesta demo a conversa é simulada. Num site real, este botão abriria o WhatsApp da recepção com o seu nome e o assunto já preenchidos.",
};

export function Atendimento() {
  const [aberto, setAberto] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { de: "recepcao", texto: "Oi, aqui é a Bianca, da recepção. Posso ajudar com horários, valores ou endereço." },
  ]);
  const [digitando, setDigitando] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);
  const fimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    painelRef.current?.querySelector<HTMLButtonElement>("[data-opcao]")?.focus();
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ block: "nearest" });
  }, [msgs, digitando]);

  function perguntar(p: string) {
    setMsgs((m) => [...m, { de: "voce", texto: p }]);
    setDigitando(true);
    setTimeout(() => {
      setDigitando(false);
      setMsgs((m) => [...m, { de: "recepcao", texto: respostas[p] }]);
    }, 900);
  }

  return (
    <div className="nao-imprimir fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {aberto && (
        <div
          ref={painelRef}
          role="dialog"
          aria-label="Atendimento da recepção"
          className="aparecer flex max-h-[min(560px,calc(100dvh-140px))] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-areia bg-pedra-2 shadow-[0_18px_50px_-20px_rgba(27,42,59,0.45)]"
        >
          <div className="flex items-center justify-between bg-marinho px-4 py-3 text-pedra-2">
            <div>
              <p className="font-semibold">Recepção Atelier Vitta</p>
              <p className="text-xs text-pedra-2/70">Atendimento simulado nesta demo</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setAberto(false);
                botaoRef.current?.focus();
              }}
              className="grid size-8 place-items-center rounded-full hover:bg-white/10"
            >
              <X aria-hidden className="size-4" />
              <span className="sr-only">Fechar atendimento</span>
            </button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-4" aria-live="polite">
            {msgs.map((m, i) => (
              <p
                key={i}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-snug ${m.de === "voce" ? "ml-auto rounded-br-md bg-marinho text-pedra-2" : "rounded-bl-md bg-white text-vitta-texto"}`}
              >
                <span className="sr-only">{m.de === "voce" ? "Você: " : "Recepção: "}</span>
                {m.texto}
              </p>
            ))}
            {digitando && <p className="text-xs text-vitta-texto/60">Bianca está digitando…</p>}
            <div ref={fimRef} />
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-areia p-3">
            {Object.keys(respostas).map((p) => (
              <button
                key={p}
                data-opcao
                type="button"
                onClick={() => perguntar(p)}
                className="rounded-full border border-marinho/30 bg-white px-3 py-1.5 text-[13px] text-marinho hover:border-marinho"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        ref={botaoRef}
        type="button"
        aria-expanded={aberto}
        onClick={() => setAberto((a) => !a)}
        className="inline-flex items-center gap-2 rounded-full bg-marinho px-5 py-3.5 text-sm font-semibold text-pedra-2 shadow-[0_10px_30px_-12px_rgba(27,42,59,0.6)] transition-colors hover:bg-marinho-2"
      >
        {aberto ? <X aria-hidden className="size-4" /> : <MessageCircle aria-hidden className="size-4" />}
        {aberto ? "Fechar" : "Falar com a recepção"}
      </button>
    </div>
  );
}
