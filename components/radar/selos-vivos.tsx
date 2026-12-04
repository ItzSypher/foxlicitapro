"use client";

import { ehNovaDesde } from "@/core/novidade";
import { cn } from "@/lib/utils";
import { usePrazo } from "./prazo";

/** Ponto com um anel que se abre devagar. Sem movimento no aparelho, fica só o ponto. */
export function PontoVivo({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className="relative flex size-2 shrink-0">
      <span
        className={cn(
          "absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-[ping_2.4s_cubic-bezier(0,0,0.2,1)_infinite]",
          className,
        )}
      />
      <span className={cn("relative inline-flex size-2 rounded-full", className)} />
    </span>
  );
}

const BASE = "inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-medium";

interface Props {
  dataPublicacao: string | null | undefined;
  dataEncerramento: string;
  agoraInicial: number;
  /** Marco do "Novo" (ms): a visita anterior da pessoa à tela */
  novasDesde: number;
  className?: string;
}

/** Selo "Nova"; sozinho, para a linha da lista. */
export function SeloNova({ className }: { className?: string }) {
  return (
    <span className={cn(BASE, "bg-pill-pos-bg text-pill-pos-fg", className)}>
      <PontoVivo className="bg-positive" />
      Nova
    </span>
  );
}

/** Selos do card: "Nova" (publicada desde a última visita) e "Fecha hoje" (encerra em menos de 24 h). Sem nenhum dos dois, não renderiza. */
export function SelosVivos({ dataPublicacao, dataEncerramento, agoraInicial, novasDesde, className }: Props) {
  const { menosDe24h } = usePrazo(dataEncerramento, agoraInicial);
  const nova = ehNovaDesde(dataPublicacao, novasDesde, agoraInicial);
  if (!nova && !menosDe24h) return null;
  return (
    <span className={cn("flex flex-wrap items-center gap-1.5", className)}>
      {nova ? <SeloNova /> : null}
      {menosDe24h ? (
        <span className={cn(BASE, "bg-pill-warn-bg text-pill-warn-fg")}>
          <PontoVivo className="bg-warning" />
          Fecha hoje
        </span>
      ) : null}
    </span>
  );
}
