"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

type Props = {
  aberto: boolean;
  aoFechar: () => void;
  titulo: string;
  descricao?: string;
  largura?: string;
  children: React.ReactNode;
  rodape?: React.ReactNode;
};

/** Diálogo modal nativo: foco preso, Esc fecha e o foco volta para quem abriu. */
export function Dialogo({ aberto, aoFechar, titulo, descricao, largura = "max-w-2xl", children, rodape }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) d.showModal();
    if (!aberto && d.open) d.close();
  }, [aberto]);

  return (
    <dialog
      ref={ref}
      onClose={aoFechar}
      aria-labelledby={`${id}-t`}
      aria-describedby={descricao ? `${id}-d` : undefined}
      className={`m-auto max-h-[calc(100dvh-24px)] w-[calc(100vw-24px)] ${largura} overflow-hidden rounded-lg border border-fx-borda bg-white p-0 text-fx-tinta backdrop:bg-[#161a20]/45 open:flex open:flex-col`}
    >
      {aberto && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-fx-borda px-5 py-4">
            <div>
              <h2 id={`${id}-t`} className="text-lg font-semibold">{titulo}</h2>
              {descricao && <p id={`${id}-d`} className="mt-0.5 text-sm text-fx-suave">{descricao}</p>}
            </div>
            <button type="button" onClick={aoFechar} className="grid size-8 shrink-0 place-items-center rounded-md hover:bg-fx-fundo">
              <X aria-hidden className="size-4" />
              <span className="sr-only">Fechar</span>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
          {rodape && <div className="border-t border-fx-borda bg-fx-fundo/60 px-5 py-3">{rodape}</div>}
        </>
      )}
    </dialog>
  );
}
