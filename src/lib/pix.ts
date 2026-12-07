import qrcode from "qrcode-generator";

/** Campo EMV: ID + tamanho com 2 dígitos + valor. */
const campo = (id: string, valor: string) => `${id}${String(valor.length).padStart(2, "0")}${valor}`;

/** Remove acentos e caracteres fora do padrão do BR Code. */
const ascii = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 .,@/-]/g, "")
    .trim();

function crc16(payload: string) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export type DadosPix = {
  chave: string;
  nome: string;
  cidade: string;
  valor: number;
  txid: string;
  descricao?: string;
};

/** Gera o "Pix Copia e Cola" (BR Code estático) seguindo o manual do Banco Central. */
export function payloadPix({ chave, nome, cidade, valor, txid, descricao }: DadosPix) {
  const conta =
    campo("00", "br.gov.bcb.pix") + campo("01", chave) + (descricao ? campo("02", ascii(descricao).slice(0, 40)) : "");
  const semCrc =
    campo("00", "01") +
    campo("26", conta) +
    campo("52", "0000") +
    campo("53", "986") +
    (valor > 0 ? campo("54", valor.toFixed(2)) : "") +
    campo("58", "BR") +
    campo("59", ascii(nome).toUpperCase().slice(0, 25)) +
    campo("60", ascii(cidade).toUpperCase().slice(0, 15)) +
    campo("62", campo("05", txid.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***")) +
    "6304";
  return semCrc + crc16(semCrc);
}

/** Caminho SVG do QR Code (um retângulo por sequência de módulos escuros). */
export function qrSvgPath(texto: string) {
  const qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++) {
    let x = 0;
    while (x < n) {
      if (!qr.isDark(y, x)) {
        x++;
        continue;
      }
      const inicio = x;
      while (x < n && qr.isDark(y, x)) x++;
      d += `M${inicio + 4} ${y + 4}h${x - inicio}v1h-${x - inicio}z`;
    }
  }
  return { d, tamanho: n + 8 };
}
