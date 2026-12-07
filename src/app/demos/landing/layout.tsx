import type { Metadata } from "next";
import { figtree, newsreader } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Demo: Atelier Vitta, landing page de clínica",
  description:
    "Landing page de clínica odontológica com pré-agendamento em 3 etapas e mensagem pronta para WhatsApp. Demo de Caio Alves.",
};

export default function LayoutLanding({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={`${newsreader.variable} ${figtree.variable} min-h-dvh bg-pedra font-sans-vitta text-vitta-texto`}
    >
      {children}
    </div>
  );
}
