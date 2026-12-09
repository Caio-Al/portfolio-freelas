import Image from "next/image";

/** Miniaturas das demos, desenhadas em HTML. Decorativas: o link real fica no botão. */

function Janela({
  caminho,
  dominio = "caioalves.dev",
  children,
}: {
  caminho: string;
  dominio?: string;
  children: React.ReactNode;
}) {
  return (
    <div aria-hidden className="overflow-hidden rounded-[6px] border-[1.5px] border-tinta bg-white select-none">
      <div className="flex items-center gap-2 border-b-[1.5px] border-tinta bg-papel-2 px-3 py-2">
        <span className="size-2 rounded-full bg-tinta/25" />
        <span className="num truncate text-[11px] text-grafite">
          {dominio}
          {caminho}
        </span>
      </div>
      <div className="aspect-[16/10] overflow-hidden">{children}</div>
    </div>
  );
}

export function PreviaLanding() {
  return (
    <Janela caminho="/demos/landing">
      <div className="grid h-full grid-cols-[1.1fr_1fr] gap-4 bg-[#ebe6dd] p-[5%] text-[#1b2a3b]">
        <div className="flex flex-col justify-between">
          <div>
            <p className="font-[Georgia,serif] text-[10px] tracking-wide sm:text-xs">Atelier Vitta</p>
            <p className="mt-[8%] font-[Georgia,serif] text-[clamp(14px,2.3vw,26px)] leading-[1.05]">
              Implantes e estética dental com preço fechado na primeira consulta
            </p>
          </div>
          <div className="flex gap-1.5">
            <span className="rounded-full bg-[#1b2a3b] px-2.5 py-1 text-[9px] text-[#f5f2ec] sm:text-[10px]">Pré-agendar</span>
            <span className="rounded-full border border-[#1b2a3b]/40 px-2.5 py-1 text-[9px] sm:text-[10px]">Especialidades</span>
          </div>
        </div>
        <div className="flex flex-col rounded-md bg-[#f5f2ec] p-3 shadow-[0_1px_0_#d9cdb9]">
          <div className="flex items-center gap-1 text-[9px] sm:text-[10px]">
            {["Procedimento", "Data", "Dados"].map((e, i) => (
              <span key={e} className="flex flex-1 items-center gap-1">
                <span className={`grid size-4 place-items-center rounded-full text-[8px] ${i < 2 ? "bg-[#1b2a3b] text-white" : "border border-[#1b2a3b]/40"}`}>{i + 1}</span>
                <span className={`hidden truncate sm:inline ${i === 1 ? "font-semibold" : "opacity-60"}`}>{e}</span>
              </span>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-5 gap-1">
            {["seg 14", "ter 15", "qua 16", "qui 17", "sex 18"].map((d, i) => (
              <span key={d} className={`rounded px-0.5 py-1.5 text-center text-[8px] leading-tight sm:text-[9px] ${i === 2 ? "bg-[#1b2a3b] text-white" : i === 3 ? "text-[#1b2a3b]/30 line-through" : "bg-[#ebe6dd]"}`}>
                {d}
              </span>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1">
            {["08:30", "10:40", "14:10"].map((h, i) => (
              <span key={h} className={`rounded border py-1 text-center text-[8px] sm:text-[9px] ${i === 1 ? "border-[#1b2a3b] font-semibold" : "border-[#d9cdb9]"}`}>{h}</span>
            ))}
          </div>
          <span className="mt-auto rounded bg-[#1b2a3b] py-1.5 text-center text-[9px] text-white sm:text-[10px]">Continuar</span>
        </div>
      </div>
    </Janela>
  );
}

export function PreviaSistema() {
  const colunas = [
    { nome: "Orçamento", cor: "#5b6470", itens: 2 },
    { nome: "Em execução", cor: "#b26b00", itens: 3 },
    { nome: "Aguard. pagto.", cor: "#0e5e6f", itens: 2 },
    { nome: "Concluído", cor: "#1f7a4d", itens: 1 },
  ];
  return (
    <Janela caminho="/demos/sistema">
      <div className="flex h-full flex-col gap-2 bg-[#f3f4f6] p-[4%] text-[#161a20]">
        <div className="grid grid-cols-4 gap-1.5">
          {[
            ["Receita", "R$ 18.420"],
            ["Em aberto", "R$ 6.385"],
            ["Ativas", "11"],
            ["Ticket", "R$ 614"],
          ].map(([r, v]) => (
            <div key={r} className="rounded border border-[#d9dde3] bg-white px-1.5 py-1">
              <p className="text-[8px] text-[#5b6470] sm:text-[9px]">{r}</p>
              <p className="font-mono text-[9px] font-semibold sm:text-[11px]">{v}</p>
            </div>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-4 gap-1.5">
          {colunas.map((c) => (
            <div key={c.nome} className="flex flex-col gap-1 rounded bg-[#e8eaee] p-1">
              <p className="flex items-center gap-1 truncate text-[8px] font-semibold sm:text-[9px]">
                <span className="size-1.5 shrink-0 rounded-full" style={{ background: c.cor }} />
                {c.nome}
              </p>
              {Array.from({ length: c.itens }).map((_, i) => (
                <div key={i} className="rounded border border-[#d9dde3] bg-white p-1">
                  <span className="block h-1 w-3/4 rounded bg-[#161a20]/70" />
                  <span className="mt-1 block h-1 w-1/2 rounded bg-[#5b6470]/40" />
                  <span className="mt-1 block font-mono text-[7px] sm:text-[8px]">R$ {(380 + i * 215 + c.itens * 40).toLocaleString("pt-BR")},00</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Janela>
  );
}

export function PreviaAutomacao() {
  const linhas = [
    ["05/11/26", "05/11/2026", "R$1250,5", "1.250,50", false],
    ["2026-11-06", "06/11/2026", "1,890.00", "1.890,00", false],
    [" 6 nov 2026", "06/11/2026", "R$ 89,9", "89,90", true],
    ["07-11-2026", "07/11/2026", "450", "450,00", false],
  ] as const;
  return (
    <Janela caminho="/demos/automacao">
      <div className="flex h-full flex-col bg-white p-[4%] text-[#1c1f1d]">
        <div className="mb-2 flex items-center gap-2 text-[9px] sm:text-[10px]">
          <span className="rounded bg-[#1d6b44] px-2 py-0.5 font-semibold text-white">Executar automação</span>
          <span className="text-[#1c1f1d]/60">4 duplicadas removidas, 9 valores corrigidos</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {(["Antes", "Depois"] as const).map((lado) => (
            <div key={lado} className="flex flex-col overflow-hidden rounded border border-[#e3e6e3]">
              <p className="bg-[#f4f6f4] px-1.5 py-1 text-[8px] font-semibold sm:text-[9px]">{lado}</p>
              {linhas.map(([dAntes, dDepois, vAntes, vDepois, pend], i) => (
                <div key={i} className={`grid grid-cols-2 border-t border-[#e3e6e3] font-mono text-[7px] sm:text-[9px] ${lado === "Depois" && pend ? "bg-[#fdecea]" : ""}`}>
                  <span className={`truncate border-r border-[#e3e6e3] px-1 py-0.5 ${lado === "Depois" ? "bg-[#fff0a3]/70" : "text-[#b42318]"}`}>
                    {lado === "Antes" ? dAntes : dDepois}
                  </span>
                  <span className={`truncate px-1 py-0.5 text-right ${lado === "Depois" ? "bg-[#fff0a3]/70" : "text-[#b42318]"}`}>
                    {lado === "Antes" ? vAntes : vDepois}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          {[
            ["Informática", 78],
            ["Eletrônicos", 61],
            ["Móveis", 34],
            ["Acessórios", 22],
          ].map(([nome, w]) => (
            <div key={nome} className="text-[8px] sm:text-[10px]">
              <div className="flex justify-between">
                <span>{nome}</span>
                <span className="font-mono">{w}%</span>
              </div>
              <div className="mt-0.5 h-1.5 rounded-sm bg-[#eef1ee]">
                <div className="h-1.5 rounded-sm bg-[#1d6b44]" style={{ width: `${w}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Janela>
  );
}

/** Projeto em destaque: print real da página inicial do Tablekeep publicado (1440×900, 16:10). */
export function PreviaTablekeep() {
  return (
    <Janela dominio="tablekeep-sable.vercel.app" caminho="">
      <Image
        src="/projetos/tablekeep.jpg"
        alt=""
        width={1440}
        height={900}
        sizes="(min-width: 1240px) 700px, (min-width: 1024px) 56vw, calc(100vw - 40px)"
        className="h-full w-full object-cover object-top"
      />
    </Janela>
  );
}
