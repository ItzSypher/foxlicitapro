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

const SITE = "https://licitapro.foxtisolutions.com.br";

export const metadata: Metadata = {
  title: "FoxLicita Pro: licitações do seu ramo com a proposta pronta",
  description:
    "Licitações do seu ramo todo dia às 7h, com nota, conta de lucro, ficha do edital e proposta pronta para aprovar no WhatsApp. Para pequenas empresas, MEIs e consultores de licitação.",
  alternates: { canonical: SITE },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: SITE,
    title: "FoxLicita Pro",
    description: "O portal é grátis. O trabalho, não. Licitações do seu ramo, com a proposta pronta para aprovar.",
    locale: "pt_BR",
  },
};

/** Página pública. Quem já entrou vai direto para o Radar (o proxy redireciona antes de chegar aqui). */
export default function Inicio() {
  return (
    <div className={plexLanding.variable}>
      <Landing />
    </div>
  );
}
