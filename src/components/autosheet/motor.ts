/* Motor de limpeza do AutoSheet. Tudo roda no navegador, sem servidor. */

export type Tabela = { colunas: string[]; linhas: string[][] };

export type RegraId = "duplicados" | "valores" | "datas" | "agrupar" | "pendencias";

export const REGRAS: { id: RegraId; nome: string; detalhe: string }[] = [
  { id: "duplicados", nome: "Remover duplicados", detalhe: "Linhas iguais depois de limpar espaços, maiúsculas e formatos" },
  { id: "valores", nome: "Normalizar valores em R$", detalhe: "R$1250,5, 1,890.00 e 89,9 viram números com centavos" },
  { id: "datas", nome: "Padronizar datas", detalhe: "2026-11-05, 5/11/26 e 6 nov 2026 viram DD/MM/AAAA" },
  { id: "agrupar", nome: "Agrupar faturamento", detalhe: "Soma do que foi pago por categoria e por vendedor" },
  { id: "pendencias", nome: "Destacar pendências", detalhe: "Marca vendas não pagas e linhas sem valor ou data" },
];

/* ---------- CSV ---------- */

export function detectarSeparador(texto: string) {
  const primeira = texto.split(/\r?\n/, 1)[0] ?? "";
  const contar = (c: string) => primeira.split(c).length - 1;
  return [";", ",", "\t"].sort((a, b) => contar(b) - contar(a))[0];
}

export function lerCsv(texto: string): Tabela {
  const sep = detectarSeparador(texto);
  const linhas: string[][] = [];
  let linha: string[] = [];
  let celula = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c === '"' && texto[i + 1] === '"') {
        celula += '"';
        i++;
      } else if (c === '"') aspas = false;
      else celula += c;
    } else if (c === '"') aspas = true;
    else if (c === sep) {
      linha.push(celula);
      celula = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && texto[i + 1] === "\n") i++;
      linha.push(celula);
      linhas.push(linha);
      linha = [];
      celula = "";
    } else celula += c;
  }
  if (celula || linha.length) {
    linha.push(celula);
    linhas.push(linha);
  }
  const uteis = linhas.filter((l) => l.some((c) => c.trim() !== ""));
  const [cabecalho = [], ...resto] = uteis;
  const n = cabecalho.length;
  return {
    colunas: cabecalho.map((c, i) => c.trim() || `Coluna ${i + 1}`),
    linhas: resto.map((l) => Array.from({ length: n }, (_, i) => l[i] ?? "")),
  };
}

export function gerarCsv(colunas: string[], linhas: string[][]) {
  const esc = (v: string) => (/[;"\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return "﻿" + [colunas, ...linhas].map((l) => l.map(esc).join(";")).join("\r\n");
}

/* ---------- Normalizadores ---------- */

const semAcento = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function lerDinheiro(bruto: string): number | null {
  let s = bruto.replace(/r\$|\s/gi, "");
  if (!s) return null;
  const neg = s.startsWith("-");
  s = s.replace(/[^\d.,]/g, "");
  if (!/\d/.test(s)) return null;
  const ultPonto = s.lastIndexOf(".");
  const ultVirg = s.lastIndexOf(",");
  if (ultPonto >= 0 && ultVirg >= 0) {
    const dec = ultPonto > ultVirg ? "." : ",";
    const mil = dec === "." ? "," : ".";
    s = s.split(mil).join("").replace(dec, ".");
  } else if (ultVirg >= 0) {
    // "1,890" é milhar no padrão americano; "980,5" é decimal no brasileiro
    s = /^\d{1,3}(,\d{3})+$/.test(s) ? s.replace(/,/g, "") : s.replace(",", ".");
  } else if (ultPonto >= 0) {
    const partes = s.split(".");
    const milhar = partes.length > 2 || (partes.length === 2 && partes[1].length === 3);
    if (milhar) s = partes.join("");
  }
  const n = Number(s);
  return Number.isFinite(n) ? (neg ? -n : n) : null;
}

const MESES: Record<string, number> = { jan: 1, fev: 2, feb: 2, mar: 3, abr: 4, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, ago: 8, aug: 8, set: 9, sep: 9, out: 10, oct: 10, nov: 11, dez: 12, dec: 12 };

export function lerData(bruto: string): { d: number; m: number; a: number } | null {
  const s = semAcento(bruto.trim());
  let d: number, m: number, a: number;
  let r = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (r) [a, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else if ((r = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})$/))) [d, m, a] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else if ((r = s.match(/^(\d{1,2})\s+(?:de\s+)?([a-z]{3})[a-z]*\.?\s+(?:de\s+)?(\d{2}|\d{4})$/))) {
    d = Number(r[1]);
    m = MESES[r[2]] ?? 0;
    a = Number(r[3]);
  } else return null;
  if (a < 100) a += 2000;
  const teste = new Date(a, m - 1, d);
  if (m < 1 || m > 12 || teste.getDate() !== d || teste.getMonth() !== m - 1) return null;
  return { d, m, a };
}

