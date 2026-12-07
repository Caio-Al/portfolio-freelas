import type { Metadata } from "next";
import { plexMono, plexSans } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Demo: FluxoOS, ordens de serviço e cobrança Pix",
  description:
    "Painel de ordens de serviço com indicadores, quadro de etapas, edição com itens e cobrança Pix com QR Code. Demo de Caio Alves.",
};

export default function LayoutSistema({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${plexSans.variable} ${plexMono.variable} min-h-dvh bg-fx-fundo font-sans-fx text-fx-tinta`}>
      {children}
    </div>
  );
}
