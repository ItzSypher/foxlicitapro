import { ArrowRight } from "lucide-react";

/** Orbe prateado do botão Mercúrio: duas setas, a de dentro sai e a de fora entra no hover (estilo em landing.css). */
export function Orbe() {
  return (
    <span className="lp-botaoOrbe" aria-hidden="true">
      <ArrowRight size={16} />
      <ArrowRight size={16} />
    </span>
  );
}
