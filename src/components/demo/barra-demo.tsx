import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { contato } from "@/config/contato";

/** Faixa fixa no topo de cada demo, igual nas três. */
export function BarraDemo({ produto }: { produto: string }) {
  return (
    <div className="nao-imprimir fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#14213d] text-[#eceee9]">
      <div className="mx-auto flex h-10 max-w-7xl items-center justify-between gap-3 px-4 text-[13px] [font-family:var(--font-archivo)]">
        <p className="truncate">
          <span className="text-[#eceee9]/70">Demo interativa por </span>
          <Link href="/" className="font-semibold underline-offset-4 hover:underline">
            {contato.nome}
          </Link>
          <span className="ml-3 hidden border-l border-white/25 pl-3 text-[#eceee9]/70 sm:inline">{produto}, dados fictícios</span>
        </p>
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[3px] bg-[#f2d833] px-2.5 py-1 font-semibold text-[#14213d] transition-colors hover:bg-[#f7e46a]"
        >
          <ArrowLeft aria-hidden className="size-3.5" strokeWidth={2.5} />
          Voltar ao portfólio
        </Link>
      </div>
    </div>
  );
}
