import { BarraDemo } from "@/components/demo/barra-demo";
import { Duvidas, Especialidades } from "@/components/vitta/acordeoes";
import { Atendimento } from "@/components/vitta/atendimento";
import { depoimentos } from "@/components/vitta/dados";
import { PreAgendamento } from "@/components/vitta/pre-agendamento";

const box = "mx-auto w-full max-w-[1180px] px-5 sm:px-8";

function Planejamento() {
  // Desenho de planejamento digital: coroa, implante e cotas.
  return (
    <svg viewBox="0 0 400 520" role="img" aria-labelledby="svg-plan" className="h-full w-full">
      <title id="svg-plan">Desenho técnico de um implante dentário com medidas</title>
      <path d="M0 520V200a200 200 0 0 1 400 0v320Z" fill="#1b2a3b" />
      <g fill="none" stroke="#d9cdb9" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M138 176c0-34 30-46 62-32 32-14 62-2 62 32 0 44-12 78-20 106h-84c-8-28-20-62-20-106Z" />
        <path d="M150 196c18 8 82 8 100 0" opacity=".45" />
        <path d="M120 300c26-10 54-14 80-14s54 4 80 14" opacity=".6" />
        <path d="M178 282h44l-4 22h-36Z" />
        <path d="M184 304h32v118l-16 18-16-18Z" />
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d={`M180 ${316 + i * 14}l40 -6`} opacity=".8" />
        ))}
      </g>
      <g stroke="#c9ad78" strokeWidth="1.2" fill="none">
        <path d="M300 144v296" strokeDasharray="3 5" />
        <path d="M292 144h16M292 440h16" />
        <path d="M138 470h124" strokeDasharray="3 5" />
        <path d="M138 462v16M262 462v16" />
      </g>
      <g fill="#d8bf8e" fontFamily="var(--font-figtree)" fontSize="15">
        <text x="312" y="296">11,5 mm</text>
        <text x="174" y="498">8,2 mm</text>
      </g>
      <circle cx="200" cy="232" r="3" fill="#d9cdb9" />
      <path d="M203 232h46" stroke="#d9cdb9" strokeWidth="1" opacity=".6" />
    </svg>
  );
}

