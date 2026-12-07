import {
  Archivo,
  Figtree,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Instrument_Sans,
  Martian_Mono,
  Newsreader,
} from "next/font/google";

// Portfólio: Archivo usa o eixo de largura (condensada nos títulos, normal no corpo).
export const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const martian = Martian_Mono({
  subsets: ["latin"],
  variable: "--font-martian",
});

// Atelier Vitta
export const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
});

export const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});

// FluxoOS
export const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
});

export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

// AutoSheet
export const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
});
