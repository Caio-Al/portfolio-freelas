export const procedimentos = [
  { id: "avaliacao", nome: "Avaliação inicial", duracao: 40, nota: "Fotos, escaneamento e plano de tratamento" },
  { id: "implante", nome: "Avaliação para implante", duracao: 60, nota: "Inclui leitura da tomografia, se você tiver" },
  { id: "lentes", nome: "Lentes de contato dental", duracao: 50, nota: "Simulação do sorriso no computador" },
  { id: "clareamento", nome: "Clareamento a laser", duracao: 90, nota: "Sessão completa no consultório" },
  { id: "alinhadores", nome: "Alinhadores invisíveis", duracao: 45, nota: "Escaneamento 3D e previsão de tempo" },
  { id: "limpeza", nome: "Limpeza e profilaxia", duracao: 50, nota: "Com aplicação de flúor" },
] as const;

export type ProcedimentoId = (typeof procedimentos)[number]["id"];

export const especialidades = [
  {
    nome: "Implantes dentários",
    resumo: "Reposição de um dente ou da arcada inteira, com planejamento guiado por tomografia.",
    como: "A posição do implante é definida no computador a partir da tomografia. Na cirurgia, um guia impresso em 3D leva a broca ao ponto exato, o que reduz corte na gengiva e tempo de recuperação.",
    sessoes: "Cirurgia de 40 a 60 minutos por implante. Coroa definitiva entre 3 e 4 meses depois.",
    indicacao: "Quem perdeu um ou mais dentes, usa prótese móvel ou tem ponte que precisa ser trocada.",
    preco: "a partir de R$ 3.900 por implante com coroa",
  },
  {
    nome: "Lentes de contato dental",
    resumo: "Lâminas de porcelana de 0,3 a 0,5 mm para corrigir cor, formato e pequenos espaços.",
    como: "Primeiro fazemos a simulação digital e um ensaio em resina direto na sua boca. Você aprova o formato antes de qualquer lâmina ser produzida.",
    sessoes: "Três consultas em média, ao longo de 2 a 3 semanas.",
    indicacao: "Dentes manchados que não respondem a clareamento, desgastados ou com formato irregular.",
    preco: "a partir de R$ 1.800 por elemento",
  },
  {
    nome: "Clareamento a laser",
    resumo: "Clareamento feito no consultório, combinado com moldeira para manutenção em casa.",
    como: "Gel clareador ativado por luz em sessão de 90 minutos, com proteção da gengiva. Você leva moldeiras sob medida para os retoques.",
    sessoes: "Uma ou duas sessões, com intervalo de uma semana.",
    indicacao: "Dentes amarelados por café, vinho, cigarro ou idade, sem restaurações na frente.",
    preco: "R$ 1.200 com kit de manutenção",
  },
  {
    nome: "Alinhadores invisíveis",
    resumo: "Placas transparentes trocadas a cada 10 dias, sem bráquetes nem fios.",
    como: "O escaneamento 3D gera a previsão do movimento de cada dente. Você vê o resultado final antes de começar e recebe as placas em lotes.",
    sessoes: "Consultas de acompanhamento a cada 6 a 8 semanas. Tratamentos de 6 a 18 meses.",
    indicacao: "Dentes tortos ou com espaços, para adultos que não querem aparelho fixo.",
    preco: "a partir de R$ 7.500 o tratamento",
  },
  {
    nome: "Reabilitação oral",
    resumo: "Tratamento completo para quem precisa refazer vários dentes de uma vez.",
    como: "Juntamos implantes, próteses e lentes num plano único, com ordem de etapas e valor total definidos na primeira consulta.",
    sessoes: "Varia conforme o caso. O cronograma sai por escrito junto do orçamento.",
    indicacao: "Desgaste severo, muitas restaurações antigas ou perda de vários dentes.",
    preco: "orçamento após avaliação",
  },
];

export const depoimentos = [
  {
    texto:
      "Eu tinha medo de implante por causa de uma experiência ruim em outra clínica. Aqui me mostraram a tomografia, explicaram cada etapa e o valor não mudou do orçamento até a coroa final.",
    nome: "Marina R., 52 anos",
    tratamento: "Implante unitário",
  },
  {
    texto:
      "Fiz oito lentes em três consultas. O que mais pesou foi ver a simulação antes e poder pedir para arredondar um pouco os dentes da frente.",
    nome: "Rafael T., 34 anos",
    tratamento: "Lentes de contato dental",
  },
  {
    texto:
      "Uso alinhador há sete meses. As consultas de acompanhamento começam no horário marcado, então consigo ir no almoço e voltar a tempo para o trabalho.",
    nome: "Juliana M., 29 anos",
    tratamento: "Alinhadores invisíveis",
  },
];

export const perguntas = [
  {
    p: "Vocês atendem convênio?",
    r: "Atendemos por reembolso. Emitimos nota fiscal e relatório clínico para você pedir o valor ao seu plano. Não temos credenciamento direto.",
  },
  {
    p: "Quanto custa a avaliação?",
    r: "A avaliação inicial custa R$ 180, com fotos e escaneamento intraoral. O valor é descontado se você começar o tratamento em até 60 dias.",
  },
  {
    p: "Implante dói?",
    r: "A cirurgia é feita com anestesia local e costuma levar menos de uma hora por implante. Nos dois ou três dias seguintes há um incômodo que se controla com analgésico comum.",
  },
  {
    p: "Quanto tempo duram as lentes de contato dental?",
    r: "As lentes de porcelana duram de 10 a 15 anos, em média, com higiene normal e revisão a cada 6 meses.",
  },
  {
    p: "Posso parcelar?",
    r: "Sim. Em até 12 vezes sem juros no cartão, ou com entrada e boletos mensais para tratamentos acima de R$ 6.000.",
  },
  {
    p: "O pré-agendamento já garante o horário?",
    r: "Ele reserva o horário por 2 horas. A recepção confirma pelo WhatsApp. Sem resposta nesse prazo, o horário volta para a agenda.",
  },
];

const SLOTS = {
  manha: ["08:00", "08:50", "09:40", "10:30", "11:20"],
  tarde: ["13:00", "13:50", "14:40", "15:30", "16:20", "17:10"],
  noite: ["18:00", "18:50"],
} as const;

export type Periodo = keyof typeof SLOTS;
export const nomePeriodo: Record<Periodo, string> = { manha: "Manhã", tarde: "Tarde", noite: "Noite" };

/** Hash simples e estável, para a agenda parecer real sem mudar a cada render. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Horários livres de um dia. Sábado só de manhã; noite só terça e quinta. */
export function horariosLivres(chaveDia: string, diaSemana: number, proc: string) {
  const resultado: { periodo: Periodo; horarios: string[] }[] = [];
  if (hash(chaveDia) % 5 === 0) return resultado; // dia lotado
  (Object.keys(SLOTS) as Periodo[]).forEach((periodo) => {
    if (diaSemana === 6 && periodo !== "manha") return;
    if (periodo === "noite" && diaSemana !== 2 && diaSemana !== 4) return;
    const livres = SLOTS[periodo].filter((h) => hash(`${chaveDia}-${h}-${proc}`) % 100 > 52);
    if (livres.length) resultado.push({ periodo, horarios: livres });
  });
  return resultado;
}
