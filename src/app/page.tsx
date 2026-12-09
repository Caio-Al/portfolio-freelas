import Link from "next/link";
import Image from "next/image";
import { IconeGithub, IconeLinkedin, IconeWhatsapp } from "@/components/icones-marca";
import { contato, linkWhatsapp } from "@/config/contato";
import { SimuladorPrazo } from "@/components/portfolio/simulador-prazo";
import { CopiarEmail } from "@/components/portfolio/copiar-email";
import { PreviaAutomacao, PreviaLanding, PreviaSistema, PreviaTablekeep } from "@/components/portfolio/previas";

/** Projeto em destaque, mostrado antes da lista de serviços. */
const destaque = {
  nome: "Tablekeep",
  titulo: "Tablekeep — Plataforma de Agendamento e Gestão para Mesas de RPG",
  descricao:
    "SaaS completo em Next.js 16, TypeScript e Supabase (RLS) com página pública de reservas, conversão automática de fuso horário, livro-razão de pagamentos, geração de convites .ics e relay seguro de webhooks do Discord. Cobertura com 138 testes unitários + 28 checagens de RLS em Postgres em memória.",
  sobre: "reservas, pagamentos e Sessão Zero para mestres de RPG",
  aoVivo: "https://tablekeep-sable.vercel.app",
  codigo: "https://github.com/Caio-Al/tablekeep",
  numeros: [
    { valor: "138", rotulo: "testes unitários" },
    { valor: "28", rotulo: "checagens de RLS no Postgres" },
  ],
};

const servicos = [
  {
    id: "sites",
    titulo: "Sites e landing pages que viram contato",
    texto:
      "Páginas rápidas no celular, com um caminho claro até o pedido de orçamento: formulário que valida o que a pessoa digitou, agendamento e mensagem pronta no WhatsApp.",
    entregas: [
      "Layout feito para o seu negócio, sem tema comprado",
      "Agendamento ou formulário ligado ao WhatsApp e ao e-mail",
      "Medição de cliques nos botões de contato",
      "Publicação com o seu domínio e certificado de segurança",
    ],
    prazo: "7 a 12 dias úteis",
    demo: { href: "/demos/landing", nome: "Atelier Vitta", sobre: "Clínica odontológica com pré-agendamento em 3 etapas" },
    Previa: PreviaLanding,
  },
  {
    id: "sistemas",
    titulo: "Sistemas web sob medida",
    texto:
      "Painéis para a rotina da empresa: cadastro de clientes, etapas de atendimento, cobrança e relatório do mês. Cada pessoa da equipe entra com o próprio login e vê só o que precisa.",
    entregas: [
      "Django, Laravel ou Next.js, conforme o que você já usa",
      "Banco PostgreSQL ou MySQL com backup diário",
      "Cobrança por Pix e boleto dentro do sistema",
      "Treinamento da equipe no dia da entrega",
    ],
    prazo: "a partir de 30 dias úteis",
    demo: { href: "/demos/sistema", nome: "FluxoOS", sobre: "Ordens de serviço, quadro de etapas e cobrança Pix" },
    Previa: PreviaSistema,
  },
  {
    id: "automacoes",
    titulo: "Automações e integrações de API",
    texto:
      "O trabalho que alguém repete toda semana passa a rodar sozinho: planilha que se organiza, pagamento que dá baixa pelo aviso do banco, pedido que vai da loja para o ERP sem digitação.",
    entregas: [
      "Integração entre sistemas por API REST e OAuth2",
      "Webhooks de bancos e gateways para Pix e boletos",
      "Rotinas agendadas com registro de cada execução",
      "Aviso por e-mail ou WhatsApp quando algo falhar",
    ],
    prazo: "a partir de 10 dias úteis",
    demo: { href: "/demos/automacao", nome: "AutoSheet", sobre: "Limpeza de planilha de vendas no navegador" },
    Previa: PreviaAutomacao,
  },
];

const stack = [
  { tec: "Python, Django e Flask", uso: "Painéis administrativos, APIs internas e rotinas de importação de dados" },
  { tec: "APIs REST e OAuth2", uso: "Login com Google ou Microsoft e troca de dados entre ERP, CRM e loja virtual" },
  { tec: "Pix, boletos e webhooks", uso: "Emissão de cobrança, baixa automática e conciliação com o extrato do banco" },
  { tec: "PHP e Laravel", uso: "Manutenção e evolução de sistemas antigos sem parar a operação" },
  { tec: "Node.js e Next.js", uso: "Sites, landing pages e serviços de integração" },
  { tec: "Flutter", uso: "App Android e iOS com um só código, usando a mesma API do sistema web" },
  { tec: "PostgreSQL e MySQL", uso: "Modelagem, migração de dados antigos e consultas para relatório" },
];

