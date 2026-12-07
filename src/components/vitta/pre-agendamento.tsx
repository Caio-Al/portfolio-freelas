"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarCheck, Check, Clock, RotateCcw } from "lucide-react";
import { IconeWhatsapp } from "@/components/icones-marca";
import { chaveData, ddmm, ddmmaaaa, deChave, nomeDia, nomeMes, useHoje } from "@/lib/datas";
import { idCurto } from "@/lib/formato";
import { horariosLivres, nomePeriodo, procedimentos, type ProcedimentoId } from "./dados";

const DIAS_LONGOS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const FERIADOS = new Set(["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"]);
const ETAPAS = ["Procedimento", "Data e horário", "Seus dados"] as const;

type Campos = { nome: string; whats: string; email: string; primeira: "" | "sim" | "nao"; obs: string; aceite: boolean };
type Erros = Partial<Record<keyof Campos, string>>;

const vazio: Campos = { nome: "", whats: "", email: "", primeira: "", obs: "", aceite: false };

function proximosDias(hoje: string, quantidade: number) {
  const dias: Date[] = [];
  const d = deChave(hoje);
  while (dias.length < quantidade) {
    d.setDate(d.getDate() + 1);
    const mmdd = chaveData(d).slice(5);
    if (d.getDay() !== 0 && !FERIADOS.has(mmdd)) dias.push(new Date(d));
  }
  return dias;
}

