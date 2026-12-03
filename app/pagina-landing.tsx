import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { Landing } from "@/components/landing/landing";

/** Plex com itálico: as palavras em laranja dos títulos usam o itálico de verdade, não um inclinado falso. */
const plexLanding = IBM_Plex_Sans({
  variable: "--font-lp",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal"],
  display: "swap",
});

export const SITE = "https://licitapro.foxtisolutions.com.br";

/** Metadados da apresentação, iguais em `/` e em `/lp`. O endereço canônico é sempre o da raiz. */
export function metadadosLanding(canonical: string): Metadata {
  return {
    title: "FoxLicita Pro: licitações do seu ramo com a proposta pronta",
    description:
      "Licitações do seu ramo todo dia às 7h, com nota, conta de lucro, ficha do edital e proposta pronta para aprovar no WhatsApp. Para pequenas empresas, MEIs e consultores de licitação.",
    alternates: { canonical },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      url: canonical,
      title: "FoxLicita Pro",
      description: "O portal é grátis. O trabalho, não. Licitações do seu ramo, com a proposta pronta para aprovar.",
      locale: "pt_BR",
    },
  };
}

export function PaginaLanding() {
  return (
    <div className={plexLanding.variable}>
      <Landing />
    </div>
  );
}
