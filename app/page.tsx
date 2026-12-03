import type { Metadata } from "next";
import { PaginaLanding, SITE, metadadosLanding } from "./pagina-landing";

export const metadata: Metadata = metadadosLanding(SITE);

/** Página pública. Quem já entrou vai direto para o Radar (o proxy redireciona antes de chegar aqui). */
export default function Inicio() {
  return <PaginaLanding />;
}
