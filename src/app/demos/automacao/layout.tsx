import type { Metadata } from "next";
import { instrument, plexMono } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Demo: AutoSheet, limpeza de planilhas no navegador",
  description:
    "Envie um CSV bagunçado e veja a automação remover duplicadas, corrigir valores e datas, destacar pendências e gerar relatório. Demo de Caio Alves.",
};

export default function LayoutAutomacao({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${instrument.variable} ${plexMono.variable} min-h-dvh bg-[#f7f8f7] font-sans-as text-[#1c1f1d]`}>
      {children}
    </div>
  );
}