const fmtData = ({ d, m, a }: { d: number; m: number; a: number }) =>
  `${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${a}`;
export const fmtValorCsv = (n: number) => n.toFixed(2).replace(".", ",");

function normalizarStatus(s: string) {
  const t = semAcento(s.trim()).replace(/\.$/, "");
  if (!t) return "";
  if (/^(pago|paga|paid|quitad[oa]|recebid[oa]|ok|liquidad[oa])$/.test(t)) return "Pago";
  if (/^(pend|aguard|em aberto|aberto|a receber|open|unpaid)/.test(t)) return "Pendente";
  if (/^cancel/.test(t)) return "Cancelado";
  return s.trim();
}

const titulo = (s: string) =>
  s
    .toLocaleLowerCase("pt-BR")
    .replace(/(^|\s|-)(\p{L})/gu, (_, a: string, b: string) => a + b.toLocaleUpperCase("pt-BR"))
    .replace(/\b(De|Da|Do|Das|Dos|E)\b/g, (x) => x.toLowerCase());

/* ---------- Mapeamento de colunas ---------- */

type Papel = "data" | "valor" | "status" | "vendedor" | "categoria" | "cliente";
const PISTAS: Record<Papel, RegExp> = {
  data: /^(data|date|dt|dia|emissao|venda em)/,
  valor: /(valor|preco|total|price|amount|r\$)/,
  status: /(status|situacao|pagamento)/,
  vendedor: /(vendedor|seller|responsavel|consultor)/,
  categoria: /(categoria|category|grupo|linha)/,
  cliente: /(cliente|customer|comprador|razao)/,
};

export function mapearColunas(colunas: string[]) {
  const mapa: Partial<Record<Papel, number>> = {};
  colunas.forEach((c, i) => {
    const n = semAcento(c.trim());
    (Object.keys(PISTAS) as Papel[]).forEach((p) => {
      if (mapa[p] === undefined && PISTAS[p].test(n)) mapa[p] = i;
    });
  });
  return mapa;
}

/* ---------- Execução ---------- */

export type Log = { ms: number; tipo: "info" | "ok" | "aviso"; texto: string };
export type LinhaSaida = { valores: string[]; origem: number; alteradas: Record<number, string>; pendencia?: string };
export type Grupo = { nome: string; pago: number; qtd: number; pendente: number };

export type Resultado = {
  colunas: string[];
  saida: LinhaSaida[];
  duplicadasOrigem: Set<number>;
  log: Log[];
  grupos: { categoria: Grupo[]; vendedor: Grupo[] } | null;
  metricas: {
    entrada: number;
    saida: number;
    duplicadas: number;
    valores: number;
    datas: number;
    textos: number;
    pendencias: number;
    minutosEconomizados: number;
    msProcessamento: number;
  };
  totais: { pago: number; pendente: number; qtdPago: number; periodo: [string, string] | null };
};