const passos = [
  {
    titulo: "Conversa e escopo fechado",
    texto:
      "Você explica o problema no WhatsApp ou numa chamada de 30 minutos. Em até 2 dias úteis recebe a proposta com a lista de entregas, o preço e a data.",
  },
  {
    titulo: "Entregas que você testa",
    texto:
      "O projeto anda em etapas curtas. A cada uma você recebe um link para usar e aprovar antes da próxima começar.",
  },
  {
    titulo: `Garantia de ${contato.garantiaDias} dias`,
    texto: `Depois da entrega, qualquer erro dentro do escopo é corrigido sem custo por ${contato.garantiaDias} dias. Código, domínio e acessos ficam no seu nome.`,
  },
];

const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-8";

export default function Home() {
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:bg-tinta focus:px-3 focus:py-2 focus:text-papel"
      >
        Pular para o conteúdo
      </a>

      <header className="border-b-[1.5px] border-tinta">
        <div className={`${container} flex h-16 items-center justify-between gap-4`}>
          <Link href="/" className="t-display text-[26px] tracking-tight">
            {contato.nome}
          </Link>
          <nav aria-label="Seções" className="hidden items-center gap-7 text-[15px] md:flex">
            <a href="#servicos" className="hover:underline underline-offset-4">Serviços e demos</a>
            <a href="#stack" className="hover:underline underline-offset-4">Experiência</a>
            <a href="#como-contratar" className="hover:underline underline-offset-4">Como contratar</a>
          </nav>
          <a
            href={linkWhatsapp()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[3px] border-[1.5px] border-tinta px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-tinta hover:text-papel"
          >
            <IconeWhatsapp className="size-4" />
            WhatsApp
          </a>
        </div>
      </header>

      <main id="conteudo">
        {/* Abertura */}
        <section className={`${container} grid gap-12 pt-10 pb-16 sm:pt-14 lg:grid-cols-12 lg:gap-10 lg:pt-16 lg:pb-24`}>
          <div className="lg:col-span-7 lg:pt-2">
            <p className="text-[15px] text-grafite">
              {contato.nome}, {contato.titulo.toLowerCase()}
            </p>
            <h1 className="t-display mt-4 text-[clamp(2.75rem,6.1vw,5.5rem)]">
              Seu site, sistema ou automação no ar com preço fixo e data no contrato.
            </h1>
            <p className="mt-7 max-w-[34rem] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-relaxed text-tinta/85">
              Você fala direto comigo, do orçamento à entrega. Antes de começar, recebe por escrito o que
              será feito, quanto custa e em que dia fica pronto.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href={linkWhatsapp()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-[3px] bg-tinta px-5 py-3.5 text-[15px] font-semibold text-papel transition-colors hover:bg-tinta-2"
              >
                <IconeWhatsapp className="size-4" />
                Chamar no WhatsApp
              </a>
              <a
                href="#servicos"
                className="inline-flex items-center rounded-[3px] border-[1.5px] border-tinta px-5 py-3.5 text-[15px] font-semibold transition-colors hover:bg-tinta hover:text-papel"
              >
                Testar as demos
              </a>
            </div>
            <dl className="mt-12 grid max-w-[34rem] grid-cols-2 gap-x-6 border-t border-linha pt-5 text-sm">
              <div>
                <dt className="text-grafite">Resposta</dt>
                <dd className="mt-0.5 font-semibold">em até {contato.tempoResposta}</dd>
              </div>
              <div>
                <dt className="text-grafite">Depois da entrega</dt>
                <dd className="mt-0.5 font-semibold">{contato.garantiaDias} dias de garantia</dd>
              </div>
            </dl>
          </div>
          <div className="lg:col-span-5">
            <SimuladorPrazo />
          </div>
        </section>

        {/* Projeto em destaque */}
        <section id="destaque" aria-labelledby="destaque-titulo" className="scroll-mt-4 border-t-[1.5px] border-tinta">
          <div className={`${container} grid gap-10 py-16 lg:grid-cols-12 lg:py-24`}>
            <div className="flex flex-col lg:col-span-5">
              <p className="w-fit bg-marca px-2 py-1 text-[13px] font-bold">Projeto em destaque</p>
              <h2 id="destaque-titulo" className="t-display mt-5 text-[clamp(2rem,3.4vw,3rem)]">
                {destaque.titulo}
              </h2>
              <p className="mt-5 text-[16px] leading-relaxed text-tinta/85">{destaque.descricao}</p>
              <dl className="mt-8 grid max-w-[34rem] grid-cols-2 gap-x-6 border-t border-linha pt-5">
                {destaque.numeros.map((n) => (
                  <div key={n.rotulo} className="flex flex-col">
                    <dt className="order-last mt-1.5 text-sm text-grafite">{n.rotulo}</dt>
                    <dd className="num text-[clamp(1.6rem,2.4vw,2rem)] leading-none">{n.valor}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:col-span-7">
              <a
                href={destaque.aoVivo}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                aria-hidden
                className="block transition-transform duration-200 hover:-translate-y-0.5"
              >
                <PreviaTablekeep />
              </a>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[15px]">
                  <span className="font-semibold">{destaque.nome}</span>
                  <span className="text-grafite">: {destaque.sobre}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={destaque.codigo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-[3px] border-[1.5px] border-tinta px-4 py-2 text-sm font-semibold transition-colors hover:bg-tinta hover:text-papel"
                  >
                    <IconeGithub className="size-4" />
                    Ver código
                    <span className="sr-only"> do {destaque.nome} no GitHub (abre em nova aba)</span>
                  </a>
                  <a
                    href={destaque.aoVivo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-[3px] bg-tinta px-4 py-2.5 text-sm font-semibold text-papel transition-colors hover:bg-tinta-2"
                  >
                    Testar ao vivo
                    <span className="sr-only"> o {destaque.nome} (abre em nova aba)</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Serviços */}
        <section id="servicos" aria-labelledby="servicos-titulo" className="scroll-mt-4 border-t-[1.5px] border-tinta bg-papel-2">
          <div className={`${container} py-16 lg:py-24`}>
            <div className="grid gap-6 lg:grid-cols-12">
              <h2 id="servicos-titulo" className="t-display text-[clamp(2.4rem,5vw,4.2rem)] lg:col-span-6">
                Três tipos de projeto, cada um com uma demo para você usar
              </h2>
              <p className="max-w-[32rem] self-end text-[17px] leading-relaxed text-tinta/85 lg:col-span-5 lg:col-start-8">
                Escopo fechado quer dizer que você aprova a lista de entregas antes de começar e paga pelo que
                está nela. Um pedido fora da lista é orçado à parte, antes de entrar no projeto.
              </p>
            </div>

            <div className="mt-14">
              {servicos.map(({ id, titulo, texto, entregas, prazo, demo, Previa }) => (
                <article
                  key={id}
                  aria-labelledby={`${id}-titulo`}
                  className="grid gap-8 border-t-[1.5px] border-tinta py-12 first:border-t-0 first:pt-0 lg:grid-cols-12 lg:gap-10 lg:py-16"
                >
                  <div className="flex flex-col lg:col-span-5">
                    <h3 id={`${id}-titulo`} className="t-display text-[clamp(1.9rem,3vw,2.6rem)]">
                      {titulo}
                    </h3>
                    <p className="mt-4 text-[16px] leading-relaxed text-tinta/85">{texto}</p>
                    <ul className="mt-5 space-y-2 text-[15px]">
                      {entregas.map((e) => (
                        <li key={e} className="flex gap-3">
                          <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 bg-tinta" />
                          {e}
                        </li>
                      ))}
                    </ul>
                    <p className="mt-6 text-sm text-grafite">
                      Prazo típico: <span className="num text-[13px] text-tinta">{prazo}</span>
                    </p>
                  </div>
                  <div className="lg:col-span-7">
                    <Link href={demo.href} tabIndex={-1} aria-hidden className="block transition-transform duration-200 hover:-translate-y-0.5">
                      <Previa />
                    </Link>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-[15px]">
                        <span className="font-semibold">{demo.nome}</span>
                        <span className="text-grafite">: {demo.sobre}</span>
                      </p>
                      <Link
                        href={demo.href}
                        className="inline-flex items-center rounded-[3px] bg-tinta px-4 py-2.5 text-sm font-semibold text-papel transition-colors hover:bg-tinta-2"
                      >
                        Testar ao vivo
                        <span className="sr-only"> a demo {demo.nome}</span>
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Experiência */}
        <section id="stack" aria-labelledby="stack-titulo" className="scroll-mt-4 border-t-[1.5px] border-tinta">
          <div className={`${container} grid gap-12 py-16 lg:grid-cols-12 lg:py-24`}>
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-8">
                <h2 id="stack-titulo" className="t-display text-[clamp(2.4rem,5vw,4.2rem)]">
                  Quem escreve o código
                </h2>
                <figure className="mt-7 grid grid-cols-[minmax(0,8.5rem)_1fr] items-end gap-5 sm:grid-cols-[minmax(0,11rem)_1fr] lg:max-w-[17rem] lg:grid-cols-1 lg:gap-4">
                  <Image
                    src="/foto-caio.jpg"
                    alt={`Foto de ${contato.nome}`}
                    width={896}
                    height={1120}
                    sizes="(min-width: 1024px) 272px, (min-width: 640px) 176px, 136px"
                    className="aspect-[4/5] h-auto w-full rounded-[3px] border-[1.5px] border-tinta bg-papel-2 object-cover"
                  />
                  <figcaption className="text-[15px] leading-snug">
                    <span className="font-semibold">{contato.nome}</span>
                    <br />
                    <span className="text-grafite">{contato.local}</span>
                    <span className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                      <a href={contato.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold hover:underline underline-offset-4">
                        <IconeGithub className="size-4" />
                        GitHub
                      </a>
                      <a href={contato.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold hover:underline underline-offset-4">
                        <IconeLinkedin className="size-4" />
                        LinkedIn
                      </a>
                    </span>
                  </figcaption>
                </figure>
                <p className="mt-6 max-w-[28rem] text-[16px] leading-relaxed text-tinta/85">
                  Trabalho sem equipe terceirizada. Quem escreve o código do seu projeto é a mesma pessoa que
                  responde as suas mensagens e faz a entrega.
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <table className="w-full border-collapse text-left">
                <caption className="sr-only">Tecnologias e onde foram aplicadas</caption>
                <thead>
                  <tr className="border-b-[1.5px] border-tinta text-sm text-grafite">
                    <th scope="col" className="pb-3 font-normal">Tecnologia</th>
                    <th scope="col" className="pb-3 font-normal">Onde já usei</th>
                  </tr>
                </thead>
                <tbody>
                  {stack.map((s) => (
                    <tr key={s.tec} className="border-b border-linha align-top">
                      <th scope="row" className="t-condensed w-[38%] py-4 pr-4 text-[clamp(1.05rem,1.6vw,1.3rem)] font-bold">
                        {s.tec}
                      </th>
                      <td className="py-4 text-[15px] leading-relaxed text-tinta/85">{s.uso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Como contratar */}
        <section id="como-contratar" aria-labelledby="contratar-titulo" className="scroll-mt-4 border-t-[1.5px] border-tinta bg-papel-2">
          <div className={`${container} py-16 lg:py-24`}>
            <h2 id="contratar-titulo" className="t-display text-[clamp(2.4rem,5vw,4.2rem)]">
              Como funciona contratar
            </h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
              {passos.map((p, i) => (
                <li key={p.titulo} className="border-t-[1.5px] border-tinta pt-5">
                  <span aria-hidden className="t-display block text-[64px] leading-none text-tinta/40">
                    {i + 1}
                  </span>
                  <h3 className="t-condensed mt-3 text-[22px] font-bold">{p.titulo}</h3>
                  <p className="mt-2 max-w-[24rem] text-[15px] leading-relaxed text-tinta/85">{p.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Contato */}
        <section aria-labelledby="contato-titulo" className="bg-tinta text-papel">
          <div className={`${container} grid gap-10 py-16 lg:grid-cols-12 lg:py-24`}>
            <div className="lg:col-span-7">
              <h2 id="contato-titulo" className="t-display text-[clamp(2.6rem,6vw,5rem)]">
                Conte o que precisa resolver
              </h2>
              <p className="mt-5 max-w-[32rem] text-[17px] leading-relaxed text-papel/80">
                Mande uma mensagem com o que você quer e, se tiver, uma data limite. Respondo em até{" "}
                {contato.tempoResposta} com as perguntas que faltam ou já com uma estimativa.
              </p>
            </div>
            <div className="flex flex-col gap-4 self-end lg:col-span-5">
              <a
                href={linkWhatsapp()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[3px] bg-marca px-5 py-4 text-[16px] font-bold text-tinta transition-colors hover:bg-[#f7e46a]"
              >
                <IconeWhatsapp className="size-5" />
                Chamar no WhatsApp
              </a>
              <CopiarEmail email={contato.email} />
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-tinta text-papel/70">
        <div className={`${container} flex flex-col gap-4 border-t border-papel/15 py-8 text-sm sm:flex-row sm:items-center sm:justify-between`}>
          <p>As três demos rodam inteiras no seu navegador. Nenhum dado sai do seu computador.</p>
          <ul className="flex gap-5">
            <li>
              <a href={contato.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-papel hover:underline underline-offset-4">
                <IconeGithub className="size-4" />
                GitHub
              </a>
            </li>
            <li>
              <a href={contato.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-papel hover:underline underline-offset-4">
                <IconeLinkedin className="size-4" />
                LinkedIn
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </>
  );
}
