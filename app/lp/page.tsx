import type { Metadata } from "next";
import { PaginaLanding, SITE, metadadosLanding } from "../pagina-landing";

// Mesma apresentação de `/`, sem redirecionar quem já entrou. O canonical aponta para a raiz.
export const metadata: Metadata = metadadosLanding(SITE);

export default function ApresentacaoLp() {
  return <PaginaLanding />;
}
