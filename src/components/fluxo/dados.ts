import { useSyncExternalStore } from "react";
import { chaveData } from "@/lib/datas";

export type Etapa = "orcamento" | "execucao" | "pagamento" | "concluido";

export type Item = { id: string; descricao: string; qtd: number; valor: number };

export type Ordem = {
  id: string;
  numero: number;
  cliente: string;
  telefone: string;
  equipamento: string;
  itens: Item[];
  etapa: Etapa;
  criadaEm: string; // AAAA-MM-DD
  pagoEm?: string; // AAAA-MM-DD
  obs: string;
};

export const ETAPAS: { id: Etapa; nome: string; cor: string; fundo: string; acao?: string }[] = [
  { id: "orcamento", nome: "Orçamento", cor: "#4b5563", fundo: "#eceef1", acao: "Aprovar e iniciar" },
  { id: "execucao", nome: "Em execução", cor: "#9a5b00", fundo: "#fbefd9", acao: "Finalizar e cobrar" },
  { id: "pagamento", nome: "Aguardando pagamento", cor: "#0e5e6f", fundo: "#e0eff2", acao: "Confirmar pagamento" },
  { id: "concluido", nome: "Concluído", cor: "#1f6b45", fundo: "#e2f1e8" },
];

export const nomeEtapa = (e: Etapa) => ETAPAS.find((x) => x.id === e)!.nome;
export const proximaEtapa = (e: Etapa): Etapa | null => {
  const i = ETAPAS.findIndex((x) => x.id === e);
  return i < ETAPAS.length - 1 ? ETAPAS[i + 1].id : null;
};

export const totalOrdem = (o: Pick<Ordem, "itens">) => o.itens.reduce((s, i) => s + i.qtd * i.valor, 0);

export const EMPRESA = {
  nome: "Ponto Certo Assistência Técnica",
  cnpj: "00.000.000/0001-00",
  endereco: "Av. Brasil, 2.450, loja 3, Campinas, SP",
  cidade: "Campinas",
  chavePix: "7f3c9a2e-4b1d-4e8a-9c6f-2d5b8e1a0c47",
};

const CLIENTES = [
  ["Mariana Lopes", "(19) 99812-4410"],
  ["Rogério Tavares", "(19) 98877-0213"],
  ["Clínica Sorriso Leve", "(19) 3254-8890"],
  ["Paulo Henrique Dias", "(19) 99630-1785"],
  ["Escritório Nunes & Prado", "(19) 3027-1144"],
  ["Fernanda Okada", "(19) 98145-6620"],
  ["Lucas Barreto", "(19) 99701-3358"],
  ["Padaria Trigo Fino", "(19) 3231-0907"],
  ["Camila Ferraz", "(19) 98213-7741"],
  ["Antônio Vieira", "(19) 99158-2206"],
  ["Beatriz Moura", "(19) 98840-5512"],
  ["Construtora Alicerce", "(19) 3368-4400"],
  ["Diego Ramalho", "(19) 99422-8031"],
];

const SERVICOS: [string, [string, number, number][]][] = [
  ["iPhone 12", [["Troca de tela (peça e mão de obra)", 1, 890]]],
  ["Notebook Dell Inspiron 15", [["Limpeza interna e pasta térmica", 1, 180], ["SSD 480 GB (peça)", 1, 260], ["Clonagem do sistema para o SSD", 1, 150]]],
  ["Samsung Galaxy A54", [["Troca de bateria", 1, 320]]],
  ["Impressora Epson L3250", [["Desentupimento da cabeça de impressão", 1, 160], ["Kit de tintas originais", 1, 196]]],
  ["MacBook Air M1", [["Reparo do conector de carga", 1, 640]]],
  ["5 computadores do escritório", [["Manutenção preventiva por máquina", 5, 120], ["Licença anual de antivírus", 5, 89]]],
  ["Notebook Lenovo IdeaPad 3", [["Troca de teclado", 1, 290], ["Diagnóstico técnico", 1, 80]]],
  ["Motorola Moto G84", [["Reparo do conector de carga", 1, 210]]],
  ["PC de mesa", [["Fonte 650 W (peça)", 1, 480], ["Montagem e testes", 1, 120]]],
  ["iPad 9ª geração", [["Troca do vidro touch", 1, 560]]],
  ["Notebook Acer Aspire 5", [["Recuperação de placa-mãe", 1, 750]]],
  ["Rede Wi-Fi da loja", [["Roteadores mesh (3 pontos)", 1, 1290], ["Configuração e cabeamento", 1, 350]]],
];

const ATIVAS: Etapa[] = ["orcamento", "execucao", "pagamento", "execucao", "orcamento", "pagamento", "execucao", "orcamento", "pagamento", "execucao"];

function diasAtras(hoje: Date, n: number) {
  const d = new Date(hoje);
  d.setDate(d.getDate() - n);
  return chaveData(d);
}

export function dadosDeExemplo(hoje = new Date()): Ordem[] {
  const total = 46;
  const ordens: Ordem[] = Array.from({ length: total }, (_, i) => {
    const [cliente, telefone] = CLIENTES[(i * 5) % CLIENTES.length];
    const [equipamento, itens] = SERVICOS[(i * 7 + 3) % SERVICOS.length];
    const ativa = i < ATIVAS.length;
    const criadaHa = ativa ? Math.floor(i * 1.3) : 2 + Math.round((i - ATIVAS.length) * 4.7);
    return {
      id: `os-${1100 - i}`,
      numero: 1100 - i,
      cliente,
      telefone,
      equipamento,
      itens: itens.map(([descricao, qtd, valor], k) => ({ id: `it-${i}-${k}`, descricao, qtd, valor })),
      etapa: ativa ? ATIVAS[i] : "concluido",
      criadaEm: diasAtras(hoje, criadaHa),
      pagoEm: ativa ? undefined : diasAtras(hoje, Math.max(0, criadaHa - 2)),
      obs: i === 1 ? "Cliente pediu para guardar a tela antiga." : "",
    };
  });
  // Numeração segue a data de abertura, como num sistema real
  return ordens
    .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
    .map((o, i) => ({ ...o, numero: 1100 - i, id: `os-${1100 - i}` }));
}

/* ---------- Armazenamento local com useSyncExternalStore ---------- */

const CHAVE = "fluxoos:ordens:v2";
type Estado = { ordens: Ordem[]; salvaLocal: boolean };
let cache: Estado | null = null;
const ouvintes = new Set<() => void>();

function ler(): Estado {
  if (cache) return cache;
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) {
      cache = { ordens: JSON.parse(bruto) as Ordem[], salvaLocal: true };
    } else {
      const ordens = dadosDeExemplo();
      localStorage.setItem(CHAVE, JSON.stringify(ordens));
      cache = { ordens, salvaLocal: true };
    }
  } catch {
    cache = { ordens: dadosDeExemplo(), salvaLocal: false };
  }
  return cache;
}

function inscrever(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (e: StorageEvent) => {
    if (e.key === CHAVE) {
      cache = null;
      ouvinte();
    }
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

export function salvarOrdens(ordens: Ordem[]) {
  let salvaLocal = true;
  try {
    localStorage.setItem(CHAVE, JSON.stringify(ordens));
  } catch {
    salvaLocal = false;
  }
  cache = { ordens, salvaLocal };
  ouvintes.forEach((o) => o());
}

export function restaurarExemplo() {
  salvarOrdens(dadosDeExemplo());
}

export function useOrdens() {
  return useSyncExternalStore(inscrever, ler, () => null);
}
