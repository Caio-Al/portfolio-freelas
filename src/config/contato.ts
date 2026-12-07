/**
 * Dados de contato e textos editáveis do portfólio.
 * Edite aqui para mudar contatos, prazos e textos do site.
 */
export const contato = {
  nome: "Caio Alves",
  titulo: "Desenvolvedor full-stack",
  /** Só números, com DDI e DDD. Ex.: 5511987654321 */
  whatsapp: "5577988070495",
  email: "caionascimento60@gmail.com",
  github: "https://github.com/Caio-Al",
  linkedin: "https://www.linkedin.com/in/caio-alves-062b08200",
  local: "Atendimento remoto para todo o Brasil",
  tempoResposta: "1 dia útil",
  garantiaDias: 30,
  mensagemPadrao:
    "Olá, Caio! Vi seu portfólio e quero conversar sobre um projeto.",
} as const;

/** Prazos usados no simulador do topo da página. Contam só dias úteis. */
export const prazos = [
  { id: "landing", nome: "Landing page", detalhe: "1 página com formulário ou agendamento", dias: 7 },
  { id: "site", nome: "Site institucional", detalhe: "até 6 páginas, com painel de edição", dias: 12 },
  { id: "automacao", nome: "Automação ou integração", detalhe: "planilhas, APIs, Pix, webhooks", dias: 10 },
  { id: "sistema", nome: "Sistema web (1ª versão)", detalhe: "cadastros, etapas, cobrança e login", dias: 30 },
] as const;

export function linkWhatsapp(mensagem: string = contato.mensagemPadrao) {
  return `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}
