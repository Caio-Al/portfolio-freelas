import type { Metadata, Viewport } from "next";
import { contato } from "@/config/contato";
import { archivo, martian } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${contato.nome} | Sites, sistemas e automações com prazo fechado`,
    template: `%s | ${contato.nome}`,
  },
  description:
    "Desenvolvedor full-stack freelancer. Sites, sistemas web, integrações Pix e automações com preço fixo e data de entrega no contrato. Teste as demos ao vivo.",
};

export const viewport: Viewport = {
  themeColor: "#14213d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${martian.variable}`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