export function executar(tabela: Tabela, ativas: Set<RegraId>): Resultado {
  const t0 = performance.now();
  const log: Log[] = [];
  const registrar = (tipo: Log["tipo"], texto: string) => log.push({ ms: performance.now() - t0, tipo, texto });
  const mapa = mapearColunas(tabela.colunas);
  const nomeCol = (p: Papel) => (mapa[p] !== undefined ? `"${tabela.colunas[mapa[p]!]}"` : "");

  registrar("info", `Planilha lida: ${tabela.linhas.length} linhas e ${tabela.colunas.length} colunas.`);
  const reconhecidas = (Object.keys(mapa) as Papel[]).map((p) => `${p} = ${nomeCol(p)}`);
  registrar("info", reconhecidas.length ? `Colunas reconhecidas: ${reconhecidas.join(", ")}.` : "Nenhuma coluna conhecida. Só a limpeza geral será aplicada.");

  let linhas: LinhaSaida[] = tabela.linhas.map((v, i) => ({ valores: [...v], origem: i, alteradas: {} }));
  const marcar = (l: LinhaSaida, col: number, novo: string) => {
    if (l.valores[col] !== novo) {
      if (!(col in l.alteradas)) l.alteradas[col] = l.valores[col];
      l.valores[col] = novo;
      return true;
    }
    return false;
  };

  // 1. Limpeza geral (sempre)
  let textos = 0;
  linhas.forEach((l) =>
    l.valores.forEach((v, c) => {
      let novo = v.replace(/\s+/g, " ").trim();
      if (c === mapa.vendedor || c === mapa.cliente) novo = novo && novo === novo.toUpperCase() ? titulo(novo) : novo && novo === novo.toLowerCase() ? titulo(novo) : novo;
      if (c === mapa.status) novo = normalizarStatus(novo);
      if (marcar(l, c, novo)) textos++;
    }),
  );
  registrar("ok", `Limpeza geral: ${textos} células com espaços extras, maiúsculas ou status fora do padrão.`);

  // 2. Valores
  let valores = 0;
  if (ativas.has("valores")) {
    if (mapa.valor === undefined) registrar("aviso", "Normalizar valores: nenhuma coluna de valor encontrada. Regra ignorada.");
    else {
      const c = mapa.valor;
      let invalidos = 0;
      linhas.forEach((l) => {
        const n = lerDinheiro(l.valores[c]);
        if (n === null) {
          if (l.valores[c]) invalidos++;
          return;
        }
        if (marcar(l, c, fmtValorCsv(n))) valores++;
      });
      registrar("ok", `Valores em R$: ${valores} corrigidos na coluna ${nomeCol("valor")}.${invalidos ? ` ${invalidos} não puderam ser lidos.` : ""}`);
    }
  }

  // 3. Datas
  let datas = 0;
  if (ativas.has("datas")) {
    if (mapa.data === undefined) registrar("aviso", "Padronizar datas: nenhuma coluna de data encontrada. Regra ignorada.");
    else {
      const c = mapa.data;
      let invalidas = 0;
      linhas.forEach((l) => {
        const d = lerData(l.valores[c]);
        if (!d) {
          if (l.valores[c]) invalidas++;
          return;
        }
        if (marcar(l, c, fmtData(d))) datas++;
      });
      registrar("ok", `Datas: ${datas} convertidas para DD/MM/AAAA.${invalidas ? ` ${invalidas} datas inválidas mantidas como estavam.` : ""}`);
    }
  }

  // 4. Duplicados
  const duplicadasOrigem = new Set<number>();
  if (ativas.has("duplicados")) {
    const vistos = new Map<string, number>();
    linhas = linhas.filter((l) => {
      const chave = l.valores.map((v) => semAcento(v)).join("\u0001");
      if (vistos.has(chave)) {
        duplicadasOrigem.add(l.origem);
        return false;
      }
      vistos.set(chave, l.origem);
      return true;
    });
    registrar(duplicadasOrigem.size ? "ok" : "info", duplicadasOrigem.size ? `Duplicados: ${duplicadasOrigem.size} linhas repetidas removidas (linhas ${[...duplicadasOrigem].map((n) => n + 2).join(", ")} do arquivo).` : "Duplicados: nenhuma linha repetida encontrada.");
  }

  // 5. Pendências
  let pendencias = 0;
  if (ativas.has("pendencias")) {
    linhas.forEach((l) => {
      const motivos: string[] = [];
      if (mapa.status !== undefined && l.valores[mapa.status] === "Pendente") motivos.push("pagamento pendente");
      if (mapa.valor !== undefined && lerDinheiro(l.valores[mapa.valor]) === null) motivos.push("sem valor");
      if (mapa.data !== undefined && !lerData(l.valores[mapa.data])) motivos.push("data inválida");
      if (mapa.status !== undefined && !["Pago", "Pendente", "Cancelado"].includes(l.valores[mapa.status])) motivos.push("status desconhecido");
      if (motivos.length) {
        l.pendencia = motivos.join(", ");
        pendencias++;
      }
    });
    registrar(pendencias ? "aviso" : "ok", pendencias ? `Pendências: ${pendencias} linhas destacadas para conferência.` : "Pendências: nenhuma encontrada.");
  }

  // 6. Agrupamento
  let grupos: Resultado["grupos"] = null;
  const totais: Resultado["totais"] = { pago: 0, pendente: 0, qtdPago: 0, periodo: null };
  const valorDe = (l: LinhaSaida) => (mapa.valor !== undefined ? lerDinheiro(l.valores[mapa.valor]) ?? 0 : 0);
  const statusDe = (l: LinhaSaida) => (mapa.status !== undefined ? l.valores[mapa.status] : "Pago");
  linhas.forEach((l) => {
    if (statusDe(l) === "Pago") {
      totais.pago += valorDe(l);
      totais.qtdPago++;
    } else if (statusDe(l) === "Pendente") totais.pendente += valorDe(l);
  });
  if (mapa.data !== undefined) {
    const ds = linhas
      .map((l) => lerData(l.valores[mapa.data!]))
      .filter((d): d is NonNullable<typeof d> => !!d)
      .sort((x, y) => x.a - y.a || x.m - y.m || x.d - y.d);
    if (ds.length) totais.periodo = [fmtData(ds[0]), fmtData(ds[ds.length - 1])];
  }
  if (ativas.has("agrupar")) {
    if (mapa.valor === undefined) registrar("aviso", "Agrupar faturamento: sem coluna de valor. Regra ignorada.");
    else {
      const agrupar = (col?: number): Grupo[] => {
        if (col === undefined) return [];
        const m = new Map<string, Grupo>();
        linhas.forEach((l) => {
          const nome = l.valores[col] || "(sem nome)";
          const g = m.get(nome) ?? { nome, pago: 0, qtd: 0, pendente: 0 };
          if (statusDe(l) === "Pago") {
            g.pago += valorDe(l);
            g.qtd++;
          } else if (statusDe(l) === "Pendente") g.pendente += valorDe(l);
          m.set(nome, g);
        });
        return [...m.values()].sort((a, b) => b.pago - a.pago);
      };
      grupos = { categoria: agrupar(mapa.categoria), vendedor: agrupar(mapa.vendedor) };
      registrar("ok", `Faturamento agrupado: ${grupos.categoria.length} categorias e ${grupos.vendedor.length} vendedores.`);
    }
  }

  const ms = performance.now() - t0;
  // Estimativa de trabalho manual: 15 s por célula corrigida, 30 s por duplicada, 20 s por pendência, 10 min por agrupamento.
  const segundos = (valores + datas + textos) * 15 + duplicadasOrigem.size * 30 + pendencias * 20 + (grupos ? 600 : 0);
  registrar("info", `Concluído em ${ms.toFixed(1).replace(".", ",")} ms. ${linhas.length} linhas prontas para exportar.`);

  return {
    colunas: tabela.colunas,
    saida: linhas,
    duplicadasOrigem,
    log,
    grupos,
    metricas: {
      entrada: tabela.linhas.length,
      saida: linhas.length,
      duplicadas: duplicadasOrigem.size,
      valores,
      datas,
      textos,
      pendencias,
      minutosEconomizados: Math.max(1, Math.round(segundos / 60)),
      msProcessamento: ms,
    },
    totais,
  };
}