function mascaraTelefone(v: string) {
  const n = v.replace(/\D/g, "").slice(0, 11);
  if (n.length <= 2) return n.length ? `(${n}` : "";
  if (n.length <= 6) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
  if (n.length <= 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
}

function validar(c: Campos): Erros {
  const e: Erros = {};
  if (c.nome.trim().split(/\s+/).filter((p) => p.length > 1).length < 2) e.nome = "Escreva nome e sobrenome.";
  const dig = c.whats.replace(/\D/g, "");
  if (dig.length < 10) e.whats = "Informe o WhatsApp com DDD, por exemplo (11) 98765-4321.";
  else if (dig.length === 11 && dig[2] !== "9") e.whats = "Celular com 11 dígitos começa com 9 depois do DDD.";
  if (c.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) e.email = "Confira o e-mail. Exemplo: nome@gmail.com";
  if (!c.primeira) e.primeira = "Marque se é sua primeira consulta aqui.";
  if (c.obs.length > 300) e.obs = `Use no máximo 300 caracteres (agora são ${c.obs.length}).`;
  if (!c.aceite) e.aceite = "Precisamos da sua autorização para confirmar pelo WhatsApp.";
  return e;
}

export function PreAgendamento() {
  const hoje = useHoje();
  const [etapa, setEtapa] = useState(1);
  const [proc, setProc] = useState<ProcedimentoId | null>(null);
  const [dia, setDia] = useState<string | null>(null);
  const [horario, setHorario] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [campos, setCampos] = useState<Campos>(vazio);
  const [tocados, setTocados] = useState<Partial<Record<keyof Campos, boolean>>>({});
  const [protocolo, setProtocolo] = useState("");

  const tituloRef = useRef<HTMLHeadingElement>(null);
  const focarTitulo = useRef(false);

  useEffect(() => {
    if (focarTitulo.current) {
      tituloRef.current?.focus();
      focarTitulo.current = false;
    }
  }, [etapa]);

  const procedimento = procedimentos.find((p) => p.id === proc) ?? null;
  const dias = hoje ? proximosDias(hoje, 12) : [];
  const diaData = dia ? deChave(dia) : null;
  const livres = dia && diaData && proc ? horariosLivres(dia, diaData.getDay(), proc) : [];
  const erros = validar(campos);

  function irPara(n: number) {
    focarTitulo.current = true;
    setAviso(null);
    setEtapa(n);
  }

  function avancar() {
    if (etapa === 1 && !proc) return setAviso("Escolha um procedimento para continuar.");
    if (etapa === 2 && (!dia || !horario)) return setAviso(dia ? "Escolha um horário livre." : "Escolha um dia e um horário.");
    irPara(etapa + 1);
  }

  function atualizar<K extends keyof Campos>(campo: K, valor: Campos[K]) {
    setCampos((c) => ({ ...c, [campo]: valor }));
  }

  function enviar(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validar(campos);
    const chaves = Object.keys(e) as (keyof Campos)[];
    if (chaves.length) {
      setTocados({ nome: true, whats: true, email: true, primeira: true, obs: true, aceite: true });
      document.getElementById(`va-${chaves[0]}`)?.focus();
      return;
    }
    setProtocolo(`AV-${idCurto()}`);
    irPara(4);
  }

  function recomecar() {
    setProc(null);
    setDia(null);
    setHorario(null);
    setCampos(vazio);
    setTocados({});
    irPara(1);
  }

  const erroVisivel = (c: keyof Campos) => (tocados[c] ? erros[c] : undefined);

  const mensagem =
    procedimento && diaData && horario
      ? [
          "Olá! Quero confirmar meu pré-agendamento no Atelier Vitta.",
          "",
          `Protocolo: ${protocolo}`,
          `Procedimento: ${procedimento.nome} (${procedimento.duracao} min)`,
          `Data: ${DIAS_LONGOS[diaData.getDay()]}, ${ddmmaaaa(diaData)}, às ${horario}`,
          `Paciente: ${campos.nome.trim()}`,
          `WhatsApp: ${campos.whats}`,
          campos.email.trim() ? `E-mail: ${campos.email.trim()}` : null,
          `Primeira consulta: ${campos.primeira === "sim" ? "sim" : "não"}`,
          campos.obs.trim() ? `Observações: ${campos.obs.trim()}` : null,
        ]
          .filter((l) => l !== null)
          .join("\n")
      : "";

  const inputBase =
    "mt-1.5 w-full rounded-lg border bg-white px-3.5 py-3 text-[16px] text-vitta-texto outline-none transition-colors placeholder:text-vitta-texto/40 focus:border-marinho focus:ring-2 focus:ring-marinho/20";

  return (
    <div className="rounded-2xl border border-areia bg-pedra-2">
      {etapa < 4 && (
        <ol className="flex border-b border-areia px-4 sm:px-6" aria-label="Etapas do pré-agendamento">
          {ETAPAS.map((nome, i) => {
            const n = i + 1;
            const feita = etapa > n;
            const atual = etapa === n;
            return (
              <li key={nome} className="flex-1">
                <button
                  type="button"
                  onClick={() => feita && irPara(n)}
                  aria-current={atual ? "step" : undefined}
                  disabled={!feita}
                  className={`flex w-full items-center gap-2 py-4 text-left text-[13px] sm:text-sm ${atual ? "font-semibold text-marinho" : feita ? "text-marinho hover:underline" : "text-vitta-texto/50"}`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-full text-xs ${feita || atual ? "bg-marinho text-pedra-2" : "border border-vitta-texto/30"}`}
                  >
                    {feita ? <Check aria-hidden className="size-3.5" /> : n}
                  </span>
                  <span className={atual ? "" : "hidden sm:inline"}>{nome}</span>
                  {feita && <span className="sr-only">(concluída, voltar para esta etapa)</span>}
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <div className="p-4 sm:p-6">
        {etapa === 1 && (
          <div className="aparecer">
            <h3 ref={tituloRef} tabIndex={-1} className="font-serif-vitta text-2xl outline-none">
              Qual atendimento você procura?
            </h3>
            <fieldset className="mt-4">
              <legend className="sr-only">Procedimento</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {procedimentos.map((p) => (
                  <label
                    key={p.id}
                    className="flex cursor-pointer gap-3 rounded-xl border border-areia bg-white p-3.5 transition-colors hover:border-marinho/50 has-[:checked]:border-marinho has-[:checked]:bg-marinho/[0.04] has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marinho/40"
                  >
                    <input
                      type="radio"
                      name="procedimento"
                      checked={proc === p.id}
                      onChange={() => {
                        setProc(p.id);
                        setHorario(null);
                        setAviso(null);
                      }}
                      className="mt-1 size-4 accent-[#1b2a3b]"
                    />
                    <span className="min-w-0">
                      <span className="block font-semibold leading-tight text-marinho">{p.nome}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-vitta-texto/70">{p.nota}</span>
                      <span className="mt-2 inline-flex items-center gap-1 text-[13px] text-latao">
                        <Clock aria-hidden className="size-3.5" />
                        cerca de {p.duracao} min
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        )}

        {etapa === 2 && (
          <div className="aparecer">
            <h3 ref={tituloRef} tabIndex={-1} className="font-serif-vitta text-2xl outline-none">
              Escolha o dia e o horário
            </h3>
            <p className="mt-1 text-sm text-vitta-texto/70">
              {procedimento?.nome}, cerca de {procedimento?.duracao} min. Sábado só pela manhã; noite às terças e quintas.
            </p>

            <fieldset className="mt-4">
              <legend className="text-sm font-semibold text-marinho">Dia</legend>
              {dias.length === 0 ? (
                <p className="mt-2 text-sm text-vitta-texto/60">Carregando a agenda…</p>
              ) : (
                <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
                  {dias.map((d) => {
                    const chave = chaveData(d);
                    const total = horariosLivres(chave, d.getDay(), proc ?? "").reduce((s, p) => s + p.horarios.length, 0);
                    const selecionado = dia === chave;
                    return (
                      <button
                        key={chave}
                        type="button"
                        disabled={total === 0}
                        aria-pressed={selecionado}
                        onClick={() => {
                          setDia(chave);
                          setHorario(null);
                          setAviso(null);
                        }}
                        className={`flex flex-col items-center rounded-lg border px-1 py-2 text-center transition-colors disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-vitta-texto/35 ${selecionado ? "border-marinho bg-marinho text-pedra-2" : "border-areia bg-white hover:border-marinho/60"}`}
                      >
                        <span className="text-[11px]">{nomeDia(d)}</span>
                        <span className="font-serif-vitta text-xl leading-tight">{d.getDate()}</span>
                        <span className="text-[11px]">{total === 0 ? "lotado" : nomeMes(d)}</span>
                        <span className="sr-only">{total === 0 ? ", sem horários livres" : `, ${total} horários livres`}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </fieldset>

            {dia && (
              <fieldset className="aparecer mt-5">
                <legend className="text-sm font-semibold text-marinho">
                  Horários livres em {diaData && `${DIAS_LONGOS[diaData.getDay()]}, ${ddmm(diaData)}`}
                </legend>
                <div className="mt-2 space-y-3">
                  {livres.map(({ periodo, horarios }) => (
                    <div key={periodo} className="flex flex-wrap items-center gap-2">
                      <span className="w-14 text-[13px] text-vitta-texto/60">{nomePeriodo[periodo]}</span>
                      {horarios.map((h) => (
                        <button
                          key={h}
                          type="button"
                          aria-pressed={horario === h}
                          onClick={() => {
                            setHorario(h);
                            setAviso(null);
                          }}
                          className={`rounded-full border px-3.5 py-1.5 text-sm tabular-nums transition-colors ${horario === h ? "border-marinho bg-marinho text-pedra-2" : "border-areia bg-white hover:border-marinho/60"}`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </fieldset>
            )}
          </div>
        )}

        {etapa === 3 && (
          <form id="va-form" noValidate onSubmit={enviar} className="aparecer">
            <h3 ref={tituloRef} tabIndex={-1} className="font-serif-vitta text-2xl outline-none">
              Seus dados para a confirmação
            </h3>
            <p className="mt-1 text-sm text-vitta-texto/70">
              {procedimento?.nome} em {diaData && `${nomeDia(diaData)}, ${ddmm(diaData)}`} às {horario}.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="va-nome" className="text-sm font-semibold text-marinho">Nome completo</label>
                <input
                  id="va-nome"
                  autoComplete="name"
                  value={campos.nome}
                  onChange={(e) => atualizar("nome", e.target.value)}
                  onBlur={() => setTocados((t) => ({ ...t, nome: true }))}
                  aria-invalid={!!erroVisivel("nome")}
                  aria-describedby={erroVisivel("nome") ? "va-nome-erro" : undefined}
                  className={`${inputBase} ${erroVisivel("nome") ? "border-[#a33a2a]" : "border-areia"}`}
                />
                {erroVisivel("nome") && <p id="va-nome-erro" className="mt-1.5 text-[13px] text-[#a33a2a]">{erroVisivel("nome")}</p>}
              </div>

              <div>
                <label htmlFor="va-whats" className="text-sm font-semibold text-marinho">WhatsApp</label>
                <input
                  id="va-whats"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="(11) 98765-4321"
                  value={campos.whats}
                  onChange={(e) => atualizar("whats", mascaraTelefone(e.target.value))}
                  onBlur={() => setTocados((t) => ({ ...t, whats: true }))}
                  aria-invalid={!!erroVisivel("whats")}
                  aria-describedby={erroVisivel("whats") ? "va-whats-erro" : undefined}
                  className={`${inputBase} tabular-nums ${erroVisivel("whats") ? "border-[#a33a2a]" : "border-areia"}`}
                />
                {erroVisivel("whats") && <p id="va-whats-erro" className="mt-1.5 text-[13px] text-[#a33a2a]">{erroVisivel("whats")}</p>}
              </div>

              <div>
                <label htmlFor="va-email" className="text-sm font-semibold text-marinho">
                  E-mail <span className="font-normal text-vitta-texto/60">(opcional)</span>
                </label>
                <input
                  id="va-email"
                  type="email"
                  autoComplete="email"
                  value={campos.email}
                  onChange={(e) => atualizar("email", e.target.value)}
                  onBlur={() => setTocados((t) => ({ ...t, email: true }))}
                  aria-invalid={!!erroVisivel("email")}
                  aria-describedby={erroVisivel("email") ? "va-email-erro" : undefined}
                  className={`${inputBase} ${erroVisivel("email") ? "border-[#a33a2a]" : "border-areia"}`}
                />
                {erroVisivel("email") && <p id="va-email-erro" className="mt-1.5 text-[13px] text-[#a33a2a]">{erroVisivel("email")}</p>}
              </div>

              <fieldset
                className="sm:col-span-2"
                aria-describedby={erroVisivel("primeira") ? "va-primeira-erro" : undefined}
              >
                <legend className="text-sm font-semibold text-marinho">É sua primeira consulta no Atelier Vitta?</legend>
                <div className="mt-2 flex gap-2">
                  {(["sim", "nao"] as const).map((v, i) => (
                    <label
                      key={v}
                      className="flex cursor-pointer items-center gap-2 rounded-full border border-areia bg-white px-4 py-2 text-sm has-[:checked]:border-marinho has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-marinho/40"
                    >
                      <input
                        id={i === 0 ? "va-primeira" : undefined}
                        type="radio"
                        name="primeira"
                        checked={campos.primeira === v}
                        onChange={() => {
                          atualizar("primeira", v);
                          setTocados((t) => ({ ...t, primeira: true }));
                        }}
                        className="accent-[#1b2a3b]"
                      />
                      {v === "sim" ? "Sim, primeira vez" : "Não, já sou paciente"}
                    </label>
                  ))}
                </div>
                {erroVisivel("primeira") && <p id="va-primeira-erro" className="mt-1.5 text-[13px] text-[#a33a2a]">{erroVisivel("primeira")}</p>}
              </fieldset>

              <div className="sm:col-span-2">
                <label htmlFor="va-obs" className="text-sm font-semibold text-marinho">
                  Algo que a dentista deva saber? <span className="font-normal text-vitta-texto/60">(opcional)</span>
                </label>
                <textarea
                  id="va-obs"
                  rows={3}
                  value={campos.obs}
                  onChange={(e) => atualizar("obs", e.target.value)}
                  onBlur={() => setTocados((t) => ({ ...t, obs: true }))}
                  aria-invalid={!!erroVisivel("obs")}
                  aria-describedby="va-obs-ajuda"
                  placeholder="Ex.: tenho uma tomografia de 2025, uso aparelho, tenho medo de anestesia"
                  className={`${inputBase} resize-y ${erroVisivel("obs") ? "border-[#a33a2a]" : "border-areia"}`}
                />
                <p id="va-obs-ajuda" className={`mt-1 text-right text-xs tabular-nums ${campos.obs.length > 300 ? "text-[#a33a2a]" : "text-vitta-texto/50"}`}>
                  {erroVisivel("obs") ?? `${campos.obs.length}/300`}
                </p>
              </div>

              <div className="sm:col-span-2">
                <label className="flex cursor-pointer items-start gap-3 text-sm leading-snug">
                  <input
                    id="va-aceite"
                    type="checkbox"
                    checked={campos.aceite}
                    onChange={(e) => {
                      atualizar("aceite", e.target.checked);
                      setTocados((t) => ({ ...t, aceite: true }));
                    }}
                    aria-invalid={!!erroVisivel("aceite")}
                    aria-describedby={erroVisivel("aceite") ? "va-aceite-erro" : undefined}
                    className="mt-0.5 size-4 accent-[#1b2a3b]"
                  />
                  Autorizo o Atelier Vitta a falar comigo pelo WhatsApp sobre este agendamento.
                </label>
                {erroVisivel("aceite") && <p id="va-aceite-erro" className="mt-1.5 text-[13px] text-[#a33a2a]">{erroVisivel("aceite")}</p>}
              </div>
            </div>
          </form>
        )}

        {etapa === 4 && procedimento && diaData && (
          <div className="aparecer">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#2f5d46] text-white">
                <CalendarCheck aria-hidden className="size-5" />
              </span>
              <div>
                <h3 ref={tituloRef} tabIndex={-1} className="font-serif-vitta text-2xl leading-tight outline-none">
                  Pré-agendamento registrado
                </h3>
                <p className="mt-1 text-sm text-vitta-texto/70">
                  O horário fica reservado por 2 horas. Envie a mensagem abaixo para a recepção confirmar.
                </p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-areia bg-white p-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-vitta-texto/60">Protocolo</dt>
                <dd className="font-semibold tabular-nums text-marinho">{protocolo}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-vitta-texto/60">Procedimento</dt>
                <dd className="font-semibold text-marinho">{procedimento.nome}</dd>
              </div>
              <div>
                <dt className="text-vitta-texto/60">Data</dt>
                <dd className="font-semibold text-marinho">{nomeDia(diaData)}, {ddmmaaaa(diaData)}</dd>
              </div>
              <div>
                <dt className="text-vitta-texto/60">Horário</dt>
                <dd className="font-semibold tabular-nums text-marinho">{horario}, {procedimento.duracao} min</dd>
              </div>
              <div>
                <dt className="text-vitta-texto/60">Paciente</dt>
                <dd className="truncate font-semibold text-marinho">{campos.nome.trim()}</dd>
              </div>
            </dl>

            <p className="mt-5 text-sm font-semibold text-marinho">Mensagem que será enviada</p>
            <pre className="mt-2 max-h-72 overflow-auto rounded-xl bg-[#e6f0e9] p-4 text-[13px] leading-relaxed whitespace-pre-wrap font-sans-vitta text-[#1f3a2b]">
              {mensagem}
            </pre>

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent(mensagem)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-marinho px-5 py-3 text-sm font-semibold text-pedra-2 transition-colors hover:bg-marinho-2"
              >
                <IconeWhatsapp className="size-4" />
                Enviar pelo WhatsApp
              </a>
              <button
                type="button"
                onClick={recomecar}
                className="inline-flex items-center gap-2 rounded-full border border-marinho/30 px-5 py-3 text-sm font-semibold text-marinho hover:border-marinho"
              >
                <RotateCcw aria-hidden className="size-4" />
                Fazer outro pré-agendamento
              </button>
            </div>
          </div>
        )}

        {etapa < 4 && (
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-areia pt-4">
            {etapa > 1 ? (
              <button type="button" onClick={() => irPara(etapa - 1)} className="rounded-full px-4 py-2.5 text-sm font-semibold text-marinho hover:bg-areia/40">
                Voltar
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-3">
              <p role="alert" className="text-right text-[13px] text-[#a33a2a]">{aviso}</p>
              {etapa < 3 ? (
                <button
                  type="button"
                  onClick={avancar}
                  className="shrink-0 rounded-full bg-marinho px-6 py-3 text-sm font-semibold text-pedra-2 transition-colors hover:bg-marinho-2"
                >
                  Continuar
                </button>
              ) : (
                <button
                  type="submit"
                  form="va-form"
                  className="shrink-0 rounded-full bg-marinho px-6 py-3 text-sm font-semibold text-pedra-2 transition-colors hover:bg-marinho-2"
                >
                  Pré-agendar
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