export default function LandingVitta() {
  return (
    <>
      <BarraDemo produto="Atelier Vitta" />

      <header className="pt-10">
        <div className={`${box} flex h-20 items-center justify-between gap-6`}>
          <a href="#topo" className="leading-none text-marinho">
            <span className="block font-serif-vitta text-[26px] tracking-[0.01em]">Atelier Vitta</span>
            <span className="mt-1 block text-[12px] tracking-[0.06em] text-vitta-texto/60">
              Odontologia estética e implantes
            </span>
          </a>
          <nav aria-label="Seções da clínica" className="hidden items-center gap-7 text-[15px] md:flex">
            <a href="#especialidades" className="hover:text-marinho hover:underline underline-offset-4">Especialidades</a>
            <a href="#pacientes" className="hover:text-marinho hover:underline underline-offset-4">Pacientes</a>
            <a href="#duvidas" className="hover:text-marinho hover:underline underline-offset-4">Dúvidas</a>
          </nav>
          <a href="#agendar" className="rounded-full bg-marinho px-5 py-2.5 text-sm font-semibold text-pedra-2 transition-colors hover:bg-marinho-2">
            Pré-agendar
          </a>
        </div>
      </header>

      <main id="topo">
        <section className={`${box} grid items-end gap-10 pt-8 pb-16 md:grid-cols-12 md:pt-14 lg:pb-24`}>
          <div className="md:col-span-7 md:pb-6">
            <h1 className="font-serif-vitta text-[clamp(2.5rem,4.8vw,4.25rem)] leading-[1.04] font-light tracking-[-0.015em] text-marinho">
              Implantes e estética dental com preço fechado na primeira consulta
            </h1>
            <p className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-vitta-texto/80">
              Planejamento digital: antes de qualquer procedimento você vê a simulação do resultado, o número de sessões e o valor
              total por escrito. Três especialistas, na Rua Haddock Lobo, em São Paulo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#agendar" className="rounded-full bg-marinho px-6 py-3.5 text-[15px] font-semibold text-pedra-2 transition-colors hover:bg-marinho-2">
                Pré-agendar avaliação
              </a>
              <a href="#especialidades" className="rounded-full border border-marinho/35 px-6 py-3.5 text-[15px] font-semibold text-marinho transition-colors hover:border-marinho">
                Ver especialidades
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[380px] md:col-span-5 md:max-w-none">
            <div className="aspect-[400/520]">
              <Planejamento />
            </div>
          </div>
        </section>

        <section aria-label="Números da clínica" className="border-y border-areia bg-pedra-2">
          <dl className={`${box} grid grid-cols-1 divide-y divide-areia sm:grid-cols-3 sm:divide-x sm:divide-y-0`}>
            {[
              ["4,9 de 5", "média de 312 avaliações no Google"],
              ["2.100", "implantes instalados desde 2014"],
              ["12 meses", "de garantia em próteses e lentes"],
            ].map(([valor, rotulo]) => (
              <div key={rotulo} className="flex items-baseline gap-3 py-6 sm:flex-col sm:gap-1 sm:px-8 sm:first:pl-0">
                <dt className="sr-only">{rotulo}</dt>
                <dd className="font-serif-vitta text-[2.1rem] leading-none text-marinho">{valor}</dd>
                <dd className="text-[15px] text-vitta-texto/70">{rotulo}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="especialidades" aria-labelledby="esp-titulo" className={`${box} scroll-mt-12 py-16 lg:py-24`}>
          <div className="grid gap-4 md:grid-cols-12">
            <h2 id="esp-titulo" className="font-serif-vitta text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.05] font-light text-marinho md:col-span-6">
              Especialidades
            </h2>
            <p className="max-w-[30rem] text-[16px] leading-relaxed text-vitta-texto/75 md:col-span-6 md:justify-self-end">
              Abra cada uma para ver como é feito, quantas sessões leva e a faixa de investimento.
            </p>
          </div>
          <div className="mt-10">
            <Especialidades />
          </div>
        </section>

        <section id="agendar" aria-labelledby="agendar-titulo" className="scroll-mt-12 bg-areia/45 py-16 lg:py-24">
          <div className={`${box} grid gap-10 lg:grid-cols-12`}>
            <div className="lg:col-span-4">
              <h2 id="agendar-titulo" className="font-serif-vitta text-[clamp(2.2rem,3.6vw,3.2rem)] whitespace-nowrap leading-[1.05] font-light text-marinho">
                Pré-agendamento
              </h2>
              <p className="mt-5 max-w-[26rem] text-[16px] leading-relaxed text-vitta-texto/80">
                Escolha o atendimento, o dia e o horário. A recepção confirma pelo WhatsApp em até 2 horas,
                em horário comercial.
              </p>
              <dl className="mt-8 space-y-4 text-[15px]">
                <div>
                  <dt className="font-semibold text-marinho">Segunda a sexta</dt>
                  <dd className="text-vitta-texto/75">8h às 18h, até 20h às terças e quintas</dd>
                </div>
                <div>
                  <dt className="font-semibold text-marinho">Sábado</dt>
                  <dd className="text-vitta-texto/75">8h às 12h</dd>
                </div>
              </dl>
            </div>
            <div className="lg:col-span-8">
              <PreAgendamento />
            </div>
          </div>
        </section>

        <section id="pacientes" aria-labelledby="pac-titulo" className={`${box} scroll-mt-12 py-16 lg:py-24`}>
          <h2 id="pac-titulo" className="font-serif-vitta text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.05] font-light text-marinho">
            O que dizem os pacientes
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {depoimentos.map((d) => (
              <figure key={d.nome} className="flex flex-col border-t border-marinho/30 pt-6">
                <blockquote className="font-serif-vitta text-[1.3rem] leading-[1.45] text-marinho">
                  “{d.texto}”
                </blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="block font-semibold text-vitta-texto">{d.nome}</span>
                  <span className="text-vitta-texto/65">{d.tratamento}, avaliação no Google</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="duvidas" aria-labelledby="duv-titulo" className="scroll-mt-12 border-t border-areia py-16 lg:py-24">
          <div className={`${box} grid gap-10 lg:grid-cols-12`}>
            <h2 id="duv-titulo" className="font-serif-vitta text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.05] font-light text-marinho lg:col-span-4">
              Dúvidas frequentes
            </h2>
            <div className="lg:col-span-8">
              <Duvidas />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-marinho pb-24 text-pedra-2/80">
        <div className={`${box} grid gap-8 py-12 text-sm sm:grid-cols-3`}>
          <div>
            <p className="font-serif-vitta text-2xl text-pedra-2">Atelier Vitta</p>
            <p className="mt-2">Rua Haddock Lobo, 1.200, cj. 81<br />Jardim Paulista, São Paulo</p>
          </div>
          <div>
            <p className="font-semibold text-pedra-2">Responsável técnica</p>
            <p className="mt-2">Dra. Helena Vitta<br />CRO-SP 000000</p>
          </div>
          <p className="sm:text-right">
            Site de demonstração. Clínica, profissionais, preços e avaliações são fictícios.
          </p>
        </div>
      </footer>

      <Atendimento />
    </>
  );
}