/** Aponta células problemáticas na planilha original, para a prévia. */
export function problemasOriginais(tabela: Tabela) {
  const mapa = mapearColunas(tabela.colunas);
  const marcadas = new Set<string>();
  tabela.linhas.forEach((l, i) =>
    l.forEach((v, c) => {
      if (v !== v.trim() || /\s{2,}/.test(v)) marcadas.add(`${i}:${c}`);
      if (c === mapa.valor && !/^\d+,\d{2}$/.test(v.trim())) marcadas.add(`${i}:${c}`);
      if (c === mapa.data && !/^\d{2}\/\d{2}\/\d{4}$/.test(v.trim())) marcadas.add(`${i}:${c}`);
    }),
  );
  return marcadas;
}

export const EXEMPLO_CSV = `Data;Cliente;Vendedor;Categoria;Produto;Valor;Status
05/11/2026;Loja Vila Nova;Ana Souza;Informática;Notebook Lenovo IdeaPad 3;R$ 3.499,00;Pago
2026-11-05;Mercado Bom Preço; bruno lima ;Eletrônicos;Smart TV 50 pol.;3499.9;pago
5/11/26;Papelaria Central;Carla Mendes;Acessórios;Mouse sem fio;R$89,9;PAGO
06-11-2026;Escritório Nunes & Prado;Diego Rocha;Móveis;Cadeira ergonômica;1.250;Pend.
6 nov 2026;Clínica Sorriso Leve;ANA SOUZA;Informática;Monitor 27 pol.;R$1250,5;Pago
05/11/2026;Loja Vila Nova;Ana Souza;Informática;Notebook Lenovo IdeaPad 3;R$ 3.499,00;Pago
2026/11/07;Construtora Alicerce;Bruno Lima;Móveis;Mesa de reunião 8 lugares;R$ 2.100;aguardando
07.11.2026;Padaria Trigo Fino;carla mendes;Eletrônicos;Impressora térmica;1,890.00;Pago
07/11/2026;Auto Peças Rocha;Diego Rocha;Acessórios;Teclado mecânico;  450,00 ;Pago
8/11/2026;Farmácia Popular Centro;Ana Souza;Informática;SSD 1 TB;R$ 529,90;quitado
09/11/2026;Mercado Bom Preço;Bruno Lima;Eletrônicos;Caixa de som Bluetooth;R$ 399,00;Pago
2026-11-09;Mercado Bom Preço;Bruno Lima;Eletrônicos;Caixa de som Bluetooth;399;pago
10/11/2026;Escola Pequeno Saber;Carla Mendes;Móveis;Armário de aço;R$ 1.780,00;em aberto
10 nov 2026;Hotel Serra Azul;Diego Rocha;Eletrônicos;Smart TV 43 pol.;R$2.299,00;Pago
11/11/2026;Loja Vila Nova;  Ana   Souza;Acessórios;Webcam Full HD;R$ 249,90;Pago
11/11/26;Clínica Sorriso Leve;Bruno Lima;Informática;Nobreak 1200 VA;R$ 899,00;Cancelado
12/11/2026;Construtora Alicerce;Carla Mendes;Informática;Notebook Dell Vostro;R$ 4.350,00;Pago
2026-11-12;Padaria Trigo Fino;Diego Rocha;Acessórios;Leitor de código de barras;R$ 310;pendente
13/11/2026;Auto Peças Rocha;ana souza;Móveis;Estante industrial;980,5;Pago
13/11/2026;Hotel Serra Azul;Bruno Lima;Eletrônicos;Frigobar 80 L;R$ 1.349,00;Pago
14-11-2026;Escritório Nunes & Prado;Carla Mendes;Informática;Impressora laser;R$ 1.599,00;Pago
14/11/2026;Escritório Nunes & Prado;Carla Mendes;Informática;Impressora laser;R$ 1.599,00;Pago
15 nov 2026;Farmácia Popular Centro;Diego Rocha;Eletrônicos;Câmera de segurança (kit 4);R$ 1.150,00;Pend.
16/11/2026;Escola Pequeno Saber;Ana Souza;Informática;Chromebook;R$ 1.899,00;Pago
17/11/2026;Loja Vila Nova;Bruno Lima;Acessórios;Headset USB;R$ 189,90;Pago
17/11/2026;Mercado Bom Preço;CARLA MENDES;Móveis;Balcão de atendimento;R$ 2.640,00;aguardando
18/11/2026;Construtora Alicerce;Diego Rocha;Informática;Tablet Samsung;R$ 1.499,00;Pago
2026-11-18;Hotel Serra Azul;Ana Souza;Eletrônicos;Ar-condicionado 12000 BTU;R$ 2.799,00;Pago
19/11/2026;Clínica Sorriso Leve;Bruno Lima;Acessórios;Estabilizador;;Pago
19/11/2026;Padaria Trigo Fino;Carla Mendes;Móveis;Banqueta alta (4 un.);R$ 760,00;Pago
20/11/2026;Auto Peças Rocha;Diego Rocha;Informática;Roteador Wi-Fi 6;R$ 459,00;Pago
21/11/2026;Escola Pequeno Saber;Ana Souza;Acessórios;Projetor;R$ 2.350,00;pendente
22/11/2026;Farmácia Popular Centro;Bruno Lima;Eletrônicos;Smart TV 32 pol.;R$ 1.199,00;Pago
2026-11-23;Loja Vila Nova;Carla Mendes;Informática;Memória RAM 16 GB;R$ 389,00;Pago
;Hotel Serra Azul;Diego Rocha;Móveis;Poltrona de recepção;R$ 1.420,00;Pago
24/11/2026;Escritório Nunes & Prado;Ana Souza;Acessórios;Fragmentadora de papel;R$ 690,00;Devolvido
25/11/2026;Construtora Alicerce;Bruno Lima;Eletrônicos;Caixa de som ambiente;R$ 520,00;Pago
26/11/2026;Mercado Bom Preço;Carla Mendes;Informática;Computador completo;R$ 3.190,00;Pago
26/11/2026;Mercado Bom Preço;Carla Mendes;Informática;Computador completo;R$ 3.190,00;Pago
27/11/2026;Clínica Sorriso Leve;Diego Rocha;Acessórios;Cabo HDMI 5 m;R$ 79,90;Pago
28/11/2026;Padaria Trigo Fino;Ana Souza;Eletrônicos;Balança digital;R$ 1.080,00;aguardando
`;
