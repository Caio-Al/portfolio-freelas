"use client";

import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { copiarTexto } from "@/lib/formato";
import { IconeEmail } from "@/components/icones-marca";

type Estado = "parado" | "copiado" | "falhou";

export function CopiarEmail({ email }: { email: string }) {
  const [estado, setEstado] = useState<Estado>("parado");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  async function copiar() {
    const ok = await copiarTexto(email);
    setEstado(ok ? "copiado" : "falhou");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setEstado("parado"), 2600);
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={copiar}
        className="group inline-flex items-center gap-3 rounded-[3px] border-[1.5px] border-papel/40 px-4 py-3 text-left transition-colors hover:border-papel"
      >
        <IconeEmail className="size-[18px] shrink-0" />
        <span className="num min-w-0 text-[13px] whitespace-nowrap sm:text-sm">{email}</span>
        {/* No celular só o ícone aparece; o texto segue para leitores de tela. */}
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
          {estado === "copiado" ? (
            <>
              <Check aria-hidden className="size-4 text-[#7fd6a6]" />
              <span className="sr-only sm:not-sr-only">Copiado</span>
            </>
          ) : (
            <>
              <Copy aria-hidden className="size-4" />
              <span className="sr-only sm:not-sr-only">Copiar e-mail</span>
            </>
          )}
        </span>
      </button>
      <p role="status" className="min-h-5 text-[13px] text-papel/75">
        {estado === "copiado" && "E-mail copiado. É só colar no seu programa de e-mail."}
        {estado === "falhou" && "O navegador bloqueou a cópia. Selecione o endereço acima e copie manualmente."}
      </p>
    </div>
  );
}
