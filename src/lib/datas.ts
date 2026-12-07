import { useSyncExternalStore } from "react";

const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/** Feriados nacionais fixos (MM-DD). */
const FERIADOS = new Set(["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"]);

const pad = (n: number) => String(n).padStart(2, "0");

export function chaveData(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function deChave(chave: string) {
  const [a, m, d] = chave.split("-").map(Number);
  return new Date(a, m - 1, d);
}

export function ehDiaUtil(d: Date) {
  const dia = d.getDay();
  if (dia === 0 || dia === 6) return false;
  return !FERIADOS.has(`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
}

export function somarDiasUteis(inicio: Date, dias: number) {
  const d = new Date(inicio);
  let restantes = dias;
  while (restantes > 0) {
    d.setDate(d.getDate() + 1);
    if (ehDiaUtil(d)) restantes--;
  }
  return d;
}

export function diasCorridos(de: Date, ate: Date) {
  return Math.round((ate.getTime() - de.getTime()) / 86_400_000);
}

export const nomeDia = (d: Date) => DIAS[d.getDay()];
export const nomeMes = (d: Date) => MESES[d.getMonth()];
export const ddmm = (d: Date) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
export const ddmmaaaa = (d: Date) => `${ddmm(d)}/${d.getFullYear()}`;

const semInscricao = () => () => {};

/**
 * Data de hoje no navegador (AAAA-MM-DD). No servidor devolve null,
 * assim o HTML pré-renderizado não fica preso a uma data.
 */
export function useHoje() {
  return useSyncExternalStore(
    semInscricao,
    () => chaveData(new Date()),
    () => null,
  );
}

/** true depois da hidratação. */
export function useNoNavegador() {
  return useSyncExternalStore(
    semInscricao,
    () => true,
    () => false,
  );
}
